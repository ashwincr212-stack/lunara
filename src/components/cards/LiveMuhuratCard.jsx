// src/components/cards/LiveMuhuratCard.jsx
import StatusBadge from "../common/StatusBadge";
import { Clock3, Sun, Moon } from "lucide-react";
import useLiveCountdown from "../../hooks/useLiveCountdown";
import {
  findActiveWindow,
  findNextBestWindow,
  categoryColor,
  nz,
  getCountdownToEnd,
  getCountdownToStart,
  formatCountdown,
  getWindowStatusText,
  formatWindowTimeRange,
  getWindowProgress,
} from "../../utils/astroUtils";

/* ---------- SVG progress ring ---------- */
function ProgressRing({ progress = 0, color = "#d6a64a" }) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const clampedP = Math.max(0, Math.min(1, progress));
  const offset = circ * (1 - clampedP);
  return (
    <svg width="84" height="84" viewBox="0 0 84 84" style={{ transform: "rotate(-90deg)", display: "block" }}>
      <circle cx="42" cy="42" r={r} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="7" />
      <circle
        cx="42" cy="42" r={r} fill="none"
        stroke={color} strokeWidth="7"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.8s ease" }}
      />
    </svg>
  );
}

/* ---------- Day/night detection ---------- */
function isInDayArray(win, advanced) {
  if (!win || !advanced) return true;
  const dayWins = advanced.choghadiya?.day || [];
  return dayWins.some((w) => w.muhurat === win.muhurat && w.start === win.start);
}

/* ---------- Tone → visual theme ---------- */
const THEMES = {
  auspicious: {
    bg: "linear-gradient(145deg, #fffbef 0%, #fef3c4 55%, #fde68a 100%)",
    border: "rgba(214,166,74,0.4)",
    ringColor: "#d6a64a",
    nameColor: "#5c3c08",
    timeColor: "#7a5018cc",
    accentColor: "#c8880a",
    subtleText: "#8a6020",
    divider: "rgba(214,166,74,0.25)",
  },
  good: {
    bg: "linear-gradient(145deg, #eff6ff 0%, #dbeafe 55%, #bfdbfe 100%)",
    border: "rgba(59,130,246,0.3)",
    ringColor: "#3b82f6",
    nameColor: "#1e3a5f",
    timeColor: "#2a4ea3cc",
    accentColor: "#2563eb",
    subtleText: "#3660a8",
    divider: "rgba(59,130,246,0.2)",
  },
  avoid: {
    bg: "linear-gradient(145deg, #fff5f5 0%, #fee2e2 55%, #fecaca 100%)",
    border: "rgba(220,80,80,0.3)",
    ringColor: "#dc6060",
    nameColor: "#7f1d1d",
    timeColor: "#a13030cc",
    accentColor: "#c94040",
    subtleText: "#9b2c2c",
    divider: "rgba(220,80,80,0.2)",
  },
  neutral: {
    bg: "linear-gradient(145deg, #f5f3ff 0%, #ede9fe 55%, #ddd6fe 100%)",
    border: "rgba(122,79,217,0.25)",
    ringColor: "#7a4fd9",
    nameColor: "#2e2278",
    timeColor: "#4b2db0cc",
    accentColor: "#6243c4",
    subtleText: "#5b45a0",
    divider: "rgba(122,79,217,0.2)",
  },
};

export default function LiveMuhuratCard({ advanced, onOpen }) {
  useLiveCountdown(); // re-render every second

  const active = findActiveWindow(advanced);
  const next = active ? null : findNextBestWindow(advanced);
  const candidate = active || next;

  if (!candidate) {
    return (
      <div className="lm-wrap" onClick={onOpen} style={{ cursor: "pointer" }}>
        <div className="lm-card" style={{ background: THEMES.neutral.bg, borderColor: THEMES.neutral.border }}>
          <div className="lm-label">Live Muhurat</div>
          <div className="lm-name" style={{ color: THEMES.neutral.nameColor }}>No window data</div>
          <div className="lm-advice" style={{ color: THEMES.neutral.subtleText }}>
            Check the panchang for today's timings.
          </div>
        </div>
        <Styles />
      </div>
    );
  }

  const isActive = !!active;
  const tone = categoryColor(candidate);
  const theme = THEMES[tone] || THEMES.neutral;
  const progress = isActive ? getWindowProgress(candidate) : 0;

  const countdownMs = isActive
    ? getCountdownToEnd(candidate)
    : getCountdownToStart(candidate);
  const countdownLabel =
    countdownMs != null && countdownMs > 0
      ? isActive
        ? `Ends in ${formatCountdown(countdownMs)}`
        : `Starts in ${formatCountdown(countdownMs)}`
      : isActive
      ? "Ending soon"
      : "Starting soon";

  const muhuratName = nz(candidate.muhurat, "Muhurat");
  const timeRange = formatWindowTimeRange(candidate);
  const advice = getWindowStatusText(candidate);
  const category =
    candidate.category ||
    candidate.type ||
    (candidate.isAuspicious ? "Auspicious" : candidate.isAvoid ? "Avoid" : "Good");

  const isDay = isInDayArray(candidate, advanced);
  const pct = Math.round(progress * 100);

  return (
    <div className="lm-wrap" onClick={onOpen} style={{ cursor: "pointer" }}>
      {/* animated glow */}
      <div
        className="lm-glow"
        style={{ background: theme.ringColor, opacity: 0.18 }}
        aria-hidden="true"
      />

      <div
        className="lm-card"
        style={{ background: theme.bg, borderColor: theme.border }}
      >
        {/* Top row: label + day/night icon */}
        <div className="lm-header">
          <span className="lm-label" style={{ color: theme.subtleText }}>
            {isActive ? "🔴 Live Muhurat" : "⏭ Next Window"}
          </span>
          {isDay
            ? <Sun size={14} color={theme.subtleText} />
            : <Moon size={14} color={theme.subtleText} />}
        </div>

        {/* Body: name + ring */}
        <div className="lm-body">
          <div className="lm-left">
            <div className="lm-name" style={{ color: theme.nameColor }}>{muhuratName}</div>
            <div className="lm-time" style={{ color: theme.timeColor }}>{timeRange}</div>
            <StatusBadge tone={tone} small>{category}</StatusBadge>
          </div>

          <div className="lm-ring-wrap">
            <ProgressRing progress={progress} color={theme.ringColor} />
            <div className="lm-ring-inner">
              {isActive ? (
                <>
                  <span className="lm-pct" style={{ color: theme.accentColor }}>{pct}</span>
                  <span className="lm-pct-lbl" style={{ color: theme.subtleText }}>%</span>
                </>
              ) : (
                <Clock3 size={22} color={theme.accentColor} />
              )}
            </div>
          </div>
        </div>

        {/* Bottom: countdown + advice */}
        <div className="lm-footer" style={{ borderTopColor: theme.divider }}>
          <div className="lm-countdown" style={{ color: theme.accentColor }}>{countdownLabel}</div>
          <div className="lm-advice" style={{ color: theme.subtleText }}>{advice}</div>
        </div>
      </div>

      <Styles />
    </div>
  );
}

function Styles() {
  return (
    <style>{`
      .lm-wrap {
        position: relative;
      }
      .lm-glow {
        position: absolute; inset: -4px;
        border-radius: 26px;
        filter: blur(20px);
        animation: lm-glow-pulse 3s ease-in-out infinite;
        pointer-events: none; z-index: 0;
      }
      @keyframes lm-glow-pulse {
        0%, 100% { opacity: 0.12; transform: scale(0.97); }
        50%       { opacity: 0.22; transform: scale(1.02); }
      }
      .lm-card {
        position: relative; z-index: 1;
        border-radius: 22px;
        border: 1px solid;
        padding: 16px;
        box-shadow: 0 6px 24px rgba(74,45,176,0.10);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        cursor: pointer;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .lm-card:active { transform: scale(0.985); box-shadow: 0 2px 12px rgba(74,45,176,0.08); }
      .lm-header {
        display: flex; align-items: center; justify-content: space-between;
        margin-bottom: 10px;
      }
      .lm-label {
        font-size: 11px; font-weight: 700;
        text-transform: uppercase; letter-spacing: 0.5px;
      }
      .lm-body {
        display: flex; justify-content: space-between; align-items: center; gap: 8px;
      }
      .lm-left { flex: 1; min-width: 0; }
      .lm-name {
        font-size: 28px; font-weight: 800; line-height: 1.08;
        margin-bottom: 3px;
        letter-spacing: -0.5px;
      }
      .lm-time {
        font-size: 13px; font-weight: 600; margin-bottom: 7px;
      }
      .lm-ring-wrap {
        position: relative; flex-shrink: 0;
      }
      .lm-ring-inner {
        position: absolute; inset: 0;
        display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 0px;
      }
      .lm-pct {
        font-size: 20px; font-weight: 800; line-height: 1;
      }
      .lm-pct-lbl {
        font-size: 10px; font-weight: 700; letter-spacing: 0.3px;
      }
      .lm-footer {
        margin-top: 12px; padding-top: 10px;
        border-top: 1px solid;
      }
      .lm-countdown {
        font-size: 17px; font-weight: 800; line-height: 1.2;
      }
      .lm-advice {
        font-size: 12px; font-weight: 500; margin-top: 2px;
      }
    `}</style>
  );
}
