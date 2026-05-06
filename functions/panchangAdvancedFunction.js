"use strict";

const { onSchedule } = require("firebase-functions/v2/scheduler");
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const logger = require("firebase-functions/logger");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");
const axios = require("axios");

const VEDIC_API_KEY = defineSecret("VEDIC_ASTRO_API_KEY");
const ADMIN_SECRET = defineSecret("ADMIN_SECRET_KEY");

if (!getApps().length) {
  initializeApp();
}
const db = getFirestore();

const VEDIC_CHOGHADIYA_API_BASE =
  "https://api.vedicastroapi.com/v3-json/panchang/choghadiya-muhurta";

const CITIES = {
  Chennai: { lat: "13.0827", lon: "80.2707", tz: 5.5 },
  Bangalore: { lat: "12.9716", lon: "77.5946", tz: 5.5 },
  Kochi: { lat: "9.9312", lon: "76.2673", tz: 5.5 },
};

const LANGUAGES = {
  en: "English",
  hi: "Hindi",
  ta: "Tamil",
  ml: "Malayalam",
};

function safe(value, fallback = null) {
  if (value === undefined || value === null || value === "") return fallback;
  return String(value);
}

function validateDateYYYYMMDD(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
}

function buildApiDate(dateStr) {
  const [yyyy, mm, dd] = dateStr.split("-");
  return `${dd}/${mm}/${yyyy}`;
}

function getTodayIST() {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const ist = new Date(now.getTime() + istOffset);
  const yyyy = ist.getUTCFullYear();
  const mm = String(ist.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(ist.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function normalizeChoghadiyaBlock(block) {
  const type = safe(block?.type);

  let category = "neutral";
  let isAuspicious = false;
  let isAvoid = false;

  if (type === "Auspicious") {
    category = "auspicious";
    isAuspicious = true;
  } else if (type === "Good") {
    category = "good";
    isAuspicious = true;
  } else if (type === "Inauspicious") {
    category = "avoid";
    isAvoid = true;
  }

  return {
    start: safe(block?.start),
    end: safe(block?.end),
    muhurat: safe(block?.muhurat),
    type,
    category,
    isAuspicious,
    isAvoid,
  };
}

async function callChoghadiyaApi(dateStr, cityMeta, lang, apiKey) {
  const params = {
    api_key: apiKey,
    date: buildApiDate(dateStr),
    lat: Number(cityMeta.lat),
    lon: Number(cityMeta.lon),
    tz: Number(cityMeta.tz),
    lang,
  };

  logger.info(`[Astro] Panchang Advanced API fetch -> ${dateStr} | ${lang}`, params);

  let response;
  try {
    response = await axios.get(VEDIC_CHOGHADIYA_API_BASE, {
      params,
      timeout: 20000,
    });
  } catch (axiosErr) {
    const apiErrBody = axiosErr.response?.data;
    logger.error(
      `[Astro] Panchang Advanced axios error -> ${dateStr} | ${lang}:`,
      axiosErr.message,
      apiErrBody ? JSON.stringify(apiErrBody) : "(no response body)"
    );
    throw new Error(
      `HTTP error for panchang advanced ${dateStr}/${lang}: ${axiosErr.message}` +
        (apiErrBody ? ` | API body: ${JSON.stringify(apiErrBody)}` : "")
    );
  }

  const body = response.data;
  if (!body || body.status !== 200) {
    throw new Error(
      `API returned unexpected status for panchang advanced ${dateStr}/${lang}: ${JSON.stringify(body)}`
    );
  }

  return body.response;
}

function buildAdvancedDoc(dateStr, cityName, cityMeta, lang, rawResponse) {
  const day = Array.isArray(rawResponse?.day)
    ? rawResponse.day.map(normalizeChoghadiyaBlock)
    : [];
  const night = Array.isArray(rawResponse?.night)
    ? rawResponse.night.map(normalizeChoghadiyaBlock)
    : [];
  const allBlocks = [...day, ...night];

  return {
    docId: `${dateStr}_${cityName}_${lang}`,
    date: dateStr,
    city: cityName,
    lang,
    languageLabel: LANGUAGES[lang] || lang,
    location: {
      lat: cityMeta.lat,
      lon: cityMeta.lon,
      tz: cityMeta.tz,
    },
    choghadiya: {
      day,
      night,
      dayOfWeek: safe(rawResponse?.day_of_week || rawResponse?.dayOfWeek),
    },
    currentWindow: null,
    bestWindows: allBlocks.filter((block) => block.isAuspicious),
    avoidWindows: allBlocks.filter((block) => block.isAvoid),
    raw: rawResponse,
    source: "vedicastroapi",
    fetchedAt: Timestamp.now(),
  };
}

async function logAdvancedError(date, city, lang, errorMessage) {
  try {
    await db.collection("panchang_advanced_errors").add({
      date,
      city,
      lang,
      error: errorMessage,
      timestamp: Timestamp.now(),
    });
  } catch (logErr) {
    logger.warn(
      "[Astro] Failed to write panchang advanced error log:",
      logErr.message
    );
  }
}

async function fetchAndSaveAdvanced(dateStr, cityName, lang, apiKey) {
  const cityMeta = CITIES[cityName];
  const docId = `${dateStr}_${cityName}_${lang}`;

  try {
    const rawResponse = await callChoghadiyaApi(dateStr, cityMeta, lang, apiKey);
    const docData = buildAdvancedDoc(dateStr, cityName, cityMeta, lang, rawResponse);

    await db.collection("panchang_advanced").doc(docId).set(docData, {
      merge: true,
    });
    logger.info(`[Astro] Panchang Advanced stored -> ${docId}`);

    return {
      city: cityName,
      lang,
      docId,
      success: true,
      saved: true,
      dayCount: docData.choghadiya.day.length,
      nightCount: docData.choghadiya.night.length,
      bestCount: docData.bestWindows.length,
      avoidCount: docData.avoidWindows.length,
    };
  } catch (err) {
    const msg = err.message || String(err);
    logger.error(
      `[Astro] Panchang Advanced failed -> ${cityName} | ${dateStr} | ${lang}:`,
      msg
    );
    await logAdvancedError(dateStr, cityName, lang, msg);
    return {
      city: cityName,
      lang,
      docId,
      success: false,
      saved: false,
      dayCount: 0,
      nightCount: 0,
      bestCount: 0,
      avoidCount: 0,
      error: msg,
    };
  }
}

async function processAdvanced(dateStr, targetCities, targetLangs, apiKey) {
  const results = [];

  for (const cityName of targetCities) {
    for (const lang of targetLangs) {
      const result = await fetchAndSaveAdvanced(dateStr, cityName, lang, apiKey);
      results.push(result);
    }
  }

  return results;
}

exports.fetchDailyPanchangAdvanced = onSchedule(
  {
    schedule: "0 21 * * *",
    timeZone: "UTC",
    retryCount: 3,
    memory: "512MiB",
    timeoutSeconds: 300,
    secrets: [VEDIC_API_KEY],
  },
  async () => {
    const dateStr = getTodayIST();
    const apiKey = VEDIC_API_KEY.value();

    logger.info(`[Astro] Panchang Advanced CRON started -> date: ${dateStr}`);

    const results = await processAdvanced(
      dateStr,
      Object.keys(CITIES),
      Object.keys(LANGUAGES),
      apiKey
    );

    const summary = {
      date: dateStr,
      success: results
        .filter((result) => result.success)
        .map((result) => ({
          city: result.city,
          lang: result.lang,
          docId: result.docId,
          dayCount: result.dayCount,
          nightCount: result.nightCount,
          bestCount: result.bestCount,
          avoidCount: result.avoidCount,
        })),
      failed: results
        .filter((result) => !result.success)
        .map((result) => ({
          city: result.city,
          lang: result.lang,
          docId: result.docId,
          error: result.error,
        })),
    };

    await db.collection("panchang_advanced_fetch_log").add({
      ...summary,
      timestamp: Timestamp.now(),
    });

    logger.info("[Astro] Panchang Advanced CRON complete ->", summary);
  }
);

exports.manualFetchPanchangAdvanced = onRequest(
  {
    memory: "512MiB",
    timeoutSeconds: 300,
    secrets: [VEDIC_API_KEY, ADMIN_SECRET],
  },
  async (req, res) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed. Use POST." });
    }

    const adminKey = req.headers["x-admin-key"];
    if (!adminKey || adminKey !== ADMIN_SECRET.value()) {
      logger.warn("[Astro] Unauthorized panchang advanced manual trigger attempt");
      return res.status(401).json({ error: "Unauthorized." });
    }

    const { date, city, lang } = req.body || {};
    const dateStr = date || getTodayIST();

    if (!validateDateYYYYMMDD(dateStr)) {
      return res
        .status(400)
        .json({ error: "Invalid date format. Expected YYYY-MM-DD." });
    }

    if (city && !CITIES[city]) {
      return res.status(400).json({
        error: `Unknown city: "${city}". Valid values: ${Object.keys(CITIES).join(", ")}.`,
      });
    }

    if (lang && !LANGUAGES[lang]) {
      return res.status(400).json({
        error: `Unknown lang: "${lang}". Valid values: ${Object.keys(LANGUAGES).join(", ")}.`,
      });
    }

    const targetCities = city ? [city] : Object.keys(CITIES);
    const targetLangs = lang ? [lang] : Object.keys(LANGUAGES);
    const apiKey = VEDIC_API_KEY.value();

    logger.info(
      `[Astro] Panchang Advanced manual trigger -> date: ${dateStr} | cities: ${targetCities.join(", ")} | langs: ${targetLangs.join(", ")}`
    );

    const results = await processAdvanced(
      dateStr,
      targetCities,
      targetLangs,
      apiKey
    );

    const summaryResults = results.map((result) => ({
      city: result.city,
      lang: result.lang,
      docId: result.docId,
      success: result.success,
      saved: result.saved,
      dayCount: result.dayCount,
      nightCount: result.nightCount,
      bestCount: result.bestCount,
      avoidCount: result.avoidCount,
    }));

    const allSuccess = results.every((result) => result.success);
    return res
      .status(allSuccess ? 200 : 207)
      .json({ date: dateStr, results: summaryResults });
  }
);
