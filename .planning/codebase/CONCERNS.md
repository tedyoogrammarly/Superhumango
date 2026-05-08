# Codebase Concerns

**Analysis Date:** 2026-05-08

This is a small, intentionally-simple landing page. Most "concerns" below are deliberate prototype trade-offs that become real risks only if/when this site is hosted publicly or maintained long-term. They are flagged so future planning phases can decide whether to address them.

## Tech Debt

**Tailwind via CDN in production:**
- Issue: `index.html` loads Tailwind from `https://cdn.tailwindcss.com` at runtime instead of building a purged CSS file
- File: `index.html` (the `<script src="…tailwindcss.com">` near the top)
- Why: Zero-build prototyping — no toolchain to maintain
- Impact: ~3MB of unused CSS shipped to every visitor; runtime JIT compilation adds a render-blocking step; production-mode warning visible in browser console
- Fix approach: Add a one-shot Tailwind CLI build (`npx tailwindcss -i input.css -o dist.css --minify`) and replace the CDN script with a local `<link>` once the design is locked

**Single 981-line `index.html`:**
- Issue: All HTML, all custom CSS (in one `<style>` block), and the Tailwind config (in an inline `<script>`) live in one file
- File: `index.html`
- Why: Matches `CLAUDE.md` rule "Single `index.html` file, all styles inline, unless user says otherwise"
- Impact: Diffs are noisy; sections cannot be reused; Find/Replace risk grows as the file grows
- Fix approach: Acceptable for now. If the file grows past ~1500 lines, consider extracting the `<style>` block to `styles.css` and using HTML includes via a small build (Eleventy, Astro static, or a Node templater)

**No build pipeline at all:**
- Issue: No bundling, no minification, no SRI hashes, no asset optimization
- Files: `package.json`, `index.html`
- Why: Simplicity for a prototype
- Impact: Everything served as-is; large brand assets ship at full size (see Performance)
- Fix approach: Add a tiny build only when this leaves the prototype phase

**Stale OS-specific paths in `CLAUDE.md`:**
- Issue: `CLAUDE.md` lines documenting Puppeteer install/cache locations reference `C:/Users/nateh/AppData/Local/Temp/puppeteer-test/` and `C:/Users/nateh/.cache/puppeteer/`
- File: `CLAUDE.md` (Screenshot Workflow section)
- Why: Was authored on a Windows machine; this repo is now on macOS (Darwin 25.4.0)
- Impact: New contributors are told to look in paths that don't exist on this machine. Puppeteer actually installs into `node_modules/puppeteer/.local-chromium` here.
- Fix approach: Edit `CLAUDE.md` to remove the Windows paths or replace with macOS-correct ones

## Known Bugs

**`temporary screenshots/` was tracked before being gitignored:**
- Symptoms: ~47 PNG files (multiple MB each) live in `git ls-files` output despite the gitignore entry
- Trigger: The gitignore rule `temporary screenshots/` was added after the screenshots had already been committed
- File: `.gitignore` (rule present), commit `d27f31c` (initial commit included screenshots)
- Workaround: New screenshots are correctly ignored — the leak only affects history
- Root cause: Order of operations — track-then-ignore does not retroactively remove files
- Fix: `git rm --cached -r "temporary screenshots/"` followed by a commit removes them from HEAD. The blobs remain in history; if cleanup of history is desired, use `git filter-repo` or BFG.

## Security Considerations

**Partner data in `.xlsx` (high sensitivity):**
- Risk: `Signed Partners per Region-2026-05-07-21-44-49.xlsx` (and a copy in `brand_assets/`) likely contains partner business information
- Files: `Signed Partners per Region-2026-05-07-21-44-49.xlsx`, `brand_assets/Signed Partners per Region-*.xlsx`
- Current mitigation: `.gitignore` blocks both via `Signed Partners per Region*.xlsx` and `brand_assets/Signed Partners per Region*.xlsx`. Verified with `git ls-files` — the files are **not currently tracked**.
- Recommendations:
  - Periodically re-verify with `git ls-files | grep -i 'Signed Partners'` after destructive operations
  - Avoid copying partner data into `brand_assets/` going forward — keep it in a separate, root-only location
  - If this file is ever accidentally committed, treat it as a leak: rotate access where applicable and follow `git filter-repo` to scrub history

**External CDN dependencies without SRI / CSP:**
- Risk: `index.html` loads scripts from `cdn.tailwindcss.com` and fonts from `fonts.googleapis.com` without subresource-integrity hashes or a Content-Security-Policy header
- File: `index.html` (CDN `<link>`/`<script>` tags near the top)
- Current mitigation: None. This is a localhost prototype — there is no public hosting yet.
- Recommendations: Add SRI hashes and a strict CSP only if/when this is deployed to a public origin. Not actionable while it is local-only.

**No HTTPS or production hosting policy:**
- Risk: There is no documented hosting target, no `vercel.json`/`netlify.toml`/Dockerfile, no environment story
- Current mitigation: Site only runs on `http://localhost:3000`
- Recommendations: When a deploy target is chosen, document it (`README.md` or `DEPLOY.md`) and lock down the headers there

## Performance

**Oversized brand assets shipped to the page:**
- Problem: `brand_assets/SuperhumanWebsite.png` is 8.3MB; `brand_assets/Superhuman_BrandStandards.png` is 5.9MB; `brand_assets/Superhuman_BrandStandards_0.5.pdf` is 13MB
- Files: `brand_assets/SuperhumanWebsite.png`, `brand_assets/Superhuman_BrandStandards.png`, `brand_assets/Superhuman_BrandStandards_0.5.pdf`
- Measurement: Total ~28MB across the three; not verified whether all three are actually referenced from `index.html`
- Cause: Original-quality reference assets dropped into the assets folder
- Improvement path: Audit which of these are linked in `index.html`. For images that are linked, generate optimized variants (WebP/AVIF, sized to actual render dimensions). For reference-only files (PDF, brand-standards screenshot), move them out of `brand_assets/` if they are not needed at runtime.

**Hero video is 7.8MB unoptimized MP4:**
- Problem: `Media/Superhuman_Go_UI_Animation_Header_2x_1.mp4` is ~7.8MB
- File: `Media/Superhuman_Go_UI_Animation_Header_2x_1.mp4`
- Cause: Single MP4 with no compression tier or poster fallback
- Improvement path: If shipping to the public, generate a WebM alternative, set `preload="metadata"`, supply a poster image, and consider a smaller mobile variant

**No image optimization for AVIFs:**
- Problem: `Architecture.avif` (28KB), `Connector.avif` (15KB), `SlackSchedule.avif` (27KB) — already small and well-formatted, but no JPEG/WebP fallbacks for browsers that lack AVIF support
- Files: `Media/Architecture.avif`, `Media/Connector.avif`, `Media/SlackSchedule.avif`
- Improvement path: Only matters once the audience is known. AVIF support is broad on modern browsers; defer until a deployment plan exists.

## Fragile Areas

**Stat numbers hardcoded across multiple sections:**
- File: `index.html`
- Why fragile: Stats like "168 signed partners across 38 countries" appear in the hero (`index.html:380`) and in nearby grid blocks (`index.html:402–425`). Changing the source-of-truth in one place leaves the others stale.
- Common failures: Number drift between hero, marquee strip, and stats grid
- Safe modification: Either pick one section as canonical and remove duplicates, or pull all stats from a single inline `<script>` block that injects them by ID
- Test coverage: None — visual review only

**Partner marquee duplication:**
- File: `index.html` (around lines 422–470)
- Why fragile: A marquee animation typically requires the partner list to be duplicated inline so the loop renders seamlessly
- Common failures: Add or remove a partner in one half but not the other → the loop shows a visible jump
- Safe modification: Treat both halves as a single unit — copy the entire list block from the canonical first half to the second half on every change
- Test coverage: None

**Inline SVG icons repeated:**
- File: `index.html`
- Why fragile: The same chevron / arrow / check SVGs appear inline in multiple places (nav, cards, list bullets); changing one icon requires hunting every occurrence
- Safe modification: Either accept the duplication for now, or define them once via `<symbol>` in a top-level `<svg>` and reference with `<use href="#icon">`
- Test coverage: None

## Scaling Limits

Not applicable — this is a static landing page. There is no backend, no database, no rate-limited API. CDN/hosting capacity becomes the only relevant axis once the site is deployed.

## Dependencies at Risk

**`puppeteer` ^24.43.0:**
- Risk: Caret range allows minor/patch updates including potentially breaking Chromium downloads
- File: `package.json`
- Impact: A `npm install` after a major Chromium revision could break local screenshots silently
- Migration plan: Pin to an exact version (`24.43.0`) once the screenshot workflow is stable. Already low risk because the dep is dev-only.

**No other npm dependencies.** The site itself ships nothing from npm.

## Missing Critical Features

**Feedback form has no backend:**
- Problem: `#feedback` section contains markup but no submit endpoint — the CTA `href="#"` is a placeholder
- File: `index.html` (around the feedback section, ~line 915+)
- Current workaround: Users cannot submit; the form is decorative
- Blocks: Any actual partner-feedback collection until a backend is wired up (Formspree, Tally, Slack webhook, etc.)
- Implementation complexity: Low if a third-party service is acceptable; medium if a custom endpoint is required

**Placeholder navigation links:**
- Problem: Several `href="#"` and TBD links in the document
- File: `index.html`
- Risk: Visitors clicking these get no feedback or end up at the top of the page
- Improvement path: Audit every `href="#"` and either remove the link, point it at a real anchor, or wire to the correct external doc

**No SEO / OpenGraph / Twitter Card metadata:**
- Problem: `<head>` lacks `<meta name="description">`, `og:*`, `twitter:*` tags, and a favicon (or a proper one)
- File: `index.html` (top `<head>`)
- Risk: Shared links in Slack/Twitter render badly; SEO crawlers see no signals
- Improvement path: Add a complete metadata block once a hosted URL exists

**No analytics or feedback funnel:**
- Problem: No analytics tag; no way to know what partners view
- File: `index.html`
- Improvement path: Add a privacy-respecting analytics tool (Plausible, Fathom) once there is a public deploy and a measurement plan

## Test Coverage Gaps

**No automated coverage of any kind.**

The project relies entirely on manual screenshot review (see `TESTING.md`). Specific gaps that matter:

- **Cross-browser rendering** — only Chromium via Puppeteer is exercised
- **Accessibility (WCAG 2.1)** — heading hierarchy, color contrast, focus order, alt text, keyboard navigation are unchecked
- **Link integrity** — `href="#"` placeholders and external doc links are not verified
- **Responsive breakpoints** — screenshot scripts capture 1440×900 only; mobile and tablet behavior is not part of the workflow
- **Hover / focus / dropdown states** — `screenshot-dropdown.mjs` exists for one interaction state; other states are not part of any check

Adding even a one-shot accessibility lint (`npx @axe-core/cli http://localhost:3000`) would be a low-cost catch for the most embarrassing failures.

---

*Concerns audit: 2026-05-08*
*Update as issues are fixed or new ones discovered*
