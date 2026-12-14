/* Analytics & conversion tracking.
   Ported from the tracking patch for the current site so event names stay
   identical across old and new sites (whatsapp_click, generate_lead, ...).
   IDs come from window.ARTIOS.integrations (site.json). While an ID is empty,
   that tool is not loaded at all. Nothing fires outside the production host.

   Events (GA4 name / Meta name):
   whatsapp_click / Contact     any wa.me link (data-track-context says which button)
   phone_click    / Contact     tel: links
   email_click    / Contact     mailto: links
   generate_lead  / Lead        booking enquiry, owner form, contact form submitted
   search                       home or listing search submitted
   view_villa                   villa page view
   gallery_open                 lightbox opened
   enquiry_start                first interaction with an enquiry form
   chat_open / chat_handoff     chat widget (when enabled)
   outbound_listing_click       Airbnb / Booking.com / MakeMyTrip / Instagram
   No personal data (names, phones, emails, messages) is ever sent. */
const cfg = (window.ARTIOS && window.ARTIOS.integrations) || {};
const isProd = /(^|\.)theartiosstays\.com$/.test(location.hostname) && !location.pathname.startsWith("/staging/");
const enabled = isProd && hasConsent();
const sent = new Set();

function hasConsent() {
  try { return localStorage.getItem("artios_consent") !== "denied"; } catch { return true; }
}

export function initAnalytics() {
  if (enabled && cfg.ga4Id) {
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.ga4Id);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", cfg.ga4Id);
  }
  if (enabled && cfg.metaPixelId) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,"script","https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", cfg.metaPixelId);
    window.fbq("track", "PageView");
  }

  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href");
    const base = { link_text: (a.getAttribute("aria-label") || a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80), context: a.dataset.trackContext || "" };
    const villa = a.dataset.villaName || pageVilla();
    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) track("whatsapp_click", { ...base, villa, method: "whatsapp" }, "Contact");
    else if (/^tel:/i.test(href)) track("phone_click", { ...base, villa, method: "phone" }, "Contact");
    else if (/^mailto:/i.test(href)) track("email_click", { ...base, villa, method: "email" }, "Contact");
    else if (/airbnb\.|booking\.com|makemytrip\.|instagram\.com/i.test(href)) track("outbound_listing_click", { ...base, destination: a.hostname });
  }, true);
}

function pageVilla() {
  return document.body.dataset.page === "villa" ? (document.querySelector("h1")?.textContent.trim() || "") : "";
}

/** track(name, params, metaEventName?, {once}) */
export function track(name, params = {}, metaEvent, opts = {}) {
  const key = name + JSON.stringify(params);
  if (opts.once && sent.has(key)) return;
  sent.add(key);
  const data = { page_path: location.pathname, ...params };
  if (enabled && cfg.ga4Id && window.gtag) window.gtag("event", name, data);
  if (enabled && cfg.metaPixelId && window.fbq && metaEvent) window.fbq("track", metaEvent, { content_name: data.villa || data.form || name });
  if (!enabled) console.debug("[analytics:preview]", name, data);
}
