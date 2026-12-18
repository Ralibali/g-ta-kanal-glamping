import type { ReactElement } from "react";
import Index from "./pages/Index";
import Boka from "./pages/Boka";
import Blog from "./pages/Blog";
import BookingTerms from "./pages/BookingTerms";
import Privacy from "./pages/Privacy";
import BoendeBergsSlussar from "./pages/BoendeBergsSlussar";
import BoendeGotaKanal from "./pages/BoendeGotaKanal";
import GlampingGotaKanal from "./pages/GlampingGotaKanal";
import GlampingLinkoping from "./pages/GlampingLinkoping";
import GlampingOstergotland from "./pages/GlampingOstergotland";
import GlampingVretaKloster from "./pages/GlampingVretaKloster";
import RomantiskWeekendOstergotland from "./pages/RomantiskWeekendOstergotland";
import { May, September, Contact } from "./pages/VisitPages";
import Presentkort from "./pages/Presentkort";

import GuestInformation from "./pages/GuestInformation";

export const publicPages: Record<string, ReactElement> = {
  ...Object.fromEntries((["en", "de"] as const).flatMap(lang =>
    (["kontakt", "integritet", "bokningsvillkor", "glamping-linkoping"] as const).map(topic =>
      [`/${lang}/${topic}`, <GuestInformation lang={lang} topic={topic} />]))),
  "/": <Index />, "/en": <Index lang="en" />, "/de": <Index lang="de" />,
  "/boka": <Boka />, "/en/boka": <Boka lang="en" />, "/de/boka": <Boka lang="de" />,
  "/boende-bergs-slussar": <BoendeBergsSlussar />, "/boende-gota-kanal": <BoendeGotaKanal />,
  "/glamping-gota-kanal": <GlampingGotaKanal />, "/glamping-linkoping": <GlampingLinkoping />,
  "/glamping-ostergotland": <GlampingOstergotland />, "/glamping-vreta-kloster": <GlampingVretaKloster />,
  "/romantisk-weekend-ostergotland": <RomantiskWeekendOstergotland />,
  "/glamping-i-maj": <May />, "/hostglamping": <September />, "/kontakt": <Contact />,
  "/presentkort": <Presentkort />,
  "/blogg": <Blog />, "/bokningsvillkor": <BookingTerms />, "/integritet": <Privacy />,
};
