import * as React from 'npm:react@18.3.1';
import { Body, Container, Head, Heading, Html, Link, Text } from 'npm:@react-email/components@0.0.22';
import type { TemplateEntry } from './registry.ts';
const labels = {
  sv: ['Din incheckning', 'Öppna länken inom 20 minuter för att bekräfta din incheckning.', 'Till incheckning'],
  en: ['Your check-in', 'Open this link within 20 minutes to confirm your check-in.', 'Check in'],
  de: ['Ihr Check-in', 'Öffnen Sie diesen Link innerhalb von 20 Minuten, um Ihren Check-in zu bestätigen.', 'Einchecken'],
};
const copy = (lang: unknown) => labels[lang === 'en' || lang === 'de' ? lang : 'sv'];
function CheckinLink({lang, url}: {lang?: string; url: string}) {
  const [title, intro, link] = copy(lang);
  return <Html lang={lang}><Head/><Body><Container><Heading>{title}</Heading><Text>{intro}</Text><Link href={url}>{link}</Link></Container></Body></Html>;
}
export const template = {component: CheckinLink, subject: d => copy(d.lang)[0], displayName: 'Incheckningslänk', previewData: {lang:'sv',url:'https://goglampingsweden.se/checkin'}} satisfies TemplateEntry;
