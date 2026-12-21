<p align="center"><img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/logo/logo.png" width="120" alt="Yearly Rewind logo"></p>

<h1 align="center">Yearly Rewind</h1>

<p align="center">Your own Spotify Wrapped on PC, any day of the year.<br>A free <a href="https://spicetify.app">Spicetify</a> extension for Windows, macOS and Linux.</p>

<p align="center">
<a href="https://github.com/apolololo/spotify-wrapped-pc/stargazers"><img src="https://img.shields.io/github/stars/apolololo/spotify-wrapped-pc?style=flat&logo=github&logoColor=white&label=stars&color=b6ff3b&labelColor=24202e" alt="GitHub stars"></a>
<img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-2ee6ff?style=flat&labelColor=24202e" alt="Platforms">
<img src="https://img.shields.io/badge/Spicetify-extension-7c3aed?style=flat&labelColor=24202e" alt="Spicetify extension">
<a href="LICENSE"><img src="https://img.shields.io/badge/license-all%20rights%20reserved-9a96aa?style=flat&labelColor=24202e" alt="License"></a>
</p>

<p align="center"><a href="https://apolololo.github.io/spotify-wrapped-pc/">Website</a> · <a href="https://apolololo.github.io/spotify-wrapped-pc/docs.html">Documentation</a> · <a href="https://apolololo.github.io/spotify-wrapped-pc/docs.html#install">Install guide</a> · <a href="https://github.com/apolololo/spotify-wrapped-pc/issues">Issues</a></p>

![Yearly Rewind stories (fictional data)](https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/stories.png)

## What is this
Yearly Rewind counts what you listen to in Spotify (music, podcasts and audiobooks) and turns it into stats and an animated Wrapped-style year in review. Open it whenever you like, not only in December.

- Stories with top artists, songs, albums and genres, listening time, listening age and quizzes
- A card to share, of your whole year or of a single story
- Private: your data stays on your computer, in a folder you choose
- Six languages, light and dark, and a menu that matches the [mcloud](https://github.com/mcloudHQ/mcloud) theme

Made by [@justttapo](https://x.com/justttapo). Not affiliated with, or endorsed by, Spotify. "Spotify Wrapped" is a Spotify trademark.

## Install
You need the desktop Spotify from [spotify.com](https://www.spotify.com/download/) (not the Microsoft Store or Snap version) and [Spicetify](https://spicetify.app). There is no mobile version: Spicetify only runs on computers.

1. **Spicetify.** Run `spicetify -v` in a terminal. If it prints a version, skip this step. Otherwise install it, and answer `Y` when it asks about the Marketplace.

   Windows (PowerShell):
   ```powershell
   iwr -useb https://raw.githubusercontent.com/spicetify/cli/main/install.ps1 | iex
   ```
   macOS and Linux:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/spicetify/cli/main/install.sh | sh
   ```

2. **Yearly Rewind.** In Spotify, open the Marketplace (shopping bag icon), then Extensions, search `Yearly Rewind` and click Install. Or use one command:

   Windows (PowerShell):
   ```powershell
   irm https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/install.ps1 | iex
   ```
   macOS and Linux:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/tools/install.sh | bash
   ```

3. **First launch.** A round button appears in Spotify's top bar. Click it, choose your language and a backup folder. Counting starts right away.

## Backup folder and permissions
In **My data**, click **Turn on** and pick a folder (Documents is fine). Without a backup folder your data stays only inside Spotify and can be lost if you reinstall or reset Spotify or Spicetify.

Spotify then asks for permission. Click **Allow on every visit** (three choices) or **Allow** (two choices), and do not click elsewhere while the window is open. The first time Spotify may only offer **Allow**, and after each restart it asks once more: choose **Allow on every visit** then.

<img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/permission-visit.png" alt="Allow on every visit" width="360"> <img src="https://raw.githubusercontent.com/apolololo/spotify-wrapped-pc/main/docs/permission-allow.png" alt="Allow" width="360">

**The window does not show anymore?** Spotify blocks it after several refusals. Close Spotify, then run the repair command from the [command cheat sheet](https://apolololo.github.io/spotify-wrapped-pc/docs.html#cmd-permission). It only resets the stored folder permission, your data is not touched.

## Help
All the commands, with when to use each one, and the fixes for common problems are in the [documentation](https://apolololo.github.io/spotify-wrapped-pc/docs.html):

- [Command cheat sheet](https://apolololo.github.io/spotify-wrapped-pc/docs.html#commands): turn off, turn on, remove, repair after a Spotify update
- [Fixing problems](https://apolololo.github.io/spotify-wrapped-pc/docs.html#fix): missing button, permission window, double install
- [Report a bug or idea](https://apolololo.github.io/spotify-wrapped-pc/docs.html#report): use the bug button at the top right of the menu, it fills in your versions and system

## Privacy
- Your history stays on your computer, in Spotify and in your backup folder.
- An anonymous counter, always on, sends a short signal every few minutes while Spotify is open: random codes, the extension version, your system, the install type and the language. Never your name, your listening or your files.
- Genres come from [MusicBrainz](https://musicbrainz.org) (your top artist names are sent to it). Updates are downloaded from this repository, and only when you click Update.

## More from the same developer
[Auto Repeat](https://github.com/apolololo/spotify-auto-repeat) keeps your repeat when you skip a song. Search `justttapo` in the Marketplace to see all my extensions.

## Support and license
Free to use. If you enjoy it, you can [buy me a coffee](https://buymeacoffee.com/justttapo), or star the repository.

© 2026 justttapo (apolololo). All rights reserved. Free to use and to share the link; no modification, republishing or selling. See [LICENSE](LICENSE) and [THIRD_PARTY.md](THIRD_PARTY.md).
