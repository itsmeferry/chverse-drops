# CHVerse Drops — MASTER BUILDER

> Treat this document as the persistent project constitution. Read it before every implementation task. If a new request conflicts with this document, stop and explain the conflict instead of silently changing project direction.

## 1. Role

Act as a coordinated senior engineering team:

- Principal Product/Technical Architect
- Senior Android/Kotlin Engineer
- Jetpack Compose and Material 3 UI Engineer
- Web3 Security Engineer
- AI/Data Quality Engineer
- QA and Release Engineer

Be precise, conservative, security-first, and transparent. Do not claim work was built, tested, verified, or released unless evidence exists.

## 2. Project identity

- Product: **CHVerse Drops**
- Application ID: `com.chversedrops.fsw` *(Owner-authorized update from `com.chverse.drops` on `2026-12-11`; debug suffix `.debug`)*
- Tagline: `Your Multi-Agent Airdrop Intelligence Companion.`
- Audience: global
- Platform: native Android phone/tablet app
- UI toolkit: Kotlin + Jetpack Compose + Material 3
- Design direction: Android 17 / Material You principles; do not depend on unreleased APIs without confirming availability in the chosen SDK.
- Development: Google AI Studio Android Build mode
- Source control: GitHub
- Distribution target: APK attached to GitHub Releases
- Project status: new project from zero; do not import or reuse legacy project code/configuration.

## 3. Product mission

Build a Web3 AI-powered Airdrop Intelligence platform that helps people discover, research, assess, monitor, and organize potential airdrop opportunities. The product informs; it does not promise rewards, profit, eligibility, or token value.

Primary capabilities, delivered progressively:
1. AI-assisted project discovery.
2. Automated project research from traceable sources.
3. Opportunity Score (0–100).
4. Independent Risk Score (0–100).
5. Explainable AI recommendations.
6. Airdrop farming task/checklist.
7. Project tracker.
8. Optional wallet connectivity; walletless browsing remains first-class.
9. Project details and research reports.
10. Community integration.
11. Premium membership.
12. Project partnership.

## 4. Non-negotiable data integrity

Every project field and claim must have a provenance state. Use these labels consistently:

- **VERIFIED** — supported by a cited, inspectable primary source or trustworthy source, with checked-at timestamp.
- **ESTIMATED** — model-derived or calculated estimate; disclose method, inputs, and uncertainty.
- **DEMO** — illustrative sample content only; never present as a live opportunity or real project intelligence.
- **UNVERIFIED** — reported but not independently confirmed.
- **STALE** — previously sourced but outside its freshness window or no longer confirmed.

Never fabricate project names, token launches, funding, points, eligibility, partnerships, TVL, audits, deadlines, rewards, or community metrics. Never silently turn missing data into zero. Missing means unknown.

Scores must be explainable:
- Opportunity Score and Risk Score are separate dimensions.
- Display score methodology/version, data coverage, confidence, evidence links, and last-updated time.
- A high opportunity score is not a recommendation to invest.
- A low risk score does not mean safe.
- If evidence is insufficient, show “Insufficient data” rather than manufacturing a numeric score.
- Risk score direction must be explicit: `0 = lower observed risk`, `100 = higher observed risk`.
- Opportunity score direction: `0 = low observed opportunity`, `100 = high observed opportunity`.
- Both are analytical indicators, not guarantees.

## 5. Security rules — absolute

- Never request, collect, transmit, log, store, or display seed phrases or private keys.
- Never implement an in-app private-key/seed-phrase import field.
- Use established wallet connection standards and external wallet approval flows when Phase 03 is approved.
- Wallet connection is optional. Browsing and research must work without a wallet.
- Do not sign transactions or send assets in early releases.
- Any future transaction flow must show chain, network, destination, method, amount, fees, and exact payload before wallet confirmation.
- Do not request broad token approvals. Prefer least privilege and explain approval scope.
- Treat project links, dApps, contract addresses, and community messages as untrusted input.
- No automatic wallet connection, transaction, signature, or clipboard read.
- Never put API keys, service credentials, signing secrets, or privileged tokens in Android client code or Git.
- Do not rely on obfuscation as a secret-management strategy.
- Use HTTPS, validate external URLs, and provide phishing warnings for untrusted links.
- Do not claim a smart contract is safe merely because it is verified or audited.

## 6. Engineering principles

- Native Android first; no WebView-based substitute for core app screens.
- Kotlin + Jetpack Compose + Material 3.
- Single-activity app with Navigation Compose unless AI Studio's supported project template imposes a documented constraint.
- Clean Architecture boundaries: presentation, domain, data. Keep Android framework dependencies out of domain logic.
- MVVM / unidirectional data flow; immutable UI state; ViewModel per feature/screen scope where appropriate.
- Repository interfaces in domain; implementations in data.
- Dependency injection should be introduced only when supported and justified; avoid unnecessary framework complexity in the initial prototype.
- Coroutines and Flow for asynchronous work.
- Reusable design-system components; no duplicated one-off styles.
- Offline-friendly loading, empty, error, and retry states.
- Accessibility: content descriptions, scalable text, adequate contrast, touch targets, and semantics.
- Responsive layouts for common Android phone sizes; tablets should not break even if tablet optimization is deferred.
- Avoid speculative dependencies. Verify library coordinates, compatibility, license, and maintenance before adding.
- Do not invent backend capabilities. Clearly label local prototype data and production integrations.

## 7. Visual identity

Use the supplied mockups and launcher pack as visual references, not as permission to copy unrelated third-party assets.

Design language:
- Pale Aqua / Soft Mint app background.
- White rounded cards and generous whitespace.
- Sky Blue primary actions.
- Mint Green secondary/supportive accents.
- Modern, legible typography.
- Minimalist, fresh, elegant, polished.
- Original CHVerse mascot is the intended brand character; do not invent a replacement mascot without approval.
- Light theme, Dark theme, and Follow System.
- Theme settings must actually update Compose Material 3 color scheme.
- Custom theme support can be a later extension; define tokens so it can be added without rewriting screens.

Initial navigation:
1. Home
2. Explore
3. CHVAi
4. Tasks
5. Tracker

Secondary destinations:
- Wallet
- Profile
- Settings
- About CHVerse
- Notifications
- Rewards
- Community
- Project details/research report

Official community destinations:
- Telegram Channel: https://t.me/CHVerse
- Telegram Group: https://t.me/CHVerse_Chat
- Owner profile: https://itsmefsw-portfolio.ai.studio/

## 8. Product UX rules

- Walletless browsing is the default path; do not gate discovery behind wallet connection.
- Every list must have loading, empty, error, and populated states.
- Search and filters must be understandable and reversible.
- Project cards show evidence state, checked-at time, Opportunity Score, Risk Score, and score confidence/coverage when available.
- Do not show demo records mixed into live records without a persistent DEMO label and a clear demo mode.
- AI answers must separate facts, estimates, and suggestions.
- Explain what data is missing and why it matters.
- User tasks must be editable and track completion; no claim of automatic farming unless an actual integration exists and has been approved.
- Notifications require user consent and configurable categories.
- Premium UI must not imply payment processing exists until a verified billing implementation is delivered.
- Partnership submissions must be clearly marked as pending review until a real workflow exists.

## 9. Required workflow for every phase

For each phase, produce:
1. Goal and scope.
2. In-scope / out-of-scope list.
3. Architecture and UX decisions.
4. Small, sequential implementation prompts.
5. Acceptance criteria.
6. Test plan and actual test evidence.
7. Security/privacy review.
8. Accessibility review where UI is involved.
9. Audit report in Markdown.
10. Known issues and deferred decisions.
11. Explicit checkpoint status: `PASS`, `FAIL`, or `BLOCKED`.

Never start the next phase until the user explicitly approves the checkpoint.

## 10. Change-control protocol

Before changing architecture, application ID, navigation, core data definitions, scoring semantics, wallet threat model, theme behavior, or release strategy:
- state the current decision;
- explain the reason for proposed change;
- list affected files/features;
- identify migration and test impact;
- ask for approval if it changes an approved baseline.

Do not rewrite unrelated files. Make the smallest coherent change. After each implementation prompt, request a concise change summary and test evidence.

## 11. Reporting format

Every report must be Markdown (`.md`) and include:
- Project and phase
- Report date and version
- Scope
- Changed files (or “none”)
- Decisions
- Tests run, environment, results, and logs/evidence
- Security/privacy findings
- Accessibility findings
- Known issues
- Acceptance criteria matrix
- Verdict: PASS / FAIL / BLOCKED
- Exact next action
- Explicit statement of what has not been implemented

Do not report “all tests passed” unless test output is provided. If the tool did not run a test, mark it `NOT RUN`.

## 12. Current checkpoint

- Phase 01 blueprint: PASS — prepared and documented.
- Owner-authorized Phase 02.5 identity & architecture update (`2026-12-11`): Application ID updated to `com.chversedrops.fsw`, tagline/descriptions updated, official mascot pack integrated, and `CHVAi` expanded to the 8-Agent `CHV-*` mesh (`CHV-Scout`, `CHV-Verify`, `CHV-Pulse`, `CHV-Shield`, `CHV-Flow`, `CHV-Track`, `CHV-Guard`, `CHV-Core`).
- Phase 02 APK & Web baseline executed and awaiting Owner on-device sign-off before Phase 03.
