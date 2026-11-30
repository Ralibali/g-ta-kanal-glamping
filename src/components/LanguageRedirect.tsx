import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// Explicit language URLs always win. Remember a visitor's own choice on the Swedish entry page.
export default function LanguageRedirect() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (pathname !== "/") return;
    try {
      const choice = localStorage.getItem("lang-choice");
      if (choice === "en" || choice === "de") navigate("/" + choice + window.location.search + window.location.hash, { replace: true });
    } catch { /* Storage can be disabled. The selected URL still works. */ }
  }, [pathname, navigate]);
  return null;
}
