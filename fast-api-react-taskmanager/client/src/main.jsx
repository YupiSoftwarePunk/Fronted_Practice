import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./public/css/style.css";
import "./public/css/normalize.css";
import "./App.css";
import {SWRConfig} from 'swr'
import { fetcher } from "./api/fetcher.js";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <SWRConfig
      value={{
        fetcher,
        shouldRetryOnError: false,
      }}
    >
      <App />
    </SWRConfig>
  </StrictMode>
);
