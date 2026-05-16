// src/components/layout/Header.jsx
import "./Header.css";
import { MapPin, Globe2, Calendar } from "lucide-react";
import { prettyDate } from "../../utils/dateUtils";
import { languageLabel } from "../../utils/astroUtils";

export default function Header({ title = "Astro World", city, lang, date, subtitle }) {
  return (
    <header className="aw-header">
      <div className="aw-header__top">
        <div className="aw-header__brand">
          <div className="aw-header__logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
              <circle cx="12" cy="12" r="3.2" fill="#fff" />
              <g stroke="#fff" strokeWidth="1.5" strokeLinecap="round">
                <line x1="12" y1="2.5" x2="12" y2="5.5" />
                <line x1="12" y1="18.5" x2="12" y2="21.5" />
                <line x1="2.5" y1="12" x2="5.5" y2="12" />
                <line x1="18.5" y1="12" x2="21.5" y2="12" />
                <line x1="5" y1="5" x2="7.2" y2="7.2" />
                <line x1="16.8" y1="16.8" x2="19" y2="19" />
                <line x1="5" y1="19" x2="7.2" y2="16.8" />
                <line x1="16.8" y1="7.2" x2="19" y2="5" />
              </g>
            </svg>
          </div>
          <div>
            <div className="aw-header__title">{title}</div>
            {subtitle && <div className="aw-header__subtitle">{subtitle}</div>}
          </div>
        </div>
      </div>

      <div className="aw-header__chips">
        {city && (
          <span className="aw-chip">
            <MapPin size={13} /> {city}
          </span>
        )}
        {lang && (
          <span className="aw-chip">
            <Globe2 size={13} /> {languageLabel(lang)}
          </span>
        )}
        {date && (
          <span className="aw-chip">
            <Calendar size={13} /> {prettyDate(date)}
          </span>
        )}
      </div>
    </header>
  );
}
