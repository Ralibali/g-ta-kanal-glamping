import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const PAGES = [
  { href: "/glamping-linkoping", label: "Glamping nära Linköping", text: "15 minuter från stan – weekend vid kanalen." },
  { href: "/glamping-gota-kanal", label: "Glamping vid Göta kanal", text: "Sov vid slusstrappan i Berg." },
  { href: "/glamping-ostergotland", label: "Glamping i Östergötland", text: "Natur, Roxen och kanalkultur." },
  { href: "/boende-bergs-slussar", label: "Boende vid Bergs slussar", text: "Bäddade tält mitt vid slussarna." },
  { href: "/overnattning-bergs-slussar", label: "Övernattning vid Bergs slussar", text: "En natt vid kanalen – praktisk info." },
  { href: "/boende-gota-kanal", label: "Boende vid Göta kanal", text: "Glamping längs cykelleden." },
  { href: "/glamping-vreta-kloster", label: "Glamping i Vreta Kloster", text: "Nära klosterruinen och Bergsbaden." },
  { href: "/romantisk-weekend-ostergotland", label: "Romantisk weekend", text: "Glamping för två med frukost." },
  { href: "/presentkort", label: "Presentkort", text: "Ge bort en natt vid Göta kanal." },
];

/** Interna länkar mellan landningssidorna (hjälper både besökare och sökmotorer). */
const RelatedLinks = ({ max = 4 }: { max?: number }) => {
  const { pathname } = useLocation();
  const links = PAGES.filter((page) => page.href !== pathname.replace(/\/$/, "")).slice(0, max);

  return (
    <nav aria-label="Läs mer" className="mt-14">
      <h2 className="font-serif text-2xl font-bold text-foreground mb-5">Läs mer</h2>
      <ul className="grid sm:grid-cols-2 gap-3">
        {links.map((page) => (
          <li key={page.href}>
            <Link
              to={page.href}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card p-4 hover:border-primary/40 hover:shadow-md transition-all"
            >
              <span>
                <span className="block font-semibold text-foreground">{page.label}</span>
                <span className="block text-sm text-muted-foreground">{page.text}</span>
              </span>
              <ArrowRight className="text-primary shrink-0 transition-transform group-hover:translate-x-1" size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default RelatedLinks;
