// src/components/cards/HoroscopePreviewCard.jsx
import GlassCard from "../common/GlassCard";
import StatusBadge from "../common/StatusBadge";
import { Sparkles, ChevronRight } from "lucide-react";
import { ZODIACS, pickLuckyNumber, safeNumber } from "../../utils/astroUtils";

export default function HoroscopePreviewCard({ horoscope, zodiacId, onOpen }) {
  const sign = horoscope?.signs?.[zodiacId];
  const meta = ZODIACS.find((z) => z.id === zodiacId);

  if (!sign) {
    return (
      <GlassCard onClick={onOpen}>
        <div className="aw-hpv__head">
          <span className="aw-hpv__glyph">{meta?.glyph || "✦"}</span>
          <div style={{ flex: 1 }}>
            <div className="aw-hpv__name">{meta?.label || zodiacId}</div>
            <div className="aw-hpv__sub">Daily Horoscope</div>
          </div>
          <ChevronRight size={16} color="var(--text-muted)" />
        </div>
        <div style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 10 }}>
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

  const previewShort =
    typeof preview === "string"
      ? preview.length > 160
        ? preview.slice(0, 160).trim() + "…"
        : preview
      : "";

  // Score color
  const scoreColor =
    total !== null
      ? total >= 75
        ? "#2f9e6b"
        : total >= 50
        ? "#d6a64a"
        : "#c84d4d"
      : "var(--violet-deep)";

  return (
    <GlassCard onClick={onOpen}>
      <div className="aw-hpv__head">
        <span className="aw-hpv__glyph">{meta?.glyph || "✦"}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="aw-hpv__name">{meta?.label || zodiacId}</div>
          <div className="aw-hpv__sub">Daily Horoscope</div>
        </div>
        {total !== null && (
          <div className="aw-hpv__score-pill" style={{ borderColor: scoreColor + "55" }}>
            <span className="aw-hpv__score-num" style={{ color: scoreColor }}>{total}</span>
            <span className="aw-hpv__score-lbl">/ 100</span>
          </div>
        )}
        <ChevronRight size={16} color="var(--text-muted)" style={{ marginLeft: 6 }} />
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
            <Sparkles size={10} style={{ marginRight: 2 }} /> Lucky {lucky}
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
        width: 42px; height: 42px; border-radius: 13px; flex-shrink: 0;
        background: linear-gradient(135deg, var(--violet) 0%, var(--indigo) 100%);
        color: white; font-size: 22px; display: flex;
        align-items: center; justify-content: center;
        box-shadow: 0 4px 14px rgba(98,67,196,0.32);
      }
      .aw-hpv__name {
        font-weight: 800; color: var(--indigo); font-size: 16px;
        line-height: 1.1;
      }
      .aw-hpv__sub { font-size: 11px; color: var(--text-muted); font-weight: 500; }
      .aw-hpv__score-pill {
        display: flex; align-items: baseline; gap: 2px;
        background: rgba(255,255,255,0.85);
        border: 1.5px solid;
        border-radius: 10px;
        padding: 3px 9px;
      }
      .aw-hpv__score-num {
        font-weight: 800; font-size: 20px; line-height: 1;
      }
      .aw-hpv__score-lbl {
        font-size: 10px; color: var(--text-muted);
        text-transform: uppercase; letter-spacing: 0.3px; font-weight: 600;
      }
      .aw-hpv__row {
        margin-top: 10px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap;
      }
      .aw-hpv__color {
        display: inline-flex; align-items: center; gap: 6px;
        background: rgba(255,255,255,0.75);
        border: 1px solid var(--card-border);
        padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600;
        color: var(--indigo);
      }
      .aw-hpv__swatch {
        width: 11px; height: 11px; border-radius: 50%;
        border: 1px solid rgba(0,0,0,0.08);
        flex-shrink: 0;
      }
      .aw-hpv__text {
        margin: 10px 0 0;
        font-size: 13px; line-height: 1.5; color: var(--text-main);
      }
    `}</style>
  );
}
