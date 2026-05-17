// src/components/cards/DailyLiveTimingsCard.jsx
// Premium "Live Astro Alerts" — Good Time + Rahu Kalam + Yamagandam
import { Sparkles, Zap, ChevronRight, Moon } from "lucide-react";
import useLiveCountdown from "../../hooks/useLiveCountdown";
import {
  findActiveWindow,
  findNextBestWindow,
  formatWindowTimeRange,
  getCountdownToEnd,
  getCountdownToStart,
  formatCompactCountdown,
  parseTimeRangeToMinutes,
  getTimingStatus,
  getTimingStatusLabel,
  formatTimingRange,
  getTimingProgress,
  getWindowProgress,
  nz,
} from "../../utils/astroUtils";

/* ---------- helpers ---------- */
function findActiveGoodWindow(advanced) {
  if (!advanced) return null;
  const active = findActiveWindow(advanced);
  if (active && !active.isAvoid) return active;
  return null;
}

/* ---------- animated pulsing dot ---------- */
function LiveDot({ color }) {
  return <span className="dlt-dot" style={{ background: color }} aria-hidden="true" />;
}

/* ---------- slim progress bar ---------- */
function ProgressBar({ progress, variant }) {
  const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));
  return (
    <div className="dlt-pbar">
      <div
        className={`dlt-pbar__fill dlt-pbar__fill--${variant}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/* ---------- Good Time row ---------- */
function GoodTimeRow({ advanced }) {
  const activeGood = findActiveGoodWindow(advanced);
  const nextBest   = activeGood ? null : findNextBestWindow(advanced);
  const win        = activeGood || nextBest;
  const isActive   = !!activeGood;

  if (!win) {
    return (
      <div className="dlt-done-line">
        <Sparkles size={10} className="dlt-done-icon" />
        {advanced
          ? "Good timings are completed for today"
          : "No timing data available"}
      </div>
    );
  }

  const timeRange   = formatWindowTimeRange(win);
  const countdownMs = isActive ? getCountdownToEnd(win) : getCountdownToStart(win);
  const chipText    =
    countdownMs != null && countdownMs > 0
      ? isActive
        ? `Ends in ${formatCompactCountdown(countdownMs)}`
        : `Starts in ${formatCompactCountdown(countdownMs)}`
      : isActive ? "Ending soon" : "Coming soon";
  const progress = isActive ? getWindowProgress(win) : 0;

  return (
    <div className={`dlt-row ${isActive ? "dlt-row--good-active" : "dlt-row--good-next"}`}>
      <div className="dlt-row__head">
        <span className={`dlt-row__lbl ${isActive ? "dlt-row__lbl--gold" : "dlt-row__lbl--blue"}`}>
          <Sparkles size={11} />
          {isActive ? "Good time now" : "Next good time"}
        </span>
        <span className={`dlt-chip ${isActive ? "dlt-chip--green" : "dlt-chip--blue"}`}>
          {isActive && <LiveDot color="#16a34a" />}
          {chipText}
        </span>
      </div>
      <div className="dlt-row__name">{nz(win.muhurat, "Muhurat")}</div>
      <div className="dlt-row__time">{timeRange}</div>
      {isActive && <ProgressBar progress={progress} variant="gold" />}
      <div className="dlt-row__advice">
        {isActive ? "Good for important starts" : "Good window coming up"}
      </div>
    </div>
  );
}

/* ---------- Rahu Kalam / Yamagandam row (active or upcoming only) ---------- */
function KalamRow({ label, value, advice }) {
  const range  = parseTimeRangeToMinutes(value);
  const status = range ? getTimingStatus(range.startM, range.endM) : null;

  if (!range || status === "over") return null;

  const timeDisplay = formatTimingRange(value);
  const statusLabel = getTimingStatusLabel(range.startM, range.endM);
  const progress    = status === "active" ? getTimingProgress(range.startM, range.endM) : 0;

  const rowClass  = status === "active" ? "dlt-row--kalam-active" : "dlt-row--kalam-next";
  const chipClass = status === "active" ? "dlt-chip--red"         : "dlt-chip--amber";

  return (
    <div className={`dlt-row ${rowClass}`}>
      <div className="dlt-row__head">
        <span className={`dlt-row__lbl ${status === "active" ? "dlt-row__lbl--red" : "dlt-row__lbl--amber"}`}>
          {label}
        </span>
        <span className={`dlt-chip ${chipClass}`}>
          {status === "active" && <LiveDot color="#dc2626" />}
          {statusLabel}
        </span>
      </div>
      <div className="dlt-row__time">{timeDisplay}</div>
      {status === "active" && <ProgressBar progress={progress} variant="amber" />}
      <div className="dlt-row__advice">{advice}</div>
    </div>
  );
}

/* ---------- "All done for today" premium state ---------- */
function AllDoneState() {
  return (
    <div className="dlt-alldone">
      <div className="dlt-alldone__orb" aria-hidden="true">
        <Moon size={16} />
      </div>
      <div className="dlt-alldone__text">
        <div className="dlt-alldone__title">Today's caution windows are complete</div>
        <div className="dlt-alldone__sub">Evening is open for regular work</div>
      </div>
    </div>
  );
}

/* ---------- Main card ---------- */
export default function DailyLiveTimingsCard({ advanced, panchang, onOpen }) {
  useLiveCountdown();
  const n = panchang?.normalized || {};

  const rahuRange  = parseTimeRangeToMinutes(n.rahuKalam);
  const yamaRange  = parseTimeRangeToMinutes(n.yamagandam);
  const rahuStatus = rahuRange ? getTimingStatus(rahuRange.startM, rahuRange.endM) : null;
  const yamaStatus = yamaRange ? getTimingStatus(yamaRange.startM, yamaRange.endM) : null;

  const overdone = [
    rahuStatus === "over" ? "Rahu Kalam" : null,
    yamaStatus === "over" ? "Yamagandam" : null,
  ].filter(Boolean);

  // Detect full "all done" state
  const activeGood = findActiveGoodWindow(advanced);
  const nextGood   = activeGood ? null : findNextBestWindow(advanced);
  const hasGoodWindow = !!(activeGood || nextGood);
  const kalamActive = (rahuStatus === "active" || rahuStatus === "upcoming") ||
                      (yamaStatus === "active" || yamaStatus === "upcoming");
  const allDone = advanced && !hasGoodWindow && !kalamActive;

  return (
    <div className="dlt-card" onClick={onOpen} role="button" tabIndex={0}>
      <div className="dlt-stars" aria-hidden="true" />

      <div className="dlt-card__head">
        <div className="dlt-card__title">
          <Zap size={13} className="dlt-zap" />
          <span>Live Astro Alerts</span>
        </div>
        <ChevronRight size={14} className="dlt-chevron" />
      </div>

      <div className="dlt-rows">
        {allDone ? (
          <AllDoneState />
        ) : (
          <>
            <GoodTimeRow advanced={advanced} />
            <KalamRow
              label="Rahu Kalam"
              value={n.rahuKalam}
              advice="Avoid starting important new things"
            />
            <KalamRow
              label="Yamagandam"
              value={n.yamagandam}
              advice="Be cautious with new beginnings"
            />
            {overdone.length > 0 && (
              <div className="dlt-done-line">
                {overdone.map((name) => name + " completed").join(" • ")}
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        /* ===== Card shell — dark cosmic hero ===== */
        .dlt-card {
          background: linear-gradient(145deg, #1e0855 0%, #2e1070 40%, #3a0e6a 70%, #1a0640 100%);
          border: 1px solid rgba(180,100,255,0.45);
          border-radius: var(--radius-lg);
          padding: 14px 14px 12px;
          box-shadow:
            0 12px 48px rgba(0,0,0,0.55),
            0 4px 16px rgba(120,60,220,0.40),
            0 0 0 1px rgba(245,200,66,0.20),
            inset 0 1px 0 rgba(255,255,255,0.08);
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: transform 0.18s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.18s ease;
        }
        .dlt-card:active {
          transform: scale(0.982);
          box-shadow: 0 6px 24px rgba(0,0,0,0.45);
        }

        /* Animated gradient border glow sweep */
        .dlt-card::before {
          content: "";
          position: absolute; inset: 0;
          background: linear-gradient(
            135deg,
            transparent 0%,
            rgba(245,200,66,0.06) 30%,
            rgba(217,70,239,0.08) 60%,
            transparent 100%
          );
          background-size: 200% 200%;
          animation: dlt-card-shine 6s linear infinite;
          border-radius: inherit;
          pointer-events: none; z-index: 0;
        }
        @keyframes dlt-card-shine {
          0%   { background-position: 0% 0%; }
          100% { background-position: 200% 200%; }
        }

        /* Dense star texture */
        .dlt-stars {
          position: absolute; inset: 0; pointer-events: none; z-index: 0;
          background:
            radial-gradient(2px   2px   at 10% 15%, rgba(245,200,66,0.90) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 78% 10%, rgba(196,160,255,0.80) 0%, transparent 100%),
            radial-gradient(2.5px 2.5px at 90% 70%, rgba(245,200,66,0.70) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 38% 90%, rgba(217,70,239,0.65) 0%, transparent 100%),
            radial-gradient(1.8px 1.8px at 55% 28%, rgba(245,200,66,0.55) 0%, transparent 100%),
            radial-gradient(1.2px 1.2px at 5%  58%, rgba(196,160,255,0.50) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 28% 42%, rgba(96,165,250,0.45) 0%, transparent 100%),
            radial-gradient(1px   1px   at 72% 55%, rgba(245,200,66,0.40) 0%, transparent 100%);
          animation: dlt-stars-glow 4s ease-in-out infinite;
        }
        @keyframes dlt-stars-glow {
          0%, 100% { opacity: 0.70; }
          50%       { opacity: 1; }
        }
        .dlt-card__head, .dlt-rows { position: relative; z-index: 1; }

        /* header */
        .dlt-card__head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 11px;
        }
        .dlt-card__title {
          display: flex; align-items: center; gap: 7px;
          font-size: 14px; font-weight: 900;
          background: linear-gradient(90deg, #f5c842, #e8d0ff);
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: 0.1px;
        }
        .dlt-zap    { color: #f5c842; flex-shrink: 0; filter: drop-shadow(0 0 4px rgba(245,200,66,0.80)); }
        .dlt-chevron { color: rgba(196,160,255,0.70); flex-shrink: 0; }

        /* ===== Alert rows ===== */
        .dlt-rows { display: flex; flex-direction: column; gap: 8px; }

        .dlt-row {
          border-radius: 14px; padding: 11px 12px;
          border: 1px solid transparent;
          position: relative; overflow: hidden;
        }

        /* Good time — emerald green */
        .dlt-row--good-active {
          background: linear-gradient(135deg, #064e2a 0%, #065f35 60%, #047a40 100%);
          border-color: rgba(34,197,94,0.55);
          box-shadow: 0 3px 16px rgba(34,197,94,0.30), 0 0 20px rgba(34,197,94,0.15);
        }
        .dlt-row--good-next {
          background: linear-gradient(135deg, rgba(30,60,120,0.85) 0%, rgba(20,50,100,0.90) 100%);
          border-color: rgba(96,165,250,0.45);
          box-shadow: 0 2px 12px rgba(96,165,250,0.20);
        }

        /* Kalam/Yamagandam — vivid amber/red */
        .dlt-row--kalam-active {
          background: linear-gradient(135deg, #4a1500 0%, #5a1f00 60%, #6a2600 100%);
          border-color: rgba(245,158,11,0.70);
          box-shadow: 0 3px 16px rgba(245,158,11,0.35), 0 0 20px rgba(239,68,68,0.20);
          animation: dlt-kalam-pulse 2.5s ease-in-out infinite;
        }
        @keyframes dlt-kalam-pulse {
          0%, 100% { border-color: rgba(245,158,11,0.60); box-shadow: 0 0 12px rgba(245,158,11,0.25); }
          50%       { border-color: rgba(239,68,68,0.80); box-shadow: 0 0 24px rgba(245,158,11,0.50), 0 0 36px rgba(239,68,68,0.30); }
        }
        .dlt-row--kalam-next {
          background: linear-gradient(135deg, rgba(50,20,0,0.80) 0%, rgba(60,25,5,0.85) 100%);
          border-color: rgba(245,158,11,0.35);
        }

        /* row content */
        .dlt-row__head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 4px;
        }
        .dlt-row__lbl {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10.5px; font-weight: 800;
          text-transform: uppercase; letter-spacing: 0.5px;
          color: rgba(255,255,255,0.60);
        }
        .dlt-row__lbl--gold  { color: #fde68a; }
        .dlt-row__lbl--blue  { color: #93c5fd; }
        .dlt-row__lbl--red   { color: #fca5a5; }
        .dlt-row__lbl--amber { color: #fcd34d; }

        .dlt-row__name {
          font-size: 15.5px; font-weight: 900; color: #ffffff; line-height: 1.2;
          margin-bottom: 1px;
          text-shadow: 0 1px 4px rgba(0,0,0,0.40);
        }
        .dlt-row__time {
          font-size: 11.5px; font-weight: 600; color: rgba(255,255,255,0.65);
          margin-bottom: 4px; letter-spacing: 0.1px;
        }
        .dlt-row__advice {
          font-size: 11px; color: rgba(255,255,255,0.50); margin-top: 3px;
        }

        /* collapsed "completed" one-liner */
        .dlt-done-line {
          display: flex; align-items: center; gap: 5px;
          font-size: 10.5px; color: rgba(196,160,255,0.55);
          padding: 2px 4px; letter-spacing: 0.1px;
        }
        .dlt-done-icon { flex-shrink: 0; }

        /* ===== All-done premium state ===== */
        .dlt-alldone {
          display: flex; align-items: center; gap: 12px;
          padding: 10px 12px;
          background: linear-gradient(135deg, rgba(30,15,80,0.90) 0%, rgba(40,10,70,0.95) 100%);
          border: 1px solid rgba(196,160,255,0.30);
          border-radius: 14px;
        }
        .dlt-alldone__orb {
          width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, #9b72ef 0%, #7243d4 100%);
          color: #fde68a;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 0 18px rgba(155,114,239,0.65), 0 0 30px rgba(155,114,239,0.30);
          animation: dlt-moon-glow 3s ease-in-out infinite;
        }
        @keyframes dlt-moon-glow {
          0%, 100% { box-shadow: 0 0 14px rgba(155,114,239,0.55); }
          50%       { box-shadow: 0 0 26px rgba(155,114,239,0.85), 0 0 10px rgba(253,230,138,0.40); }
        }
        .dlt-alldone__title {
          font-size: 13px; font-weight: 800; color: rgba(240,220,255,0.95);
          line-height: 1.3;
        }
        .dlt-alldone__sub {
          font-size: 11px; color: rgba(196,160,255,0.65); margin-top: 2px;
        }

        /* progress bar */
        .dlt-pbar {
          height: 4px; border-radius: 4px;
          background: rgba(255,255,255,0.12);
          margin: 5px 0 3px; overflow: hidden;
        }
        .dlt-pbar__fill {
          height: 100%; border-radius: 4px;
          transition: width 1.2s linear;
        }
        .dlt-pbar__fill--gold  { background: linear-gradient(90deg, #d97706, #fde68a, #f5c842); box-shadow: 0 0 8px rgba(245,200,66,0.70); }
        .dlt-pbar__fill--amber { background: linear-gradient(90deg, #ef4444, #f97316, #fbbf24); box-shadow: 0 0 8px rgba(249,115,22,0.60); }
        .dlt-pbar__fill--blue  { background: linear-gradient(90deg, #3b82f6, #60a5fa, #93c5fd); box-shadow: 0 0 8px rgba(96,165,250,0.55); }

        /* pulsing live dot */
        .dlt-dot {
          display: inline-block; width: 6px; height: 6px; border-radius: 50%;
          margin-right: 4px; flex-shrink: 0;
          animation: dlt-dot-pulse 1.4s ease-in-out infinite;
        }
        @keyframes dlt-dot-pulse {
          0%, 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 0 0 currentColor; }
          50%       { opacity: 0.25; transform: scale(0.55); }
        }

        /* status chips */
        .dlt-chip {
          display: inline-flex; align-items: center;
          font-size: 10px; font-weight: 800;
          padding: 2px 8px; border-radius: 999px;
          white-space: nowrap; flex-shrink: 0;
          letter-spacing: 0.1px; line-height: 1.5;
        }
        .dlt-chip--green { background: rgba(34,197,94,0.25); color: #86efac; border: 1px solid rgba(34,197,94,0.50); box-shadow: 0 0 8px rgba(34,197,94,0.25); }
        .dlt-chip--blue  { background: rgba(96,165,250,0.22); color: #93c5fd; border: 1px solid rgba(96,165,250,0.45); }
        .dlt-chip--red   { background: rgba(239,68,68,0.25); color: #fca5a5; border: 1px solid rgba(239,68,68,0.50); box-shadow: 0 0 8px rgba(239,68,68,0.25); }
        .dlt-chip--amber { background: rgba(245,158,11,0.22); color: #fcd34d; border: 1px solid rgba(245,158,11,0.48); }
        .dlt-chip--muted { background: rgba(100,60,200,0.25); color: rgba(196,160,255,0.80); border: 1px solid rgba(180,100,255,0.30); }
      `}</style>
    </div>
  );
}
