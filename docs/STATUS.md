# Development status

This build is for synthetic data only. The local demo and authenticated API are independent. No public release, clinical review or owner acceptance has occurred. PROGRESS.md tracks production acceptance separately.

| Stage | Working evidence | Remaining before acceptance |
|---|---|---|
| 01 | Workspace, CI, Compose, strict type checks and Jest | Owner review |
| 02 | Nest, generated route docs, pg transaction tests, SQL migrations and audit | Complete domain schema, OpenAPI payloads and shared validation. Prisma binary host denied verified downloads |
| 03 | JWT verification, server age and consent checks, ownership tests with injected identities | Firebase project and mobile OTP, Google, Apple, device session management and end-to-end consent |
| 04 | Local stop guidance, screening and pain boundaries in scripts/rules.mjs | Reviewed screening questionnaire, structured pain reporting, audited clearance, persisted restrictions |
| 05 | Nine development examples, device search, server publication validation | Full safety metadata, CMS UI, editorial review, licences and captioned media |
| 06 | Sample schedule, goal and equipment filters, 5,000 profile tests | Full templates, experience, scoring and server plan persistence |
| 07 | Timers, swaps, optional reps/load, device drafts, reload smoke test and separate server set endpoint | SQLite outbox, signed-in replay, remaining logging fields, device kill and offline tests |
| 08 | History, weekly minutes, active days, rep records, preferences | Real-device acceptance, travel profile, broader accessibility testing |
| 09 | Authenticated RevenueCat reconciliation, expiry tests and Plus checks | Store accounts, stable identity mapping, sandbox lifecycle, paywall, purchase, restore and management UI |
| 10 | Consent-aware recovery endpoint and provisional progression tests | Integrate into plans and UI, travel, trends, simulations and professional review |
| 11 | Local food and water entries. Isolated filter and target tests | Licensed database, verified allergen taxonomy, reviewed nutrition targets and suggestions |
| 12 | Consent and tier checks, import deduplication and revocation via API | Native permissions, connectors, cursors, device provenance tests and declarations |
| 13 | Fixed offline guide, escalation examples. No model calls | Provider, budget, quotas, reviewed triage, tools and safety evaluation |
| 14 | Demo JSON export and erasure, optional native reminder code, API export and deletion | Device delivery tests, external processor erasure, admin, export jobs, privacy and analytics review |
| 15 | Production dependency audit, loopback rate limit, CI integration tests, isolated restore drill and browser smoke | Distributed controls, release credentials, accessibility and performance tests, legal, medical and independent security reviews, closed beta and store releases |

## Validation

Run the commands in README.md. The Playwright test uses an isolated browser context and advances the timer clock. The integration suite injects a test verifier into a temporary loopback API and exercises a real Postgres instance. It cannot prove a live provider accepts a credential. The restore drill compares table counts in a temporary database during a quiet interval. It does not establish disaster recovery for a deployed service.

The cloud can export JavaScript bundles for all platforms. Native binaries, notification delivery, HealthKit, Health Connect and store transactions require separate platform testing. Dependency overrides in pnpm-workspace.yaml address audit findings in Expo and SVG tooling. Recheck them with each SDK update, including native builds.
