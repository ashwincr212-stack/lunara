// src/components/cards/BestTimeCard.jsx
import GlassCard from "../common/GlassCard";
import StatusBadge from "../common/StatusBadge";
import { Clock3, Sparkles, AlertTriangle } from "lucide-react";
import {
  findActiveWindow,
  findNextBestWindow,
  statusLineFor,
  categoryColor,
  nz,
} from "../../utils/astroUtils";

export default function BestTimeCard({ advanced, onOpen }) {
  const active = findActiveWindow(advanced);
  const candidate = active || findNextBestWindow(advanced);

  if (!candidate) {
    return (
      <GlassCard variant="gold" className="aw-besttime" onClick={onOpen}>
        <div className="aw-besttime__title">Best Time Now</div>
        <div className="aw-besttime__muhurat">No active muhurat</div>
        <div className="aw-besttime__sub">Check Good Timings for the day</div>
      </GlassCard>
    );
  }

  const tone = categoryColor(candidate);
  const isActive = !!active;
  const Icon = candidate.isAvoid ? AlertTriangle : candidate.isAuspicious ? Sparkles : Clock3;

  return (
    <GlassCard variant="gold" className="aw-besttime" onClick={onOpen}>
      <div className="aw-besttime__row">
        <div className="aw-besttime__title">
          <Icon size={14} style={{ marginRight: 6, verticalAlign: -2 }} />
          {isActive ? "Best Time Now" : "Next Good Window"}
        </div>
        <StatusBadge tone={tone} small>
          {candidate.category || candidate.type || (candidate.isAuspicious ? "Auspicious" : "Good")}
        </StatusBadge>
      </div>

      <div className="aw-besttime__muhurat">{nz(candidate.muhurat, "Muhurat")}</div>

      <div className="aw-besttime__time">
        {nz(candidate.start, "—")} <span style={{ opacity: 0.6 }}>→</span> {nz(candidate.end, "—")}
      </div>

      <div className="aw-besttime__sub">{statusLineFor(candidate)}</div>

      <style>{`
        .aw-besttime__row {
          display: flex; justify-content: space-between; align-items: center;
        }
        .aw-besttime__title {
          font-size: 12px; font-weight: 700; color: #6e4f0e;
          letter-spacing: 0.4px; text-transform: uppercase;
        }
        .aw-besttime__muhurat {
          font-size: 22px; font-weight: 800; color: var(--indigo);
          margin-top: 8px; line-height: 1.15;
        }
        .aw-besttime__time {
          font-size: 15px; font-weight: 600; color: var(--indigo);
          margin-top: 4px;
        }
        .aw-besttime__sub {
          font-size: 12px; color: #6e4f0e; margin-top: 8px; font-weight: 500;
        }
      `}</style>
    </GlassCard>
  );
}
