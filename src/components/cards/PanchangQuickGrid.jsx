// src/components/cards/PanchangQuickGrid.jsx
import { Moon, Star, Sunrise, Flame } from "lucide-react";
import { displayAstroValue, displayTimeRange } from "../../utils/astroUtils";

const TILE_THEMES = [
  { iconBg: "linear-gradient(135deg, #d8d0ff 0%, #b8a8f8 100%)", iconColor: "#4b2db0" },
  { iconBg: "linear-gradient(135deg, #fde68a 0%, #f7c948 100%)", iconColor: "#7a4f08" },
  { iconBg: "linear-gradient(135deg, #fdba74 0%, #f97316 80%)", iconColor: "#7c2d12" },
  { iconBg: "linear-gradient(135deg, #86efac 0%, #22c55e 80%)", iconColor: "#14532d" },
];

function Tile({ Icon, label, primary, secondary, theme }) {
  return (
    <div className="aw-ptile">
      <div className="aw-ptile__icon" style={{ background: theme.iconBg }}>
        <Icon size={15} color={theme.iconColor} />
      </div>
      <div className="aw-ptile__label">{label}</div>
      <div className="aw-ptile__primary">{primary}</div>
      {secondary && <div className="aw-ptile__sec">{secondary}</div>}
    </div>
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
    <div className="aw-pqg">
      <Tile
        Icon={Moon} label="Tithi" theme={TILE_THEMES[0]}
        primary={displayAstroValue(n.tithi)}
        secondary={displayAstroValue(n.paksha, "")}
      />
      <Tile
        Icon={Star} label="Nakshatra" theme={TILE_THEMES[1]}
        primary={displayAstroValue(n.nakshatra)}
        secondary={displayAstroValue(n.yoga, "")}
      />
      <Tile
        Icon={Sunrise} label="Sun" theme={TILE_THEMES[2]}
        primary={displayTimeRange(n.sunrise)}
        secondary={n.sunset ? `Set ${displayTimeRange(n.sunset)}` : ""}
      />
      <Tile
        Icon={Flame} label="Festival" theme={TILE_THEMES[3]}
        primary={festName || "None today"}
      />

      <style>{`
        .aw-pqg {
          display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
        }
        .aw-ptile {
          background: rgba(240,228,255,0.88);
          border: 1px solid rgba(180,120,255,0.35);
          border-radius: 16px;
          padding: 13px 12px;
          box-shadow:
            0 6px 24px rgba(0,0,0,0.30),
            0 2px 8px rgba(100,50,200,0.20),
            inset 0 1px 0 rgba(255,255,255,0.15);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          transition: transform 0.15s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.15s ease;
          position: relative; overflow: hidden;
        }
        .aw-ptile::after {
          content: "";
          position: absolute; inset: 0; pointer-events: none;
          background: linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 50%);
          border-radius: inherit;
        }
        .aw-ptile:active { transform: scale(0.96); }
        .aw-ptile__icon {
          width: 32px; height: 32px; border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 7px;
          box-shadow: 0 3px 12px rgba(0,0,0,0.20);
          position: relative; z-index: 1;
        }
        .aw-ptile__label {
          font-size: 10px; color: var(--text-muted);
          text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700;
          margin-bottom: 2px; position: relative; z-index: 1;
        }
        .aw-ptile__primary {
          font-size: 14px; font-weight: 800; color: var(--indigo);
          line-height: 1.2;
          overflow: hidden; text-overflow: ellipsis;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
          position: relative; z-index: 1;
        }
        .aw-ptile__sec {
          font-size: 11px; color: var(--text-muted); margin-top: 2px;
          font-weight: 500; position: relative; z-index: 1;
        }
      `}</style>
    </div>
  );
}
