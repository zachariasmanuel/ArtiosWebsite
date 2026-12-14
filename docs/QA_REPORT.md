# QA report

Run 14 December 2026 on the preview build with Playwright (Chromium) and axe-core 4.

## Coverage

- 29 pages: home, villa listing, 10 villa pages, 2 destinations + index, 4 collections + index, about, partner, contact, FAQs, 3 policies, journal, 404.
- 8 widths: 360, 390, 430, 768, 1024, 1280, 1440, 1920 px.

## Results

| Check | Result |
| --- | --- |
| Horizontal overflow (any page, any width) | None (fixed one 1 px overflow on mobile villa pages) |
| JavaScript errors | None |
| Broken internal links / missing files | None (35 unique internal links checked) |
| Accessibility (axe, WCAG 2.2 A/AA) | Clean after fixes, except one known false positive: header links over hero photos are white on a darkened image, which axe can't measure |
| Villa finder flow | Goa → 5–6 guests → private pool returns 4 matching villas and a pre-filled WhatsApp message |
| Booking form | Validates dates, name, phone, email, consent; capacity warning above villa maximum; opens WhatsApp pre-filled; says "not a confirmed booking" |
| Worker API (`wrangler dev`) | Valid enquiry stored with reference; invalid input rejected; unknown origin blocked; assistant refuses cleanly without a key |
| Layout shift (CLS) | 0 on home, listing and villa pages |

## Accessibility fixes made

- Accent text colour darkened to 5.9:1 (was 4.5:1); light accent on dark sections raised to pass AA.
- WhatsApp buttons darkened to pass 4.5:1 with white text.
- Breadcrumb text darkened.
- Photo carousels on cards are keyboard-focusable with a label.
- Scroll reveal no longer hides the founder photo from the browser's visibility check.

## Speed (simulated mobile, slow 4G)

| Page | Before fixes | Notes |
| --- | --- | --- |
| Villa page | LCP 3.7 s, 753 KB | |
| Home | LCP 7.7 s, 1.7 MB + 5.6 MB video | Video now desktop-only; extra card photos load on first touch |
| Listing | LCP 6.7 s, 1.5 MB | Extra card photos now load on first touch; AVIF quality lowered |

After-fix numbers are in the section below once the image rebuild finishes.

## Not tested here

- Real Safari/iOS and Firefox (Chromium only in this environment): do a quick pass on an iPhone during the preview review.
- Lighthouse scores (not installed in this environment); run PageSpeed Insights on the live URL after cutover.
- Live AI assistant answers (needs an API key).
