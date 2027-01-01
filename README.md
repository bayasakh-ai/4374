# ЖИМ · Project 4374

A home training coach, habit tracker and outdoor journal. Version 7 adds a profile, weekly minutes goal and optional sync between trusted devices. Today and Review work locally without sign-in. January 1, 2028 opens the 2027 recap.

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

Use Node 22.13+ or 24 for the SQLite test. The builder concatenates the source modules in order, generates JIM-v7.html for local use and writes dist for Workers. Static hosting alone only provides local mode.

```sh
node build.mjs
node tests/run.cjs
node tests/offline.cjs
node tests/sync.mjs
```

Tests use mocked DOM and cache APIs plus an in-memory SQLite adapter for D1. The coach cannot assess injuries or summit readiness. GPX outlines are journal illustrations. Keep the original tracks for navigation.
