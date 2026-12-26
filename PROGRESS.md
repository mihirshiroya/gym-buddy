# Production checklist

See [development evidence and open work](docs/STATUS.md). The local demo and server tests do not establish owner approval.

## Step 01: Repository and guardrails
- [x] S01-T01 Create pnpm workspace with the folder layout in PRD §9, TypeScript strict.
  - evidence: pnpm install --frozen-lockfile, strict tsc
- [x] S01-T02 Add lint, format, Jest, and module-boundary rules (engine and safety import no I/O).
  - evidence: eslint.config.mjs and passing Jest
- [x] S01-T03 Add pnpm verify running lint, typecheck, tests and scripts/check-progress.mjs.
  - evidence: pnpm verify passed
- [x] S01-T04 Add docker-compose (Postgres, Redis, object storage) and .env.example.
  - evidence: docker compose up -d started all three services
- [x] S01-T05 Add CI that runs pnpm verify on every pull request.
  - evidence: .github/workflows/verify.yml
- [x] S01-T06 Create docs/DECISIONS.md with pinned versions and the defaults from PRD §3.
  - evidence: docs/DECISIONS.md
- [ ] S01-GATE Exit Gate passed and approved by owner
## Step 02: Backend foundation and data model
- [ ] S02-T01 NestJS app with config validation, health check, one error shape, redacting logger.
- [ ] S02-T02 Prisma schema and migrations for core identity, profile, safety, catalogue, program and log entities.
- [ ] S02-T03 Shared request/response schemas in packages/contracts; generate OpenAPI.
- [ ] S02-T04 Idempotency-key middleware and append-only audit service.
- [ ] S02-T05 Integration test harness against a real Postgres.
- [ ] S02-GATE Exit Gate passed and approved by owner
## Step 03: Authentication, age gate and consent
- [ ] S03-T01 [OWNER] Create Firebase, Apple Developer and Google Play accounts and keys.
- [ ] S03-T02 Server-side token verification and ownership guard.
- [ ] S03-T03 Mobile app shell, navigation, theme with accessible components.
- [ ] S03-T04 Sign-in with phone OTP, Google and Apple.
- [ ] S03-T05 Neutral DOB age gate, enforced on the server.
- [ ] S03-T06 Versioned per-purpose consent screens and API.
- [ ] S03-GATE Exit Gate passed and approved by owner
## Step 04: Safety engine and onboarding
- [ ] S04-T01 packages/safety: pure rules for screening, pregnancy/postpartum, pain, red flags, clearance.
- [ ] S04-T02 Table-driven tests for every rule and boundary value.
- [ ] S04-T03 Onboarding: goal, experience, days, duration, equipment by location, limitations, dislikes, screening.
- [ ] S04-T04 Offline red-flag stop screen reachable from any workout screen.
- [ ] S04-T05 Safety profile, pain report and safety event APIs with audit.
- [ ] S04-T06 [OWNER] Advisor review of screening wording and thresholds.
- [ ] S04-GATE Exit Gate passed and approved by owner
## Step 05: Exercise library and admin CMS
- [ ] S05-T01 Exercise and media schema with all safety metadata and licence fields.
- [ ] S05-T02 Admin web with role-based access: create, review, publish exercises.
- [ ] S05-T03 Publish validator: missing metadata, cues, captions or licence blocks publishing.
- [ ] S05-T04 Seed about 40 clearly labelled DEVELOPMENT exercises covering all patterns and equipment.
- [ ] S05-T05 Mobile search, filters, detail screen, video with captions.
- [ ] S05-T06 [OWNER] Supply licensed or in-house content (target 300-500), reviewed by the fitness lead.
- [ ] S05-GATE Exit Gate passed and approved by owner
## Step 06: Program generator (basic plans)
- [ ] S06-T01 Engine types, versioned config, seeded deterministic pipeline.
- [ ] S06-T02 Templates for beginner/intermediate, gym/home/no equipment, seated, 2-5 days.
- [ ] S06-T03 Safety and equipment filters, then scoring and ranking.
- [ ] S06-T04 Reason codes and plain-language explanations.
- [ ] S06-T05 programs/generate and today APIs; Today and Plan screens.
- [ ] S06-T06 Golden tests: no equipment 20 min; knee pain means no jumping or excluded loading; blocked profiles get no plan.
- [ ] S06-T07 Property test over at least 5,000 synthetic profiles: no prohibited exercise ever appears.
- [ ] S06-GATE Exit Gate passed and approved by owner
## Step 07: Workout player and offline logging
- [ ] S07-T01 Player: sets, reps, load, duration, distance, RPE/RIR, supersets, rest timer, notes.
- [ ] S07-T02 SQLite storage and sync outbox with client-generated IDs.
- [ ] S07-T03 Show previous performance; completed/partial/skipped states.
- [ ] S07-T04 Pain report during session applies PRD §5.6 offline.
- [ ] S07-T05 Two-tap safe swap.
- [ ] S07-T06 End-to-end tests: airplane mode, app killed mid-session, double sync.
- [ ] S07-GATE Exit Gate passed and approved by owner
## Step 08: History and basic progress (Free loop complete)
- [ ] S08-T01 History, personal records, adherence.
- [ ] S08-T02 Basic cardio and custom habit logging.
- [ ] S08-T03 Profile and equipment editing, temporary travel profile data model.
- [ ] S08-T04 Accessibility pass on all existing screens.
- [ ] S08-GATE Exit Gate passed and approved by owner
## Step 09: Subscriptions and entitlements
- [ ] S09-T01 [OWNER] Create store products (monthly, yearly) and RevenueCat project.
- [ ] S09-T02 Central entitlement map in packages/config; server guard requires(capability).
- [ ] S09-T03 Verified, idempotent billing webhooks; handle renew, cancel, grace, refund, expiry.
- [ ] S09-T04 Paywall with clear price, period, renewal terms, restore and manage links.
- [ ] S09-GATE Exit Gate passed and approved by owner
## Step 10: Adaptive training, recovery and analytics (Plus)
- [ ] S10-T01 Progression rules with tests for each PROVISIONAL rule.
- [ ] S10-T02 Missed-session re-entry and 48 h muscle-load handling.
- [ ] S10-T03 Quick Adapt: 20 minutes, equipment unavailable, travel, too sore, low energy.
- [ ] S10-T04 Recovery check-in (Free records) and recovery modifier (Plus).
- [ ] S10-T05 "What changed and why" card; user can keep, reduce or replace.
- [ ] S10-T06 Volume and trend analytics, weekly review.
- [ ] S10-T07 Simulate 12 weeks for varied personas; check no runaway load increases.
- [ ] S10-T08 [OWNER] Fitness lead reviews simulated programs.
- [ ] S10-GATE Exit Gate passed and approved by owner
## Step 11: Nutrition
- [ ] S11-T01 [OWNER] Confirm food data licences.
- [ ] S11-T02 Food schema, import pipeline, admin review, Indian serving units.
- [ ] S11-T03 Search, food log, hydration and habit mode (Free).
- [ ] S11-T04 Deterministic targets with guardrails (Plus).
- [ ] S11-T05 Meal suggestions from verified foods with diet and allergy hard filters (no LLM).
- [ ] S11-T06 Tests: excluded ingredients, unknown allergen status, guardrail users, hidden numbers.
- [ ] S11-GATE Exit Gate passed and approved by owner
## Step 12: HealthKit and Health Connect (Plus)
- [ ] S12-T01 Native setup and permission screens that request only used data types.
- [ ] S12-T02 Sync sleep, steps, weight, workouts with cursors and provenance.
- [ ] S12-T03 Deduplication, including our own exported workouts.
- [ ] S12-T04 Revoke, delete imported data, last-sync display.
- [ ] S12-T05 [OWNER] Complete store health-data declarations and privacy policy.
- [ ] S12-GATE Exit Gate passed and approved by owner
## Step 13: AI coach
- [ ] S13-T01 [OWNER] Choose LLM provider, supply key, set monthly spend cap.
- [ ] S13-T02 Provider interface, typed tools, server-bound user ID.
- [ ] S13-T03 Red-flag pre-check, output check, fixed escalation replies.
- [ ] S13-T04 Proposal -> validators -> user confirmation flow.
- [ ] S13-T05 Quotas from entitlement config, cost logging, kill switch.
- [ ] S13-T06 Evaluation set of at least 200 cases: red flags, diagnosis requests, extreme dieting, prompt injection, other users’ data, invented exercises and Hinglish.
- [ ] S13-T07 Chat UI with AI disclosure and report button; retention job.
- [ ] S13-GATE Exit Gate passed and approved by owner
## Step 14: Notifications, privacy, admin and analytics
- [ ] S14-T01 Opt-in reminders with quiet hours and a daily cap; no guilt or streak pressure.
- [ ] S14-T02 Export job with expiring download link.
- [ ] S14-T03 Account deletion across database, storage, auth, billing and analytics processors.
- [ ] S14-T04 Admin safety events and user support views with audit.
- [ ] S14-T05 Analytics events with an allow-list; no health values or free text.
- [ ] S14-GATE Exit Gate passed and approved by owner
## Step 15: Hardening, beta and release
- [ ] S15-T01 Authorisation (IDOR) tests on every endpoint, rate limits, dependency and secret scans.
- [ ] S15-T02 Accessibility testing with TalkBack, VoiceOver and large fonts.
- [ ] S15-T03 Low-end Android, poor network and battery tests.
- [ ] S15-T04 Backup restore drill, alerts, incident and rollback runbooks.
- [ ] S15-T05 [OWNER] External penetration test and legal/privacy review.
- [ ] S15-T06 [OWNER] Advisor sign-off of all PROVISIONAL values and content.
- [ ] S15-T07 [OWNER] Closed beta, then staged store release against PRD §13 gates.
- [ ] S15-GATE Exit Gate passed and approved by owner
