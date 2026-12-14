# Changelog — CHVerse Drops

All notable updates across the **CHVerse Drops** Web Workspace, Express + Gemini 4 Hydrogen API, Native Android 17 Jetpack Compose app (`com.chversedrops.fsw`), and GitHub Actions APK Release pipeline are documented here.

---

## [0.1.7-beta] (Build `15`) — 2026-12-14

### Added & Changed
- **Menu & Navigation Cleanup (`src/components/AppShell.tsx`)**:
  - Removed duplicate 4-tab desktop Top App Bar `<nav>` and mobile drawer `Main Modules` section (desktop relies on the persistent Left Navigation Rail; mobile uses the Floating Capsule Bottom Navbar), hid desktop hamburger unless on a submenu, compacted the drawer Theme Mode switcher (`Light` / `Dark` / `OLED`) into one row, and stabilized `keydown` shortcut listener dependencies via `useCallback`.
- **Decluttered Home Discovery & Material 3 Expressive Info Pills (`src/components/HomeView.tsx`, `src/index.css`)**:
  - Replaced the oversized Top Pick hero and tall Bento cards with a slim 2-column quick-jump strip (`CHVAi Radar` & `My Work`), pulsing `Live` sync status indicator, `Sync Realtime` action button, top search bar with clear & `Cari Live` button, category count badges, and sort pills (`Top`, `Terbaru`, `Easy`).
  - Replaced plain key-value text rows on drop cards with Material 3 Expressive tonal Info Pills (`.chverse-info-pill*`), inline `Top Pick` highlight badge, `.chverse-card-auto` `contain: layout style paint` optimization, and reactive `ResizeObserver` `scrollMargin` synchronization for `@tanstack/react-virtual`.
- **Authentic Social Media Brand Icons (`src/components/SocialIcons.tsx`, `HomeView.tsx`, `AirdropDetailSheet.tsx`, `SecondaryViews.tsx`)**:
  - Created custom vector brand components (`XBrandIcon`, `DiscordBrandIcon`, `TelegramBrandIcon`, `GitHubBrandIcon`, `MediumBrandIcon`, and `SocialIconByKey`) and wired them cleanly across discovery cards (`.chverse-social-chip`), `AirdropDetailSheet`, and Community official channels.
- **Realtime Sync & Live Airdrop Search (`server/airdropsIoAdapter.ts`, `server/chvaiEngine.ts`, `server.ts`, `src/App.tsx`)**:
  - Upgraded `tryDirectAirdropsIoFeed()` to parse sanitized WP-JSON (`wp/v2/posts`) and RSS `<item>` feeds from `https://airdrops.io/` under strict `ALLOWED_AIRDROPS_IO_HOSTS` validation, triggering Gemini Search Grounding fallback when no new items are parsed.
  - Enabled 5-minute autonomous server discovery scheduling (`3`-minute live-network cooldown), expanded `/api/drops?q=` search matching (`category`, `tokenTicker`, `campaignType`, `rewardEstimate`, `requirements`), added 3-minute visible-tab + `focus`/`online` client polling, and wired `handleLiveSearchAirdrop` to the Home `Cari Live` CTA.

---

## [0.1.6-beta] (Build `14`) — 2026-12-14

### Added & Changed
- **`airdrops.io` Data Ingestion & Real-Time Sync (`server/airdropsIoAdapter.ts`, `src/data/airdropsIoSeed.ts`, `server/chvaiEngine.ts`, `server.ts`, `src/lib/localFallbackApi.ts`)**:
  - Added multi-tier `syncAirdropsIoIntoDb()` ingestion pipeline targeting `https://airdrops.io/`: reconciles curated active listings (**River / River4FUN**, **Polymarket**, **MegaETH**, **OpenLayer**, **Collector Crypt**, **Montra**, **Status Network**, **OctoSwap**, **TermiX**, **Rhythm**, plus enriched **Monad**, **Hyperliquid S2**, **Kaito Yap**, **Grass S2**), probes `airdrops.io` WP-JSON/RSS endpoints under strict HTTPS allowlisting, and automatically falls back to Gemini Search Grounding (`gemini-4-hydrogen`) when Cloudflare blocks cloud IPs.
  - Added `POST /api/chvai/sync-airdrops-io` endpoint and `Sync Airdrops.io` action button directly inside Home, plus clean non-destructive merge upgrades (`mergeCatalogSeedIntoDb` & `mergeAirdropsSeedIntoLocal`) that enrich existing databases while preserving custom sources, developer referral overrides, and user work progress.
- **Full Airdrop Metadata & `AirdropDetailSheet` (`src/components/AirdropDetailSheet.tsx`, `HomeView.tsx`, `src/App.tsx`)**:
  - Extended airdrop schema and UI to surface **Campaign Type**, **Token Ticker**, **Total Fundraising**, **Reward Estimate**, **Difficulty**, **Snapshot Window**, **Backers / Investors**, **Requirements**, and clickable **Official Links & Social Media** (`Website`, `Docs`, `X/Twitter`, `Discord`, `Telegram`, `GitHub`, `Medium`, and `airdrops.io` guide link — all protected by `CHV-Guard` phishing inspection).
- **Strict 1:1 Task-to-Instruction Binding (`src/data/airdropsIoSeed.ts`, `MyWorkView.tsx`, `HomeView.tsx`, `server.ts`)**:
  - Bound every `tasksTemplate` item and `WorkTaskItem` 1:1 to its exact `stepByStepGuide` instruction (`description`, step order, frequency, and direct `actionUrl`), enabling users to read full step instructions and launch exact action links straight from **My Work** and **AirdropDetailSheet**.

---

## [0.1.5-beta] (Build `13`) — 2026-12-14

### Added & Changed
- **Minimalist Grouped Settings & Integrated App Updates (`SecondaryViews.tsx`, `HubView.tsx`, `AppShell.tsx`)**:
  - Redesigned **Settings** into clean Material 3 grouped cards (**General**, **Security & Privacy**, **Workspace & Data**) with dedicated sub-pages for **Appearance & Material You**, **App Updates** (formerly `OTA Updater` / `About & OTA`), and **Server API & Sinkronisasi**.
  - Consolidated **App Updates** directly inside Settings with live version badge, release-only verification, direct in-app APK progress & installation, and a clean concise **About** screen.
- **Top App Bar Header Consolidation (`AppShell.tsx`, `SecondaryViews.tsx`, `src/App.tsx`)**:
  - Moved all secondary and sub-menu titles plus `← Back` up into the sticky Top App Bar (`Profile`, `Settings`, `Appearance & Material You`, `App Updates`, `Server API & Sync`, `Rewards`, `Notifications`, `Community`, `About`), removing duplicate in-body `SecondaryBackBar` headers across every screen.
- **Real-Time Notification Bar & Native Phone Push (`NotificationsPanel.tsx`, `ChverseUpdateManager.kt`, `ChverseUpdaterPlugin.kt`, `src/lib/otaUpdater.ts`, `src/App.tsx`)**:
  - Upgraded the Top-Bar **Notification Bar** overlay and Notifications page with **`Unread | Read | Archived`** tabs, dynamic **`Today` / `Yesterday` / `Earlier`** sections with count badges & **`View All`** toggle, live timestamps, nested inset message blocks, contextual action buttons, and bottom **`Mark all as read`** + **`View all notifications`** actions.
  - Added horizontal swipe gestures on every notification card (**Swipe Right → Delete**, **Swipe Left → Archive / Restore**).
  - Wired Android 13–17 runtime `POST_NOTIFICATIONS` permission requests (`checkNotificationPermission` / `requestNotificationPermission`), high-priority `chverse_live_alerts` stacked native phone notifications, and Web Notification API fallback for real-time `CHV-Track` reminders, 8-Agent alerts, and APK update alerts.
- **Swipe-Right App Drawer & Hidden Global Scrollbars (`AppShell.tsx`, `src/index.css`, `MainActivity.kt`)**:
  - Added horizontal swipe-right gesture inside screens to open the Slide-Over App Drawer (and swipe-left to close), guarded cleanly against horizontal scrollers and swipeable notification cards.
  - Hid both vertical and horizontal scrollbars globally across AI Studio Preview, Web, and Android WebView (`scrollbar-width: none`, `::-webkit-scrollbar`, and native WebView scrollbar removal).
- **144Hz High-Refresh-Rate Smoothness & Bug Fixes (`MainActivity.kt`, `AndroidManifest.xml`, `HomeView.tsx`, `src/index.css`, `src/App.tsx`)**:
  - Enabled `android:hardwareAccelerated="true"`, native `Display.Mode` peak refresh-rate selection (supporting **144Hz** / 120Hz displays natively), hardware WebView compositing, higher virtualizer overscan, and instant GPU-composited route/scroll transitions.

---

## [0.1.4-beta] (Build `12`) — 2026-12-13

### Fixed
- **Strict In-App Release-Only OTA Updater (`ChverseUpdaterPlugin.kt`, `ChverseUpdateManager.kt`, `ChverseBackgroundWorker.kt`, `src/lib/otaUpdater.ts`, `src/App.tsx`, `server.ts`, `SecondaryViews.tsx`)**:
  - Blocked `*-debug.apk` selection by asset filename, download URL, and binary `PackageManager` archive inspection (`packageName.endsWith(".debug")` rejected before installer launch).
  - Guaranteed direct in-app HTTPS APK download with `FileProvider` `ACTION_INSTALL_PACKAGE` installation inside the app without redirecting externally, and persisted pending filename across Android Unknown App Sources permission restarts.
- **Release APK Auth & `Failed to fetch` / Stale Nonce Resolution (`src/lib/apiConfig.ts`, `WalletAuthGate.tsx`, `DevConsoleModal.tsx`, `ChvAiView.tsx`)**:
  - Lowered API transport timeout (`3000ms`), added 45-second unreachable-host negative caching, added `isConnectivityFailure()` + `formatSafeUiError()` guards, and added `reSignLocal` nonce regeneration so **New Wallet** and **Dev PIN** logins complete instantaneously on-device inside standalone Release APKs without ever throwing `"Failed to fetch"` or `"Nonce lokal kadaluarsa"`.

### Changed
- **Automatic Cross-Device Adaptive UI (`src/lib/useDeviceProfile.ts`, `OnboardingFlow.tsx`, `WalletAuthGate.tsx`, `HomeView.tsx`, `ChvAiView.tsx`, `MyWorkView.tsx`, `HubView.tsx`, `SecondaryViews.tsx`)**:
  - Extended `useDeviceProfile()` with runtime platform detection (`android-apk`, `mobile-web`, `desktop-web`), responsive `densityMode` (`compact`, `comfortable`, `spacious`), foldable viewport awareness (`isFoldableExpanded`), and dynamic `gridColumns` (`1 | 2 | 3`) to automatically tune grids, gauges, seed-phrase layouts, and keyboard-open spacing across every screen size.

---

## [0.1.3-beta] (Build `11`) — 2026-12-13
### Fixed
- **Release APK Startup Stability:** Menonaktifkan `android.enableR8.fullMode` dan `isShrinkResources` serta melengkapi aturan ProGuard untuk Capacitor, Cordova, `@JavascriptInterface`, `androidx.startup.Initializer`, dan `androidx.work.**` agar `chverse-drops-release.apk` tidak force close saat dibuka.

### Changed
- **Haptic Feedback Default Off:** Menonaktifkan getar sentuhan secara bawaan (`false`); pengguna tetap dapat mengaktifkannya kapan saja lewat sakelar **Tactile Haptic Feedback** di menu Pengaturan.

---

## [0.1.2-beta] (Build `10`) — 2026-12-12

### Added
- **Material You Dynamic Color Bridge & 11 CHVerse Palettes (`ChverseUpdateManager.kt`, `ChverseUpdaterPlugin.kt`, `src/theme/materialYou.ts`)**:
  - Added native Android 12–17 `system_accent1_*` / `system_accent2_*` wallpaper color extraction injected into `--md-sys-color-*` CSS variables, paired with all 11 curated CHVerse Seed Palette presets and backward-compatible ID normalization.
- **Background Auto-Update Engine (`ChverseBackgroundWorker.kt`, `src/lib/pwaSync.ts`, `vite.config.ts`, `.github/dependabot.yml`)**:
  - Added WorkManager 6-hour periodic background Release APK preloading (`ChverseBackgroundWorker`) + idle in-app `requestIdleCallback` silent Release APK caching (`preloadReleaseApkSilently`) so verified release updates install instantaneously.
  - Enabled PWA `autoUpdate` Service Worker (`skipWaiting()` + `clients.claim()`) for Web & AI Studio Preview (`vite-plugin-pwa`) plus weekly Dependabot alerts across npm, Gradle, and GitHub Actions.
- **Zero-Lag 60/120Hz Optimization & Web Workers (`HomeView.tsx`, `src/workers/chvaiCompute.worker.ts`, `src/lib/workerBridge.ts`, `MainActivity.kt`, `baseline-prof.txt`, `gradle.properties`)**:
  - Added `@tanstack/react-virtual` window virtualization on the airdrop catalog, offloaded ABI selector checks & BIP-39 Wallet Architect derivation to a dedicated Web Worker, enabled `React.lazy` chunk splitting + `content-visibility: auto`, turned on R8 Full Mode + hardware WebView layer (`View.LAYER_TYPE_HARDWARE`), and added ART `baseline-prof.txt`.
- **Android 17 Peripherals & Multitasking (`ChverseUpdaterPlugin.kt`, `AndroidManifest.xml`, `AppShell.tsx`, `ChvAiView.tsx`)**:
  - Added Live Updates status alerts (`chverse_live_alerts` channel), Interactive PiP Monitor (`supportsPictureInPicture="true"`), Continue-On / Handoff share chooser, and physical keyboard shortcuts (`Alt+1..4`, `Alt+S`, `Alt+M`, `Escape`).

### Changed & Fixed
- **Settings Screen Restyle (`SecondaryViews.tsx`, `AppearanceVisualPicker.tsx`)**:
  - Redesigned **Settings** with `Appearance & Material You` grouped card, 3-phone `System | Light | Dark` visual picker + `AMOLED Pure Black (#000)` switch, Dynamic Color mascot row, 2-column 11-preset palette swatch grid, Material 3 switches across all alert/security/workspace rows, and a centered rose `Reset Data` pill button.
- **Smooth Bottom Navbar (`AppShell.tsx`)**:
  - Eliminated layout-thrashing Framer Motion `layout` and `width: 0 -> 'auto'` animations on mobile floating navigation bars, replacing them with GPU-composited `transform: translate3d(...)` pill transitions and `backdrop-blur-md` glassmorphism for stutter-free 60/120Hz tab switching.

---

## [0.1.1-beta] (Build `9`) — 2026-12-12

### Fixed
- **Strict Release-Only OTA Selection (`ChverseUpdateManager.kt`, `src/App.tsx`, `server.ts`)**:
  - Excluded all `*-debug.apk` assets from OTA release resolution across Android native updater, frontend GitHub Releases fallback, and `/api/releases/latest`, ensuring the updater exclusively targets signed Release APKs (`chverse-drops-v*-release.apk`).
- **Release APK Login & API `Failed to fetch` Elimination (`src/lib/apiConfig.ts`, `src/lib/localFallbackApi.ts`, `WalletAuthGate.tsx`, `ChvAiView.tsx`, `DevConsoleModal.tsx`, `src/App.tsx`)**:
  - Replaced unshared proxy failures (`404`/`302`/CORS `Failed to fetch`) with resilient `apiRequestJson` timeout + JSON validation paired with a full cryptographic on-device fallback engine (`ethers.verifyMessage` EIP-191 verification, salted `PBKDF2` Dev PIN authentication, local audit engine, and `localStorage`-backed My Work / CHV-Track / Dev Console overrides).
  - Enabled seamless login via **Create New Wallet**, **Import Wallet**, **Connect External Wallet**, and **Dev Login** inside standalone Release APKs even offline or when no remote API backend is reachable.

### Added
- **In-App Release APK Downloader & Native Package Installer (`ChverseUpdaterPlugin.kt`, `MainActivity.kt`, `src/lib/otaUpdater.ts`, `AboutView`)**:
  - Built a dedicated Capacitor plugin (`ChverseUpdater`) that downloads signed Release APKs with multi-hop HTTPS redirect handling, ZIP/APK magic-byte (`PK`) verification, live byte/percentage progress streaming directly inside **About & OTA**, automatic `ACTION_MANAGE_UNKNOWN_APP_SOURCES` permission handling, and direct Android `FileProvider` package installation without leaving the app.
- **Dynamic Server API Configuration (`WalletAuthGate.tsx`, `SettingsView`, `GET /api/health`)**:
  - Added collapsible **Server API & Sinkronisasi** settings allowing runtime endpoint overrides, live `/api/health` latency probing, and one-tap reset.

### Changed
- **Adaptive Cross-Device Responsiveness (`src/lib/useDeviceProfile.ts`, `src/index.css`, `AppShell.tsx`, `OnboardingFlow.tsx`, `HomeView.tsx`, `HubView.tsx`, `MyWorkView.tsx`, `SecondaryViews.tsx`)**:
  - Added reactive viewport, orientation, `visualViewport` soft-keyboard detection (automatically hiding the mobile floating bottom bar while typing), `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`, horizontal safe-area insets (`.chverse-safe-x`), `min-h-dvh`, and compact-phone (`<360px`) grid adaptation.

---

## [0.1.0-beta] (Build `8`) — 2026-12-12

### Added
- **Streamlined Entry Flow (`OnboardingFlow.tsx` → `WalletAuthGate.tsx` → `HomeView.tsx`)**:
  - Updated onboarding carousel (`~3.8s` auto-advance + manual swipe/arrows) showcasing official CHVerse mascot and 8 floating/orbiting CHVAi agents around `CHV-Core`, leading into a single **Get Started** action.
  - Built **Wallet Auth Gate (`src/components/WalletAuthGate.tsx`)** supporting **Create New Wallet** (100% client-side 12-word BIP-39 generation, 6-digit PIN `PBKDF2` + `AES-GCM-256` local encryption, interactive **Create & Backup Phrase** chip challenge OR **Backup Nanti → Home**), **Import Wallet** (12/24-word mnemonic restore), **Connect External Wallet** (EIP-1193 + mobile wallet deep-links via `@capacitor/browser` with SIWE `POST /api/auth/nonce` & `POST /api/auth/verify`), and **Dev Login** console bypass (`POST /api/auth/dev-login`).
- **8-Agent CHVAi Background Pipeline & Mandatory 2-Stage Evaluation (`server/chvaiEngine.ts`, `server/db.ts`)**:
  - Replaced static frontend lists with persistent atomic server database (`data/chverse-db.json`) tracking wallets, curated drops, custom scout sources, user work progress, proactive reminders, audit logs, and admin configuration.
  - Added `POST /api/chvai/worker/run` background discovery worker combining built-in aggregators and active `customSources`, plus mandatory **2-Stage Evaluation** (Stage 1 primary data check → automatic Stage 2 Social & Community Escalation when funding/backers are undisclosed or score `< 65`) outputting `PASSED`, `WATCH`, or `REJECTED`.
  - Added **Manual Airdrop Audit (`src/components/ChvAiView.tsx`, `POST /api/chvai/audit`)** featuring a semi-circular SVG Gauge Radar Score, `Active Sources` & `Tasks Tracked` metrics, SSRF/HTTPS validation, 8-agent traces, and one-tap **Save to My Work**.
- **My Work Unified Progress & `CHV-Track` Proactive Reminders (`src/components/MyWorkView.tsx`)**:
  - Added top search bar, status filter pills (`All`, `Farming`, `Snapshot`, `Claimable`, `Reminders`), horizontal project headers, TX hash/notes tracking, and wallet-bound checklists via `/api/work` and `/api/reminders`.
- **Complete 6 Secondary Hub Modules (`src/components/HubView.tsx`, `src/components/SecondaryViews.tsx`)**:
  - Built **Profile** (identity, social readiness, 5 social handles), **Rewards** (daily streak check-in, XP progression tiers, milestone claims), **Notifications** (swipeable alerts), **Community** (Alpha Feed, live Hunter Leaderboard, Diskusi thread composer, Official Channels & 22 Exchange / 8 Web3 Partners), **Settings** (Material You palette swatches, System/Light/Dark/AMOLED pure-black theme, haptics toggle, phishing guard, OTA auto-check), and **About & OTA**.
- **Protected Developer Console (`src/components/DevConsoleModal.tsx`)**:
  - Added PIN-authenticated Dev Console (`ADMIN_SECRET_PIN` or first-run `scrypt` admin claim) for per-airdrop **Dev Referral Link Override** and **Custom Sources** management.
- **Global APK Version Standard (`docs/architecture/APP_VERSION_RULE.md` & `scripts/sync-version.mjs`)**:
  - Standardized version progression (`alpha` → `beta` → `rc` → `stable`), `versionCode += 1` per APK build (`Build 8`), single source of truth from `package.json` (`sync:version`), updated Android `AppVersionRule.kt` / tests, and migrated CI to dynamic `.github/workflows/android-release.yml`.

### Changed
- **Material You Navigation Shell (`src/components/AppShell.tsx`)**:
  - Delivered Top App Bar (`☰` Slide-Over App Drawer, Notification Bell, Profile Avatar) paired with Compact Dynamic Floating Pill Navbar (`Home`, `CHVAi`, `My Work`, `Hub`) and pure-black `.amoled` theme tokens (`src/theme/materialYou.ts`).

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
