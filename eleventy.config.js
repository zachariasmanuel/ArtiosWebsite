import Image from "@11ty/eleventy-img";
import path from "node:path";

const IMG_WIDTHS = [480, 800, 1200, 1600];

const PREVIEW = process.env.ARTIOS_PREVIEW === "1";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

async function imageHtml(src, alt, sizes = "100vw", opts = {}) {
  const { loading = "lazy", fetchpriority, className = "", widths = IMG_WIDTHS } = opts;
  if (PREVIEW) {
    // Fast preview build: serve the original JPEGs (already on disk at /images/)
    // instead of generating ~1,400 responsive variants. Production uses the pipeline below.
    return `<img src="/images/${src}" alt="${esc(alt)}" loading="${loading}" decoding="async"${fetchpriority ? ` fetchpriority="${fetchpriority}"` : ""}${className ? ` class="${className}"` : ""} width="1600" height="1066">`;
  }
  const meta = await Image(path.join("images", src), {
    widths,
    formats: ["avif", "webp", "jpeg"],
    outputDir: "_site/img/",
    urlPath: "/img/",
    sharpAvifOptions: { quality: 45 },
    sharpWebpOptions: { quality: 72 },
    sharpJpegOptions: { quality: 76, progressive: true },
    filenameFormat: (id, s, width, format) => `${path.basename(s, path.extname(s))}-${width}.${format}`,
  });
  const attrs = { alt, sizes, loading, decoding: loading === "eager" ? "sync" : "async" };
  if (fetchpriority) attrs.fetchpriority = fetchpriority;
  if (className) attrs.class = className;
  return Image.generateHTML(meta, attrs);
}

async function imageUrl(src, width = 1200) {
  if (PREVIEW) return `/images/${src}`;
  const meta = await Image(path.join("images", src), {
    widths: [width], formats: ["jpeg"], outputDir: "_site/img/", urlPath: "/img/",
    filenameFormat: (id, s, w, f) => `${path.basename(s, path.extname(s))}-${w}.${f}`,
  });
  return meta.jpeg[0].url;
}

export default function (eleventyConfig) {
  // Original assets are preserved untouched at their current paths so every
  // existing link (including og:image URLs already shared) keeps working.
  eleventyConfig.addPassthroughCopy({ "images": "images" });
  eleventyConfig.addPassthroughCopy({ "videos": "videos" });
  eleventyConfig.addPassthroughCopy({ "src/assets/js": "assets/js", "src/assets/fonts": "assets/fonts", "src/assets/favicon.svg": "assets/favicon.svg", "src/assets/apple-touch-icon.png": "assets/apple-touch-icon.png" });
  eleventyConfig.addWatchTarget("src/assets/css/");
  eleventyConfig.addPassthroughCopy({ "CNAME": "CNAME" });

  eleventyConfig.addAsyncShortcode("img", imageHtml);
  eleventyConfig.addAsyncShortcode("imgUrl", imageUrl);

  eleventyConfig.addFilter("json", v => JSON.stringify(v));
  eleventyConfig.addFilter("where", (arr, key, val) => (arr || []).filter(x => x[key] === val));
  eleventyConfig.addFilter("faqSchema", groups => groups.flatMap(g => g.items).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: String(a).replace(/<[^>]+>/g, "") } })));
  eleventyConfig.addFilter("chatIndex", vs => vs.map(v => ({ s: v.slug, n: v.name, a: v.area, d: v.destination, dn: v.destinationName, g: v.guestsMax, b: v.bedrooms, f: Object.keys(v.features).filter(k => v.features[k]), t: v.tagline })));
  eleventyConfig.addFilter("except", (arr, slug) => (arr || []).filter(x => x.slug !== slug));
  eleventyConfig.addFilter("concat", (a, b) => [...(a || []), ...(b || [])]);
  eleventyConfig.addFilter("featureCount", (vs, k) => vs.filter(v => v.features && v.features[k]).length);
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));
  eleventyConfig.addFilter("absUrl", (p, base) => new URL(p, base).href);
  eleventyConfig.addFilter("waLink", (text, number) =>
    `https://wa.me/${number}?text=${encodeURIComponent(text)}`);
  eleventyConfig.addFilter("jsonImages", (imgs, base) => imgs.map(i => `${base}/images/villas/${i}`));
  eleventyConfig.addFilter("jsonAmenities", list => list.map(a => ({
    "@type": "LocationFeatureSpecification", name: String(a).replace(/<[^>]+>/g, ""), value: true })));
  eleventyConfig.addFilter("isoDate", d => new Date(d).toISOString().slice(0, 10));
  // "Similar villas": same destination first, then closest guest capacity.
  eleventyConfig.addFilter("similar", (all, v, n = 3) =>
    all.filter(x => x.slug !== v.slug)
      .sort((a, b) => (a.destination !== v.destination) - (b.destination !== v.destination)
        || Math.abs(a.guestsMax - v.guestsMax) - Math.abs(b.guestsMax - v.guestsMax))
      .slice(0, n));

  return {
    pathPrefix: PREVIEW ? "/preview/" : "/",
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md", "11ty.js"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
