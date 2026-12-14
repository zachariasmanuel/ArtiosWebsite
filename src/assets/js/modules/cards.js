// Villa card mini-carousel: native scroll-snap, buttons + dots kept in sync.
export function initCards(root = document) {
  root.querySelectorAll("[data-card-carousel]").forEach(media => {
    if (media.dataset.ready) return;
    media.dataset.ready = "1";
    const slides = media.querySelector(".villa-card__slides");
    const dots = [...media.querySelectorAll(".villa-card__dots span")];
    const hydrate = () => media.querySelectorAll("template[data-slide]").forEach(t => t.replaceWith(t.content));
    ["pointerenter", "touchstart", "focusin"].forEach(ev => media.addEventListener(ev, hydrate, { once: true, passive: true }));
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
