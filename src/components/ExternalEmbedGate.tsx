import { useState, type ReactNode } from 'react';
import type { Lang } from '@/i18n/LanguageContext';

type Props = { service: string; children: ReactNode; english?: boolean; lang?: Lang };

const COPY: Record<Lang, (service: string) => { text: string; button: string }> = {
  sv: (service) => ({
    text: `För att visa innehållet ansluter din webbläsare till ${service}. Leverantören får då din IP-adress och webbläsarinformation.`,
    button: `Visa innehåll från ${service}`,
  }),
  en: (service) => ({
    text: `To display this content, your browser connects to ${service}. The provider receives your IP address and browser information.`,
    button: `Load content from ${service}`,
  }),
  de: (service) => ({
    text: `Zum Anzeigen verbindet sich Ihr Browser mit ${service}. Der Anbieter erhält Ihre IP-Adresse und Browserinformationen.`,
    button: `Inhalt von ${service} laden`,
  }),
};

/** Load third-party content only after the visitor requests this specific embed. */
export default function ExternalEmbedGate({ service, children, english = false, lang }: Props) {
  const [enabled, setEnabled] = useState(false);
  if (enabled) return <>{children}</>;
  const copy = COPY[lang ?? (english ? 'en' : 'sv')](service);
  return <div className="flex min-h-[240px] flex-col items-center justify-center gap-4 bg-muted p-6 text-center text-foreground">
    <p className="max-w-md text-sm">{copy.text}</p>
    <button type="button" onClick={() => setEnabled(true)} className="rounded-lg border bg-background px-4 py-2 text-sm font-medium">
      {copy.button}
    </button>
  </div>;
}
