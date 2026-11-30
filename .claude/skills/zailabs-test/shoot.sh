#!/usr/bin/env bash
# Screenshot ZaiLabs pages with the Windows Chrome that is already installed (WSL host).
# Linux Chromium from Playwright lacks system libs here, and pulling a Chrome image in Docker
# is blocked, so this drives chrome.exe in headless mode. Nothing is installed.
#
# Usage: shoot.sh OUT_DIR [name:path:WIDTHxHEIGHT ...]
#   shoot.sh /tmp/shots web-mau:/web-mau:1280x1000 bang-gia:/bang-gia:1280x2400 web-mau-phone:/web-mau:500x900
# Env: BASE_URL (default http://zailabs.localhost:8088, the local Docker gateway)
set -euo pipefail

OUT=${1:?usage: shoot.sh OUT_DIR name:path:WxH ...}
shift
BASE_URL=${BASE_URL:-http://zailabs.localhost:8088}

CHROME=""
for c in "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe" \
         "/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"; do
  [ -x "$c" ] && CHROME=$c && break
done
[ -n "$CHROME" ] || { echo "no Windows Chrome/Edge found" >&2; exit 1; }

mkdir -p "$OUT/.chrome-profile"
WOUT=$(wslpath -w "$OUT")
PROF=$(wslpath -w "$OUT/.chrome-profile")   # throwaway profile: never touches the user's Chrome

[ $# -gt 0 ] || set -- home:/:1280x1000 web-mau:/web-mau:1280x1000 bang-gia:/bang-gia:1280x2400 \
                       hoi-dap:/hoi-dap:1280x1700 home-phone:/:500x900

for spec in "$@"; do
  IFS=: read -r name path size <<<"$spec"
  # --virtual-time-budget lets fonts/JS settle; lazy images below the fold may still be blank.
  if timeout 60 "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
      --user-data-dir="$PROF" --window-size="${size/x/,}" --virtual-time-budget=4000 \
      --screenshot="$WOUT\\$name.png" "$BASE_URL$path" 2>&1 | grep -q "bytes written"; then
    echo "ok   $OUT/$name.png"
  else
    echo "FAIL $name ($BASE_URL$path)" >&2
  fi
done
