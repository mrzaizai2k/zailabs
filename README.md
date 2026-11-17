# ZaiLabs

Website for **ZaiLabs**: web, automation and AI for small Vietnamese shops.
Production site: `https://zailabs.vn`, with template demos on subdomains later (`quan-an.zailabs.vn`, …).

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
apps/web/            zailabs.vn (the main site)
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
curl -H 'Host: zailabs.vn' http://127.0.0.1:8088/dich-vu
```

The gateway routes by `Host`, so send `Host: zailabs.vn` (or map it in your hosts file).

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
- Confirm the domain (`DOMAIN` / `VITE_SITE_URL`, default `zailabs.vn`)
