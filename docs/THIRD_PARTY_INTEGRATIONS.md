# Third-party integrations

Status as of 14 December 2026. "Pending" means the code is in place but switched off; nothing is connected, and the site says so where a visitor would notice.

| Integration | Status | What it does | Switch | Cost |
| --- | --- | --- | --- | --- |
| WhatsApp click-to-chat | **Live** | Floating button, villa and contact buttons, every form's fallback. Pre-filled messages carry villa, dates and guests. | always on | free |
| Google Analytics 4 | Pending: needs Measurement ID | Page views + events below. Fires only on www.theartiosstays.com. No names, phones or emails sent. | `site.json → integrations.ga4Id` | free |
| Meta Pixel | Pending: needs Pixel ID | `Contact` and `Lead` events for ad optimisation. Production domain only. | `integrations.metaPixelId` | free |
| Google Tag Manager | Optional | Only if the agency prefers GTM over the direct tags. | `integrations.gtmId` | free |
| Form backend (Cloudflare Worker) | Pending: not deployed | Stores every enquiry in a Google Sheet with a reference number, emails the team. | `integrations.enquiryApi` | free tier (100k requests/day) |
| Cloudflare Turnstile | Pending | Invisible bot check on forms. | `integrations.turnstileSiteKey` + Worker secret | free |
| Email notifications (Resend) | Optional | New-lead email to stayartios@gmail.com. | Worker secret `RESEND_API_KEY` | free tier 3k/month |
| Villa finder | **Live** | Guided questions → matching villas → WhatsApp hand-off. Runs in the browser on the villa data; no AI, labelled "live chat coming soon". | always on | free |
| AI villa assistant (Claude) | Pending: needs API key | Free-text questions answered only from villa data; never quotes prices or confirms bookings; WhatsApp hand-off. | `integrations.chatApi` + Worker secret | ~$1–45 per 2,000 messages depending on model |
| Live human chat (Crisp / Tawk.to) | Not chosen | Optional if the team wants a web inbox; WhatsApp already covers this. | — | Tawk free; Crisp from $45/mo |
| Google Maps | **Live, click-to-load** | Villa map loads only when the visitor taps it (privacy + speed). | — | free |
| OTA links (Airbnb, Booking.com, MMT) | Pending: needs per-villa URLs | Shown on a villa page only when that villa's own listing URL is in `villas.json → otaLinks`. The old site linked every villa to the same listing. | data | — |

## Analytics events

| Event (GA4) | Meta | When |
| --- | --- | --- |
| `whatsapp_click` | `Contact` | any WhatsApp link (context: fab, villa, card, chat, …) |
| `phone_click`, `email_click` | `Contact` | tel: / mailto: links |
| `generate_lead` | `Lead` | a form is sent (booking, contact, owner) |
| `enquiry_start` | — | first interaction with a form |
| `search` | — | search or filter used |
| `view_villa` | — | villa page viewed |
| `gallery_open` | — | photo lightbox opened |
| `outbound_listing_click` | — | Airbnb / Booking.com / MMT / Instagram |
| `chat_open`, `chat_handoff` | — | villa finder opened / handed to WhatsApp |

Mark `generate_lead` and `whatsapp_click` as key events in GA4.
