// src/components/layout/Header.jsx
import "./Header.css";
import { MapPin, Globe2, Calendar } from "lucide-react";
import { prettyDate } from "../../utils/dateUtils";
import { languageLabel } from "../../utils/astroUtils";

export default function Header({ title = "Lunara", city, lang, date, subtitle }) {
  return (
    <header className="aw-header">
      <div className="aw-header__top">
        <div className="aw-header__brand">
          <div className="aw-header__logo" aria-hidden="true">
            {/* Crescent + star — premium celestial logo */}
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
              <path
                d="M20.5 13.5A8.5 8.5 0 0 1 10.5 3.5a8.5 8.5 0 1 0 10 10Z"
                fill="#fff" opacity="0.9"
              />
              <circle cx="17" cy="6" r="1.1" fill="#fde68a" />
              <circle cx="19.5" cy="9" r="0.7" fill="#fde68a" opacity="0.75" />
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
            <MapPin size={12} /> {city}
          </span>
        )}
        {lang && (
          <span className="aw-chip">
            <Globe2 size={12} /> {languageLabel(lang)}
          </span>
        )}
        {date && (
          <span className="aw-chip aw-chip--date">
            <Calendar size={12} /> {prettyDate(date)}
          </span>
        )}
      </div>
    </header>
  );
}
