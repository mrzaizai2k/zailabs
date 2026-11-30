---
name: zailabs-test
description: Test a change to the ZaiLabs website (apps/web) end to end, including build checks, rebuilding the local Docker stack, HTTP checks and screenshots of the real pages to look at. Use after editing the site, or when asked to test, check, verify, preview or screenshot zailabs.
---

# Test the ZaiLabs site

Run the steps in order and stop at the first failure. Report what passed, what failed (with output) and anything you could not check.

## 1. Build checks (Node 22 required)

The default `node` is v18, and react-router fails on it with a `styleText` error. Switch first:

```bash
cd apps/web && source ~/.nvm/nvm.sh && nvm use 22 >/dev/null && npm run verify
```

`verify` runs typecheck, build (prerenders every page) and `check:build` (pages, 404, sitemap, robots).

## 2. Rebuild the local Docker stack

The running container still serves the **old** code until it is rebuilt. Rebuild only `web`:

```bash
docker compose --env-file local.env -f docker-compose.yml -f docker-compose.local.yml up -d --build web
```

The site is then at http://zailabs.localhost:8088 (gateway, `local.env` sets `DOMAIN=zailabs.localhost`). Paths without a trailing slash return 301, so use `curl -L`.

## 3. HTTP checks (fast, exact)

Use grep on the served HTML to confirm that text was added or removed. It is more reliable than reading a screenshot.

```bash
curl -sL http://zailabs.localhost:8088/web-mau | grep -c "some new text"
curl -s -o /dev/null -w "%{http_code} %{content_type}\n" http://zailabs.localhost:8088/icons/zalo.svg
```

Routes: `/` · `/dich-vu` · `/web-mau` · `/bang-gia` · `/ve-zai` · `/hoi-dap` · `/chinh-sach-bao-mat`. Sunny demo: http://sunny-homestay.zailabs.localhost:8088.

## 4. Screenshots (visual changes)

Use `shoot.sh` next to this file. It drives the **Windows** Chrome headless from WSL, writes PNGs into the scratchpad and installs nothing:

```bash
bash .claude/skills/zailabs-test/shoot.sh "$SCRATCH/shots" \
  web-mau:/web-mau:1280x1000 bang-gia:/bang-gia:1280x2400 web-mau-phone:/web-mau:500x900
```

With no page specs it shoots home, web-mau, bang-gia, hoi-dap and a phone-width home. Then open each PNG with Read and actually look at it.

For small things, such as the floating Zalo/call buttons in the bottom right, crop and enlarge them:

```bash
python3 -c "from PIL import Image; im=Image.open('$SCRATCH/shots/web-mau.png').crop((1190,840,1280,1000)); im.resize((im.width*4,im.height*4),Image.NEAREST).save('$SCRATCH/shots/zoom.png')"
```

### Known limits. Do not treat these as bugs.
- **Phone width is at least 500px.** Headless Chrome will not render a viewport narrower than 500px, so `390x844` gives a 500px layout cropped to 390, which looks like overflow. Use `500x900` and say that true 390px was not checked.
- The site sends `X-Frame-Options: DENY`, so the trick of wrapping the page in an iframe does not work. Keep that header.
- Windows Chrome's `--remote-debugging-port` cannot be reached from WSL, so CDP device emulation is not available.
- Lazy-loaded images below the fold can render blank. Shoot a taller window or ignore them.
- FAQ answers are collapsed, so check their text in step 3, not in screenshots.

### Approaches that fail here. Skip them.
- Playwright's cached Linux Chromium (`~/.cache/ms-playwright`) is missing `libnss3`, `libnspr4` and `libasound2`. Installing them needs sudo.
- Pulling a Chrome Docker image (for example `zenika/alpine-chrome`) is blocked by the permission check.

## 5. Report

List the pages checked, attach or name the screenshot paths, and list any limits that applied. Do not commit or push unless asked.
