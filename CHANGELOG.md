# Changelog — CHVerse Drops

All notable updates across the **CHVerse Drops** Web Workspace, Express + Gemini 4 Hydrogen API, Native Android 17 Jetpack Compose app (`com.chversedrops.fsw`), and GitHub Actions APK Release pipeline are documented here.

---

## [0.0.4-beta] (Build `7`) — 2026-12-12

### Changed
- **Hybrid Web-to-Native Capacitor Architecture (`100% Unified Preview = Web = Release APK`)**:
  - Migrated the Android app shell (`MainActivity.kt`) from duplicate Jetpack Compose UI screens to Capacitor `BridgeActivity` (`@capacitor/core`, `@capacitor/android`) rendering the exact production React 19 + Tailwind CSS v4 bundle (`dist/`) directly via `npx cap sync android`.
  - Removed duplicate native Compose screens, theme files, DataStore/WorkManager repositories (`ui/`, `core/designsystem/`, `data/repository/`, `data/local/`, `data/remote/`, `di/`, `domain/repository/`) while preserving `applicationId = "com.chversedrops.fsw"`, all adaptive/mipmap launcher icons, `AndroidManifest.xml` permissions, and `DomainModels.kt` / `UrlPhishingGuard.kt` / `AppVersionRule.kt` unit tests.
  - Configured `capacitor.config.ts` (`androidScheme: 'https'`) and upgraded Android compilation to `JavaVersion.VERSION_21` / `JvmTarget.JVM_21` alongside Android 17 Minor 2 (`compileSdk = 37.2`, `minSdk = 26`).

### Added
- **Capacitor Native Bridge (`src/lib/capacitorBridge.ts`) & Safe Browser Guards**:
  - Added `Capacitor.isNativePlatform()`-guarded integrations for `@capacitor/app` (hardware Android Back button handling across modals, secondary routes, and tabs), `@capacitor/browser` (Chrome Custom Tabs for external HTTPS links & APK downloads via `PhishingGuardModal`), `@capacitor/status-bar` (synced to Light/Dark/System Material You modes), and `@capacitor/haptics` (subtle tab feedback).
  - Applied `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` safe-area padding across `AppShell.tsx`, `OnboardingFlow.tsx`, and `index.css` paired with `enableEdgeToEdge()`.
- **APK API Resolver & Standalone GitHub Releases Update Fallback (`src/lib/apiConfig.ts`)**:
  - Added `resolveApiUrl(path)` reading `VITE_API_BASE_URL` for APK builds (`https://...`) while using relative `/api/*` paths in AI Studio Preview and Web.
  - Added direct GitHub Releases API fallback in `src/App.tsx` (`/releases/latest` + prerelease `/releases` semver selector) plus CORS headers for `/api` in `server.ts`.
  - Updated `.github/workflows/android-debug.yml` to run Node.js 22 `npm run build` + `npx cap sync android` prior to Gradle `testDebugUnitTest lintDebug assembleDebug assembleRelease` while keeping `chverse-ci-release-keystore-v1` signing keystore persistence intact.

---

## [0.0.3-beta] (Build `6`) — 2026-12-12

### Changed
- **100% Full Visual Parity (`Preview = Web = Release APK`)**:
  - Bundled static `Outfit` and `Plus Jakarta Sans` TTF families (`res/font/`) wired across `ChverseTokens.kt` and `ChverseTheme.kt` so Android typography matches Web and Preview weight-for-weight.
  - Kept the persistent `ChverseTopAppBar` and floating capsule `FloatingPillNavBar` (`MainActivity.kt`) visible across both primary tabs and all 6 secondary views (`Notifications`, `Settings`, `Profile`, `Rewards`, `Community`, `About`), adding a unified `SecondaryBackBar` and removing redundant nested `TopAppBar`/`Scaffold` headers from `SecondaryScreens.kt`.
  - Aligned `HomeScreen`, `ExploreScreen`, `ChvAiScreen`, `TasksScreen`, `TrackerScreen`, `ProjectDetailScreen`, `OnboardingScreen`, and all secondary screens 1:1 with React Web views (`1.dp` `outlineVariant` borders, `#00B8D9 -> #2563EB` gradient CTAs, `ChverseFilterPill` + `FlowRow` wrapping so `Clear All` / `Archived` / filter pills never clip, and a 2-column bordered Material You Seed Palette swatch grid on `Settings`).
  - Enabled continuous gentle float + eye-blink animation on `CHVerseDynamicMascot(animated = true)` in Onboarding Stage 1, CHVAi, Profile, and Settings.

### Fixed
- **Balanced Adaptive Launcher Icon Proportions**:
  - Re-centered `chverse_foreground.png` and `chverse_monochrome.png` at `414×456` inside the `1024×1024` adaptive canvas (~64% inner safe zone) and regenerated `mdpi`–`xxxhdpi` legacy/round launcher mipmaps so the emblem renders cleanly on phone homescreens without looking oversized.
- **Persistent CI Release Signing Keystore (`Package Conflict` Fix)**:
  - Added `actions/cache@v4` (`chverse-ci-release-keystore-v1`) in `.github/workflows/android-debug.yml` to persist and reuse `~/.chverse-ci-keystore/chverse-release.jks` when `RELEASE_KEYSTORE_BASE64` secret is not set. *(Note: uninstall `v0.0.1-beta` or `v0.0.2-beta` once before installing `v0.0.3-beta`; all subsequent updates from `v0.0.3-beta` onward will share the same certificate and install in place without package conflicts.)*

---

## [0.0.2-beta] (Build `5`) — 2026-12-12

### Upgraded
- **Android 17 Minor 2 SDK & Direct Gradle Configuration**:
  - Migrated all plugin and dependency declarations directly into `android/build.gradle.kts` and `android/app/build.gradle.kts`, removing `android/gradle/libs.versions.toml` and adding `android/gradle/wrapper/gradle-wrapper.properties` pinned to **Gradle `9.9.4`**.
  - Upgraded toolchain to **AGP `9.5.3`**, **Kotlin `2.5.0`**, **`compileSdk = 37 (minorApiLevel = 2)`** (`platforms;android-37.2`), **Room `2.8.5`**, **DataStore `1.3.0`**, **WorkManager `2.12.0`**, **Browser `1.10.0`**, **WebKit `1.18.0`**, **Kotlinx Serialization `1.13.0`**, **Coroutines `1.11.0`**, **Core-KTX `1.19.1`**, **Activity-Compose `1.13.0`**, **Lifecycle `2.11.1`**, **Navigation-Compose `2.10.2`**, **AndroidX Test Core/Runner `1.7.0`**, and `org.json:json:20260814` strictly in `testImplementation`.
  - Configured CI workflow (`.github/workflows/android-debug.yml`) to run Gradle `9.9.4` on **JDK 21** targeting **JVM 17** bytecode (`JavaVersion.VERSION_17` / `JvmTarget.JVM_17`).

### Changed
- **100% Visual Parity (`Preview = Web = Release APK`)**:
  - Set `useDynamicMaterialYou = false` by default (`PreferencesStorage.kt` & `ChverseTheme.kt`) so Release & Debug APKs launch with the official **Aqua Mint (`#0284C7` / `#00B8D9`)** palette matching Web and Preview, while keeping wallpaper dynamic theming available as an optional toggle in Settings.
  - Added crisp `outlineVariant` surface borders across Android Home cards and synchronized `enableEdgeToEdge` bar styles with active Light/Dark/System themes.
  - Replaced the Onboarding Stage 1 blue launcher square with the theme-reactive **CHVerse Dynamic Mascot** and unified Stage 1–6 artwork, copy, and 8-Agent CHVAi grid across Web (`OnboardingFlow.tsx`) and Android (`OnboardingScreen.kt`).

### Fixed
- **Adaptive Launcher Icon Scaling (`chverse_foreground.png` & `chverse_monochrome.png`)**:
  - Regenerated 1024×1024 adaptive foreground and monochrome drawables from the 600DPI master so the CHVerse emblem fills the ~64% adaptive safe zone cleanly without appearing undersized on homescreens.
- **About Screen Header Insets & Clean "Apa yang Baru" Notes**:
  - Applied explicit `WindowInsets.safeDrawing` top/horizontal padding, single-line ellipsis, and balanced TopAppBar surface colors across all secondary screens (`AboutScreen`, `ProfileScreen`, `SettingsScreen`, `NotificationsScreen`, `RewardsScreen`, `CommunityScreen`) so `About CHVerse Drops` never clips at the top.
  - Cleaned CI GitHub Release notes and filtered legacy technical metadata bullets (`Signed Release APK`, `Debug APK`, `Commit:`, `Changelog:`) in `ChverseUpdateManager.kt` and `server.ts`.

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
