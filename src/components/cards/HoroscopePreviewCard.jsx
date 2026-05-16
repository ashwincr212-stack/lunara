// src/components/cards/HoroscopePreviewCard.jsx
import GlassCard from "../common/GlassCard";
import StatusBadge from "../common/StatusBadge";
import { Sparkles } from "lucide-react";
import { ZODIACS, pickLuckyNumber, safeNumber } from "../../utils/astroUtils";

export default function HoroscopePreviewCard({ horoscope, zodiacId, onOpen }) {
  const sign = horoscope?.signs?.[zodiacId];
  const meta = ZODIACS.find((z) => z.id === zodiacId);

  if (!sign) {
    return (
      <GlassCard onClick={onOpen}>
        <div className="aw-hpv__head">
          <span className="aw-hpv__glyph">{meta?.glyph || "✦"}</span>
          <div>
            <div className="aw-hpv__name">{meta?.label || zodiacId}</div>
            <div className="aw-hpv__sub">Daily horoscope</div>
          </div>
        </div>
        <div style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 8 }}>
          Horoscope not available for today.
        </div>
        <Styles />
      </GlassCard>
    );
  }

  const total = safeNumber(sign.totalScore, null);
  const lucky = pickLuckyNumber(sign);
  const colorName = sign.luckyColor || sign.raw?.lucky_color;
  const colorCode = sign.luckyColorCode || sign.raw?.lucky_color_code || "#d6a64a";

  const preview =
    sign.botResponse ||
    sign.raw?.bot_response ||
    sign.raw?.summary ||
    sign.raw?.physique ||
    "";

  const previewShort = typeof preview === "string"
    ? preview.length > 160 ? preview.slice(0, 160).trim() + "…" : preview
    : "";

  return (
    <GlassCard onClick={onOpen}>
      <div className="aw-hpv__head">
        <span className="aw-hpv__glyph">{meta?.glyph || "✦"}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="aw-hpv__name">{meta?.label || zodiacId}</div>
          <div className="aw-hpv__sub">Daily Horoscope</div>
        </div>
        {total !== null && (
          <div className="aw-hpv__score">
            <span className="aw-hpv__score-num">{total}</span>
            <span className="aw-hpv__score-lbl">score</span>
          </div>
        )}
      </div>

      <div className="aw-hpv__row">
        {colorName && (
          <span className="aw-hpv__color">
            <span
              className="aw-hpv__swatch"
              style={{ background: colorCode }}
              aria-hidden="true"
            />
            {colorName}
          </span>
        )}
        {lucky !== null && lucky !== undefined && (
          <StatusBadge tone="gold" small>
            <Sparkles size={11} style={{ marginRight: 2 }} /> Lucky {lucky}
          </StatusBadge>
        )}
      </div>

      {previewShort && <p className="aw-hpv__text">{previewShort}</p>}
      <Styles />
    </GlassCard>
  );
}

function Styles() {
  return (
    <style>{`
      .aw-hpv__head {
        display: flex; align-items: center; gap: 10px;
      }
      .aw-hpv__glyph {
        width: 38px; height: 38px; border-radius: 12px;
        background: linear-gradient(135deg, var(--violet), var(--indigo));
        color: white; font-size: 20px; display: flex;
        align-items: center; justify-content: center;
        box-shadow: 0 4px 14px rgba(98,67,196,0.3);
      }
      .aw-hpv__name {
        font-weight: 800; color: var(--indigo); font-size: 16px;
      }
      .aw-hpv__sub { font-size: 11px; color: var(--text-muted); }
      .aw-hpv__score {
        text-align: right; line-height: 1;
      }
      .aw-hpv__score-num {
        display: block; font-weight: 800; color: var(--violet-deep); font-size: 22px;
      }
      .aw-hpv__score-lbl {
        font-size: 10px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.4px;
      }
      .aw-hpv__row {
        margin-top: 10px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap;
      }
      .aw-hpv__color {
        display: inline-flex; align-items: center; gap: 6px;
        background: rgba(255,255,255,0.7);
        border: 1px solid var(--card-border);
        padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600;
        color: var(--indigo);
      }
      .aw-hpv__swatch {
        width: 12px; height: 12px; border-radius: 50%;
        border: 1px solid rgba(0,0,0,0.08);
      }
      .aw-hpv__text {
        margin: 10px 0 0;
        font-size: 13px; line-height: 1.45; color: var(--text-main);
      }
    `}</style>
  );
}
