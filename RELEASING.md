# Publishing a new version

No GitHub release is needed. Everything is read from the `main` branch, and users install an update only when they accept.

1. In `yearly-rewind.js`, change the version in **two places**: the `// VERSION:` line and `const VERSION`.
2. Write the new features (`changelog`) and bug fixes (`fixes`), in `en` and `fr`, in **both** `RELEASE` (in the app) and `version.json`, with the same version number.
3. Commit and push to `main`. Users are offered the update at their next check.

The Marketplace loads `yearly-rewind.js` directly (see `manifest.json`), so there is no other file to maintain. The repository needs the GitHub topic `spicetify-extensions` to be listed.

To test locally, copy `yearly-rewind.js` into the Spicetify `Extensions` folder and run `spicetify apply`; no release is needed.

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
