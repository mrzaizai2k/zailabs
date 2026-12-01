# ZaiLabs website — production build plan

## Context

You want a production company site for **ZaiLabs** (web, automation and AI for small Vietnamese shops), similar in purpose to ximitech.vn/en/.
- **Content and design** come from your mockup `zailabs-website-tabs.html`. It has 6 hash-tabs (Trang chủ, Dịch vụ, Web mẫu, Bảng giá, Về Zai, Hỏi đáp), the lime/ink "grid paper" look, a highlighter-stroke headline, and reveal-on-scroll.
- **Repo and deploy shape** follow `mrzaizai2k/Portfolio`: an app folder, `nginx/`, `cloudflare/`, `docs/`, `docker-compose.yml`, and GitHub Actions, running on your own server through a Cloudflare Tunnel.

Requirements from you:
- React.
- More animation, but still fast.
- Vietnamese + English at launch.
- Production-grade SEO and security.
- Subdomains that host live **template demo sites** (e.g. `quan-an.zailabs.studio`).

What Portfolio does that we must **not** copy:
- **CRA is client-side only.** Google gets an empty shell, and Zalo/Facebook link previews show nothing. CRA is also deprecated.
- **It has a 1.2 s artificial preloader**, which directly delays the largest paint (LCP).
- **Rate limiting is broken behind the tunnel.** nginx `limit_req` keys on `$binary_remote_addr`, which behind the tunnel is the *cloudflared container IP*. Every visitor shares one 10 r/s bucket, and real IPs are lost from the logs.
- **nginx publishes `80:80` on the host.** With a tunnel this exposure isn't needed.
- **A Node `serve` container serves static files.** nginx can do this with fewer moving parts.
- **Bootstrap + tsParticles add weight** that we don't need.

Assumed domain: **zailabs.studio**. It is one config value (`SITE_URL`), so it's easy to change.

---

## Key decisions

| Area | Decision | Why |
|---|---|---|
| Framework | **React Router v7 (framework mode) + Vite + TypeScript**, `ssr:false` + `prerender` for every route | You already use react-router. Each URL becomes real static HTML, which helps SEO, social previews and first paint. There's no Node server in production. |
| Styling | CSS Modules + one `tokens.css` (the mockup's CSS variables) | Zero runtime cost, and the mockup CSS ports almost 1:1. No Bootstrap or Tailwind. |
| Animation | CSS + a tiny `useInView` hook for ~80% of effects. **Motion** (`motion/react`, `LazyMotion` + `m`, features loaded async) for orchestrated hero sequences. Native **View Transitions** (`<Link viewTransition>`) between pages. | This gives rich motion without blocking first paint. Heavy effects never sit in the LCP path. |
| i18n | VI at root and EN under `/en/`, with **localized slugs**. Content lives in typed TS modules, with no i18n runtime library. | Fast (no runtime), and TypeScript enforces EN/VI key parity. The route table drives hreflang and the sitemap. |
| Fonts | Self-hosted Be Vietnam Pro woff2 (vietnamese + latin subsets), 4 weights, the heading weight preloaded | No third-party request. Less CLS. |
| Analytics | Cloudflare Web Analytics (cookieless) + Search Console. Umami later if you need Zalo/phone click events. | No cookie banner and ~0 KB of JS. |
| Repo | `apps/web` (zailabs.studio) + `apps/demos` (*.zailabs.studio) as independent apps (no workspaces). Infra folders the same as in Portfolio. | Each subdomain builds and deploys on its own. Familiar layout. |
| Customer sites | **One repo per customer** (e.g. `mrzaizai2k/sunny-homestay`), never inside this repo. Each runs as container `client-<slug>` on the shared `zailabs-edge` network; the gateway routes `<slug>.zailabs.studio` to it (`nginx/templates/sites/20-clients.conf.template`). | Real client data stays private and has its own lifecycle (pitch → live → handed over). A new customer needs no change here. |
| Hosting | Own server: Docker Compose → `gateway` nginx → per-app nginx containers, with `cloudflared` **as a compose service** (token tunnel) | Same model as Portfolio but reproducible. No inbound ports open on the server. |
| CI/CD | GitHub Actions: CI on PRs. On `main`, build images → GHCR, then a deploy job on a **self-hosted runner on the server** runs `compose pull && up -d`, then purges the Cloudflare cache. | Works behind the tunnel (outbound only). Rollback = previous image tag. |

---

## Target architecture

```
Visitor ──HTTPS──► Cloudflare edge (WAF, cache, Brotli, HTTP/3, HSTS)
                        │  (Cloudflare Tunnel, outbound from server)
                        ▼
                  cloudflared (container)
                        ▼
                  gateway  (nginx-unprivileged :8080)
                  - real client IP from CF-Connecting-IP
                  - per-IP rate limit, security headers, host routing
          ┌─────────────┼──────────────────────────────┐
  zailabs.studio       www.zailabs.studio → 301 apex     <slug>.zailabs.studio
     ▼                                                  ▼
   web  (nginx, static prerender)               demos (nginx, static; X-Robots-Tag: noindex)
                                                unknown slug → 404
```

---

## Repo structure

```
zailabs/
├── apps/
│   ├── web/                         # zailabs.studio  (≈ Portfolio "frontend/")
│   │   ├── app/
│   │   │   ├── root.tsx             # <html lang>, fonts, global CSS, analytics beacon
│   │   │   ├── routes.ts            # generated from i18n/route-table.ts (both locales)
│   │   │   ├── routes/              # home.tsx, services.tsx, templates.tsx, pricing.tsx,
│   │   │   │                        # about.tsx, faq.tsx, privacy.tsx, not-found.tsx
│   │   │   ├── components/
│   │   │   │   ├── layout/          # SiteHeader (desktop nav + mobile scroll nav), LanguageSwitcher,
│   │   │   │   │                    # Footer, ContactSection, FloatingContact
│   │   │   │   ├── ui/              # Button, Eyebrow, SectionTitle, Highlight, Card, CardGrid, Reveal, Logo
│   │   │   │   └── sections/        # Hero, PhoneMockup, SearchMock, PainCards, PricingModel, Steps,
│   │   │   │                        # Promise, AutomationFlow, Founder, FaqList, TemplateGrid
│   │   │   ├── content/{vi,en}/     # typed copy per page (home.ts, services.ts …) + types.ts
│   │   │   ├── i18n/                # route-table.ts, useLocale(), localizedPath(), hreflang helpers
│   │   │   ├── seo/                 # buildMeta(), jsonLd (Organization, WebSite, Service, FAQPage, Breadcrumb)
│   │   │   ├── config/site.ts       # SITE_URL, phone, Zalo, FB, email, address, socials (single NAP source)
│   │   │   ├── hooks/useInView.ts   # IntersectionObserver, respects reduced motion
│   │   │   └── styles/              # tokens.css, base.css (grid background, typography)
│   │   ├── public/                  # fonts/, og/, favicon set, robots.txt (generated)
│   │   ├── scripts/                 # gen-sitemap.ts, gen-csp-hashes.ts (post-build)
│   │   ├── tests/                   # Playwright e2e + axe; vitest unit
│   │   ├── react-router.config.ts   # ssr:false, prerender: allPaths()
│   │   ├── vite.config.ts, tsconfig.json, package.json
│   │   └── Dockerfile               # node build stage → nginx-unprivileged static stage
│   └── demos/                       # *.zailabs.studio template demos
│       ├── app/templates/           # quan-an/, toc-nail/, spa/, cay-canh/ (theme components)
│       ├── app/shops/*.json         # ShopConfig demo data (name, hours, menu, prices, map, zalo)
│       ├── app/engine/              # ShopConfig type + shared blocks (Menu, Hours, MapEmbed, CTA bar, DemoRibbon)
│       └── Dockerfile
├── nginx/
│   ├── Dockerfile
│   ├── nginx.conf                   # real_ip, rate limits, logging, gzip, server_tokens off
│   ├── conf.d/{apex.conf, www.conf, demos.conf, default.conf}
│   └── snippets/{security-headers.conf, csp.conf, proxy.conf}
├── cloudflare/README.md             # tunnel + dashboard settings checklist
├── docs/
│   ├── design/zailabs-website-tabs.html   # the mockup, kept as the design reference
│   ├── deploy.md, runbook.md (rebuild server, rollback), seo-checklist.md
├── .github/
│   ├── workflows/{ci.yml, deploy.yml}
│   └── dependabot.yml
├── docker-compose.yml               # prod: gateway, web, demos, cloudflared
├── docker-compose.local.yml         # local: publishes gateway on 127.0.0.1:8080, builds from source
├── .env.example                     # TUNNEL_TOKEN, IMAGE_TAG, CF_* (no secrets committed)
└── README.md
```

---

## Phases

### Phase 0: Foundations (walking skeleton deployed early) · ~1–2 days
1. Move the mockup to `docs/design/`. Scaffold `apps/web` with the React Router v7 framework template (TS). Set `ssr:false` + `prerender`.
2. Tooling: ESLint (flat config) + Prettier, `tsc --noEmit`, Vitest, Playwright. Add `.nvmrc` pinned to the current Node LTS. Use `npm ci` everywhere.
3. Write the minimal `Dockerfile` (multi-stage → `nginxinc/nginx-unprivileged`) and the gateway nginx. Set up `docker-compose.yml` with `cloudflared` running a token tunnel.
4. Deploy a "hello" page to zailabs.studio through the tunnel to prove the full path end to end. Confirm the prerendered `/404` + nginx `error_page 404` behavior here.
- **Exit:** `curl -s https://zailabs.studio/ | grep '<h1'` shows server-rendered content, and the server has no open inbound ports.

### Phase 1: Port the mockup into React (VI) · ~3–4 days
1. **Design system:** move `:root` variables into `styles/tokens.css`, and the grid background and typography into `base.css`. Map each mockup class to a component:
   - `.eyebrow` → `<Eyebrow num>`
   - `.big .l1/.l2` → `<SectionTitle line1 line2>`, where `[brackets]` in copy mark the `<Highlight>` span, so translators control placement
   - `.card / .cards.c2-4` → `<Card>/<CardGrid cols>`
   - `.rv` → `<Reveal>`
   - `.btn-*` → `<Button variant>`
2. **Hash tabs become real routes**, so each one is a separately indexable page: `/`, `/dich-vu`, `/web-mau`, `/bang-gia`, `/ve-zai`, `/hoi-dap`, `/chinh-sach-bao-mat`, plus 404. Desktop nav uses `NavLink` (active = white pill). The mobile scroll nav (active = lime) keeps the mockup behavior.
3. **Sections:** Hero (search mock + phone mockup + checklist), Pain cards, teaser cards, Services, Automation flow, Templates grid, Pricing model, Steps, Promise yes/no, Founder, FAQ, Contact (dark), Footer, Floating Zalo/phone.
   - The FAQ stays native `<details>`, so it needs no JS and its text is in the HTML.
4. **Single source of contact data:** `config/site.ts` feeds the contact rows, floating buttons, footer and JSON-LD.
5. All copy moves verbatim into `content/vi/*.ts`. The pricing placeholders `[giá – Bảo chốt]` stay flagged until you set prices.
- **Exit:** every route matches the mockup visually at 375 px and 1280 px, and works with JS disabled (content visible, links work).

### Phase 2: i18n (EN) + SEO layer · ~2–3 days
1. **Route table** (`i18n/route-table.ts`) is the single source for routes, nav, the language switcher, hreflang and the sitemap:

   | key | vi | en |
   |---|---|---|
   | home | `/` | `/en` |
   | services | `/dich-vu` | `/en/services` |
   | templates | `/web-mau` | `/en/templates` |
   | pricing | `/bang-gia` | `/en/pricing` |
   | about | `/ve-zai` | `/en/about` |
   | faq | `/hoi-dap` | `/en/faq` |
   | privacy | `/chinh-sach-bao-mat` | `/en/privacy` |

2. **Content:** `content/en/*.ts` uses `satisfies PageContent<…>`, so a missing EN key fails the build. I draft the EN copy and you approve it.
3. **Locale handling:**
   - `root.tsx` sets `<html lang>` from the matched route's locale.
   - `LanguageSwitcher` maps the current page key to the other locale's path.
   - There is no auto-redirect by browser language, because that is bad for crawlers. At most a dismissible hint.
4. **Per-route `meta`** via `seo/buildMeta()`:
   - unique `<title>` (≤ 60 chars) and description (≤ 155)
   - `canonical`
   - `alternate hreflang` for vi, en and x-default→vi
   - Open Graph + Twitter tags, `og:locale` and its alternates
5. **JSON-LD** (via `"script:ld+json"` meta):
   - `Organization` / `ProfessionalService` with NAP, `sameAs` (GitHub, LinkedIn, Facebook) and `areaServed`
   - `WebSite`
   - `Service` per service
   - `BreadcrumbList`
   - `FAQPage` on FAQ. This is valid markup, but Google now limits FAQ rich results, so don't expect stars.
6. **Build scripts:**
   - `gen-sitemap.ts` writes `sitemap.xml` with `xhtml:link` alternates for both locales.
   - `robots.txt` points to the sitemap.
   - Static OG images (1200×630, one per page per locale) go in `public/og/`.
7. **URL hygiene:** no trailing slash, enforced by an nginx 301. `www` → apex 301. One canonical host. The 404 page is prerendered with `noindex`.
- **Exit:** all 14 URLs pass the Playwright SEO assertions (title, description, canonical, hreflang pair, a single h1, valid JSON-LD). The sitemap lists exactly those URLs.

### Phase 3: Animation pass under a performance budget · ~2–3 days

**Animations to add** (all transform/opacity only):
1. **Hero:**
   - The h1 is painted **immediately**; only the highlighter sweeps in. It must never start at opacity 0, or LCP waits for the animation.
   - The search box types "cơm tấm gần đây", then the result card pops in.
   - Phone menu rows stagger in, then one price "flips" to show that the price list stays current.
   - Checklist items tick in one by one.
   - This sequence uses Motion, lazy-loaded after hydration.
2. **Section titles:** highlighter sweep on entering view (the existing CSS, triggered by `useInView`).
3. **Cards:**
   - Staggered reveal.
   - Pain cards: the "Zai làm" footer slides in after the card.
   - Hover lift (existing).
4. **Automation flow:** dots travel along the arrows (CSS keyframes).
5. **Steps:** a progress line draws as you scroll. Uses CSS scroll-driven animations (`animation-timeline: view()`) as progressive enhancement, with a static fallback.
6. **Template cards:** on hover, a tall demo screenshot scrolls inside the card.
7. **Page changes:** View Transitions API (cross-fade + headline morph). No-op where unsupported.
8. **Floating Zalo button:** a subtle pulse that stops after 3 cycles.

**Rules:**
- Hidden initial states apply only when `<html class="js">` is set, so there is no invisible content without JS.
- `prefers-reduced-motion` turns everything off.
- No preloader, no particles, no scroll-jacking.

**Budget (enforced by Lighthouse CI on mobile):**
- Performance ≥ 95; SEO, Accessibility and Best Practices = 100
- LCP ≤ 1.8 s, CLS ≤ 0.05, TBT ≤ 150 ms
- Initial JS ≤ 120 KB gzip per page
- Fonts: ≤ 1 preloaded file and ≤ 4 total

### Phase 4: Template demo subdomains · ~3–4 days
1. **`apps/demos` is a data-driven shop engine:**
   - The `ShopConfig` type covers name, tagline, hours, address, map, menu/price list, gallery, phone and Zalo.
   - There are 4 themes: quan-an, toc-nail, spa, cay-canh.
   - Each `shops/<slug>.json` is fictional demo data (e.g. Cơm Tấm Cô Ba).
   - This same engine later becomes the base for real client sites.
2. **One build, one container:** each demo is prerendered to `/<slug>/index.html` with shared hashed assets. Demos nginx maps `Host: <slug>.zailabs.studio` → `/srv/demos/<slug>/` using a strict `[a-z0-9-]+` regex. An unknown slug returns 404.
3. **Demos are clearly fictional:**
   - Each demo shows a visible "Web mẫu – ví dụ minh họa · làm bởi ZaiLabs" ribbon.
   - Responses carry `X-Robots-Tag: noindex`, so fake shops never get indexed or confused with real businesses, and they don't compete with the main domain.
4. **Link from the main site:** the Web mẫu page shows real screenshots (generated by a Playwright script) plus a "Xem demo" link to each subdomain.
- **Exit:** `quan-an.zailabs.studio` loads with a noindex header; `random.zailabs.studio` returns 404; `www` still 301s (exact `server_name` beats the regex).

### Phase 5: Production hardening (security, CI/CD) · ~2–3 days

**nginx gateway:**
- `real_ip_header CF-Connecting-IP` + `set_real_ip_from` the docker network. This fixes the Portfolio rate-limit bug.
- `limit_req` per real IP (e.g. 20 r/s, burst 40), plus `limit_conn`.
- `server_tokens off`; a `default_server` that returns 444; request size limits; JSON access logs.
- Security headers snippet:
  - `Content-Security-Policy`: `default-src 'self'`, script hashes generated by `gen-csp-hashes.ts` from the built HTML's inline scripts, img/font `'self' data:`, `connect-src` for the CF analytics beacon, `frame-src` for the Google Maps embed, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`
  - `X-Content-Type-Options nosniff`
  - `Referrer-Policy strict-origin-when-cross-origin`
  - `Permissions-Policy` (camera, mic and geolocation off)
  - `Cross-Origin-Opener-Policy same-origin`
- Caching: `/assets/*` gets `public, max-age=31536000, immutable`; HTML gets `no-cache`. gzip at origin; Cloudflare adds Brotli.

**Containers:**
- `nginx-unprivileged` images, `read_only: true` + tmpfs, `cap_drop: [ALL]`, `no-new-privileges`
- CPU/memory limits, healthchecks
- Log rotation (`max-size`), `restart: unless-stopped`
- No host ports in prod compose

**Cloudflare** (documented in `cloudflare/README.md`):
- **Tunnel public hostnames:** `zailabs.studio`, `www`, and `*.zailabs.studio` → `http://gateway:8080`, with a wildcard DNS CNAME to the tunnel. Universal SSL covers the apex and first-level wildcards.
- **TLS and HTTPS:** SSL mode Full, Always Use HTTPS, min TLS 1.2, TLS 1.3, HTTP/3, Early Hints.
- **HSTS:** start at 6 months; add `includeSubDomains` once the demos are verified.
- **Protection:** Bot Fight Mode, the free WAF managed rules, and 1 rate-limit rule.
- **Cache Rule:** cache HTML on `zailabs.studio` at the edge (fast TTFB from the HCM/Hanoi PoPs). The deploy purges it.
- **Domain extras:** DNSSEC if the .vn registrar supports DS records, CAA records, and Email Routing `hello@zailabs.studio` → Gmail.

**Server:**
- Firewall denies all inbound (the tunnel is outbound only). SSH by key, from LAN/Tailscale only.
- Unattended security upgrades.
- A dedicated deploy user.

**CI (`ci.yml`, on PRs and pushes):**
- `npm ci` → lint → typecheck → vitest → build web+demos → Playwright (e2e + axe + SEO assertions) against the built output → Lighthouse CI budgets
- `npm audit --audit-level=high`, gitleaks secret scan
- Dependabot for npm, Docker and Actions

**Deploy (`deploy.yml`, push to `main` only, `environment: production`):**
1. Build the 3 images, tagged with the git SHA, and push them to GHCR.
2. Run a Trivy scan (fail on CRITICAL).
3. A job on the self-hosted runner sets `IMAGE_TAG`, then runs `docker compose pull && up -d --remove-orphans`.
4. Smoke-curl the public URLs.
5. Purge the Cloudflare cache (`CF_API_TOKEN`, `CF_ZONE_ID` as secrets).
6. Rollback: redeploy the previous SHA (documented in `docs/runbook.md`).

**Runner safety:** fork PRs never run on the self-hosted runner (deploy is triggered only by `push` on main; require approval for outside contributors).

### Phase 6: Launch · ~1 day
1. Search Console (domain property) + Bing Webmaster: submit the sitemap and request indexing of the 14 URLs.
2. Google Business Profile for ZaiLabs, with NAP matching `config/site.ts`.
3. Uptime monitor from outside (UptimeRobot/Better Stack free) on zailabs.studio and one demo, alerting by email/Telegram.
4. **Content gates before go-live:**
   - real prices set (no `[giá – Bảo chốt]`)
   - EN copy approved
   - real template screenshots
   - privacy page written
   - OG images in place
5. **Legal/ops to check yourself** (I'm not certain these apply, so verify):
   - registering a .vn domain needs a VN registrar + ID
   - whether a services-with-prices site must be notified to Bộ Công Thương
   - Decree 13/2023 privacy notice wording

### Phase 7: After launch (not in the initial build)
- Blog (`/blog`, `/en/blog`) in MDX, prerendered, for local-SEO content (e.g. "làm web cho quán ăn giá rẻ").
- Case studies (`/du-an/:slug`) once you have real clients.
- Contact form with Cloudflare Turnstile + a small Worker → Google Sheet + Telegram/Zalo notification. This dogfoods your own automation service.
- Umami (self-hosted, cookieless) if you need Zalo/phone click tracking.

---

## Verification (end to end)
- **Local:**
  - `cd apps/web && npm run dev` while developing
  - `npm run build && npx playwright test` for the e2e, axe and SEO assertions
  - `npx lhci autorun` for budgets
- **HTML is really prerendered:** for every URL in `sitemap.xml`, `curl` returns 200 and the HTML contains the page's h1 text, canonical and both hreflang links. This is a Playwright test plus a CI script.
- **Stack locally:** `docker compose -f docker-compose.yml -f docker-compose.local.yml up --build`, then:
  - `curl -H 'Host: zailabs.studio' localhost:8080/dich-vu` → 200
  - `curl -I -H 'Host: quan-an.zailabs.studio' localhost:8080/` → 200 + `X-Robots-Tag: noindex`
  - `curl -I -H 'Host: random.zailabs.studio' localhost:8080/` → 404
  - `-H 'Host: www.zailabs.studio'` → 301
- **Rate limiting uses real IPs:** load-test with `hey` while sending a fixed `CF-Connecting-IP`. That IP gets 429s, while a different IP still gets 200s.
- **Production checks:**
  - securityheaders.com A, Mozilla Observatory ≥ B+ (A+ once CSP is tight), SSL Labs A+
  - PageSpeed Insights mobile ≥ 95 on `/` and `/en`
  - Rich Results Test / Schema validator are clean
  - Facebook Sharing Debugger shows the OG card, and a Zalo link preview tested by sending the URL to yourself
  - An external port scan of the server shows nothing open

## Open items needed from you
1. Confirm the domain (zailabs.studio?) and where it's registered.
2. Final prices for the two pricing cards.
3. Approve the EN copy I draft.
4. Real photos/screenshots for the templates, and the founder photo if wanted.
5. Server details (OS, whether it's the same box as Portfolio). If it's shared, both stacks sit behind one gateway, or each has its own tunnel.

## How execution starts after approval
I implement Phase 0 → Phase 1 in this repo first: skeleton plus a pixel-faithful VI port, all in local commits on a feature branch. Then I check in with you before i18n/SEO and animation. Infra steps that touch your Cloudflare account or server (tunnel token, DNS, runner) are documented for you to run, or done together. I won't do those on my own.
