import { useState } from "react";
import "./App.css";
import useSwr, { useSWRConfig } from "swr";
import {Card} from './components/Card'
import {CardContainer} from './components/CardContainer'
import {Filters} from './components/Filters'
import {Header} from './components/Header'
import {Sorting} from './components/Sorting'
import {LoadButton} from './components/LoadButton'

function App() {
  const { data, isLoading } = useSwr("/tasks");
  const { mutate } = useSWRConfig();

  return (
    <>
      <div>Hello world</div>
      {isLoading ? <div>Loading...</div> : <div>{JSON.stringify(data)}</div>}

      <main class="main">
        <Header />
        <Filters />
        <Sorting />
        <CardContainer />
        <LoadButton />
      </main>
    </>
  );
}

export default App;
