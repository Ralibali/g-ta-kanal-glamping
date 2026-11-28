import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";

// robots "noindex" för okända adresser sätts av SiteMetaManager (src/seo/head.ts).
const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.warn("404: sidan finns inte:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted px-6">
      <div className="text-center max-w-md">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent mb-3">404</p>
        <h1 className="font-serif text-4xl font-bold text-foreground mb-4">Sidan hittades inte</h1>
        <p className="text-muted-foreground mb-8">
          Adressen finns inte längre eller har skrivits fel. Här är några bra vägar vidare:
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/boka" className="bg-accent text-accent-foreground px-6 py-3 rounded-full font-semibold">
            Se lediga datum
          </Link>
          <Link to="/" className="border-2 border-border px-6 py-3 rounded-full font-semibold text-foreground">
            Till startsidan
          </Link>
        </div>
        <p className="mt-8 text-sm text-muted-foreground">
          <Link to="/en" className="underline">English</Link> · <Link to="/de" className="underline">Deutsch</Link> · <Link to="/blogg" className="underline">Bloggen</Link>
        </p>
      </div>
    </main>
  );
};

export default NotFound;
