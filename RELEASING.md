# Publishing a new version

No GitHub release is needed. Everything is read from the `main` branch, and users install an update only when they accept.

1. In `yearly-rewind.js`, change the version in **two places**: the `// VERSION:` line and `const VERSION`.
2. Write the new features (`changelog`) and bug fixes (`fixes`), in `en` and `fr`, in **both** `RELEASE` (in the app) and `version.json`, with the same version number.
3. Commit and push to `main`. Users are offered the update at their next check.

The Marketplace loads `yearly-rewind.js` directly (see `manifest.json`), so there is no other file to maintain. The repository needs the GitHub topic `spicetify-extensions` to be listed.

To test locally, copy `yearly-rewind.js` into the Spicetify `Extensions` folder and run `spicetify apply`; no release is needed.

## Writing the changelog
Write for users, not for developers. Keep it short and general: one line per change. For a bug, say in plain words what went wrong for the user ("the window could not be moved"), never how it was fixed. For interface tweaks, summarise ("popups look tidier") instead of listing every detail. If users update from the update window they already saw the notes, so the app does not show them again.

## Safety net (status.json and tags)
The app reads `status.json` from `main` (about every 4 hours and at each launch). It holds the recommended version, the versions with a known problem and one pre-recorded notice. Optional fields: `auto: false` (do not move users off faulty versions by themselves), and per notice `show` (`banner` or `toast`), `sticky: true` (cannot be hidden), `until` (`YYYY-MM-DD`) and `below` (only users on an older version). The admin page sets all of them. Only these fixed codes are accepted: `update`, `fixed`, `stay`, `rollback`, `maintenance`.

1. For every release, create a git tag `vX.Y.Z` (same as the version). The app uses the tag to go back to that exact code. The admin page has a **Tag current main** button.
2. If a release is faulty: open `https://apolololo.github.io/spotify-wrapped-pc/admin.html`, sign in with a fine-grained GitHub token (Contents: read and write, this repository only), set the recommended version to the last good one, tick the faulty version under "known problem", choose a message and publish. Users on the faulty version switch back automatically, and nobody is offered the faulty version again.
3. Also `git revert` the faulty commit on `main` when you can: the Marketplace and the install commands load `main` directly.
4. When the fix is released and tagged, set the recommended version to the new one and untick the faulty version.

Limits: copies older than 1.2.0 do not read `status.json`. A copy whose startup itself crashes cannot protect itself, only a stored override is dropped after repeated failed starts. Free text cannot be sent, and only accounts with write access to the repository can publish.

## Anonymous statistics (optional)
The app sends an anonymous signal every 5 minutes while Spotify is open, only if `status.json` contains a `stats` address and the user has not turned it off. It carries a random code made at each launch, the version, the system, the install type and the language. No IP address is stored.

Setup, once, on Cloudflare (free plan):
1. Workers & Pages, create a Worker and paste `tools/stats/worker.js` into it.
2. Storage & databases, D1, create a database, open its Console and run `tools/stats/schema.sql`.
3. In the Worker, Settings, Bindings, add a D1 binding named `DB` pointing to that database. Deploy.
4. Copy the Worker address (`https://name.workers.dev`), paste it in the admin page under Live usage, then press Publish.

The Worker only accepts signals of a fixed shape, and only returns data to a GitHub token of the owner. To turn statistics off for everyone, empty the address and publish.

## Data compatibility rules
- Never rename the database `yearly-rewind` or its stores, and never delete records during an upgrade.
- Only add fields; unknown fields must be kept as they are.
- If the meaning of a field changes, raise `SCHEMA` and convert old records in `migrate()`.
- Test an update on a copy of your data first.

Keep the header lines at the top of `yearly-rewind.js`: the update check reads the `// VERSION:` line.

## Update popup without a version change
When `yearly-rewind.js` on `main` differs from what users run, they are offered an update. To tell them what changed, edit `pending` in `version.json` (same `changelog` and `fixes` format, in `en` and `fr`). It is shown before they click **Update**. For a real new version, fill `changelog` and `fixes` instead and change the version number.

## Release file (optional)
The Marketplace and the install commands read `main`, so a GitHub release is only for people who prefer to download a file. When you create one:
1. Releases, Draft a new release, tag `v1.0.0` (same as the version).
2. Attach one file, named exactly `yearly-rewind.js` (the same file as in the repository).
3. Publish. The link `https://github.com/apolololo/spotify-wrapped-pc/releases/latest/download/yearly-rewind.js` then always points to the newest one.
