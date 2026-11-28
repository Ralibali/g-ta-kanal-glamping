import { useEffect, useRef, useState, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Tonar in innehåll när det scrollas fram.
 *
 * Innehållet är synligt från start – i den förrenderade HTML:en, för sökmotorer
 * och för besökare utan JavaScript. Först efter att sidan laddats döljs element
 * som ligger under skärmkanten, och de tonas in när besökaren når dem. Element
 * som redan syns animeras aldrig (ingen blinkning, bättre LCP).
 */
const ScrollReveal = ({ children, className = "", delay = 0 }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"static" | "hidden" | "shown">("static");

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) return;

    setState("hidden");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const motion =
    state === "static"
      ? ""
      : `transition-[opacity,transform] duration-700 ease-out ${
          state === "hidden" ? "opacity-0 translate-y-6" : "opacity-100 translate-y-0"
        }`;

  return (
    <div
      ref={ref}
      className={`${motion} ${className}`.trim() || undefined}
      style={state === "shown" && delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
};

export default ScrollReveal;
