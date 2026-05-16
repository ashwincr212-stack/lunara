// src/services/astroDataService.js
// Firestore READ-ONLY service for Astro World frontend.
// Uses Firebase Web SDK. No admin, no manual fetch.

import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";

async function safeGet(collectionName, docId) {
  try {
    const ref = doc(db, collectionName, docId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return snap.data();
  } catch (err) {
    // Don't crash UI; surface null + log.
    console.error(`[astroDataService] ${collectionName}/${docId} failed:`, err);
    return null;
  }
}

export async function getPanchang({ date, city, lang }) {
  if (!date || !city || !lang) return null;
  const id = `${date}_${city}_${lang}`;
  return safeGet("panchang", id);
}

export async function getPanchangAdvanced({ date, city, lang }) {
  if (!date || !city || !lang) return null;
  const id = `${date}_${city}_${lang}`;
  return safeGet("panchang_advanced", id);
}

export async function getDailyHoroscope({ date, lang }) {
  if (!date || !lang) return null;
  const id = `${date}_${lang}`;
  return safeGet("daily_horoscope", id);
}

export async function getKundliProfile(profileId) {
  if (!profileId) return null;
  return safeGet("kundli_profiles", profileId);
}

// Bundle fetch for Home page.
export async function getTodayBundle({ date, city, lang, profileId }) {
  const [panchang, advanced, horoscope, kundli] = await Promise.all([
    getPanchang({ date, city, lang }),
    getPanchangAdvanced({ date, city, lang }),
    getDailyHoroscope({ date, lang }),
    profileId ? getKundliProfile(profileId) : Promise.resolve(null),
  ]);
  return { panchang, advanced, horoscope, kundli };
}
