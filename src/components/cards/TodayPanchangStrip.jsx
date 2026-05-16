// src/components/cards/TodayPanchangStrip.jsx
import { useMemo } from "react";
import GlassCard from "../common/GlassCard";
import { displayAstroValue, parseTimeRangeToMinutes } from "../../utils/astroUtils";
import { nowMinutes } from "../../utils/dateUtils";

/* ---------- icon capsules ---------- */
function MoonIcon() {
  return (
    <div className="ps-icon ps-icon--moon" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none">
        <path d="M13.5 9A6 6 0 0 1 6 1.5a6 6 0 1 0 7.5 7.5Z" fill="#4b2db0" opacity="0.9" />
      </svg>
    </div>
  );
}

function StarIcon() {
  return (
    <div className="ps-icon ps-icon--star" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="12" height="12" fill="none">
        <polygon
          points="8,1 10,6.5 16,6.5 11,10 13,16 8,12.5 3,16 5,10 0,6.5 6,6.5"
          fill="#c8880a"
          opacity="0.9"
        />
      </svg>
    </div>
  );
}

function FestivalIcon() {
  return (
    <div className="ps-icon ps-icon--festival" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none">
        <ellipse cx="8" cy="12.5" rx="4" ry="1.8" fill="#16a34a" opacity="0.45" />
        <path d="M8 11.5 Q6 8.5 8 5.5 Q10 8.5 8 11.5Z" fill="#f97316" />
        <path d="M8 11 Q7.1 9 8 7 Q8.9 9 8 11Z" fill="#fef08a" />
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

/* ---------- sun cycle track ---------- */
function SunCycleRow({ sunriseRaw, sunsetRaw }) {
  const { pct, sunriseLabel, sunsetLabel, isDaytime } = useMemo(() => {
    const sr = parseTimeRangeToMinutes(sunriseRaw);
    const ss = parseTimeRangeToMinutes(sunsetRaw);
    const srM = sr?.startM ?? 360;   // fallback 6:00 AM
    const ssM = ss?.startM ?? 1110;  // fallback 6:30 PM

    const now = nowMinutes();
    const raw = ssM > srM ? (now - srM) / (ssM - srM) : 0.5;
    const pct = Math.max(0, Math.min(1, raw));

    function minsToLabel(m) {
      if (m == null) return "—";
      const h24 = Math.floor(m / 60);
      const min = m % 60;
      const ampm = h24 >= 12 ? "PM" : "AM";
      const h12 = h24 % 12 || 12;
      return `${h12}:${String(min).padStart(2, "0")} ${ampm}`;
    }

    return {
      pct,
      sunriseLabel: minsToLabel(srM),
      sunsetLabel:  minsToLabel(ssM),
      isDaytime: pct > 0 && pct < 1,
    };
  }, [sunriseRaw, sunsetRaw]);

  return (
    <div className="ps-sun-wrap">
      <div className="ps-sun-times">
        <span className="ps-sun-time ps-sun-time--rise">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
            <circle cx="5" cy="7" r="2.5" fill="#f97316" opacity="0.9" />
            <line x1="5" y1="1" x2="5" y2="3" stroke="#f97316" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="1.5" y1="3.5" x2="2.8" y2="4.5" stroke="#f97316" strokeWidth="1" strokeLinecap="round" />
            <line x1="8.5" y1="3.5" x2="7.2" y2="4.5" stroke="#f97316" strokeWidth="1" strokeLinecap="round" />
          </svg>
          {sunriseLabel}
        </span>
        <span className="ps-sun-label-mid">Sun Cycle</span>
        <span className="ps-sun-time ps-sun-time--set">
          {sunsetLabel}
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
            <circle cx="5" cy="6" r="2.5" fill="#7c3aed" opacity="0.7" />
            <line x1="5" y1="1" x2="5" y2="2.5" stroke="#7c3aed" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
          </svg>
        </span>
      </div>

      <div className="ps-sun-track">
        <div className="ps-sun-rail" />
        <div
          className={`ps-sun-orb ${isDaytime ? "" : "ps-sun-orb--dim"}`}
          style={{ left: `${Math.round(pct * 100)}%` }}
          aria-label={`Sun at ${Math.round(pct * 100)}% of day`}
        />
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

  return (
    <GlassCard variant="cream">
      {/* star speckle texture */}
      <div className="ps-stars" aria-hidden="true" />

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
          IconComp={FestivalIcon}
          label="Festival"
          primary={festName || "None today"}
        />
        <StripItem
          IconComp={MoonIcon}
          label="Karana"
          primary={displayAstroValue(n.karana, displayAstroValue(n.var, "—"))}
        />
      </div>

      <SunCycleRow sunriseRaw={n.sunrise} sunsetRaw={n.sunset} />

      <style>{`
        /* card relative so stars overlay works */
        .ps-stars {
          position: absolute; inset: 0; pointer-events: none; z-index: 0; border-radius: inherit;
          background:
            radial-gradient(1.2px 1.2px at 8%  15%, rgba(122,79,217,0.3)  0%, transparent 100%),
            radial-gradient(1px   1px   at 72%  8%, rgba(214,166,74,0.3)  0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 90% 65%, rgba(122,79,217,0.2)  0%, transparent 100%),
            radial-gradient(1px   1px   at 35% 82%, rgba(214,166,74,0.22) 0%, transparent 100%),
            radial-gradient(1px   1px   at 55% 42%, rgba(122,79,217,0.15) 0%, transparent 100%),
            radial-gradient(1.2px 1.2px at 18% 70%, rgba(214,166,74,0.18) 0%, transparent 100%);
        }

        /* ensure GlassCard inner content is above texture */
        .ps-head, .ps-grid, .ps-sun-wrap { position: relative; z-index: 1; }

        .ps-head {
          font-size: 13px; font-weight: 800; color: var(--indigo);
          margin-bottom: 10px; letter-spacing: 0.1px;
        }

        .ps-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px 14px;
          margin-bottom: 12px;
        }

        .ps-item {
          display: flex; align-items: flex-start; gap: 8px;
        }

        /* icon capsule */
        .ps-icon {
          width: 28px; height: 28px; border-radius: 9px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 2px 6px rgba(0,0,0,0.1);
        }

        /* Moon — purple, glow pulse */
        .ps-icon--moon {
          background: linear-gradient(135deg, #ddd4ff 0%, #b8a8f8 100%);
          animation: ps-moon-glow 3.8s ease-in-out infinite;
        }
        @keyframes ps-moon-glow {
          0%, 100% { box-shadow: 0 0 0 0   rgba(122,79,217,0); }
          50%       { box-shadow: 0 0 9px 3px rgba(122,79,217,0.35); }
        }

        /* Star — gold, twinkle */
        .ps-icon--star {
          background: linear-gradient(135deg, #fde68a 0%, #f7c948 100%);
        }
        .ps-icon--star svg {
          animation: ps-star-twinkle 2.4s ease-in-out infinite;
          transform-origin: center;
        }
        @keyframes ps-star-twinkle {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.45; transform: scale(0.75); }
        }

        /* Festival — green, flame flicker */
        .ps-icon--festival {
          background: linear-gradient(135deg, #bbf7d0 0%, #4ade80 100%);
        }
        .ps-icon--festival svg {
          animation: ps-flame-flicker 1.8s ease-in-out infinite;
          transform-origin: bottom center;
        }
        @keyframes ps-flame-flicker {
          0%, 100% { transform: scaleX(1)   scaleY(1); }
          33%       { transform: scaleX(0.9) scaleY(1.05); }
          66%       { transform: scaleX(1.1) scaleY(0.96); }
        }

        /* text */
        .ps-text { min-width: 0; }
        .ps-label {
          font-size: 9px; text-transform: uppercase; letter-spacing: 0.55px;
          color: var(--text-muted); font-weight: 700; margin-bottom: 1px;
        }
        .ps-primary {
          font-size: 13px; font-weight: 800; color: var(--indigo);
          line-height: 1.25;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .ps-secondary {
          font-size: 10px; color: var(--text-muted); margin-top: 1px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }

        /* ===== Sun cycle track ===== */
        .ps-sun-wrap {
          margin-top: 2px;
          border-top: 1px solid rgba(122,79,217,0.1);
          padding-top: 10px;
        }

        .ps-sun-times {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 6px;
        }
        .ps-sun-time {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 10px; font-weight: 700; color: var(--text-muted);
          letter-spacing: 0.1px;
        }
        .ps-sun-time--rise { color: #b45309; }
        .ps-sun-time--set  { color: #5b21b6; opacity: 0.8; }
        .ps-sun-label-mid {
          font-size: 9.5px; font-weight: 800; color: var(--text-muted);
          text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.6;
        }

        /* track */
        .ps-sun-track {
          position: relative;
          height: 20px;
          display: flex;
          align-items: center;
          padding: 0 10px;
        }

        .ps-sun-rail {
          flex: 1;
          height: 4px;
          border-radius: 4px;
          background: linear-gradient(
            90deg,
            #c4b5fd 0%,
            #f97316 25%,
            #fbbf24 50%,
            #f97316 75%,
            #c4b5fd 100%
          );
          opacity: 0.55;
        }

        /* orb floats on top of rail */
        .ps-sun-orb {
          position: absolute;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 20px; height: 20px;
          border-radius: 50%;
          background: radial-gradient(circle at 38% 36%, #fef9c3 0%, #fbbf24 40%, #f97316 75%, #ea580c 100%);
          box-shadow: 0 0 0 3px rgba(251,191,36,0.25), 0 0 12px 4px rgba(249,115,22,0.4);
          animation: ps-orb-glow 2.2s ease-in-out infinite;
          z-index: 2;
          pointer-events: none;
        }
        .ps-sun-orb--dim {
          opacity: 0.45;
          filter: grayscale(0.4);
        }
        @keyframes ps-orb-glow {
          0%, 100% { box-shadow: 0 0 0 3px rgba(251,191,36,0.25), 0 0 10px 3px rgba(249,115,22,0.35); }
          50%       { box-shadow: 0 0 0 5px rgba(251,191,36,0.35), 0 0 18px 6px rgba(249,115,22,0.55); }
        }
      `}</style>
    </GlassCard>
  );
}
