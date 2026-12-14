# Artios Stays: Codebase Audit

Audited: 14 Dec 2026 · Repo `zachariasmanuel/ArtiosWebsite` @ `533aa21` (main) · Live: www.theartiosstays.com

## 1. What exists today

| Area | Finding |
|---|---|
| Stack | Plain HTML + one CSS file (2,304 lines) + one JS file (487 lines). No build step, no dependencies. |
| Hosting | GitHub Pages, deploy-from-branch on `main`. `CNAME` = `www.theartiosstays.com`, `.nojekyll` present. A push to `main` goes live immediately. |
| Pages | 5 main pages (`index`, `villas`, `about`, `contact`, `partner-with-us`) and 10 villa pages under `/villas/*.html`. |
| Villas | **Goa (7):** Rouz Villa (Vagator, 4BR/10), Casa de Rouz (Vagator, 3BR/8), Villa Casa (Vagator, 2BR/6), Bloom Villa (Assagao, 3BR/8–9), Blue (Candolim–Nerul, 2BR/6), Las Terrazos (Siolim, 2BR/5), Mandre House (Mandrem, 2BR/5). **Sri Lanka (3):** Villa Lake Mountain (Weligama, 5BR/10), Oruwa (Mirissa, 2BR/4–5), Lakeview Residencies (Nuwara Eliya, 2BR/up to 5). |
| Content | Rich, real villa copy: descriptions, 12+ "About" bullets, 20–26 amenities, house rules, cancellation policy, "things to know". All prices are "On Request". |
| Media | 120 villa photos (45 MB, 1600px JPEG, 41 of them over 400 KB), hero poster, founder photo, partner hero (850 KB), two 5.8 MB hero videos (forward and reverse boomerang loop). |
| `/staging/` | A byte-for-byte copy of the site (59 MB) differing only by `noindex`. Workflow: edit staging, then copy to root. |
| Conversion | Every CTA is a `wa.me/917709589459` link. Owner form builds a WhatsApp message client-side. Contact form opens a `mailto:` to stayartios@gmail.com. Nothing is recorded anywhere. |
| SEO | Unique `<title>` and description per page, one `<h1>` per page, `robots.txt` blocks `/staging/`. |
| JS features | Nav scroll state, IntersectionObserver fade-ins, stat counters, testimonial carousel, villa gallery with pointer-event swipe, hero video gated on reduced-motion and connection speed. Code quality is good and well commented. |

## 2. Must preserve

- All 15 URLs, especially `/villas/<slug>.html` (indexed and shared on WhatsApp/Instagram).
- All villa photos, copy, amenities, house rules and policies.
- Brand: logo (black/white PNG), Cormorant Garamond headings, founder story and quote, tone ("lived in, not checked in").
- WhatsApp number +91 77095 89459, email stayartios@gmail.com, Instagram @artiosstays.
- The hero boomerang video and its data-saving logic. Reduced-motion handling.
- Real guest testimonials (8) and owner quotes (2), pending source confirmation (see §4).

## 3. Broken or misleading (fix first)

1. **Every villa page links to the same Airbnb listing and the same MakeMyTrip listing** (both Rouz Villa). A guest on Oruwa (Sri Lanka) is sent to a Goa listing. Booking.com links to the Booking.com homepage. This is a trust and conversion leak.
2. **Footer "Our Villas" links open WhatsApp**, not the villa pages. That wastes internal link equity and confuses users.
3. **Home CTA banner uses an Unsplash stock photo** (hot-linked from images.unsplash.com). It conflicts with the "real photos" brand promise and depends on a third party.
4. **Contact form is `mailto:`**, which silently fails for anyone without a mail client set up (most mobile web users). Leads are lost and never measured.
5. **Owner form only opens WhatsApp.** If the owner closes the tab, the lead is gone. Nothing is stored.
6. **Lakeview Residencies** has no house rules or cancellation policy, and is in Nuwara Eliya (hill country). That contradicts the "two coastlines" positioning used site-wide.
7. Testimonial carousel binds the left/right arrow keys **globally**, which hijacks keyboard scrolling on the whole home page.
8. Hamburger has no `aria-expanded`, no focus trap and no Escape close.

## 4. Needs your confirmation (we will not invent)

- Stats: "10+ villas" (repo has exactly 10), "4 years running", "2 coastlines".
- Source of the 8 guest reviews (Airbnb? Google?) and whether the 5-star display is verified.
- Owner testimonials "Rohit" and "Cruz": genuine and approved for publication?
- Correct per-villa Airbnb, Booking.com and MMT URLs (or remove the badges).
- Prices or "from" rates: currently none. Keep "On Request" unless approved.
- Exact villa locations for maps (area-level pin is fine).
- Is the cancellation policy the same for all villas? (It is identical on 9 of 10 today.)

## 5. Duplication and maintainability

- Nav, footer, WhatsApp SVG (about 1.3 KB, inlined 6+ times per page) and "Also find us on" block are copy-pasted into all 15 pages and again into `/staging/`. Changing one phone number means 30 edits.
- Villa data lives only as HTML. Listing cards, home cards, footer and detail pages all repeat it by hand. Adding a villa takes 4+ manual edits.
- `/staging/` doubles the repo size and must be kept in sync by hand.

## 6. Design and UX gaps

- No search (destination, dates, guests). Villas page "filters" are two anchor links (Goa / Sri Lanka).
- No destination pages, collections, FAQ, journal, legal pages (privacy, terms, cancellation) or 404.
- Villa page: no lightbox, no thumbnails, no breadcrumbs, no similar villas, no enquiry form (WhatsApp only), and dates and guests are not captured.
- No floating WhatsApp button, no chat.
- Gallery images load at full 1600px on mobile.

## 7. Mobile

Breakpoints exist (1024 / 900 / 768 / 480) and the layout generally holds. Gaps: no mobile search or filter drawer, sticky enquiry CTA missing on villa pages, tap targets on gallery dots are small, body scroll lock on the menu has no focus management.

## 8. SEO

| Check | Status |
|---|---|
| Canonical tags | ✗ none |
| `sitemap.xml` | ✗ none |
| Structured data (Organization, VacationRental, BreadcrumbList) | ✗ none |
| `og:image` | Home only; 14 pages have none, so WhatsApp and Instagram shares show no preview |
| Twitter cards, favicon, apple-touch-icon | ✗ none |
| `.html` URLs and relative links | OK, but no clean URLs |
| Destination and keyword landing pages ("villas in Vagator", "private pool villa Goa") | ✗ none |
| Image alt text | Generic ("photo 3") on 120 gallery images |
| 404 page | ✗ GitHub default |
| Analytics / Search Console | ✗ none, so zero measurement of CAC or conversion |

## 9. Performance

- About 45 MB of JPEG with no WebP/AVIF and no `srcset`. A villa page with 16 photos can pull 5–8 MB on mobile once the gallery is swiped.
- Google Fonts request loads 9 Cormorant variants and 4 Inter weights, and the font CSS is render-blocking.
- Hero: poster is fine (161 KB). Videos are well gated.
- No caching control (GitHub Pages fixes `max-age=600`).

## 10. Reusable component opportunities

Header/nav, footer, WhatsApp FAB, villa card, gallery and lightbox, enquiry panel, search bar, filter panel, destination card, testimonial slider, section header, CTA band, FAQ accordion, breadcrumb, JSON-LD generators. All of these should be fed from one `villas.json` data file.

## 11. Access note

This session can read the repo but **cannot push**: the Claude GitHub App is not installed on `zachariasmanuel/ArtiosWebsite`. Work will be delivered as a branch once access is granted, or as files in the meantime. Nothing is ever pushed to `main` without approval.
