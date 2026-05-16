// src/components/common/StatusBadge.jsx
import "./StatusBadge.css";

export default function StatusBadge({ tone = "neutral", children, small = false }) {
  // tone: auspicious | good | avoid | neutral | gold
  return (
    <span className={`aw-badge aw-badge--${tone} ${small ? "aw-badge--sm" : ""}`}>
      {children}
    </span>
  );
}
