// src/pages/GoodTimingsPage.jsx
import "./GoodTimingsPage.css";
import Header from "../components/layout/Header";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import LiveMuhuratCard from "../components/cards/LiveMuhuratCard";
import TimingListCard from "../components/cards/TimingListCard";
import { getPanchangAdvanced } from "../services/astroDataService";
import { Sparkles, AlertTriangle, Sun, Moon } from "lucide-react";
import useFetchData from "../utils/useFetchData";

export default function GoodTimingsPage({ prefs, date }) {
  const { loading, data: advanced } = useFetchData(
    () => getPanchangAdvanced({ date, city: prefs.city, lang: prefs.language }),
    [date, prefs.city, prefs.language]
  );

  return (
    <div className="aw-gt">
      <Header title="Good Timings" city={prefs.city} lang={prefs.language} date={date} />

      <div className="aw-gt__body">
        {loading && <LoadingState height={200} />}

        {!loading && !advanced && (
          <EmptyState
            title="Choghadiya not available"
            message="Today's data is not loaded yet."
          />
        )}

        {!loading && advanced && (
          <>
            <LiveMuhuratCard advanced={advanced} />

            <TimingListCard
              title="Best Windows"
              windows={advanced.bestWindows || []}
              emptyText="No best windows"
              accent="gold"
              iconLeft={<Sparkles size={15} color="#d6a64a" />}
            />

            <TimingListCard
              title="Avoid Windows"
              windows={advanced.avoidWindows || []}
              emptyText="No avoid windows"
              accent="red"
              iconLeft={<AlertTriangle size={15} color="#c84d4d" />}
            />

            <TimingListCard
              title="Day Choghadiya"
              windows={advanced.choghadiya?.day || []}
              emptyText="No day choghadiya"
              accent="violet"
              iconLeft={<Sun size={15} color="#7a4fd9" />}
            />

            <TimingListCard
              title="Night Choghadiya"
              windows={advanced.choghadiya?.night || []}
              emptyText="No night choghadiya"
              accent="violet"
              iconLeft={<Moon size={15} color="#4b2db0" />}
            />
          </>
        )}
      </div>
    </div>
  );
}
