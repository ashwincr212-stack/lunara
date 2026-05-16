// src/components/common/ErrorState.jsx
import GlassCard from "./GlassCard";
import { AlertCircle } from "lucide-react";

export default function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this section. Please try again.",
  onRetry,
}) {
  return (
    <GlassCard variant="cream">
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: "#fde2e2",
            color: "var(--danger)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <AlertCircle size={18} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>{title}</div>
          <div style={{ color: "var(--text-muted)", fontSize: 13 }}>{message}</div>
          {onRetry && (
            <button
              onClick={onRetry}
              style={{
                marginTop: 10,
                background: "var(--violet)",
                color: "white",
                padding: "6px 14px",
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Retry
            </button>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
