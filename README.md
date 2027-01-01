# ЖИМ · Project 4374

Personal journal and home coach for the journey to Khüiten. January 1, 2028 opens the 2027 review on launch using your device date. You can open Review any time. This is a local journal with no notification service or cloud account.

## Start

Open JIM-v6.html in a browser for a standalone trial. For daily use, upload the contents of dist or the separate JIM-Pages-v6.zip as a dedicated Cloudflare Pages project at its own origin. Use the same HTTPS address and browser each time. The hosted build includes a manifest and service worker. Allow the first online load to finish, reload, then test offline before a trip. Close all app tabs and reopen to pick up an installed update. Use a dedicated project because the service worker covers the site root.

## Keep your data

The app writes to localStorage under jim-v6. On first use it checks for khuiten-v5, khuiten-v3 and khuiten-v1 on the same origin. Export a backup in the previous app first. If the site address, browser, profile or file location changes, import the JSON manually. Import replaces all current data after confirmation. Export before importing. Backups can contain locations, finances, notes and body data in plain text. Keep them private and outside the deployment directory. The app reminds you to export after your first records and 30 days after an export. Check your downloaded copy. Clearing browser data or exhausting browser storage can lose records. Anyone with access to the same browser profile can view them. There is no authentication or cross-device sync.

## A year in ЖИМ

Use Today to check in and mark habits. Edit the existing day to combine activities under one primary category. Record multiple exercises in that entry. Open Review and write your future self a note, then add a small win when you log a day. Print / PDF uses the device print dialog.

The yearly headline includes unique dates with a journal entry or habit check. Active days have positive minutes, distance or exercise counts. Rest entries count as journal days. Missing measurements stay blank. Habit history follows the habit, so deleting a habit removes its past marks. Adventure days use a place or saved track. Passport accepts a single GPX track segment or route up to 8 MB. It estimates distance before simplifying to 400 points and draws an outline. Enter ascent manually. Keep original GPX files for navigation. Gear weight counts each selected item once. Enter fund transactions separately from gear purchases. The suggested monthly amount includes both current and target months. July 2028 is an editable placeholder.

## Develop

Use recent Node.js with no npm dependencies.

    node build.mjs
    node tests/run.cjs
    node tests/offline.cjs

The builder joins source files in the listed order into one classic script, adds the styles and panels, and writes both JIM-v6.html and dist. The tests use mocked browser APIs. For manual checks on a test origin, verify mobile navigation, a timed course, a saved journal day, JSON restore, GPX file import, PDF output and offline reload. The coach uses user-selected routines and cannot assess injuries or determine summit readiness.

## Cloudflare Pages from GitHub

Connect this repository to a new Pages project. Choose production branch `main`, framework preset None, and leave the root directory blank. Set the build command to `node build.mjs && node tests/run.cjs && node tests/offline.cjs` and output directory to `dist`. Use a recent Node.js version. Push future changes to a feature branch and open a pull request for preview before merging.

This repository is public. Use synthetic data in tests and previews. Keep personal exports, GPX files, screenshots of journals, credentials and private deployment settings out of Git. Preview URLs have separate browser storage from production.
