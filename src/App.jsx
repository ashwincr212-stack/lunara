// src/App.jsx
import { useState } from "react";
import "./App.css";

import AppShell from "./components/layout/AppShell";
import BottomNav from "./components/layout/BottomNav";

import Splash from "./pages/Splash";
import Onboarding from "./pages/Onboarding";
import Home from "./pages/Home";
import PanchangPage from "./pages/PanchangPage";
import GoodTimingsPage from "./pages/GoodTimingsPage";
import HoroscopePage from "./pages/HoroscopePage";
import KundliPage from "./pages/KundliPage";
import Settings from "./pages/Settings";

import { loadPrefs, setOnboarded } from "./utils/astroUtils";
import { getActiveDate } from "./utils/dateUtils";

const STAGE = {
  SPLASH: "splash",
  ONBOARDING: "onboarding",
  APP: "app",
};

export default function App() {
  const [prefs, setPrefs] = useState(() => loadPrefs());
  const [stage, setStage] = useState(() =>
    prefs.onboarded ? STAGE.APP : STAGE.SPLASH
  );

  // Active tab + an optional sub-route ("panchang-good" pivots Panchang tab to Good Timings page)
  const [active, setActive] = useState("home");
  const [route, setRoute] = useState(null);
  const date = getActiveDate();

  const handleNavigate = (target) => {
    if (target === "panchang-good") {
      setActive("panchang");
      setRoute("good");
    } else if (target === "horoscope") {
      setActive("horoscope");
      setRoute(null);
    } else if (target === "kundli") {
      setActive("kundli");
      setRoute(null);
    } else if (target === "panchang") {
      setActive("panchang");
      setRoute(null);
    } else if (target === "home") {
      setActive("home");
      setRoute(null);
    } else if (target === "settings") {
      setActive("settings");
      setRoute(null);
    }
  };

  const handleTabChange = (tab) => {
    setActive(tab);
    setRoute(null);
  };

  if (stage === STAGE.SPLASH) {
    return <Splash onContinue={() => setStage(STAGE.ONBOARDING)} />;
  }
  if (stage === STAGE.ONBOARDING) {
    return (
      <Onboarding
        onDone={(picked) => {
          setPrefs((p) => ({ ...p, ...picked, onboarded: true }));
          setStage(STAGE.APP);
        }}
      />
    );
  }

  return (
    <AppShell withNav>
      {active === "home" && (
        <Home prefs={prefs} date={date} onNavigate={handleNavigate} />
      )}

      {active === "panchang" && route !== "good" && (
        <PanchangPage prefs={prefs} date={date} />
      )}
      {active === "panchang" && route === "good" && (
        <GoodTimingsPage prefs={prefs} date={date} />
      )}

      {active === "horoscope" && (
        <HoroscopePage
          prefs={prefs}
          date={date}
          onPrefsChange={setPrefs}
        />
      )}

      {active === "kundli" && (
        <KundliPage prefs={prefs} onPrefsChange={setPrefs} />
      )}

      {active === "settings" && (
        <Settings
          prefs={prefs}
          onPrefsChange={setPrefs}
          onResetOnboarding={() => {
            setOnboarded(false);
            setPrefs((p) => ({ ...p, onboarded: false }));
            setStage(STAGE.SPLASH);
            setActive("home");
            setRoute(null);
          }}
        />
      )}

      {/* In-tab pivot to Good Timings */}
      {active === "panchang" && route === "good" && (
        <button className="aw-app__back" onClick={() => setRoute(null)}>
          ← Back to Panchang
        </button>
      )}

      <BottomNav active={active} onChange={handleTabChange} />
    </AppShell>
  );
}
