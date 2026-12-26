# Gym Buddy

React Native, Expo, NestJS and PostgreSQL. Use synthetic data while the [release checks](docs/STATUS.md) are open.

## Start the connected app

Install Node 24, pnpm 11.25.0 and Docker Compose. In the repository root run

```sh
pnpm install --frozen-lockfile
pnpm dev:connected
```

Visit http://127.0.0.1:3100. The development script starts local PostgreSQL, exports the web app and serves both UI and API from Nest. It enables sample exercises when the published catalogue is empty. Run the command again to rebuild after edits. Migrations run during startup. The health endpoint is /v1/health and route documentation is at /docs.

Create a test account with a unique username, a password of at least 15 characters and an adult birth date. Enable training and food journal consent to try both flows. In Progress open Data and reminders for sync, consent, export, sign-out and deletion. Clear history removes workouts only. Web uses session storage, so finish syncing before closing a tab. Native builds use SQLCipher and SecureStore. Pending records are scoped to the signed-in member.

For live reload, set WEB_ORIGIN to the exact Metro origin for the API and EXPO_PUBLIC_API_URL to the API origin for Expo. Restart both processes after changes. Use the same hostname for both. The optional stand-alone demo requires EXPO_PUBLIC_DEMO=1 at bundle time. Keep that setting unset for connected builds.

## Tests

Run only against local disposable databases. The browser suite starts its own API and database, exercises account and editor flows and drops that database afterwards. It needs Python Playwright with Chromium.

```sh
docker compose up -d --wait db
export DATABASE_URL=postgresql://postgres:localonly@127.0.0.1:5432/postgres
pnpm verify
pnpm --filter api integration
bash scripts/restore.sh
pnpm audit --prod
pnpm bundles
pnpm connected
```

To test the optional demo separately, launch Metro with EXPO_PUBLIC_DEMO=1 and port 3000 from apps/mobile. Run python scripts/smoke.py from the root.

## Deployment configuration

The development script is local only. For a hosted API configure DATABASE_URL, NODE_ENV=production and a TLS reverse proxy to the loopback listener on PORT (default 3100). Run pnpm --filter api start. Restrict proxy access and rate-limit at the edge. Set SERVE_WEB=1 only after building apps/mobile/dist with pnpm bundles. Web defaults to the same origin. Use WEB_ORIGIN for a separate browser origin. Keep production credentials in a secret manager. The .env.example file documents variable names. The API reads the process environment.

For native development set EXPO_PUBLIC_API_URL to your HTTPS API origin before bundling. Build from apps/mobile using pnpm exec expo run:android or pnpm exec expo run:ios on a configured build host. Use a native development build with SQLCipher. Configure owner-controlled Android package and iOS bundle identifiers, signing and distribution profiles before store builds.

### Editorial access and verified data

Set CATALOGUE_EDITOR_UID to the exact Member.subject of a designated enrolled account. Obtain it through your trusted database administration console. Restart the API and visit /editor/ to save drafts and publish reviewed moves. The editor uses the same username sign-in. Keep the variable unset to disable the editor. Only publish content after rights and safety review. GYM_SAMPLE_CATALOGUE=1 enables fallback examples outside production.

FOOD_CATALOGUE_PATH can point to a separately licensed JSON array. Each item needs a unique id, name, portion, source, licence, verified flag, ingredients, diets and allergens. Accepted categories are in packages/contracts/foods.ts. Use null when allergen information is unavailable. Empty arrays mean reviewed and none identified. Publication requires verified=true. The importer validates structure. A reviewer must verify the licence and the actual ingredients.

### Optional services

- FIREBASE_PROJECT_ID enables existing Firebase ID-token validation on the server. Native identity providers require additional setup and client implementation.
- Configure RevenueCat with member UUIDs, the plus entitlement, monthly and annual offerings and the /v1/webhooks/billing route. REVENUECAT_WEBHOOK_AUTH is the full Authorization header. REVENUECAT_API_KEY is server-only. EXPO_PUBLIC_RC_APPLE and EXPO_PUBLIC_RC_GOOGLE are public SDK keys. Purchases are hidden without the corresponding key.
- Health import is opt-in for Plus and reads up to 1,000 samples per selected metric in one of four seven-day windows. Uploads are atomic per batch of up to 100 records. Retry identical records safely. A changed sample with the same source ID conflicts and needs reconciliation. Remove imports in Progress. Manage HealthKit permission separately in Apple Health.
- AI routing is off unless COACH_ENABLED=1 and COACH_URL, COACH_TOKEN, COACH_MODEL and COACH_MONTHLY_REQUESTS are configured. The endpoint must accept HTTPS chat-completions requests. Set a monetary cap with the provider and obtain privacy approval first. The app limits calls, sends only selected fitness words to the provider and displays fixed responses. It never stores chat text. This feature does not provide medical advice.


### Recovery, privacy and journal settings

In Data and reminders, enter the current local account password and choose Create recovery code. Store the code separately in a password manager. Generating a new one replaces the previous code. Use recovery code on the sign-in screen requires the username, one-time code and a new password. A successful reset revokes all server sessions and creates a new one. Previously offline devices can retain local data until they reconnect or expire. Recovery requires a code saved before losing the password.

Optional usage analytics are off by default. Only plan_open, library_open and settings_open are accepted. Events are account-linked, exported with the account, and removed on withdrawal through consent settings. Set EXPO_PUBLIC_SUPPORT_URL to your HTTPS support page to enable the contact link. See docs/STATUS.md for reviewer access and safety limitations.

A licensed food may include a nutrients object with numeric kcal, proteinG, carbsG and fatG values for the displayed portion. All four fields are required together. The journal stores the label and source for the selected portion and discards the label when editing the food or portion before logging. Totals are hidden by default and exclude unlabelled entries. Treat journal data as user-provided. No nutrition targets are prescribed.
