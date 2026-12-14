# Deployment, cutover and rollback

> **Deploy workflow file:** it lives at `docs/deploy-workflow.yml` because the GitHub login used to push couldn't create workflow files. To activate it, copy it to `.github/workflows/deploy.yml` (GitHub web: Add file → Create new file, paste it), or push it with a login that has the `workflow` scope.

Nothing in this document has been done yet. Every step marked **(approval)** needs the owner's explicit go-ahead.

## Today

- Live site: hand-written HTML in the repo root of `main`, served by GitHub Pages ("Deploy from a branch", `main` / root), custom domain from `CNAME`.
- Revamp: branch `claude/project-thread-pltash`. Builds to `_site/` with Eleventy. Not deployed.
- Preview: `ARTIOS_PREVIEW=1` build served locally at `http://localhost:8080/preview/` (noindex, robots disallow).

## Cutover checklist

1. Owner reviews the preview and signs off on content (prices still "on request", stats, quotes, policies). **(approval)**
2. Merge the branch into `main` through a pull request. **(approval)** The live site does not change yet: Pages still serves the old root files.
3. Run the workflow once by hand: Actions → *Build and deploy site* → Run. It fails at the deploy step until step 4; that's expected and harmless. This warms the image cache.
4. Settings → Pages → Source: **GitHub Actions**. **(approval)** Then re-run the workflow. The new site is live within a minute. The custom domain and HTTPS carry over.
5. Smoke test on the live domain: home, `/villas.html`, two villa pages, a form (WhatsApp fallback), 404, `/sitemap.xml`, `/robots.txt`.
6. Search Console: submit `https://www.theartiosstays.com/sitemap.xml`. Request indexing for the home page.
7. Optional, later: deploy the Worker and point `api.theartiosstays.com` at it (DNS record). **(approval)** Then flip `enquiryApi` / `chatApi` in `site.json`.
8. After a week with no issues: add `push: branches: [main]` to the workflow so every merge deploys.

## Rollback (under 2 minutes)

Settings → Pages → Source: **Deploy from a branch**, `main`, `/ (root)`. Pages serves the old hand-written HTML again, which stays in the repo root untouched. No DNS change involved.

If the Worker misbehaves: set `enquiryApi` / `chatApi` back to `false` and redeploy; forms return to WhatsApp hand-off. Or remove the Worker route in Cloudflare.

## URL map (old → new)

Every public URL keeps its address, so no redirects are needed.

| Old URL | New URL | Note |
| --- | --- | --- |
| `/` , `/index.html` | same | |
| `/villas.html` | same | now with search and filters |
| `/villas/<slug>.html` (10 villas) | same | |
| `/about.html`, `/contact.html`, `/partner-with-us.html` | same | |
| `/robots.txt` | same | now points to the sitemap |
| `/staging/*` | not published | was a noindex copy of the site |
| `/css/style.css`, `/js/main.js` | not published | replaced by `/assets/` |
| — | `/destinations/`, `/destinations/goa/`, `/destinations/sri-lanka/` | new |
| — | `/collections/` + 4 collections | new |
| — | `/faqs/`, `/cancellation-policy/`, `/privacy-policy/`, `/terms-and-conditions/`, `/journal/` | new |
| — | `/404.html`, `/sitemap.xml` | new |

Original photos stay at `/images/...` (used for social sharing); pages use optimised copies from `/img/`.
