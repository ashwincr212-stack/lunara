// src/components/cards/PanchangQuickGrid.jsx
import GlassCard from "../common/GlassCard";
import { Moon, Star, Sunrise, Flame } from "lucide-react";
import { displayAstroValue, displayTimeRange } from "../../utils/astroUtils";

function Tile({ Icon, label, primary, secondary }) {
  return (
    <GlassCard className="aw-qtile">
      <div className="aw-qtile__icon">
        <Icon size={16} />
      </div>
      <div className="aw-qtile__label">{label}</div>
      <div className="aw-qtile__primary">{primary}</div>
      {secondary && <div className="aw-qtile__sec">{secondary}</div>}
      <style>{`
        .aw-qtile { padding: 12px; }
        .aw-qtile__icon {
          width: 28px; height: 28px; border-radius: 8px;
          background: linear-gradient(135deg, #ece2ff, #fff1cf);
          color: var(--violet-deep);
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 6px;
        }
        .aw-qtile__label {
          font-size: 11px; color: var(--text-muted);
          text-transform: uppercase; letter-spacing: 0.4px; font-weight: 700;
        }
        .aw-qtile__primary {
          font-size: 14px; font-weight: 700; color: var(--indigo);
          margin-top: 2px; line-height: 1.2;
          overflow: hidden; text-overflow: ellipsis;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
        }
        .aw-qtile__sec {
          font-size: 11px; color: var(--text-muted); margin-top: 2px;
        }
      `}</style>
    </GlassCard>
  );
}

export default function PanchangQuickGrid({ panchang, festivals }) {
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
    <div className="aw-qgrid">
      <Tile
        Icon={Moon}
        label="Tithi"
        primary={displayAstroValue(n.tithi)}
        secondary={displayAstroValue(n.paksha, "")}
      />
      <Tile
        Icon={Star}
        label="Nakshatra"
        primary={displayAstroValue(n.nakshatra)}
        secondary={displayAstroValue(n.yoga, "")}
      />
      <Tile
        Icon={Sunrise}
        label="Sun"
        primary={displayTimeRange(n.sunrise)}
        secondary={n.sunset ? `Set ${displayTimeRange(n.sunset)}` : ""}
      />
      <Tile Icon={Flame} label="Festival" primary={festName || "None today"} />

      <style>{`
        .aw-qgrid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
      `}</style>
    </div>
  );
}
