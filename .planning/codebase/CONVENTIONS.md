# Coding Conventions

**Analysis Date:** 2026-05-08

The conventions below are extracted from `CLAUDE.md` (the project's design rule sheet) and from observing `index.html`, `serve.mjs`, and the four `screenshot*.mjs` scripts.

## Naming Patterns

**Files:**
- One canonical site file: `index.html`
- All Node tooling uses ESM via `.mjs`, kebab-cased (`serve.mjs`, `screenshot.mjs`, `screenshot-section.mjs`, `screenshot-clip.mjs`, `screenshot-dropdown.mjs`)
- `package.json` declares `"type": "commonjs"`, but `.mjs` extensions opt-in to ESM per file — keep this pattern when adding tools

**CSS classes:**
- Custom utility classes are short, hyphen-free single-word or two-word kebab strings: `.display`, `.btn-primary`, `.btn-ghost`, `.card-base`, `.hero-bg`, `.dotgrid`, `.grain`, `.wine-grain`, `.nav-blur`, `.nav-dropdown`, `.nav-dropdown-card`, `.nav-dropdown-item`, `.rise`, `.delay-1` … `.delay-4`
- Tailwind palette tokens are single lowercased words: `heart`, `mysteria`, `cloud` (paired with shade numbers like `heart-600`, `mysteria-300`, `cloud-100`)

**HTML IDs:**
- Section IDs are short, lowercase, hyphenated, and double as nav anchors: `#top`, `#playbooks`, `#demos`, `#resources`, `#architecture`, `#feedback`

**JS in tooling scripts:**
- camelCase for locals (`const __dirname`, `const filePath`, `const browser`, `const page`)
- UPPER_SNAKE only for true constants (none currently — most tools just hardcode values)
- No classes, no exported public API — each script is a self-contained top-level program

## Code Style

**Formatting:**
- No Prettier, no ESLint, no formatter configured in `package.json`
- 2-space indentation throughout
- Double quotes in HTML attributes (Tailwind convention); single quotes in `.mjs` files (Node convention)
- No semicolon enforcement — `.mjs` scripts include semicolons consistently

**Linting:**
- None. Conventions live in `CLAUDE.md` and are enforced by review/screenshots, not tooling.

**Tailwind usage:**
- Tailwind comes from `https://cdn.tailwindcss.com` — there is no `tailwind.config.js`. Configuration is an inline `<script>tailwind.config = { … }</script>` block near the top of `index.html` extending the palette with `heart`, `mysteria`, and `cloud` scales.
- Prefer Tailwind utility classes for layout, spacing, and responsive breakpoints (`md:`, `lg:`, `xl:`).
- Drop into a custom CSS class only when a single utility chain repeats or a primitive needs `keyframes`, `mask`, or filters.

**Custom CSS conventions (`<style>` block in `index.html`):**
- Layered shadows with low-opacity color tints, e.g. `box-shadow: 0 1px 0 rgba(66,29,36,.04), 0 30px 60px -25px rgba(66,29,36,.40)`
- Spring easing: `cubic-bezier(.2,.8,.2,1)` (or close variants) for transitions
- Animations stick to `transform` and `opacity` — never `transition-all`, never animate layout properties
- Typography pairing: `Fraunces` serif for display + italic emphasis, `Inter` sans for body. Tight tracking on display (`-tracking-[0.02em]` to `-tracking-[0.035em]`), generous body line-height (~1.55+).
- Color tokens: brand wines (`heart-*`), lavenders (`mysteria-*`), warm off-whites (`cloud-*`). **Never use Tailwind default `blue-*`/`indigo-*` per `CLAUDE.md`.**
- Texture/depth: SVG noise filter (`.grain`, `.wine-grain`), dot-grid overlays (`.dotgrid`), layered radial gradients on hero (`.hero-bg`)

## Import Organization (Node tooling)

**Order in `serve.mjs` and `screenshot*.mjs`:**
1. Built-in modules with `node:` prefix (`node:http`, `node:fs`, `node:path`, `node:url`)
2. npm packages (`puppeteer`)
3. Local `__dirname` reconstruction via `fileURLToPath(import.meta.url)` (ESM idiom)
4. Constants and config

**Pattern:**
```js
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
```

## Error Handling

**`serve.mjs`:**
- Fail-fast at boundary: validate `filePath.startsWith(__dirname)` and return 403 on traversal attempts
- Plain-text response bodies for errors (no HTML pages, no leaked stack)
- File-not-found returns 404 with a single line

**Screenshot scripts:**
- No defensive `try/catch` — top-level `await` propagates errors, Node prints the stack and exits non-zero. This is appropriate for short-lived dev tools.
- Puppeteer is configured with `waitUntil: 'networkidle0'` and a 30s navigation timeout; failures here surface to the operator immediately.

**Browser site (`index.html`):**
- No JS error handling needed — there is essentially no JS beyond the inline Tailwind config script.

## Logging

**Tooling:**
- Native `console.log` only
- `serve.mjs` logs the listen URL once on startup; no request logging
- `screenshot*.mjs` log the output file path on success

**Site:**
- No client-side logging, no analytics, no telemetry

## Comments

**Code:**
- Sparse and intentional. Most files have no comments at all.
- `index.html` uses HTML comments to label major section groups when helpful; otherwise the section `id` and headline carry the meaning.

**`CLAUDE.md`:**
- Holds the long-form rationale ("anti-generic guardrails", brand-asset rules, screenshot workflow). Code stays terse because `CLAUDE.md` carries the explanation.

**TODOs:**
- None observed in the source.

## Function Design (Node tooling)

**Size:**
- Each `.mjs` script is one short top-level program (`serve.mjs` is 51 lines, `screenshot.mjs` is 35, the variants are 31–41)
- No internal helper functions — straight-line procedural code

**Parameters:**
- Scripts read from `process.argv` (e.g. `screenshot.mjs <url> [label]`)
- No flag parsing libraries; positional args only

**Return values:**
- N/A — these are CLI scripts; they `process.exit` implicitly on completion

## Module Design

**Exports:**
- None — every `.mjs` is a script, not a library. No `export` statements anywhere.

**Re-use:**
- The four screenshot scripts duplicate Puppeteer launch boilerplate. This is a deliberate choice — extracting a shared helper would create a fourth file to maintain for what amounts to 5 lines of overlap.

## Site-side Conventions (HTML/Tailwind)

**Section wrapper:**
```html
<section id="<short-id>" class="relative py-24 lg:py-32 …">
  <div class="max-w-[1240px] mx-auto px-6 lg:px-10">
    …
  </div>
</section>
```

**Headline:**
```html
<h2 class="display mt-3 text-[44px] md:text-[60px] text-heart-600">…</h2>
```
The `.display` class applies the Fraunces serif treatment with tight tracking. Body uses Inter via the implicit `font-sans` on `<body>`.

**Buttons:**
- Primary CTAs use `.btn-primary` (filled, brand wine)
- Secondary/ghost CTAs use `.btn-ghost`
- Every interactive element has hover, focus-visible, and active states (mandate from `CLAUDE.md`)

**Imagery:**
- Brand assets via relative paths (`brand_assets/…`, `Media/…`)
- Per `CLAUDE.md`: prefer real brand assets over `placehold.co`; gradient overlays + `mix-blend-multiply` color treatment on photographic images

**Animations:**
- Entrance: `.rise` + `.delay-N` for staggered hero/grid reveal
- Continuous: `.marquee` keyframes for the partners strip
- Hover: spring-style easing on transforms only

---

*Convention analysis: 2026-05-08*
*Update when patterns change*
