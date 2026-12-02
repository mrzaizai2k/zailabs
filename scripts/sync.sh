#!/usr/bin/env bash
# Keep this machine on the released images: zailabs.studio + every customer site, prod and staging.
#
# Runs every 2 minutes from a systemd timer (scripts/install-sync.sh), on the PC and on the laptop,
# so both tunnel connectors always serve the same versions. Safe to run by hand at any time:
#
#   scripts/sync.sh            # pull compose files + images, restart only what changed
#   scripts/sync.sh --no-git   # images only (e.g. you have local commits you don't want to pull over)
#   scripts/sync.sh --resume   # back to deploy mode after `v1-up.sh --local` paused syncing
#
# Nothing is built here. CI pushes the images to GHCR:
#   :staging  newest commit on main        :prod  set by the "Promote to production" workflow
# If an image can't be pulled (offline, not published yet), that stack keeps running as it is.
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
GIT=1
PAUSED="$ROOT/.sync-paused"   # written by `v1-up.sh --local`: this machine is a dev box for now
for arg in "$@"; do
  case "$arg" in
    --no-git) GIT=0 ;;
    --resume) rm -f "$PAUSED" ;;
    -h|--help) sed -n '2,13p' "$0"; exit 0 ;;
    *) echo "unknown option: $arg" >&2; exit 2 ;;
  esac
done

# One run at a time (a slow pull can outlast the 2-minute timer).
exec 9>"${XDG_RUNTIME_DIR:-/tmp}/zailabs-sync.lock"
flock -n 9 || exit 0

log() { echo "$(date '+%F %T') $*"; }

[[ -f $PAUSED ]] && exit 0

pull_repo() {
  [[ $GIT == 1 ]] || return 0
  local branch
  branch="$(git -C "$1" symbolic-ref --short -q HEAD)"
  if [[ $branch != main ]]; then
    log "! $(basename "$1"): on branch '${branch:-detached}', not main: compose files not updated"
    return 0
  fi
  git -C "$1" pull -q --ff-only || log "! $(basename "$1"): git pull failed, using what is checked out"
}

# up_stack <label> <compose args...>: pull, then recreate only containers whose image changed.
up_stack() {
  local label=$1; shift
  if ! out="$(docker compose "$@" pull -q 2>&1)"; then
    log "! $label: pull failed, left as it is: $(echo "$out" | tail -1)"
    return 0
  fi
  if ! out="$(docker compose "$@" up -d --no-build --remove-orphans 2>&1)"; then
    log "! $label: up failed: $(echo "$out" | tail -3 | tr '\n' ' ')"
    return 0
  fi
  if grep -qE 'Recreate|Creat|Start(ed|ing)' <<<"$out"; then
    log "updated $label"
  fi
}

if [[ ! -f $ROOT/.env ]] || ! grep -qE '^TUNNEL_TOKEN=.+' "$ROOT/.env"; then
  log "! $ROOT/.env with TUNNEL_TOKEN is missing (copy .env.example). Nothing done."
  exit 1
fi

pull_repo "$ROOT"
# Fixed tags (they win over .env): releases and rollbacks go through the promote workflow, so every
# machine always runs the same thing.
IMAGE_TAG=prod STAGING_TAG=staging up_stack zailabs --project-directory "$ROOT" -f "$ROOT/docker-compose.yml"

while IFS= read -r line || [[ -n $line ]]; do
  repo="$(echo "${line%%#*}" | xargs)"
  [[ -z $repo ]] && continue
  dir="$ROOT/$repo"
  name="$(basename "$repo")"
  if [[ ! -f $dir/deploy/prod.env || ! -f $dir/deploy/staging.env ]]; then
    log "! $name: deploy/prod.env or deploy/staging.env missing, skipped"
    continue
  fi
  pull_repo "$dir"
  for env in prod staging; do
    slug="$(sed -n 's/^SLUG=//p' "$dir/deploy/$env.env")"
    up_stack "$slug" -p "$slug" --project-directory "$dir/deploy" \
      --env-file "$dir/deploy/$env.env" -f "$dir/deploy/docker-compose.yml"
  done
done < "$ROOT/clients.list"
exit 0
