# Cloudflare: tunnel + edge settings

The server opens **no inbound ports**. `cloudflared` (a service in `docker-compose.yml`)
dials out to Cloudflare, and Cloudflare sends visitor traffic back down that tunnel to
`gateway:8080`.

```
Visitor ─HTTPS─► Cloudflare edge ─tunnel─► cloudflared ─► gateway:8080 ─► web:8080
```

## 1. Put the domain on Cloudflare

Same as Portfolio's `docs/connecting_domain_cloudflare.md`: add the site (Free plan),
then change the nameservers at the registrar to the two Cloudflare gives you.

## 2. Create the tunnel (remotely managed)

1. Zero Trust dashboard → **Networks → Tunnels → Create a tunnel** → type *Cloudflared*.
2. Name it `zailabs`. On the *Install connector* step, copy the **token** only
   (the long string after `--token`). Don't run the install command; Docker runs cloudflared.
3. Put it in the server's `.env` as `TUNNEL_TOKEN=...` (see `.env.example`).
4. **Public hostnames** for the tunnel. Each one points at the gateway service on the compose network:

   | Subdomain | Domain | Service |
   |---|---|---|
   | *(empty)* | zailabs.studio | `HTTP` → `gateway:8080` |
   | `www` | zailabs.studio | `HTTP` → `gateway:8080` |
   | `*` | zailabs.studio | `HTTP` → `gateway:8080` (Phase 4, template demos) |

   The dashboard creates the DNS CNAMEs for the apex and `www`. For the wildcard, add the
   DNS record yourself: `CNAME * → <tunnel-id>.cfargotunnel.com` (proxied).

5. Start it on the server:

   ```bash
   docker compose up -d
   docker compose logs -f cloudflared   # expect "Registered tunnel connection"
   ```

## 3. Edge settings checklist (dashboard)

The tunnel already encrypts Cloudflare → server traffic. The settings below harden the visitor side.

- **SSL/TLS** → mode *Full*; *Always Use HTTPS* on; *Minimum TLS* 1.2; *TLS 1.3* on.
- **HSTS**: enable once HTTPS is verified (max-age 6 months). Add `includeSubDomains`
  only after every subdomain (demos) serves HTTPS correctly.
- **Speed**: HTTP/3 on, Early Hints on, Brotli (default).
- **Security**: Bot Fight Mode on; WAF free managed ruleset on; one rate-limiting rule
  (e.g. > 100 requests / 10 s per IP → block 1 min).
- **Caching** (Phase 5): Cache Rule "cache everything" for `zailabs.studio` HTML with a short
  edge TTL; the deploy job purges the cache after each release.
- **Analytics**: Web Analytics (cookieless) on for the zone.
- **DNS**: DNSSEC on, with its DS record added at Hostinger; CAA record limiting issuers.
- **Email routing** (optional): `hello@zailabs.studio` → the Gmail inbox.

## Why the gateway trusts `CF-Connecting-IP`

Every request reaches nginx from the cloudflared container, so `$remote_addr` would be
the same for all visitors. `nginx/nginx.conf` restores the real visitor IP from
`CF-Connecting-IP`, trusting it **only** from the private compose subnet
(`10.203.30.0/24`). Rate limits and logs are therefore per real visitor. That is safe because
nothing outside the compose network can reach the gateway.
