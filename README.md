# Artios Stays website

Source for [www.theartiosstays.com](https://www.theartiosstays.com): boutique villas in Goa and Sri Lanka.

The site is static HTML built with [Eleventy](https://www.11ty.dev/) from one villa data file, served by GitHub Pages.
Forms and the villa assistant talk to a small Cloudflare Worker (`worker/`), which is optional: without it, every form falls back to a pre-filled WhatsApp message.

> **Status:** the revamp lives on branch `claude/project-thread-pltash`. The live site is still the old hand-written HTML in the repo root until cutover (see `docs/DEPLOYMENT.md`).

## Quick start

```bash
npm install
npm run dev          # http://localhost:8080 with live reload
npm run build        # full production build into _site/ (first run optimises every photo: ~10-15 min, cached after)
```

Fast preview without the image pipeline (what we used for the Mac preview at `/preview/`):

```bash
ARTIOS_PREVIEW=1 npx eleventy --output=preview   # serves photos from /images, adds noindex
```

## Where things live

| What | File |
| --- | --- |
| All villa details (rooms, amenities, rules, photos, policies) | `src/_data/villas.json` |
| Phone, WhatsApp, email, nav, integration switches | `src/_data/site.json` |
| Destinations (Goa, Sri Lanka) | `src/_data/destinations.json` |
| Collections (private pool, groups, pets, beach) | `src/_data/villaCollections.js` |
| Guest and owner quotes | `src/_data/testimonials.json` |
| Page templates | `src/*.njk`, `src/villas/villa.njk`, `src/destinations/`, `src/collections/`, `src/legal/` |
| Styles | `src/assets/css/` (tokens, base, components, pages) |
| Scripts | `src/assets/js/main.js` + `modules/` |
| Journal articles | `src/journal/*.md` (see `docs/JOURNAL.md`) |
| Forms + assistant API | `worker/` (see `worker/README.md`) |

### Common edits

- **Add a villa:** add an entry to `villas.json` (copy an existing one), put photos in `images/villas/` named `<slug>.jpg`, `<slug>-2.jpg`, …, and list them in `images`. The listing, filters, destination page, collections, sitemap, footer and schema update automatically.
- **Show prices:** set `price` on a villa to the display text, e.g. `"₹18,000"` (shown as "From ₹18,000 / night"), only once the owner confirms it. Until then cards say "Rates on request".
- **Add OTA links per villa:** fill `otaLinks` (`airbnb`, `booking`, `mmt`) with that villa's own listing URL.
- **Turn on analytics:** put the GA4 and Meta Pixel IDs in `site.json → integrations`. Tracking only fires on the production domain.
- **Turn on the form backend / AI assistant:** deploy the Worker, then set `integrations.enquiryApi` / `integrations.chatApi` to `true`.

## Rules this codebase follows

- No invented prices, availability, reviews or statistics. Quotes are copied verbatim from the old site and shown without star ratings.
- An enquiry is never presented as a confirmed booking.
- No secrets in the repo or the browser. `.env.example` lists names only; real values go in Cloudflare secrets.
- Nothing deploys, changes DNS or turns on a paid service without the owner's explicit approval.

More: `docs/DEPLOYMENT.md`, `docs/THIRD_PARTY_INTEGRATIONS.md`, `docs/SEO_REPORT.md`, `docs/QA_REPORT.md`.
