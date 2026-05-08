# Codebase Structure

**Analysis Date:** 2026-05-08

## Directory Layout

```
Website building/
├── index.html                    # The entire site (981 lines, ~58KB, single file)
├── serve.mjs                     # Local dev HTTP server (port 3000)
├── screenshot.mjs                # Puppeteer full-page screenshot
├── screenshot-section.mjs        # Puppeteer scroll-to-section screenshot
├── screenshot-clip.mjs           # Puppeteer clipped-region screenshot
├── screenshot-dropdown.mjs       # Puppeteer interaction-state screenshot
├── package.json                  # Puppeteer dependency only
├── package-lock.json             # npm lockfile
├── .gitignore                    # node_modules, screenshots, partner xlsx
├── CLAUDE.md                     # Project rules for Claude (Tailwind, screenshots, brand)
├── brand_assets/                 # Logos, brand standards PDF, partner xlsx (gitignored)
├── Media/                        # Product images (.avif) and hero video (.mp4)
├── temporary screenshots/        # Auto-incrementing review captures (gitignored going forward)
├── node_modules/                 # Puppeteer install (gitignored)
└── .planning/                    # GSD planning artifacts (this folder)
```

## Directory Purposes

**root**
- Purpose: Holds the single `index.html` site plus all Node tooling
- Contains: `index.html`, all `*.mjs` scripts, `package.json`/`package-lock.json`, `CLAUDE.md`, `.gitignore`
- Key files: `index.html` (the site), `serve.mjs` (dev server), `screenshot.mjs` (visual review)
- Subdirectories: `brand_assets/`, `Media/`, `temporary screenshots/`, `node_modules/`, `.planning/`

**brand_assets/**
- Purpose: Source-of-truth Superhuman brand identity assets used by `index.html`
- Contains: PNG logos and lockups, brand standards PDF (13MB), brand standards PNG (5.9MB), website screenshot reference (8.3MB), one in-product screenshot (`Introducing the New Recovery Email Feature for Account Access.jpeg`)
- Key files: `Superhuman-Core-Lockup-Heart-Wisteria.png` (used in nav), `Superhuman_BrandStandards_0.5.pdf` (reference doc)
- Subdirectories: None
- Note: `Signed Partners per Region-*.xlsx` may live here; it is gitignored. `CLAUDE.md` directs Claude to read this folder before designing.

**Media/**
- Purpose: Content images and the hero video used inside `index.html`
- Contains: `Architecture.avif`, `Connector.avif`, `SlackSchedule.avif`, `Superhuman_Go_UI_Animation_Header_2x_1.mp4` (~7.8MB)
- Key files: All four are referenced from `index.html`
- Subdirectories: None

**temporary screenshots/**
- Purpose: Output of `screenshot*.mjs` runs — used by Claude for visual comparison
- Contains: 47 PNG files named `screenshot-N[-label].png`, auto-incremented
- Subdirectories: None
- Note: The folder is in `.gitignore` but ~47 images are already tracked in git from before the ignore was added. They should be removed via `git rm --cached "temporary screenshots/"`.

**.planning/**
- Purpose: GSD planning artifacts (this command writes here)
- Contains: `codebase/` (this folder), eventually `PROJECT.md`, `REQUIREMENTS.md`, `ROADMAP.md`, etc.

## Key File Locations

**Entry Points:**
- `index.html` — The site itself
- `serve.mjs` — Local dev server (`node serve.mjs`)
- `screenshot.mjs` — Default screenshot tool (`node screenshot.mjs http://localhost:3000`)

**Configuration:**
- `package.json` — npm metadata + Puppeteer dependency
- `.gitignore` — node_modules, .DS_Store, `temporary screenshots/`, partner xlsx files
- Tailwind config — inline `<script>` block near the top of `index.html` (custom palette, fonts)
- `CLAUDE.md` — design rules and screenshot workflow

**Core Logic:**
- `index.html` — markup, Tailwind utility classes, inline `<style>` block (custom CSS + animations), inline Tailwind config script
- `serve.mjs` — file routing, MIME types, path-traversal guard

**Static Assets:**
- `brand_assets/` — logos, brand reference PDFs, large brand-standards screenshots
- `Media/` — content images and hero video

**Testing:**
- None automated. Manual screenshot comparison via `screenshot*.mjs` is the verification mechanism. `package.json:scripts.test` is still the npm-init default and exits with an error.

**Documentation:**
- `CLAUDE.md` — the only documentation file; encodes design rules and tooling paths

## Naming Conventions

**Files:**
- `index.html` — single page, never split
- `*.mjs` — all Node tooling uses ESM (`.mjs`) regardless of `package.json` `"type": "commonjs"`
- `screenshot-<variant>.mjs` — screenshot tools share a `screenshot-` prefix and a hyphenated descriptor

**Directories:**
- `brand_assets/` — snake-style (underscore), holds brand-supplied raw assets
- `Media/` — capitalized, holds product/marketing content used inside the site
- `temporary screenshots/` — space-separated; throw-away review output

**Within `index.html`:**
- Section IDs are short, hyphenated, and double as URL anchors (`#top`, `#playbooks`, `#demos`, `#resources`, `#architecture`, `#feedback`)
- Tailwind custom palette tokens use single-word lowercased names (`heart`, `mysteria`, `cloud`)
- Custom CSS classes are descriptive and short (`.display`, `.btn-primary`, `.card-base`, `.hero-bg`, `.dotgrid`, `.nav-blur`, `.rise`, `.delay-1`)

## Where to Add New Code

**New site section:**
- Location: New `<section id="…" class="relative py-…">` inside `index.html`, placed in narrative order
- Pattern: Match the existing wrapper (`max-w-[1240px] mx-auto px-6 lg:px-10`), use brand palette utilities, add an entry to the nav if user-discoverable
- Anchor: Pick a short hyphenated `id`; link from the four-pillar overview around `index.html:476` if relevant

**New custom CSS class:**
- Location: The inline `<style>` block near the top of `index.html` (currently around lines 100–280)
- Pattern: Define alongside related primitives; prefer a single, named utility over duplicating long Tailwind class strings

**New screenshot variant:**
- Location: New `screenshot-<variant>.mjs` at repo root
- Pattern: Mirror the existing scripts — top-level `await`, Puppeteer launch with the same default flags, write to `temporary screenshots/screenshot-N-<label>.png`

**New brand asset:**
- Location: `brand_assets/` for raw brand identity assets, `Media/` for in-product content used inside the page
- Pattern: Reference relative path from `index.html` (e.g. `<img src="brand_assets/Superhuman-Core-Lockup-Heart-Wisteria.png">`)

**New Node dependency:**
- Add to `package.json` via `npm install <pkg>`; commit both `package.json` and `package-lock.json`
- Note: `package.json` says `"type": "commonjs"` but every script uses `.mjs` to opt into ESM per-file

## Special Directories

**node_modules/**
- Purpose: Puppeteer + transitive deps
- Source: `npm install`
- Committed: No (in `.gitignore`)

**temporary screenshots/**
- Purpose: Visual review output
- Source: `screenshot*.mjs` runs
- Committed: Was committed before `.gitignore` was added; new files now ignored. Existing 47 tracked files remain in git history until removed with `git rm --cached`.

**.planning/**
- Purpose: GSD artifacts (PROJECT.md, REQUIREMENTS.md, ROADMAP.md, codebase map)
- Source: GSD workflows
- Committed: Yes (default), per project config

---

*Structure analysis: 2026-05-08*
*Update when directory structure changes*
