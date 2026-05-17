// src/components/layout/AppShell.jsx
import "./AppShell.css";

export default function AppShell({ children, withNav = true }) {
  return (
    <div className={`aw-shell ${withNav ? "aw-shell--with-nav" : ""}`}>
      <div className="aw-shell__bg" aria-hidden="true">
        <div className="aw-shell__aurora" />
        <div className="aw-shell__orb aw-shell__orb--gold" />
        <div className="aw-shell__orb aw-shell__orb--violet" />
        <div className="aw-shell__orb aw-shell__orb--indigo" />
        <div className="aw-shell__orb aw-shell__orb--magenta" />
        <div className="aw-shell__orb aw-shell__orb--saffron" />
      </div>
      <div className="aw-shell__inner">{children}</div>
    </div>
  );
}
