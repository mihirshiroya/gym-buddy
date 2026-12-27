# Mobile screen review

The screen order follows the prototype’s flow index. Both builds ran in Chromium at a 390 × 844 viewport. The Expo web build used an isolated PostgreSQL database, synthetic accounts, a published sample library and seeded Plus history. The prototype uses example data. The comparison covers visible states, including sheets and sections of longer pages.

Device-only actions, verified store prices, provider inference and pixel parity on iOS and Android remain open checks. See [release status](STATUS.md) for deployment requirements.

| # | Prototype | App behavior and differences |
|---|---|---|
| 01 | Welcome | Citron welcome with a paired-athlete mark. The other two slides show workout and meal photography. |
| 02 | Goals | Four selectable goals. The heading wraps differently in Expo. |
| 03 | Experience | Three choices and a six-step progress indicator. Returning trainees use a conservative starting pace. |
| 04 | Equipment | Home, bands and gym map to allowed equipment. Equipment can be changed in Edit plan. |
| 05 | Schedule | Two to five days. The same evenly spaced weekday calculation drives preview and plan. |
| 06 | Time | Four durations. Verify movement times sum to the selected duration. |
| 07 | Safety | Explicit screening and emergency guidance. The affirmative safety check requires an adult. |
| 08 | Plan preview | Workout days and eligible exercise names come from the current catalogue. Check the unavailable state with no published plan. |
| 09 | Reminders | Optional preset times. Physical delivery and device permission changes need native testing. |
| 10 | Create account | Includes date-of-birth and consent controls. The guest path uses temporary local data. |
| 11 | Sign in | An existing account opens its own synced plan. The guest path runs through onboarding. |
| 12 | Recovery code | Single-use code and replacement password. Old sessions are revoked. |
| 13 | Dashboard | Training and weekly activity come first in Expo. Energy, macros and hydration use account data. |
| 14 | Calendar | Planned dates open training. Logged minutes replace placeholder summaries. |
| 15 | Notifications | Reminder setup, weekly review, workout and sync status. This is a shortcuts view. |
| 16 | Quick add | Photo, meal, water, workout, readiness and journal shortcuts are available here. |
| 17 | Workout | Session card, movement durations and adaptation. Exercise guidance uses Buddy. |
| 18 | Adapt | Choose duration and equipment for one session. Quick sessions, readiness and pain actions remain available. |
| 19 | Readiness | Fatigue, interruption and soreness controls. The service saves the check-in. |
| 20 | Exercises | Search published movements and filter by seated support. Open a result for detailed instructions. |
| 21 | Movement | Play and rotate the guide. Only eligible active exercises can be used in the plan. |
| 22 | Session | Timer, set data, alternatives and pain stop. Confirm resume and offline completion. |
| 23 | Rest | Pause, resume, extend or end the countdown. The live workout stays behind a modal. |
| 24 | Session review | Effort selection saves the session. Cancel discards the draft. |
| 25 | Complete | Saved minutes, sets, effort, milestone sharing and Buddy progress. |
| 26 | Pain report | Collect location, severity and red flags. The report can place training on hold. |
| 27 | Training paused | A persistent dashboard notice replaces the prototype page. Clearance requires review. |
| 28 | Urgent help | Offline emergency instructions. The call action is India-specific and requires a phone. |
| 29 | Coach | Local guidance and optional provider routing. Emergency symptoms open urgent help. |
| 30 | Discover | A two-column grid combines recipe photos, calorie estimates and saved state. Search and category filters narrow the list. |
| 31 | Recipe | Serving illustration, ingredients, cooking method and editable weights. |
| 32 | Saved | Saved state within discovery. Membership persists through account sync. |
| 33 | Meal scan | Local camera or picker and manual entry. Provider suggestions require explicit consent. |
| 34 | Confirm meal | Editable ingredients, meal type and serving count in the scan view. Check totals before saving. |
| 35 | Journal | Daily gauge, meal cards, removal confirmation and earlier entries. Includes manual logging. |
| 36 | Add food | Named portions, optional label values, product search and repeatable recent servings. |
| 37 | Water | Eight visual segments and exact volume. Add or undo one glass independent of the display scale. |
| 38 | Diet preferences | Vegan and vegetarian options, exclusions and optional energy goal. Filters are not an allergy guarantee. |
| 39 | Progress | Weekly chart, history shortcuts and activity-based Buddy progression. |
| 40 | History | Account sessions expand to show sets. An empty account can open training. |
| 41 | Weekly review | Minutes, active days, goal and options to adapt or share. |
| 42 | Trends | Verified Plus account with seeded history. Four weeks of real aggregates replace example bars. |
| 43 | Share | Private weekly summary. Web copy and native system sharing have different controls. |
| 44 | Profile | Plan, reminders, health, privacy, support and billing links. Sign-out is under account access. |
| 45 | Edit plan | Schedule, equipment, duration and four-week rotation controls. Changes save immediately. |
| 46 | Health data | Explains import categories and consent. Live reads require a supported phone and Plus. |
| 47 | Privacy | Purpose-specific consent, export, recovery, sync and sign-out controls. |
| 48 | Export | Authenticated account JSON or local data export. Browser download is tested. |
| 49 | Delete account | Explicit confirmation distinguishes permanent account removal from local clearing. |
| 50 | Support | Emergency, sync, billing and contact paths. The contact URL requires configuration. |
| 51 | Plus | Feature and access summary. Prices must come from the native store. |
| 52 | Offer | Separate offering with no fabricated discount. Store eligibility still needs sandbox testing. |
| 53 | Restore | Restore instructions and server access check. Native purchase history requires store testing. |
| 54 | Subscription | Verified access status and native subscription management. Browser view has no checkout. |
| 55 | Offline | Actual queue count and retry. Simulated network loss is tested separately from the empty queue view. |
