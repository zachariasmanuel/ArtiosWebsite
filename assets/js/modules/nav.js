export function initNav() {
  const header = document.getElementById("siteHeader");
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("primaryNav");
  if (!header) return;

  let lastY = window.scrollY, ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);
    // Hide on scroll down, reveal on scroll up (not while the menu is open).
    if (!header.classList.contains("menu-open")) header.classList.toggle("is-hidden", y > 400 && y > lastY + 4);
    if (y < lastY - 4) header.classList.remove("is-hidden");
    lastY = y; ticking = false;
  };
  window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  if (!toggle || !nav) return;
  const setOpen = open => {
    header.classList.toggle("menu-open", open);
    document.documentElement.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) nav.querySelector("a")?.focus();
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && header.classList.contains("menu-open")) { setOpen(false); toggle.focus(); }
  });
  nav.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false); });
  // Simple focus trap while the full-screen mobile menu is open.
  header.addEventListener("keydown", e => {
    if (e.key !== "Tab" || !header.classList.contains("menu-open")) return;
    const f = [toggle, ...nav.querySelectorAll("a, button")].filter(el => el.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}
