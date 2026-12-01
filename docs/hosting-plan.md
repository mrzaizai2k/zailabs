# Hosting plan: zailabs.studio + ~5 demo sites on one cheap VPS

Goal: put `zailabs.studio` and about five customer demo sites (`sunny-homestay.zailabs.studio`, …) online:
- on a VPS, for **under 3,000,000 VND per year**
- with a **Vercel-like workflow**: push to GitHub → the site rebuilds and goes live; a web dashboard to see deploys and logs
- with **Cloudflare** in front (DNS, HTTPS, cache, protection), and no open web ports on the server

Prices were checked in November 2026 and change often. Confirm them on the provider's page before buying.
VND figures use roughly 1 EUR ≈ 30,000 VND and 1 USD ≈ 26,000 VND.

---

## 1. Recommendation in one table

| Piece | Choice | Cost per year |
|---|---|---|
| VPS | **Hetzner Cloud CX23**: 2 vCPU, 4 GB RAM, 40 GB disk, 20 TB traffic, Germany or Finland | €5.99/month with IPv4 ≈ €72 ≈ **2,160,000 VND** |
| Server backups (optional) | Hetzner automatic backups, +20% of the plan price | ≈ €13 ≈ 400,000 VND |
| "Vercel" layer | **Coolify** (open source, self-hosted on the VPS) | free |
| Edge | **Cloudflare free plan**: DNS, SSL, CDN cache, WAF, Tunnel, Access | free |
| Uptime alerts | UptimeRobot or Better Stack free tier | free |
| **Total** | | **≈ 2.2M VND** (≈ 2.6M with backups) |

The domain renewal at Hostinger is separate and not in this budget.

### Why these choices

- **4 GB of RAM is the real requirement.** Coolify's documented minimum is 2 cores / 2 GB RAM / 30 GB disk, but on its own it uses about 0.5–1 GB. A Node build of one of our sites peaks at about 1–1.5 GB. Most guides say 4 GB is the realistic size for running a few apps.
- **Hetzner gives 4 GB for the price others charge for 2 GB.** A 2 GB Vultr server in Singapore is about $10/month (≈ 3.1M VND/year), which is already over budget with half the RAM.
- **The distance to Germany doesn't matter much here.** Visitors reach Cloudflare's servers in Hanoi and Ho Chi Minh City, not the VPS directly. All our sites are static HTML plus hashed assets, so Cloudflare can serve most requests from its cache (see step 6.3). Only cache misses travel to Europe, which adds about 250 ms.
- **Coolify over Dokploy:** both give a Vercel-like dashboard. Coolify is more mature, has an official guide for Cloudflare Tunnel (including wildcard subdomains), supports GitHub auto-deploys and pull-request previews, and builds our existing Dockerfiles without changes.

### If Hetzner doesn't work for you

Hetzner sometimes asks new customers from outside the EU for ID verification, and occasionally refuses sign-ups. Fallbacks, in order:

1. **A Vietnamese VPS with 2–4 GB RAM** (for example AZDIGI, Vietnix or BKNS): about 150,000–250,000 VND/month, payable in VND, with low latency. Check that the plan has at least 2 GB RAM and real NVMe storage, and read reviews about network stability.
2. **Vultr or DigitalOcean in Singapore, 2 GB:** about $10–12/month. This is at the edge of the budget. Run builds in GitHub Actions instead of on the server (step 7.3) so 2 GB is enough.

Everything below works the same on any Ubuntu 24.04 VPS.

> **Side note (not a VPS):** every site we have today is static. Cloudflare Pages / Workers static assets could host all of them for free, with git-push deploys. A VPS is still the better base if ZaiLabs will also run automation tools, bots or APIs for customers (n8n, webhooks, AI backends). Those need a server, and they fit on the same CX23 later.

---

## 2. Target architecture

```
Visitor ─HTTPS─► Cloudflare edge (DNS, SSL, cache, WAF, rate limit, HSTS)
                      │  Cloudflare Tunnel (outbound connection from the VPS, no open ports)
                      ▼
               cloudflared  (on the VPS)
                      ▼
               Coolify proxy (Traefik, port 80, localhost only)
     ┌───────────┬───────────┼─────────────────┬──────────────────┐
 zailabs.studio   www → apex   sunny-homestay.…   <demo-2…5>.…   coolify.zailabs.studio
  (web app)  (Cloudflare   (sunny-homestay   (one app per     (dashboard, behind
              redirect)      repo)             repo)           Cloudflare Access)
```

- **One Coolify application per repo.** Each one builds that repo's existing `Dockerfile` (nginx-unprivileged serving prerendered HTML) and gets its domain in the Coolify UI.
- **TLS ends at Cloudflare.** The tunnel carries plain HTTP to Traefik on the same machine, so the server needs no certificates.
- **What happens to our own gateway:** in production, Coolify's proxy plus Cloudflare rules replace the nginx gateway in `zailabs/nginx/`. Each app's own `nginx.conf` still sets security headers, the 404 page, the trailing-slash redirect and noindex. The `docker-compose` files stay for running everything locally.

---

## 3. Domain: move DNS to Cloudflare (day 1, ~30 min + waiting)

1. In Cloudflare: **Add a domain** → `zailabs.studio` → Free plan. Cloudflare imports existing records. Review them: keep any MX/TXT records that email needs, and delete any old A records for hosting you no longer use.
2. Cloudflare shows two nameservers (e.g. `xxx.ns.cloudflare.com`).
3. In **Hostinger hPanel** → Domains → `zailabs.studio` → DNS / Nameservers → **Change nameservers** → *Use custom nameservers*, paste those two and remove Hostinger's. Turn DNSSEC off at Hostinger first.
   - The change usually takes effect within 1–24 hours.
4. Wait until Cloudflare shows the zone as **Active**. You can continue with sections 4–5 while waiting.
5. Turn on **DNSSEC** in Cloudflare then add its DS record in hPanel (Domains → DNSSEC). If it doesn't, leave DNSSEC off; a half-configured DNSSEC breaks the domain.

---

## 4. Buy and harden the VPS (day 1, ~1 hour)

1. **Create a Hetzner Cloud account** and a project named `zailabs`.
2. **Add your SSH public key.** Your WSL machine already has `~/.ssh/id_ed25519.pub`.
3. **Create the server:**
   - type CX23 (Cost-Optimized), location Falkenstein, Nuremberg or Helsinki
   - image Ubuntu 24.04
   - IPv4 + IPv6
   - your SSH key
   - name `zailabs-1`
   - optional: turn on Backups
4. **Hetzner Cloud Firewall** (free, applied before traffic reaches the server):
   - Inbound: allow **TCP 22 from your own IP only**. Nothing else; the web traffic comes in through the tunnel.
   - Outbound: allow all.
5. **First login**, as root:
   ```bash
   apt update && apt -y full-upgrade
   apt -y install unattended-upgrades fail2ban
   dpkg-reconfigure -plow unattended-upgrades
   # 2 GB swap: keeps builds from being killed when RAM is tight
   fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
   echo '/swapfile none swap sw 0 0' >> /etc/fstab
   timedatectl set-timezone Asia/Ho_Chi_Minh
   ```
6. **SSH:** in `/etc/ssh/sshd_config` set `PasswordAuthentication no` and `PermitRootLogin prohibit-password`, then `systemctl restart ssh`.

   Later you can drop the open port 22 completely by using Tailscale or Cloudflare Access for SSH. That's optional.

---

## 5. Install Coolify (day 1, ~20 min)

1. On the server:
   ```bash
   curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
   ```
   Read the script first if you prefer; it installs Docker and Coolify.
2. The dashboard listens on port 8000, but the firewall blocks it. Open it through an SSH tunnel from your PC:
   ```bash
   ssh -L 8000:localhost:8000 root@<server-ip>
   ```
   Then browse to `http://localhost:8000` and **create the admin account immediately**. The first person to open the page becomes admin.
3. **Settings → Server:**
   - limit concurrent builds to **1** (protects the 4 GB of RAM)
   - turn on **Docker cleanup** (old images fill the 40 GB disk)
   - set the timezone
4. **Settings → Notifications:** add **Telegram** or email, so failed deploys and an unreachable server reach your phone.

---

## 6. Cloudflare Tunnel + Cloudflare settings (day 1–2, ~1 hour)

### 6.1 Tunnel

1. Go to Cloudflare **Zero Trust → Networks → Tunnels → Create tunnel** (type Cloudflared), named `zailabs-1`.
2. Install the connector on the server, using the `cloudflared` install command shown for Debian/Ubuntu. It runs as a system service and connects outbound only.
3. **Public hostnames.** All three point to `http://localhost:80` (Coolify's Traefik):

   | Hostname | Service |
   |---|---|
   | `zailabs.studio` | `http://localhost:80` |
   | `www.zailabs.studio` | `http://localhost:80` |
   | `*.zailabs.studio` | `http://localhost:80` |

   The wildcard covers every demo and `coolify.zailabs.studio`. A new demo needs **no DNS or tunnel change**, only a domain in Coolify.
4. Cloudflare creates the proxied CNAME records for you. Check that `*` and `@` show as **Proxied** (orange cloud).
5. **In Coolify, enter domains with `http://`**, for example `http://sunny-homestay.zailabs.studio`. Cloudflare already provides HTTPS. An `https://` domain in Coolify makes Traefik try its own certificates and redirects, which causes redirect loops behind a tunnel.

### 6.2 SSL/TLS and security (one-time)

- **SSL/TLS:**
  - mode Full
  - Always Use HTTPS: on
  - Minimum TLS 1.2, TLS 1.3 on
  - Automatic HTTPS Rewrites: on
- **Certificates:** the free Universal SSL covers `zailabs.studio` and `*.zailabs.studio`, one level only. So demo names must be **one level**: `sunny-homestay.zailabs.studio` works, while `sunny.demo.zailabs.studio` would need a paid certificate.
- **HSTS:** turn it on after everything works for a week. Start with a 6-month max-age, and add `includeSubDomains` once all demos are confirmed on HTTPS.
- **Security:**
  - Bot Fight Mode on
  - the free managed WAF rules on
  - one **rate-limiting rule**, e.g. more than 100 requests per 10 s from one IP → block for 1 minute. This replaces the per-IP limit our nginx gateway did.
- **Redirect rule:** `www.zailabs.studio/*` → `https://zailabs.studio/${1}`, 301, keeping the query string. This replaces the gateway's www redirect.
- **Email Routing (optional, free):** `hello@zailabs.studio` → your Gmail.

### 6.3 Cache: fast in Vietnam even though the server is in Europe

- **`/assets/*`:** content-hashed files. Our nginx already sends `immutable`, so Cloudflare caches them by default.
- **Cache Rule for the HTML pages:**
  - Hostname ends with `zailabs.studio` and the URI doesn't start with `/cdn-cgi` → **Eligible for cache**
  - **Edge TTL:** 2 hours
  - **Browser TTL:** respect the origin (`no-cache`)

  Cloudflare's Vietnam servers then answer almost every request without reaching Germany.
- **After each deploy, purge the cache** of that host, either by a Coolify post-deploy webhook or the GitHub Action in 7.3. Until that's automated, the 2-hour edge TTL is the most a visitor could see an old page.
- **Speed settings:** Brotli is on by default. Turn on **HTTP/3** and **Early Hints**. Leave **Rocket Loader off**, because it breaks React hydration.

### 6.4 Protect the Coolify dashboard

1. In Coolify **Settings → Instance**, set the instance domain to `http://coolify.zailabs.studio`.
2. Go to Cloudflare **Zero Trust → Access → Applications → Self-hosted** and add `coolify.zailabs.studio`. Policy: allow your email only, with a one-time PIN by email. Free for up to 50 users.

   Now nobody can even reach the Coolify login page without passing Cloudflare Access first.
3. After that, the SSH tunnel to port 8000 is no longer needed.

---

## 7. Deploy the sites (day 2, ~1–2 hours)

### 7.1 Connect GitHub

Go to Coolify → **Sources → GitHub App** and install the app on `mrzaizai2k`, giving it access to the repos you choose (zailabs, sunny-homestay, and future demos). Private repos work.

This is what makes it like Vercel: **a push to `main` triggers a build and deploy**, and the dashboard shows the build log, history and a one-click rollback.

### 7.2 One Coolify application per site

Create a project `zailabs` → environment `production`, then add each app:

| App | Repo / branch | Build | Domain(s) in Coolify | Build variables |
|---|---|---|---|---|
| zailabs.studio | `zailabs` / `main` | Dockerfile, base directory `/apps/web` | `http://zailabs.studio,http://www.zailabs.studio` | `VITE_SITE_URL=https://zailabs.studio` |
| Sunny Homestay | `sunny-homestay` / `main` | Dockerfile, base directory `/` | `http://sunny-homestay.zailabs.studio` | `VITE_SITE_URL=https://sunny-homestay.zailabs.studio`, `VITE_ZAILABS_URL=https://zailabs.studio`, `VITE_NOINDEX=true`, `VITE_DEMO=true` |
| Nhà Có Cây | `nhacocay` / `main` | Dockerfile, base directory `/` | `http://nhacocay.zailabs.studio` | `VITE_SITE_URL=https://nhacocay.zailabs.studio`, `VITE_ZAILABS_URL=https://zailabs.studio`, `VITE_NOINDEX=true`, `VITE_DEMO=true` |
| Demo 2–5 | its repo / `main` | Dockerfile | `http://<slug>.zailabs.studio` | same pattern |

For every app:
- **Port:** set the exposed port to **8080**, which our nginx-unprivileged images listen on.
- **Build variables:** tick "Build variable" for every `VITE_*` value. Vite bakes them in at build time, so a runtime-only variable has no effect.
- **Health check:** path `/healthz`. Our nginx already answers it.
- **Turn on "Auto deploy" on push.**
- **Optional preview deployments for pull requests:** use a one-level pattern such as `http://pr{{pr_id}}-sunny.zailabs.studio` so the free certificate covers it.

Adding demo number 6 later takes about 5 minutes: new repo from the Sunny template, then a new Coolify app with domain `http://<slug>.zailabs.studio`, then push. No DNS, tunnel or gateway change.

### 7.3 Option: build in GitHub Actions instead of on the VPS

Use this if builds make the server slow, or if you end up on a 2 GB VPS:

- GitHub Actions (free for these repos) builds the image and pushes it to **GHCR**, tagged with the git SHA.
- In Coolify, the app type becomes **Docker image** (`ghcr.io/mrzaizai2k/sunny-homestay:<sha>`) instead of Dockerfile.
- The workflow calls Coolify's **deploy webhook**, using a Coolify API token stored as a GitHub secret.
- The same workflow purges the Cloudflare cache for that hostname, using a Cloudflare API token with only the "Cache Purge" permission plus the zone ID.

Start with on-server builds, which are simpler, and switch only if needed.

---

## 8. Code changes needed in our repos (small)

| Repo | Change | Why |
|---|---|---|
| zailabs | Set `DOMAIN` / `VITE_SITE_URL` to the real domain if it isn't `zailabs.studio`. Nothing else for the web app | `clientSiteUrl()` already derives `https://<slug>.zailabs.studio` from `VITE_SITE_URL` |
| zailabs | Document in `README.md` and `docs/plan.md` that production uses Coolify + Cloudflare Tunnel, and that `docker-compose*.yml` + `nginx/` are for local runs | Avoids confusion later |
| zailabs | Optional: `.github/workflows/deploy.yml` for the build-in-Actions route (7.3) and cache purge | Only if 7.3 is used |
| sunny-homestay (and each demo) | Nothing. The Dockerfile, build args and `/healthz` already fit | |
| every repo | Keep CI (`ci.yml`) as the gate. Protect `main` on GitHub so only green PRs merge, because a merge deploys | Prevents broken deploys |

Merge the current branches first: `feat/web-foundation` → `feat/client-subdomains` into zailabs `main`, and `feat/react-rebuild` into sunny-homestay `main`.

---

## 9. Monitoring, backups, upkeep

- **Uptime:** UptimeRobot or Better Stack free, checking `https://zailabs.studio` and one demo every 5 minutes, with alerts to email or Telegram.
- **Coolify notifications:** deploy failed / server unreachable, sent to Telegram.
- **Backups:**
  - The site code lives in GitHub and the images can be rebuilt, so the server holds almost nothing unique.
  - The one thing worth backing up is Coolify's own settings. Either use Hetzner Backups (≈ 400k VND/year), or take a manual **Hetzner snapshot** before big changes (a few cents per month).
- **Upkeep, about 15 min/month:**
  - apply Coolify updates from the dashboard
  - glance at disk usage (`df -h`, which should stay under 70%)
  - security updates install automatically (unattended-upgrades)
- **Rough capacity:**

  | Component | RAM |
  |---|---|
  | Coolify + Traefik + its database | ~1 GB |
  | Each static site (nginx) | ~10–20 MB |
  | One build at a time | ~1–1.5 GB peak |

  Six sites fit comfortably in 4 GB. Disk is about 6 × 70 MB images plus build cache, inside 40 GB with cleanup on. Traffic: 20 TB/month is far beyond what these sites will use, especially behind the Cloudflare cache.

---

## 10. Go-live checklist

- [ ] Cloudflare zone **Active**; `dig NS zailabs.studio` shows the Cloudflare nameservers
- [ ] `curl -I https://zailabs.studio` → 200, `server: cloudflare`, our security headers present
- [ ] `curl -I https://www.zailabs.studio/dich-vu` → 301 to `https://zailabs.studio/dich-vu`
- [ ] `curl -I https://sunny-homestay.zailabs.studio` → 200 with `x-robots-tag: noindex`
- [ ] `https://unknown-slug.zailabs.studio` → 404 (Coolify's default for unknown hosts), not another site's content
- [ ] The `/web-mau` card on zailabs.studio opens the Sunny demo
- [ ] Second request shows `cf-cache-status: HIT` for HTML and `/assets/*`
- [ ] Port scan of the server IP from outside shows nothing open except 22, and only from your IP
- [ ] `coolify.zailabs.studio` asks for the Cloudflare Access email PIN
- [ ] Push a one-word change to sunny-homestay `main` → live in about 2 minutes, without touching the server
- [ ] Uptime monitor and Telegram alerts receive a test alert
- [ ] Submit `https://zailabs.studio/sitemap.xml` to Google Search Console. Not the demos: they are noindex on purpose

## 11. Timeline

| When | Work |
|---|---|
| Day 1 | Nameservers to Cloudflare (then wait), buy the VPS and harden it, install Coolify |
| Day 2 | Tunnel and Cloudflare settings, connect GitHub, deploy zailabs.studio and Sunny, run the checklist |
| Day 3 | Add the other demos (~5 min each once the repos exist), cache rule, HSTS, monitoring |
| Later | Build in Actions + automatic cache purge (7.3) if needed; n8n or other automation tools on the same server |

## Sources (prices and requirements)

- Hetzner CX23 price after the 2026 adjustment, and the IPv4 surcharge: [Better Stack review](https://betterstack.com/community/guides/web-servers/hetzner-cloud-review/), [bitdoze](https://www.bitdoze.com/hetzner-cloud-cost-optimized-plans/), [findstack](https://findstack.com/resources/hetzner-price-increase-2026), [Hetzner price adjustment](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/)
- Coolify requirements: [Coolify installation docs](https://coolify.io/docs/get-started/installation), [DigitalOcean Coolify listing](https://docs.digitalocean.com/products/marketplace/catalog/coolify/)
- Dokploy requirements: [DreamHost guide](https://www.dreamhost.com/blog/dokploy-vps/), [MassiveGrid](https://massivegrid.com/blog/dokploy-server-requirements-ram-cpu-disk/)
- Vultr Singapore 2 GB pricing: [valebyte comparison](https://valebyte.com/en/blog/singapore-vps-vultr-vs-linode-vs-valebyte/)
- USD/VND rate, November 2026: [VnExpress](https://e.vnexpress.net/news/business/markets/dollar-hits-1-5-year-low-against-dong-5140628.html)
