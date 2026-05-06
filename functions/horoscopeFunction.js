"use strict";

const { onSchedule } = require("firebase-functions/v2/scheduler");
const { onRequest } = require("firebase-functions/v2/https");
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");
const { defineSecret } = require("firebase-functions/params");
const logger = require("firebase-functions/logger");
const axios = require("axios");

const VEDIC_API_KEY = defineSecret("VEDIC_ASTRO_API_KEY");
const ADMIN_SECRET = defineSecret("ADMIN_SECRET_KEY");

if (!getApps().length) {
  initializeApp();
}
const db = getFirestore();

const VEDIC_HOROSCOPE_API_BASE =
  "https://api.vedicastroapi.com/v3-json/prediction/daily-sun";

const LANGUAGES = {
  en: "English",
  hi: "Hindi",
  ta: "Tamil",
  ml: "Malayalam",
};

const ZODIACS = [
  { number: 1, key: "aries", label: "Aries" },
  { number: 2, key: "taurus", label: "Taurus" },
  { number: 3, key: "gemini", label: "Gemini" },
  { number: 4, key: "cancer", label: "Cancer" },
  { number: 5, key: "leo", label: "Leo" },
  { number: 6, key: "virgo", label: "Virgo" },
  { number: 7, key: "libra", label: "Libra" },
  { number: 8, key: "scorpio", label: "Scorpio" },
  { number: 9, key: "sagittarius", label: "Sagittarius" },
  { number: 10, key: "capricorn", label: "Capricorn" },
  { number: 11, key: "aquarius", label: "Aquarius" },
  { number: 12, key: "pisces", label: "Pisces" },
];

const ZODIAC_BY_NUMBER = Object.fromEntries(
  ZODIACS.map((zodiac) => [zodiac.number, zodiac])
);

function safe(value) {
  if (value === undefined || value === null || value === "") return null;
  return String(value);
}

function num(value) {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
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

function buildApiDate(dateStr) {
  const [yyyy, mm, dd] = dateStr.split("-");
  return `${dd}/${mm}/${yyyy}`;
}

async function fetchHoroscopeFromAPI(dateStr, lang, zodiacNumber, apiKey) {
  const zodiacMeta = ZODIAC_BY_NUMBER[zodiacNumber];
  const params = {
    api_key: apiKey,
    date: buildApiDate(dateStr),
    zodiac: zodiacNumber,
    type: "big",
    lang,
  };

  logger.info(
    `[Astro] Horoscope API fetch -> ${dateStr} | ${lang} | ${zodiacMeta?.key || zodiacNumber}`,
    params
  );

  let response;
  try {
    response = await axios.get(VEDIC_HOROSCOPE_API_BASE, {
      params,
      timeout: 20000,
    });
  } catch (axiosErr) {
    const apiErrBody = axiosErr.response?.data;
    logger.error(
      `[Astro] Horoscope axios error -> ${dateStr} | ${lang} | ${zodiacMeta?.key || zodiacNumber}:`,
      axiosErr.message,
      apiErrBody ? JSON.stringify(apiErrBody) : "(no response body)"
    );
    throw new Error(
      `HTTP error for horoscope ${lang}/${zodiacNumber}: ${axiosErr.message}` +
        (apiErrBody ? ` | API body: ${JSON.stringify(apiErrBody)}` : "")
    );
  }

  const body = response.data;

  if (!body || body.status !== 200) {
    throw new Error(
      `API returned unexpected status for horoscope ${lang}/${zodiacNumber}: ${JSON.stringify(body)}`
    );
  }

  return body.response;
}

function normalizeHoroscope(raw, zodiacMeta) {
  return {
    zodiac: safe(zodiacMeta?.key),
    zodiacNumber: num(zodiacMeta?.number),
    totalScore: num(raw?.total_score),
    luckyColor: safe(raw?.lucky_color),
    luckyColorCode: safe(raw?.lucky_color_code),
    luckyNumber: num(raw?.lucky_number),
    physique: safe(raw?.physique),
    status: safe(raw?.status),
    finances: safe(raw?.finances),
    relationship: safe(raw?.relationship),
    career: safe(raw?.career),
    travel: safe(raw?.travel),
    family: safe(raw?.family),
    friends: safe(raw?.friends),
    health: safe(raw?.health),
    botResponse: safe(raw?.bot_response),
    raw,
  };
}

async function logHoroscopeError(date, lang, zodiac, errorMessage) {
  try {
    await db.collection("horoscope_errors").add({
      date,
      lang,
      zodiac,
      error: errorMessage,
      timestamp: Timestamp.now(),
    });
  } catch (logErr) {
    logger.warn("[Astro] Failed to write horoscope error log:", logErr.message);
  }
}

async function fetchAndSaveHoroscopeForLang(dateStr, lang, zodiacNumbers, apiKey) {
  const docId = `${dateStr}_${lang}`;
  const signs = {};
  const raw = {};
  const failed = [];
  let successCount = 0;

  for (const zodiacNumber of zodiacNumbers) {
    const zodiacMeta = ZODIAC_BY_NUMBER[zodiacNumber];

    try {
      const rawHoroscope = await fetchHoroscopeFromAPI(
        dateStr,
        lang,
        zodiacNumber,
        apiKey
      );
      signs[zodiacMeta.key] = normalizeHoroscope(rawHoroscope, zodiacMeta);
      raw[zodiacMeta.key] = rawHoroscope;
      successCount += 1;
    } catch (err) {
      const msg = err.message || String(err);
      failed.push({
        zodiac: zodiacMeta.key,
        zodiacNumber,
        error: msg,
      });
      logger.error(
        `[Astro] Horoscope failed -> ${dateStr} | ${lang} | ${zodiacMeta.key}:`,
        msg
      );
      await logHoroscopeError(dateStr, lang, zodiacNumber, msg);
    }
  }

  if (successCount > 0) {
    const docData = {
      docId,
      date: dateStr,
      lang,
      languageLabel: LANGUAGES[lang] || lang,
      type: "daily-sun",
      signs,
      raw,
      fetchedAt: Timestamp.now(),
      source: "vedicastroapi",
    };

    await db.collection("daily_horoscope").doc(docId).set(docData, {
      merge: true,
    });
    logger.info(`[Astro] Horoscope stored -> ${docId}`);
  }

  return {
    date: dateStr,
    lang,
    docId,
    success: failed.length === 0 && successCount > 0,
    saved: successCount > 0,
    successCount,
    failureCount: failed.length,
    failed,
  };
}

async function processHoroscope(dateStr, targetLangs, targetZodiacs, apiKey) {
  const results = [];

  for (const lang of targetLangs) {
    const result = await fetchAndSaveHoroscopeForLang(
      dateStr,
      lang,
      targetZodiacs,
      apiKey
    );
    results.push(result);
  }

  return results;
}

exports.fetchDailyHoroscope = onSchedule(
  {
    schedule: "45 20 * * *",
    timeZone: "UTC",
    retryCount: 3,
    memory: "512MiB",
    timeoutSeconds: 300,
    secrets: [VEDIC_API_KEY],
  },
  async () => {
    const dateStr = getTodayIST();
    const apiKey = VEDIC_API_KEY.value();

    logger.info(`[Astro] Horoscope CRON started -> date: ${dateStr}`);

    const results = await processHoroscope(
      dateStr,
      Object.keys(LANGUAGES),
      ZODIACS.map((zodiac) => zodiac.number),
      apiKey
    );

    const summary = {
      date: dateStr,
      success: results
        .filter((result) => result.success)
        .map((result) => ({
          lang: result.lang,
          docId: result.docId,
          successCount: result.successCount,
        })),
      failed: results
        .filter((result) => !result.success)
        .map((result) => ({
          lang: result.lang,
          docId: result.docId,
          saved: result.saved,
          successCount: result.successCount,
          failureCount: result.failureCount,
          failed: result.failed,
        })),
    };

    await db.collection("horoscope_fetch_log").add({
      ...summary,
      timestamp: Timestamp.now(),
    });

    logger.info("[Astro] Horoscope CRON complete ->", summary);
  }
);

exports.manualFetchHoroscope = onRequest(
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
      logger.warn("[Astro] Unauthorized horoscope manual trigger attempt");
      return res.status(401).json({ error: "Unauthorized." });
    }

    const { date, lang, zodiac } = req.body || {};
    const dateStr = date || getTodayIST();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return res
        .status(400)
        .json({ error: "Invalid date format. Expected YYYY-MM-DD." });
    }

    if (lang && !LANGUAGES[lang]) {
      return res.status(400).json({
        error: `Unknown lang: "${lang}". Valid values: ${Object.keys(LANGUAGES).join(", ")}.`,
      });
    }

    const zodiacNumber = zodiac === undefined || zodiac === null ? null : Number(zodiac);
    if (
      zodiacNumber !== null &&
      (!Number.isInteger(zodiacNumber) || !ZODIAC_BY_NUMBER[zodiacNumber])
    ) {
      return res.status(400).json({
        error: `Unknown zodiac: "${zodiac}". Valid values: ${ZODIACS.map((item) => item.number).join(", ")}.`,
      });
    }

    const targetLangs = lang ? [lang] : Object.keys(LANGUAGES);
    const targetZodiacs = zodiacNumber
      ? [zodiacNumber]
      : ZODIACS.map((item) => item.number);
    const apiKey = VEDIC_API_KEY.value();

    logger.info(
      `[Astro] Horoscope manual trigger -> date: ${dateStr} | langs: ${targetLangs.join(", ")} | zodiacs: ${targetZodiacs.join(", ")}`
    );

    const results = await processHoroscope(
      dateStr,
      targetLangs,
      targetZodiacs,
      apiKey
    );

    const allSuccess = results.every((result) => result.success);
    return res.status(allSuccess ? 200 : 207).json({ date: dateStr, results });
  }
);
