# PHASE 02 — OPEN ISSUES, BLOCKERS & TODOS
**Project:** CHVerse Drops (`com.chverse.drops`)  
**Date:** 2026-12-11

---

## 1. Resolved in Phase 02
1. **Android Launch Crash Fixed (`android:name=".ChverseApp"`):** Registered `.ChverseApp` in `AndroidManifest.xml` (fixing startup `ClassCastException`), added defensive fallbacks across `MainActivity`, `ChverseTheme`, `PreferencesStorage`, `OnboardingScreen`, and external link launchers, and verified `MainActivity` launch under Robolectric (`MainActivityLaunchTest`).
2. **Onboarding & App UI Visual Fidelity:** All 6 onboarding stages, 10 in-app UI views, floating white stadium-pill bottom navbar, and `System`/`Light`/`Dark` visual Appearance picker match the Owner's attached reference mockups across Web and Android Compose.
3. **600DPI Launcher Pack & Multi-Density Mipmaps:** Extracted `assets/new-preference/03_LAUNCHER_ICON_PACK_HD_600DPI.zip` into `android/app/src/main/res/` and `public/chverse_launcher_master.png`.
4. **Android 17 CI Pipeline Verified:** `testDebugUnitTest`, `lintDebug`, and `assembleDebug` all passed in GitHub Actions (`48826280982`) with `chverse-drops-debug.apk` (`24.37 MB`) published under `debug-latest`.

## 2. Remaining Verification
- **Physical Device / Emulator Interactive Walkthrough:** Unit launch (`MainActivityLaunchTest`) passed under Robolectric SDK 35; Owner on-device installation and visual UI click-through of `chverse-drops-debug.apk` is recommended before Phase 03 sign-off.

## 3. Deferred Backend & Persistence TODOs (Phase 03–05)
- **Phase 03:** Replace in-memory `LocalTaskRepository` and `LocalTrackerRepository` flows with Room DAOs; implement `BiometricPrompt` + `ProcessLifecycleOwner` auto-lock enforcement; wire optional non-custodial wallet connection (WalletConnect / external approval).
- **Phase 04:** Replace `DemoAirdropRepository` with live HTTPS BFF indexer client, freshness/staleness sync, and `WorkManager` notifications.
- **Phase 05:** Connect Android `ChvAiScreen` to the authenticated server-side HTTPS AI proxy (`/api/chvai` pattern) rather than deterministic offline copy.
- **Dynamic Launcher Icon Switching:** `<activity-alias>` entries for the 6 launcher color themes (`Cyan`, `Blue`, `Purple`, `Green`, `Pink`, `Amber`) remain deferred per `AUDIT_REPORT.md` §6.
