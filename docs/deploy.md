# Deploy: dev → staging → production

Every site follows the same path: zailabs.studio, and each customer repo in `clients.list`.

```
 dev (your machine)          staging                                   production
 ─────────────────           ───────────────────────────────────────   ──────────────────────────────
 v1-up.sh --local    push    CI: test → build images → GHCR            GitHub → Actions →
 *.zailabs.localhost  ──►    :staging-<sha>, :staging, :prod-<sha>  ──► "Promote to production"
 :8088                main            │                                 :prod = :prod-<sha> (no rebuild)
                                      ▼                                          │
                             PC + laptop: zailabs-sync timer (every 2 min) ◄─────┘
                             pulls images, restarts only what changed
```

| | zailabs | customer `<slug>` |
|---|---|---|
| Production | https://zailabs.studio | https://`<slug>`.zailabs.studio |
| Staging | https://staging.zailabs.studio | https://`<slug>`-staging.zailabs.studio |

- Staging is public but `noindex`, so you can send the link to a customer for review.
- Both machines pull on their own, so they always run the same versions. A machine that was
  asleep catches up within 2 minutes of waking up.
- No SSH, open ports or self-hosted runner. Nothing is built on the machines.

## Release

1. Push to `main` (or merge a PR). Wait for CI to finish (green), then wait about 2 minutes.
2. Check the staging URL.
3. When it looks right, open the repo on GitHub → **Actions** → **Promote to production** →
   **Run workflow**. Leave `sha` empty for the newest commit on `main`.
4. About 2 minutes later, production serves the new version on both machines.

Each repo has its own Promote button, so sites go live independently.

**Roll back:** run Promote with an older commit's sha. The run summaries list the sha for each run.

**Gateway changes** (`nginx/`) have no staging. The gateway image only changes on promote.

## Set up a deploy machine (once per machine: PC, laptop)

1. **Repos.** Clone `zailabs` and the customer repos next to each other, as listed in `clients.list`.
   Stay on `main`.
2. **`.env`.** Run `cp .env.example .env`, then set the **same** `TUNNEL_TOKEN` on both machines.
3. **Access to the images.** Pick one:
   - **Public packages** (simplest; the code is static sites with no secrets): on GitHub, go to your
     profile → Packages → each package → Package settings → Change visibility → Public.
     Do this for `zailabs-web`, `zailabs-gateway`, `nhacocay` and `sunny-homestay`.
   - Or log in on each machine with a token that has only `read:packages`:
     `docker login ghcr.io -u mrzaizai2k`.
4. **Timer.** Run `scripts/install-sync.sh`. If it prints a `sudo loginctl enable-linger` line,
   run that line too.
5. **Check:**
   - `systemctl --user list-timers zailabs-sync.timer`
   - `journalctl --user -u zailabs-sync -n 50`: it logs `updated <stack>`, or nothing when there
     was nothing to do.
   - `docker ps` shows `client-<slug>` and `client-<slug>-staging` for each site.

Windows:
- Docker Desktop must start on login (Settings → General).
- The PC must not sleep.
- The timer runs inside WSL, so the WSL distro must be running. If
  `journalctl --user -u zailabs-sync` stops getting new lines while Windows is idle, keep a WSL
  terminal open, or start WSL from a Windows Task Scheduler task at logon (`wsl.exe -e true`).

## Develop on a deploy machine

`scripts/v1-up.sh --local` does three things:
- builds everything from source and serves it at `http://*.zailabs.localhost:8088`;
- **pauses** the sync timer (`.sync-paused`);
- removes this machine's tunnel connector, so visitors are served by the other machine.

To go back to serving production, run `scripts/sync.sh --resume`.

## Add a customer site

1. In the new repo, copy these files from `nhacocay` and change the slug:
   - `deploy/docker-compose.yml`
   - `deploy/prod.env`, `deploy/staging.env`, `deploy/local.env`
   - the `publish` job in `.github/workflows/ci.yml`
   - `.github/workflows/promote.yml`
2. Push to `main` once, then run Promote, so that both `:staging` and `:prod` exist.
3. Add the repo path to `clients.list`, commit and push. Both machines pick it up by themselves.

No DNS, tunnel or gateway change is needed: `*.zailabs.studio` already routes `<slug>` and
`<slug>-staging` to `client-<slug>` and `client-<slug>-staging`.

## Files

| File | Role |
|---|---|
| `.github/workflows/ci.yml` (each repo) | tests; on `main`, the `publish` job pushes the images |
| `.github/workflows/promote.yml` (each repo) | points `:prod` at an existing `prod-<sha>` |
| `scripts/sync.sh` | pull compose files + images, `up -d` prod and staging stacks |
| `scripts/install-sync.sh` | user systemd timer that runs `sync.sh` every 2 minutes |
| `docker-compose.yml` | production stack: `web`, `web-staging`, `gateway`, `cloudflared` (images only) |
| `docker-compose.local.yml` | dev: build from source, port 8088, no tunnel, no staging |
| `<repo>/deploy/{prod,staging,local}.env` | `SLUG` (container `client-<SLUG>`) and `IMAGE_TAG` |
