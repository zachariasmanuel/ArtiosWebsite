// Search state persists across pages (sessionStorage) and in the URL query.
const KEY = "artios_search";
export function readSearch() {
  const q = new URLSearchParams(location.search);
  let s = {};
  try { s = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch {}
  for (const k of ["destination", "checkIn", "checkOut", "guests", "bedrooms"]) if (q.has(k)) s[k] = q.get(k);
  return s;
}
export function saveSearch(s) {
  try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch {}
}
export const todayISO = () => {
  const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
export const addDays = (iso, n) => {
  const d = new Date(iso + "T00:00:00"); d.setDate(d.getDate() + n);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
export const fmtDate = iso => iso ? new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

// Keeps a check-in / check-out pair valid: no past dates, check-out after check-in.
export function linkDates(inEl, outEl) {
  if (!inEl || !outEl) return;
  const t = todayISO();
  inEl.min = t; outEl.min = addDays(t, 1);
  const sync = () => {
    if (inEl.value) {
      outEl.min = addDays(inEl.value, 1);
      if (outEl.value && outEl.value <= inEl.value) outEl.value = addDays(inEl.value, 1);
    }
  };
  inEl.addEventListener("change", () => { sync(); if (inEl.value && !outEl.value) outEl.showPicker?.(); });
  sync();
}
