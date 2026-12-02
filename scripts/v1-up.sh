#!/usr/bin/env bash
# Bring up zailabs.studio + every customer/demo site on this machine.
#
#   scripts/v1-up.sh --local    # dev: build from source, local.env, gateway on 127.0.0.1:8088, no tunnel
#   scripts/v1-up.sh            # deploy machine: same as scripts/sync.sh (released images, prod + staging)
#   scripts/v1-up.sh --no-pull  # skip `git pull` (e.g. testing uncommitted changes)
#
# Deploy machines normally don't need this: the zailabs-sync timer (scripts/install-sync.sh) keeps
# them up to date. See docs/deploy.md.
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
    -h|--help) sed -n '2,13p' "$0"; exit 0 ;;
    *) echo "unknown option: $arg" >&2; exit 2 ;;
  esac
done

pull() {
  if [[ $PULL == 1 ]]; then
    git -C "$1" pull --ff-only || echo "  ! git pull failed in $1, continuing with what is checked out"
  fi
}

if [[ $MODE == prod ]]; then
  if [[ $PULL == 1 ]]; then exec "$ROOT/scripts/sync.sh"; else exec "$ROOT/scripts/sync.sh" --no-git; fi
fi

# Dev mode replaces this machine's deployed containers (and takes its tunnel connector offline,
# so Cloudflare serves visitors from the other machine). Stop the sync timer from undoing that.
touch "$ROOT/.sync-paused"
echo "== zailabs ($MODE)   (deploy sync paused; back to deploy mode: scripts/sync.sh --resume)"
cd "$ROOT"
pull "$ROOT"
docker compose --env-file local.env -f docker-compose.yml -f docker-compose.local.yml up -d --build --remove-orphans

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
  (cd "$dir" && docker compose --env-file deploy/local.env -f deploy/docker-compose.yml up -d --build)
done < "$ROOT/clients.list"

echo
docker ps --filter network=zailabs-edge --format 'table {{.Names}}\t{{.Status}}'
echo
echo "Open http://zailabs.localhost:8088 (customer sites: http://<slug>.zailabs.localhost:8088)"
