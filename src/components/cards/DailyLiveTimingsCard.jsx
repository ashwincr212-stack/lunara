// src/components/cards/DailyLiveTimingsCard.jsx
// Practical daily timings card: Good Time Now, Rahu Kalam, Yamagandam.
import { Sparkles, AlertCircle, Clock3, ChevronRight } from "lucide-react";
import GlassCard from "../common/GlassCard";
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
  nz,
} from "../../utils/astroUtils";

/* ------ helpers ------ */
function findActiveGoodWindow(advanced) {
  if (!advanced) return null;
  const active = findActiveWindow(advanced);
  if (active && !active.isAvoid) return active;
  return null;
}

/* ------ Good Time section ------ */
function GoodTimeRow({ advanced }) {
  const activeGood = findActiveGoodWindow(advanced);
  const nextBest   = activeGood ? null : findNextBestWindow(advanced);
  const win        = activeGood || nextBest;
  const isActive   = !!activeGood;

  if (!win) {
    return (
      <div className="dlt-section">
        <div className="dlt-section__head">
          <span className="dlt-section__lbl dlt-section__lbl--good">
            <Sparkles size={12} /> Good Time
          </span>
        </div>
        <div className="dlt-section__nodata">No window data for today</div>
      </div>
    );
  }

  const timeRange    = formatWindowTimeRange(win);
  const countdownMs  = isActive ? getCountdownToEnd(win) : getCountdownToStart(win);
  const chipText     =
    countdownMs != null && countdownMs > 0
      ? isActive
        ? `Ends in ${formatCompactCountdown(countdownMs)}`
        : `Starts in ${formatCompactCountdown(countdownMs)}`
      : isActive ? "Ending soon" : "Coming soon";

  return (
    <div className="dlt-section">
      <div className="dlt-section__head">
        <span className="dlt-section__lbl dlt-section__lbl--good">
          <Sparkles size={12} color="#c8880a" />
          {isActive ? "Good time now" : "Next good time"}
        </span>
        <span className={`dlt-chip ${isActive ? "dlt-chip--green" : "dlt-chip--blue"}`}>
          {chipText}
        </span>
      </div>
      <div className="dlt-section__name">{nz(win.muhurat, "Muhurat")}</div>
      <div className="dlt-section__time">{timeRange}</div>
      <div className="dlt-section__advice">
        {isActive ? "Good for important starts" : "Good window coming up"}
      </div>
    </div>
  );
}

/* ------ Rahu Kalam / Yamagandam section ------ */
function KalamRow({ label, value, advice }) {
  const range       = parseTimeRangeToMinutes(value);
  const timeDisplay = formatTimingRange(value);
  const status      = range ? getTimingStatus(range.startM, range.endM) : null;
  const statusLabel = range ? getTimingStatusLabel(range.startM, range.endM) : "Not available";

  const chipClass =
    !range             ? "dlt-chip--muted"
    : status === "active" ? "dlt-chip--red"
    : status === "over"   ? "dlt-chip--muted"
    :                        "dlt-chip--amber";

  return (
    <div className="dlt-section">
      <div className="dlt-section__head">
        <span className="dlt-section__lbl">
          <AlertCircle size={12} color={status === "active" ? "#c84d4d" : "#9b6e30"} />
          {label}
        </span>
        <span className={`dlt-chip ${chipClass}`}>{statusLabel}</span>
      </div>
      {range && <div className="dlt-section__time">{timeDisplay}</div>}
      <div className="dlt-section__advice">{advice}</div>
    </div>
  );
}

/* ------ Main card ------ */
export default function DailyLiveTimingsCard({ advanced, panchang, onOpen }) {
  useLiveCountdown(); // re-render every second

  const n = panchang?.normalized || {};

  return (
    <GlassCard variant="cream" onClick={onOpen}>
      <div className="dlt-head">
        <div className="dlt-title">
          <Clock3 size={14} color="var(--violet-deep)" />
          <span>Today's Live Timings</span>
        </div>
        <ChevronRight size={15} color="var(--text-muted)" />
      </div>

      <div className="dlt-body">
        <GoodTimeRow advanced={advanced} />

        <div className="dlt-divider" />

        <KalamRow
          label="Rahu Kalam"
          value={n.rahuKalam}
          advice="Avoid major new starts during this period"
        />

        <div className="dlt-divider" />

        <KalamRow
          label="Yamagandam"
          value={n.yamagandam}
          advice="Be cautious with new beginnings"
        />
      </div>

      <style>{`
        .dlt-head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 12px;
        }
        .dlt-title {
          display: flex; align-items: center; gap: 7px;
          font-size: 14px; font-weight: 800; color: var(--indigo);
          letter-spacing: 0.1px;
        }
        .dlt-body { display: flex; flex-direction: column; }
        .dlt-divider { height: 1px; background: var(--card-border); margin: 10px 0; }

        .dlt-section__head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 3px;
        }
        .dlt-section__lbl {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 12px; font-weight: 700; color: var(--text-muted);
        }
        .dlt-section__lbl--good { color: #b87c0a; }
        .dlt-section__name {
          font-size: 15px; font-weight: 800; color: var(--indigo); margin-bottom: 1px;
        }
        .dlt-section__time {
          font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 2px;
          letter-spacing: 0.1px;
        }
        .dlt-section__advice { font-size: 11px; color: var(--text-soft); }
        .dlt-section__nodata { font-size: 12px; color: var(--text-muted); }

        /* chips */
        .dlt-chip {
          font-size: 10.5px; font-weight: 700;
          padding: 2px 8px; border-radius: 999px; white-space: nowrap; flex-shrink: 0;
        }
        .dlt-chip--green  { background: #d1fae5; color: #065f46; border: 1px solid rgba(16,185,129,0.3); }
        .dlt-chip--blue   { background: #dbeafe; color: #1e40af; border: 1px solid rgba(59,130,246,0.3); }
        .dlt-chip--red    { background: #fee2e2; color: #b91c1c; border: 1px solid rgba(220,38,38,0.3); }
        .dlt-chip--amber  { background: #fef3c7; color: #92400e; border: 1px solid rgba(245,158,11,0.3); }
        .dlt-chip--muted  { background: #f3f0fa; color: var(--text-muted); border: 1px solid var(--card-border); }
      `}</style>
    </GlassCard>
  );
}
