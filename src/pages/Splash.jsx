// src/pages/Splash.jsx
import "./Splash.css";
import { Sparkles, ChevronRight } from "lucide-react";

export default function Splash({ onContinue }) {
  return (
    <div className="aw-splash">
      <div className="aw-splash__bg" aria-hidden="true">
        <div className="aw-splash__star aw-splash__star--1" />
        <div className="aw-splash__star aw-splash__star--2" />
        <div className="aw-splash__star aw-splash__star--3" />
        <div className="aw-splash__star aw-splash__star--4" />
        <div className="aw-splash__star aw-splash__star--5" />
        <div className="aw-splash__star aw-splash__star--6" />
        <div className="aw-splash__mandala" />
      </div>

      <div className="aw-splash__content">
        <div className="aw-splash__logo" aria-hidden="true">
          <svg viewBox="0 0 80 80" width="72" height="72">
            <defs>
              <radialGradient id="sunGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff5dc" />
                <stop offset="60%" stopColor="#f4d98a" />
                <stop offset="100%" stopColor="#d6a64a" />
              </radialGradient>
            </defs>
            <circle cx="40" cy="40" r="14" fill="url(#sunGrad)" />
            <g stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.9">
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const x1 = 40 + Math.cos(angle) * 20;
                const y1 = 40 + Math.sin(angle) * 20;
                const x2 = 40 + Math.cos(angle) * 28;
                const y2 = 40 + Math.sin(angle) * 28;
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
              })}
            </g>
          </svg>
        </div>

        <div className="aw-splash__brand">
          <div className="aw-splash__title">Lunara</div>
          <div className="aw-splash__by">by ACR MAX Studios</div>
        </div>

        <div className="aw-splash__tagline">
          <Sparkles size={14} style={{ marginRight: 6, verticalAlign: -2 }} />
          Ancient Wisdom. Modern Intelligence.
        </div>

        <button className="aw-splash__cta" onClick={onContinue}>
          Continue
          <ChevronRight size={18} />
        </button>

        <div className="aw-splash__foot">Panchang · Horoscope · Kundli · Muhurat</div>
      </div>
    </div>
  );
}
