# Google AI Studio Handoff — CHVerse Drops Phase 02 UI Implementation

**Status:** Owner-approved visual direction; implementation handoff  
**Repository:** https://github.com/itsmeferry/chverse-drops  
**Branch:** `main`  
**Phase:** Phase 02 — Android Native / cross-platform implementation  
**Owner approval:** Phase 02 is approved and in progress. The attached visual direction is approved as the UI target. Do not start Phase 03.

## 1. Mandatory reference files

Before changing code, inspect these repository references:

- `design/references/CHVerse_Drops_App_UI_Mockup_HD.webp` — complete in-app UI direction.
- `design/references/CHVerse_Drops_Onboarding_Mockup_HD.webp` — separate onboarding flow.
- `design/launcher/CHVerse_Drops_Android_Launcher_Assets.zip` — Android launcher assets and resource structure.
- `design/README.md` — asset inventory, provenance, intended use, and constraints.
- `collaboration/README.md` and `collaboration/google-ai-studio/README.md` — collaboration protocol and report location.

If a reference is missing or cannot be opened, report that blocker. Do not silently substitute a different visual direction.

## 2. Product and visual direction

Implement CHVerse Drops as a polished Web3 airdrop intelligence companion.

- Material You / Material 3 inspired: clean, fresh, friendly and premium.
- Bright light surfaces, soft blue/cyan ambient gradients, subtle elevation, rounded cards, restrained shadows.
- Primary brand identity: indigo / vivid purple with cyan accents, based on the supplied launcher icon.
- Typography must be legible and hierarchy-driven. Avoid tiny labels, cramped layouts, and excessive gradients.
- Adaptive layouts for Android phones and supported web viewport sizes.
- Support light and dark themes while retaining brand consistency.
- Use supplied CHVerse Drops launcher assets; do not redraw or approximate the logo.
- Provide loading, empty, error, offline, and success states.
- Never make sample data appear to be verified live airdrops.

The in-app mockup is the source of truth for screen composition and visual hierarchy. It is a design reference, not permission to fabricate backend functionality or project data.

## 3. Global app shell and bottom navigation

Use a floating, rounded pill-style bottom navigation inspired by the supplied mockup, not a conventional full-width Material bottom bar.

Five destinations in this exact order: **Home, Explore, AI Intel, Tasks, Tracker**.

- Floating pill surface with elevation and correct safe-area/navigation-bar insets.
- Icon plus short label for each destination.
- Active destination has a clear circular or pill highlight and brand accent.
- Inactive items remain legible and accessible.
- Preserve navigation state and back-stack sensibly.
- Avoid clipping and undersized touch targets on small screens.
- Each destination must open its own real screen; do not reuse identical content for all tabs.
- Secondary screens (Project Detail, Rewards, Settings, Notifications, Profile) use appropriate top app bars and back navigation.

## 4. Approved in-app screens

### 4.1 Home
Brand/app identity, notifications and profile affordances; greeting; Airdrop Radar summary; Tracked / Joined / Success metrics; featured airdrop list with project icon, name, category, evidence status, Opportunity Score and Risk Score; See All to Explore; project tap opens detail.

### 4.2 Explore Airdrops
Search input; filter control; chips All, Verified, Trending, New; project cards with icon, name, category, layer/ecosystem where available, status, Opportunity Score, Risk Score, community indicator only if supported, and detail navigation. Search and filters must actually affect results. Include loading, empty and error states.

### 4.3 CHVAi / AI Intel
AI assistant landing surface, concise explanation, prompt input, submit action, suggested questions, response state with sources and confidence/limitations. Do not claim research works unless backend integration works. Never expose provider secrets in clients.

### 4.4 My Tasks
Completion summary and progress; task list with completion state, description, reward points only if configured, and project association. Completion must persist and validate; no cosmetic-only XP grants. Include empty/loading/error/completed states.

### 4.5 My Tracker
Filters All, Active, Completed; tracked projects with end date / remaining time only when real data exists, progress and status. Add/remove tracking and status changes must persist. Do not fabricate countdowns.

### 4.6 Project Detail
Project identity, evidence/status badge, category, description; independent Opportunity Score and Risk Score; Overview / Tasks / Community sections where data exists; features, facts and evidence links. Join / Track actions must be honest and must not imply wallet transactions. Label Demo / Estimated / Verified explicitly.

### 4.7 Rewards
Reward summary and history; explain XP and how earned. Do not imply monetary value unless redemption exists. Prevent duplicate reward grants.

### 4.8 Settings
Theme System / Light / Dark. Language only if translations exist; otherwise mark planned/disabled. Notification preferences only if delivery exists. Security/privacy entries must open real settings or be clearly marked not implemented. Include About and version.

### 4.9 Profile
Profile and account status; metrics only from persisted user data; account settings, optional wallet connection, notifications, security/privacy, appearance, help/support, about and sign out. No fake premium status or fake authenticated avatar.

### 4.10 Notifications
Notification list and category filters where supported; read/unread state and empty state. Never generate fake live airdrop alerts.

## 5. Separate onboarding flow

Use `design/references/CHVerse_Drops_Onboarding_Mockup_HD.webp` as visual reference. Implement a distinct first-launch onboarding:

1. **Splash** — supplied launcher icon, CHVerse Drops, tagline “Your Airdrop Intelligence Companion”, restrained brand motion/loading.
2. **Discover the Best Airdrops** — explain discovery of legitimate and promising Web3 opportunities without guaranteeing legitimacy.
3. **Powered by CHVAi** — explain AI research, insights and recommendations with limitations clear.
4. **Track & Manage Your Tasks** — explain task organization and activity tracking.
5. **Earn Rewards & Grow Together** — explain tasks/community and XP; do not imply cash value.
6. **Welcome to CHVerse Drops** — completion confirmation and “Start Exploring”.

Behavior:
- Show only on first launch / first eligible session.
- Skip available on informational slides, not final completion screen.
- Next advances one slide; page indicator reflects current slide and is accessible.
- Final CTA opens Home.
- Persist completion locally.
- Add “Replay onboarding” in Settings.
- Back navigation works and progress survives process recreation/configuration changes.
- Keep onboarding separate from main app navigation.
- No account or wallet required to complete onboarding.

## 6. Launcher icon integration

Inspect the supplied pack README and resource tree before copying assets.

- Use supplied adaptive foreground, monochrome layer, background/color values, adaptive icon XML and density-specific mipmaps.
- Preserve safe zone; do not clip or stretch.
- Configure standard and round adaptive launcher icons where supported.
- Check Android 13+ themed/monochrome behavior.
- Never use a mockup screenshot as a launcher asset.
- Record exactly which resources were installed and their destinations.

## 7. Architecture and engineering constraints

- Preserve repository and user work. Never reset, delete, or replace unrelated directories.
- Inspect current Android/Web implementation before editing; reuse working architecture.
- Keep Android native implementation in existing `android/` project and preserve established application ID/package unless an approved migration is documented.
- Separate UI, domain models, repositories, data sources and platform services.
- Keep shared domain/data contracts consistent between Web and Android where applicable.
- Use unidirectional state flow and lifecycle-aware collection on Android.
- Avoid giant single-file screens; build reusable components and screen-level state holders.
- Add accessibility semantics, content descriptions, keyboard navigation where relevant and adequate touch targets.
- Keep API keys/private credentials server-side; never hardcode in client bundles.
- Phishing protection must be more than HTTPS checking. HTTPS alone does not prove trustworthiness. Use explicit allowlist/reputation evidence and clear warnings without guarantees.
- Every project record must have provenance/status such as VERIFIED, ESTIMATED or DEMO. Derive status from evidence, not visual preference.
- Opportunity Score and Risk Score are independent; document inputs and never fabricate values.
- Wallet integration remains optional. No signing, approvals or transactions without explicit user intent and clear details.
- Include offline/network failure behavior appropriate to the actual data strategy.

## 8. Implementation workflow

1. Read repository README, product/architecture docs, current Android/Web source, CI workflow and collaboration notes.
2. Record a baseline report before modifying code.
3. Map each approved screen to current source files and identify gaps.
4. Propose a file-level sequence in a report; proceed with Phase 02 (already owner-approved).
5. Implement design system, launcher resources, navigation shell, onboarding, then screens in small verifiable increments.
6. Keep Web and Android behavior consistent where the product contract requires it; do not assume visual parity means identical implementation.
7. Run available format/lint/type/unit/UI/build checks after each meaningful batch.
8. Fix failures caused by your changes. Document pre-existing/environment failures with evidence.
9. Update collaboration report after each substantial milestone.
10. Do not start Phase 03 or introduce unrelated product scope.

## 9. Required collaboration reporting

Write reports only under `collaboration/google-ai-studio/`, using filename:

`YYYY-MM-DD_phase-02_<milestone>.md`

Every report includes date, source commit SHA, scope, references consulted, screens/components implemented, files created/modified/deleted (deletions need rationale), design deviations, preview availability and instructions, exact commands and test outcomes, known defects/blockers/deferred items, data provenance (DEMO / ESTIMATED / VERIFIED), and exact next handoff/action.

Never overwrite ChatGPT reports in `collaboration/chatgpt/`. Never claim tests, previews, APKs or builds succeeded unless actually run.

## 10. Definition of Done

- Approved main app mockup and onboarding are functional screens, not static screenshots.
- Floating pill bottom navigation has five working destinations.
- Launcher icon uses supplied adaptive resources correctly.
- Onboarding is first-launch only, skippable, persistent and replayable from Settings.
- Screens have appropriate loading/empty/error/success states.
- Navigation, search, filters, task tracking and settings controls work.
- No fake verified projects, fake wallet state, fake XP redemption or fabricated live notifications.
- Android build and relevant Web checks pass, or remaining failures are documented with logs and clear blockers.
- A complete Google AI Studio milestone report is committed under `collaboration/google-ai-studio/`.

## 11. Final instruction

Start by reading references and current code, then write a baseline report. Continue Phase 02 implementation without asking the owner to re-approve Phase 02. Do not start Phase 03. Preserve existing work and make focused, auditable commits.
