import { contactAddress, contactDetails, operator } from "@/data/lodging";
import { t, useLang } from "@/i18n/LanguageContext";

export default function TermsContact() {
  const lang = useLang();
  return <section className="space-y-4 text-sm leading-relaxed">
    <h2 className="font-serif text-xl font-bold">{t(lang, "Ångerrätt och reklamation", "Right of withdrawal and complaints", "Widerruf und Beschwerden")}</h2>
    <p>{t(lang,
      "För boende som bokas för bestämda datum gäller ingen lagstadgad ångerrätt enligt 2 kap. 11 § distansavtalslagen. Du kan avboka enligt vår avbokningspolicy.",
      "Under Chapter 2, Section 11 of the Swedish Distance Contracts Act, there is no statutory right of withdrawal for accommodation booked for specific dates. Our cancellation policy applies.",
      "Für Unterkünfte, die für einen bestimmten Zeitraum gebucht werden, besteht nach Kapitel 2 § 11 des schwedischen Fernabsatzgesetzes kein gesetzliches Widerrufsrecht. Es gelten unsere Stornierungsbedingungen.")}</p>
    <p>{t(lang,
      "Meddela oss så snart du upptäcker ett fel så att vi kan hjälpa dig. Om vi inte kommer överens kan du som konsument vända dig till Allmänna reklamationsnämnden (ARN).",
      "Please tell us as soon as you notice a problem so we can help. If we cannot resolve your complaint, you can refer it to Sweden’s National Board for Consumer Disputes (ARN).",
      "Melden Sie uns Probleme bitte möglichst früh, damit wir Ihnen helfen können. Können wir uns nicht einigen, können Sie sich an die schwedische Schlichtungsstelle für Verbraucherstreitigkeiten (ARN) wenden.")}{" "}
      <a className="underline" href="https://www.arn.se/Konsument/Innan-du-anmaler/">{t(lang, "Se vilka ärenden ARN prövar", "Check ARN’s requirements", "Voraussetzungen für ein Verfahren bei ARN")}</a>
    </p>
    <h2 className="font-serif text-xl font-bold">{t(lang, "Företag och kontakt", "Operator and contact details", "Betreiber und Kontakt")}</h2>
    <address className="not-italic">
      {operator.name}, {t(lang, "org.nr", "registration number", "Organisationsnummer")} {operator.registration}<br />
      {t(lang, "Företagsadress", "Business address", "Firmenanschrift")} · {operator.address}<br />
      {t(lang, "Besöksadress", "Tent location", "Adresse der Zelte")} · {contactAddress}<br />
      <a className="underline" href={`tel:${contactDetails.telephone}`}>{contactDetails.displayPhone}</a><br />
      <a className="underline" href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a>
    </address>
  </section>;
}
