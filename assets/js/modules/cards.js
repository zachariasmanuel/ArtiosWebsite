// Villa card mini-carousel: native scroll-snap, buttons + dots kept in sync.
const nearby = matchMedia("(hover: none)").matches && "IntersectionObserver" in window
  ? new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target._hydrate(); nearby.unobserve(en.target); }
    }), { rootMargin: "300px 0px" })
  : null;

export function initCards(root = document) {
  root.querySelectorAll("[data-card-carousel]").forEach(media => {
    if (media.dataset.ready) return;
    media.dataset.ready = "1";
    const slides = media.querySelector(".villa-card__slides");
    const dots = [...media.querySelectorAll(".villa-card__dots span")];
    const hydrate = () => media.querySelectorAll("template[data-slide]").forEach(t => t.replaceWith(t.content));
    ["pointerenter", "touchstart", "focusin"].forEach(ev => media.addEventListener(ev, hydrate, { once: true, passive: true }));
    // Touch screens decide whether a swipe can scroll the moment the finger lands,
    // so the extra photos must already be in place before the first swipe.
    if (nearby) { media._hydrate = hydrate; nearby.observe(media); }
    // On touch screens the photos sit above the card link, so pass taps through to it.
    slides.addEventListener("click", () => media.closest(".villa-card")?.querySelector(".villa-card__name a")?.click());
    const go = dir => { hydrate(); slides.scrollBy({ left: dir * slides.clientWidth, behavior: "smooth" }); };
    media.querySelector(".villa-card__nav--prev")?.addEventListener("click", e => { e.preventDefault(); go(-1); });
    media.querySelector(".villa-card__nav--next")?.addEventListener("click", e => { e.preventDefault(); go(1); });
    let t;
    slides.addEventListener("scroll", () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const i = Math.round(slides.scrollLeft / slides.clientWidth);
        dots.forEach((d, j) => d.classList.toggle("is-active", i === j));
      }, 60);
    }, { passive: true });
  });
}
