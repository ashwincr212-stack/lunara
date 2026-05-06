"use strict";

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

const VEDIC_KUNDLI_API_BASE =
  "https://api.vedicastroapi.com/v3-json/horoscope/planet-details";

const LANGUAGES = {
  en: "English",
  hi: "Hindi",
  ta: "Tamil",
  ml: "Malayalam",
};

const PLANET_KEY_MAP = {
  ascendant: "ascendant",
  as: "ascendant",
  sun: "sun",
  su: "sun",
  moon: "moon",
  mo: "moon",
  mars: "mars",
  ma: "mars",
  mercury: "mercury",
  me: "mercury",
  jupiter: "jupiter",
  ju: "jupiter",
  venus: "venus",
  ve: "venus",
  saturn: "saturn",
  sa: "saturn",
  rahu: "rahu",
  ra: "rahu",
  ketu: "ketu",
  ke: "ketu",
};

function safe(value, fallback = null) {
  if (value === undefined || value === null || value === "") return fallback;
  return String(value);
}

function num(value, fallback = null) {
  if (value === undefined || value === null || value === "") return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function validateDateDDMMYYYY(value) {
  return /^\d{2}\/\d{2}\/\d{4}$/.test(String(value || ""));
}

function validateTimeHHMM(value) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(String(value || ""));
}

function getPlanetStorageKey(rawPlanet) {
  const fullName = safe(rawPlanet?.full_name, "").toLowerCase();
  const name = safe(rawPlanet?.name, "").toLowerCase();
  return PLANET_KEY_MAP[fullName] || PLANET_KEY_MAP[name] || null;
}

function normalizePlanet(rawPlanet) {
  return {
    name: safe(rawPlanet?.name),
    fullName: safe(rawPlanet?.full_name),
    localDegree: num(rawPlanet?.local_degree),
    globalDegree: num(rawPlanet?.global_degree),
    progressPercent: num(rawPlanet?.progress_in_percentage),
    rasiNo: num(rawPlanet?.rasi_no),
    zodiac: safe(rawPlanet?.zodiac),
    house: num(rawPlanet?.house),
    retro:
      typeof rawPlanet?.retro === "boolean"
        ? rawPlanet.retro
        : typeof rawPlanet?.is_retro === "boolean"
          ? rawPlanet.is_retro
          : null,
    nakshatra: safe(rawPlanet?.nakshatra),
    nakshatraLord: safe(rawPlanet?.nakshatra_lord),
    nakshatraPada: num(rawPlanet?.nakshatra_pada),
    nakshatraNo: num(rawPlanet?.nakshatra_no),
    zodiacLord: safe(rawPlanet?.zodiac_lord),
    lordStatus: safe(rawPlanet?.lord_status),
    basicAvastha: safe(rawPlanet?.basic_avastha),
    isCombust:
      typeof rawPlanet?.is_combust === "boolean" ? rawPlanet.is_combust : null,
    isPlanetSet:
      typeof rawPlanet?.is_planet_set === "boolean"
        ? rawPlanet.is_planet_set
        : null,
    raw: rawPlanet,
  };
}

function normalizePlanets(response) {
  const planets = {
    ascendant: null,
    sun: null,
    moon: null,
    mars: null,
    mercury: null,
    jupiter: null,
    venus: null,
    saturn: null,
    rahu: null,
    ketu: null,
  };

  const entries = Array.isArray(response)
    ? response
    : response && typeof response === "object"
      ? Object.keys(response)
          .filter((key) => /^\d+$/.test(key))
          .sort((a, b) => Number(a) - Number(b))
          .map((key) => response[key])
      : [];

  for (const rawPlanet of entries) {
    const storageKey = getPlanetStorageKey(rawPlanet);
    if (!storageKey) continue;
    planets[storageKey] = normalizePlanet(rawPlanet);
  }

  return planets;
}

function buildSummary(response, planets) {
  const ascendantPlanet = planets.ascendant || {};
  const moonPlanet = planets.moon || {};

  return {
    ascendant: safe(
      response?.ascendant || ascendantPlanet.fullName || ascendantPlanet.name
    ),
    ascendantSign: safe(response?.ascendant_sign || ascendantPlanet.zodiac),
    rasi: safe(response?.rasi || response?.moon_sign || moonPlanet.zodiac),
    moonSign: safe(response?.moon_sign || moonPlanet.zodiac),
    nakshatra: safe(response?.nakshatra || moonPlanet.nakshatra),
    nakshatraPada: num(
      response?.nakshatra_pada,
      moonPlanet.nakshatraPada ?? null
    ),
    birthDasa: safe(response?.birth_dasa),
    currentDasa: safe(response?.current_dasa),
    birthDasaTime: safe(response?.birth_dasa_time),
    currentDasaTime: safe(response?.current_dasa_time),
    luckyGem: safe(response?.lucky_gem),
    luckyNumber: num(response?.lucky_number, safe(response?.lucky_number)),
    luckyColors: Array.isArray(response?.lucky_colors)
      ? response.lucky_colors.map(String)
      : safe(response?.lucky_colors),
    luckyLetters: Array.isArray(response?.lucky_letters)
      ? response.lucky_letters.map(String)
      : safe(response?.lucky_letters),
    luckyNameStart: safe(response?.lucky_name_start),
  };
}

async function logKundliError(profileId, errorMessage, bodySnapshot) {
  try {
    await db.collection("kundli_errors").add({
      profileId: safe(profileId),
      error: errorMessage,
      bodySnapshot: bodySnapshot || null,
      createdAt: Timestamp.now(),
    });
  } catch (logErr) {
    logger.warn("[Astro] Failed to write kundli error log:", logErr.message);
  }
}

async function callKundliApi(payload, apiKey) {
  const params = {
    api_key: apiKey,
    dob: payload.dob,
    tob: payload.tob,
    lat: Number(payload.lat),
    lon: Number(payload.lon),
    tz: Number(payload.tz),
    lang: payload.lang,
    zodiac_type: payload.zodiacType,
    house_type: payload.houseType,
  };

  logger.info(
    `[Astro] Kundli API fetch -> profileId: ${payload.profileId}`,
    params
  );

  let response;
  try {
    response = await axios.get(VEDIC_KUNDLI_API_BASE, {
      params,
      timeout: 20000,
    });
  } catch (axiosErr) {
    const apiErrBody = axiosErr.response?.data;
    logger.error(
      `[Astro] Kundli axios error -> profileId: ${payload.profileId}:`,
      axiosErr.message,
      apiErrBody ? JSON.stringify(apiErrBody) : "(no response body)"
    );
    throw new Error(
      `HTTP error for kundli profile ${payload.profileId}: ${axiosErr.message}` +
        (apiErrBody ? ` | API body: ${JSON.stringify(apiErrBody)}` : "")
    );
  }

  const body = response.data;
  if (!body || body.status !== 200) {
    throw new Error(
      `API returned unexpected status for kundli profile ${payload.profileId}: ${JSON.stringify(body)}`
    );
  }

  return body.response;
}

exports.manualFetchKundli = onRequest(
  {
    memory: "512MiB",
    timeoutSeconds: 120,
    secrets: [VEDIC_API_KEY, ADMIN_SECRET],
  },
  async (req, res) => {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed. Use POST." });
    }

    const adminKey = req.headers["x-admin-key"];
    if (!adminKey || adminKey !== ADMIN_SECRET.value()) {
      logger.warn("[Astro] Unauthorized kundli manual trigger attempt");
      return res.status(401).json({ error: "Unauthorized." });
    }

    const {
      profileId,
      name,
      dob,
      tob,
      lat,
      lon,
      tz,
      lang,
      birthPlace,
      gender,
      zodiac_type,
      house_type,
    } = req.body || {};

    if (!profileId) {
      return res.status(400).json({ error: "profileId is required." });
    }

    if (!dob || !validateDateDDMMYYYY(dob)) {
      return res
        .status(400)
        .json({ error: "dob is required in DD/MM/YYYY format." });
    }

    if (!tob || !validateTimeHHMM(tob)) {
      return res
        .status(400)
        .json({ error: "tob is required in HH:mm format." });
    }

    if (lat === undefined || lat === null || lat === "") {
      return res.status(400).json({ error: "lat is required." });
    }

    if (lon === undefined || lon === null || lon === "") {
      return res.status(400).json({ error: "lon is required." });
    }

    const latitude = Number(lat);
    const longitude = Number(lon);
    if (!Number.isFinite(latitude)) {
      return res.status(400).json({ error: "lat must be a valid number." });
    }

    if (!Number.isFinite(longitude)) {
      return res.status(400).json({ error: "lon must be a valid number." });
    }

    const timezone = tz === undefined || tz === null || tz === "" ? 5.5 : Number(tz);
    if (!Number.isFinite(timezone)) {
      return res.status(400).json({ error: "tz must be a valid number." });
    }

    const requestLang = lang || "en";
    if (!LANGUAGES[requestLang]) {
      return res.status(400).json({
        error: `lang must be one of: ${Object.keys(LANGUAGES).join(", ")}.`,
      });
    }

    const zodiacType = zodiac_type || "sidereal";
    if (!["sidereal", "tropical"].includes(zodiacType)) {
      return res.status(400).json({
        error: 'zodiac_type must be either "sidereal" or "tropical".',
      });
    }

    const houseType = house_type || "whole-sign";
    if (!safe(houseType)) {
      return res.status(400).json({ error: "house_type must be a valid string." });
    }

    const payload = {
      profileId: String(profileId),
      name: safe(name),
      dob: String(dob),
      tob: String(tob),
      lat: latitude,
      lon: longitude,
      tz: timezone,
      lang: requestLang,
      birthPlace: safe(birthPlace),
      gender: safe(gender),
      zodiacType,
      houseType: String(houseType),
    };

    try {
      const apiKey = VEDIC_API_KEY.value();
      const rawResponse = await callKundliApi(payload, apiKey);
      const planets = normalizePlanets(rawResponse);
      const summary = buildSummary(rawResponse, planets);

      const docData = {
        profileId: payload.profileId,
        name: payload.name,
        gender: payload.gender,
        birthPlace: payload.birthPlace,
        birth: {
          dob: payload.dob,
          tob: payload.tob,
          lat: payload.lat,
          lon: payload.lon,
          tz: payload.tz,
        },
        settings: {
          lang: payload.lang,
          zodiacType: payload.zodiacType,
          houseType: payload.houseType,
        },
        summary,
        planets,
        birthPanchang: rawResponse?.birth_panchang || null,
        ghatkaChakra: rawResponse?.ghatka_chakra || null,
        raw: rawResponse,
        source: "vedicastroapi",
        updatedAt: Timestamp.now(),
      };

      await db.collection("kundli_profiles").doc(payload.profileId).set(docData, {
        merge: true,
      });

      return res.status(200).json({
        success: true,
        profileId: payload.profileId,
        name: payload.name,
        summary: {
          ascendantSign: summary.ascendantSign,
          rasi: summary.rasi,
          nakshatra: summary.nakshatra,
          nakshatraPada: summary.nakshatraPada,
          currentDasa: summary.currentDasa,
          luckyGem: summary.luckyGem,
          luckyNumber: summary.luckyNumber,
          luckyColors: summary.luckyColors,
        },
        saved: true,
      });
    } catch (err) {
      const message = err.message || String(err);
      logger.error(
        `[Astro] Kundli fetch failed -> profileId: ${payload.profileId}:`,
        message
      );
      await logKundliError(payload.profileId, message, req.body || null);
      return res.status(500).json({
        success: false,
        error: message,
      });
    }
  }
);
