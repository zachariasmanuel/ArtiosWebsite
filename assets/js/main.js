// Artios Stays: entry point. Each module is a no-op on pages without its markup.
import { initAnalytics, track } from "./modules/analytics.js";
import { initNav } from "./modules/nav.js";
import { initReveal } from "./modules/reveal.js";
import { initCards } from "./modules/cards.js";
import { initFavourites } from "./modules/favourites.js";
import { initForms } from "./modules/forms.js";
import { initSearch } from "./modules/search.js";
import { initMisc } from "./modules/misc.js";

initAnalytics();
initNav();
initReveal();
initCards();
initFavourites();
initForms();
initSearch();
initMisc();

if (document.querySelector("[data-chat]")) import("./modules/chat.js").then(m => m.initChat());
if (document.querySelector("[data-gallery]")) import("./modules/gallery.js").then(m => m.initGallery());
if (document.querySelector("[data-hero]")) import("./modules/hero.js").then(m => m.initHero());
if (document.querySelector("[data-listing]")) import("./modules/listing.js").then(m => m.initListing());
if (document.querySelector("[data-rail]") || document.querySelector("[data-quotes]")) import("./modules/sliders.js").then(m => m.initSliders());

if (document.body.dataset.page === "villa") track("view_villa", { villa: document.querySelector("h1")?.textContent.trim() });
