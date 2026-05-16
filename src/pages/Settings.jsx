// src/pages/Settings.jsx
import { useState } from "react";
import "./Settings.css";
import Header from "../components/layout/Header";
import GlassCard from "../components/common/GlassCard";
import {
  LANGUAGES, CITIES, ZODIACS,
  LS_KEYS, savePref, resetOnboarding,
} from "../utils/astroUtils";
import { RotateCcw, Save } from "lucide-react";

export default function Settings({ prefs, onPrefsChange, onResetOnboarding }) {
  const [profileInput, setProfileInput] = useState(prefs.profileId || "");

  const setLang = (code) => {
    savePref(LS_KEYS.language, code);
    onPrefsChange({ ...prefs, language: code });
  };
  const setCity = (c) => {
    savePref(LS_KEYS.city, c);
    onPrefsChange({ ...prefs, city: c });
  };
  const setZodiac = (id) => {
    savePref(LS_KEYS.zodiac, id);
    onPrefsChange({ ...prefs, zodiac: id });
  };
  const saveProfile = () => {
    const id = (profileInput || "").trim();
    if (!id) return;
    savePref(LS_KEYS.profileId, id);
    onPrefsChange({ ...prefs, profileId: id });
  };
  const handleReset = () => {
    resetOnboarding();
    onResetOnboarding();
  };

  return (
    <div className="aw-st">
      <Header title="Settings" city={prefs.city} lang={prefs.language} />

      <div className="aw-st__body">
        <GlassCard>
          <div className="aw-st__h3">Language</div>
          <div className="aw-st__grid aw-st__grid--2">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                className={`aw-st__chip ${prefs.language === l.code ? "is-on" : ""}`}
                onClick={() => setLang(l.code)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="aw-st__h3">City</div>
          <div className="aw-st__grid aw-st__grid--3">
            {CITIES.map((c) => (
              <button
                key={c}
                className={`aw-st__chip ${prefs.city === c ? "is-on" : ""}`}
                onClick={() => setCity(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="aw-st__h3">Zodiac</div>
          <div className="aw-st__zgrid">
            {ZODIACS.map((z) => (
              <button
                key={z.id}
                className={`aw-st__zchip ${prefs.zodiac === z.id ? "is-on" : ""}`}
                onClick={() => setZodiac(z.id)}
              >
                <span className="aw-st__zglyph">{z.glyph}</span>
                <span className="aw-st__zname">{z.label}</span>
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="aw-st__h3">Kundli Profile ID</div>
          <div className="aw-st__form">
            <input
              className="aw-st__input"
              type="text"
              placeholder="profile id"
              value={profileInput}
              onChange={(e) => setProfileInput(e.target.value)}
            />
            <button className="aw-st__btn" onClick={saveProfile}>
              <Save size={15} /> Save
            </button>
          </div>
          <div className="aw-st__note">
            Default test ID: <code>test_user_001</code>
          </div>
        </GlassCard>

        <GlassCard variant="cream">
          <div className="aw-st__h3">Reset</div>
          <button className="aw-st__danger" onClick={handleReset}>
            <RotateCcw size={15} /> Reset Onboarding
          </button>
          <div className="aw-st__note">
            This re-runs Splash → Onboarding next launch. Preferences stay saved.
          </div>
        </GlassCard>

        <GlassCard variant="cream">
          <div className="aw-st__h3">About</div>
          <div className="aw-st__about">
            <div className="aw-st__brand">Astro World</div>
            <div className="aw-st__by">by ACR MAX Studios</div>
            <div className="aw-st__about-text">
              Backend modules: Panchang · Horoscope · Kundli · Choghadiya
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
