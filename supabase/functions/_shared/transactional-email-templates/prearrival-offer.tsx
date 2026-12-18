import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Html, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  firstName?: string | null
  tentName?: string
  link?: string
  lang?: string
}

const COPY = {
  sv: {
    preview: (t: string) => `Snart dags! Förbered din vistelse i ${t}`,
    subject: 'Snart dags! Förbered din vistelse 🌿',
    heading: 'Välkomna till Bergs Slussar Glamping',
    intro: (name: string, tent: string) =>
      `Hej ${name}! Snart är det dags för er vistelse i ${tent} vid Göta kanal.`,
    arrival: 'Ordinarie incheckning är från kl. 15.00 och utcheckning senast kl. 11.00. Har ni bokat en annan tid gäller tiden i er bekräftelse.',
    lead: 'På er gästsida hittar ni information om vistelsen och ser vilka tillval som finns för era datum.',
    cta: 'Öppna gästsidan',
    outro: 'Vi ses snart!',
    signoff: 'Bergs Slussar Glamping',
  },
  en: {
    preview: (t: string) => `Almost time! Prepare your stay in ${t}`,
    subject: 'Almost time! Prepare your stay 🌿',
    heading: 'Welcome to Bergs Slussar Glamping',
    intro: (name: string, tent: string) =>
      `Hi ${name}! Your stay in ${tent} by the Göta Canal is coming up.`,
    arrival: 'Check-in is from 15:00 and check-out is by 11:00. If you booked a different time, use the time in your confirmation.',
    lead: 'Your guest page has the details for your stay and shows the extras available for your dates.',
    cta: 'Open your guest page',
    outro: 'See you soon!',
    signoff: 'Bergs Slussar Glamping',
  },
} as const

const Email = ({
  firstName, tentName,
  link = 'https://goglampingsweden.se', lang,
}: Props) => {
  const l = (lang ?? 'sv').toLowerCase().startsWith('en') ? 'en' : 'sv'
  const c = COPY[l]
  const name = firstName || (l === 'sv' ? 'där' : 'there')
  const tent = tentName || (l === 'sv' ? 'ert tält' : 'your tent')
  return (
    <Html lang={l} dir="ltr">
      <Head />
      <Preview>{c.preview(tent)}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>{c.heading}</Heading>
          <Text style={text}>{c.intro(name, tent)}</Text>
          <Text style={text}>{c.arrival}</Text>
          <Text style={text}>{c.lead}</Text>
          <Section style={{ textAlign: 'center', margin: '28px 0' }}>
            <Button href={link} style={button}>{c.cta}</Button>
          </Section>
          <Text style={text}>{c.outro}</Text>
          <Text style={signoff}>{c.signoff} 🏕️</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => {
    const l = (d?.lang ?? 'sv').toLowerCase().startsWith('en') ? 'en' : 'sv'
    return COPY[l].subject
  },
  displayName: 'Inför vistelsen',
  previewData: { firstName: 'Anna', tentName: 'Naturkärnan', link: 'https://goglampingsweden.se/stay/abc', lang: 'sv' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif' }
const container = { padding: '24px 28px', maxWidth: '560px', margin: '0 auto' }
const h1 = { fontSize: '24px', fontWeight: 'bold' as const, color: '#2c5f2e', margin: '0 0 16px' }
const text = { fontSize: '15px', color: '#1a1a1a', lineHeight: '1.65', margin: '12px 0' }
const button = { backgroundColor: '#2c5f2e', color: '#ffffff', padding: '14px 28px', borderRadius: '8px', textDecoration: 'none', fontSize: '15px', fontWeight: 'bold' as const, display: 'inline-block' }
const signoff = { fontSize: '15px', color: '#2c5f2e', fontWeight: 'bold' as const, marginTop: '20px' }
