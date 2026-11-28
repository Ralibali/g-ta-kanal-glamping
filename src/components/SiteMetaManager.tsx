import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyHeadTags, buildHeadTags, classifyPath } from "@/seo/head";

/**
 * Sätter titel, beskrivning, canonical, hreflang, Open Graph, robots och JSON-LD
 * per route från den centrala konfigurationen i src/seo/routes.ts.
 * Samma taggar skrivs in i den förrenderade HTML:en vid build (scripts/prerender.mjs).
 */
export default function SiteMetaManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    applyHeadTags(buildHeadTags(pathname), classifyPath(pathname).lang);
  }, [pathname]);

  return null;
}
