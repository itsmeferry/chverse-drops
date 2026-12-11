# CHVerse Drops

**Web3 AI-powered Airdrop Intelligence · Android 17 Material You (`com.chverse.drops`)**

[![Source code license](https://img.shields.io/badge/source%20code-Apache--2.0-blue)](LICENSE)
[![Android Target](https://img.shields.io/badge/Android-17%20(API%2037)-10B981)](android/app/build.gradle.kts)
[![Material You](https://img.shields.io/badge/Design-Material%203%20Expressive-0284C7)](src/theme/materialYou.ts)

CHVerse Drops is an airdrop research and tracking platform built for discovering, evaluating, and organizing Web3 ecosystem opportunities cleanly. It informs researchers with separate explainable scores and strict provenance states — never promising rewards, eligibility, profit, or token value.

## What Was Rebuilt & Upgraded

1. **Modern Interactive Web Workspace (`src/`, `server.ts`)**:
   - **Live Material You Dynamic Color Engine** (`src/theme/materialYou.ts`): Real-time tonal palette generation from 7 presets (Aqua Mint + 6 official CHVerse launcher themes: Cyan, Blue, Purple, Green, Pink, Amber) or any custom seed hex across Light, Dark, and System modes, plus Expressive shape scaling.
   - **Adaptive Layout (`AppShell`)**: Navigation Rail / Expanded Sidebar on desktop and Floating Capsule Bottom Navigation on mobile touch screens.
   - **5 Core Interactive Views**: `Home` (Airdrop Radar), `Explore` (search, provenance filters, state inspector, Dual-Score Explainability sheet, External Link Phishing Guard), `CHVAi` (server-side Gemini `gemini-4-hydrogen` `/api/chvai` separating Facts, Estimates, Suggestions, and Missing Data), `Tasks` (editable local checklist), and `Tracker` (editable participation tracker).
   - **Secondary Destinations**: `Notifications` (opt-in consent), `Rewards` (local XP ledger), `Profile` (walletless-first-class security posture), `Settings` (Material You Studio + Android 17 engine toggles), `Community` (Telegram & Owner Portfolio), `About CHVerse`, and `Android 17 Specs` (live documentation viewer).
2. **Android 17 (API 37) + Material 3 Expressive Native Engine (`android/`)**:
   - Upgraded SDK and toolchain to **`compileSdk = 37`**, **`targetSdk = 37`** (Android 17), `minSdk = 26`, AGP `9.1.1`, Gradle `9.3.1`, Kotlin `2.3.10`, Compose BOM `2026.10.00`, and **Material 3 Expressive `1.5.0`**.
   - Includes `material3-adaptive` (`NavigationSuiteScaffold`), Predictive Back (`enableOnBackInvokedCallback="true"`), Edge-to-Edge, `BiometricPrompt`, Custom Tabs (`browser:1.9.0`), Room `2.8.0`, DataStore `1.2.0`, WorkManager `2.11.0`, and Glance `1.2.0` in `android/gradle/libs.versions.toml`.
   - Implements `ChverseTheme.kt` (Android 17 Dynamic Color + 6 CHVerse seed schemes), `DomainModels.kt`, `UrlPhishingGuard.kt`, `MainActivity.kt`, and official adaptive launcher icons in `android/app/src/main/res/`.

## Run Locally (Web Workspace + CHVAi Server)

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run lint
npm run build
```

Set `GEMINI_API_KEY` in your server environment to enable live Gemini synthesis on `/api/chvai`. Without a server key, `/api/chvai` safely returns a transparent deterministic preview.

## Android 17 Native Project (`android/`)

Open `android/` in Android Studio (AGP 9.1.1+ / JDK 21) and sync Gradle with Android SDK Platform 37 installed:

```bash
cd android
./gradlew assembleDebug
```

> **Note:** This repository's web container runs Node.js 22 without an Android SDK toolchain, so Gradle compilation (`./gradlew`) is marked `NOT RUN` here and is intended for Android Studio or an Android CI runner.

## Security & Data Integrity

- **Five Provenance States**: `VERIFIED`, `ESTIMATED`, `DEMO`, `UNVERIFIED`, `STALE`.
- **Missing = Unknown**: Missing data (`totalRaise`, `deadline`, `followers`) renders as `"Unknown"` / `"Not disclosed"`, never `0`. Insufficient evidence renders `"Insufficient data"`.
- **Walletless First-Class & Zero Secrets**: No seed phrase or private key inputs, no automatic signing, and HTTPS-only external links behind `PhishingGuardModal` / `UrlPhishingGuard`.

## License

Source code is licensed under [Apache License 2.0](LICENSE). Visual assets, mascots, launcher artwork, and UI mockups remain subject to separate rights — see [NOTICE](NOTICE) and [docs/ASSET-LICENSE.md](docs/ASSET-LICENSE.md).
