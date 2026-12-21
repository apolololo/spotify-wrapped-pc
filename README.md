<p align="center"><img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/logo/logo.png" width="120" alt="Yearly Rewind logo"></p>

# Yearly Rewind: Wrapped for Spotify on PC

## What is this
Yearly Rewind is a [Spicetify](https://spicetify.app) extension that tracks your music, podcasts and audiobooks and turns it into **listening stats** and an animated **Wrapped-style year in review**, any time of the year: minutes listened, top artists, top songs, top albums, genres and a shareable card.

Website: [apolololo.github.io/spotify-wrapped-pc](https://apolololo.github.io/spotify-wrapped-pc/)

Made by [@justttapo](https://x.com/justttapo) · Not affiliated with, or endorsed by, Spotify. "Spotify Wrapped" is a Spotify trademark.

![Yearly Rewind stories (fictional data)](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/stories.png)

## Install
Open a terminal for the commands below: on Windows press the Windows key, type `PowerShell`, press Enter. On macOS press Cmd+Space, type `Terminal`. On Linux press Ctrl+Alt+T.

**1. Spicetify.** Check if you have it with `spicetify -v`. If it prints a version, go to step 2. Otherwise install it (official commands), then close and reopen the terminal. When it asks about the Marketplace, type `Y` and press Enter.

Windows:
```powershell
iwr -useb https://raw.githubusercontent.com/spicetify/cli/main/install.ps1 | iex
```
macOS and Linux:
```bash
curl -fsSL https://raw.githubusercontent.com/spicetify/cli/main/install.sh | sh
```
Spotify must be the desktop app from [spotify.com](https://www.spotify.com/download/) (Windows: [direct installer](https://download.scdn.co/SpotifySetup.exe), not the Microsoft Store version; Linux: not the Snap version).

**2. Yearly Rewind.** Pick one:
- **Marketplace (easiest):** in Spotify, open the Marketplace (shopping bag icon), then Extensions, search `Yearly Rewind` and click Install.
- **One command:**

Windows:
```powershell
irm https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/install.ps1 | iex
```
macOS and Linux:
```bash
curl -fsSL https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/install.sh | bash
```

**3. First launch.** A round Yearly Rewind button appears in Spotify's top bar. Click it, choose your language and a backup folder. Counting starts right away.

<img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/setup-language.png" alt="Choose your language" width="360"> <img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/setup-backup.png" alt="Choose the backup folder" width="360">

Already installed, or something is missing? The [website](https://apolololo.github.io/spotify-wrapped-pc/#install) has the checks for every case. After a Spotify update, run `spicetify backup apply` if the button disappears.

## Backup folder and permissions
In **My data**, click **Turn on** and pick a folder (Documents is fine). The extension creates `YearlyRewind/data` inside it and updates it within seconds of each listen.
Without a backup folder, your data stays only inside Spotify and can be lost if you reinstall or reset Spotify or Spicetify. A small hint on the backup button in the menu reminds you of this.

Spotify then asks for permission. Click **Allow on every visit** (three choices) or **Allow** (two choices), and do not click elsewhere while the window is open. The first time, Spotify may only offer **Allow**. After each Spotify restart a window asks once more: click **Allow access**, then **Allow on every visit** so it stays.

<img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/permission-visit.png" alt="Allow on every visit" width="360"> <img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/permission-allow.png" alt="Allow" width="360">

**The Allow window does not show anymore?** Spotify blocks it after several refusals. Close Spotify, then run:

Windows:
```powershell
irm https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/reset-folder-access.ps1 | iex
```
macOS and Linux (needs `python3`):
```bash
curl -fsSL https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/reset-folder-access.sh | bash
```
It only resets the stored folder permission and asks no question: Spotify closes and reopens by itself. Your history and backup files are not touched. Spotify keeps this permission for its whole interface, so it cannot be reset for Yearly Rewind alone. The same command is in **My data → Repair**.

Other options in **My data**: change the folder, merge another folder, and import your Spotify history (request it from [your Spotify privacy page](https://www.spotify.com/account/privacy/), then import the `.json` files). After reinstalling, turn on the backup and pick the same folder to get your history back.

## How it works
- While Spotify runs, the extension counts what you listen to and stores it on your computer. Nothing is calculated until you open your Rewind.
- You open the Rewind from the round button in Spotify's top bar, any day of the year.
- Your data is backed up to a folder you choose, so you can reinstall or move to another computer without losing it.

## Features
- Music, podcasts and audiobooks, counted separately (podcast and audiobook detection depends on what Spotify reports).
- Animated stories: top artists, songs, albums, genres, calendar, habits and a summary, plus a shareable image.
- Each year runs from January 1 to December 31. You can watch the current year any time, and the final Rewind is announced on January 1.
- Your numbers stay blurred in the menu until you click them.
- A "Show my stats" button keeps every number visible if you prefer, and remembers your choice.
- Updates: a popup at each launch shows what is new, nothing installs until you click Update.
- Matches the [mcloud](https://github.com/mcloudHQ/mcloud) Spicetify theme automatically (its glass look, accent colour, light or dark). With any other theme, the default design is used. Change it with the palette button: Automatic, Default, mcloud, Modern (a flatter, faster look with almost no animation) or Soft (rounded pill tabs and soft colours). Light or dark follows your Spotify theme by default. Change both with the palette button at the top of the menu. The top bar button adapts to the theme too.
- Six languages: French, English, Spanish, Portuguese (Brazil), German and Hindi. Pick yours in Settings.

<img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/menu.png" alt="Menu" width="360"> <img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/share-card.png" alt="Share card" width="240"> <img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/menu-mcloud.png" alt="Menu with the mcloud theme" width="360">

## Bugs and ideas
Click the bug button at the top right of the menu. The form fills in your versions and system, then opens a ready GitHub issue or copies the message. The form also adds the last extension errors (nothing is recorded continuously) and has a field to paste Spotify's console. A free GitHub account is needed. No account? Message [@justttapo](https://x.com/justttapo) on X.

## The button is missing from the top bar?
Open your profile menu (your avatar) and click **Yearly Rewind**. It opens the same menu. Some themes can hide top bar buttons, the extension puts its button back by itself within a few seconds.

Window buttons (minimize, close) or the top left menu gone after removing the mcloud theme? Yearly Rewind brings them back the next time Spotify starts.

## What about my phone?
Yearly Rewind only counts what plays in Spotify on the computer where it is installed. To add your phone listening, request your history on your [Spotify privacy page](https://www.spotify.com/account/privacy/) and import the files in **My data, Import**.

## Installed twice?
Nothing to do. If both the Marketplace and manual copies are found, the newest one runs by itself (the Marketplace one when versions are equal) and the other stays asleep. If the extension ever vanishes with both installed, update to the latest version, or delete the manual file and restart Spotify.

## A version has a problem?
If a release is faulty, the app can go back to a stable version by itself, and a short notice appears in the menu. Your data is never touched.

## Turn off or remove
Marketplace install: use the Marketplace. Otherwise run (then Spotify restarts):
```
spicetify config extensions yearly-rewind.js-
spicetify apply
```
The full commands (turn back on, delete the file) are on the [website](https://apolololo.github.io/spotify-wrapped-pc/#help). There is no mobile version: Spicetify only exists on Windows, macOS and Linux computers.

## Privacy
- Your history stays on your computer, in Spotify and in your backup folder.
- An anonymous counter, always on, sends a short signal every few minutes while Spotify is open: a random code made at each launch, a random install code, the extension version, your system (Windows, macOS or Linux), the install type and the language. It never contains your name, your listening or your IP address. The menu shows a discreet count of people online. It has no switch in the app. If the counter server is unreachable, nothing is shown and nothing breaks.
- Genres come from [MusicBrainz](https://musicbrainz.org) (your top artist names are sent to it). Updates are downloaded from this repository.

## License
© 2026 justttapo (apolololo). All rights reserved. Free to use and to share the link; no modification, republishing or selling. See [LICENSE](LICENSE).

## More from the same developer
[Auto Repeat](https://github.com/apolololo/spotify-auto-repeat) is a Spicetify extension that keeps your repeat when you skip a song. It is also listed in the extension's Settings, under My other extensions.

## Support
Yearly Rewind is free. If you enjoy it, you can [buy me a coffee](https://buymeacoffee.com/justttapo).

Third-party notices are in [THIRD_PARTY.md](THIRD_PARTY.md).
