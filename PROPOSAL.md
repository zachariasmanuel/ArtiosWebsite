# Artios Stays Revamp: Implementation Proposal (Stage 1)

Status: **awaiting approval**. Nothing has been deployed, no DNS has changed, and no paid service has been activated.

## 1. Bottom line

Keep the site **static and fast**, but stop hand-editing HTML. Generate every page from one villa data file using **Eleventy (11ty)**, a static site generator that outputs plain HTML at the **same URLs**. Add a **small serverless layer** for the things a static host can't do: storing enquiries, emailing the team, spam protection, and a grounded AI assistant.

No React or Next.js. For a 10-villa, enquiry-led business that would add hosting cost, slower pages and a maintenance burden, with no SEO or conversion upside.

## 2. Current vs recommended architecture

| | Today | Recommended |
|---|---|---|
| Pages | 15 hand-written HTML files plus a 59 MB staging copy | Eleventy templates and partials. Output is still plain HTML |
| Villa data | Duplicated in about 4 places per villa | `src/_data/villas.json`, the single source for cards, detail pages, search, schema, sitemap and the chat assistant's knowledge |
| CSS / JS | 1 CSS and 1 JS file | Design tokens and component CSS, small ES modules, GSAP loaded only where used. Minified at build |
| Images | 1600px JPEG, 45 MB | Build-time AVIF/WebP plus `srcset` (`@11ty/eleventy-img`). Originals untouched |
| Forms | WhatsApp hand-off and `mailto:` | `POST /api/enquiry` (validate, Turnstile, rate-limit, store, email the team, confirm to the guest), then WhatsApp continues the conversation |
| Chat | None | Branded chat widget, then `POST /api/chat` (AI grounded only on `villas.json` and policies), with human handoff to WhatsApp |
| Staging | Manual folder copy | Automatic preview URL for every branch and PR |
| Deploy | Push to `main` goes live | Build in CI, preview, then promote. One-click rollback |

### Hosting: the one decision I need from you

| Option | What it means | Cost | Trade-off |
|---|---|---|---|
| **A. Cloudflare Pages + Functions (recommended)** | Static site plus `/api/*` functions on one platform. Free Turnstile, free preview URLs | ₹0 at this scale (static requests are unlimited; 100k function requests/day free) | Needs a DNS change for `www.theartiosstays.com` at cutover (CNAME to Cloudflare). Done only with your go-ahead, after the new site is tested on a preview URL |
| B. Stay on GitHub Pages + a separate Cloudflare Worker for `/api` | Site stays where it is; the API runs on `api.theartiosstays.com` | ₹0 | Two deploy targets, CORS to manage, no PR previews, 10-minute cache cap |
| C. Stay on GitHub Pages, no backend | Forms go to a third-party form service; chat is a hosted widget | ₹0 to about ₹2.5k/month | Least control; leads sit in a vendor's inbox; the AI can't be grounded on our villa data |

Under every option, the current site stays live and untouched until you approve the switch.

## 3. Page structure and URLs

Existing URLs keep working. `.html` paths are preserved as the canonical URLs, so no redirects are needed.

```
/                                   Home (discovery and conversion)
/villas.html                        All villas: search, filters, sort
/villas/<slug>.html                 10 villa pages (same URLs as today)
/destinations/goa/                  NEW: 7 villas, area guide (Vagator, Assagao, Siolim, Mandrem, Candolim)
/destinations/sri-lanka/            NEW: 3 villas (Weligama, Mirissa, Nuwara Eliya)
/collections/private-pool-villas/   NEW: only collections with 3+ real villas (see below)
/collections/family-and-group-villas/
/collections/pet-friendly-villas/
/about.html  /contact.html  /partner-with-us.html   (kept, redesigned)
/faqs/  /privacy-policy/  /terms-and-conditions/  /cancellation-policy/   NEW
/journal/                           NEW: framework only, no thin AI posts
/404.html                           NEW
```

Collections that the current inventory actually supports: **Private Pool** (Rouz, Casa de Rouz, Villa Casa, Bloom), **Groups of 8+** (Rouz, Casa de Rouz, Bloom, Lake Mountain), **Pet-friendly** (6 villas). "Beachside", "Romantic" and "Long stays" stay hidden until there are enough villas to fill them.

## 4. Design direction

- **Palette:** keep the brand's ivory, charcoal and gold DNA and refine it toward your brief: Ivory `#F8F6F0`, Cream `#F1EEE7`, Forest `#294D45` (new primary for CTAs and nav on scroll), Sage `#A5B6A4`, Charcoal `#252724`, Champagne `#C7A779` (accents only, so WhatsApp green stays distinct). All text pairs checked to WCAG AA.
- **Type:** Cormorant Garamond for headings (already the brand face, cut to 3 weights) and Manrope for UI and body (replacing Inter for a warmer, more premium feel). Both self-hosted, subset and `font-display: swap`.
- **Layout:** editorial, full-bleed villa photography, generous whitespace, 4:5 portrait cards on mobile and 3:2 on desktop, minimal borders, soft shadows. No glassmorphism and no stock photos. The Unsplash banner gets replaced with a real Artios photo.
- **Mobile:** designed separately, not shrunk: bottom-sheet search, filter drawer, sticky "Check availability" bar on villa pages, thumb-reach WhatsApp button.

## 5. Animation system

One motion language, with two tiers:

| Tier | Tech | Used for |
|---|---|---|
| Base (every page, about 2 KB) | CSS transitions plus IntersectionObserver (extends the current code) | Fade-up, stagger, card hover zoom and lift, nav transition, button states |
| Cinematic (home, destination and villa heroes) | GSAP and ScrollTrigger (free since 2025), lazy-loaded | Hero image reveal and slow zoom, split-line headline entrance, clip-path image reveals, subtle parallax, slide transitions |
| Page transitions | Native View Transitions API (Chrome, Edge, Safari 18+) | Smooth cross-fade between pages. Graceful no-op elsewhere |

Rules: animate only transform and opacity; one easing curve and three durations (200/450/900 ms); everything off under `prefers-reduced-motion`; cinematic tier skipped on low-memory devices and slow connections. **No Lenis**, because native scroll is better for INP and accessibility. The existing boomerang hero video is kept.

## 6. Conversion system

**Enquiry flow:** villa, dates, guests, then contact details. The API validates, checks Turnstile, rate-limits and stores the lead. The team gets an email (and optionally a WhatsApp alert), the guest sees a confirmation with an enquiry reference, and one tap continues on WhatsApp with a prefilled message carrying villa, dates and guest count. Copy always says "Request availability". Nothing is presented as a confirmed booking.

**Lead storage:** a Google Sheet via a service account (₹0, the team already works in Google) or Supabase (free tier) if you want a proper CRM later. I recommend the Google Sheet now, with Supabase as phase 2.

**WhatsApp:** a floating button on every page with context-aware messages (villa page means villa name plus selected dates). Click-to-chat only for now. Cloud API automation (auto-replies, templates) is documented as phase 2, because it needs a Meta Business account, a verified number and approved templates.

**Chat and AI assistant: recommendation**

| Option | Monthly cost | Verdict |
|---|---|---|
| **Custom widget + Claude via `/api/chat` (recommended)** | About $1 (Haiku 5.5) to about $45 (Opus 5.5) at roughly 2,000 messages/month; hard monthly cap set in code | Answers only from `villas.json` and policies. Never quotes prices or availability. Collects lead details with consent. "Talk to a person" hands the full conversation to WhatsApp, which your team already uses, so no second inbox |
| Tawk.to | Live chat free; AI Assist from $29 | Good free human chat, but generic AI and another inbox to staff |
| Crisp | Free tier has no AI; AI from $95 | Polished, but expensive for this scale |
| Intercom / Tidio | $$ | Oversized for 10 villas |

## 7. SEO and analytics

- Canonicals, unique titles, meta descriptions and OG/Twitter images per page (villa hero photo), sitemap.xml, robots, favicon set, 404, breadcrumbs.
- JSON-LD: Organization, WebSite, BreadcrumbList, `VacationRental` per villa (no ratings unless verified), and FAQPage only where eligible.
- Keyword map (to be validated in Search Console): "villas in Vagator", "private pool villa Vagator" go to the Rouz, Casa de Rouz and Villa Casa pages; "luxury villas in Goa", "private pool villas Goa" go to `/destinations/goa/` and the pool collection; "villa in Weligama / Mirissa" go to the Sri Lanka villa pages; "pet friendly villa Goa" goes to the pet collection; "villa management Goa" goes to the Partner page.
- GA4 via GTM with Consent Mode v2, and a clean event layer: `search`, `view_villa`, `gallery_open`, `whatsapp_click`, `phone_click`, `enquiry_start`, `enquiry_submit`, `chat_open`, `chat_handoff`, `owner_lead_submit`. No personal data goes to analytics. This is the foundation for measuring CAC and running Meta/Google Ads profitably.

## 8. Integrations register

| Service | Purpose | Cost | Needs from you | Status at handover |
|---|---|---|---|---|
| Cloudflare Pages / Functions / Turnstile | Hosting, API, spam protection | Free | Cloudflare account | Built; connected only on approval |
| Google Sheets API | Lead storage | Free | Google account and a sheet | Adapter built, pending credentials |
| Resend or Gmail SMTP | Team notification and guest confirmation email | Free tier | Sender domain verification | Adapter built, pending |
| Anthropic API | AI assistant | Usage-based, capped | API key and spend cap | Adapter built, pending |
| GA4 + GTM, Search Console, Bing | Measurement | Free | Property access | Tags ready, pending IDs |
| Google Maps | Area map on villa pages | Free (embed) | Approved pin per villa | Area-level pins |
| WhatsApp Cloud API, Razorpay/Stripe, PMS/Channel manager | Automation, payments, live availability | Varies | Business decisions | **Interfaces documented only**, not built |

## 9. Complexity and timeline

| Stage | Scope | Effort |
|---|---|---|
| 2 | Design system, Eleventy scaffold, data migration of all 10 villas | M |
| 3 | Homepage | M |
| 4 | Listing with working search and filters, villa pages with lightbox and enquiry panel, destination and collection pages | L |
| 5 | Enquiry API, owner and contact forms, WhatsApp FAB, chat widget and AI adapter | L |
| 6 | SEO, schema, sitemap, analytics layer, image pipeline | M |
| 7 | QA: Playwright at 8 widths, Lighthouse, axe, link and schema checks | M |
| 8 | Deployment and rollback docs, cutover checklist | S |

Each stage ends with a preview link for your review.

## 10. Blockers and inputs needed

1. **GitHub write access:** pushes from this session are refused because the Claude GitHub App is not installed on `zachariasmanuel/ArtiosWebsite`. The repo owner can install it at https://claude.ai/connect-github. Until then I build in a working copy and share previews and files.
2. Hosting choice (section 2).
3. Confirmations listed in AUDIT.md §4 (stats, review sources, OTA links, prices).
4. Later, for go-live only: Cloudflare, Google and analytics accounts.

## 11. Risks and mitigations

- **SEO dip at cutover:** same URLs, same content, canonicals added, sitemap resubmitted. Monitor Search Console for 4 weeks.
- **AI giving a wrong answer:** retrieval only from approved data, hard refusals on price and availability, human handoff, transcript logging, spend cap.
- **Spam on the open API:** Turnstile, honeypot, per-IP rate limits, server-side validation.
- **Data privacy (DPDP Act 2023):** consent checkbox on forms and chat, privacy policy, minimal fields, no personal data in analytics.
