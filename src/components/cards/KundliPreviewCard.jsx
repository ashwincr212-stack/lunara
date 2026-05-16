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
        width: 40px; height: 40px; border-radius: 12px;
        background: linear-gradient(135deg, #fde68a 0%, #d97706 100%);
        color: #3d2200;
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 3px 12px rgba(217,119,6,0.32);
        flex-shrink: 0;
      }
      .aw-kpv__grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
      }
      .aw-kpv__item {
        background: rgba(255,255,255,0.72);
        border: 1px solid rgba(98,67,196,0.14);
        padding: 9px 11px; border-radius: 13px;
        position: relative; overflow: hidden;
      }
      .aw-kpv__item::before {
        content: "";
        position: absolute;
        left: 0; top: 0; bottom: 0;
        width: 3px;
        border-radius: 13px 0 0 13px;
        background: linear-gradient(to bottom, #d6a64a, #7a4fd9);
      }
      .aw-kpv__lbl {
        font-size: 9.5px; color: var(--text-muted);
        text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700;
      }
      .aw-kpv__val {
        font-size: 13px; font-weight: 800; color: var(--indigo); margin-top: 2px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
    `}</style>
  );
}
