# Architecture

**Analysis Date:** 2026-05-08

## Pattern Overview

**Overall:** Static single-page landing site with separate Node.js tooling for local dev and screenshot-based visual review.

**Key Characteristics:**
- One self-contained `index.html` is the entire user-facing application (981 lines, ~58KB)
- No build step, no bundler, no framework — Tailwind CSS arrives via CDN at runtime
- All component CSS is inline in a single `<style>` block; all JS is inline (or absent — most interactivity is CSS-only)
- Sibling Node tooling scripts (`serve.mjs`, `screenshot*.mjs`) are dev-only and never reach the browser
- Brand assets and media are served as static files relative to `index.html`

## Layers

**Site Layer (browser-facing):**
- Purpose: Render the marketing landing page for "Superhuman Go Academy" (partner enablement)
- Contains: `index.html` (markup + Tailwind classes + custom CSS + minimal inline scripts), images and a video in `Media/` and `brand_assets/`
- Depends on: Tailwind CDN (`https://cdn.tailwindcss.com`), Google Fonts (Fraunces + Inter), `placehold.co` for any placeholder images, the local `brand_assets/` and `Media/` folders
- Used by: End users in a browser

**Dev Tooling Layer (Node-side):**
- Purpose: Serve the site locally and capture screenshots for design review
- Contains: `serve.mjs` (HTTP file server on `http://localhost:3000`), `screenshot.mjs` (full-page capture), `screenshot-section.mjs` (scroll-to-section capture), `screenshot-clip.mjs` (clip-region capture), `screenshot-dropdown.mjs` (interaction-state capture)
- Depends on: Node 18+ built-ins (`node:http`, `node:fs`, `node:path`, `node:url`), `puppeteer` (headless Chromium)
- Used by: Claude Code's screenshot workflow described in `CLAUDE.md`

**No backend, no database, no API layer.** Everything user-facing is static.

## Data Flow

**End-user request:**

1. Browser loads `http://localhost:3000/index.html` (or wherever the file is hosted)
2. `serve.mjs` resolves the path against the project root, refuses anything outside (`filePath.startsWith(__dirname)` guard), returns the file with a content-type derived from extension
3. Browser fetches Tailwind CDN script, custom Google Fonts, then renders inline styles
4. Static images (`brand_assets/*.png`, `Media/*.avif`) and the hero video (`Media/Superhuman_Go_UI_Animation_Header_2x_1.mp4`) load lazily as the user scrolls
5. CSS-only interactivity (nav dropdown reveal, hover states, marquee animation, `.rise` entrance animation with delays) handles all motion — no JS event handlers in the rendered markup

**Screenshot workflow (developer-side):**

1. Developer (or Claude) starts `node serve.mjs` (background)
2. Runs `node screenshot.mjs http://localhost:3000` (or a variant)
3. Puppeteer launches headless Chromium, navigates to the URL with `waitUntil: 'networkidle0'`, waits for fonts/images, sets a 1440×900 viewport
4. Screenshot saved to `temporary screenshots/screenshot-N[-label].png` with auto-incremented N
5. Claude reads the PNG with the Read tool and compares against the reference

**State Management:**
- Site is fully stateless — no localStorage, no cookies set, no session, no auth
- The static `<form>` in `#feedback` has no submit handler wired to a backend (placeholder `href="#"`)

## Key Abstractions

**Section block:**
- Purpose: A semi-independent vertical slab of the landing page, addressable by anchor
- Examples: `#top` (hero, line 346), `#playbooks` (featured playbooks, line 568), `#demos` (demo carousel + resources, line 692), `#resources` (dark resources strip, line 799), `#architecture` (platform architecture diagram, line 882), `#feedback` (CTA, line 915)
- Pattern: Top-level `<section id="…" class="relative py-…">` directly under `<body>`, max-width container (`max-w-[1240px] mx-auto px-6 lg:px-10`)

**Pillar card:**
- Purpose: Visual entry point summarizing one of the four academy areas (Playbooks, Demos, Resources, Certification)
- Examples: `index.html:476-566` — the four cards block (one unnamed section that is currently the "pillars" overview before the deep-dive sections)
- Pattern: 4-up grid with serif `<h3>` heading and short body copy, leads to its corresponding deep-dive section by anchor

**Custom Tailwind palette:**
- Purpose: Brand-aligned colors that override the default Tailwind blue/indigo
- Examples: `heart-*` (deep wine reds), `mysteria-*` (lavender/purple), `cloud-*` (off-whites)
- Pattern: Configured inline via `<script>tailwind.config = { ... }</script>` near the top of `index.html`; referenced everywhere via utility classes (e.g. `text-heart-600`, `bg-mysteria-300`)

**Custom CSS class layer:**
- Purpose: Reusable visual primitives that Tailwind utility classes alone cannot express
- Examples: `.display` (Fraunces serif headline), `.btn-primary` / `.btn-ghost`, `.card-base`, `.hero-bg`, `.grain`, `.dotgrid`, `.nav-blur`, `.nav-dropdown`, `.rise` + `.delay-1..4`, `@keyframes marquee`
- Pattern: Defined in the single `<style>` block early in `index.html`, kept narrow and composable

## Entry Points

**Browser entry:**
- Location: `index.html`
- Triggers: Browser GET on `/` or `/index.html`
- Responsibilities: Markup, embedded styles, embedded Tailwind config, lazy media

**Dev server entry:**
- Location: `serve.mjs:1` (Node, ESM, `node:http` only)
- Triggers: `node serve.mjs` from the repo root
- Responsibilities: Listen on port 3000, map URL paths to repo-relative files, serve with correct content-type, reject path traversal

**Screenshot entry points:**
- Location: `screenshot.mjs:1`, `screenshot-section.mjs:1`, `screenshot-clip.mjs:1`, `screenshot-dropdown.mjs:1`
- Triggers: `node <script>.mjs <url> [args]`
- Responsibilities: Launch Puppeteer, navigate, optionally scroll/clip/interact, save PNG to `temporary screenshots/`

## Error Handling

**Strategy:** Defensive at the file-server boundary; fail-fast on Puppeteer scripts.

**Patterns:**
- `serve.mjs` validates `filePath.startsWith(__dirname)` to block path traversal; returns 403/404 with plain-text bodies; no stack traces leaked
- Screenshot scripts use top-level `await` and let unhandled errors crash the Node process — acceptable for a dev tool
- The browser-facing site has no error states to handle (no API calls, no forms with submission)

## Cross-Cutting Concerns

**Logging:**
- `serve.mjs` writes a single `console.log` line on startup with the URL; no per-request logging
- Screenshot scripts log the saved file path on success

**Validation:**
- Only at the file-serving boundary (path traversal check in `serve.mjs`)

**Authentication:**
- None — site is public, dev server is bound to localhost only

**Asset optimization:**
- None — `.png` brand assets are committed at original size (one is 8.3MB), `.avif` is used for content images, the hero video is 7.8MB unminified MP4. Tailwind ships unpurged via CDN. (See `CONCERNS.md`.)

---

*Architecture analysis: 2026-05-08*
*Update when major patterns change*
