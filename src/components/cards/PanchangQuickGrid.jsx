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
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .aw-ptile {
          background: rgba(255,255,255,0.78);
          border: 1px solid var(--card-border);
          border-radius: 16px;
          padding: 13px 12px;
          box-shadow: 0 3px 12px rgba(74,45,176,0.07);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          transition: transform 0.15s ease;
        }
        .aw-ptile:active { transform: scale(0.97); }
        .aw-ptile__icon {
          width: 30px; height: 30px; border-radius: 9px;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 7px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.10);
        }
        .aw-ptile__label {
          font-size: 10px; color: var(--text-muted);
          text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700;
          margin-bottom: 2px;
        }
        .aw-ptile__primary {
          font-size: 14px; font-weight: 800; color: var(--indigo);
          line-height: 1.2;
          overflow: hidden; text-overflow: ellipsis;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
        }
        .aw-ptile__sec {
          font-size: 11px; color: var(--text-muted); margin-top: 2px;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
}
