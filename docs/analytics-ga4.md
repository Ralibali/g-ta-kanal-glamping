# Google Analytics 4

Current provider: Google Analytics 4. This replaces the previous Plausible integration.

- Measurement ID: `G-408J0E1ESF`.
- Production hosts: goglampingsweden.se, www.goglampingsweden.se.
- Consent storage key: `glamping_ga4_consent_v1`.
- No GA4 library or events before analytics consent. Refused events are not buffered or replayed.
- SPA pageviews are sent exactly once by `ga4Runtime.ts`. Enhanced measurement is disabled in the GA4 web stream.
- Existing business-event helpers keep their public names for compatibility; the transport converts event names to lower_snake_case (for example `Form Submitted` → `form_submitted`).
- Private routes, query strings, fragments, personal identifiers and unsafe event properties are filtered. Download tracking sends the file extension only.
- Google Signals and advertising personalization are disabled for GA4. Existing Ads conversion code, where present, has its own marketing consent.
- A persistent Cookieinställningar button allows visitors to change or withdraw their choice.
- Old Plausible setup documents are historical; do not reinstall that tracker or re-enable automatic GA4 pageviews on top of this transport.

## Booking steps

The StayBoost frame reports four steps. `BookingWidget` sends them through the same transport, so they too wait for consent.

| Event | When | Parameters |
| --- | --- | --- |
| `booking_search` | The guest sees the tents for a search, once per search. | `result`: `available` or `full` |
| `booking_add_on_selected` | The guest adds an extra. | `addon`: the extra's name |
| `booking_checkout_started` | The guest goes on to Stripe. | `addons`: how many extras; `payment_method` |
| `booking_completed` | Stripe has the payment and the guest is back on the booking page. Once per booking. | `addons`; `payment_method`; `value` and `currency` (`SEK`) |

All four also carry `language` and `interaction_source: stayboost`. To see `result`, `addon` and `addons` in reports, register them as event-scoped custom dimensions in GA4. Mark `booking_completed` as a key event; GA4 then counts its `value` as the booking's worth.

Stripe sends the guest back to `/boka?payment=paid#boka`. The frame keeps the booking in its own storage while the guest pays, so the address names no booking. A guest who pays in another browser, or whose browser blocks that storage, sees a thank-you but is not counted, so there can be more paid bookings than GA4 shows.

To follow the booking page:

- Mobile visitors who see free tents and then pay: a funnel exploration with step 1 `booking_search` where `result` = `available`, step 2 `booking_completed`, and device category = mobile.
- Share of paid bookings with an extra: `booking_completed` with `addons` other than `0`, divided by all `booking_completed`. `booking_add_on_selected` shows which extras guests pick.

Reference: [Google SPA measurement](https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications), [Google cookie reference](https://support.google.com/analytics/answer/11397207).

Validation: production build plus existing event-helper tests and common runtime tests where a browser test environment is available. The common runtime tests cover consent, single SPA pageviews, URL/parameter redaction, withdrawal and callback fallback. Live delivery is verified separately after publication.
