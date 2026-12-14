// Horizontal rails (collections) and the testimonial slider.
export function initSliders() {
  document.querySelectorAll("[data-rail]").forEach(rail => {
    const track = rail.querySelector(".rail__track");
    const prev = rail.querySelector("[data-rail-prev]"), next = rail.querySelector("[data-rail-next]");
    const step = () => track.firstElementChild.getBoundingClientRect().width + 20;
    const upd = () => {
      if (!prev) return;
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prev?.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next?.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
    track.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    upd();
  });

  document.querySelectorAll("[data-quotes]").forEach(q => {
    const track = q.querySelector(".quote-slider__track");
    const items = [...track.children];
    const dotsWrap = q.querySelector(".quote-slider__dots");
    let i = 0, timer;
    const dots = items.map((_, j) => {
      const b = document.createElement("button");
      b.type = "button"; b.setAttribute("aria-label", `Show review ${j + 1}`);
      b.addEventListener("click", () => { go(j); restart(); });
      dotsWrap.appendChild(b); return b;
    });
    const go = n => {
      i = (n + items.length) % items.length;
      track.style.transform = `translateX(-${i * 100}%)`;
      items.forEach((it, j) => it.setAttribute("aria-hidden", String(j !== i)));
      dots.forEach((d, j) => d.setAttribute("aria-current", String(j === i)));
    };
    const restart = () => {
      clearInterval(timer);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => go(i + 1), 7000);
    };
    q.querySelector("[data-q-prev]")?.addEventListener("click", () => { go(i - 1); restart(); });
    q.querySelector("[data-q-next]")?.addEventListener("click", () => { go(i + 1); restart(); });
    // Pause on hover/focus so readers aren't rushed (WCAG 2.2.2)
    q.addEventListener("mouseenter", () => clearInterval(timer));
    q.addEventListener("mouseleave", restart);
    q.addEventListener("focusin", () => clearInterval(timer));
    let x0 = null;
    track.addEventListener("pointerdown", e => (x0 = e.clientX));
    track.addEventListener("pointerup", e => { if (x0 !== null && Math.abs(e.clientX - x0) > 45) { go(i + (e.clientX < x0 ? 1 : -1)); restart(); } x0 = null; });
    go(0); restart();
  });
}
