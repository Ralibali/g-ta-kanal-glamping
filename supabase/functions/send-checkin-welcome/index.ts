import { makeProof, parseProof, verifyProof } from "../_shared/guest-checkin-proof.ts";
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { reportStayBoostCheckIn } from '../_shared/stayboost-checkin.ts'

function normalizePhone(raw: string | null | undefined): string | null {
  if (!raw) return null
  const t = raw.replace(/[\s\-()]/g, '')
  if (!t) return null
  if (t.startsWith('+')) return t
  if (t.startsWith('00')) return '+' + t.slice(2)
  if (t.startsWith('0')) return '+46' + t.slice(1)
  return '+' + t
}

const SLUG_CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
function genSlug(): string {
  let s = ''
  const buf = new Uint8Array(16)
  crypto.getRandomValues(buf)
  for (let i = 0; i < buf.length; i++) s += SLUG_CHARS[buf[i] % SLUG_CHARS.length]
  return s
}

async function getOrCreateShortLink(supabase: any, baseUrl: string, targetUrl: string, bookingId: string | null, suffix: string): Promise<string> {
  // Try to find an existing short link for this booking with same target
  if (bookingId) {
    const { data: existing } = await supabase
      .from('short_links').select('slug, target_url').eq('booking_id', bookingId)
    const match = (existing ?? []).find((r: any) => r.target_url === targetUrl)
    if (match?.slug) return `${baseUrl}/s/${match.slug}`
  }
  for (let i = 0; i < 6; i++) {
    const slug = genSlug()
    const { error } = await supabase.from('short_links').insert({ slug, target_url: targetUrl, booking_id: bookingId })
    if (!error) return `${baseUrl}/s/${slug}`
  }
  throw new Error('could_not_generate_slug')
}

async function sendSms(toPhone: string, body: string) {
  const user = Deno.env.get('ELKS46_USERNAME')
  const pass = Deno.env.get('ELKS46_PASSWORD')
  if (!user || !pass) return null
  const auth = btoa(`${user}:${pass}`)
  const res = await fetch('https://api.46elks.com/a1/sms', {
    method: 'POST',
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      from: ((Deno.env.get('ELKS46_FROM') || 'GoGlamping').replace(/[^A-Za-z0-9]/g, '').slice(0, 11)) || 'GoGlamping',
      to: toPhone,
      message: body,
    }),
  })
  if (!res.ok) throw new Error(`46elks ${res.status}: ${await res.text()}`)
  return await res.json()
}

type Lang = 'sv' | 'en' | 'de' | 'da' | 'no' | 'nl' | 'fr'
function pickLang(raw: string | null | undefined): Lang {
  const l = (raw ?? '').toLowerCase().slice(0, 2)
  if (['sv','en','de','da','no','nl','fr'].includes(l)) return l as Lang
  return 'sv'
}

function buildBody(name: string | null, link: string, lang: Lang): string {
  const greetings: Record<Lang, (n: string) => string> = {
    sv: (n) => `Hej ${n}!`, en: (n) => `Hi ${n}!`, de: (n) => `Hallo ${n}!`,
    da: (n) => `Hej ${n}!`, no: (n) => `Hei ${n}!`, nl: (n) => `Hoi ${n}!`, fr: (n) => `Bonjour ${n} !`,
  }
  const noName: Record<Lang, string> = { sv: 'Hej!', en: 'Hi!', de: 'Hallo!', da: 'Hej!', no: 'Hei!', nl: 'Hoi!', fr: 'Bonjour !' }
  const hi = name && name.trim() ? greetings[lang](name.trim()) : noName[lang]

  const welcome: Record<Lang, string> = {
    sv: 'Varmt välkomna till Bergs Slussar Glamping! Vi hoppas att ni får en härlig vistelse och tack för att ni besöker oss!',
    en: 'A warm welcome to Bergs Slussar Glamping! We hope you have a lovely stay and thank you for visiting us.',
    de: 'Herzlich willkommen bei Bergs Slussar Glamping! Wir wünschen Ihnen einen schönen Aufenthalt und danken für Ihren Besuch!',
    da: 'Hjertelig velkommen til Bergs Slussar Glamping! Vi håber, I får et dejligt ophold, og tak fordi I besøger os!',
    no: 'Hjertelig velkommen til Bergs Slussar Glamping! Vi håper dere får et fint opphold, og takk for at dere besøker oss!',
    nl: 'Hartelijk welkom bij Bergs Slussar Glamping! We hopen dat jullie een fijn verblijf hebben en bedankt voor jullie bezoek!',
    fr: 'Bienvenue chaleureuse à Bergs Slussar Glamping ! Nous vous souhaitons un excellent séjour et vous remercions de votre visite !',
  }
  const info: Record<Lang, string> = {
    sv: `Här hittar ni allt ni behöver under vistelsen - tips och bra att veta: ${link}`,
    en: `Everything you need during your stay - tips and good to know: ${link}`,
    de: `Hier finden Sie alles für Ihren Aufenthalt - Tipps und Wissenswertes: ${link}`,
    da: `Her finder I alt, hvad I har brug for under opholdet - tips og godt at vide: ${link}`,
    no: `Her finner dere alt dere trenger under oppholdet - tips og godt å vite: ${link}`,
    nl: `Hier vind je alles wat je nodig hebt tijdens je verblijf - tips en goed om te weten: ${link}`,
    fr: `Vous trouverez ici tout ce qu'il vous faut pendant votre séjour - conseils et infos utiles : ${link}`,
  }
  const signature: Record<Lang, string> = {
    sv: 'Soliga hälsningar,\nBergs Slussar Glamping',
    en: 'Sunny greetings,\nBergs Slussar Glamping',
    de: 'Sonnige Grüße,\nBergs Slussar Glamping',
    da: 'Solrige hilsner,\nBergs Slussar Glamping',
    no: 'Solrike hilsener,\nBergs Slussar Glamping',
    nl: 'Zonnige groeten,\nBergs Slussar Glamping',
    fr: 'Salutations ensoleillées,\nBergs Slussar Glamping',
  }

  return [hi, '', welcome[lang], '', info[lang], '', signature[lang]].join('\n')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const supabase = createClient(supabaseUrl, serviceKey)

  const json = (data: unknown, status=200) => new Response(JSON.stringify(data), {status, headers: {...corsHeaders, "Content-Type":"application/json", "Cache-Control":"no-store", "Referrer-Policy":"no-referrer"}});
  if (req.method !== "POST") return json({error:"method_not_allowed"},405);
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json({error:"invalid_request"},400);
  const baseUrl = "https://goglampingsweden.se";
  const fields = "id,public_token,guest_first_name,guest_name,phone,email,language,raw,booking_number,checkin_date";
  const neutral = {ok:true};
  if (body.action === "request_link") {
    const reference = String(body.reference ?? "").trim().toUpperCase();
    const email = String(body.email ?? "").trim().toLowerCase();
    if (!reference || reference.length > 80 || !email || email.length > 254) return json(neutral);
    const {data: booking, error} = await supabase.from("bookings").select(fields).eq("booking_number",reference).maybeSingle();
    if (error) return json({error:"unavailable"},503);
    if (!booking?.public_token || !booking.email || booking.email.trim().toLowerCase() !== email) return json(neutral);
    const tents = await supabase.rpc("current_guest_tents",{p_booking:booking.id});
    if (tents.error) return json({error:"unavailable"},503);
    if (!tents.data?.length) return json(neutral);
    const period = Math.floor(Date.now()/900000);
    const claim = {booking_id:booking.id,kind:"verification",arrival:booking.checkin_date,period};
    const {error: reserveError} = await supabase.from("guest_checkin_deliveries").insert(claim);
    if (reserveError) return reserveError.code === "23505" ? json(neutral) : json({error:"unavailable"},503);
    const proof = await makeProof(booking.id, booking.public_token);
    const lang = ["en","de"].includes(body.lang) ? body.lang : "sv";
    const path = lang === "sv" ? "/checkin" : "/" + lang + "/checkin";
    const mail = await supabase.functions.invoke("send-transactional-email",{body:{
      templateName:"checkin-link",recipientEmail:booking.email,idempotencyKey:`checkin-link-${booking.id}-${period}`,
      templateData:{lang,url:`${baseUrl}${path}#${proof}`},
    }});
    if (mail.error) return json({error:"unavailable"},503);
    return json(neutral);
  }
  const proof = typeof body.proof === "string" ? body.proof : "";
  const parsed = parseProof(proof);
  const privateLink = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(proof);
  if ((!parsed && !privateLink) || !["view","confirm"].includes(body.action)) return json({error:"invalid_link"},403);
  const bookingResult = await supabase.from("bookings").select(fields)
    .eq(parsed ? "id" : "public_token", parsed?.id ?? proof).maybeSingle();
  if (bookingResult.error) return json({error:"unavailable"},503);
  const b = bookingResult.data;
  if (!b?.public_token || (parsed && !await verifyProof(proof,b.public_token))) return json({error:"invalid_link"},403);
  const lang = ["en","de"].includes(body.lang) ? body.lang : "sv";
  if (body.action === "confirm" && body.acceptTerms !== true) return json({error:"terms_required"},400);
  const current = body.action === "confirm"
    ? await supabase.rpc("complete_verified_checkin",{p_booking:b.id,p_binding:b.public_token,p_lang:lang})
    : await supabase.rpc("current_guest_tents",{p_booking:b.id});
  if (current.error) return json({error:"unavailable"},503);
  if (!current.data?.length) return json({error:"invalid_link"},403);
  const tents = [...new Set(current.data.map((v: {tent_id:string})=>v.tent_id))];
  if (body.action === "view") return json({tents});
  const bookingNumber = b.booking_number;
  async function claimOnce(kind: string) {
    const { error } = await supabase.from("guest_checkin_deliveries").insert({booking_id:b.id,kind,arrival:b.checkin_date,period:0});
    if (error && error.code !== "23505") throw Error("delivery_claim_failed");
    return !error;
  }
  // The StayBoost check-in endpoint is itself idempotent. Retry after a transport failure.
  await reportStayBoostCheckIn(b.raw, {token:Deno.env.get("STAYBOOST_FEED_TOKEN"),feedUrl:Deno.env.get("STAYBOOST_FEED_URL")});
  // Fire-and-forget admin notification email
  const tentLabels: Record<string, string> = {
    sjobris: 'Tält 1 – Sjöbrisretreatet',
    naturkarnan: 'Tält 2 – Naturkärnan',
    lugnetsyta: 'Tält 3 – Lugnets Yta',
  }
  try {
    const { data: bFull } = await supabase
      .from('bookings')
      .select('tent_id, checkin_date, checkout_date, email')
      .eq('booking_number', bookingNumber)
      .maybeSingle()
    const tentLabel = bFull?.tent_id ? (tentLabels[bFull.tent_id] ?? bFull.tent_id) : '(okänt tält)'
    const stockholmTime = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Stockholm' })
    const bodyText = [
      `Bokning: ${bookingNumber}`,
      `Gäst: ${b.guest_name ?? '-'}`,
      `Tält: ${tentLabel}`,
      `Telefon: ${b.phone ?? '-'}`,
      `E-post: ${bFull?.email ?? '-'}`,
      `Vistelse: ${bFull?.checkin_date ?? '?'} → ${bFull?.checkout_date ?? '?'}`,
      `Språk: ${b.language ?? '-'}`,
      `Tid: ${stockholmTime}`,
    ].join('\n')
    if (await claimOnce("arrival_owner")) await supabase.functions.invoke('send-transactional-email', {
      body: {
        templateName: 'simple-owner-notice',
        recipientEmail: 'info@auroramedia.se',
        idempotencyKey: `checkin-notify-${b.id}-${b.checkin_date}`,
        templateData: {
          subject: `Incheckning: ${bookingNumber} (${tentLabel})`,
          body: bodyText,
        },
      },
    }).catch((err) => console.error('checkin admin email failed', err))
  } catch (err) {
    console.error('checkin admin email prep failed', err)
  }

  const toPhone = normalizePhone(b.phone);
  if (!toPhone || !await claimOnce("welcome_sms")) return json({ok:true,tents});
  const smsLang = pickLang(b.language);
  const firstName = b.guest_first_name || (b.guest_name ? b.guest_name.split(',').pop()!.trim().split(' ')[0] : null)
  const targetUrl = `${baseUrl}/under-vistelsen?t=${b.public_token}`

  try {
    const link = await getOrCreateShortLink(supabase, baseUrl, targetUrl, b.id, 'uv')
    const msg = buildBody(firstName, link, smsLang)
    await sendSms(toPhone, msg)
    return new Response(JSON.stringify({ ok:true,tents }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error("Check-in welcome SMS could not be confirmed");
    return json({ok:true,tents});
  }
})
