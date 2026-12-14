# SEO report

Build checked 14 December 2026 (preview and production builds).

## Done

| Area | Before | Now |
| --- | --- | --- |
| Titles and descriptions | Some generic, some duplicated | Unique per page, written from each villa's real details (e.g. "Blue by Artios, 2BR Villa in Candolim–Nerul, Goa") |
| Canonical URLs | None | Every page, absolute `https://www.theartiosstays.com/...` |
| Open Graph / Twitter cards | Home page only | Every page, villa pages use their own lead photo |
| Sitemap | None | `/sitemap.xml`, 28 URLs, generated from the data; `robots.txt` points to it |
| Structured data | None | Organization + WebSite (home), BreadcrumbList + VacationRental (each villa), FAQPage (FAQs) |
| Headings | Multiple H1s on some pages | One H1 per page, ordered H2/H3 |
| Internal linking | Footer villa links opened WhatsApp | Footer links every villa page; destination, collection, similar-villa and breadcrumb links throughout |
| New landing pages | — | Goa, Sri Lanka, 4 collections, FAQs, journal (for "villa in Vagator", "private pool villa Goa", "pet friendly villa Goa", "villa Weligama" style searches) |
| Images | 45 MB of full-size JPEGs | AVIF/WebP/JPEG at 480–1600 px with `srcset`, width/height set (no layout shift), descriptive alt text |
| Favicon | None | SVG + Apple touch icon |
| 404 | GitHub default | Branded 404 with links back to villas |
| Preview safety | Staging copy indexable risk | Preview builds are `noindex` with `Disallow: /` |

## Still needed (needs information from Artios)

1. **Villa coordinates.** Google's vacation-rental rich results require latitude/longitude per property. Add `geo: { lat, lng }` to each villa in `villas.json` and the schema picks it up. (Approximate area coordinates are fine if exact addresses are private.)
2. **Prices.** Rich results and Google Hotels-style listings want a price. Leave "Rates on request" until real "from" rates are confirmed.
3. **Reviews.** Ratings are not marked up because the current quotes can't be traced to a platform. Once they're matched to Airbnb/Google reviews, add `aggregateRating` from that source only.
4. **Google Business Profile** for Artios Stays (Goa) linking to the site, and Search Console verification + sitemap submission at cutover.
5. **Journal content.** The framework is live; two or three honest local guides (e.g. "Where to eat near Vagator") would give the destination pages supporting links.
