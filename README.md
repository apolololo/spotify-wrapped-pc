<p align="center"><img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/logo/logo.png" width="120" alt="Yearly Rewind logo"></p>

# Yearly Rewind: Wrapped for Spotify on PC

Yearly Rewind is a [Spicetify](https://spicetify.app) extension that tracks your listening and turns it into **listening stats** and an animated **Wrapped-style year in review**, any time of the year: minutes listened, top artists, top songs, top albums, genres and a shareable card.

Website: [apolololo.github.io/spotify-wrapped-pc](https://apolololo.github.io/spotify-wrapped-pc/)

Made by [@justttapo](https://x.com/justttapo) · Not affiliated with, or endorsed by, Spotify. "Spotify Wrapped" is a Spotify trademark.

![Yearly Rewind stories (fictional data)](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/stories.png)

## Features
- Listening time, top artists, songs and albums
- Animated stories: top artists, top songs, albums, genres, listening calendar, habits, time machine and a full summary
- A share card that sums up your year (PNG)
- Continuous automatic backup, restore and merge (subfolders are searched for you)
- No spoilers: in the My year menu, numbers and top lists stay blurred until you click and confirm, and are hidden again every time you close the menu
- Update notifications
- English and French

<img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/share-card.png" alt="Share card" width="320">

## Install

### Marketplace (recommended)
Open the Spicetify Marketplace, search **Yearly Rewind** (or **wrapped**) and click **Install**.

### Without the Marketplace (one command)
Spicetify must already be installed. The command downloads `yearly-rewind.js` from this repository, puts it in the right folder, enables it and applies the change.

Windows (PowerShell):
```powershell
irm https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/install.ps1 | iex
```
Linux and macOS (terminal):
```bash
curl -fsSL https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/install.sh | bash
```
You can read both scripts in [`tools`](tools). Restart Spotify afterwards if it was open.

### From a release file
Download `yearly-rewind.js` from the [latest release](https://github.com/apolololo/spotify-wrapped-pc/releases/latest), then:
1. Put it in the Spicetify `Extensions` folder (run `spicetify path userdata` to find it, then open its `Extensions` folder).
2. Run `spicetify config extensions yearly-rewind.js` then `spicetify apply`.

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
The **bug button** at the top right of the menu (and **Report a bug** and **Suggest an idea** in **Settings**) open a small form. It reads your Spotify, Spicetify and system versions for you. If a version cannot be read, type it or tick **I don't know the version**. You pick your system in a scrolling list, including many Linux distributions, then builds a tidy message with your text at the top and the details below. You can open it on GitHub, already filled in, or copy it. A free GitHub account is needed to post; you can paste a screenshot with Ctrl+V on the GitHub page. No account? Copy the message and send it to [@justttapo](https://x.com/justttapo).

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
