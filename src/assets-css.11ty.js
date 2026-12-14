// Concatenates the CSS layers into one file (one request, no @import waterfall).
import { readFileSync } from "node:fs";
const files = ["fonts", "tokens", "base", "components", "pages"];
export default class {
  data() { return { permalink: "/assets/css/site.css", eleventyExcludeFromCollections: true }; }
  render() {
    return files.map(f => `/* ${f}.css */\n` + readFileSync(new URL(`./assets/css/${f}.css`, import.meta.url), "utf8")).join("\n");
  }
}
