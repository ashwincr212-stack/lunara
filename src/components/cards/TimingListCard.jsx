// src/components/cards/TimingListCard.jsx
import GlassCard from "../common/GlassCard";
import StatusBadge from "../common/StatusBadge";
import { ChevronRight } from "lucide-react";
import { categoryColor, nz, formatWindowTimeRange } from "../../utils/astroUtils";

export default function TimingListCard({
  title,
  windows = [],
  emptyText = "No windows",
  onOpen,
  variant = "glass",
  iconLeft,
  accent = "violet", // violet | gold | red
  showViewAll = false,
}) {
  return (
    <GlassCard variant={variant} onClick={onOpen} className={`aw-tlist-wrap aw-tlist-wrap--${accent}`}>
      <div className="aw-tlist__head">
        <div className="aw-tlist__title">
          {iconLeft}
          <span>{title}</span>
        </div>
        <div className="aw-tlist__right">
          <span className={`aw-tlist__count aw-tlist__count--${accent}`}>{windows.length}</span>
          {showViewAll && onOpen && (
            <span className="aw-tlist__viewall">
              View all <ChevronRight size={11} strokeWidth={2.5} />
            </span>
          )}
        </div>
      </div>

      {windows.length === 0 ? (
        <div className="aw-tlist__empty">{emptyText}</div>
      ) : (
        <ul className="aw-tlist__items">
          {windows.map((w, i) => (
            <li key={i} className={`aw-tlist__item aw-tlist__item--${w.isAvoid ? "avoid" : "good"}`}>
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
          margin-bottom: 11px;
        }
        .aw-tlist__title {
          display: inline-flex; align-items: center; gap: 7px;
          font-weight: 900; color: var(--indigo); font-size: 14px;
          letter-spacing: 0.1px;
        }
        .aw-tlist__right {
          display: flex; align-items: center; gap: 8px;
        }
        .aw-tlist__count {
          font-size: 11px; font-weight: 800;
          padding: 2px 9px; border-radius: 999px;
          min-width: 22px; text-align: center;
        }
        .aw-tlist__count--violet { background: #efeaff; color: var(--violet-deep); border: 1px solid rgba(98,67,196,0.22); }
        .aw-tlist__count--gold   { background: #fff0bb; color: #5c3d08; border: 1px solid rgba(214,166,74,0.35); }
        .aw-tlist__count--red    { background: #ffe4e4; color: #8b1a1a; border: 1px solid rgba(200,77,77,0.30); }

        .aw-tlist__viewall {
          display: inline-flex; align-items: center; gap: 2px;
          font-size: 11px; font-weight: 700; color: var(--violet-deep);
          opacity: 0.80;
        }

        .aw-tlist__empty {
          color: var(--text-muted); font-size: 13px; padding: 2px 0;
        }
        .aw-tlist__items {
          list-style: none; padding: 0; margin: 0;
          display: flex; flex-direction: column; gap: 7px;
        }

        /* Row with colored left accent border via pseudo-element */
        .aw-tlist__item {
          display: flex; justify-content: space-between; align-items: center;
          gap: 10px; padding: 10px 12px 10px 15px;
          background: rgba(255,255,255,0.78);
          border: 1px solid var(--card-border);
          border-radius: 13px;
          position: relative;
          overflow: hidden;
          transition: transform 0.12s ease;
        }
        .aw-tlist__item:active { transform: scale(0.98); }

        /* gradient left accent bar */
        .aw-tlist__item::before {
          content: "";
          position: absolute;
          left: 0; top: 0; bottom: 0;
          width: 4px;
          border-radius: 13px 0 0 13px;
        }
        .aw-tlist-wrap--gold .aw-tlist__item--good::before {
          background: linear-gradient(to bottom, #d6a64a, #7a4fd9);
        }
        .aw-tlist-wrap--gold .aw-tlist__item--avoid::before {
          background: linear-gradient(to bottom, #ef4444, #f97316);
        }
        .aw-tlist-wrap--red .aw-tlist__item::before {
          background: linear-gradient(to bottom, #ef4444, #f97316);
        }
        .aw-tlist-wrap--violet .aw-tlist__item::before {
          background: linear-gradient(to bottom, #7a4fd9, #4b2db0);
        }

        .aw-tlist__muhurat {
          font-weight: 800; color: var(--indigo); font-size: 13.5px;
        }
        .aw-tlist__time {
          font-size: 11.5px; color: var(--text-muted); margin-top: 2px;
          font-weight: 600; letter-spacing: 0.1px;
        }
      `}</style>
    </GlassCard>
  );
}
