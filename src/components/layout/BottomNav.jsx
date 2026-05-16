// src/components/layout/BottomNav.jsx
import "./BottomNav.css";
import { Home, Sun, Sparkles, ScrollText, Settings as SettingsIcon } from "lucide-react";

const TABS = [
  { id: "home", label: "Home", Icon: Home },
  { id: "panchang", label: "Panchang", Icon: Sun },
  { id: "horoscope", label: "Horoscope", Icon: Sparkles },
  { id: "kundli", label: "Kundli", Icon: ScrollText },
  { id: "settings", label: "Settings", Icon: SettingsIcon },
];

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="aw-bnav" aria-label="Primary">
      {TABS.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            className={`aw-bnav__tab ${isActive ? "is-active" : ""}`}
            onClick={() => onChange(id)}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
