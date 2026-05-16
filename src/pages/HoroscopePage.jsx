// src/pages/HoroscopePage.jsx
import "./HoroscopePage.css";
import Header from "../components/layout/Header";
import GlassCard from "../components/common/GlassCard";
import StatusBadge from "../components/common/StatusBadge";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import { getDailyHoroscope } from "../services/astroDataService";
import {
  ZODIACS,
  LANGUAGES,
  LS_KEYS,
  savePref,
  pickLuckyNumber,
  safeNumber,
  nz,
} from "../utils/astroUtils";
import { Sparkles } from "lucide-react";
import useFetchData from "../utils/useFetchData";

const CATEGORIES = [
  { key: "career", label: "Career" },
  { key: "finances", label: "Finances" },
  { key: "relationship", label: "Relationship" },
  { key: "health", label: "Health" },
  { key: "travel", label: "Travel" },
  { key: "family", label: "Family" },
  { key: "friends", label: "Friends" },
  { key: "physique", label: "Physique" },
  { key: "status", label: "Status" },
];

function CategoryRow({ label, value }) {
  const score = safeNumber(value, null);
  const text = typeof value === "string" && isNaN(parseFloat(value)) ? value : null;
  return (
    <div className="aw-hp__catrow">
      <span className="aw-hp__catlbl">{label}</span>
      {score !== null ? (
        <div className="aw-hp__bar">
          <div className="aw-hp__bar-fill" style={{ width: `${Math.min(100, Math.max(0, score))}%` }} />
          <span className="aw-hp__bar-num">{score}</span>
        </div>
      ) : (
        <span className="aw-hp__cattext">{nz(text)}</span>
      )}
    </div>
  );
}

export default function HoroscopePage({ prefs, date, onPrefsChange }) {
  const { loading, data: horoscope } = useFetchData(
    () => getDailyHoroscope({ date, lang: prefs.language }),
    [date, prefs.language]
  );

  const sign = horoscope?.signs?.[prefs.zodiac] || null;
  const meta = ZODIACS.find((z) => z.id === prefs.zodiac);

  const total = sign ? safeNumber(sign.totalScore, null) : null;
  const lucky = sign ? pickLuckyNumber(sign) : null;
  const colorName = sign?.luckyColor || sign?.raw?.lucky_color;
  const colorCode = sign?.luckyColorCode || sign?.raw?.lucky_color_code || "#d6a64a";
  const botResponse = sign?.botResponse || sign?.raw?.bot_response || "";

  const handleZodiac = (id) => {
    savePref(LS_KEYS.zodiac, id);
    onPrefsChange({ ...prefs, zodiac: id });
  };

  const handleLang = (code) => {
    savePref(LS_KEYS.language, code);
    onPrefsChange({ ...prefs, language: code });
  };

  return (
    <div className="aw-hp">
      <Header title="Horoscope" city={prefs.city} lang={prefs.language} date={date} />

      <div className="aw-hp__body">
        {/* Zodiac strip */}
        <div className="aw-hp__zstrip">
          {ZODIACS.map((z) => (
            <button
              key={z.id}
              className={`aw-hp__zbtn ${prefs.zodiac === z.id ? "is-on" : ""}`}
              onClick={() => handleZodiac(z.id)}
            >
              <span className="aw-hp__zglyph">{z.glyph}</span>
              <span className="aw-hp__zname">{z.label}</span>
            </button>
          ))}
        </div>

        {/* Language quick selector */}
        <div className="aw-hp__lang">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              className={`aw-hp__langbtn ${prefs.language === l.code ? "is-on" : ""}`}
              onClick={() => handleLang(l.code)}
            >
              {l.label}
            </button>
          ))}
        </div>

        {loading && <LoadingState height={160} />}

        {!loading && !horoscope && (
          <EmptyState
            title="Horoscope not available"
            message="Today's data is not loaded yet."
          />
        )}

        {!loading && horoscope && !sign && (
          <EmptyState
            title={`${meta?.label || prefs.zodiac} not in today's data`}
            message="Try another sign or come back later."
          />
        )}

        {!loading && sign && (
          <>
            <GlassCard variant="gold">
              <div className="aw-hp__top">
                <div className="aw-hp__signbig">{meta?.glyph || "✦"}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="aw-hp__signname">{meta?.label || prefs.zodiac}</div>
                  <div className="aw-hp__signsub">Today's Reading</div>
                </div>
                {total !== null && (
                  <div className="aw-hp__totalwrap">
                    <div className="aw-hp__total">{total}</div>
                    <div className="aw-hp__totalbl">/100</div>
                  </div>
                )}
              </div>

              <div className="aw-hp__lucky">
                {colorName && (
                  <span className="aw-hp__lcolor">
                    <span className="aw-hp__lswatch" style={{ background: colorCode }} />
                    {colorName}
                  </span>
                )}
                {lucky !== null && lucky !== undefined && (
                  <StatusBadge tone="gold" small>
                    <Sparkles size={11} style={{ marginRight: 2 }} />
                    Lucky {lucky}
                  </StatusBadge>
                )}
              </div>
            </GlassCard>

            {botResponse && (
              <GlassCard>
                <div className="aw-hp__sectitle">Daily Message</div>
                <p className="aw-hp__msg">{botResponse}</p>
              </GlassCard>
            )}

            <GlassCard>
              <div className="aw-hp__sectitle">Life Areas</div>
              {CATEGORIES.map((c) => (
                <CategoryRow key={c.key} label={c.label} value={sign[c.key]} />
              ))}
            </GlassCard>
          </>
        )}
      </div>
    </div>
  );
}
