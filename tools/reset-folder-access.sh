#!/usr/bin/env bash
# Copyright (c) 2026 justttapo (apolololo). All rights reserved. See LICENSE.
set -u
ask() {
	local answer
	read -r -p "$1 (y/N) " answer < /dev/tty
	case "$answer" in y|Y|yes|YES|o|O|oui|OUI) return 0 ;; *) return 1 ;; esac
}
if ! command -v python3 > /dev/null 2>&1; then
	echo "python3 is required to edit Spotify's Preferences file."
	exit 1
fi
roots=(
	"$HOME/.config/spotify"
	"$HOME/.var/app/com.spotify.Client/config/spotify"
	"$HOME/snap/spotify/current/.config/spotify"
	"$HOME/Library/Application Support/Spotify"
)
echo "This script edits the Preferences file of Spotify."
echo "It removes ALL stored file-access permissions of Spotify (not only Yearly Rewind) and the blocking counters of xpui.app.spotify.com."
echo "A dated backup of each edited file is kept next to it."
running=0
if pgrep -x spotify > /dev/null 2>&1 || pgrep -x Spotify > /dev/null 2>&1; then
	running=1
	echo "Spotify must be closed first. Unsaved Spotify state may be lost."
fi
ask "Continue?" || { echo "Cancelled. Nothing was changed."; exit 0; }
if [ "$running" = 1 ]; then
	pkill -x spotify 2> /dev/null; pkill -x Spotify 2> /dev/null
	sleep 3
	if pgrep -x spotify > /dev/null 2>&1 || pgrep -x Spotify > /dev/null 2>&1; then
		echo "Spotify could not be closed. Quit it, then run this again."
		exit 1
	fi
fi
found=0
while IFS= read -r -d '' file; do
	result=$(python3 - "$file" << 'PY'
import json, sys
path = sys.argv[1]
try:
    data = json.load(open(path, encoding="utf-8"))
except Exception:
    sys.exit(0)
ex = data.get("profile", {}).get("content_settings", {}).get("exceptions", {})
names = [k for k in ex if k.startswith("file_system")]
blocks = ex.get("permission_autoblocking_data", {})
origins = [k for k in blocks if "xpui.app.spotify.com" in k]
if names or origins:
    print(" ".join(names + origins))
PY
)
	[ -z "$result" ] && continue
	echo "File: $file"
	echo "  will remove: $result"
	ask "  Edit this file?" || continue
	backup="$file.before-reset-$(date +%Y%m%d-%H%M%S)"
	cp "$file" "$backup"
	echo "  backup: $backup"
	python3 - "$file" << 'PY'
import json, sys
path = sys.argv[1]
data = json.load(open(path, encoding="utf-8"))
ex = data["profile"]["content_settings"]["exceptions"]
for k in [k for k in ex if k.startswith("file_system")]:
    del ex[k]
blocks = ex.get("permission_autoblocking_data", {})
for k in [k for k in blocks if "xpui.app.spotify.com" in k]:
    del blocks[k]
with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, separators=(",", ":"), ensure_ascii=False)
PY
	echo "Permissions removed from $file"
	found=$((found + 1))
done < <(for root in "${roots[@]}"; do [ -d "$root" ] && find "$root" -type f -name Preferences -print0; done)
if [ "$found" = 0 ]; then
	echo "No stored file permission was found. Nothing was changed."
fi
echo "You can open Spotify again."
