import { useState } from "react";
import "./App.css";
import useSwr, { useSWRConfig } from "swr";
import { CardContainer } from "./components/CardContainer";
import { Filters } from "./components/Filters";
import { Header } from "./components/Header";
import { Sorting } from "./components/Sorting";

function App() {
  const [filters, setFilters] = useState({ filter: "all" });
  const [sortBy, setSortBy] = useState("default");
  const [totalCount, setTotalCount] = useState(0);

  return (
    <main className="main">
      <Header />
      <Filters
        filters={filters}
        onChangeFilters={setFilters}
        totalCount={totalCount}
      />
      <Sorting sortBy={sortBy} onChangeSort={setSortBy} />
      <CardContainer
        filters={filters}
        sortBy={sortBy}
        onTotalCountChange={setTotalCount}
      />
    </main>
  );
}

export default App;