# External Integrations

**Analysis Date:** 2026-05-08

## APIs & External Services

**Superhuman Documentation Links:**
- Partner Onboarding & Implementation Playbook (`https://docs.superhuman.com/d/Superhuman-Go-Partner-Onboarding-Implementation-Playbook-Templat_dqQzluho15c/...`)
- Partner Demo Playbook (`https://docs.superhuman.com/d/_dO-_-NdKtUh/...`)
- Superhuman Docs Partner Playbook (`https://docs.superhuman.com/d/_dvIQ6B3Yyce/...`)
- Agent Platform Documentation (`https://docs.superhuman.com/d/Superhuman-Go-Agent-Platform_dj1nI85OEhD/...`)
- These are external links from the landing page, not API integrations.

**Third-Party Links:**
- Superhuman Signup (`https://superhuman.com/auth/signup?screen_hint=signup`)
- Grammarly Trust Center (`https://www.grammarly.com/trust`)
- Superhuman Agent Store (`https://superhuman.com/store/agents`)
- Superhuman Pricing (`https://superhuman.com/plans`)
- All links open in new tabs with `target="_blank" rel="noopener"`

## Data Storage

**Databases:** Not applicable — this is a static website with no backend

**File Storage:** Local filesystem only
- `brand_assets/` - Logo files and brand guidelines (PNG images, PDF)
- `Media/` - Product images and demo video
- `temporary screenshots/` - Generated screenshot output directory

**Caching:** Not applicable — no dynamic content or caching layer

## Authentication & Identity

**Auth Provider:** None — this is a public landing page with no authentication

## Monitoring & Observability

**Error Tracking:** Not detected

**Logs:** Browser console only (no structured logging infrastructure)
- Development logging via Node.js console in `serve.mjs` and screenshot helpers

## CI/CD & Deployment

**Hosting:** Not configured in this repository
- Instructions for deployment are not present
- Intended for static hosting (AWS S3, Netlify, Vercel, GitHub Pages, etc.)

**CI Pipeline:** Not detected
- No GitHub Actions, GitLab CI, or other CI configuration files present

## Environment Configuration

**Required env vars:** None required for the site itself

**Development env vars:**
- `VIEWPORT_ONLY` - Optional flag for Puppeteer screenshot tool (controls whether full page or viewport-only screenshot is taken, see `screenshot.mjs` line 31)

**Secrets location:** Not applicable — no secrets required

## Webhooks & Callbacks

**Incoming:** None

**Outgoing:** None

## Static Assets & CDN

**Content Delivery:**
- **Tailwind CSS:** Served via CDN at `https://cdn.tailwindcss.com` (script tag in `index.html` line 8)
- **Google Fonts:** Preconnected to `https://fonts.googleapis.com` and `https://fonts.gstatic.com`
  - Fonts loaded: Fraunces (weights 400-700, optical sizing 9-144), Inter (weights 400-900), JetBrains Mono (weights 400-500)
  - Font loading strategy: `display=swap` parameter ensures text displays immediately with system font fallback

**Local Images:**
- Brand assets stored in `brand_assets/` directory (PNG logos)
- Product demo images in `Media/` directory (AVIF format images and MP4 video)
- All images served from local filesystem, not CDN

## Forms & User Input

**No forms detected** — this is a informational/marketing landing page

- All buttons either navigate to external URLs or link to sections within the page
- No form submissions, email capture, or user data collection

## Tracking & Analytics

**No tracking detected** — no Google Analytics, Segment, Mixpanel, or other analytics platforms integrated

---

*Integration audit: 2026-05-08*
