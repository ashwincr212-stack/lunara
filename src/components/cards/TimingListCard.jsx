// src/components/cards/TimingListCard.jsx
import GlassCard from "../common/GlassCard";
import StatusBadge from "../common/StatusBadge";
import { categoryColor, nz, formatWindowTimeRange } from "../../utils/astroUtils";

export default function TimingListCard({
  title,
  windows = [],
  emptyText = "No windows",
  onOpen,
  variant = "glass",
  iconLeft,
  accent = "violet", // violet | gold | red
}) {
  return (
    <GlassCard variant={variant} onClick={onOpen}>
      <div className="aw-tlist__head">
        <div className="aw-tlist__title">
          {iconLeft}
          <span>{title}</span>
        </div>
        <span className={`aw-tlist__count aw-tlist__count--${accent}`}>{windows.length}</span>
      </div>

      {windows.length === 0 ? (
        <div className="aw-tlist__empty">{emptyText}</div>
      ) : (
        <ul className="aw-tlist__items">
          {windows.map((w, i) => (
            <li key={i} className="aw-tlist__item">
              <div className="aw-tlist__main">
                <div className="aw-tlist__muhurat">{nz(w.muhurat, "Muhurat")}</div>
                <div className="aw-tlist__time">{formatWindowTimeRange(w)}</div>
              </div>
              <StatusBadge tone={categoryColor(w)} small>
                {w.category || w.type || (w.isAuspicious ? "Auspicious" : w.isAvoid ? "Avoid" : "Good")}
              </StatusBadge>
            </li>
          ))}
        </ul>
      )}

      <style>{`
        .aw-tlist__head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 12px;
        }
        .aw-tlist__title {
          display: inline-flex; align-items: center; gap: 8px;
          font-weight: 800; color: var(--indigo); font-size: 14px;
          letter-spacing: 0.1px;
        }
        .aw-tlist__count {
          font-size: 11px; font-weight: 700;
          padding: 3px 10px; border-radius: 999px;
          min-width: 24px; text-align: center;
        }
        .aw-tlist__count--violet { background: #efeaff; color: var(--violet-deep); }
        .aw-tlist__count--gold   { background: #fff2c2; color: #6e4f0e; }
        .aw-tlist__count--red    { background: #fde2e2; color: #a13030; }

        .aw-tlist__empty {
          color: var(--text-muted); font-size: 13px; padding: 4px 0;
        }
        .aw-tlist__items {
          list-style: none; padding: 0; margin: 0;
          display: flex; flex-direction: column; gap: 7px;
        }
        .aw-tlist__item {
          display: flex; justify-content: space-between; align-items: center;
          gap: 10px; padding: 10px 13px;
          background: rgba(255,255,255,0.68);
          border: 1px solid var(--card-border);
          border-radius: 13px;
          transition: background 0.12s ease;
        }
        .aw-tlist__muhurat {
          font-weight: 700; color: var(--indigo); font-size: 14px;
        }
        .aw-tlist__time {
          font-size: 12px; color: var(--text-muted); margin-top: 2px;
          font-weight: 500; letter-spacing: 0.1px;
        }
      `}</style>
    </GlassCard>
  );
}
