// src/components/cards/TodayPanchangStrip.jsx
// Compact single-card Panchang strip with animated icons.
import GlassCard from "../common/GlassCard";
import { displayAstroValue, displayTimeRange } from "../../utils/astroUtils";

/* ---------- animated icon wrappers ---------- */
function MoonIcon() {
  return (
    <div className="ps-icon ps-icon--moon">
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none">
        <path
          d="M13.5 9A6 6 0 0 1 6 1.5a6 6 0 1 0 7.5 7.5Z"
          fill="#4b2db0"
          opacity="0.85"
        />
      </svg>
    </div>
  );
}

function StarIcon() {
  return (
    <div className="ps-icon ps-icon--star">
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none">
        <polygon
          points="8,1 10,6.5 16,6.5 11,10 13,16 8,12.5 3,16 5,10 0,6.5 6,6.5"
          fill="#c8880a"
          opacity="0.85"
        />
      </svg>
    </div>
  );
}

function SunIcon() {
  return (
    <div className="ps-icon ps-icon--sun">
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
        <circle cx="8" cy="8" r="3.2" fill="#e05a00" />
        <g stroke="#e05a00" strokeWidth="1.4" strokeLinecap="round" opacity="0.7">
          <line x1="8" y1="1" x2="8" y2="3" />
          <line x1="8" y1="13" x2="8" y2="15" />
          <line x1="1" y1="8" x2="3" y2="8" />
          <line x1="13" y1="8" x2="15" y2="8" />
          <line x1="3.1" y1="3.1" x2="4.5" y2="4.5" />
          <line x1="11.5" y1="11.5" x2="12.9" y2="12.9" />
          <line x1="3.1" y1="12.9" x2="4.5" y2="11.5" />
          <line x1="11.5" y1="4.5" x2="12.9" y2="3.1" />
        </g>
      </svg>
    </div>
  );
}

function FestivalIcon() {
  return (
    <div className="ps-icon ps-icon--festival">
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none">
        {/* Diya flame */}
        <ellipse cx="8" cy="12" rx="4.5" ry="2" fill="#22c55e" opacity="0.5" />
        <path d="M8 11 Q6 8 8 5 Q10 8 8 11Z" fill="#f97316" />
        <path d="M8 11 Q7 9 8 7 Q9 9 8 11Z" fill="#fef08a" />
      </svg>
    </div>
  );
}

/* ---------- strip item ---------- */
function StripItem({ IconComp, label, primary, secondary }) {
  return (
    <div className="ps-item">
      <IconComp />
      <div className="ps-text">
        <div className="ps-label">{label}</div>
        <div className="ps-primary">{primary}</div>
        {secondary && <div className="ps-secondary">{secondary}</div>}
      </div>
    </div>
  );
}

/* ---------- main component ---------- */
export default function TodayPanchangStrip({ panchang, festivals }) {
  const n = panchang?.normalized || {};

  const firstFestival = Array.isArray(festivals) && festivals.length > 0 ? festivals[0] : null;
  const festName =
    typeof firstFestival === "string"
      ? firstFestival
      : firstFestival?.festival_name ||
        firstFestival?.name ||
        firstFestival?.title ||
        firstFestival?.summary ||
        displayAstroValue(firstFestival, "");

  const sunRise = displayTimeRange(n.sunrise);
  const sunSet  = n.sunset ? displayTimeRange(n.sunset) : null;
  const sunText = sunSet ? `${sunRise} / ${sunSet}` : sunRise;

  return (
    <GlassCard variant="cream">
      <div className="ps-head">Today's Panchang</div>

      <div className="ps-grid">
        <StripItem
          IconComp={MoonIcon}
          label="Tithi"
          primary={displayAstroValue(n.tithi)}
          secondary={displayAstroValue(n.paksha, "")}
        />
        <StripItem
          IconComp={StarIcon}
          label="Nakshatra"
          primary={displayAstroValue(n.nakshatra)}
          secondary={displayAstroValue(n.yoga, "")}
        />
        <StripItem
          IconComp={SunIcon}
          label="Sunrise / Set"
          primary={sunText}
        />
        <StripItem
          IconComp={FestivalIcon}
          label="Festival"
          primary={festName || "None today"}
        />
      </div>

      <style>{`
        .ps-head {
          font-size: 13px; font-weight: 800; color: var(--indigo);
          margin-bottom: 10px; letter-spacing: 0.1px;
        }
        .ps-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px 12px;
        }
        .ps-item {
          display: flex; align-items: flex-start; gap: 8px;
        }
        .ps-icon {
          width: 26px; height: 26px; border-radius: 8px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 2px 6px rgba(0,0,0,0.08);
        }

        /* Moon — purple bg, glow pulse */
        .ps-icon--moon {
          background: linear-gradient(135deg, #d8d0ff 0%, #b8a8f8 100%);
          animation: ps-moon-glow 3.5s ease-in-out infinite;
        }
        @keyframes ps-moon-glow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(122,79,217,0); }
          50%       { box-shadow: 0 0 8px 3px rgba(122,79,217,0.28); }
        }

        /* Star — gold bg, twinkle */
        .ps-icon--star {
          background: linear-gradient(135deg, #fde68a 0%, #f7c948 100%);
        }
        .ps-icon--star svg {
          animation: ps-star-twinkle 2.2s ease-in-out infinite;
          transform-origin: center;
        }
        @keyframes ps-star-twinkle {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.5; transform: scale(0.8); }
        }

        /* Sun — orange bg, slow spin */
        .ps-icon--sun {
          background: linear-gradient(135deg, #fdba74 0%, #f97316 80%);
        }
        .ps-icon--sun svg {
          animation: ps-sun-spin 14s linear infinite;
          transform-origin: center;
        }
        @keyframes ps-sun-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        /* Festival — green bg, bounce */
        .ps-icon--festival {
          background: linear-gradient(135deg, #bbf7d0 0%, #4ade80 100%);
        }
        .ps-icon--festival svg {
          animation: ps-fest-bounce 2.6s ease-in-out infinite;
        }
        @keyframes ps-fest-bounce {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-2px); }
        }

        /* Text */
        .ps-text { min-width: 0; }
        .ps-label {
          font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.5px;
          color: var(--text-muted); font-weight: 700; margin-bottom: 1px;
        }
        .ps-primary {
          font-size: 13px; font-weight: 800; color: var(--indigo);
          line-height: 1.2;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .ps-secondary {
          font-size: 10.5px; color: var(--text-muted); margin-top: 1px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
      `}</style>
    </GlassCard>
  );
}
