import { track } from "./analytics.js";
import { readSearch, saveSearch, linkDates, fmtDate } from "./search-state.js";
import { getShortlist } from "./favourites.js";

// Villa listing: real client-side search, filters and sort over the rendered
// cards (all 10 villas are in the HTML, so this is also fully crawlable).
export function initListing() {
  const root = document.querySelector("[data-listing]");
  const form = root.querySelector("[data-filters]");
  const grid = root.querySelector("[data-results]");
  const cards = [...grid.querySelectorAll(".villa-card")];
  const original = cards.slice();
  const countEl = root.querySelector("[data-count]");
  const empty = root.querySelector("[data-empty]");
  const active = root.querySelector("[data-active]");
  const sortSel = root.querySelector("[data-sort]");
  const panel = root.querySelector(".filters"), scrim = root.querySelector(".scrim");
  const f = form.elements;

  // Restore state from URL / previous search
  const s = readSearch();
  if (s.destination) f.destination.value = s.destination;
  if (s.guests) form.querySelector("[data-counter]")?.setValue?.(+s.guests);
  if (s.bedrooms) f.bedrooms.value = s.bedrooms;
  linkDates(f.checkIn, f.checkOut);
  if (s.checkIn) { f.checkIn.value = s.checkIn; f.checkIn.dispatchEvent(new Event("change")); }
  if (s.checkOut) f.checkOut.value = s.checkOut;
  const q = new URLSearchParams(location.search);
  (q.get("features") || "").split(",").filter(Boolean).forEach(k => { const c = form.querySelector(`[name=features][value="${k}"]`); if (c) c.checked = true; });

  function apply(fromUser) {
    const d = {
      destination: f.destination.value,
      guests: +f.guests.value || 0,
      bedrooms: +f.bedrooms.value || 0,
      features: [...form.querySelectorAll("[name=features]:checked")].map(c => c.value),
      shortlist: f.shortlist?.checked,
    };
    const fav = getShortlist();
    let n = 0;
    cards.forEach(c => {
      const feats = c.dataset.features.split(" ");
      const ok = (!d.destination || c.dataset.destination === d.destination)
        && (!d.guests || +c.dataset.guests >= d.guests)
        && (!d.bedrooms || +c.dataset.bedrooms >= d.bedrooms)
        && d.features.every(k => feats.includes(k))
        && (!d.shortlist || fav.includes(c.dataset.villa));
      c.classList.toggle("is-hidden", !ok);
      if (ok) n++;
    });
    // Sort
    const mode = sortSel.value;
    const sorted = mode === "recommended" ? original.slice()
      : original.slice().sort((a, b) => mode === "guests" ? b.dataset.guests - a.dataset.guests
        : mode === "bedrooms" ? b.dataset.bedrooms - a.dataset.bedrooms
        : a.dataset.name.localeCompare(b.dataset.name));
    sorted.forEach(c => grid.appendChild(c));

    countEl.textContent = n;
    empty.hidden = n > 0;

    // Active search summary (dates are kept for the enquiry, not used to filter)
    const bits = [];
    if (f.checkIn.value && f.checkOut.value) bits.push(`${fmtDate(f.checkIn.value)} – ${fmtDate(f.checkOut.value)}`);
    if (d.guests) bits.push(`${d.guests}+ guests`);
    active.innerHTML = bits.length ? `<span class="muted">Your trip:</span> ${bits.map(b => `<span class="tag tag--outline">${b}</span>`).join("")} <span class="small muted">Availability is confirmed by our team when you enquire.</span>` : "";

    // Persist + shareable URL
    const state = { destination: d.destination, checkIn: f.checkIn.value, checkOut: f.checkOut.value, guests: d.guests ? String(d.guests) : "", bedrooms: d.bedrooms ? String(d.bedrooms) : "" };
    saveSearch(state);
    const url = new URLSearchParams(Object.entries(state).filter(([, v]) => v));
    if (d.features.length) url.set("features", d.features.join(","));
    history.replaceState(null, "", url.toString() ? `?${url}` : location.pathname);
    if (fromUser) track("search", { destination: d.destination || "any", guests: d.guests, filters: d.features.join(","), results: n });
    // Carry dates into every card's WhatsApp link
    cards.forEach(c => {
      const a = c.querySelector(".villa-card__wa");
      if (!a) return;
      const dates = f.checkIn.value && f.checkOut.value ? ` My planned dates are ${fmtDate(f.checkIn.value)} to ${fmtDate(f.checkOut.value)}${d.guests ? ` for ${d.guests} guests` : ""}.` : "";
      a.href = `https://wa.me/${window.ARTIOS.whatsapp}?text=${encodeURIComponent(`Hello Artios Stays, I am interested in booking ${c.dataset.name}.${dates} Please share availability and pricing.`)}`;
    });
  }

  let t;
  form.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => apply(true), 120); });
  form.addEventListener("change", () => apply(true));
  form.addEventListener("counter:change", () => apply(true));
  form.addEventListener("submit", e => { e.preventDefault(); apply(true); closePanel(); });
  sortSel.addEventListener("change", () => apply(true));
  document.addEventListener("shortlist:change", () => apply(false));
  root.querySelectorAll("[data-clear]").forEach(b => b.addEventListener("click", () => {
    form.reset();
    form.querySelectorAll("[data-counter]").forEach(c => c.setValue?.(+c.dataset.min));
    f.checkIn.value = ""; f.checkOut.value = "";
    sortSel.value = "recommended";
    apply(true);
  }));

  // Mobile filter drawer
  const openBtn = root.querySelector("[data-filters-open]");
  function openPanel() { panel.classList.add("is-open"); scrim.classList.add("is-visible"); document.documentElement.style.overflow = "hidden"; panel.querySelector("button, select, input")?.focus(); }
  function closePanel() { panel.classList.remove("is-open"); scrim.classList.remove("is-visible"); document.documentElement.style.overflow = ""; }
  openBtn?.addEventListener("click", openPanel);
  scrim?.addEventListener("click", closePanel);
  root.querySelector("[data-filters-close]")?.addEventListener("click", closePanel);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && panel.classList.contains("is-open")) closePanel(); });

  apply(false);
}
