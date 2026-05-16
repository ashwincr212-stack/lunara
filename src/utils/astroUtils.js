// src/utils/astroUtils.js
// Safe parsers and helpers for astrology data shapes.

import { timeStringToMinutes, nowMinutes } from "./dateUtils";

/* ---------------- Local storage keys ---------------- */
export const LS_KEYS = {
  language: "astro_world_language",
  city: "astro_world_city",
  zodiac: "astro_world_zodiac",
  profileId: "astro_world_profile_id",
  onboarded: "astro_world_onboarded",
};

export const DEFAULTS = {
  language: "en",
  city: "Chennai",
  zodiac: "aries",
  profileId: "test_user_001",
};

export function loadPrefs() {
  if (typeof window === "undefined") return { ...DEFAULTS, onboarded: false };
  const safe = (k, fallback) => {
    try {
      const v = window.localStorage.getItem(k);
      return v ?? fallback;
    } catch {
      return fallback;
    }
  };
  return {
    language: safe(LS_KEYS.language, DEFAULTS.language),
    city: safe(LS_KEYS.city, DEFAULTS.city),
    zodiac: safe(LS_KEYS.zodiac, DEFAULTS.zodiac),
    profileId: safe(LS_KEYS.profileId, DEFAULTS.profileId),
    onboarded: safe(LS_KEYS.onboarded, "0") === "1",
  };
}

export function savePref(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

export function setOnboarded(value) {
  savePref(LS_KEYS.onboarded, value ? "1" : "0");
}

export function resetOnboarding() {
  try {
    window.localStorage.removeItem(LS_KEYS.onboarded);
  } catch {
    /* ignore */
  }
}

/* ---------------- Static lookups ---------------- */
export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "ta", label: "Tamil" },
  { code: "ml", label: "Malayalam" },
];

export const CITIES = ["Chennai", "Bangalore", "Kochi"];

export const ZODIACS = [
  { id: "aries", label: "Aries", glyph: "â™ˆ" },
  { id: "taurus", label: "Taurus", glyph: "â™‰" },
  { id: "gemini", label: "Gemini", glyph: "â™Š" },
  { id: "cancer", label: "Cancer", glyph: "â™‹" },
  { id: "leo", label: "Leo", glyph: "â™Œ" },
  { id: "virgo", label: "Virgo", glyph: "â™" },
  { id: "libra", label: "Libra", glyph: "â™Ž" },
  { id: "scorpio", label: "Scorpio", glyph: "â™" },
  { id: "sagittarius", label: "Sagittarius", glyph: "â™" },
  { id: "capricorn", label: "Capricorn", glyph: "â™‘" },
  { id: "aquarius", label: "Aquarius", glyph: "â™’" },
  { id: "pisces", label: "Pisces", glyph: "â™“" },
];

export function languageLabel(code) {
  return LANGUAGES.find((l) => l.code === code)?.label || code;
}

/* ---------------- Score / number parsing ---------------- */
// Some score fields come down as strings like "78", "78%", or numbers.
export function safeNumber(v, fallback = null) {
  if (v === null || v === undefined || v === "") return fallback;
  if (typeof v === "number" && !isNaN(v)) return v;
  if (typeof v === "string") {
    const cleaned = v.replace(/[^0-9.-]/g, "");
    const n = parseFloat(cleaned);
    return isNaN(n) ? fallback : n;
  }
  return fallback;
}

// Lucky number may be null at sign root; fallback to sign.raw.lucky_number.
export function pickLuckyNumber(sign) {
  if (!sign) return null;
  if (sign.luckyNumber !== null && sign.luckyNumber !== undefined && sign.luckyNumber !== "") {
    return sign.luckyNumber;
  }
  const raw = sign.raw?.lucky_number;
  if (raw !== null && raw !== undefined && raw !== "") return raw;
  return null;
}

/* ---------------- Choghadiya / window helpers ---------------- */
// Each window object: { start, end, muhurat, type, category, isAuspicious, isAvoid }

export function isWindowActiveNow(win) {
  if (!win) return false;
  const startM = timeStringToMinutes(win.start);
  const endM = timeStringToMinutes(win.end);
  if (startM === null || endM === null) return false;
  const now = nowMinutes();
  // Handle overnight wrap (night choghadiya).
  if (endM < startM) {
    return now >= startM || now < endM;
  }
  return now >= startM && now < endM;
}

export function findActiveWindow(advanced) {
  if (!advanced) return null;
  if (advanced.currentWindow) return advanced.currentWindow;
  const day = advanced.choghadiya?.day || [];
  const night = advanced.choghadiya?.night || [];
  const all = [...day, ...night];
  return all.find(isWindowActiveNow) || null;
}

export function findNextBestWindow(advanced) {
  if (!advanced) return null;
  const best = advanced.bestWindows || [];
  if (best.length > 0) {
    // Prefer one starting after now.
    const now = nowMinutes();
    const future = best.find((w) => {
      const m = timeStringToMinutes(w.start);
      return m !== null && m >= now;
    });
    return future || best[0];
  }
  // Fallback: scan day/night for next auspicious.
  const day = advanced.choghadiya?.day || [];
  const night = advanced.choghadiya?.night || [];
  const all = [...day, ...night].filter((w) => w.isAuspicious);
  const now = nowMinutes();
  return (
    all.find((w) => {
      const m = timeStringToMinutes(w.start);
      return m !== null && m >= now;
    }) ||
    all[0] ||
    null
  );
}

export function statusLineFor(win) {
  if (!win) return "No active window";
  if (win.isAvoid) return "Avoid major starts now";
  if (win.isAuspicious) return "Auspicious time running now";
  return "Good time running now";
}

export function categoryColor(win) {
  if (!win) return "neutral";
  if (win.isAvoid) return "avoid";
  if (win.isAuspicious) return "auspicious";
  return "good";
}

/* ---------------- Misc safe getters ---------------- */
export function nz(v, fallback = "â€”") {
  if (v === null || v === undefined || v === "") return fallback;
  return v;
}

export function displayAstroValue(value, fallback = "—") {
  if (value === null || value === undefined || value === "") return fallback;

  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return (
      value
        .map((item) => displayAstroValue(item, ""))
        .filter(Boolean)
        .join(", ") || fallback
    );
  }

  if (typeof value === "object") {
    return (
      value.name ||
      value.title ||
      value.value ||
      value.summary ||
      value.meaning ||
      value.type ||
      value.muhurat ||
      value.startTime ||
      fallback
    );
  }

  return fallback;
}

export function displayTimeRange(value, fallback = "—") {
  if (!value) return fallback;

  if (typeof value === "string") return value;

  if (typeof value === "object") {
    const start = value.start || value.startTime || value.from || "";
    const end = value.end || value.endTime || value.to || "";
    if (start && end) return `${start} - ${end}`;
    return displayAstroValue(value, fallback);
  }

  return displayAstroValue(value, fallback);
}
