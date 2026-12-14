import { track } from "./analytics.js";
import { readSearch, saveSearch, linkDates, fmtDate } from "./search-state.js";

const A = window.ARTIOS || {};
const wa = text => `https://wa.me/${A.whatsapp}?text=${encodeURIComponent(text)}`;

export function initCounters(root = document) {
  root.querySelectorAll("[data-counter]").forEach(c => {
    if (c.dataset.ready) return; c.dataset.ready = "1";
    const out = c.querySelector("output"), input = c.querySelector("input[type=hidden]");
    const dec = c.querySelector("[data-dec]"), inc = c.querySelector("[data-inc]");
    const min = +c.dataset.min, max = +c.dataset.max;
    const set = v => {
      v = Math.max(min, Math.min(max, v));
      input.value = v; out.textContent = c.dataset.suffix ? `${v} ${v === 1 ? c.dataset.suffix : c.dataset.suffix + "s"}` : v;
      dec.disabled = v <= min; inc.disabled = v >= max;
      c.dispatchEvent(new CustomEvent("counter:change", { bubbles: true, detail: v }));
    };
    dec.addEventListener("click", () => set(+input.value - 1));
    inc.addEventListener("click", () => set(+input.value + 1));
    c.setValue = set;
    set(+input.value);
  });
}

const rules = {
  name: v => v.trim().length >= 2 || "Please enter your name.",
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Please enter a valid email address.",
  phone: v => v.replace(/[^\d]/g, "").length >= 8 || "Please enter a phone number we can reach you on.",
  checkIn: v => !!v || "Choose a check-in date.",
  checkOut: v => !!v || "Choose a check-out date.",
  location: v => v.trim().length >= 2 || "Where is the property?",
  message: v => v.trim().length >= 5 || "Please add a short message.",
};

function setError(form, input, msg) {
  const err = form.querySelector(`#${input.id}-err`);
  input.setAttribute("aria-invalid", msg ? "true" : "false");
  if (err) { err.textContent = msg || ""; if (msg) input.setAttribute("aria-describedby", err.id); }
}

function validate(form) {
  let first = null;
  for (const [name, rule] of Object.entries(rules)) {
    const input = form.elements[name];
    if (!input || input.type === "hidden") continue;
    if (!input.required && !input.value) { setError(form, input, ""); continue; }
    const r = rule(input.value);
    setError(form, input, r === true ? "" : r);
    if (r !== true && !first) first = input;
  }
  const consent = form.elements.consent;
  const cErr = form.querySelector("[data-consent-err]");
  if (consent && !consent.checked) { if (cErr) cErr.textContent = "Please tick the box so we can reply to you."; first = first || consent; }
  else if (cErr) cErr.textContent = "";
  if (first) first.focus();
  return !first;
}

function bookingMessage(d, villa) {
  const guests = `${d.adults} adult${d.adults == 1 ? "" : "s"}${+d.children ? ` and ${d.children} child${d.children == 1 ? "" : "ren"}` : ""}`;
  return [
    `Hello Artios Stays, I am interested in booking ${villa || "a villa"}.`,
    `My planned dates are ${fmtDate(d.checkIn)} to ${fmtDate(d.checkOut)} for ${guests}.`,
    `Please share availability and pricing.`,
    d.notes && `Special requests: ${d.notes}`,
    `Name: ${d.name}`,
    d.ref && `Enquiry ref: ${d.ref}`,
  ].filter(Boolean).join("\n");
}

async function postEnquiry(payload) {
  // Server-side endpoint (Cloudflare Worker). Validates, rate-limits, checks
  // Turnstile, stores the lead and notifies the team. See worker/README.md.
  const res = await fetch(`${A.apiBase}/enquiry`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) throw new Error(json.error || "We couldn't send your enquiry.");
  return json;
}

export function initForms() {
  initCounters();
  initLeadForms();
  const s = readSearch();

  document.querySelectorAll("[data-enquiry-form]").forEach(form => {
    const inEl = form.querySelector("[data-checkin]"), outEl = form.querySelector("[data-checkout]");
    linkDates(inEl, outEl);
    // Carry over the guest's search (dates, party size) from the home/listing search.
    if (s.checkIn && inEl) { inEl.value = s.checkIn; inEl.dispatchEvent(new Event("change")); }
    if (s.checkOut && outEl) outEl.value = s.checkOut;
    if (s.guests) form.querySelector("[data-counter]")?.setValue?.(+s.guests);

    const villa = form.dataset.villa || "";
    const max = +form.dataset.maxGuests || 0;
    const warn = form.querySelector("[data-capacity-warning]");
    form.addEventListener("counter:change", () => {
      if (!max || !warn) return;
      const total = +form.elements.adults.value + +form.elements.children.value;
      warn.textContent = total > max ? `This villa sleeps up to ${max}. We'll suggest options for larger groups.` : "";
    });

    let started = false;
    form.addEventListener("focusin", () => { if (!started) { started = true; track("enquiry_start", { villa, form: form.dataset.formType }); } });
    [inEl, outEl].forEach(el => el?.addEventListener("change", () => saveSearch({ ...readSearch(), checkIn: inEl.value, checkOut: outEl.value })));

    form.addEventListener("submit", async e => {
      e.preventDefault();
      const status = form.querySelector("[data-status]");
      status.className = "form-status"; status.textContent = "";
      if (!validate(form)) return;
      const d = Object.fromEntries(new FormData(form));
      if (d.company) return; // honeypot filled: silently drop bots
      const btn = form.querySelector("[type=submit]");
      btn.disabled = true;
      const payload = { type: "booking", villa, villaSlug: form.dataset.villaSlug || "", ...d, page: location.pathname };
      delete payload.company;

      try {
        let ref = "";
        if (A.integrations && A.integrations.enquiryApi) {
          const r = await postEnquiry(payload);
          ref = r.ref || "";
        }
        track("generate_lead", { form: "booking", villa, method: ref ? "api" : "whatsapp" }, "Lead");
        const link = wa(bookingMessage({ ...d, ref }, villa));
        status.className = "form-status form-status--ok";
        status.innerHTML = ref
          ? `<strong>Thank you, ${escapeHtml(d.name.split(" ")[0])}.</strong> Your request (ref ${ref}) has reached our team. We'll confirm availability and a quote shortly. This is not yet a confirmed booking. <a href="${link}" target="_blank" rel="noopener">Continue on WhatsApp</a> for a faster reply.`
          : `<strong>Almost done.</strong> We've opened WhatsApp with your request filled in. Just press send, and our team will confirm availability and a quote. This is not yet a confirmed booking. <a href="${link}" target="_blank" rel="noopener">Open WhatsApp again</a>`;
        if (!ref) window.open(link, "_blank", "noopener");
      } catch (err) {
        status.className = "form-status form-status--err";
        status.innerHTML = `Sorry, something went wrong sending your request. Please <a href="${wa(bookingMessage(d, villa))}" target="_blank" rel="noopener">send it on WhatsApp</a> instead.`;
      } finally {
        btn.disabled = false;
      }
    });
  });
}

const leadMessages = {
  owner: d => [
    "Hello Artios Stays, I'd like to talk about managing my property.",
    `Name: ${d.name}`, `Location: ${d.location}`,
    d.propertyType && `Type: ${d.propertyType}`, d.rooms && `Bedrooms: ${d.rooms}`,
    d.listingStatus && `Currently: ${d.listingStatus}`, d.message && `Notes: ${d.message}`,
  ],
  contact: d => [`Hello Artios Stays, ${d.subject ? `(${d.subject}) ` : ""}${d.message}`, `Name: ${d.name}`],
};

function initLeadForms() {
  document.querySelectorAll("[data-lead-form]").forEach(form => {
    const type = form.dataset.formType;
    let started = false;
    form.addEventListener("focusin", () => { if (!started) { started = true; track("enquiry_start", { form: type }); } });
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const status = form.querySelector("[data-status]");
      status.className = "form-status"; status.textContent = "";
      if (!validate(form)) return;
      const d = Object.fromEntries(new FormData(form));
      if (d.company) return; // honeypot
      delete d.company;
      const btn = form.querySelector("[type=submit]");
      btn.disabled = true;
      const link = wa((leadMessages[type] || leadMessages.contact)(d).filter(Boolean).join("\n"));
      try {
        let ref = "";
        if (A.integrations && A.integrations.enquiryApi) ref = (await postEnquiry({ type, ...d, page: location.pathname })).ref || "";
        track("generate_lead", { form: type, method: ref ? "api" : "whatsapp" }, "Lead");
        status.className = "form-status form-status--ok";
        status.innerHTML = ref
          ? `<strong>Thank you, ${escapeHtml(d.name.split(" ")[0])}.</strong> Your message (ref ${ref}) has reached our team and we'll reply personally. <a href="${link}" target="_blank" rel="noopener">Continue on WhatsApp</a> for a faster reply.`
          : `<strong>Almost done.</strong> We've opened WhatsApp with your message filled in. Just press send and our team will reply personally. <a href="${link}" target="_blank" rel="noopener">Open WhatsApp again</a>`;
        if (!ref) window.open(link, "_blank", "noopener");
        if (ref) form.reset();
      } catch (err) {
        status.className = "form-status form-status--err";
        status.innerHTML = `Sorry, something went wrong. Please <a href="${link}" target="_blank" rel="noopener">send it on WhatsApp</a> or email <a href="mailto:${A.email || ""}">${escapeHtml(A.email || "us")}</a>.`;
      } finally { btn.disabled = false; }
    });
  });
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
