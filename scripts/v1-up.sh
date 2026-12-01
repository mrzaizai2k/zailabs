#!/usr/bin/env bash
# V1: bring up zailabs.studio + every customer/demo site on this machine.
#
# Run the SAME script on the PC and the laptop, so both tunnel connectors serve the same sites
# (Cloudflare sends each request to whichever machine is online).
#
#   scripts/v1-up.sh            # production: .env (DOMAIN, TUNNEL_TOKEN), cloudflared on, no host ports
#   scripts/v1-up.sh --local    # dev: local.env, gateway on 127.0.0.1:8088, no tunnel
#   scripts/v1-up.sh --no-pull  # skip `git pull` (e.g. testing uncommitted changes)
#
# Customer repos to start are listed in clients.list (one path per line, relative to this repo).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MODE=prod
PULL=1
for arg in "$@"; do
  case "$arg" in
    --local) MODE=local ;;
    --no-pull) PULL=0 ;;
    -h|--help) sed -n '2,12p' "$0"; exit 0 ;;
    *) echo "unknown option: $arg" >&2; exit 2 ;;
  esac
done

pull() {
  if [[ $PULL == 1 ]]; then
    git -C "$1" pull --ff-only || echo "  ! git pull failed in $1, continuing with what is checked out"
  fi
}

echo "== zailabs ($MODE)"
cd "$ROOT"
pull "$ROOT"
if [[ $MODE == prod ]]; then
  if [[ ! -f .env ]] || ! grep -qE '^TUNNEL_TOKEN=.+' .env; then
    echo "  ! .env with TUNNEL_TOKEN is missing (copy .env.example). Use --local to run without the tunnel." >&2
    exit 1
  fi
  docker compose up -d --build --remove-orphans
else
  docker compose --env-file local.env -f docker-compose.yml -f docker-compose.local.yml up -d --build --remove-orphans
fi

# Customer sites join the zailabs-edge network created above.
while IFS= read -r line || [[ -n $line ]]; do
  repo="${line%%#*}"
  repo="$(echo "$repo" | xargs)"
  [[ -z $repo ]] && continue
  dir="$ROOT/$repo"
  if [[ ! -f $dir/deploy/docker-compose.yml ]]; then
    echo "  ! $repo: no deploy/docker-compose.yml, skipped" >&2
    continue
  fi
  echo "== $repo"
  pull "$dir"
  if [[ $MODE == prod ]]; then
    (cd "$dir" && docker compose -f deploy/docker-compose.yml up -d --build)
  else
    (cd "$dir" && docker compose --env-file deploy/local.env -f deploy/docker-compose.yml up -d --build)
  fi
done < "$ROOT/clients.list"

echo
docker ps --filter network=zailabs-edge --format 'table {{.Names}}\t{{.Status}}'
if [[ $MODE == local ]]; then
  echo
  echo "Open http://zailabs.localhost:8088 (customer sites: http://<slug>.zailabs.localhost:8088)"
fi
