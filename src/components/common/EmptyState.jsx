// src/components/common/EmptyState.jsx
import GlassCard from "./GlassCard";
import { Sparkles } from "lucide-react";

export default function EmptyState({
  title = "Nothing here yet",
  message = "Data will appear once available.",
  icon = null,
  action = null,
}) {
  return (
    <GlassCard variant="cream">
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: "linear-gradient(135deg, #fff5dc, #f4d98a)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            color: "#7a5512",
          }}
        >
          {icon || <Sparkles size={18} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>{title}</div>
          <div style={{ color: "var(--text-muted)", fontSize: 13 }}>{message}</div>
          {action && <div style={{ marginTop: 10 }}>{action}</div>}
        </div>
      </div>
    </GlassCard>
  );
}
