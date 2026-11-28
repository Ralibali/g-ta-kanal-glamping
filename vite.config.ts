import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// Publishable (public) Lovable Cloud config — safe fallbacks so the built app
// never boots without backend configuration.
const FALLBACK_SUPABASE_URL = "https://cmqajoqwafkjyvfbgsmq.supabase.co";
const FALLBACK_SUPABASE_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNtcWFqb3F3YWZranl2ZmJnc21xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwMDMxMzcsImV4cCI6MjA4ODU3OTEzN30.jMV8wd2u64afw7Sib3mnnD99QDJq8NeTagAxgM2vQEY";
const FALLBACK_SUPABASE_PROJECT_ID = "cmqajoqwafkjyvfbgsmq";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {

  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  build: {
    // Läses av scripts/prerender.mjs för att förladda rätt sidfil i den förrenderade HTML:en.
    manifest: true,
    rollupOptions: {
      output: {
        // Slå ihop pyttesmå filer (ikoner, bildreferenser, delade sidkomponenter) så att
        // sidorna laddar ett fåtal filer i stället för ett trettiotal.
        experimentalMinChunkSize: 20_000,
        manualChunks(id: string) {
          if (id.includes("node_modules/lucide-react")) return "icons";
          if (id.includes("/src/assets/")) return "media";
          if (/\/src\/components\/(Navbar|Footer|ChatWidget|StarRow|ScrollReveal|VisitorCentreNotice|SirvoyBookingWidget|BookingWidget|ExternalEmbedGate|RelatedLinks|SeoLanding|MobileBookingBar|FloatingBookButton)\.tsx$/.test(id)) return "site";
          return undefined;
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  define: {
    "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(
      env.VITE_SUPABASE_URL || FALLBACK_SUPABASE_URL,
    ),
    "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(
      env.VITE_SUPABASE_PUBLISHABLE_KEY || FALLBACK_SUPABASE_PUBLISHABLE_KEY,
    ),
    "import.meta.env.VITE_SUPABASE_PROJECT_ID": JSON.stringify(
      env.VITE_SUPABASE_PROJECT_ID || FALLBACK_SUPABASE_PROJECT_ID,
    ),
  },
  };
});

