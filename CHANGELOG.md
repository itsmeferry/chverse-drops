# Changelog — CHVerse Drops

All notable updates across the **CHVerse Drops** Web Workspace, Express + Gemini 4 Hydrogen API, Native Android 17 Jetpack Compose app (`com.chversedrops.fsw`), and GitHub Actions APK Release pipeline are documented here.

---

## [0.0.1-beta] (Build `4`) — 2026-12-12

### Added
- **Separated Profile & Categorized Settings**:
  - Dedicated `Settings` screen (`SettingsView` / `SettingsScreen`) organized into **Appearance & Material You**, **Alerts & Real-Time Updates** (`Notifications Opt-In`, `Real-Time APK Auto Check`), **Security & Privacy** (`Biometric Login & Auto-Lock`, `External Link Phishing Guard`, `Walletless Research Mode`), and **Workspace & Data** (`Demo Dataset Mode`, `Replay Onboarding Walkthrough`, `Reset Local Research Data`).
  - Added TopAppBar `Settings` button and `Settings` quick shortcut row on `Profile`.
- **Connect Social Media on Profile**:
  - Interactive social media handle binding for airdrop registration readiness across **Telegram**, **X (Twitter)**, **Discord**, **GitHub**, and **TikTok / YouTube**, persisted locally (`localStorage` on Web, Jetpack DataStore `PreferencesStorage` on Android).
- **CHVerse Official Social Media Directory (`About` & `Community`)**:
  - Replaced technical license footer text in `About` with interactive **CHVerse Official Social Media** cards (`CHVERSE_OFFICIAL_SOCIALS`: 10 verified Telegram, X, Link3, Linktree, and Owner Portfolio channels protected by Phishing Guard).
- **Official Exchange & Web3 Ecosystem Partner Registry (`Community & Partnerships`)**:
  - Added **22 Official Exchange Partners** with region filter chips (`All`, `Global`, `Indonesia`, `SEA`) and bundled official local logos (`LBank`, `Binance`, `Bybit`, `Bitget`, `OKX`, `Tokocrypto`, `Pintu`, `Reku`, `Bittime`, `Tokenomy`, `BingX`, `MEXC`, `BYDFI`, `Zipmex`, `Bitrue`, `BKEX`, `MoonXBT`, `Boboo`, `CREX24`, `Aevo`, `NOBI`, `BRCDEX`).
  - Added **8 Web3 Ecosystem Partners** (`CHVerse Hub`, `The Sandbox`, `VCGamers`, `Cardano`, `Bullets`, `C-Fund`, `MediaKrypto`, `Web3 Foundation`) with verified HTTPS redirects.

### Changed
- **Ringless Theme-Reactive Profile Avatar (`ProfileMascotAvatar`)**:
  - Removed the visible circular outline border around the mascot avatar in both the TopAppBar and Profile hero card, replacing it with seamless radial Material You surface shading synced to the active theme palette and Dark/Light mode.
- **Cleaner UI & `8 Agent CHVAi` Presentation**:
  - Moved the **`8 Agent CHVAi`** heading above the full platform description in `About`, deleted the redundant `Skema Rilis Versi CHVerse Drops` card, and removed internal clutter labels (`(CHV-* Suite)`, `(CHV-* Mesh)`, `Phase 03/04/05`, `compileSdk 37 / API 37`, `Pending Review`, and footer license text) across Web and Android screens for 100% visual parity.

### Fixed
- **GitHub Actions CI Unit Test Crash (`MainActivityLaunchTest`)**:
  - Safely guarded `WorkManager.isInitialized()` / `WorkManager.initialize(...)` and periodic scheduling in `ChverseApp.onCreate()` and `UpdateCheckWorker.schedule()` so Robolectric test environments initialize cleanly without `IllegalStateException`.
- **Android Notification Swipe Deprecation**:
  - Updated `NotificationsScreen` from deprecated `confirmValueChange` on `rememberSwipeToDismissBoxState` to reactive `LaunchedEffect(dismissState.currentValue)` handling for swipe-right delete and swipe-left archive.
