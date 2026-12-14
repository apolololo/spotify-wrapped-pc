#!/usr/bin/env bash
# Copyright (c) 2026 justttapo (apolololo). All rights reserved. See LICENSE.
set -u
if ! command -v python3 > /dev/null 2>&1; then
	echo "python3 is required."
	exit 1
fi
roots=(
	"$HOME/.config/spotify"
	"$HOME/.var/app/com.spotify.Client/config/spotify"
	"$HOME/snap/spotify/current/.config/spotify"
	"$HOME/Library/Application Support/Spotify"
)
echo "Resetting the folder permission of Yearly Rewind."
echo "Your listening history and your data folder are not touched. A backup of the settings file is kept."
running=0
if pgrep -x spotify > /dev/null 2>&1 || pgrep -x Spotify > /dev/null 2>&1; then
	running=1
	pkill -x spotify 2> /dev/null; pkill -x Spotify 2> /dev/null
	sleep 3
	if pgrep -x spotify > /dev/null 2>&1 || pgrep -x Spotify > /dev/null 2>&1; then
		echo "Spotify could not be closed. Quit it, then run this again."
		exit 1
	fi
fi
found=0
while IFS= read -r -d '' file; do
	changed=$(python3 - "$file" << 'PY'
import json, shutil, sys, time
path = sys.argv[1]
try:
    data = json.load(open(path, encoding="utf-8"))
except Exception:
    sys.exit(0)
ex = data.get("profile", {}).get("content_settings", {}).get("exceptions", {})
names = [k for k in ex if k.startswith("file_system")]
blocks = ex.get("permission_autoblocking_data", {})
origins = [k for k in blocks if "xpui.app.spotify.com" in k]
if not names and not origins:
    sys.exit(0)
shutil.copy(path, path + ".before-reset-" + time.strftime("%Y%m%d-%H%M%S"))
for k in names:
    del ex[k]
for k in origins:
    del blocks[k]
with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, separators=(",", ":"), ensure_ascii=False)
print("done")
PY
)
	[ "$changed" = "done" ] && found=$((found + 1))
done < <(for root in "${roots[@]}"; do [ -d "$root" ] && find "$root" -type f -name Preferences -print0; done)
if [ "$found" = 0 ]; then
	echo "Nothing to reset. The permission was already clean."
else
	echo "Done. Open Yearly Rewind again and click Allow when Spotify asks."
fi
if [ "$running" = 1 ]; then
	if [ "$(uname)" = "Darwin" ]; then open -a Spotify > /dev/null 2>&1
	elif command -v spotify > /dev/null 2>&1; then nohup spotify > /dev/null 2>&1 &
	elif command -v flatpak > /dev/null 2>&1; then nohup flatpak run com.spotify.Client > /dev/null 2>&1 &
	fi
fi
