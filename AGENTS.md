# scottleese.com — Project Context & Guardrails

## Overview
Unified Next.js 16 platform for **Scott Leese** (`https://www.scottleese.com`) built and managed by Ryan Walker.

## Deployment & Infrastructure
- **Deploy directly via Railway CLI (SKIP GITHUB unless explicitly asked):**
  `npm run build && railway up --detach`
- **Railway Project:** `Scott Leese` (`5ab3df58-ea65-4802-ae52-7af14a7a808a`)
- **Environment:** `production` (`04b44b31-f22f-4663-93c4-2da1f55a429c`)
- **Service:** `scottleese-web` (`f1c64400-4ddc-474f-abd2-e45eb6e5fd41`)
- **Persistent Volume:** `scottleese-data` mounted at `/data` (5 GB) — stores `/data/slc-store.json` (all leads, Kabonk properties, custom essays, and live `/audit` video/calendar/webhook settings).
- **Admin Password Gate (`src/middleware.ts` & `src/lib/adminAuth.ts`):** Public site (`/`, `/audit`, `/advisory`, `/talent`, `/privacy-policy`, etc.) is open without password friction; `/admin`, `/api/admin`, and `/api/meta/*` require an HMAC-SHA256 signed `HttpOnly` cookie (`slc_admin_session`, backed by `ADMIN_SESSION_SECRET` in Railway; passcode configured via `ADMIN_PASSWORD` / `SITE_PASSWORD` or fallback `scott2026` on `/unlock`).
- **Meta Business Infrastructure (Isolated Portfolio — Zero Secret Tokens Stored in Code):**
  - **Business Portfolio:** `Scott Leese Consulting` (`business_id: 1198930274593585`)
  - **Primary Facebook Page:** `Scott Leese Consulting` (`page_id: 738101376052696`, `https://www.facebook.com/scottleeseconsulting`)
  - **Ad Account:** `Scott Leese Consulting` (`act_1832940871362569`, USD, `America/Chicago`, Ads MCP Server `7 of 7` actions enabled)
  - **Dataset / Pixel:** `scottleese.com` (`2026271464706391`, Automatic Advanced Matching ON, Direct CAPI + Dataset Quality API wired in Railway env vars)
  - **Verified Domain:** `scottleese.com` (`domain_id: 1651474933104052`, Verified via `<meta name="facebook-domain-verification">` in `src/app/layout.tsx`, connected to Page `738101376052696`)
  - **Custom Audiences (Live):** `SLC - All Website Visitors (180d)`, `SLC - High-Intent Visitors (30d)`, `SLC - /audit Landing Visitors (30d)`, `SLC - Facebook Page Engagers (365d)`
  - **Draft Campaigns (`PAUSED`):** Cold Acquisition `120250225786430372` (`SLC | Cold | GTM & RevOps Advisory | CBO`, `$100/day`) & Warm Retargeting `120250225856000372` (`SLC | Warm Retargeting | Proof & Case Studies | CBO`, `$25/day`)

## Strict Content & Brand Rules
1. **Never invent offerings or pricing.** Stick strictly to how Scott actually monetizes:
   - **Advisory & RevOps (`/advisory`):** Starter (`$3K/mo`, 3-mo min), RevOps with JM Wilke (`$5K/mo`, 3-mo min), Complete (`$10K/mo`, 6-mo min).
   - **Recruiting (`/talent`):** Always labeled **"Recruiting"** (never "The SLC Talent Bench").
   - **Surf & Sales (`/events`):** `$3,950` shared / `$4,950` private (`$2,500` deposit), `/talk-track` L&D justification, and official sponsorship tiers (`$45K` Big Wave Legend, `$30K` Pipeline Charger, `$15K` Local Shredder). No invented corporate buyout packages.
   - **Real Estate (`/kabonk`):** Multi-state rental holdings across TX, IL, and CA (do not invent fake street addresses).
2. **Defunct / Off-Brand Entities — NEVER Mention Anywhere:**
   - **GTM United** (shut down — keep completely off the site).
   - **GetBrokerOS.ai** (shut down — keep completely off the site).
   - **Thursday Night Sales (TNS)** (no longer active — keep completely off the site).
   - **The Good Dog Co. & Sands Landscape** (distracting non-core side ventures — keep off the site).
3. **Voice & Design Aesthetic:**
   - Warm `#fcfaf8` paper-matte editorial serif aesthetic (`Newsreader` + `Inter`).
   - **Zero ClickFunnels / internet-marketing hype.** Scott's real voice is blunt, understated, operator-first, and anti-guru. Use social proof quietly and in context—never red infomercial banners or undifferentiated video walls.
4. **Paid Acquisition & Meta CAPI (`/audit` & `/admin` Tab 08):**
   - `/audit` is the clean executive briefing landing page (no password gate, deduplicated browser Pixel + Server-Side Meta CAPI `Lead` / `QualifiedLead` / `Schedule` / `Purchase`).
   - Live Video URL, Calendar URL, and Slack/Zapier Webhook URL are editable live in `/admin` Tab 08 (`08. Paid Ads & CAPI`) with zero redeploy.
   - Ad ops run via Antigravity + Meta's official Ads MCP (`mcp.facebook.com/ads`) with all newly created ads starting `PAUSED`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
