// src/components/cards/TodayPanchangStrip.jsx
import { useMemo } from "react";
import GlassCard from "../common/GlassCard";
import { displayAstroValue, parseTimeRangeToMinutes } from "../../utils/astroUtils";
import { nowMinutes } from "../../utils/dateUtils";

/* ---------- icon capsules ---------- */
function MoonIcon() {
  return (
    <div className="ps-icon ps-icon--moon" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
        <path d="M13.5 9A6 6 0 0 1 6 1.5a6 6 0 1 0 7.5 7.5Z" fill="#4b2db0" opacity="0.9" />
      </svg>
    </div>
  );
}

function StarIcon() {
  return (
    <div className="ps-icon ps-icon--star" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="13" height="13" fill="none">
        <polygon
          points="8,1 10,6.5 16,6.5 11,10 13,16 8,12.5 3,16 5,10 0,6.5 6,6.5"
          fill="#7a4000"
          opacity="0.9"
        />
      </svg>
    </div>
  );
}

function FestivalIcon() {
  return (
    <div className="ps-icon ps-icon--festival" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
        <ellipse cx="8" cy="12.5" rx="4" ry="1.8" fill="#166534" opacity="0.45" />
        <path d="M8 11.5 Q6 8.5 8 5.5 Q10 8.5 8 11.5Z" fill="#ea580c" />
        <path d="M8 11 Q7.2 9.2 8 7.5 Q8.8 9.2 8 11Z" fill="#fef08a" />
      </svg>
    </div>
  );
}

function KaranaIcon() {
  return (
    <div className="ps-icon ps-icon--karana" aria-hidden="true">
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none">
        <circle cx="8" cy="8" r="5.5" stroke="#4b2db0" strokeWidth="1.5" opacity="0.7" fill="none"/>
        <circle cx="8" cy="8" r="2"   fill="#7a4fd9" opacity="0.6"/>
        <line x1="8" y1="2.5" x2="8" y2="5"  stroke="#4b2db0" strokeWidth="1.2" strokeLinecap="round" opacity="0.6"/>
        <line x1="8" y1="11" x2="8" y2="13.5" stroke="#4b2db0" strokeWidth="1.2" strokeLinecap="round" opacity="0.6"/>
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
    const srM = sr?.startM ?? 360;
    const ssM = ss?.startM ?? 1110;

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
      <div className="ps-sun-header">
        <span className="ps-sun-time ps-sun-time--rise">
          <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden="true">
            <circle cx="4.5" cy="6" r="2.2" fill="#ea580c" />
            <line x1="4.5" y1="0.5" x2="4.5" y2="2.2" stroke="#ea580c" strokeWidth="1.1" strokeLinecap="round"/>
            <line x1="1.2" y1="3"   x2="2.4" y2="3.8" stroke="#ea580c" strokeWidth="0.9" strokeLinecap="round"/>
            <line x1="7.8" y1="3"   x2="6.6" y2="3.8" stroke="#ea580c" strokeWidth="0.9" strokeLinecap="round"/>
          </svg>
          {sunriseLabel}
        </span>
        <span className="ps-sun-mid">Sun Cycle</span>
        <span className="ps-sun-time ps-sun-time--set">
          {sunsetLabel}
          <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden="true">
            <circle cx="4.5" cy="5.5" r="2.2" fill="#7c3aed" opacity="0.75"/>
            <line x1="4.5" y1="0.5" x2="4.5" y2="2.5" stroke="#7c3aed" strokeWidth="1.1" strokeLinecap="round" opacity="0.4"/>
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
          IconComp={KaranaIcon}
          label="Karana"
          primary={displayAstroValue(n.karana, displayAstroValue(n.var, "—"))}
        />
      </div>

      <SunCycleRow sunriseRaw={n.sunrise} sunsetRaw={n.sunset} />

      <style>{`
        /* Rich star speckle overlay */
        .ps-stars {
          position: absolute; inset: 0; pointer-events: none; z-index: 0; border-radius: inherit;
          background:
            radial-gradient(1.8px 1.8px at 7%  14%, rgba(155,114,239,0.55) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 75%  8%, rgba(245,200,66,0.60) 0%, transparent 100%),
            radial-gradient(2px   2px   at 92% 68%, rgba(155,114,239,0.45) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 32% 85%, rgba(245,200,66,0.45) 0%, transparent 100%),
            radial-gradient(1.2px 1.2px at 55% 42%, rgba(217,70,239,0.35) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 18% 72%, rgba(245,200,66,0.35) 0%, transparent 100%),
            radial-gradient(1px   1px   at 62% 20%, rgba(96,165,250,0.30) 0%, transparent 100%);
          animation: ps-stars-breathe 4.5s ease-in-out infinite;
        }
        @keyframes ps-stars-breathe {
          0%, 100% { opacity: 0.65; }
          50%       { opacity: 1; }
        }

        .ps-head, .ps-grid, .ps-sun-wrap { position: relative; z-index: 1; }

        .ps-head {
          font-size: 13px; font-weight: 900;
          background: linear-gradient(90deg, #2e2278 0%, #7243d4 60%, #d6a64a 100%);
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 11px; letter-spacing: 0.15px;
        }

        .ps-grid {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 9px 14px; margin-bottom: 13px;
        }

        .ps-item { display: flex; align-items: flex-start; gap: 9px; }

        /* Icon capsule — bigger glow */
        .ps-icon {
          width: 34px; height: 34px; border-radius: 11px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 12px rgba(0,0,0,0.20);
        }

        /* Moon — bright violet, strong glow */
        .ps-icon--moon {
          background: linear-gradient(135deg, #c4b5fd 0%, #8b5cf6 50%, #6d28d9 100%);
          animation: ps-moon-glow 3.5s ease-in-out infinite;
        }
        @keyframes ps-moon-glow {
          0%, 100% { box-shadow: 0 3px 10px rgba(139,92,246,0.50); }
          50%       { box-shadow: 0 3px 20px rgba(139,92,246,0.80), 0 0 12px rgba(196,160,255,0.55); }
        }

        /* Star — bright gold, twinkle */
        .ps-icon--star {
          background: linear-gradient(135deg, #fde68a 0%, #f5c842 50%, #d97706 100%);
          box-shadow: 0 3px 12px rgba(245,200,66,0.55);
          animation: ps-star-shine 3s ease-in-out infinite;
        }
        @keyframes ps-star-shine {
          0%, 100% { box-shadow: 0 3px 10px rgba(245,200,66,0.50); }
          50%       { box-shadow: 0 3px 20px rgba(245,200,66,0.80), 0 0 10px rgba(255,230,80,0.50); }
        }
        .ps-icon--star svg {
          animation: ps-star-twinkle 2.2s ease-in-out infinite;
          transform-origin: center;
        }
        @keyframes ps-star-twinkle {
          0%, 100% { opacity: 1; transform: scale(1) rotate(0deg); }
          50%       { opacity: 0.55; transform: scale(0.80) rotate(10deg); }
        }

        /* Festival — vivid emerald, flame flicker */
        .ps-icon--festival {
          background: linear-gradient(135deg, #6ee7b7 0%, #10b981 50%, #059669 100%);
          box-shadow: 0 3px 12px rgba(16,185,129,0.50);
          animation: ps-festival-glow 3s ease-in-out infinite;
        }
        @keyframes ps-festival-glow {
          0%, 100% { box-shadow: 0 3px 10px rgba(16,185,129,0.45); }
          50%       { box-shadow: 0 3px 20px rgba(16,185,129,0.75), 0 0 10px rgba(52,211,153,0.45); }
        }
        .ps-icon--festival svg {
          animation: ps-flame-flicker 1.6s ease-in-out infinite;
          transform-origin: bottom center;
        }
        @keyframes ps-flame-flicker {
          0%, 100% { transform: scaleX(1)   scaleY(1); }
          33%       { transform: scaleX(0.85) scaleY(1.10); }
          66%       { transform: scaleX(1.12) scaleY(0.93); }
        }

        /* Karana — magenta/purple, slow orbit */
        .ps-icon--karana {
          background: linear-gradient(135deg, #f0abfc 0%, #d946ef 50%, #a21caf 100%);
          box-shadow: 0 3px 12px rgba(217,70,239,0.50);
          animation: ps-karana-glow 3.5s ease-in-out infinite;
        }
        @keyframes ps-karana-glow {
          0%, 100% { box-shadow: 0 3px 10px rgba(217,70,239,0.45); }
          50%       { box-shadow: 0 3px 20px rgba(217,70,239,0.75), 0 0 12px rgba(240,171,252,0.45); }
        }
        .ps-icon--karana svg {
          animation: ps-orbit-spin 7s linear infinite;
          transform-origin: center;
        }
        @keyframes ps-orbit-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        .ps-text { min-width: 0; }
        .ps-label {
          font-size: 9px; text-transform: uppercase; letter-spacing: 0.6px;
          color: var(--text-muted); font-weight: 700; margin-bottom: 1px;
        }
        .ps-primary {
          font-size: 13.5px; font-weight: 800; color: var(--indigo);
          line-height: 1.25;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .ps-secondary {
          font-size: 10px; color: var(--text-muted); margin-top: 1px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }

        /* ===== Sun cycle — magical track ===== */
        .ps-sun-wrap {
          border-top: 1px solid rgba(155,114,239,0.20);
          padding-top: 11px;
        }
        .ps-sun-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 7px;
        }
        .ps-sun-time {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 10px; font-weight: 700; letter-spacing: 0.1px;
        }
        .ps-sun-time--rise { color: #f97316; }
        .ps-sun-time--set  { color: #8b5cf6; }
        .ps-sun-mid {
          font-size: 9.5px; font-weight: 800; color: var(--text-muted);
          text-transform: uppercase; letter-spacing: 0.6px; opacity: 0.55;
        }

        .ps-sun-track {
          position: relative; height: 24px;
          display: flex; align-items: center; padding: 0 11px;
        }
        .ps-sun-rail {
          flex: 1; height: 6px; border-radius: 6px;
          background: linear-gradient(
            90deg,
            #8b5cf6 0%, #a78bfa 8%,
            #f97316 20%, #fbbf24 35%,
            #f5c842 50%,
            #fbbf24 65%, #f97316 80%,
            #a78bfa 92%, #8b5cf6 100%
          );
          opacity: 0.80;
          box-shadow: 0 1px 8px rgba(245,200,66,0.30);
        }
        .ps-sun-orb {
          position: absolute; top: 50%;
          transform: translate(-50%, -50%);
          width: 24px; height: 24px; border-radius: 50%;
          background: radial-gradient(circle at 36% 34%, #fef9c3 0%, #fbbf24 35%, #f97316 65%, #ea580c 100%);
          box-shadow:
            0 0 0 4px rgba(251,191,36,0.35),
            0 0 18px 6px rgba(249,115,22,0.65),
            0 0 30px 10px rgba(245,200,66,0.30);
          animation: ps-orb-glow 2.2s ease-in-out infinite;
          z-index: 2; pointer-events: none;
        }
        .ps-sun-orb--dim { opacity: 0.38; filter: grayscale(0.55); }
        @keyframes ps-orb-glow {
          0%, 100% { box-shadow: 0 0 0 3px rgba(251,191,36,0.30), 0 0 14px 5px rgba(249,115,22,0.55); }
          50%       { box-shadow: 0 0 0 6px rgba(251,191,36,0.50), 0 0 26px 10px rgba(249,115,22,0.80), 0 0 40px 16px rgba(245,200,66,0.35); }
        }
      `}</style>
    </GlassCard>
  );
}
