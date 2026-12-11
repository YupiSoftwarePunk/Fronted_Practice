import { useState } from "react";
import "./App.css";
import useSwr, { useSWRConfig } from "swr";
// import {Card} from './components/Card'
import {CardContainer} from './components/CardContainer'
import {Filters} from './components/Filters'
import {Header} from './components/Header'
import {Sorting} from './components/Sorting'
import {LoadButton} from './components/LoadButton'

function App() {
  const [filters, setFilters] = useState({});

  return (
    <main className="main">
      <Header />
      <Filters filters={filters} onChangeFilters={setFilters} />
      <Sorting />
      <CardContainer filters={filters} />
    </main>
  );
}

export default App;
