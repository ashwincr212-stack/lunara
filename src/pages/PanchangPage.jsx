// src/pages/PanchangPage.jsx
import "./PanchangPage.css";
import Header from "../components/layout/Header";
import GlassCard from "../components/common/GlassCard";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import FestivalCard from "../components/cards/FestivalCard";
import { getPanchang } from "../services/astroDataService";
import { displayAstroValue, displayTimeRange } from "../utils/astroUtils";
import useFetchData from "../utils/useFetchData";

function Row({ label, value, formatter = displayAstroValue }) {
  return (
    <div className="aw-pp__row">
      <span className="aw-pp__lbl">{label}</span>
      <span className="aw-pp__val">{formatter(value)}</span>
    </div>
  );
}

export default function PanchangPage({ prefs, date }) {
  const { loading, data: panchang } = useFetchData(
    () => getPanchang({ date, city: prefs.city, lang: prefs.language }),
    [date, prefs.city, prefs.language]
  );

  const n = panchang?.normalized || {};

  return (
    <div className="aw-pp">
      <Header title="Panchang" city={prefs.city} lang={prefs.language} date={date} />

      <div className="aw-pp__body">
        {loading && <LoadingState height={200} />}
        {!loading && !panchang && (
          <EmptyState
            title="Panchang not available"
            message="Today's data is not loaded yet."
          />
        )}

        {!loading && panchang && (
          <>
            <GlassCard>
              <div className="aw-pp__hero">
                <div>
                  <div className="aw-pp__small">Today's Tithi</div>
                  <div className="aw-pp__big">{displayAstroValue(n.tithi)}</div>
                  <div className="aw-pp__small" style={{ marginTop: 2 }}>
                    {displayAstroValue(n.paksha, "")} {n.vaara ? `Â· ${displayAstroValue(n.vaara, "")}` : ""}
                  </div>
                </div>
                <div className="aw-pp__hero-right">
                  <div className="aw-pp__small">Nakshatra</div>
                  <div className="aw-pp__med">{displayAstroValue(n.nakshatra)}</div>
                </div>
              </div>
            </GlassCard>

            <GlassCard>
              <div className="aw-pp__sec-title">Core</div>
              <Row label="Tithi" value={n.tithi} />
              <Row label="Nakshatra" value={n.nakshatra} />
              <Row label="Yoga" value={n.yoga} />
              <Row label="Karana" value={n.karana} />
              <Row label="Vaara" value={n.vaara} />
              <Row label="Paksha" value={n.paksha} />
              <Row label="Rasi" value={n.rasi} />
              {(n.tamilMonth || n.tamilDay) && (
                <>
                  <Row label="Tamil Month" value={n.tamilMonth} />
                  <Row label="Tamil Day" value={n.tamilDay} />
                </>
              )}
            </GlassCard>

            <GlassCard>
              <div className="aw-pp__sec-title">Sun & Moon</div>
              <Row label="Sunrise" value={n.sunrise} formatter={displayTimeRange} />
              <Row label="Sunset" value={n.sunset} formatter={displayTimeRange} />
              <Row label="Moonrise" value={n.moonrise} formatter={displayTimeRange} />
              <Row label="Moonset" value={n.moonset} formatter={displayTimeRange} />
            </GlassCard>

            <GlassCard variant="cream">
              <div className="aw-pp__sec-title">Inauspicious Periods</div>
              <Row label="Rahu Kalam" value={n.rahuKalam} formatter={displayTimeRange} />
              <Row label="Yamagandam" value={n.yamagandam} formatter={displayTimeRange} />
              <Row label="Gulika Kalam" value={n.gulikaKalam} formatter={displayTimeRange} />
            </GlassCard>

            <GlassCard variant="gold">
              <div className="aw-pp__sec-title" style={{ color: "#6e4f0e" }}>
                Auspicious Window
              </div>
              <Row label="Abhijit Muhurta" value={n.abhijitMuhurta} formatter={displayTimeRange} />
            </GlassCard>

            <FestivalCard festivals={panchang.festivals} />
          </>
        )}
      </div>
    </div>
  );
}
