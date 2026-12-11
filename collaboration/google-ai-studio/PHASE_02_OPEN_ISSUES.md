# PHASE 02 — OPEN ISSUES, BLOCKERS & TODOS
**Project:** CHVerse Drops (`com.chverse.drops`)  
**Date:** 2026-12-11

---

## 1. Resolved in This Turn
1. **Onboarding & App UI Visual Fidelity:** All 6 onboarding stages, the 10 in-app UI views, the floating white stadium-pill bottom navbar, and the visual `System`/`Light`/`Dark` Appearance picker were rebuilt to match the Owner's attached reference mockups across both Web and Android Compose.
2. **600DPI Launcher Pack & Multi-Density Mipmaps:** Extracted `assets/new-preference/03_LAUNCHER_ICON_PACK_HD_600DPI.zip` completely into `android/app/src/main/res/` (`mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}`, `drawable-nodpi`, `mipmap-anydpi-v26`, `values/colors.xml`) and `public/chverse_launcher_master.png`.

## 2. Remaining Environment Blocker
- **Android Gradle compilation & unit tests (`./gradlew assembleDebug`, `testDebugUnitTest`, `lintDebug`) are `NOT RUN`:** The AI Studio workspace container provides Node.js 22 only and lacks JDK 21, Gradle wrapper runtime, and Android SDK 37 (`compileSdk = 37`). Owner verification in Android Studio or CI is required to compile and run `DomainIntegrityTest` and Compose screens on API 37 + Material 3 `1.5.0`.

## 3. Deferred Backend & Persistence TODOs (Phase 03–05)
- **Phase 03:** Replace in-memory `LocalTaskRepository` and `LocalTrackerRepository` flows with Room DAOs; implement `BiometricPrompt` + `ProcessLifecycleOwner` auto-lock enforcement; wire optional non-custodial wallet connection (WalletConnect / external approval).
- **Phase 04:** Replace `DemoAirdropRepository` with live HTTPS BFF indexer client, freshness/staleness sync, and `WorkManager` notifications.
- **Phase 05:** Connect Android `ChvAiScreen` to the authenticated server-side HTTPS AI proxy (`/api/chvai` pattern) rather than deterministic offline copy.
- **Dynamic Launcher Icon Switching:** `<activity-alias>` entries for the 6 launcher color themes (`Cyan`, `Blue`, `Purple`, `Green`, `Pink`, `Amber`) remain deferred per `AUDIT_REPORT.md` §6.
