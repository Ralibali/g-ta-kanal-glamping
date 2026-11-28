import { Suspense, type ReactNode } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AnalyticsConsent from "./components/AnalyticsConsent";
import LanguageRedirect from "./components/LanguageRedirect";
import SiteMetaManager from "./components/SiteMetaManager";
import { usePageTracking, useAutoClickTracking } from "./hooks/useTracking";
import { useContactLinkTracking } from "./hooks/useContactLinkTracking";
import { lazyRoute, preloadRouteFor, type LazyRoute } from "./lib/lazyRoute";
import NotFound from "./pages/NotFound";

/*
 * Varje sida är en egen fil (code splitting). Startsidan laddar bara startsidans
 * kod – inte adminpanelen, städportalen, PDF-bibliotek, Supabase m.m.
 * main.tsx förladdar rätt sida innan React startar, och byggsteget
 * (entry-server.tsx) förladdar alla publika sidor innan de förrenderas.
 */

// Publika sidor (förrenderas vid build).
const Index = lazyRoute(() => import("./pages/Index"));
const Boka = lazyRoute(() => import("./pages/Boka"));
const Privacy = lazyRoute(() => import("./pages/Privacy"));
const BookingTerms = lazyRoute(() => import("./pages/BookingTerms"));
const Presentkort = lazyRoute(() => import("./pages/Presentkort"));
const PresentkortTack = lazyRoute(() => import("./pages/PresentkortTack"));
const GlampingLinkoping = lazyRoute(() => import("./pages/GlampingLinkoping"));
const GlampingGotaKanal = lazyRoute(() => import("./pages/GlampingGotaKanal"));
const GlampingOstergotland = lazyRoute(() => import("./pages/GlampingOstergotland"));
const BoendeBergsSlussar = lazyRoute(() => import("./pages/BoendeBergsSlussar"));
const OvernattningBergsSlussar = lazyRoute(() => import("./pages/OvernattningBergsSlussar"));
const BoendeGotaKanal = lazyRoute(() => import("./pages/BoendeGotaKanal"));
const GlampingVretaKloster = lazyRoute(() => import("./pages/GlampingVretaKloster"));
const RomantiskWeekendOstergotland = lazyRoute(() => import("./pages/RomantiskWeekendOstergotland"));
const Blog = lazyRoute(() => import("./pages/Blog"));
const BlogPost = lazyRoute(() => import("./pages/BlogPost"));

// Gäst-, personal- och adminsidor (aldrig indexerade).
const PrivateShell = lazyRoute(() => import("./components/PrivateShell"));
const Admin = lazyRoute(() => import("./pages/Admin"));
const AdminLogin = lazyRoute(() => import("./pages/AdminLogin"));
const CheckIn = lazyRoute(() => import("./pages/CheckIn"));
const CheckedIn = lazyRoute(() => import("./pages/CheckedIn"));
const ChatPage = lazyRoute(() => import("./pages/ChatPage"));
const Unsubscribe = lazyRoute(() => import("./pages/Unsubscribe"));
const Cleaning = lazyRoute(() => import("./pages/Cleaning"));
const CleaningPortal = lazyRoute(() => import("./pages/CleaningPortal"));
const Breakfast = lazyRoute(() => import("./pages/Breakfast"));
const Stay = lazyRoute(() => import("./pages/Stay"));
const UnderVistelsen = lazyRoute(() => import("./pages/UnderVistelsen"));
const ShortRedirect = lazyRoute(() => import("./pages/ShortRedirect"));
const Sup = lazyRoute(() => import("./pages/Sup"));
const Employee = lazyRoute(() => import("./pages/Employee"));

const p = (element: ReactNode) => <PrivateShell>{element}</PrivateShell>;

function TrackingProvider({ children }: { children: ReactNode }) {
  usePageTracking();
  useAutoClickTracking();
  useContactLinkTracking();
  return <>{children}</>;
}

const RouteFallback = () => <div className="min-h-screen bg-background" aria-busy="true" />;

type Preloadable = Pick<LazyRoute<never>, "preload">;
const both = (...routes: Preloadable[]): Preloadable => ({
  preload: () => Promise.all(routes.map((route) => route.preload())),
});

/** Sökväg → sida, så att rätt kod kan hämtas innan första render. */
export const ROUTE_MODULES: [RegExp, Preloadable][] = [
  [/^\/(en|de)?\/?$/, Index],
  [/^\/(boka|en\/boka|en\/book|de\/boka|de\/buchen)\/?$/, Boka],
  [/^\/integritet\/?$/, Privacy],
  [/^\/bokningsvillkor\/?$/, BookingTerms],
  [/^\/presentkort\/?$/, Presentkort],
  [/^\/presentkort\/tack\/?$/, PresentkortTack],
  [/^\/glamping-linkoping\/?$/, GlampingLinkoping],
  [/^\/glamping-gota-kanal\/?$/, GlampingGotaKanal],
  [/^\/glamping-ostergotland\/?$/, GlampingOstergotland],
  [/^\/boende-bergs-slussar\/?$/, BoendeBergsSlussar],
  [/^\/overnattning-bergs-slussar\/?$/, OvernattningBergsSlussar],
  [/^\/boende-gota-kanal\/?$/, BoendeGotaKanal],
  [/^\/glamping-vreta-kloster\/?$/, GlampingVretaKloster],
  [/^\/romantisk-weekend-ostergotland\/?$/, RomantiskWeekendOstergotland],
  [/^\/blogg\/?$/, Blog],
  [/^\/blogg\/[^/]+\/?$/, BlogPost],
  [/^\/admin\/login\/?$/, both(PrivateShell, AdminLogin)],
  [/^\/admin(\/|$)/, both(PrivateShell, Admin)],
  [/^\/(checkin|checka-in|en\/checkin|de\/checkin)\/?$/, both(PrivateShell, CheckIn)],
  [/^\/(incheckad|en\/checked-in|de\/eingecheckt)\/?$/, both(PrivateShell, CheckedIn)],
  [/^\/chat\/?$/, both(PrivateShell, ChatPage)],
  [/^\/unsubscribe\/?$/, both(PrivateShell, Unsubscribe)],
  [/^\/stad\/?$/, both(PrivateShell, CleaningPortal)],
  [/^\/cleaning\/?$/, both(PrivateShell, Cleaning)],
  [/^\/(frukost|breakfast)\/?$/, both(PrivateShell, Breakfast)],
  [/^\/(en\/|de\/)?stay\/[^/]+\/?$/, both(PrivateShell, Stay)],
  [/^\/(under-vistelsen|during-your-stay|de\/under-vistelsen)\/?$/, both(PrivateShell, UnderVistelsen)],
  [/^\/s\/[^/]+\/?$/, both(PrivateShell, ShortRedirect)],
  [/^\/sup\/?$/, both(PrivateShell, Sup)],
  [/^\/jobb\/?$/, both(PrivateShell, Employee)],
];

export const preloadRoute = (pathname: string) => preloadRouteFor(pathname, ROUTE_MODULES);

/** Allt innanför routern – delas av klienten (BrowserRouter) och byggsteget (StaticRouter). */
export const AppTree = () => (
  <>
    <AnalyticsConsent />
    <TrackingProvider>
      <LanguageRedirect />
      <SiteMetaManager />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/integritet" element={<Privacy />} />
          <Route path="/" element={<Index lang="sv" />} />
          <Route path="/en" element={<Index lang="en" />} />
          <Route path="/de" element={<Index lang="de" />} />
          <Route path="/glamping-linkoping" element={<GlampingLinkoping />} />
          <Route path="/glamping-gota-kanal" element={<GlampingGotaKanal />} />
          <Route path="/glamping-ostergotland" element={<GlampingOstergotland />} />
          <Route path="/boende-bergs-slussar" element={<BoendeBergsSlussar />} />
          <Route path="/overnattning-bergs-slussar" element={<OvernattningBergsSlussar />} />
          <Route path="/boende-gota-kanal" element={<BoendeGotaKanal />} />
          <Route path="/glamping-vreta-kloster" element={<GlampingVretaKloster />} />
          <Route path="/romantisk-weekend-ostergotland" element={<RomantiskWeekendOstergotland />} />
          <Route path="/presentkort" element={<Presentkort />} />
          <Route path="/presentkort/tack" element={<PresentkortTack />} />
          <Route path="/checkin" element={p(<CheckIn />)} />
          <Route path="/checka-in" element={p(<CheckIn />)} />
          <Route path="/en/checkin" element={p(<CheckIn initialLang="en" />)} />
          <Route path="/de/checkin" element={p(<CheckIn initialLang="de" />)} />
          <Route path="/incheckad" element={p(<CheckedIn />)} />
          <Route path="/en/checked-in" element={p(<CheckedIn initialLang="en" />)} />
          <Route path="/de/eingecheckt" element={p(<CheckedIn initialLang="de" />)} />
          <Route path="/bokningsvillkor" element={<BookingTerms />} />
          <Route path="/blogg" element={<Blog />} />
          <Route path="/blogg/:slug" element={<BlogPost />} />
          <Route path="/chat" element={p(<ChatPage />)} />
          <Route path="/unsubscribe" element={p(<Unsubscribe />)} />
          <Route path="/admin/login" element={p(<AdminLogin />)} />
          <Route path="/admin/*" element={p(<Admin />)} />
          <Route path="/stad" element={p(<CleaningPortal />)} />
          <Route path="/cleaning" element={p(<Cleaning />)} />
          <Route path="/frukost" element={p(<Breakfast />)} />
          <Route path="/breakfast" element={p(<Breakfast />)} />
          <Route path="/boka" element={<Boka />} />
          <Route path="/en/boka" element={<Boka lang="en" />} />
          <Route path="/en/book" element={<Boka lang="en" />} />
          <Route path="/de/boka" element={<Boka lang="de" />} />
          <Route path="/de/buchen" element={<Boka lang="de" />} />
          <Route path="/stay/:token" element={p(<Stay />)} />
          <Route path="/en/stay/:token" element={p(<Stay initialLang="en" />)} />
          <Route path="/de/stay/:token" element={p(<Stay initialLang="de" />)} />
          <Route path="/under-vistelsen" element={p(<UnderVistelsen />)} />
          <Route path="/during-your-stay" element={p(<UnderVistelsen initialLang="en" />)} />
          <Route path="/de/under-vistelsen" element={p(<UnderVistelsen initialLang="de" />)} />
          <Route path="/sup" element={p(<Sup />)} />
          <Route path="/jobb" element={p(<Employee />)} />
          <Route path="/s/:slug" element={p(<ShortRedirect />)} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </TrackingProvider>
  </>
);

const App = () => (
  <BrowserRouter>
    <AppTree />
  </BrowserRouter>
);

export default App;
