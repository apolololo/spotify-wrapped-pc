<p align="center"><img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/logo/logo.png" width="120" alt="Yearly Rewind logo"></p>

# Yearly Rewind: Wrapped for Spotify on PC

Yearly Rewind is a [Spicetify](https://spicetify.app) extension that tracks your music, podcasts and audiobooks and turns it into **listening stats** and an animated **Wrapped-style year in review**, any time of the year: minutes listened, top artists, top songs, top albums, genres and a shareable card.

Website: [apolololo.github.io/spotify-wrapped-pc](https://apolololo.github.io/spotify-wrapped-pc/)

Made by [@justttapo](https://x.com/justttapo) · Not affiliated with, or endorsed by, Spotify. "Spotify Wrapped" is a Spotify trademark.

![Yearly Rewind stories (fictional data)](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/stories.png)

## Contents
[Features](#features) · [Install, step by step](#install) · [Already installed?](#already-installed-check-update-or-repair) · [Turn off or remove](#turn-off-back-on-or-remove) · [Report a bug](#questions-bugs-and-ideas) · [Update](#update) · [Your data](#your-data) · [Privacy](#privacy-and-safety)

## Features
- **Music, podcasts and audiobooks** are detected. Music drives the top artists, songs, albums and listening age. Podcasts and audiobooks are counted separately, with their own stories and a split of your listening time. Audiobook detection relies on what Spotify reports to the app, so an audiobook may sometimes be counted as a podcast.
- **A real calendar year**: each year starts on January 1 at 00:00 (your local time). The current year is shown as in progress and you can watch your Rewind whenever you like. On January 1 of the next year, a notification announces the final Rewind while the new year starts counting.
- Animated stories: top artists, top songs, albums, genres, listening calendar, habits, time machine and a full summary, with calm backgrounds so the numbers stay the main thing.
- A share card that sums up your year (PNG).
- Continuous automatic backup, restore and merge (subfolders are searched for you).
- No spoilers: in the My year menu, numbers and top lists stay blurred until you click and confirm, and are hidden again every time you close the menu.
- A bug button in the menu to report a problem or suggest an idea in one click.
- Update notifications, English and French.

<img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/share-card.png" alt="Share card" width="320">

## Install
There are three steps. Each one tells you how to check if it is already done.

**Step 0: open a terminal** (for the commands below). Every command in this README goes in a terminal.
- Windows: press the Windows key, type `PowerShell`, press Enter. Paste with Ctrl+V (or right-click), then Enter.
- macOS: press Cmd+Space, type `Terminal`, press Enter. Paste with Cmd+V, then Enter.
- Linux: press Ctrl+Alt+T. Paste with Ctrl+Shift+V, then Enter.

**Step 1: Spicetify.** Yearly Rewind is an extension for [Spicetify](https://spicetify.app). Spotify must be the desktop version downloaded from spotify.com (on Windows not the Microsoft Store version, on Linux not the Snap version; Flatpak needs extra permissions, see the [Spicetify guide](https://spicetify.app/docs/getting-started)).

Check if you already have it:
```
spicetify -v
```
If a version number appears, go to step 2. If the command is not found, install Spicetify, then close and reopen the terminal.

Windows (PowerShell):
```powershell
iwr -useb https://raw.githubusercontent.com/spicetify/cli/main/install.ps1 | iex
```
Linux and macOS:
```bash
curl -fsSL https://raw.githubusercontent.com/spicetify/cli/main/install.sh | sh
```
These are the official Spicetify commands. Answer Yes if it offers to install the Marketplace.

**Step 2: add Yearly Rewind.** Pick one way.

*A. Marketplace (easiest).* In Spotify, open the **Marketplace** (shopping bag icon on the left), open **Extensions**, search **Yearly Rewind** (or **wrapped**) and click **Install**. If you do not see the Marketplace, install it, then reopen Spotify:

Windows:
```powershell
iwr -useb https://raw.githubusercontent.com/spicetify/marketplace/main/resources/install.ps1 | iex
```
Linux and macOS:
```bash
curl -fsSL https://raw.githubusercontent.com/spicetify/marketplace/main/resources/install.sh | sh
```

*B. One command (without the Marketplace).* It downloads `yearly-rewind.js` from this repository, puts it in the right folder, enables it and applies the change. Spotify restarts by itself at the end.

Windows (PowerShell):
```powershell
irm https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/install.ps1 | iex
```
Linux and macOS (terminal):
```bash
curl -fsSL https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/install.sh | bash
```
You can read both scripts in [`tools`](tools).

*C. From a file.* Download `yearly-rewind.js` from the [latest release](https://github.com/apolololo/spotify-wrapped-pc/releases/latest). Run `spicetify path userdata` and put the file in the `Extensions` folder inside it. Then run these two commands, one after the other:
```
spicetify config extensions yearly-rewind.js
spicetify apply
```

**Step 3: first launch.** After Spotify reloads, a round **Yearly Rewind** button appears in the top bar. Click it, choose your language, then (recommended) a backup folder. Counting starts right away.

### Already installed? Check, update or repair
Is the extension file there?

Windows:
```powershell
Test-Path "$(spicetify path userdata)\Extensions\yearly-rewind.js"
```
Linux and macOS:
```bash
test -f "$(spicetify path userdata)/Extensions/yearly-rewind.js" && echo "Installed" || echo "Not installed"
```
- `True` or `Installed`: the file is there. If the top bar button is missing, run `spicetify config extensions`: the list must contain `yearly-rewind.js` without a dash at the end, then run `spicetify apply`.
- `False` or `Not installed`: go back to step 2.
- Installed with the Marketplace: open the Marketplace, **Installed** tab.
- **Update:** you do nothing, a popup shows what is new and nothing is installed until you click **Update**. To force a reinstall, run the one-command install again.
- **Installed both ways by mistake?** Remove the manual file (next section) and keep the Marketplace one, otherwise your listens are counted twice.
- **Spotify updated and the button disappeared?** Run `spicetify backup apply`, then reopen Spotify. If it fails, run `spicetify update` then `spicetify restore backup apply`.

### Turn off, back on, or remove
Open **Settings → Manual install and uninstall** (at the bottom) in the app. It detects how Yearly Rewind was installed (manual copy, Marketplace, or both) and shows copy-paste commands for your system (PowerShell on Windows, terminal on Linux and macOS).

![Settings, manual install section](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/settings-advanced.png)

If both installs are detected, delete the manual copy so the extension is not loaded twice. Turn off:
```powershell
spicetify config extensions yearly-rewind.js-
spicetify apply
```
Turn back on:
```powershell
spicetify config extensions yearly-rewind.js
spicetify apply
```
Remove the manual file for good (Windows):
```powershell
spicetify config extensions yearly-rewind.js-
Remove-Item "$(spicetify path userdata)\Extensions\yearly-rewind.js" -ErrorAction SilentlyContinue
spicetify apply
```
On Linux and macOS, use `&&` between commands and `rm -f "$(spicetify path userdata)/Extensions/yearly-rewind.js"` instead of `Remove-Item`. The `-` at the end of the first command is intentional. A Marketplace install is removed from the Marketplace itself (Installed tab). Your listening data is not stored in this file.

## Questions, bugs and ideas
The **bug button** at the top right of the menu (and **Report a bug** and **Suggest an idea** in **Settings**) open a small form. It reads your Spotify, Spicetify and system versions for you and locks what it detected. Your system and the install type are drop-down menus with the detected value selected by default, including many Linux distributions. If a version cannot be read, you can type it if you know it, or leave it empty, then builds a tidy message with your text at the top and the details below. You can open it on GitHub, already filled in, or copy it. A free GitHub account is needed to post; you can paste a screenshot with Ctrl+V on the GitHub page. No account? Copy the message and send it to [@justttapo](https://x.com/justttapo).

<img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/report-bug.png" alt="Report a bug form" width="420">

You can also use [Issues](https://github.com/apolololo/spotify-wrapped-pc/issues) directly. Limits: 100 characters for the title and 3000 for the message.

## Privacy and safety
- Your listening history stays on your computer, in the folder you choose. Nothing is sent to any server of mine.
- The extension only contacts GitHub (to check for updates) and, for song previews in the stories, public music catalogs (Deezer, iTunes).
- It never reads your files: it only writes inside the single folder you allow.
- Updates are never installed without your click.

## Update
The app checks this repository for new versions, and also for changes to the code itself when the version number did not change. A popup shows what changed, and nothing is installed until you click **Update**. You can also check in **Settings → Updates**. Updates keep your data.

- **Manual install:** `yearly-rewind.js` contains the whole app and works on its own. An accepted update is saved on your computer and used instead of the older file. You can also replace the file yourself.
- **Marketplace install:** the Marketplace loads `yearly-rewind.js` straight from this repository (like any other extension), so you get fixes when it refreshes its copy. The in-app popup still asks before switching to a new version.

![Update popup](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/update-popup.png)

## The menu
Your statistics are hidden by default. Click a block and confirm to reveal it.

<img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/menu.png" alt="Menu with blurred statistics" width="420"> <img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/menu-revealed.png" alt="Menu with revealed statistics" width="420">

## First launch
Choose your language, then your backup folder.

<img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/setup-language.png" alt="Choose your language" width="420"> <img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/setup-backup.png" alt="Choose the backup folder" width="420">

## Your data

### Turn on automatic backup
**My data → Turn on** opens File Explorer on **Documents** (`C:\Users\<you>\Documents`). Keep it or pick any folder you like: the extension creates `YearlyRewind/data` inside it and shows the destination before asking for permission. Files are updated within seconds of each listen. Folder access depends on your Spotify version.

![Turn on backup](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/enable-backup.png)

### Allow access
Spotify asks whether the extension may use your folder. Do not click elsewhere while this window is open.

If you get three choices, pick **Allow on every visit**:

![Allow on every visit](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/permission-visit.png)

If you get two choices, pick **Allow**:

![Click Allow](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/permission-allow.png)

If you closed the window or refused, the extension shows a message with buttons to try again or choose your folder again.

### The Allow window no longer shows
Spotify may block it after several refusals or dismissals. On Windows, open PowerShell, paste this and press Enter:
```powershell
irm https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/reset-folder-access.ps1 | iex
```
On Linux and macOS, run this instead (needs `python3`):
```bash
curl -fsSL https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/reset-folder-access.sh | bash
```
The same command is shown in the app (**My data → Repair**). It closes Spotify, removes the stored file permissions (after copying Spotify's settings file) and opens Spotify again. Your listening history and backup files are not touched. You can read the script in [`tools`](tools/reset-folder-access.ps1).

### Turn tracking off
**My data → Listening tracking**. Nothing is counted while it is off, and the extension stops all its background work (the rest of the menu is greyed out except language, update check and erase).

### Change folder
**My data → Change**, then pick the folder again. Your data is copied there. File Explorer opens on Documents; pick any folder, then allow access. Everything is copied to the new folder, and you can choose to keep or delete the files of the old one.

![Change folder](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/change-folder.png)

### Merge another folder
Used two folders? **Merge another folder** adds the plays of the second one to yours. Nothing is replaced and duplicates are skipped.

![Merge a folder](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/merge-folder.png)

### Import your Spotify history
Only listening on this computer is tracked. To add the past, [request your data](https://www.spotify.com/account/privacy/) (Extended streaming history is the most complete), then **Import** the `.json` files. Backup files can be imported the same way.

![Import](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/import.png)

### After reinstalling Spotify or Spicetify
Turn on the backup again and select the same folder: your history is restored. Nothing is tracked while Spicetify is disabled; `spicetify backup apply` usually brings it back after a Spotify update.

## Mobile
There is no mobile version: Spicetify only exists for Spotify on Windows, macOS and Linux computers.

## Privacy
- Your history stays on your computer (inside Spotify and in your backup folder).
- Covers and artist photos come from Spotify.
- Genres come from [MusicBrainz](https://musicbrainz.org): the names of your top artists are sent to it.
- The app and update checks are downloaded from this GitHub repository (through jsDelivr).

## Keywords
Spotify Wrapped alternative · Spicetify extension · Spotify stats · listening statistics · year in review · top artists · top songs

## License
© 2026 justttapo (apolololo). All rights reserved. Free to use and to share the link; no modification, republishing or selling. See [LICENSE](LICENSE).

## Support
Yearly Rewind is free. If you enjoy it, you can [buy me a coffee](https://buymeacoffee.com/justttapo).

## Logo
Source files are in the `logo` folder (`logo.svg`, `logo-mark.svg`, `logo.png`). They are covered by the same license as the project.
