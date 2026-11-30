import "./lib/initGa4";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import App from "./App";
import "./index.css";

const root = document.getElementById("root")!;
const path = window.location.pathname.replace(/\/+$/, "") || "/";
const app = <HelmetProvider><BrowserRouter><App /></BrowserRouter></HelmetProvider>;
if (root.dataset.page === path) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
