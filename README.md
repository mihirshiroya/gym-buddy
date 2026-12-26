# Gym Buddy

Illustrated React Native demo for adults, with a fixed sample movement session. It does not provide personalised recommendations. Use only sample data. Session date, planned minutes and effort are stored unencrypted on this device. Clear them in Progress. Other demo data includes preferences, drafts and habits.

## Development

Use Node 24 and pnpm 11.25.0. From the workspace root run

```sh
pnpm install --frozen-lockfile
docker compose up -d
pnpm verify
cd apps/mobile
EXPO_OFFLINE=1 node_modules/.bin/expo start --web --port 3000
```

The demo runs without Docker. Compose starts development services for future backend work. On a configured native development host use `pnpm exec expo run:android` or `pnpm exec expo run:ios` in apps/mobile. Native compilation is separate from JS bundle export.

## Smoke test

Choose Adapt and select three minutes. Start a session, read the safety notice, then try Start timer and Pause. Stop returns to Today without saving. Complete three timers and choose an effort level. Reload and confirm Progress retains the entry. Clear history and verify the empty state.

The prototype is separate from the production roadmap in PROGRESS.md. The safety notice is not a clinical screening system. Authentication, remote sync and production services are pending.

With Python Playwright and Chromium installed, run `python scripts/smoke.py` from the root against Metro on port 3000 to automate this flow in a fresh browser context.

## Local services and checks

See [implementation status](docs/STATUS.md) for tested features and remaining work. The demo includes a move library, scheduled sample sessions, optional set logs, a food journal and a session guide. In Progress open Data and reminders to export or erase all demo data. Clear history removes workouts only.

Run from the repository root with local Compose defaults. Never run integration tests against production.

```sh
docker compose up -d --wait db
export DATABASE_URL=postgresql://postgres:localonly@127.0.0.1:5432/postgres
pnpm --filter api integration
bash scripts/restore.sh
pnpm --filter api start
```

The API binds to 127.0.0.1 on port 3100. Use /v1/health for readiness and /docs for route discovery. Migrations run on startup. Set FIREBASE_PROJECT_ID for Firebase ID tokens. CATALOGUE_EDITOR_UID grants publication access to one enrolled Firebase subject. RevenueCat requires REVENUECAT_WEBHOOK_AUTH (the full configured Authorization header) and REVENUECAT_API_KEY through secure server configuration. Leave them unset for local development. Never put these credentials into a mobile build.
