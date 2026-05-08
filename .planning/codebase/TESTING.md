# Testing Patterns

**Analysis Date:** 2026-05-08

## Test Framework

**Runner:**
- **None.** No Jest, Vitest, Mocha, Playwright, Cypress, or other test runner is installed.
- `package.json:scripts.test` still holds the npm-init default: `"echo \"Error: no test specified\" && exit 1"`.

**Assertion Library:**
- N/A

**Run Commands:**
- N/A — there is no automated test suite to run.

## Verification Approach

This project verifies changes through **manual screenshot-based visual review**, not automated tests. The mandate is documented in `CLAUDE.md` ("Screenshot Workflow") and is enforced by the contributor running it.

The workflow is:

```bash
# 1. Start the local dev server (serves the repo root at http://localhost:3000)
node serve.mjs

# 2. Capture a screenshot of the site
node screenshot.mjs http://localhost:3000

# 2a. With a label suffix
node screenshot.mjs http://localhost:3000 hero-v2

# 2b. Scroll to a specific section before capturing
node screenshot-section.mjs http://localhost:3000 playbooks

# 2c. Capture a clipped region only
node screenshot-clip.mjs http://localhost:3000

# 2d. Capture an interactive state (e.g. open dropdown)
node screenshot-dropdown.mjs http://localhost:3000

# 3. Review the saved PNG in temporary screenshots/ and compare against the reference
```

Screenshots are written to `temporary screenshots/screenshot-N[-label].png` with N auto-incrementing, never overwriting prior captures (currently 47 captures on disk).

`CLAUDE.md` requires at least **two comparison rounds** when matching a reference: screenshot, compare with specifics ("heading is 32px but reference shows ~24px"), fix, re-screenshot, compare again, repeat until no visible mismatches remain.

## Puppeteer Configuration

The four screenshot scripts share these defaults:

- **Browser:** `puppeteer` v24.43.0 (caret-locked) — bundled headless Chromium
- **Headless mode:** `'new'` (Chromium's modern headless implementation)
- **Viewport:** 1440 × 900 at default `deviceScaleFactor: 1`
- **Navigation:** `waitUntil: 'networkidle0'`, 30-second timeout
- **Sandbox:** disabled (`--no-sandbox`, `--disable-setuid-sandbox`) to allow root and CI environments
- **Source files:** `screenshot.mjs`, `screenshot-section.mjs`, `screenshot-clip.mjs`, `screenshot-dropdown.mjs`

There is **no shared helper module** for Puppeteer launch — each script duplicates the boilerplate inline. This is intentional: the duplication is small and each tool varies in what it does after page load (full capture vs scroll vs clip vs interaction).

## Coverage

- **Coverage of automated tests:** 0% (no tests).
- **Coverage of visual review:** every PR is screenshot-reviewed; the comparison is whatever the human/Claude judges. There is no programmatic gate.

## What Is **Not** Tested

- **Cross-browser rendering** — only Chromium via Puppeteer is exercised
- **Accessibility** — no `axe-core`, `pa11y`, Lighthouse-CI, or manual screen-reader passes are wired in
- **Link integrity** — placeholder `href="#"` and external doc links are not validated automatically
- **Responsive breakpoints** — captures are 1440 × 900 only; mobile and tablet are not part of the screenshot workflow as currently scripted
- **Form submission** — the feedback form has no submit handler and no test
- **Performance** — no Lighthouse run, no bundle-size budget, no CDN load measurement

## Adding Tests in the Future (Recommendations)

If automated coverage is added later, the natural fits are:

- **Visual regression:** Playwright + a snapshot store (e.g. via Percy, Chromatic, or `playwright-test`'s built-in snapshots) to replace ad-hoc human comparison
- **Link checking:** A simple `lychee` or `linkinator` run over `index.html` in CI
- **Accessibility:** `axe-core` invoked from a Playwright test to catch obvious WCAG 2.1 issues

None of this is in scope today — `CLAUDE.md` explicitly avoids "improving" beyond the reference design, and the existing screenshot workflow has been sufficient for the current phase.

---

*Testing analysis: 2026-05-08*
*Update if/when an automated test suite is introduced*
