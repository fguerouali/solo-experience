import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { LanguageProvider } from "./i18n/LanguageContext";
import { LiveMenuProvider } from "./liveMenu";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <LiveMenuProvider>
        <App />
      </LiveMenuProvider>
    </LanguageProvider>
  </StrictMode>,
);
