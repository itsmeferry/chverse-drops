# CHVerse Drops

**Your Multi-Agent Airdrop Intelligence Companion.**  
Web3 AI-Powered Airdrop Research Platform · Material You Dynamic Color · Hybrid Capacitor Android 17 (`com.chversedrops.fsw`)

[![Source Code License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-0.0.4--beta%20(code%207)-0284C7.svg)](android/app/build.gradle.kts)
[![Android Target](https://img.shields.io/badge/Android-17%20(API%2037.2)-10B981.svg)](android/app/build.gradle.kts)
[![Capacitor](https://img.shields.io/badge/Hybrid-Capacitor%208-119EFF.svg)](capacitor.config.ts)
[![Material You](https://img.shields.io/badge/Design-Material%203%20Expressive-6366F1.svg)](src/theme/materialYou.ts)
[![8-Agent CHVAi](https://img.shields.io/badge/AI-8--Agent%20CHVAi%20Mesh-00B8D9.svg)](server.ts)
[![Node.js](https://img.shields.io/badge/Web-React%2019%20%C2%B7%20Express%20%C2%B7%20Vite%208-0EA5E9.svg)](package.json)

**CHVerse Drops** is a **Hybrid Web-to-Native Capacitor** (Google AI Studio Preview, Web Workspace & Android 17 APK rendered identically from `src/`) Web3 airdrop research, provenance auditing, and progress-tracking platform. It equips researchers with separated explainable scores, strict source provenance labels, an 8-agent AI analysis mesh (**CHVAi**), and a **theme-reactive dynamic mascot** — built walletless-first without ever promising rewards, profit, eligibility, or token value.

---

## Table of Contents

1. [Core Capabilities](#1-core-capabilities)
2. [8-Agent CHVAi Mesh Architecture](#2-8-agent-chvai-mesh-architecture)
3. [Theme-Reactive Dynamic Mascot & Material You Engine](#3-theme-reactive-dynamic-mascot--material-you-engine)
4. [Data Integrity, Provenance & Explainable Scoring](#4-data-integrity-provenance--explainable-scoring)
5. [Security Posture & Walletless-First Policy](#5-security-posture--walletless-first-policy)
6. [Web Workspace Architecture (`src/`, `server.ts`)](#6-web-workspace-architecture-src-serverts)
7. [Android 17 Native Architecture (`android/`)](#7-android-17-native-architecture-android)
8. [Repository Structure](#8-repository-structure)
9. [Running Locally & Quality Checks](#9-running-locally--quality-checks)
10. [CI/CD Workflows & Debug APK Releases](#10-cicd-workflows--debug-apk-releases)
11. [Community & Official Links](#11-community--official-links)
12. [Licensing & Asset Rights](#12-licensing--asset-rights)

---

## 1. Core Capabilities

- **Evidence-First Airdrop Radar & Explore**: Discover and filter projects across Layer 1, Layer 2, DeFi, RWA, Cross-chain, and AI / DePIN with strict provenance badges, timestamped evidence links, and Demo Mode dataset isolation.
- **8 Agent CHVAi Intelligence**: Server-side Gemini (`gemini-4-hydrogen`) orchestration coordinating 8 specialized agents (`CHV-Scout` through `CHV-Core`) across **Quick Ask** and **Full 8-Agent Audit** modes, strictly separating Facts, Estimates, Suggestions, and Missing Data.
- **Ringless Theme-Reactive 4-Layer Dynamic Mascot**: Composited hood, inner trim, glowing eyes, and hexagon emblem artwork — plus seamless radial `ProfileMascotAvatar` shading — that smoothly shifts colors in real time with Material You seed presets, custom hex inputs, wallpaper dynamic colors (Android 12+), and Light / Dark / System modes.
- **Profile Readiness & Dedicated Settings**: Separated `Profile` (with interactive **Connect Social Media** handles for Telegram, X, Discord, GitHub, and TikTok / YouTube for airdrop registration readiness) and categorized `Settings` (`Appearance & Material You`, `Alerts & Real-Time Updates`, `Security & Privacy`, `Workspace & Data`).
- **Official Community, Exchanges & Web3 Partners**: Integrated registry featuring **CHVerse Official Social Media** (10 official channels), **22 Official Exchange Partners** with region filters (`All`, `Global`, `Indonesia`, `SEA`) and official logos, plus **8 Web3 Ecosystem Partners**.
- **Manual Editable Tasks & Project Tracker**: Organize personal research checklists and participation stages (`Researching`, `Farming`, `Snapshot`, `Claimable`, `Closed`) with local XP progression — zero auto-farming claims.
- **HTTPS-Only Phishing Guard**: Every outbound domain passes `validateExternalUrl` (Web) or `UrlPhishingGuard` (Android) inside an explicit confirmation modal (`PhishingGuardModal` / `PhishingGuardDialog`) before leaving the app.
- **Unified Hybrid UI Parity (`Preview = Web = Release APK`)**: Single source of truth in `src/` (6-stage onboarding flow with animated mascot, responsive Desktop Navigation Rail / Mobile Floating Capsule Bottom Bar, and Material You Dynamic Color) synchronized into the Android shell via Capacitor 8 (`cap:sync`).

---

## 2. 8-Agent CHVAi Mesh Architecture

CHVAi executes a coordinated multi-agent pipeline via `POST /api/chvai` (`server.ts`, powered by `@google/genai` `gemini-4-hydrogen` with a deterministic offline preview fallback when `GEMINI_API_KEY` is absent) and mirrors the contract in Android `ChvAiOrchestratorPreview`.

| Icon | Agent | Role | Responsibility & Output Contract | Primary Surface |
| :---: | :--- | :--- | :--- | :--- |
| ![CHV-Scout](public/agents/CHV-Scout.png) | **CHV-Scout** | Discovery Scout | Scans campaigns & testnets across L1, L2, DeFi, RWA, and DePIN (`UNVERIFIED` until verified). | Home Radar & Explore |
| ![CHV-Verify](public/agents/CHV-Verify.png) | **CHV-Verify** | Provenance Verifier | Inspects primary HTTPS domains, docs, and timestamps to enforce the 5 provenance states. | All Cards & Facts Section |
| ![CHV-Pulse](public/agents/CHV-Pulse.png) | **CHV-Pulse** | Opportunity Scorer | Evaluates opportunity signals & coverage (`0–100` or `"Insufficient data"`). | Explore & Project Detail |
| ![CHV-Shield](public/agents/CHV-Shield.png) | **CHV-Shield** | Risk & Anomaly Auditor | Flags lookalike domains, sybil traps, anonymous teams, and permission risks (`0 = lower risk`). | Explore & Suggestions Section |
| ![CHV-Flow](public/agents/CHV-Flow.png) | **CHV-Flow** | Task & Strategy Planner | Drafts editable manual research checklists with XP estimates; requires explicit user approval. | Tasks & CHVAi Drafts |
| ![CHV-Track](public/agents/CHV-Track.png) | **CHV-Track** | Deadline & Tracker Monitor | Monitors active campaign windows, snapshot estimates, and `STALE` freshness alerts. | Tracker & Notifications |
| ![CHV-Guard](public/agents/CHV-Guard.png) | **CHV-Guard** | Phishing & Payload Guard | Enforces HTTPS-only links, blocks non-HTTPS schemes, and upholds walletless-first rules. | Phishing Guard & External Links |
| ![CHV-Core](public/agents/CHV-Core.png) | **CHV-Core** | Lead Orchestrator | Coordinates all 7 specialist agents and enforces anti-hallucination 4-part structured synthesis. | CHVAi Workspace |

### Orchestration Pipeline & 4-Part Output Contract

```text
User Query + Project Context + Audit Mode (quick | full-audit)
  │
  ├──▶ [CHV-Scout]   ──▶ Indexes ecosystem & project metadata
  ├──▶ [CHV-Verify]  ──▶ Validates primary sources & assigns Provenance
  ├──▶ [CHV-Pulse]   ──▶ Scores opportunity signal (Full Audit active / Quick standby)
  ├──▶ [CHV-Shield]  ──▶ Evaluates independent risk & blind spots
  ├──▶ [CHV-Track]   ──▶ Inspects freshness window & deadline status
  ├──▶ [CHV-Flow]    ──▶ Proposes manual draft tasks (awaiting user tap)
  ├──▶ [CHV-Guard]   ──▶ Enforces GUARDED walletless & HTTPS checks
  │
  └──▶ [CHV-Core]    ──▶ Synthesizes verified 4-part response:
                         1. Observed Facts (with source + checkedAt)
                         2. Model Estimates (with method + uncertainty)
                         3. Non-Financial Suggestions (with rationale)
                         4. Missing Data & Why It Matters
```

---

## 3. Theme-Reactive Dynamic Mascot & Material You Engine

Both platforms render the official CHVerse mascot from **four aligned transparent layers**, allowing the character's cloak and inner trim to re-color dynamically without losing crisp linework, luminous eyes, or the CHVerse hexagon chest emblem:

1. **Hood & Cloak Mask** (`mascot_layer_hood_mask.png`) — Tinted using high-contrast deep tonal hood tokens so eyes remain sharp in both Light and Dark modes.
2. **Inner Trim & Contour Rim** (`mascot_layer_trim_mask.png`) — Tinted with luminous accent tokens derived from the active theme seed.
3. **Glowing Eyes** (`mascot_layer_eyes.png`) — Rendered crisp white with subtle trim-colored ambient glow (plus optional blink/float motion respecting `prefers-reduced-motion`).
4. **CHVerse Hexagon Emblem** (`mascot_layer_emblem.png`) — Preserves original official brand detailing.

Additional bundled mascot assets include `mascot_chverse_dynamic_anim.webp`, multi-density `mascot_chverse_default.png` (`mdpi`–`xxxhdpi`), and 11 official Android palette renders (`mascot_chverse_01_indigo.png` through `mascot_chverse_11_slate_gray.png`) backed by `colors_mascot.xml`.

### Material You Presets & Contrast Mapping

| Preset ID | Theme Name | Seed Hex | Mascot Hood | Mascot Trim | Launcher Artwork |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `aqua` | **Aqua Mint** (Default) | `#0284C7` | `#091F54` | `#00D8FF` | `chverse_cyan_launcher.png` |
| `cyan` | **Indigo Cyan** | `#160F80` | `#1E018A` | `#7C5CFF` | `chverse_cyan_launcher.png` |
| `blue` | **Deep Blue** | `#082670` | `#003094` | `#3385FF` | `chverse_blue_launcher.png` |
| `purple` | **Royal Violet** | `#2A0C70` | `#340090` | `#9D5CFF` | `chverse_purple_launcher.png` |
| `green` | **Emerald Teal** | `#054241` | `#004B5C` | `#00E5FF` | `chverse_green_launcher.png` |
| `pink` | **Berry Rose** | `#4C124B` | `#5C0F3D` | `#FF66C2` | `chverse_pink_launcher.png` |
| `amber` | **Warm Amber** | `#4E2B0A` | `#563500` | `#FFBA1A` | `chverse_amber_launcher.png` |

- **Web (`src/theme/materialYou.ts` + `src/components/DynamicMascot.tsx`)**: Computes full M3 surface/container/outline tokens plus `--md-mascot-hood`, `--md-mascot-trim`, and `--md-mascot-glow` for all 7 presets or any custom `#RRGGBB` hex across `Light`, `Dark`, and `System` modes and `Compact` / `Standard` / `Expressive` shape radii, composited via CSS `mask-image` with `350ms` cubic-bezier transitions.
- **Android (`CHVerseDynamicMascot.kt` + `ChverseTheme.kt`)**: Supports `CHVerseMascotPalette.DYNAMIC_MATERIAL_YOU` (reading `MaterialTheme.colorScheme` generated from Android 12+ wallpaper `dynamicLightColorScheme` / `dynamicDarkColorScheme` or `ChverseSeedPalette`), automatically computing dark high-contrast hood/trim pairs when `primaryContainer.luminance() > 0.4f` in Light Mode and animating smoothly with `animateColorAsState(tween(400))`, alongside all 11 static `CHVerseMascotPalette` presets.

---

## 4. Data Integrity, Provenance & Explainable Scoring

Per [`docs/product/MASTER_BUILDER.md`](docs/product/MASTER_BUILDER.md) §4 and [`docs/architecture/DECISION_LOG.md`](docs/architecture/DECISION_LOG.md) ADR-004:

### Five Mandatory Provenance States

| Provenance | Meaning |
| :--- | :--- |
| **`VERIFIED`** | Supported by cited, inspectable primary or trustworthy sources with a UTC checked-at timestamp. |
| **`ESTIMATED`** | Model-derived or calculated estimate with disclosed method, inputs, and uncertainty. |
| **`DEMO`** | Illustrative sample dataset for UI preview (`example.org` targets); strictly isolated from live market signals. |
| **`UNVERIFIED`** | Externally reported or rumor-stage item not yet independently confirmed. |
| **`STALE`** | Previously sourced, now outside its freshness window and flagged for re-verification. |

### Scoring & Missing-Data Rules

- **Missing = Unknown**: Undisclosed fields (`totalRaiseDisplay`, `followersDisplay`, `estimatedDeadline`) always display `"Unknown"` or `"Not disclosed"` — never coerced to `0`.
- **Insufficient Data Guard**: When evidence coverage is below threshold (e.g., `Zenith Protocol` at `28%` / `22%`), numeric scores render as `"Insufficient data"` instead of fabricated integers.
- **Separated Analytical Dimensions**:
  - **Opportunity Score (`0–100`)**: `0 = low observed opportunity`, `100 = high observed opportunity` (never financial advice).
  - **Risk Score (`0–100`)**: `0 = lower observed risk`, `100 = higher observed risk` (a low risk score never implies guaranteed safety).
  - Each score surfaces `methodologyVersion`, `dataCoveragePercent`, `confidenceLevel` (`LOW` / `MEDIUM` / `HIGH`), `evidenceLinks`, and `lastUpdatedUtc`.

---

## 5. Security Posture & Walletless-First Policy

- **Zero Seed Phrases or Private Keys**: No seed-phrase or private-key input, logging, clipboard access, or persistence anywhere in Web or Android builds.
- **Walletless First-Class Default**: Discovery, AI auditing, checklists, and tracking run completely without connecting a wallet; optional external wallet connection is explicitly deferred to Phase 03.
- **No Client-Side API Secrets**: `GEMINI_API_KEY` stays strictly server-side inside Express (`server.ts`) and is never bundled into Vite client JS (`dist/`) or the Android APK.
- **Untrusted Link Interception**: All project URLs, docs, and community links require HTTPS and must pass through `PhishingGuardModal` (Web) or `UrlPhishingGuard` + `PhishingGuardDialog` (Android) before opening externally.

---

## 6. Web Workspace Architecture (`src/`, `server.ts`)

- **Navigation Destinations (`AppShell.tsx` & `MainActivity.kt`)**:
  - **5 Primary Tabs** (Desktop Navigation Rail / Sidebar & Mobile Floating Capsule Bottom Bar): `Home`, `Explore`, `CHVAi`, `Tasks`, `Tracker`.
  - **Unified Top Bar & Secondary Views**: Persistent top bar with unread notifications badge & ringless adaptive mascot profile button leading to `Profile` (with **Connect Social Media** airdrop readiness), categorized `Settings` (Material You Studio, Real-Time APK Auto Check, Security & Privacy, Workspace & Data), `Notifications` (swipe-right remove / swipe-left archive + Clear All + real-time update banners), `Rewards` (local XP ledger & history), `Community` (Official Channels, 22 Official Exchange Partners & 8 Web3 Ecosystem Partners), and `About` (**8 Agent CHVAi** overview, **CHVerse Official Social Media**, and built-in APK Updater).
  - **6-Stage Onboarding (`OnboardingFlow.tsx` / `OnboardingScreen.kt`)**: Interactive walkthrough covering brand intro, airdrop discovery, 8-agent CHVAi mesh + Dynamic Mascot showcase, tasks/tracker, local rewards, and live Light/Dark/System Appearance Picker.
- **Backend Server (`server.ts`)**:
  - Serves static `/docs` and `/reference/preview` directories.
  - Exposes `POST /api/chvai` with structured JSON schema enforcement on `gemini-4-hydrogen` via `@google/genai`, returning `mode: 'live-gemini'` or `mode: 'demo-preview'`.
  - Mounts Vite middleware in development (`npm run dev`) and serves `dist/` SPA fallback in production (`npm start`).

---

## 7. Android 17 Hybrid Capacitor Architecture (`android/`)

Starting in **`v0.0.4-beta`**, Android runs **Capacitor 8** (`BridgeActivity` + `enableEdgeToEdge()`) wrapping the single production React + Tailwind bundle (`dist/`), guaranteeing 100% visual & behavioral parity across Google AI Studio Preview, Web, and Android APK Release while integrating `@capacitor/app` (hardware Back navigation), `@capacitor/browser` (Chrome Custom Tabs), `@capacitor/status-bar`, and `@capacitor/haptics` behind safe `Capacitor.isNativePlatform()` checks.

### Verified Toolchain & Libraries (`android/build.gradle.kts` & `android/app/build.gradle.kts`)

| Component | Version / Coordinate | Purpose |
| :--- | :--- | :--- |
| **Package / App ID** | `com.chversedrops.fsw` (`debug`: `.debug`) | Owner-approved namespace (`versionCode = 7`, `0.0.4-beta`) |
| **Capacitor Runtime** | `@capacitor/core`, `@capacitor/android` `^8.7.1` | `BridgeActivity` shell (`androidScheme: 'https'`) + Edge-to-Edge |
| **Capacitor Plugins** | `app`, `browser`, `status-bar`, `haptics` (`^8.0.2+`) | Hardware Back, Custom Tabs, StatusBar theming, tactile feedback |
| **Android SDK & JVM** | `compileSdk = 37 (minorApiLevel = 2)`, `targetSdk = 37`, `minSdk = 26` | Android 17 Minor 2 targeting, JDK 21 runtime & JVM 21 bytecode target |
| **Build System** | AGP `9.5.3`, Gradle `9.9.4` (`gradle-wrapper.properties`) | Kotlin & Java 21 Capacitor build configuration |
| **Platform & Runtime** | Core-KTX `1.19.1`, AppCompat `1.8.0`, Activity `1.13.0`, WebKit `1.18.0`, SplashScreen `1.2.0`, Coroutines `1.11.0` | Edge-to-Edge `BridgeActivity`, APK updater helper, WebView runtime |
| **Unit Testing** | JUnit `4.13.2`, Robolectric `4.18.1`, AndroidX Test Core/Runner `1.7.0`, `org.json:json:20260814` (`testImplementation`) | `DomainIntegrityTest` + `MainActivityLaunchTest` |

---

## 8. Repository Structure

```text
chverse-drops/
├── .github/workflows/
│   ├── android-debug.yml                  # CI: Vite build, cap sync, unit tests, lintDebug, Debug + Release APK & GitHub Release
│   └── quality.yml                        # CI: Node 22 tsc lint & vite build
├── capacitor.config.ts                    # Capacitor Hybrid config (com.chversedrops.fsw, dist/, androidScheme: https)
├── android/                               # Android 17 (API 37) Capacitor BridgeActivity shell
│   ├── variables.gradle                   # Capacitor Android SDK & AndroidX versions
│   ├── app/proguard-rules.pro             # R8 / ProGuard keep rules (Capacitor + CHVerse)
│   ├── app/src/main/
│   │   ├── AndroidManifest.xml
│   │   ├── java/com/chversedrops/fsw/
│   │   │   ├── ChverseApp.kt              # Notification channel setup
│   │   │   ├── MainActivity.kt            # Capacitor BridgeActivity with enableEdgeToEdge()
│   │   │   ├── core/common/               # AppVersionRule & UrlPhishingGuard
│   │   │   ├── data/update/               # ChverseUpdateManager
│   │   │   └── domain/                    # Pure Kotlin models (provenance, scores, 8-agent specs)
│   │   └── res/                           # Adaptive/mipmap launcher icons, FileProvider & keep.xml
│   └── app/src/test/java/com/chversedrops/fsw/
│       ├── DomainIntegrityTest.kt         # Provenance, phishing guard & 8-agent mesh unit tests
│       └── MainActivityLaunchTest.kt      # Robolectric BridgeActivity launch verification
├── public/
│   ├── agents/                            # 8 crisp circular RGBA PNG icons (CHV-Scout .. CHV-Core)
│   ├── mascot/                            # 4 transparent mascot layers + animated WebP + default PNG
│   └── chverse_launcher_master.png
├── src/
│   ├── components/                        # DynamicMascot, AppShell, HomeView, ExploreView, ChvAiView, TasksView, TrackerView, SecondaryViews, OnboardingFlow, PhishingGuardModal, ProjectDetailSheet, ProjectAvatar, AppearanceVisualPicker
│   ├── lib/
│   │   ├── apiConfig.ts                   # VITE_API_BASE_URL resolver for Preview vs APK builds
│   │   └── capacitorBridge.ts             # Capacitor.isNativePlatform()-guarded App/Browser/StatusBar/Haptics
│   ├── data/chverseData.ts                # 8-agent specs, provenance meta, demo dataset & URL validator
│   ├── theme/materialYou.ts               # Tonal palette + mascot hood/trim/glow generator
│   ├── App.tsx
│   ├── index.css                          # Tailwind CSS v4 + safe-area insets + Material You custom properties
│   └── main.tsx
├── docs/                                  # Product constitution, ADRs, architecture & asset license
├── collaboration/                         # Multi-agent review & Phase 02 validation logs
├── reference/                             # Reference launcher & UI preview assets
├── server.ts                              # Express backend + /api/chvai Gemini 4 Hydrogen proxy + Vite dev middleware
├── package.json
├── metadata.json
├── LICENSE                                # Apache License 2.0 (source code)
├── NOTICE                                 # Brand & visual asset exclusions
└── SECURITY.md                            # Security disclosure & Web3 policy
```

---

## 9. Running Locally & Quality Checks

### Web Workspace + CHVAi Server

**Requirements:** Node.js `22+` and npm.

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure server-side Gemini API key for live /api/chvai synthesis
cp .env.example .env
# Edit .env and set GEMINI_API_KEY="your_server_key"

# 3. Start Express + Vite dev server on http://0.0.0.0:3000
npm run dev
```

Additional commands:

```bash
npm run lint      # TypeScript type-check (tsc --noEmit)
npm run build     # Production Vite bundle -> dist/
npm start         # Serve production build via server.ts
```

> **Note:** Without `GEMINI_API_KEY`, `POST /api/chvai` safely operates in `demo-preview` mode and returns deterministic 8-agent output.

### Hybrid Android 17 Build (Capacitor Sync + Local SDK 37.2)

**Requirements:** Node.js `22+`, JDK `21`, Android SDK `platforms;android-37.2`, Build Tools `37.0.0`, Gradle `9.9.4`.

```bash
npm run cap:sync
cd android
gradle testDebugUnitTest lintDebug assembleDebug assembleRelease --no-daemon
```

Output APK paths:
- Debug: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release: `android/app/build/outputs/apk/release/app-release.apk` (or `app-release-unsigned.apk` without signing env vars)

---

## 10. Versioning Rules, CI/CD Workflows & APK Releases

### 3-Stage Versioning Rules
1. **Beta Channel**: `0.0.1-beta` through `0.1.0-beta`
2. **Alpha Channel**: `0.1.0-alpha` through `1.0.0-alpha`
3. **Production Release**: `1.0.0` onward

All in-app APK update checks (`AppVersionRule.kt` & `/api/releases/latest`) strictly rank `Beta < Alpha < Release` alongside numeric `major.minor.patch`, triggering real-time in-app & OS notifications with direct APK download & installation inside **About CHVerse Drops**.

### CI/CD Workflows
1. **Web Quality Checks (`.github/workflows/quality.yml`)** — Triggers on push/PR to `main`; runs Node.js 22 `npm install`, `npm run lint`, and `npm run build`.
2. **Android 17 Debug & Signed Release APK Build (`.github/workflows/android-debug.yml`)** — Triggers on pushes modifying `android/**`, `src/**`, `public/**`, `index.html`, `package.json`, `vite.config.ts`, `capacitor.config.ts`, or the workflow file on `main` (or manual dispatch); builds the Vite web bundle with `VITE_API_BASE_URL` and runs `npx cap sync android`, installs JDK 21 + Gradle `9.9.4` + `platforms;android-37.2`, enforces the 3-stage version format, signs Release APK using `RELEASE_KEYSTORE_BASE64` (or reuses cached persistent CI keystore `chverse-ci-release-keystore-v1`), runs `gradle testDebugUnitTest lintDebug assembleDebug assembleRelease`, and publishes both `chverse-drops-v<version>-release.apk` and `chverse-drops-debug.apk` on GitHub Releases (`v<version>` & `debug-latest`):
   - **Releases Page**: [github.com/itsmeferry/chverse-drops/releases](https://github.com/itsmeferry/chverse-drops/releases)
   - **Latest Pre-Release Assets**: [releases/tag/debug-latest](https://github.com/itsmeferry/chverse-drops/releases/tag/debug-latest)

> **Persistent OTA Keystore & Clean Upgrade Note**: When upgrading from `v0.0.1-beta` or `v0.0.2-beta` (which used per-run ephemeral CI keys), uninstall the old APK once before installing `v0.0.3-beta` or newer. From `v0.0.3-beta` onward, the cached persistent CI keystore (or owner-configured `RELEASE_KEYSTORE_BASE64`, `RELEASE_KEYSTORE_PASSWORD`, `RELEASE_KEY_ALIAS`, `RELEASE_KEY_PASSWORD` secrets) keeps the signing certificate identical so all future OTA updates install in place without package conflicts.

---

## 11. CHVerse Official Social Media & Verified Partners

### CHVerse Official Social Media (`CHVERSE_OFFICIAL_SOCIALS`)
- **Telegram Community**: [t.me/CHVerse](https://t.me/CHVerse) · **Chat Group**: [t.me/CHVerse_Chat](https://t.me/CHVerse_Chat) · **Discussion**: [t.me/CHVerse_Discussion](https://t.me/CHVerse_Discussion) · **News**: [t.me/CHVerse_News](https://t.me/CHVerse_News) · **Partnership**: [t.me/CHVerse_Partnership](https://t.me/CHVerse_Partnership)
- **X (Twitter)**: [@CHVerse_ID](https://x.com/CHVerse_ID) · [@ItsmeFSW](https://x.com/ItsmeFSW)
- **Link3 / Hub**: [link3.to/CHVerse](https://link3.to/CHVerse) · [Linktree](https://linktr.ee/CHVerse)
- **Creator & Owner Portfolio**: [itsmefsw-portfolio.ai.studio](https://itsmefsw-portfolio.ai.studio/)

### Official Exchange & Web3 Ecosystem Registry
- **22 Official Exchange Partners** (`Global`, `Indonesia`, `SEA`): LBank, Binance, Bybit, Bitget, OKX, Tokocrypto, Pintu, Reku, Bittime, Tokenomy, BingX, MEXC, BYDFI, Zipmex, Bitrue, BKEX, MoonXBT, Boboo, CREX24, Aevo, NOBI, BRCDEX — rendered with bundled local brand logos (`public/assets/partners/` & `android/app/src/main/res/drawable-nodpi/partner_*`).
- **8 Web3 Ecosystem Partners**: CHVerse Hub, The Sandbox, VCGamers, Cardano, Bullets, C-Fund, MediaKrypto, Web3 Foundation.

---

## 12. Changelog & Licensing

- **Release History**: See [`CHANGELOG.md`](CHANGELOG.md) for chronological updates across Web, Android 17 APK, CI/CD, and Ecosystem Partner registries.
- **Source Code**: Licensed under the [Apache License 2.0](LICENSE).
- **Visual & Brand Assets**: CHVerse / CHVerse Drops names, logos, 8 agent icons, mascot artwork, launcher icons, and UI mockups are **excluded** from the Apache-2.0 source-code grant and remain reserved by their rights holders — see [NOTICE](NOTICE) and [docs/ASSET-LICENSE.md](docs/ASSET-LICENSE.md).
