import { useState } from "react";
import "./App.css";
import { CardContainer } from "./components/CardContainer";
import { Filters } from "./components/Filters";
import { Header } from "./components/Header";
import { Sorting } from "./components/Sorting";

function App() {
  const [filters, setFilters] = useState({ filter: "all" });
  const [sortBy, setSortBy] = useState("default");
  const [totalCount, setTotalCount] = useState(0);
  const [overdueCount, setOverdueCount] = useState(0);
  const [todayCount, setTodayCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [repeatingCount, setRepeatingCount] = useState(0);
  const [archiveCount, setArchiveCount] = useState(0);
  const [isCreating, setIsCreating] = useState(false);

  return (
    <main className="main">
      <Header
        isCreating={isCreating}
        onAddTask={() => setIsCreating(true)}
      />
      <Filters
        filters={filters}
        onChangeFilters={setFilters}
        totalCount={totalCount}
        overdueCount={overdueCount}
        todayCount={todayCount}
        favoritesCount={favoritesCount}
        repeatingCount={repeatingCount}
        archiveCount={archiveCount}
      />
      <Sorting sortBy={sortBy} onChangeSort={setSortBy} />
      <CardContainer
        filters={filters}
        sortBy={sortBy}
        onTotalCountChange={setTotalCount}
        onOverdueCountChange={setOverdueCount}
        onTodayCountChange={setTodayCount}
        onFavoritesCountChange={setFavoritesCount}
        onRepeatingCountChange={setRepeatingCount}
        onArchiveCountChange={setArchiveCount}
        isCreating={isCreating}
        onCloseCreating={() => setIsCreating(false)}
      />
    </main>
  );
}

export default App;