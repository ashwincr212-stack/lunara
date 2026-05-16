// src/pages/Onboarding.jsx
import { useState } from "react";
import "./Onboarding.css";
import { LANGUAGES, CITIES, ZODIACS, LS_KEYS, savePref, setOnboarded, DEFAULTS } from "../utils/astroUtils";
import { ChevronRight } from "lucide-react";

export default function Onboarding({ onDone }) {
  const [language, setLanguage] = useState(DEFAULTS.language);
  const [city, setCity] = useState(DEFAULTS.city);
  const [zodiac, setZodiac] = useState(DEFAULTS.zodiac);

  const handleEnter = () => {
    savePref(LS_KEYS.language, language);
    savePref(LS_KEYS.city, city);
    savePref(LS_KEYS.zodiac, zodiac);
    setOnboarded(true);
    onDone({ language, city, zodiac });
  };

  return (
    <div className="aw-onb">
      <div className="aw-onb__inner">
        <div className="aw-onb__header">
          <div className="aw-onb__title">Welcome to Astro World</div>
          <div className="aw-onb__sub">A few quick choices to personalize your cosmos</div>
        </div>

        <section className="aw-onb__section">
          <h3 className="aw-onb__h3">Language</h3>
          <div className="aw-onb__grid aw-onb__grid--2">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                className={`aw-onb__chip ${language === l.code ? "is-on" : ""}`}
                onClick={() => setLanguage(l.code)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </section>

        <section className="aw-onb__section">
          <h3 className="aw-onb__h3">City</h3>
          <div className="aw-onb__grid aw-onb__grid--3">
            {CITIES.map((c) => (
              <button
                key={c}
                className={`aw-onb__chip ${city === c ? "is-on" : ""}`}
                onClick={() => setCity(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </section>

        <section className="aw-onb__section">
          <h3 className="aw-onb__h3">Your Zodiac Sign</h3>
          <div className="aw-onb__zgrid">
            {ZODIACS.map((z) => (
              <button
                key={z.id}
                className={`aw-onb__zchip ${zodiac === z.id ? "is-on" : ""}`}
                onClick={() => setZodiac(z.id)}
              >
                <span className="aw-onb__glyph">{z.glyph}</span>
                <span className="aw-onb__zlabel">{z.label}</span>
              </button>
            ))}
          </div>
        </section>

        <button className="aw-onb__cta" onClick={handleEnter}>
          Enter Astro World
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
