# ZaiLabs

Website for **ZaiLabs**: web, automation and AI for small Vietnamese shops.
Production site: `https://zailabs.studio`, with template demos on subdomains later (`quan-an.zailabs.studio`, …).

- **Plan:** [`docs/plan.md`](docs/plan.md) (phases 0–7, decisions, verification)
- **Design reference:** [`docs/design/zailabs-website-tabs.html`](docs/design/zailabs-website-tabs.html)

## Stack

| Layer | Choice |
|---|---|
| App | React 19 + React Router v8 (framework mode) + Vite + TypeScript |
| Rendering | `ssr: false` + `prerender`: every page is static HTML at build time; no Node server in production |
| Styling | CSS Modules + design tokens (`apps/web/app/styles/tokens.css`), self-hosted Be Vietnam Pro |
| Serving | nginx (unprivileged) per app, behind an nginx **gateway** (host routing, rate limits) |
| Edge | Cloudflare Tunnel (`cloudflared` container): no open ports on the server |

## Layout

```
apps/web/            zailabs.studio (the main site)
  app/
    routes.ts        routes generated from i18n/route-table.ts
    i18n/            route table (vi/en slugs), locale helpers
    content/vi/      all page copy (typed; EN arrives in Phase 2)
    components/      ui/ (design system), layout/ (header, footer, contact), sections/
    seo/             <title>/description/canonical/OG builder
    config/site.ts   business facts: phone, Zalo, email, links (single source)
  scripts/           sitemap/robots generation, build-output checks
  nginx.conf         static server config baked into the web image
nginx/               gateway image (templates use ${DOMAIN})
cloudflare/          tunnel + dashboard setup
docker-compose.yml        production stack (no host ports)
docker-compose.local.yml  local override: gateway on 127.0.0.1:8088, no tunnel
```

## Develop

Requires Node 24 (`nvm use` reads `.nvmrc`).

```bash
cd apps/web
npm ci
npm run dev          # http://localhost:5173
```

Before pushing, run the same checks as CI (typecheck → prerender → HTML checks):

```bash
npm run verify
```

### Edit content

All copy lives in `apps/web/app/content/vi/*.ts`. In headline strings, `[brackets]` mark
the part that gets the lime highlighter, e.g. `l2: "làm [nhanh, giá nhỏ]"`.
Phone, Zalo, email and social links live only in `apps/web/app/config/site.ts`.

## Run the production stack locally

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build
curl -H 'Host: zailabs.studio' http://127.0.0.1:8088/dich-vu
```

The gateway routes by `Host`, so send `Host: zailabs.studio` (or map it in your hosts file).

## V1: run on the PC + laptop

Until there are paying customers, the sites run on Bảo's PC (main) and laptop (backup + dev),
reached only through one Cloudflare Tunnel. Both machines run the same stack and are two
connectors of the same tunnel. Architecture: see the SAD doc (V1 section).

One-time, in the Cloudflare dashboard:
1. `zailabs.studio` zone is **Active** (nameservers moved to Cloudflare).
2. Create one tunnel; public hostnames `zailabs.studio`, `www`, `*` → `HTTP gateway:8080`,
   plus a proxied `CNAME * → <tunnel-id>.cfargotunnel.com` (see [`cloudflare/README.md`](cloudflare/README.md)).
3. Web Analytics (cookieless) for `zailabs.studio`; add the domain to Google Search Console.

On each machine:

```bash
cp .env.example .env         # DOMAIN=zailabs.studio, the SAME TUNNEL_TOKEN on both machines
scripts/v1-up.sh             # zailabs + every repo in clients.list, tunnel on
```

- Add a customer/demo site: add its repo path to `clients.list`, then run `scripts/v1-up.sh` on **both** machines.
  A machine missing a site answers 404 for part of the traffic.
- Windows: start Docker Desktop on login (Settings → General) and turn off sleep on the PC.
- Coding on the laptop: run `scripts/v1-up.sh --local` there, so visitors never hit a half-done build.
- Uptime: a free UptimeRobot / Better Stack check on `https://zailabs.studio`, `https://sunny-homestay.zailabs.studio` and `https://nhacocay.zailabs.studio`.
- Demo card images: `apps/web/scripts/shoot-demos.mjs`; link-preview image: `apps/web/scripts/make-og.mjs`.

V2 (paid customers on Cloudflare Workers + R2, admin web, VPS for payments/DB/AI) is planned in
the SAD doc and [`docs/hosting-plan.md`](docs/hosting-plan.md).

## Deploy (server)

```bash
cp .env.example .env    # set DOMAIN and TUNNEL_TOKEN
docker compose up -d --build
```

See [`cloudflare/README.md`](cloudflare/README.md) for the tunnel and dashboard settings.
CI/CD with images on GHCR and a self-hosted runner deploy is Phase 5 in the plan.

## Before launch (open items)

- Prices: `apps/web/app/content/vi/pricing.ts` (`price: null` renders a visible placeholder)
- Privacy page text is a draft: `apps/web/app/content/vi/privacy.ts`
- Confirm the domain (`DOMAIN` / `VITE_SITE_URL`, default `zailabs.studio`)
