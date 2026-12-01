import { lazy, Suspense } from "react";
import { publicPages } from "./publicPages";
import { redirects } from "./data/redirects";
import BlogPost from "./pages/BlogPost";
import AnalyticsConsent from './components/AnalyticsConsent';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Navigate, Routes, Route } from "react-router-dom";
import LanguageRedirect from "./components/LanguageRedirect";
import { usePageTracking, useAutoClickTracking } from "./hooks/useTracking";
import { useContactLinkTracking } from "./hooks/useContactLinkTracking";

const PrivateRoutes = lazy(() => import("./PrivateRoutes"));
const queryClient = new QueryClient();

function TrackingProvider({ children }: { children: React.ReactNode }) {
  usePageTracking();
  useAutoClickTracking();
  useContactLinkTracking();
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <TrackingProvider>
        <LanguageRedirect />
        <Routes>
          {Object.entries(publicPages).map(([path, element]) => <Route key={path} path={path} element={element} />)}
          {Object.entries(redirects).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
          <Route path="/blogg/:slug" element={<BlogPost />} />
          <Route path="*" element={<Suspense fallback={null}><PrivateRoutes /></Suspense>} />
        </Routes>
      </TrackingProvider>
      <AnalyticsConsent />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
