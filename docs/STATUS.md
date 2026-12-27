# Connected build and release status

The default app uses the API. The signed-off production release is still pending. Use synthetic data. PROGRESS.md is the original acceptance checklist, including owner gates. This table records implementation and test evidence separately.

| Stage | Implemented and checked here | Still required |
|---|---|---|
| 01 | Locked install, TypeScript, lint, Jest, Compose, hosted GitHub Actions run 51985796546 passed | Owner gates |
| 02 | Transactional pg migrations, API, route documentation, retry checks, database recovery | Complete OpenAPI request and response contracts and deployment infrastructure. The SQL migrations are authoritative. The earlier Prisma sketch is incomplete |
| 03 | Username registration, scrypt, expiring sessions, single-use recovery codes with session revocation, age gate, per-purpose consent and account isolation | Account verification, native Firebase OTP, Apple and Google sign-in, identity linking |
| 04 | Offline emergency screen, screening, structured pain reports, persistent training holds, report-specific clearance and plan snapshots | Professional review, expanded screening, reviewer operations and cross-device refresh |
| 05 | Role-checked editor, version checks, search, published-only production catalogue | Licensed and captioned media, broader safety metadata, reviewed catalogue and approval process |
| 06 | Four-week selectable blocks, consistency and variety preferences, experience, travel, profile sync and 5,000 synthetic profiles | Reviewed program templates, automated scheduling and progression goals |
| 07 | Set logging, optional metrics, rest timer, partial/skipped outcomes, swaps and retry queue. Browser tested offline and after reload | SQLCipher and device kill tests on signed native builds, multi-device conflict UX |
| 08 | History, weekly minutes, active days, rep records and preferences | Device acceptance and accessibility testing |
| 09 | Monthly and annual SDK controls, management links, verified webhook reconciliation, simulated expiry, replay, transfer and loss of access | Products, keys, sandbox purchases, live transfer/refund and restore testing and billing terms review |
| 10 | Readiness, strength suggestions, optional target fill, quick adaptations, rolling volume and activity trends and 12-week simulations | Equipment-specific increments, richer movement history, persisted decision records and fitness lead review |
| 11 | Reviewed JSON catalogue validation, diet and allergen matching, editable portions, opt-in journal nutrient summaries, food and water sync | Licensed data, expert validation of allergens, verified nutrient database and reviewed targets |
| 12 | Four selectable historical windows, paged Android reads, bounded iOS queries, atomic batches, server deduplication, revocation and deletion | Device testing, dense histories above 1,000 records per window, source changes, platform policy declarations |
| 13 | Fixed offline replies and optional AI topic routing with limits and simulated provider tests | Provider approval, monetary budget, independent safety evaluation and full tool-driven coaching |
| 14 | Browser-tested export and deletion, account controls, optional reminders, editor, configured support link, opt-in usage events with erasure | Physical notification delivery, processor deletion, retention and privacy review, staffed support |
| 15 | Dependency audit, eight-user concurrency and rate-limit checks, isolated restore drill, connected browser suite and three bundle exports | Independent security review, production-scale load tests, legal and clinical approval, store credentials, native builds, closed beta and staged release |

## Mobile prototype coverage

The [prototype inventory](../prototype/FEATURES.md) groups 55 screen states. The Expo app uses shared forms, sheets and conditionally rendered views. Visual matching still needs an on-device comparison across the inventory. The inventory labels food and water as nine screens but lists eight names. Saved recipes and the filter sheet are separate states.

| Flow | Where to verify in apps/mobile | Data and remaining checks |
|---|---|---|
| Getting started | Welcome and Connect cover the introduction, goals, experience, equipment, schedule, duration, screening, plan preview, reminders, registration, login and recovery. | Registration saves the plan with training consent. The guest path reads published exercises from GET /v1/preview/exercises. Guest entries stay in memory and disappear on exit or reload. Device reminders remain separate. |
| Today and training | Dash, App, Plan, Library, Extras, CheckIn and Coach cover the dashboard, calendar, notifications, quick actions, workout, adaptation, readiness, exercise details, live sets, rest, review, completion and safety paths. | Training holds and member history use the API. Check reminders on physical hardware and review safety guidance before launch. |
| Food and water | Kitchen, Scanner, Habits and FoodSearch cover discovery, filters, saved dishes, details, photo review, confirmation, journal, manual entry and water. | The 54 recipes and 44 ingredient estimates need nutrition and allergen review. Recent portions create independent entries. Member favourites and preferences sync with journal consent. |
| Progress | App, Review, Buddy and Dash cover progress, history, weekly review, Plus trends and milestone sharing. | XP is calculated from training history. Skips earn nothing and each day is capped at 20 XP. The six visual stages represent activity only. |
| Account | Dash, Plan, Privacy, Imports and Subscription cover profile, plan editing, health connections, consent, export, deletion, support, Plus, offers, restore, subscription and offline status. | Check live store products, exit_offer eligibility, restore, health permissions, support URL and offline recovery on release builds. |

The exercise guides project an articulated 3D skeleton into native SVG. The development library has 31 movements. Production needs reviewed published exercises with matching titles for the corresponding guides. Verify the cue, movement, range and equipment for every guide before publishing. Arbitrary new exercises do not automatically get a simulation.

Photo review works locally without a provider. For remote suggestions configure the server-only MEAL_VISION variables in .env.example with an HTTPS chat completions endpoint, model, provider name, token and a daily limit of 1–100. POST /v1/meals/vision requires authentication, journal consent and explicit approval for the named provider. Check the provider's data processing and retention terms before enabling it. The app requires review before logging estimates.

## Test boundaries

scripts/connected.sh provisions disposable PostgreSQL databases for isolated browser suites. It tests the exported React Native web app against Nest using real signup and login. It also exercises the editor through a separate test account. The browser test advances the timer clock and simulates network loss. The PostgreSQL integration suite verifies identity isolation, consent, migrations, retry semantics, expiry, cascade deletion and catalogue permissions. Billing and AI tests simulate provider responses. No external charges, store submissions or model calls are part of these tests.

Native bundles contain JavaScript and Hermes bytecode. They do not prove that Xcode or Gradle can produce signed binaries or that hardware permissions work. The release must remain private until the outstanding checks pass.

## Training safeguards and review

Plus strength targets use an experimental 8–12 rep range, two comparable sessions, effort and a same-day check-in. Increases are optional. External kg targets require a weights exercise, which the sample catalogue does not have. Calendar dates without timestamps use an inclusive two-day buffer for hard regional work. The review compares four rolling seven-day windows. Synthetic training simulations cover four starting weights over 12 weeks. Fitness review and verified equipment increments remain pending.

Training pauses for positive screens, pregnancy, emergencies, sudden or limiting pain and pain rated 4 or higher. This conservative restriction applies to the entire plan until each report is reviewed. Connected clients load outstanding report keys at login and retain locally submitted restrictions offline. Another device can have stale state until it refreshes. Use the emergency instructions immediately for warning signs.

Only after independent professional clearance, a designated reviewer authenticated with Firebase UID matching CLEARANCE_REVIEWER_UID can POST /v1/clearances with a UUID Idempotency-Key and JSON UUID fields member, report (the original request ID), and reference (the external review record). No medical documents belong in this endpoint. A clearance creates an account record and audit action. It cannot clear another report. Leave the reviewer disabled until a verified identity, clinical process and privacy controls are in place.
