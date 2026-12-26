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
- Health import is opt-in for Plus and reads up to 20 samples per selected metric from the last seven days. Remove imports in Progress. Manage HealthKit permission separately in Apple Health.
- AI routing is off unless COACH_ENABLED=1 and COACH_URL, COACH_TOKEN, COACH_MODEL and COACH_MONTHLY_REQUESTS are configured. The endpoint must accept HTTPS chat-completions requests. Set a monetary cap with the provider and obtain privacy approval first. The app limits calls, sends only selected fitness words to the provider and displays fixed responses. It never stores chat text. This feature does not provide medical advice.
