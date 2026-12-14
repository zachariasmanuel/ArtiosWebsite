// Shortlist: saved in localStorage, synced across every heart on the page.
const KEY = "artios_shortlist";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const write = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };

export function getShortlist() { return read(); }

export function initFavourites() {
  const sync = () => {
    const list = read();
    document.querySelectorAll("[data-fav]").forEach(b => {
      const on = list.includes(b.dataset.fav);
      b.setAttribute("aria-pressed", String(on));
      const label = b.querySelector("span");
      if (label) label.textContent = on ? "Saved" : "Save";
    });
    document.dispatchEvent(new CustomEvent("shortlist:change", { detail: list }));
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-fav]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const id = b.dataset.fav, list = read();
    write(list.includes(id) ? list.filter(x => x !== id) : [...list, id]);
    sync();
  });
  window.addEventListener("storage", e => { if (e.key === KEY) sync(); });
  sync();
}
