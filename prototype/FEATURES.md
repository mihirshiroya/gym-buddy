# Gym Buddy · Proposed mobile experience

This isolated interactive design uses synthetic data. It does not change apps/mobile, store account details, call external services or charge anyone. The PDF is a chapter guide, not a transcript. The features below are design proposals for Gym Buddy.

| Guide topic | Prototype decision | Production validation |
|---|---|---|
| Product creation | Start from today's training and nutrition. Log a set or meal with one primary action. | Check time to first completed session and journal entry separately. |
| Onboarding at 2:08:06 | Show value first. Ask about goals, training experience, environment, time and safety. Preview the actual plan before asking for an account. Make reminders optional. | Check drop-off per question with consent. Keep screening and urgent help available to everyone. |
| Monetization and Superwall | Offer Plus from advanced features after the free preview. Show both billing periods, renewal terms, restore and free paths. | Use verified store products and the existing entitlement service. No new tracking or paywall SDK in this demo. |
| Exit offers and price tests | Separate eligible offer example. Declining always returns to free access. | Test only store-approved eligibility and pricing. Compare retained subscriptions and refunds, not clicks alone. |
| Retention | Adapt a busy day, review the week, save recipes, set reminders and resume the routine. | Evaluate repeat workouts and reminder opt-outs. Do not transmit health data in product analytics. |

The Citron redesign shares its graphite surfaces, electric lime accents and paired-athlete illustration with the mobile app through apps/mobile/design.ts. The OpenUI prototype retains the original demo data and screen index. The connected app puts training first and uses a two-column recipe grid. Scan results and nutrient values are examples that require confirmation. Founder, advertising and hiring chapters do not define mobile features.

## Screen inventory

| Flow | Screens | What to try |
|---|---|---|
| Getting started · 12 | Welcome, Goals, Experience, Equipment, Schedule, Time, Safety, Plan preview, Reminders, Create account, Sign in, Recovery code | Choose endurance, no equipment, two days and ten minutes. Review the proposed days and exercises. Skip reminders and continue as a guest. |
| Today and training · 17 | Dashboard, Calendar, Notifications, Quick add, Workout, Adapt, Readiness, Exercises, Movement, Session, Rest, Session review, Complete, Pain report, Training paused, Urgent help, Coach | Shorten a workout, swap a movement, log sets, finish and review effort. The pain path offers a simulated training pause. |
| Food and water · 9 | Discover, Recipe, Saved, Meal scan, Confirm meal, Journal, Add food, Water | Search and star a recipe. Try the sample scan, remove ingredients and adjust servings before confirming. Undo a journal entry or glass of water. |
| Progress · 5 | Progress, History, Weekly review, Trends, Share | Review the sample week, compare set counts and prepare a private milestone preview. |
| Account and Plus · 12 | Profile, Edit plan, Health data, Privacy, Export, Delete account, Support, Plus, Offer, Restore, Subscription, Offline | Inspect consent choices, download a sample JSON export, compare billing periods, decline an offer and reset the session. |

## Prototype boundaries

The screen index intentionally allows direct inspection of routes, including premium screens. It is not access control. Authentication, health permissions, safety review, subscription status, notifications, coaching and sync are simulated. The daily energy number responds to meal edits. The macro bars, historical sessions and weekly charts use illustrative fixtures. No image recognition, clinical recommendations, real sharing, payment, cloud storage or device integration occurs here.
