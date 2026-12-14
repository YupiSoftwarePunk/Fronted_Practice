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
  const [archiveCount, setArchiveCount] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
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
        archiveCount={archiveCount}
        favoritesCount={favoritesCount}
      />
      <Sorting sortBy={sortBy} onChangeSort={setSortBy} />
      <CardContainer
        filters={filters}
        sortBy={sortBy}
        onTotalCountChange={setTotalCount}
        onArchiveCountChange={setArchiveCount}
        onFavoritesCountChange={setFavoritesCount}
        isCreating={isCreating}
        onCloseCreating={() => setIsCreating(false)}
      />
    </main>
  );
}

export default App;