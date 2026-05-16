// src/components/cards/FestivalCard.jsx
import GlassCard from "../common/GlassCard";
import { Flame } from "lucide-react";
import { displayAstroValue } from "../../utils/astroUtils";

function getName(f) {
  if (!f) return "";
  if (typeof f === "string") return f;
  return f.festival_name || f.name || f.title || f.summary || displayAstroValue(f);
}

function getDesc(f) {
  if (!f || typeof f === "string") return "";
  return (
    f.description ||
    f.desc ||
    f.note ||
    f.meaning ||
    (typeof f.summary === "string" && f.summary !== getName(f) ? f.summary : "") ||
    ""
  );
}

export default function FestivalCard({ festivals }) {
  if (!Array.isArray(festivals) || festivals.length === 0) return null;
  return (
    <GlassCard variant="cream">
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <Flame size={16} color="#d6a64a" />
        <div style={{ fontWeight: 800, color: "var(--indigo)" }}>Festivals Today</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {festivals.map((f, i) => (
          <div
            key={i}
            style={{ borderTop: i ? "1px dashed rgba(98,67,196,0.15)" : "none", paddingTop: i ? 8 : 0 }}
          >
            <div style={{ fontWeight: 700, color: "var(--indigo)", fontSize: 14 }}>{getName(f)}</div>
            {getDesc(f) && (
              <div style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 2 }}>{getDesc(f)}</div>
            )}
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
