# StayBoost on the Glamping website

StayBoost is the website's only booking system. Sirvoy's booking, availability and
"manage booking" widgets and the Sirvoy CSV import have been removed.

## Booking form

- The home page and the Swedish, English and German booking pages embed
  `https://stayboost.se/boka/anlaggning-c96440?lang=sv|en|de&embed=goglamping&returnTo=goglamping&returnOnCancel=1`.
- On the home pages the frame gets its address when the guest first scrolls, taps or
  types, or when the calendar is close to the screen. Booking pages and direct links
  load it at once.
- `VITE_STAYBOOST_PROPERTY_SLUG` is an optional build setting for another property.
  An invalid value shows the contact fallback instead of a form.
- The parent accepts messages only from the mounted frame at exactly
  `https://stayboost.se`:
  - `stayboost:ready` / `stayboost:error`: readiness handshake. A frame load alone
    is not readiness; after 20 seconds without it the visitor sees help and a retry.
  - `stayboost:resize` (`height`): the frame grows and shrinks with its content
    (480–12 000 px), so there is no nested scroll area on phones.
  - `stayboost:scroll` (`top`): the page scrolls to that place in the form, below
    the fixed navigation.
  - `stayboost:checkout` (`url`): navigation only to HTTPS `checkout.stripe.com`.
  - `stayboost:event` (`name` and plain values): a booking step for the page's
    own analytics: `tents_shown` (`available`, free tents), `extra_added`
    (`extra`, the extra's name), `checkout_started` (`extras`, how many) or
    `booking_paid` (`extras` and `total`). The page drops anything else, so no
    guest data reaches analytics.
- `returnTo=goglamping` asks StayBoost to send a paying guest back here, to
  `/boka?payment=paid#boka` (`/en/boka` and `/de/boka` in those languages). The
  page then opens the frame with `payment=paid`. The frame shows the booking it
  saved before Stripe, with the link to the guest page, and sends `booking_paid`
  once StayBoost has the payment. The address carries no booking data.
- `returnOnCancel=1` tells StayBoost the page also passes `payment=cancelled`
  to the frame. The frame checks the guest's saved reservation. Guests who
  leave checkout can resume the same Stripe session while the hold lasts.
  A return link alone cannot release a tent or confirm payment. StayBoost
  keeps its guest page as a fallback for older builds and blocked storage.
  This requires the updated StayBoost frame and `booking-engine` function.
- The page tells the frame which part of it is visible (`stayboost:viewport`), so
  StayBoost opens its dialogs where the guest is looking.
- StayBoost answers the handshake from both `goglampingsweden.se` and
  `www.goglampingsweden.se`.

## Operations data (cleaning, breakfast, arrival messages)

`sync-stayboost-bookings` reads StayBoost's `operations-feed` and keeps
`bookings` and `tent_stays` current. It runs every ten minutes (migration
`20261129020000_stayboost_booking_sync_cron.sql`) and from **Admin → Bokningar →
Synka nu**. Status and warnings are stored in `app_settings.stayboost_sync_status`.

Edge secrets on this project:

| Secret                 | Value                                                                 |
| ---------------------- | --------------------------------------------------------------------- |
| `STAYBOOST_FEED_TOKEN` | The same value as StayBoost's `OPERATIONS_FEED_TOKEN` (≥ 32 characters). |
| `STAYBOOST_FEED_URL`   | Optional. Defaults to the StayBoost project's `operations-feed` URL.  |

Rules:

- Booking numbers: Sirvoy-origin stays keep their Sirvoy number, so bookings that
  the former import already created are updated, not duplicated. New StayBoost
  bookings get `SB-` plus ten characters.
- A stay is planned once it is confirmed and not waiting for payment.
- StayBoost quantities are written like the former booking-system import: breakfast,
  fika and late checkout on the first tent (`*_csv_*` columns). Breakfast keeps
  StayBoost's exact delivery days (`raw.stayboost.breakfast_schedule`).
- Web add-on orders, dietary choices and earlier Sirvoy extras (children, breakfast,
  fika, late checkout) are preserved. An unchanged migrated Sirvoy booking is left
  exactly as imported.
- A cancellation removes the tents from cleaning and breakfast and stops the
  arrival message. A booking that disappears from the feed is reported for review,
  never deleted.
- A unit that cannot be matched to a tent (Sirvoy Room ID or name) is skipped with
  a warning instead of being placed in a guessed tent.

## Before the switch

1. In StayBoost: set `OPERATIONS_FEED_TOKEN` and `OPERATIONS_FEED_PROPERTY_SLUG`,
   deploy `operations-feed`, and finish the checklist in StayBoost's
   `docs/sirvoy-cutover.md` (tents, prices, payment, messages, calendars).
2. Here: add `STAYBOOST_FEED_TOKEN`, apply the migration, press **Synka nu** and
   compare the coming weeks in the cleaning and breakfast views with StayBoost.
3. In StayBoost, turn off the pre-arrival and check-in-day templates; this website
   already sends them. Keep the booking confirmation.
4. Stop new sales in Sirvoy, publish this website and read back the booking pages
   on phone and desktop, including a card payment and the guest link.

## Admin

**Admin → Bokningar** lists the synced bookings. **Hantera** opens a booking in
StayBoost's booking list (`/app/bokningar?booking=<id>`), where the host checks
guests in, edits, takes payment or cancels. **Ny bokning** opens StayBoost's form
for phone and drop-in bookings (`?create=true`). A logged-out host logs in first
and lands on the booking.

## Check-in

When a guest checks in on this website, `send-checkin-welcome` also tells
StayBoost (`operations-checkin`, with `STAYBOOST_FEED_TOKEN`). StayBoost then marks
the stays as checked in, but only confirmed stays that include today and are still
expected, so the host's own choices are never overwritten. The admin dashboard's
**Dagens gäster** shows the time of each guest's check-in.

## Guest access on the Glamping site

Deploy migration `20261130001500_guest_access_details.sql` and the updated `send-checkin-welcome` and `record-purchase` functions to the Glamping backend. Rotate previously published tent and SUP lock codes at the locks and change the guest Wi-Fi password. Enter each tent's replacement details in **Admin → Inställningar → Lås och wifi för tältet**. Give the SUP code directly to the renter once the payment has been verified.

The private guest link sent to the booking's phone displays the assigned tent's details during its stay window in Stockholm time. Before arrival, after checkout, or when no codes have been entered, guests see the host's contact information. Legacy check-in links (`/checka-in`, `/incheckning-glamping`, `/hantera-din-bokning-nedan`, `/bokniung`) redirect to the booking page.
