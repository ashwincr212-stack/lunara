// src/components/cards/DailyLiveTimingsCard.jsx
// Premium "Live Astro Alerts" — Good Time + Rahu Kalam + Yamagandam
import { Sparkles, Zap, ChevronRight } from "lucide-react";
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

  // "over" rows collapse — rendered as footer by parent
  if (!range || status === "over") return null;

  const timeDisplay = formatTimingRange(value);
  const statusLabel = getTimingStatusLabel(range.startM, range.endM);
  const progress    = status === "active" ? getTimingProgress(range.startM, range.endM) : 0;

  const rowClass  = status === "active" ? "dlt-row--kalam-active" : "dlt-row--kalam-next";
  const chipClass = status === "active" ? "dlt-chip--red"         : "dlt-chip--amber";

  return (
    <div className={`dlt-row ${rowClass}`}>
      <div className="dlt-row__head">
        <span className={`dlt-row__lbl ${status === "active" ? "dlt-row__lbl--red" : ""}`}>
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

/* ---------- Main card ---------- */
export default function DailyLiveTimingsCard({ advanced, panchang, onOpen }) {
  useLiveCountdown();
  const n = panchang?.normalized || {};

  // Compute statuses to build the "completed" footer line
  const rahuRange  = parseTimeRangeToMinutes(n.rahuKalam);
  const yamaRange  = parseTimeRangeToMinutes(n.yamagandam);
  const rahuStatus = rahuRange ? getTimingStatus(rahuRange.startM, rahuRange.endM) : null;
  const yamaStatus = yamaRange ? getTimingStatus(yamaRange.startM, yamaRange.endM) : null;

  const overdone = [
    rahuStatus === "over" ? "Rahu Kalam" : null,
    yamaStatus === "over" ? "Yamagandam" : null,
  ].filter(Boolean);

  return (
    <div className="dlt-card" onClick={onOpen} role="button" tabIndex={0}>
      {/* subtle star-speckle texture */}
      <div className="dlt-stars" aria-hidden="true" />

      <div className="dlt-card__head">
        <div className="dlt-card__title">
          <Zap size={13} className="dlt-zap" />
          <span>Live Astro Alerts</span>
        </div>
        <ChevronRight size={14} className="dlt-chevron" />
      </div>

      <div className="dlt-rows">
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
      </div>

      <style>{`
        /* ===== Card shell ===== */
        .dlt-card {
          background: var(--card-cream);
          border: 1px solid var(--card-border);
          border-radius: var(--radius-lg);
          padding: 14px 14px 12px;
          box-shadow: var(--shadow-card);
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .dlt-card:active {
          transform: scale(0.985);
          box-shadow: var(--shadow-soft);
        }

        /* star texture */
        .dlt-stars {
          position: absolute; inset: 0; pointer-events: none; z-index: 0;
          background:
            radial-gradient(1.5px 1.5px at 12% 18%, rgba(214,166,74,0.35) 0%, transparent 100%),
            radial-gradient(1px   1px   at 75% 12%, rgba(122,79,217,0.25) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 88% 72%, rgba(214,166,74,0.2)  0%, transparent 100%),
            radial-gradient(1px   1px   at 40% 88%, rgba(122,79,217,0.2)  0%, transparent 100%),
            radial-gradient(1px   1px   at 6%  55%, rgba(214,166,74,0.15) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 55% 32%, rgba(122,79,217,0.12) 0%, transparent 100%);
        }
        .dlt-card__head, .dlt-rows { position: relative; z-index: 1; }

        /* header */
        .dlt-card__head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 10px;
        }
        .dlt-card__title {
          display: flex; align-items: center; gap: 6px;
          font-size: 13.5px; font-weight: 800; color: var(--indigo);
          letter-spacing: 0.1px;
        }
        .dlt-zap    { color: var(--gold); flex-shrink: 0; }
        .dlt-chevron { color: var(--text-muted); flex-shrink: 0; }

        /* ===== Alert rows ===== */
        .dlt-rows { display: flex; flex-direction: column; gap: 7px; }

        .dlt-row {
          border-radius: 13px; padding: 10px 11px;
          border: 1px solid transparent;
          position: relative; overflow: hidden;
        }

        /* row colour variants */
        .dlt-row--good-active {
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
          border-color: rgba(22,163,74,0.3);
          box-shadow: 0 2px 8px rgba(22,163,74,0.08);
        }
        .dlt-row--good-next {
          background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
          border-color: rgba(59,130,246,0.25);
        }
        .dlt-row--kalam-active {
          background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
          border-color: rgba(245,158,11,0.55);
          animation: dlt-kalam-pulse 2.8s ease-in-out infinite;
        }
        @keyframes dlt-kalam-pulse {
          0%, 100% { border-color: rgba(245,158,11,0.45); box-shadow: 0 0 0   0   rgba(245,158,11,0); }
          50%       { border-color: rgba(245,158,11,0.75); box-shadow: 0 0 10px 2px rgba(245,158,11,0.15); }
        }
        .dlt-row--kalam-next {
          background: rgba(255,255,255,0.72);
          border-color: rgba(245,158,11,0.22);
        }

        /* row content */
        .dlt-row__head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 3px;
        }
        .dlt-row__lbl {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 10.5px; font-weight: 800; color: var(--text-muted);
          text-transform: uppercase; letter-spacing: 0.45px;
        }
        .dlt-row__lbl--gold  { color: #a36009; }
        .dlt-row__lbl--blue  { color: #1e40af; }
        .dlt-row__lbl--red   { color: #b91c1c; }

        .dlt-row__name {
          font-size: 15px; font-weight: 800; color: var(--indigo); line-height: 1.2;
          margin-bottom: 1px;
        }
        .dlt-row__time {
          font-size: 11.5px; font-weight: 600; color: var(--text-muted);
          margin-bottom: 4px; letter-spacing: 0.1px;
        }
        .dlt-row__advice {
          font-size: 11px; color: var(--text-soft); margin-top: 3px;
        }

        /* collapsed "completed" one-liner */
        .dlt-done-line {
          display: flex; align-items: center; gap: 5px;
          font-size: 10.5px; color: var(--text-muted);
          opacity: 0.55; padding: 2px 4px;
          letter-spacing: 0.1px;
        }
        .dlt-done-icon { flex-shrink: 0; color: var(--text-muted); }

        /* progress bar */
        .dlt-pbar {
          height: 3px; border-radius: 3px;
          background: rgba(0,0,0,0.07);
          margin: 4px 0 2px; overflow: hidden;
        }
        .dlt-pbar__fill {
          height: 100%; border-radius: 3px;
          transition: width 1.2s linear;
        }
        .dlt-pbar__fill--gold  { background: linear-gradient(90deg, #d6a64a, #fbbf24); }
        .dlt-pbar__fill--amber { background: linear-gradient(90deg, #f59e0b, #fbbf24); }
        .dlt-pbar__fill--blue  { background: linear-gradient(90deg, #3b82f6, #60a5fa); }

        /* pulsing live dot */
        .dlt-dot {
          display: inline-block; width: 6px; height: 6px; border-radius: 50%;
          margin-right: 4px; flex-shrink: 0;
          animation: dlt-dot-pulse 1.6s ease-in-out infinite;
        }
        @keyframes dlt-dot-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.35; transform: scale(0.65); }
        }

        /* status chips */
        .dlt-chip {
          display: inline-flex; align-items: center;
          font-size: 10px; font-weight: 700;
          padding: 2px 7px; border-radius: 999px;
          white-space: nowrap; flex-shrink: 0;
          letter-spacing: 0.1px; line-height: 1.4;
        }
        .dlt-chip--green { background: #dcfce7; color: #166534; border: 1px solid rgba(22,163,74,0.3); }
        .dlt-chip--blue  { background: #dbeafe; color: #1e40af; border: 1px solid rgba(59,130,246,0.3); }
        .dlt-chip--red   { background: #fee2e2; color: #b91c1c; border: 1px solid rgba(220,38,38,0.35); }
        .dlt-chip--amber { background: #fef3c7; color: #92400e; border: 1px solid rgba(245,158,11,0.35); }
        .dlt-chip--muted { background: #f3f0fa; color: var(--text-muted); border: 1px solid var(--card-border); }
      `}</style>
    </div>
  );
}
