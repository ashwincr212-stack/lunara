// src/components/cards/KundliPreviewCard.jsx
import GlassCard from "../common/GlassCard";
import { ScrollText, ChevronRight } from "lucide-react";
import { nz } from "../../utils/astroUtils";

export default function KundliPreviewCard({ kundli, onOpen }) {
  if (!kundli) {
    return (
      <GlassCard variant="cream" onClick={onOpen}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div className="aw-kpv__icon">
            <ScrollText size={18} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, color: "var(--indigo)" }}>Create your Kundli</div>
            <div style={{ color: "var(--text-muted)", fontSize: 12 }}>
              Get your personal birth chart & dasa
            </div>
          </div>
          <ChevronRight size={18} color="var(--violet)" />
        </div>
        <Styles />
      </GlassCard>
    );
  }

  const s = kundli.summary || {};
  return (
    <GlassCard onClick={onOpen}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <div className="aw-kpv__icon">
          <ScrollText size={18} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, color: "var(--indigo)" }}>{nz(kundli.name, "Your Kundli")}</div>
          <div style={{ color: "var(--text-muted)", fontSize: 12 }}>Birth chart summary</div>
        </div>
        <ChevronRight size={18} color="var(--violet)" />
      </div>

      <div className="aw-kpv__grid">
        <KItem label="Ascendant" value={nz(s.ascendantSign)} />
        <KItem label="Rasi" value={nz(s.rasi)} />
        <KItem label="Nakshatra" value={nz(s.nakshatra)} />
        <KItem label="Current Dasa" value={nz(s.currentDasa)} />
      </div>
      <Styles />
    </GlassCard>
  );
}

function KItem({ label, value }) {
  return (
    <div className="aw-kpv__item">
      <div className="aw-kpv__lbl">{label}</div>
      <div className="aw-kpv__val">{value}</div>
    </div>
  );
}

function Styles() {
  return (
    <style>{`
      .aw-kpv__icon {
        width: 36px; height: 36px; border-radius: 10px;
        background: linear-gradient(135deg, #fff5dc, #f4d98a);
        color: #7a5512;
        display: flex; align-items: center; justify-content: center;
      }
      .aw-kpv__grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
      }
      .aw-kpv__item {
        background: rgba(255,255,255,0.6);
        border: 1px solid var(--card-border);
        padding: 8px 10px; border-radius: 12px;
      }
      .aw-kpv__lbl {
        font-size: 10px; color: var(--text-muted);
        text-transform: uppercase; letter-spacing: 0.4px; font-weight: 700;
      }
      .aw-kpv__val {
        font-size: 13px; font-weight: 700; color: var(--indigo); margin-top: 2px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
    `}</style>
  );
}
