// src/components/common/GlassCard.jsx
import "./GlassCard.css";

export default function GlassCard({
  children,
  className = "",
  variant = "glass", // "glass" | "cream" | "gold"
  onClick,
  as = "div",
  ...rest
}) {
  const Tag = as;
  const classes = `aw-glass aw-glass--${variant} ${onClick ? "aw-glass--clickable" : ""} ${className}`.trim();
  return (
    <Tag className={classes} onClick={onClick} {...rest}>
      {children}
    </Tag>
  );
}
