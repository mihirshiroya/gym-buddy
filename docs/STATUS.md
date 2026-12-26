# Connected build and release status

The default app uses the API. The signed-off production release is still pending. Use synthetic data. PROGRESS.md is the original acceptance checklist, including owner gates. This table records implementation and test evidence separately.

| Stage | Implemented and checked here | Still required |
|---|---|---|
| 01 | Locked install, TypeScript, lint, Jest, Compose, CI configuration | Confirm remote CI and owner gates |
| 02 | Transactional pg migrations, API, route documentation, retry checks, database recovery | Complete OpenAPI request and response contracts and deployment infrastructure. The SQL migrations are authoritative. The earlier Prisma sketch is incomplete |
| 03 | Username registration, scrypt, expiring sessions, age gate, per-purpose consent and account isolation | Recovery and account verification, native Firebase OTP, Apple and Google sign-in, identity linking |
| 04 | Offline emergency screen, screening, structured pain reports, server-side blocking and recorded plan snapshots | Professional review, full screening, audited clearance flow and longitudinal restrictions |
| 05 | Role-checked editor, version checks, search, published-only production catalogue | Licensed and captioned media, broader safety metadata, reviewed catalogue and approval process |
| 06 | Deterministic sample planner, profile sync and 5,000 synthetic profile checks | Full program templates, experience and progression goals, richer multiweek plans |
| 07 | Set logging, optional metrics, rest timer, partial/skipped outcomes, swaps and retry queue. Browser tested offline and after reload | SQLCipher and device kill tests on signed native builds, multi-device conflict UX |
| 08 | History, weekly minutes, active days, rep records and preferences | Travel profiles, device acceptance and accessibility testing |
| 09 | Monthly and annual SDK controls, management links, verified webhook reconciliation, simulated expiry and duplicates | Products, keys, sandbox purchases, transfer/refund tests, restore and billing terms review |
| 10 | Readiness logging, Plus suggestions, confirmation and provisional progression rules | Full progression integration, program simulations, advanced analytics and fitness lead review |
| 11 | Reviewed JSON catalogue validation, diet and allergen matching, editable portions, food and water sync | Licensed data, expert validation of allergens, verified nutrient database and reviewed targets |
| 12 | Native read adapters, generated permission configuration, server deduplication, revocation and deletion | Device testing, historical paging, source changes, platform policy declarations |
| 13 | Fixed offline replies and optional AI topic routing with limits and simulated provider tests | Provider approval, monetary budget, independent safety evaluation and full tool-driven coaching |
| 14 | Browser-tested export and deletion, account controls, optional reminders, editor | Physical notification delivery, processor deletion, retention and privacy review, support and analytics controls |
| 15 | Dependency audit, rate limit, isolated restore drill, connected browser suite and three bundle exports | Independent security review, load tests, legal and clinical approval, store credentials, native builds, closed beta and staged release |

## Test boundaries

scripts/connected.sh provisions a disposable PostgreSQL database. It tests the exported React Native web app against Nest using real signup and login. It also exercises the editor through a separate test account. The browser test advances the timer clock and simulates network loss. The PostgreSQL integration suite verifies identity isolation, consent, migrations, retry semantics, expiry, cascade deletion and catalogue permissions. Billing and AI tests simulate provider responses. No external charges, store submissions or model calls are part of these tests.

Native bundles contain JavaScript and Hermes bytecode. They do not prove that Xcode or Gradle can produce signed binaries or that hardware permissions work. The release must remain private until the outstanding checks pass.

## Training safeguards and review

Plus strength targets use an experimental 8–12 rep range, two comparable sessions, effort and a same-day check-in. Increases are optional. External kg targets require a weights exercise, which the sample catalogue does not have. Calendar dates without timestamps use an inclusive two-day buffer for hard regional work. The review compares four rolling seven-day windows. Synthetic training simulations cover four starting weights over 12 weeks. Fitness review and verified equipment increments remain pending.

Training pauses for positive screens, pregnancy, emergencies, sudden or limiting pain and pain rated 4 or higher. This conservative restriction applies to the entire plan until each report is reviewed. Connected clients load outstanding report keys at login and retain locally submitted restrictions offline. Another device can have stale state until it refreshes. Use the emergency instructions immediately for warning signs.

Only after independent professional clearance, a designated reviewer authenticated with Firebase UID matching CLEARANCE_REVIEWER_UID can POST /v1/clearances with a UUID Idempotency-Key and JSON UUID fields member, report (the original request ID), and reference (the external review record). No medical documents belong in this endpoint. A clearance creates an account record and audit action. It cannot clear another report. Leave the reviewer disabled until a verified identity, clinical process and privacy controls are in place.
