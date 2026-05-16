// src/pages/Home.jsx
import "./Home.css";
import Header from "../components/layout/Header";
import GlassCard from "../components/common/GlassCard";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import LiveMuhuratCard from "../components/cards/LiveMuhuratCard";
import PanchangQuickGrid from "../components/cards/PanchangQuickGrid";
import HoroscopePreviewCard from "../components/cards/HoroscopePreviewCard";
import KundliPreviewCard from "../components/cards/KundliPreviewCard";
import TimingListCard from "../components/cards/TimingListCard";
import { Sparkles, AlertTriangle } from "lucide-react";
import { getTodayBundle } from "../services/astroDataService";
import useFetchData from "../utils/useFetchData";

export default function Home({ prefs, date, onNavigate }) {
  const { loading, data } = useFetchData(
    () =>
      getTodayBundle({
        date,
        city: prefs.city,
        lang: prefs.language,
        profileId: prefs.profileId,
      }),
    [date, prefs.city, prefs.language, prefs.profileId]
  );

  const safe = data || { panchang: null, advanced: null, horoscope: null, kundli: null };
  const { panchang, advanced, horoscope, kundli } = safe;

  const bestTop3 = (advanced?.bestWindows || []).slice(0, 3);
  const avoidTop2 = (advanced?.avoidWindows || []).slice(0, 2);

  return (
    <div className="aw-home">
      <Header
        title="Lunara"
        subtitle="by ACR MAX Studios"
        city={prefs.city}
        lang={prefs.language}
        date={date}
      />

      <div className="aw-home__body">
        {loading ? (
          <>
            <LoadingState height={160} />
            <LoadingState height={110} />
            <LoadingState />
          </>
        ) : (
          <>
            {/* Hero: live muhurat countdown */}
            {advanced ? (
              <LiveMuhuratCard advanced={advanced} onOpen={() => onNavigate("panchang-good")} />
            ) : (
              <EmptyState
                title="Muhurat data unavailable"
                message="Choghadiya for this day hasn't loaded yet."
              />
            )}

            {/* Panchang strip */}
            <PanchangQuickGrid panchang={panchang} festivals={panchang?.festivals} />

            {/* Good timings */}
            <TimingListCard
              title="Good Timings Today"
              windows={bestTop3}
              emptyText="No best windows recorded"
              onOpen={() => onNavigate("panchang-good")}
              accent="gold"
              iconLeft={<Sparkles size={15} color="#d6a64a" />}
            />

            {/* Avoid windows */}
            {avoidTop2.length > 0 && (
              <TimingListCard
                title="Times to Avoid"
                windows={avoidTop2}
                emptyText=""
                onOpen={() => onNavigate("panchang-good")}
                accent="red"
                iconLeft={<AlertTriangle size={15} color="#c84d4d" />}
              />
            )}

            {/* Horoscope preview */}
            <HoroscopePreviewCard
              horoscope={horoscope}
              zodiacId={prefs.zodiac}
              onOpen={() => onNavigate("horoscope")}
            />

            {/* Kundli preview */}
            <KundliPreviewCard kundli={kundli} onOpen={() => onNavigate("kundli")} />

            <GlassCard variant="cream" className="aw-home__about">
              <div style={{ fontSize: 11.5, color: "var(--text-muted)", textAlign: "center", letterSpacing: "0.2px" }}>
                Lunara · ACR MAX Studios
              </div>
            </GlassCard>
          </>
        )}
      </div>
    </div>
  );
}
