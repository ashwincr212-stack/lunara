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
        width: 42px; height: 42px; border-radius: 13px;
        background: linear-gradient(135deg, #fde68a 0%, #f5c842 50%, #d97706 100%);
        color: #3d2200;
        display: flex; align-items: center; justify-content: center;
        box-shadow:
          0 5px 18px rgba(245,200,66,0.60),
          0 0 0 1px rgba(255,255,255,0.18) inset,
          0 0 24px rgba(245,200,66,0.30);
        flex-shrink: 0;
        animation: kpv-icon-glow 3.5s ease-in-out infinite;
      }
      @keyframes kpv-icon-glow {
        0%, 100% { box-shadow: 0 4px 14px rgba(245,200,66,0.55); }
        50%       { box-shadow: 0 5px 24px rgba(245,200,66,0.80), 0 0 16px rgba(249,115,22,0.40); }
      }
      .aw-kpv__grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
      }
      .aw-kpv__item {
        background: rgba(240,228,255,0.90);
        border: 1px solid rgba(180,120,255,0.32);
        padding: 9px 11px; border-radius: 13px;
        position: relative; overflow: hidden;
        box-shadow: 0 3px 12px rgba(0,0,0,0.18);
        transition: transform 0.14s ease;
      }
      .aw-kpv__item:active { transform: scale(0.97); }
      .aw-kpv__item::before {
        content: "";
        position: absolute; left: 0; top: 0; bottom: 0;
        width: 4px; border-radius: 13px 0 0 13px;
        background: linear-gradient(to bottom, #f5c842, #d946ef, #7243d4);
        box-shadow: 2px 0 8px rgba(155,114,239,0.30);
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
