import { track } from "./analytics.js";

// Villa gallery: mosaic + mobile strip open an accessible full-screen lightbox
// (keyboard arrows, Escape, swipe, thumbnails, focus trap, focus restore).
export function initGallery() {
  const g = document.querySelector("[data-gallery]");
  const srcs = [...g.querySelector("template[data-lightbox-sources]").content.querySelectorAll("img")]
    .map(i => ({ src: i.dataset.src, alt: i.alt }));
  const name = g.dataset.villaName;

  // Mobile strip counter
  const track_ = g.querySelector("[data-track]"), count = g.querySelector("[data-count]");
  if (track_) track_.addEventListener("scroll", () => {
    const i = Math.round(track_.scrollLeft / track_.clientWidth);
    count.textContent = `${i + 1} / ${srcs.length}`;
  }, { passive: true });

  let box, img, label, thumbs, idx = 0, lastFocus;
  function build() {
    box = document.createElement("div");
    box.className = "lightbox"; box.hidden = true;
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", `${name} photo gallery`);
    box.innerHTML = `
      <div class="lightbox__bar"><span aria-live="polite" data-label></span>
        <button class="lightbox__close" type="button" aria-label="Close gallery"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
      <div class="lightbox__stage">
        <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Previous photo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 18l-6-6 6-6"/></svg></button>
        <img alt="">
        <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Next photo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18l6-6-6-6"/></svg></button>
      </div>
      <div class="lightbox__thumbs" role="list">${srcs.map((s, i) => `<button type="button" role="listitem" aria-label="Photo ${i + 1}" data-i="${i}"><img src="${s.src}" alt="" loading="lazy"></button>`).join("")}</div>`;
    document.body.appendChild(box);
    img = box.querySelector(".lightbox__stage img");
    label = box.querySelector("[data-label]");
    thumbs = [...box.querySelectorAll(".lightbox__thumbs button")];
    box.querySelector(".lightbox__close").addEventListener("click", close);
    box.querySelector(".lightbox__nav--prev").addEventListener("click", () => show(idx - 1));
    box.querySelector(".lightbox__nav--next").addEventListener("click", () => show(idx + 1));
    thumbs.forEach(t => t.addEventListener("click", () => show(+t.dataset.i)));
    box.addEventListener("keydown", e => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "Tab") {
        const f = [...box.querySelectorAll("button")].filter(b => b.offsetParent);
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    let x0 = null;
    const stage = box.querySelector(".lightbox__stage");
    stage.addEventListener("pointerdown", e => { x0 = e.clientX; });
    stage.addEventListener("pointerup", e => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
    });
  }
  function show(i) {
    idx = (i + srcs.length) % srcs.length;
    img.style.opacity = 0;
    const next = new Image();
    next.onload = () => { img.src = next.src; img.alt = srcs[idx].alt; img.style.opacity = 1; };
    next.src = srcs[idx].src;
    label.textContent = `${idx + 1} / ${srcs.length}`;
    thumbs.forEach((t, j) => t.setAttribute("aria-current", String(j === idx)));
    thumbs[idx].scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    // Preload neighbours for instant next/prev
    [idx + 1, idx - 1].forEach(n => { new Image().src = srcs[(n + srcs.length) % srcs.length].src; });
  }
  function open(i) {
    if (!box) build();
    lastFocus = document.activeElement;
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add("is-open"));
    document.documentElement.style.overflow = "hidden";
    show(i);
    box.querySelector(".lightbox__close").focus();
    track("gallery_open", { villa: name, photo: i + 1 }, null, { once: true });
  }
  function close() {
    box.classList.remove("is-open");
    document.documentElement.style.overflow = "";
    setTimeout(() => { box.hidden = true; }, 300);
    lastFocus?.focus();
  }
  g.addEventListener("click", e => {
    const b = e.target.closest("[data-open]");
    if (b) open(+b.dataset.open);
  });
}
