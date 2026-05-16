// src/pages/Home.jsx
import "./Home.css";
import Header from "../components/layout/Header";
import GlassCard from "../components/common/GlassCard";
import LoadingState from "../components/common/LoadingState";
import DailyLiveTimingsCard from "../components/cards/DailyLiveTimingsCard";
import TodayPanchangStrip from "../components/cards/TodayPanchangStrip";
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

  // Show top 2 best on Home, top 2 avoid
  const bestTop2  = (advanced?.bestWindows  || []).slice(0, 2);
  const avoidTop2 = (advanced?.avoidWindows || []).slice(0, 2);

  return (
    <div className="aw-home">
      <div className="aw-home__bg" aria-hidden="true" />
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
            <LoadingState height={140} />
            <LoadingState height={100} />
            <LoadingState />
          </>
        ) : (
          <>
            {/* 1. Daily live timings: Good Time, Rahu Kalam, Yamagandam */}
            <DailyLiveTimingsCard
              advanced={advanced}
              panchang={panchang}
              onOpen={() => onNavigate("panchang-good")}
            />

            {/* 2. Compact Panchang strip */}
            <TodayPanchangStrip
              panchang={panchang}
              festivals={panchang?.festivals}
            />

            {/* 3. Good timings — top 2 with view all */}
            <TimingListCard
              title="Good Timings Today"
              windows={bestTop2}
              emptyText="No best windows recorded"
              onOpen={() => onNavigate("panchang-good")}
              accent="gold"
              iconLeft={<Sparkles size={14} color="#d6a64a" />}
              showViewAll
            />

            {/* 4. Times to avoid — top 2 */}
            {avoidTop2.length > 0 && (
              <TimingListCard
                title="Times to Avoid"
                windows={avoidTop2}
                emptyText=""
                onOpen={() => onNavigate("panchang-good")}
                accent="red"
                iconLeft={<AlertTriangle size={14} color="#c84d4d" />}
                showViewAll
              />
            )}

            {/* 5. Horoscope preview */}
            <HoroscopePreviewCard
              horoscope={horoscope}
              zodiacId={prefs.zodiac}
              onOpen={() => onNavigate("horoscope")}
            />

            {/* 6. Kundli preview */}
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
