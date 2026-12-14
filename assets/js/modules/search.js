import { track } from "./analytics.js";
import { readSearch, saveSearch, linkDates } from "./search-state.js";

// Home / header search: validates, persists state, then hands off to the listing page.
export function initSearch() {
  document.querySelectorAll("[data-search]").forEach(form => {
    const s = readSearch();
    const f = form.elements;
    linkDates(f.checkIn, f.checkOut);
    if (s.destination && f.destination) f.destination.value = s.destination;
    if (s.checkIn) { f.checkIn.value = s.checkIn; f.checkIn.dispatchEvent(new Event("change")); }
    if (s.checkOut) f.checkOut.value = s.checkOut;
    if (s.guests) form.querySelector("[data-counter]")?.setValue?.(+s.guests);

    form.addEventListener("submit", e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      if (d.checkIn && d.checkOut && d.checkOut <= d.checkIn) { f.checkOut.focus(); return; }
      const state = { destination: d.destination || "", checkIn: d.checkIn || "", checkOut: d.checkOut || "", guests: d.guests || "", bedrooms: d.bedrooms || "" };
      saveSearch(state);
      track("search", { destination: state.destination || "any", guests: state.guests, has_dates: !!state.checkIn });
      const q = new URLSearchParams(Object.entries(state).filter(([, v]) => v));
      location.href = `${form.getAttribute("action")}?${q}`;
    });
  });
}
