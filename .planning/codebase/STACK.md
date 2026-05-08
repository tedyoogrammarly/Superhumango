# Technology Stack

**Analysis Date:** 2026-05-08

## Languages

**Primary:**
- HTML5 - Markup for the landing page (`index.html`)
- CSS3 - Styling via inline styles and Tailwind utilities
- JavaScript (ES2020+) - Minimal DOM interactions and animations via inline scripts

**Secondary:**
- Node.js JavaScript (CommonJS/ESM) - Development tooling (`serve.mjs`, `screenshot.mjs`, etc.)

## Runtime

**Environment:**
- Node.js v25.8.0 (via `node --version`)
- Browser runtime (modern Chrome/Chromium for web page rendering)

**Package Manager:**
- npm 11.11.0
- Lockfile: `package-lock.json` present

## Frameworks

**Core:**
- Tailwind CSS 4.x (via CDN `https://cdn.tailwindcss.com`) - Utility-first CSS framework with custom theme configuration

**Development/Tooling:**
- Puppeteer 24.43.0 - Headless Chrome automation for screenshot generation and testing

**Build/Dev:**
- Node.js built-in modules (`http`, `fs`, `path`) - No external build tool required
- `serve.mjs` - Custom HTTP server for local development

## Key Dependencies

**Critical:**
- Puppeteer 24.43.0 - Browser automation for screenshot tooling, screenshot comparison, and visual testing workflow

**Infrastructure:**
- None — this is a static single-page HTML application with no backend infrastructure

## Configuration

**Environment:**
- Project configuration via `CLAUDE.md` (project-specific rules)
- Puppeteer configuration: headless mode with `--no-sandbox` and `--disable-setuid-sandbox` flags
- Tailwind theme config defined inline in `<script>` tag in `index.html` (custom colors: `heart`, `mysteria`, `cloud` palettes; custom fonts: `Fraunces`, `Inter`, `JetBrains Mono`)

**Build:**
- No build step required; assets served directly from filesystem
- `serve.mjs` is the development server
- `screenshot.mjs` generates full-page screenshots at 1440x900 viewport
- `screenshot-clip.mjs`, `screenshot-section.mjs`, `screenshot-dropdown.mjs` - specialized screenshot helpers for specific page elements

## Platform Requirements

**Development:**
- Node.js 25.8.0+
- npm 11.11.0+
- Modern browser with ES2020 support (Chrome, Firefox, Safari)
- Puppeteer requires ~500MB+ disk space for browser binaries

**Production:**
- Web server to serve static HTML (can be any HTTP server)
- No runtime dependencies required for the page itself
- Browser support: Modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

## External CDN Dependencies

- **Tailwind CSS:** `https://cdn.tailwindcss.com` - CSS framework
- **Google Fonts:** `https://fonts.googleapis.com` - Font delivery (Fraunces, Inter, JetBrains Mono)

---

*Stack analysis: 2026-05-08*
