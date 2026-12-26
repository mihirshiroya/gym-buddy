# Gym Buddy

Illustrated React Native demo for adults, with a fixed sample movement session. It does not provide personalised recommendations. Use only sample data. Session date, planned minutes and effort are stored unencrypted on this device. Clear them in Progress.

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
