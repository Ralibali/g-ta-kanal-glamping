import { Info } from "lucide-react";
import { useLang, t } from "@/i18n/LanguageContext";

const ConstructionNotice = () => {
  const lang = useLang();

  return (
    <div className="bg-secondary border border-border/50 rounded-xl p-5 flex gap-4 items-start">
      <Info className="text-accent shrink-0 mt-0.5" size={20} />
      <div>
        <p className="font-semibold text-foreground text-sm mb-1">
          {t(lang, "Besökscentrum vid slussarna", "Visitor centre at the locks", "Besucherzentrum an den Schleusen")}
        </p>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {t(lang, "Göta kanalbolaget bygger ett besökscentrum nära tälten. Arbetet kan påverka ljudnivån och utsikten. Hör gärna av dig inför din vistelse om du vill veta hur det ser ut på plats.",
              "A visitor centre is being built near the tents. The work can affect noise levels and views. Contact us for an update before your stay.",
              "In der Nähe der Zelte entsteht ein Besucherzentrum. Die Arbeiten können die Aussicht und den Geräuschpegel beeinflussen. Fragen Sie uns vor der Anreise nach dem aktuellen Stand.")}
        </p>
      </div>
    </div>
  );
};

export default ConstructionNotice;
