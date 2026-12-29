import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { PageBoundary } from "./components/recovery/PageBoundary";
import { keepPlainPage } from "./components/recovery/plainPages";

const root = document.getElementById("root")!;
keepPlainPage(root);

createRoot(root).render(
  <StrictMode>
    <PageBoundary part="page">
      <App />
    </PageBoundary>
  </StrictMode>,
);
