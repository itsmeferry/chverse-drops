# CHVerse Drops

**Web3 Airdrop Intelligence & Execution Platform**  
Wallet-Gated Non-Custodial Research · 8-Agent CHVAi 2-Stage Pipeline · Material You Dynamic Color · Hybrid Capacitor Android 17 (`com.chversedrops.fsw`)

[![Source Code License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-0.1.7--beta%20(code%2015)-0284C7.svg)](package.json)
[![Android Target](https://img.shields.io/badge/Android-17%20(API%2037.2)-10B981.svg)](android/app/build.gradle.kts)
[![Capacitor](https://img.shields.io/badge/Hybrid-Capacitor%208-119EFF.svg)](capacitor.config.ts)
[![Material You](https://img.shields.io/badge/Design-Material%203%20Expressive-6366F1.svg)](src/theme/materialYou.ts)
[![8-Agent CHVAi](https://img.shields.io/badge/AI-8--Agent%20CHVAi%20V2-00B8D9.svg)](server/chvaiEngine.ts)
[![Node.js](https://img.shields.io/badge/Web-React%2019%20%C2%B7%20Express%20%C2%B7%20Vite%208-0EA5E9.svg)](package.json)

**CHVerse Drops** is a **Hybrid Web-to-Native Capacitor** (Google AI Studio Preview, Web Workspace & Android 17 APK rendered identically from `src/`) Web3 airdrop intelligence and execution platform. It combines a mandatory **non-custodial Wallet Auth Gate**, an autonomous **8-Agent CHVAi** pipeline with **2-Stage Evaluation (Primary Data → Social & Community Escalation)**, a **Manual Airdrop Auditor**, wallet-bound **My Work & Proactive Reminders**, and a protected **Dev Console** for custom scout sources and referral overrides.

---

## Table of Contents

1. [Core Capabilities (V2 Architecture)](#1-core-capabilities-v2-architecture)
2. [Mandatory Wallet Auth Gate & Security](#2-mandatory-wallet-auth-gate--security)
3. [8-Agent CHVAi & 2-Stage Evaluation Pipeline](#3-8-agent-chvai--2-stage-evaluation-pipeline)
4. [4-Tab Workspace, Dev Console & Material You Mascot](#4-4-tab-workspace-dev-console--material-you-mascot)
5. [Standar Aturan Versi APK (Global Versioning Rule)](#5-standar-aturan-versi-apk-global-versioning-rule)
6. [Backend API & Android Hybrid Architecture](#6-backend-api--android-hybrid-architecture)
7. [Running Locally & Quality Checks](#7-running-locally--quality-checks)
8. [CI/CD Workflows & APK Releases](#8-cicd-workflows--apk-releases)
9. [Official Community, Licensing & Asset Rights](#9-official-community-licensing--asset-rights)

---

## 1. Core Capabilities (V2 Architecture)

- **Onboarding Carousel & Wallet Auth Gate (`OnboardingFlow.tsx` → `WalletAuthGate.tsx`)**: Auto + manual onboarding carousel showcasing the CHVerse mascot and 8 orbiting agents, followed by **Create New Wallet** (100% client-side 12-word BIP-39 + 6-digit PIN `PBKDF2`/`AES-GCM-256` with **Create & Backup Phrase** or **Backup Nanti → Home**), **Import Wallet** (12/24 words), **Connect External Wallet** (EIP-1193 + deep-links with SIWE + resilient on-device EIP-191 fallback), **Dev Login** (with standalone on-device fallback), and live **API Online / On-Device** status.
- **Automatic Multi-Device Adaptive UI (`useDeviceProfile.ts`)**: Continuously detects platform (`android-apk`, `mobile-web`, `desktop-web`), orientation, `visualViewport` soft-keyboard height, compact phones (`<360px`), foldables, tablets, and desktops to tune grid columns, card density, gauge dimensions, and recovery-phrase layouts automatically.
- **Decluttered Home Discovery, M3 Info Pills & Live Search (`HomeView.tsx`, `SocialIcons.tsx`, `AirdropDetailSheet.tsx`)**: Compact header with live sync pulse (`Sync Realtime`), slim `CHVAi Radar` / `My Work` quick-jump strip, category counters, sort pills (`Top`, `Terbaru`, `Easy`), tonal Material 3 Info Pills, authentic brand social chips (`X`, `Discord`, `Telegram`, `GitHub`, `Medium`), direct `airdrops.io` WP-JSON/RSS ingestion + Gemini grounding fallback, on-demand **`Cari Live`** 8-agent audit search, 3-minute visible-tab polling, and full **`AirdropDetailSheet`** with **1:1 task-to-instruction mapping** into **My Work**.
- **CHVAi 8-Agent Radar & Manual Audit (`ChvAiView.tsx`)**: Semi-circular SVG radar gauge, live `Active Sources` & `Tasks Tracked` metrics, plus real-time 8-agent auditing returning `LAYAK DIKERJAKAN`, `PANTAU DULU`, or `TIDAK LAYAK / BERBAHAYA` verdicts and one-tap **Save to My Work**.
- **My Work & Proactive Reminders (`MyWorkView.tsx`)**: Top search bar, status filters, horizontal project headers, checklists, TX/notes tracking, and `CHV-Track` proactive reminders (`/api/work*`, `/api/reminders*`, with automatic standalone on-device persistence).
- **Ecosystem Hub, Minimalist Settings & Real-Time Notification Bar (`HubView.tsx`, `SecondaryViews.tsx`, `NotificationsPanel.tsx`)**: Deferred wallet backup reveal, **Profile**, **Rewards**, **Notifications** (live Top-Bar Notification Bar + `Unread | Read | Archived` tabs, `Today | Yesterday` groups, swipe-right delete, swipe-left archive, and real-time Android/Web phone push alerts), **Community** (Alpha Feed, Leaderboard, Diskusi, 22 Exchange & 8 Web3 Partners), **Settings** (grouped **General / Security & Privacy / Workspace & Data** cards, 3-phone `System | Light | Dark` picker + `AMOLED Pure Black (#000)`, Android 12–17 Wallpaper **Material You Dynamic Color**, 11 **CHVerse Seed Palettes**, integrated **App Updates** with strict `-debug.apk` exclusion & direct `FileProvider` install, & Web App PWA Install), concise **About**, and PIN-protected **Dev Console** (`DevConsoleModal.tsx`).
- **144Hz High-Refresh-Rate Architecture & Gesture Navigation**: Peak display refresh-rate window mode (`144Hz` / `120Hz`), globally hidden scrollbars across Preview/Web/APK, swipe-right App Drawer gesture, GPU-composited floating bottom navbar (`translate3d`), `@tanstack/react-virtual` list virtualization, Web Worker offloading (`chvaiCompute.worker.ts`), ART `baseline-prof.txt`, WorkManager 6-hour background Release APK preload (`ChverseBackgroundWorker.kt`), PWA `autoUpdate` Service Worker, Live Updates notifications, Interactive PiP monitor, Continue-On handoff, and physical keyboard shortcuts (`Alt+1..4`, `Alt+S`, `Alt+M`).

---

## 2. Mandatory Wallet Auth Gate & Security

- **100% Client-Side Key Generation**: New 12-word mnemonics (`ethers.Wallet.createRandom()`) are generated strictly in the browser/WebView, optionally confirmed via **Create & Backup Phrase** (with PIN-gated deferred backup in Hub when choosing **Backup Nanti**), and encrypted with a 6-digit PIN via `PBKDF2` + `AES-GCM-256`. Private keys and seed phrases are **never** sent to the backend or stored in plaintext.
- **HMAC-Signed Sessions & Strict CORS**: Auth sessions and Dev Console tokens use server-verified HMAC-SHA256 Bearer tokens held in JS memory only (never `localStorage`), with origin-allowlist CORS and anti-SSRF + HTTPS enforcement on outbound and audit URLs.
- **HTTPS-Only Phishing Guard**: Every outbound domain passes `validateExternalUrl` (Web) / `UrlPhishingGuard` (Android) and `PhishingGuardModal` confirmation before opening externally.

---

## 3. 8-Agent CHVAi & 2-Stage Evaluation Pipeline

| Icon | Agent | V2 Role | Primary Output |
| :---: | :--- | :--- | :--- |
| ![CHV-Scout](public/agents/CHV-Scout.png) | **CHV-Scout** | Discovery Scout | Aggregates curated ecosystems & developer `customSources`. |
| ![CHV-Verify](public/agents/CHV-Verify.png) | **CHV-Verify** | Provenance Verifier | Checks Website, Chain, Funding, Backers, and official social handles. |
| ![CHV-Pulse](public/agents/CHV-Pulse.png) | **CHV-Pulse** | Opportunity & Escalation | Scores Stage 1 data (`0–100`); triggers **Stage 2 Social Escalation** when weak/undisclosed. |
| ![CHV-Shield](public/agents/CHV-Shield.png) | **CHV-Shield** | Risk & Security Auditor | Flags drainers, sybil traps, clone domains, and fake hype (`0 = lower risk`). |
| ![CHV-Flow](public/agents/CHV-Flow.png) | **CHV-Flow** | Task Strategy Planner | Generates structured manual checklists per airdrop category. |
| ![CHV-Track](public/agents/CHV-Track.png) | **CHV-Track** | Deadline & Reminders | Tracks campaign status changes and generates wallet-bound reminders. |
| ![CHV-Guard](public/agents/CHV-Guard.png) | **CHV-Guard** | Phishing & Link Guard | Enforces HTTPS-only links and anti-SSRF domain inspection. |
| ![CHV-Core](public/agents/CHV-Core.png) | **CHV-Core** | Lead Orchestrator | Synthesizes all 7 agents into `PASSED` / `WATCH` / `REJECTED` (`LAYAK` / `PANTAU` / `TIDAK_LAYAK`). |

---

## 4. Material You Navigation Shell, App Drawer & Floating Navbar

- **4 Primary Tabs + Slide-Over App Drawer** (`AppShell.tsx`):
  1. `Home` — Bento Grid top pick, CHVAi & My Work cards, category filters, and Curated Drops.
  2. `CHVAi` — Semi-circular radar gauge, `Active Sources` & `Tasks Tracked`, and Manual Airdrop Audit.
  3. `My Work` — Top search bar, status filters, horizontal project cards, notes/TX hash, and `CHV-Track` proactive alerts.
  4. `Hub` — Active wallet summary, deferred backup reveal, 6 secondary module shortcuts, and protected **Dev Console**.
- **Secondary Views & Top App Bar Titles**: `Profile`, `Rewards`, `Notifications`, `Community` (Alpha Feed, Leaderboard, Diskusi, 10 CHVerse channels, 22 official exchange partners, 8 Web3 partners), `Settings` (grouped Material 3 cards, Material You palettes, **App Updates**, Server API), and `About` — all sharing unified header titles & back navigation inside the Top App Bar plus swipe-right App Drawer opening.

---

## 5. Standar Aturan Versi APK (Global Versioning Rule)

CHVerse Drops enforces a structured 4-stage versioning standard across `package.json` (single source of truth), `scripts/sync-version.mjs`, `android/app/build.gradle.kts`, `AppVersionRule.kt`, `server.ts`, `CHANGELOG.md`, and CI/CD (`.github/workflows/android-release.yml`):

**`alpha` → `beta` → `rc` → `stable`**

| Phase | `versionName` Range | Increment | Purpose |
| :--- | :--- | :--- | :--- |
| **Alpha** | `0.0.1-alpha` – `0.0.9-alpha` | `+0.0.1` | Internal developer testing; features incomplete. |
| **Beta** | `0.1.0-beta` – `0.9.0-beta` *(hotfix: `0.1.7-beta`)* | `+0.1.0` *(+`0.0.1` hotfix)* | Feature-complete public/limited testing (current: **`0.1.7-beta`**, `versionCode = 15`). |
| **RC** | `1.0.1-rc` – `1.0.9-rc` | `+0.0.1` | Feature freeze; critical bug fixes only before stable release. |
| **Stable** | `1.1.0` *(post-release: `1.1.1`, `1.2.0`, `2.0.1-rc` → `2.1.0`)* | `+0.0.1` / `+0.1.0` | Production release. |

- **`versionCode`**: Strictly increments **`+1`** on every APK build (`14` → **`15`**).
- **Git Tags**: Strictly `v`-prefixed (`v0.1.7-beta`, `v1.0.1-rc`, `v1.1.0`).
- **Full Documentation**: [`docs/architecture/APP_VERSION_RULE.md`](docs/architecture/APP_VERSION_RULE.md) & [`docs/architecture/CHVERSE_DROPS_V2_BLUEPRINT.md`](docs/architecture/CHVERSE_DROPS_V2_BLUEPRINT.md).

---

## 6. Backend API & Android Hybrid Architecture

- **Backend (`server.ts`, `server/db.ts`, `server/chvaiEngine.ts`)**:
  - Atomic JSON persistence at `data/chverse-db.json` (tables: `usersWallets`, `airdrops`, `customSources`, `userWorkProgress`, `reminders`, `auditLogs`, `workerState`, `adminConfig`).
  - Uses server-side `@google/genai` (`gemini-4-hydrogen`) when `GEMINI_API_KEY` is configured, with full deterministic 2-stage fallback offline and client-side `localFallbackApi.ts` resilience.
  - Exposes `/api/health`, `/api/auth/*`, `/api/drops`, `/api/chvai/audit`, `/api/chvai/worker/*`, `/api/work*`, `/api/reminders*`, `/api/admin/*`, and `/api/releases/latest`.
- **Android 17 (`android/`)**:
  - Capacitor 8 `BridgeActivity` (`com.chversedrops.fsw`, `minSdk = 26`, `compileSdk = 37.2`, `targetSdk = 37`, Java/JVM `21`, Gradle `9.9.4`) with `ChverseUpdaterPlugin` for direct in-app Release APK downloading & installation.
  - Reads backend URL dynamically via runtime `Server API` settings, `VITE_API_BASE_URL`, or public fallback with seamless on-device offline mode.

---

## 7. Running Locally & Quality Checks

```bash
# Install dependencies
npm install

# Optional: configure server secrets
cp .env.example .env
# Set GEMINI_API_KEY (optional) and ADMIN_SECRET_PIN (or claim Admin PIN on first login)

# Start Express + Vite dev server on http://0.0.0.0:3000
npm run dev

# Sync version from package.json into Android & frontend constants
npm run sync:version

# TypeScript check & production build
npm run lint
npm run build

# Sync web bundle to Capacitor Android
npm run cap:sync
```

For Android SDK compilation (`platforms;android-37.2`, JDK 21, Gradle 9.9.4):

```bash
cd android
gradle testDebugUnitTest lintDebug assembleDebug assembleRelease --no-daemon
```

---

## 8. CI/CD Workflows & APK Releases

1. **Web Quality Checks (`.github/workflows/quality.yml`)**: Runs `npm ci || npm install`, `npm run lint`, and `npm run build` on every push/PR to `main`.
2. **Android 17 Debug & Release APK Build (`.github/workflows/android-release.yml`)**: Reads `version` from `package.json`, validates `# Standar Aturan Versi APK`, runs `npm run cap:sync` with `vars.API_BASE_URL`, restores `chverse-ci-release-keystore-v1` (or `RELEASE_KEYSTORE_BASE64`), runs Gradle unit tests/lint/Debug+Release APKs, extracts release notes dynamically from `CHANGELOG.md`, and publishes to GitHub Releases (`v<version>` & `debug-latest`).

---

## 9. Official Community, Licensing & Asset Rights

- **Official Socials**: [t.me/CHVerse](https://t.me/CHVerse) · [@CHVerse_ID](https://x.com/CHVerse_ID) · [@ItsmeFSW](https://x.com/ItsmeFSW) · [link3.to/CHVerse](https://link3.to/CHVerse) · [Portfolio](https://itsmefsw-portfolio.ai.studio/)
- **Release History**: See [`CHANGELOG.md`](CHANGELOG.md).
- **Source Code**: Licensed under [Apache License 2.0](LICENSE).
- **Brand & Visual Assets**: Mascot layers, 8-agent icons, launcher icons, and partner assets remain reserved by their rights holders — see [`NOTICE`](NOTICE) and [`docs/ASSET-LICENSE.md`](docs/ASSET-LICENSE.md).
