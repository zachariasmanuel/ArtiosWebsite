// Cinematic hero: staggered text entrance, slow Ken Burns image slides,
// and the existing forward/reverse "boomerang" pool video where the device
// and connection can afford it (never on reduced-motion or Save-Data).
export function initHero() {
  const hero = document.querySelector("[data-hero]");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add("is-ready")));

  const slides = [...hero.querySelectorAll(".hero__slide")];
  const dots = [...hero.querySelectorAll(".hero__dots button")];
  const caption = hero.querySelector("[data-caption]");
  let i = 0, timer;
  // Slides 2+ ship inside <template> so they don't compete with the first paint.
  const hydrate = el => el.querySelectorAll("template[data-slide]").forEach(t => t.replaceWith(t.content));
  const hydrateAll = () => slides.forEach(hydrate);
  if (document.readyState === "complete") setTimeout(hydrateAll, 1500);
  else addEventListener("load", () => setTimeout(hydrateAll, 1500), { once: true });
  const show = n => {
    hydrate(slides[(n + slides.length) % slides.length]);
    slides[i].classList.remove("is-active");
    i = (n + slides.length) % slides.length;
    slides[i].classList.add("is-active");
    dots.forEach((d, j) => d.setAttribute("aria-current", String(i === j)));
    if (caption) { caption.textContent = slides[i].dataset.caption || ""; caption.href = slides[i].dataset.href || "#"; }
  };
  const start = () => { if (!reduce && slides.length > 1) timer = setInterval(() => show(i + 1), 7000); };
  dots.forEach((d, j) => d.addEventListener("click", () => { clearInterval(timer); show(j); start(); }));
  document.addEventListener("visibilitychange", () => { clearInterval(timer); if (!document.hidden) start(); });

  const fwd = hero.querySelector(".hero__video--fwd"), rev = hero.querySelector(".hero__video--rev");
  const conn = navigator.connection;
  const canVideo = fwd && !reduce && !(conn && conn.saveData) &&
    matchMedia("(min-width: 769px)").matches && !(conn && /(^|-)(2g|3g)$/.test(conn.effectiveType || ""));
  if (canVideo) {
    let active = fwd;
    const swap = done => {
      const next = done === fwd ? rev : fwd;
      done.hidden = true; next.hidden = false; next.currentTime = 0; active = next;
      next.play().catch(() => {});
    };
    fwd.addEventListener("ended", () => swap(fwd));
    rev.addEventListener("ended", () => swap(rev));
    fwd.hidden = false;
    fwd.play().then(() => {
      hero.classList.add("has-video");
      rev.preload = "auto"; rev.load();
    }).catch(() => { fwd.hidden = true; start(); });
    const toggle = hero.querySelector("[data-video-toggle]");
    if (toggle) {
      toggle.hidden = false;
      toggle.addEventListener("click", () => {
        const paused = active.paused;
        paused ? active.play() : active.pause();
        toggle.setAttribute("aria-pressed", String(!paused));
        toggle.setAttribute("aria-label", paused ? "Pause background video" : "Play background video");
      });
    }
  } else {
    start();
  }
}
