# SEO / AEO / GEO / AISEO / LLMO Plan — Triguna Healthcare

**Project:** Triguna Healthcare (Bloodtestnearme Frontend) — Vue 3 SPA + Frappe backend.
Official Thyrocare partner. Sells blood tests, full body health checkups and home sample
collection (Bangalore-led, pan-India city routes), plus blogs and location pages.

**Goal:** Make every page discoverable, understandable and *citable* by:
1. Classic search engines (Google, Bing) → **SEO**
2. Answer boxes / featured snippets / People Also Ask → **AEO**
3. Generative engines (Google AI Overviews, ChatGPT, Perplexity, Copilot, Claude) → **GEO / AISEO / LLMO**

> Health content is **YMYL** (Your Money or Your Life). Trust, accuracy, authorship and
> machine-readable facts matter more than keyword density. Everything below follows that.

---

## 1. Definitions & how each maps to this site

| Discipline | What it optimizes | Primary target | This site's focus |
|---|---|---|---|
| **SEO** | Crawl, index, rank, clicks | Google/Bing organic | Prerender content, sitemap, meta, internal links |
| **AEO** (Answer Engine Optimization) | Be the *answer* | Featured snippets, PAA, voice | Direct-answer blocks, FAQPage schema |
| **GEO** (Generative Engine Optimization) | Be *cited*/source in AI answers | AI Overviews, Perplexity, Copilot | Structured facts, entity clarity, sources |
| **AISEO** (AI SEO) | AI-assisted + AI-optimized content | All of the above | Content quality at scale, semantic HTML, schema |
| **LLMO** (Large Language Model Optimization) | Represent the brand correctly inside LLMs | ChatGPT, Claude, Gemini training + grounding | `llms.txt`, consistent entity data, `sameAs`, clean text |

These overlap heavily. Treat **technical foundation** as shared, then layer discipline-specific content tactics.

---

## 2. Current-state audit (file-referenced)

### Blocking issues
1. **Client-side rendering only** — `frontend/src/router.js` + `App.vue` mount into `#app`.
   On first byte, crawlers/LLMs get an essentially empty HTML shell. This is the #1 SEO/GEO risk.
2. **Empty Open Graph / Twitter tags** in both `frontend/index.html:13-24` and
   `triguna_healthcare/www/index.html:13-24` (`og:title=""`, `twitter:card=""`, etc.).
3. **No `robots.txt`** anywhere (route referenced in `triguna_healthcare/hooks.py:24` but file missing).
4. **No `llms.txt` / `llms-full.txt`** for AI crawlers.
5. **Sitemap has no `lastmod`** and no split between packages/blog/locations
   (`frontend/scripts/generate-sitemap.mjs`).

### Partial / inconsistent
6. JSON-LD exists but is scattered and thin:
   - `WebPage` only on `BloodTestList.vue:157`, `Home/AllSections.vue:79`, `HealthCheckupList.vue:227`
   - Test-center schema injected in `Pages/AddressDetails.vue:173`
   - **Missing:** `Organization`/`MedicalBusiness`, `FAQPage` (content exists in `Home/FAQ.vue`),
     `BlogPosting`/`Article` (`Blogs/BlogDetails.vue`), `Product`/`Offer`, `BreadcrumbList`.
7. **Ad-hoc head management** duplicated per component:
   - `HealthCheckupDetails.vue:368` `updatePageSEO`
   - `Blogs/BlogDetails.vue:101` `updatePageSEO`
   - `router.js:223` global title/description
   - `App.vue:34` canonical
   → no single source of truth; easy to drift.
8. **Blog list fetched fully then filtered client-side** — `Blogs/BlogDetails.vue:69`.

### OK but improvable
9. Sitemap generation pipeline exists and pulls dynamic slugs from the API.
10. Canonical is set dynamically (`App.vue:34`).
11. Some image `loading="lazy"` already in place (`HealthCheckupDetails.vue:235`).

---

## 3. Phase 0 — Technical foundation (blocks everything else)

### 3.1 Rendering strategy (highest priority)
The SPA must ship **real HTML** for key routes. Choose one:

- **Option A (recommended for this stack): Prerender at build.**
  Add `vite-plugin-prerender` / `puppeteer` prerender for static routes
  (`/`, `/book-blood-tests`, `/full-body-health-checkups`, `/about-us`, `/FAQs`,
  `/contact-us`, legal pages) and Frappe-backed routes where feasible.
- **Option B: Frappe server-side rendering** of `www/index.html` by fetching package/blog
  data server-side and injecting meta + JSON-LD + visible content before hydration.
- **Option C (minimum): dynamic rendering** — serve prerendered HTML to bots via user-agent.

At minimum, each route must return: `<title>`, `<meta description>`, canonical, OG/Twitter,
primary H1, and JSON-LD **in the raw HTML**.

### 3.2 `robots.txt` (create `triguna_healthcare/public/robots.txt` or route)
```
User-agent: *
Allow: /
Disallow: /CartPage
Disallow: /thank-you
Disallow: /qrcodedata

# AI crawlers — allow discovery (adjust if policy changes)
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Google-Extended
Allow: /

Sitemap: https://www.trigunahealthcare.com/sitemap.xml
```

### 3.3 `llms.txt` (create at site root) + optional `llms-full.txt`
Curated, machine-friendly map: who we are, what we sell, key URLs, pricing, service areas,
contact — the content LLMs should quote. Keep it concise and factual.

### 3.4 Fix OG/Twitter tags in BOTH `index.html` files
- `og:title`, `og:description`, `og:type`, `og:url`, `og:image` (1200×630),
  `og:site_name`, `og:locale=en_IN`
- `twitter:card=summary_large_image` + title/desc/image
- Keep them in sync with the per-route head manager.

### 3.5 Centralized head manager
Create `frontend/src/composables/useSeo.js` (or `@unhead/vue`) that owns
title, description, canonical, OG/Twitter, and JSON-LD. Replace the duplicated
`updatePageSEO` in `HealthCheckupDetails.vue`, `BlogDetails.vue`, and `router.js`.
Call it from route `beforeEnter`/`onMounted` with per-template config.

### 3.6 Blog detail endpoint
Replace fetch-all-then-filter (`BlogDetails.vue:69`) with a server call that
returns a single blog by slug (`bloodtestnearme.api.blogs.get_blog?slug=`).

---

## 4. SEO (classic search)

- **Title/meta templates** (≤60 char titles, ~150-160 char descriptions):
  - Home: `Blood Tests & Full Body Health Checkups in Bangalore | Triguna Healthcare`
  - Package: `{Package Name} – {N} Tests @ ₹{price} | Home Collection | Triguna Healthcare`
  - Test: `{Test Name} – Price, Purpose & Home Collection | Triguna Healthcare`
  - Blog: `{Post Title} | Triguna Healthcare Blog`
  - Location: `Blood Tests in {Area}, Bangalore – Home Collection | Triguna Healthcare`
- **Headings:** exactly one `<h1>` per page; logical H2/H3; no heading used for styling.
- **Internal linking:** packages ↔ individual tests ↔ blogs ↔ city/area pages ↔ FAQs.
  Add "Related tests", "Popular in {area}", "Read next" blocks.
- **Breadcrumbs:** visible + `BreadcrumbList` schema on package/test/blog/location pages.
- **Sitemap improvements** (`generate-sitemap.mjs`): add `<lastmod>`, split into
  `sitemap-packages.xml`, `sitemap-blogs.xml`, `sitemap-locations.xml`, add image sitemap.
- **Core Web Vitals:** self-host fonts (drop Google Fonts CDN), defer/trim Bootstrap CDN,
  keep lazy-loading, ensure LCP image priority, reduce JS bundle (Element Plus + Bootstrap both loaded).
- **Canonical / duplicates:** ensure one canonical per URL; 404 → `not-found` with proper status.
- **Trailing-slash + case** normalization (mix of `/FAQs`, `/ApplyJob` etc. — standardize).

---

## 5. AEO (answer engines)

- **FAQPage schema** on `Home/FAQ.vue` and `/FAQs` (content already exists — just add JSON-LD).
- **Direct-answer block:** a 40–60 word, plain-language answer near the top of each
  test/package/blog page ("What is the HbA1c test?" → answered in 2 sentences).
- **Question-style H2s** ("How much does a full body checkup cost?", "How is the sample collected?").
- **HowTo schema** for the home-collection/booking procedure
  (`HealthCheckupDetails.vue` already parses booking steps → emit `HowTo`).
- **Definition lists & comparison tables** (test vs test, package comparison) — high snippet/answer value.
- **Speakable** markup for key Q&A where appropriate.

---

## 6. GEO / LLMO / AISEO (generative + LLM optimization)

- **Entity consistency:** always "Triguna Healthcare", "official Thyrocare partner",
  identical NAP (name, address, phone) everywhere. Add `sameAs` → Google Business Profile,
  social profiles, Thyrocare.
- **Organization + MedicalBusiness schema** sitewide (in root template), with
  `logo`, `url`, `contactPoint`, `address`, `areaServed`, `parentOrganization` (Thyrocare).
- **Product / Offer / AggregateRating** schema on package pages (price, currency, availability,
  sample type, turnaround time) — feeds shopping + AI answers.
- **MedicalWebPage + authorship:** add `author` (Person, with credentials), `reviewedBy`,
  `lastReviewed`, `dateModified` for YMYL trust. Show a visible "Reviewed by …" line.
- **Citable facts:** prices, TAT, sample type, fasting rules, service areas as clean text/table —
  exactly what AI engines extract.
- **`llms.txt`** (see 3.3) + clean semantic HTML (real `<table>`, `<ul>`, `<dl>` not divs).
- **Freshness:** visible "Last updated" on blogs/guides; update on sitemap `lastmod`.
- **Monitoring:** track AI referral traffic (ChatGPT/Perplexity/Copilot referrers in GA4),
  manually test brand queries in ChatGPT/Perplexity/AI Overviews monthly, log citations.

---

## 7. KPIs per discipline

| Discipline | KPIs |
|---|---|
| SEO | Indexed pages, impressions, avg position, organic clicks, CWV pass rate |
| AEO | FAQ/HowTo rich-result eligibility, featured snippets count, PAA appearances |
| GEO | AI Overview / Perplexity / ChatGPT citations, AI referral sessions |
| AISEO | Content coverage, schema validity (Rich Results Test), thin-content count |
| LLMO | Brand-answer accuracy in LLMs, `sameAs` completeness, llms.txt crawl |

---

## 8. Phased roadmap

### 0–30 days (Foundation)
- [ ] Decide rendering strategy; prerender at least static + package routes
- [x] Add `robots.txt`
- [x] Add `llms.txt`
- [x] Fix OG/Twitter tags in both `index.html`
- [x] Centralized `useSeo()` head manager
- [x] Add `Organization` + `MedicalBusiness` + `BreadcrumbList` sitewide
- [ ] Render `<title>/<meta>/H1` server-side for key routes

### 30–60 days (Content & schema)
- [ ] `FAQPage` schema on FAQ + `/FAQs`
- [ ] `Product/Offer` schema on package pages
- [ ] `BlogPosting` + authorship + `lastReviewed` on blogs
- [ ] `HowTo` schema for booking procedure
- [ ] Direct-answer blocks + question H2s on top test/package/blog pages
- [ ] Server-side single-blog endpoint
- [ ] Sitemap `lastmod` + splits

### 60–90 days (Scale & measure)
- [ ] Internal-linking blocks (related tests/packages/areas)
- [ ] CWV optimization (self-host fonts, trim CDN/Bootstrap duplicate)
- [ ] AI-citation monitoring dashboard
- [ ] Thin/duplicate content cleanup across ~thousands of package pages
- [ ] Monthly LLM brand-accuracy checks

---

## 9. File-by-file change checklist

**Create**
- `triguna_healthcare/public/robots.txt`
- `llms.txt` (site root / `www/`)
- `frontend/src/composables/useSeo.js` (head + JSON-LD manager)
- `frontend/src/seo/schema.js` (Organization, MedicalBusiness, Product, FAQ, BlogPosting, Breadcrumb, HowTo builders)

**Edit**
- `frontend/index.html` — OG/Twitter/favicons/canonical defaults
- `triguna_healthcare/www/index.html` — same
- `frontend/src/router.js` — use `useSeo`; canonical/OG per route; standardize paths
- `frontend/src/App.vue` — remove duplicate canonical logic (move to useSeo)
- `frontend/src/Home/FAQ.vue` — add FAQPage JSON-LD
- `frontend/src/Home/AllSections.vue` — Organization/MedicalBusiness schema
- `frontend/src/HealthCheckupDetails/HealthCheckupDetails.vue` — Product/Offer + HowTo, use useSeo
- `frontend/src/HealthCheckupDetails/HealthCheckupList.vue` — ItemList/CollectionPage
- `frontend/src/BloodTest/BloodTestList.vue` — ItemList + use useSeo
- `frontend/src/Blogs/BlogDetails.vue` — BlogPosting schema + server lookup
- `frontend/src/Blogs/BlogsPreview.vue` — Blog list schema
- `frontend/src/Pages/AddressDetails.vue` — LocalBusiness schema + breadcrumbs
- `frontend/scripts/generate-sitemap.mjs` — `lastmod`, splits, image sitemap

---

## 10. Notes / constraints
- Backend lives in `bloodtestnearme` app (APIs used across components); schema fields
  like `meta_title`, `meta_description`, `schema_json` already come from the API — extend there
  where possible rather than hardcoding in Vue.
- Keep all changes reversible; validate with Google Rich Results Test + Schema Markup Validator.
