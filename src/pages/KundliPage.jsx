// src/pages/KundliPage.jsx
import { useState } from "react";
import "./KundliPage.css";
import Header from "../components/layout/Header";
import GlassCard from "../components/common/GlassCard";
import StatusBadge from "../components/common/StatusBadge";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import { getKundliProfile } from "../services/astroDataService";
import { nz } from "../utils/astroUtils";
import { Sparkles } from "lucide-react";
import useFetchData from "../utils/useFetchData";

const PLANET_KEYS = [
  "ascendant", "sun", "moon", "mars", "mercury",
  "jupiter", "venus", "saturn", "rahu", "ketu",
];

function PlanetRow({ name, data }) {
  if (!data) return null;
  const isRetro =
    data.retrograde === true || data.isRetrograde === true ||
    data.retro === true || data.raw?.retrograde === true;
  return (
    <div className="aw-kp__planet">
      <div className="aw-kp__planet-name">{name}</div>
      <div className="aw-kp__planet-meta">
        <span className="aw-kp__chip">{nz(data.zodiac || data.sign, "—")}</span>
        {data.house !== undefined && data.house !== null && (
          <span className="aw-kp__chip">H{data.house}</span>
        )}
        {data.nakshatra && <span className="aw-kp__chip aw-kp__chip--soft">{data.nakshatra}</span>}
        {isRetro && <StatusBadge tone="avoid" small>Retro</StatusBadge>}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="aw-kp__row">
      <span className="aw-kp__lbl">{label}</span>
      <span className="aw-kp__val">{nz(value)}</span>
    </div>
  );
}

export default function KundliPage({ prefs, onPrefsChange }) {
  const { loading, data: kundli } = useFetchData(
    () => getKundliProfile(prefs.profileId),
    [prefs.profileId]
  );
  const [profileInput, setProfileInput] = useState(prefs.profileId || "");

  const s = kundli?.summary || {};
  const planets = kundli?.planets || {};

  const tryLoadProfile = () => {
    if (profileInput && profileInput !== prefs.profileId) {
      onPrefsChange({ ...prefs, profileId: profileInput });
    }
  };

  return (
    <div className="aw-kp">
      <Header title="Kundli" city={prefs.city} lang={prefs.language} />

      <div className="aw-kp__body">
        {loading && <LoadingState height={200} />}

        {!loading && !kundli && (
          <>
            <EmptyState
              title="No Kundli Profile"
              message="Enter a profile ID below or create your kundli through the backend admin."
              action={null}
            />

            <GlassCard variant="cream">
              <div className="aw-kp__sectitle">Load Existing Profile</div>
              <div className="aw-kp__form">
                <input
                  className="aw-kp__input"
                  type="text"
                  placeholder="profile id (e.g. test_user_001)"
                  value={profileInput}
                  onChange={(e) => setProfileInput(e.target.value)}
                />
                <button className="aw-kp__btn" onClick={tryLoadProfile}>Load</button>
              </div>
              <div className="aw-kp__note">
                Kundli generation is performed by the backend.
                The frontend only reads kundli profiles by ID.
              </div>
            </GlassCard>
          </>
        )}

        {!loading && kundli && (
          <>
            <GlassCard>
              <div className="aw-kp__hero">
                <div className="aw-kp__avatar">
                  <Sparkles size={20} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="aw-kp__name">{nz(kundli.name, "Profile")}</div>
                  <div className="aw-kp__sub">
                    {nz(kundli.birthPlace, "Birth place")}
                    {kundli.birth?.date ? ` · ${kundli.birth.date}` : ""}
                    {kundli.birth?.time ? ` · ${kundli.birth.time}` : ""}
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard>
              <div className="aw-kp__sectitle">Summary</div>
              <Row label="Ascendant" value={s.ascendantSign || s.ascendant} />
              <Row label="Rasi" value={s.rasi} />
              <Row label="Moon Sign" value={s.moonSign} />
              <Row label="Nakshatra" value={s.nakshatra} />
              <Row label="Pada" value={s.nakshatraPada} />
              <Row label="Birth Dasa" value={s.birthDasa} />
              <Row label="Current Dasa" value={s.currentDasa} />
            </GlassCard>

            <GlassCard variant="gold">
              <div className="aw-kp__sectitle" style={{ color: "#6e4f0e" }}>Lucky Attributes</div>
              <Row label="Lucky Gem" value={s.luckyGem} />
              <Row
                label="Lucky Colors"
                value={Array.isArray(s.luckyColors) ? s.luckyColors.join(", ") : s.luckyColors}
              />
              <Row label="Lucky Number" value={s.luckyNumber} />
              <Row
                label="Lucky Letters"
                value={Array.isArray(s.luckyLetters) ? s.luckyLetters.join(", ") : s.luckyLetters}
              />
              <Row label="Name Start" value={s.luckyNameStart} />
            </GlassCard>

            <GlassCard>
              <div className="aw-kp__sectitle">Planets</div>
              <div className="aw-kp__planets">
                {PLANET_KEYS.map((key) => {
                  const data = planets[key];
                  if (!data) return null;
                  const display = key.charAt(0).toUpperCase() + key.slice(1);
                  return <PlanetRow key={key} name={display} data={data} />;
                })}
                {PLANET_KEYS.every((k) => !planets[k]) && (
                  <div style={{ color: "var(--text-muted)", fontSize: 13 }}>No planet data.</div>
                )}
              </div>
            </GlassCard>
          </>
        )}
      </div>
    </div>
  );
}
