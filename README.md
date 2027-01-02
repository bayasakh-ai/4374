# ЖИМ · Project 4374

A home training coach, habit tracker and outdoor journal. Version 10 includes daily planning, English practice, personal records, challenges and optional device sync.

## Today and the mountain

Choose the Khüiten poster position in My profile. The default pairs it with the briefing and uses a compact landscape on smaller screens. The other layouts put the full poster below all the dashboard cards or on Roadmap alone. Achievements → Year in review opens the archive year-round. The Today banner runs from December 1, 2027 through January 1, 2028, using local dates.

## English and achievements

- English rotates through 30 offline lessons. Search English or Mongolian, save favourites, mark a lesson learned, or add your own examples. A five-question quiz starts with the selected entry and prioritizes saved and personal vocabulary. Marking an entry learned or answering a question counts as a study day.
- Achievements uses existing entries, including those created before the upgrade. Distances and minutes are day totals. A record by activity uses the primary category of the day. Cumulative climb adds positive elevation gain across entries. The streak includes journal, habit, study and priority days.
- Challenges can start in the past, today or in the future. Both boundary dates count. Edits to source records recalculate badges, records and challenges. Removing a challenge leaves its source entries intact.
- The annual review counts study days, quiz answers and check-ins. Learning history, custom words, layout and challenges travel with backups and sync. The in-progress quiz stays in the open tab.

## Daily life

- Today shows a local, rules-based briefing using your own check-ins, recent activity and priorities. It does not contact an AI service, diagnose symptoms or assess medical readiness.
- Choose Going to sleep at bedtime and I’m awake in the morning. Confirm both local times before saving. The timer uses timestamps and works with the app closed. This is manual tracking without sensor detection. Enter minutes awake to adjust the estimate. One main night is recorded per wake date. Open Trends & goal for earlier dates, a sleep goal and calendar. Sleep charts show minutes while legacy journal hours round to tenths.
- Morning and evening share the day’s journal record with activities. Reopen either from Journal. A morning check-in can add three priorities. Evening reflection can add a task for tomorrow. Body includes separate morning and evening mood and energy trends.
- Use the planner arrows to change day. Tap a title to edit its due time or schedule. Checkmarks apply to individual dates. Carryover shows unfinished one-time tasks on Today. Repeating items support daily, weekdays or weekly schedules. Deleting a series clears its completion history.
- Before upgrading, export a backup and let v8 finish syncing. Close old tabs and reload the production site on each device before editing. The device key, API, credentials, backup schema and D1 table are unchanged. No database migration is needed. Avoid editing with older clients that do not know about v10 fields.

Today and Review work locally without sign-in. January 1, 2028 opens the 2027 recap.

## Deploy to Cloudflare Workers

1. Export a backup on each existing device. Close old tabs after deployment and reopen the same production URL. A cached v6 tab can keep using the old store until it closes.
2. Connect the existing Worker named `jim` to this repository. Production branch is `main`, root is the repository root, build command is `node build.mjs`, deploy command is `npx wrangler deploy`. Remove any old deploy override such as `--assets` or `--name` that conflicts with wrangler.toml. Keep production credentials away from untrusted PR builds.
3. Wrangler 4.45+ can provision and retain the D1 binding `DB` on deploy. Verify DB under the Worker’s Bindings tab. If automatic provisioning is unavailable, create a dedicated D1 database and specify its database_name and database_id under the DB entry before redeploying. The API creates the journal table on first authorized use.
4. Open the production site, select **My profile → First device setup → Generate key → Copy key**. Keep the generated 64 lowercase hex characters in your password manager. Do this once. Never paste them into GitHub, a preview build, chat, logs or a URL.
5. In **Workers & Pages → jim → Settings → Variables and Secrets**, add a **Secret** named `JIM_SYNC_KEY` with that value and deploy. Use a runtime secret, separate from build variables. Until the secret and DB are configured, the journal API returns 503 and local use is available.
6. Start with the device holding your entries. In My profile enter the key and choose **Connect & sync**. Wait for **Synced**. Open the same production URL on the second device and connect with the same key before making edits. Use **Remember key** only on a trusted browser. Otherwise reconnect after reload.
7. Test with a harmless habit check on one device and use **Sync now** from Today on the other. Verify both directions, then undo the test. Verify that an unauthenticated GET to /api/journal returns 401. Never test with real data on preview deployments.

## Storage and recovery

- The app shell is public. One shared bearer secret protects one private journal on this Worker. Anyone with the key can read or overwrite the whole cloud copy. Use separate Workers and databases for separate users. This is not end-to-end encryption. Rotate a compromised secret in Cloudflare and reconnect your devices.
- Local records and optional remembered credentials remain accessible to anyone using that browser profile. Disconnect forgets the credential and leaves local and remote records in place. To remove remote data deliberately, disconnect every device and delete the dedicated database after making a backup.
- First launch copies the previous jim-v6 state into jim-v7-device on the same origin. The old key is untouched. Backups retain the v6 record format with an optional profile and exclude the credential. Import replaces this device’s record and, when connected, can sync that replacement. Back up both devices before importing. Never commit exports, photos, routes or secrets.
- Writes save on the device first, sync shortly afterward and retry on focus, online and every 90 seconds while visible. Return to Today and close forms to receive updates. Use one tab at a time. Export immediately if device storage fails.
- Each journal is a single versioned D1 snapshot up to 1,800,000 UTF-8 bytes. Larger records stay local subject to browser quota. Simultaneous changes pause sync. Export both copies before choosing one. There is no field-level merge or in-app version history.
- After a rollback v6 sees its original data. Export v7 first if you need to transfer changes. Avoid editing both versions.

## Development

Use Node 22.13+ or 24 for the SQLite test. The builder concatenates the source modules in order, generates JIM-v10.html for local use and writes dist for Workers. Static hosting alone only provides local mode.

```sh
node build.mjs
node tests/run.cjs
node tests/offline.cjs
node tests/sync.mjs
```

Tests use mocked DOM and cache APIs plus an in-memory SQLite adapter for D1. The coach cannot assess injuries or summit readiness. GPX outlines are journal illustrations. Keep the original tracks for navigation.
