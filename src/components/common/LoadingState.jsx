// src/components/common/LoadingState.jsx
import GlassCard from "./GlassCard";

export default function LoadingState({ label = "Loading celestial data…", height = 90 }) {
  return (
    <GlassCard className="aw-loading" style={{ minHeight: height }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div className="aw-loading-dot" />
        <div className="aw-loading-dot" style={{ animationDelay: "0.15s" }} />
        <div className="aw-loading-dot" style={{ animationDelay: "0.3s" }} />
        <span style={{ color: "var(--text-muted)", fontSize: 13, marginLeft: 8 }}>{label}</span>
      </div>
      <style>{`
        .aw-loading-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: var(--violet);
          animation: aw-bounce 0.9s infinite ease-in-out;
        }
        @keyframes aw-bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </GlassCard>
  );
}
