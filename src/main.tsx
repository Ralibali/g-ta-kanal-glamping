import './lib/initGa4';
import { createRoot, hydrateRoot } from "react-dom/client";
import App, { preloadRoute } from "./App.tsx";
import "./index.css";

const container = document.getElementById("root")!;
const normalize = (path: string) => (path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path);
const prerenderedPath = container.getAttribute("data-prerendered-path");

// Hämta koden för den aktuella sidan först (sidorna är code-splittade), så att
// React kan starta direkt utan laddningsläge eller blinkning.
preloadRoute(window.location.pathname).finally(() => {
  if (prerenderedPath && normalize(prerenderedPath) === normalize(window.location.pathname)) {
    // Sidan förrenderades vid build för just den här adressen: koppla på React utan att rita om.
    // Skiljer sig HTML:en från klienten ritar React om sidan (den fungerar ändå) – varna så att det syns.
    hydrateRoot(container, <App />, {
      onRecoverableError: (error) => console.warn("[hydrering] React ritade om sidan:", error),
    });
    return;
  }
  // Övriga sidor (gästlänkar, admin, blogg): startsidans reservinnehåll tas bort först.
  if (document.documentElement.hasAttribute("data-spa-fallback")) {
    container.textContent = "";
    container.removeAttribute("data-prerendered-path");
    document.documentElement.removeAttribute("data-spa-fallback");
  }
  createRoot(container).render(<App />);
});
