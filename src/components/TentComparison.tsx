import { dogFriendlyTent, tents } from "@/data/tents";
import { t, type Lang } from "@/i18n/LanguageContext";

export default function TentComparison({ lang }: { lang: Lang }) {
  const tentLabel = t(lang, "Tält", "Tent", "Zelt");
  return (
    <table id="tent-comparison" className="my-5 w-full border-collapse text-left text-sm leading-snug text-foreground sm:text-base">
      <caption className="caption-bottom pt-3 text-left text-sm text-muted-foreground">
        <span className="sr-only">{t(lang, "Bäddar och antal gäster per tält.", "Beds and guest capacity by tent.", "Betten und Gästezahl je Zelt.")} </span>
        {t(lang, "Höger och vänster gäller när du står vid QR-skylten och tittar mot tälten.", "Left and right are as you face the tents from the QR sign at check-in.", "Links und rechts beziehen sich auf den Blick vom QR-Schild beim Check-in auf die Zelte.")}
      </caption>
      <thead className="border-b border-border">
        <tr>
          <th scope="col" className="w-[47%] py-3 pr-1 sm:w-[42%] sm:pr-2">{tentLabel}</th>
          <th scope="col" className="w-[18%] px-1 py-3 sm:w-[20%]">{t(lang, "Gäster (max)", "Max. guests", "Max. Gäste")}</th>
          <th scope="col" className="py-3 pl-2">{t(lang, "Sängar", "Beds", "Betten")}</th>
        </tr>
      </thead>
      <tbody>
        {tents.map(tent => (
          <tr key={tent.number} className="border-b border-border align-middle">
            <th scope="row" className="py-4 pr-1 font-normal sm:pr-2">
              <div className="flex flex-col items-start gap-2 md:flex-row md:items-center md:gap-4">
                <img src={tent.image} alt={tent.photoAlt[lang]} loading="lazy" width={112} height={84}
                  className="aspect-[4/3] w-20 rounded-lg object-cover md:w-28" />
                <div className="min-w-0">
                  <span className="block text-xs">{tentLabel} {tent.number}</span>
                  <strong className="block [overflow-wrap:anywhere]">{tent.name}</strong>
                  <span className="block text-sm">{tent.position[lang]}</span>
                  {tent.number === dogFriendlyTent.number && (
                    <span className="block text-sm">{t(lang, "Hund tillåten", "Dogs welcome", "Hunde willkommen")}</span>
                  )}
                </div>
              </div>
            </th>
            <td className="px-1 py-4">{tent.guests}</td>
            <td className="py-4 pl-2">{tent.sofaBed
              ? t(lang, "Dubbelsäng och en mindre bäddsoffa för två", "Double bed and a small sofa bed for two", "Doppelbett und ein kleines Schlafsofa für zwei")
              : t(lang, "Dubbelsäng", "Double bed", "Doppelbett")}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
