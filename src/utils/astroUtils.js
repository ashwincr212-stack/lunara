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
    return future || null;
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
    }) || null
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

/* ---------------- Live countdown / timing helpers ---------------- */

// Parse a window start/end value into a Date set to today.
// Handles: "HH:MM", "h:mm AM/PM", full date strings, Firestore Timestamp objects.
export function parseTimingDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === "object" && value.seconds != null) {
    return new Date(value.seconds * 1000);
  }
  if (typeof value === "string") {
    const mins = timeStringToMinutes(value);
    if (mins !== null) {
      const d = new Date();
      d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
      return d;
    }
    const parsed = new Date(value);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return null;
}

// ms remaining until window ends (handles overnight wrap).
export function getCountdownToEnd(win) {
  if (!win) return null;
  const endM = timeStringToMinutes(win.end);
  if (endM !== null) {
    const now = new Date();
    const end = new Date();
    end.setHours(Math.floor(endM / 60), endM % 60, 0, 0);
    if (end.getTime() <= now.getTime()) end.setDate(end.getDate() + 1);
    return end.getTime() - now.getTime();
  }
  const endD = parseTimingDate(win.end);
  return endD ? endD.getTime() - Date.now() : null;
}

// ms until window starts.
export function getCountdownToStart(win) {
  if (!win) return null;
  const startM = timeStringToMinutes(win.start);
  if (startM !== null) {
    const now = new Date();
    const start = new Date();
    start.setHours(Math.floor(startM / 60), startM % 60, 0, 0);
    if (start.getTime() <= now.getTime()) start.setDate(start.getDate() + 1);
    return start.getTime() - now.getTime();
  }
  const startD = parseTimingDate(win.start);
  return startD ? startD.getTime() - Date.now() : null;
}

// Format ms into "1h 24m 10s", "24m 10s", "10s".
export function formatCountdown(ms) {
  if (ms == null || ms <= 0) return "0s";
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

// Short advice line for a window.
export function getWindowStatusText(win) {
  if (!win) return "";
  if (win.isAvoid) return "Avoid major new beginnings";
  if (win.isAuspicious) return "Good time for important starts";
  return "Fine for regular work";
}

export function formatWindowTimeRange(win) {
  if (!win) return "—";
  return `${_fmtTimeValue(win.start)} – ${_fmtTimeValue(win.end)}`;
}

/* ---------------- Timing-range helpers (for Rahu Kalam, Yamagandam, etc.) ---------------- */

// Parse various formats into { startM, endM } in minutes-since-midnight.
// Handles: "08:55 AM to 10:31 AM", "08:55 AM – 10:31 AM", "08:55 AM - 10:31 AM",
//          objects with start/end, full JS date strings, Firestore Timestamps.
export function parseTimeRangeToMinutes(value) {
  if (!value) return null;

  if (typeof value === "string") {
    // Range string: "08:55 AM to 10:31 AM" | "08:55 AM - 10:31 AM" | "08:55 AM – 10:31 AM"
    const rangeMatch = value.match(/^(.+?)\s+(?:to|[-–])\s+(.+)$/i);
    if (rangeMatch) {
      const startM = timeStringToMinutes(rangeMatch[1].trim());
      const endM   = timeStringToMinutes(rangeMatch[2].trim());
      if (startM !== null && endM !== null) return { startM, endM };
    }
    // Try a single time value
    const m = timeStringToMinutes(value);
    if (m !== null) return { startM: m, endM: m };
    // Try full date string
    const d = new Date(value);
    if (!isNaN(d.getTime())) {
      const mins = d.getHours() * 60 + d.getMinutes();
      return { startM: mins, endM: mins };
    }
    return null;
  }

  if (typeof value === "object") {
    if (value instanceof Date) {
      const m = value.getHours() * 60 + value.getMinutes();
      return { startM: m, endM: m };
    }
    if (value.seconds != null) {
      const d = new Date(value.seconds * 1000);
      const m = d.getHours() * 60 + d.getMinutes();
      return { startM: m, endM: m };
    }
    // Plain object: look for start/end keys
    const rawStart = value.start || value.startTime || value.from;
    const rawEnd   = value.end   || value.endTime   || value.to;
    if (rawStart || rawEnd) {
      const startM = rawStart ? timeStringToMinutes(String(rawStart)) : null;
      const endM   = rawEnd   ? timeStringToMinutes(String(rawEnd))   : null;
      if (startM !== null && endM !== null) return { startM, endM };
      if (startM !== null) return { startM, endM: startM };
      if (endM   !== null) return { startM: endM, endM };
    }
  }
  return null;
}

// Progress ratio (0–1) of elapsed time within a timing range (startM/endM in minutes).
export function getTimingProgress(startM, endM) {
  const now = nowMinutes();
  if (now < startM) return 0;
  if (now >= endM) return 1;
  const total = endM - startM;
  return total <= 0 ? 0 : (now - startM) / total;
}

// "active" | "upcoming" | "over"
export function getTimingStatus(startM, endM) {
  const now = nowMinutes();
  if (now >= startM && now < endM) return "active";
  if (now < startM) return "upcoming";
  return "over";
}

// Human-readable status label for a timing range.
// "Active now" | "Starts in 2h 10m" | "Over for today"
export function getTimingStatusLabel(startM, endM) {
  const status = getTimingStatus(startM, endM);
  if (status === "active") return "Active now";
  if (status === "over")   return "Over for today";
  const msLeft = (startM - nowMinutes()) * 60 * 1000;
  return `Starts in ${formatCompactCountdown(msLeft)}`;
}

// Compact countdown with no seconds: "42m" | "2h 10m" | "1h"
export function formatCompactCountdown(ms) {
  if (ms == null || ms <= 0) return "0m";
  const totalMin = Math.ceil(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

// Format any timing value as "7:20 AM – 8:55 AM".
export function formatTimingRange(value) {
  if (!value) return "—";
  const range = parseTimeRangeToMinutes(value);
  if (range && range.startM !== range.endM) {
    return `${_fmtTimeValue(range.startM)} – ${_fmtTimeValue(range.endM)}`;
  }
  // Fallback: use existing helpers
  if (typeof value === "string") {
    // Try to render the raw string nicely if it already contains " to "
    const m = value.match(/^(.+?)\s+(?:to|[-–])\s+(.+)$/i);
    if (m) return `${_fmtTimeValue(m[1].trim())} – ${_fmtTimeValue(m[2].trim())}`;
    return value;
  }
  return formatWindowTimeRange(value);
}

// Internal: format minutes-since-midnight as "7:20 AM"
function _fmtTimeValue(value) {
  // Accept both a number (minutes) and a string/object
  if (typeof value === "number") {
    const h = Math.floor(value / 60);
    const m = value % 60;
    const ampm = h >= 12 ? "PM" : "AM";
    const h12  = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
  }
  if (!value) return "—";
  if (typeof value === "string") {
    const mins = timeStringToMinutes(value);
    if (mins !== null) {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      const ampm = h >= 12 ? "PM" : "AM";
      const h12  = h === 0 ? 12 : h > 12 ? h - 12 : h;
      return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
    }
    const d = new Date(value);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
    }
    return value;
  }
  if (typeof value === "object") {
    if (value instanceof Date) {
      return value.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
    }
    if (value.seconds != null) {
      return new Date(value.seconds * 1000).toLocaleTimeString("en-US", {
        hour: "numeric", minute: "2-digit", hour12: true,
      });
    }
  }
  return "—";
}

// Progress ratio (0–1) of elapsed time within window.
export function getWindowProgress(win) {
  if (!win) return 0;
  const startM = timeStringToMinutes(win.start);
  const endM = timeStringToMinutes(win.end);
  if (startM !== null && endM !== null) {
    const now = nowMinutes();
    if (endM < startM) {
      // Overnight window
      const total = 24 * 60 - startM + endM;
      const elapsed = now >= startM ? now - startM : 24 * 60 - startM + now;
      return Math.max(0, Math.min(1, total > 0 ? elapsed / total : 0));
    }
    const total = endM - startM;
    if (total <= 0) return 0;
    return Math.max(0, Math.min(1, (now - startM) / total));
  }
  // Fallback to Date-based
  const startD = parseTimingDate(win.start);
  const endD = parseTimingDate(win.end);
  if (!startD || !endD) return 0;
  const now = Date.now();
  const total = endD.getTime() - startD.getTime();
  if (total <= 0) return 0;
  return Math.max(0, Math.min(1, (now - startD.getTime()) / total));
}
