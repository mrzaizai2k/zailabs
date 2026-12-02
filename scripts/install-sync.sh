#!/usr/bin/env bash
# One-time setup on each deploy machine (PC, laptop): run scripts/sync.sh every 2 minutes.
#
#   scripts/install-sync.sh              # install + start the timer
#   scripts/install-sync.sh --uninstall
#
# Check it:  systemctl --user list-timers zailabs-sync.timer
#            journalctl --user -u zailabs-sync -n 50
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
UNITS="$HOME/.config/systemd/user"

if [[ ${1:-} == --uninstall ]]; then
  systemctl --user disable --now zailabs-sync.timer 2>/dev/null || true
  rm -f "$UNITS/zailabs-sync.service" "$UNITS/zailabs-sync.timer"
  systemctl --user daemon-reload
  echo "removed"
  exit 0
fi

mkdir -p "$UNITS"
cat > "$UNITS/zailabs-sync.service" <<UNIT
[Unit]
Description=Sync zailabs sites (prod + staging) to the released images

[Service]
Type=oneshot
ExecStart=$ROOT/scripts/sync.sh
TimeoutStartSec=15min
UNIT

cat > "$UNITS/zailabs-sync.timer" <<UNIT
[Unit]
Description=Run zailabs-sync every 2 minutes

[Timer]
OnBootSec=1min
OnUnitActiveSec=2min
Persistent=true

[Install]
WantedBy=timers.target
UNIT

systemctl --user daemon-reload
systemctl --user enable --now zailabs-sync.timer

# Keep user timers running without an open terminal.
if [[ $(loginctl show-user "$USER" -p Linger --value 2>/dev/null) != yes ]]; then
  loginctl enable-linger "$USER" 2>/dev/null \
    || echo "! Run once: sudo loginctl enable-linger $USER   (so the timer runs with no terminal open)"
fi

systemctl --user list-timers zailabs-sync.timer --no-pager
echo "Logs: journalctl --user -u zailabs-sync -f"
