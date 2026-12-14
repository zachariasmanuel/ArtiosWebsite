export function initMisc() {
  // Amenities "show all"
  document.querySelectorAll(".amenity-toggle").forEach(btn => {
    const list = document.getElementById(btn.getAttribute("aria-controls"));
    btn.addEventListener("click", () => {
      const open = list.classList.toggle("is-collapsed") === false;
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? btn.dataset.less : btn.dataset.more;
    });
  });

  // Click-to-load map (no third-party request until the guest asks for it)
  document.querySelectorAll("[data-map]").forEach(box => {
    box.querySelector("[data-map-load]")?.addEventListener("click", () => {
      const q = encodeURIComponent(box.dataset.map);
      box.innerHTML = `<iframe title="Map of ${box.dataset.map}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${q}&z=13&output=embed"></iframe>`;
      box.classList.add("is-loaded");
    });
  });

  // Mobile sticky enquiry bar: visible once the enquiry form is off-screen
  const bar = document.querySelector("[data-sticky-bar]");
  const target = document.getElementById("enquire");
  if (bar && target && "IntersectionObserver" in window) {
    let pastTop = false, formVisible = false;
    const upd = () => bar.classList.toggle("is-visible", pastTop && !formVisible);
    new IntersectionObserver(([e]) => { formVisible = e.isIntersecting; upd(); }).observe(target);
    window.addEventListener("scroll", () => { pastTop = window.scrollY > 500; upd(); }, { passive: true });
  }
  document.querySelectorAll("[data-scroll-enquire]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    target?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    setTimeout(() => target?.querySelector("input")?.focus({ preventScroll: true }), 600);
  }));

  // Share (native sheet where available, otherwise copy link)
  document.querySelectorAll("[data-share]").forEach(b => b.addEventListener("click", async () => {
    const data = { title: b.dataset.shareTitle, url: b.dataset.shareUrl };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); b.textContent = "Link copied"; setTimeout(() => (b.textContent = "Share"), 2000); }
    } catch {}
  }));
}
