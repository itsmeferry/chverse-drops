# PHASE 02 — OPEN ISSUES, BLOCKERS & TODOS
**Project:** CHVerse Drops (`com.chversedrops.fsw`)  
**Date:** 2026-12-11

---

## 1. Resolved in Phase 02 & Phase 02.5
1. **Android Launch Crash Fixed (`android:name=".ChverseApp"`):** Registered `.ChverseApp` in `AndroidManifest.xml`, added defensive fallbacks across `MainActivity`, `ChverseTheme`, `PreferencesStorage`, `OnboardingScreen`, and external link launchers, and verified `MainActivity` launch under Robolectric (`MainActivityLaunchTest`).
2. **Application ID & Branding Update (`com.chversedrops.fsw`):** Refactored Kotlin package & Gradle `applicationId` to `com.chversedrops.fsw` (debug `.debug`), `versionCode = 3`, `versionName = "2.1.0-android17"`, updated tagline, Indonesian short/full descriptions, and synced metadata.
3. **Official Mascot & 8-Agent `CHVAi` Mesh:** Replaced previous mascot placeholders with `CHVerse_Drops_Mascots_Android_Pack.zip` (`CHVerseDynamicMascot` & `mascot_chverse_dynamic_anim.webp`) and implemented the 8 `CHV-*` specialist agents (`CHV-Scout`..`CHV-Core`) across Web Gemini proxy & Android domain/UI.
4. **Onboarding & App UI Visual Fidelity:** All 6 onboarding stages, 10 in-app UI views, floating white stadium-pill bottom navbar, and `System`/`Light`/`Dark` visual Appearance picker match the Owner's attached reference mockups across Web and Android Compose.

## 2. Remaining Verification & Device Migration Note
- **Device Package Migration:** Because debug builds changed from `com.chverse.drops.debug` to `com.chversedrops.fsw.debug`, uninstall the older debug APK on test devices if upgrading cleanly instead of installing side-by-side.
- **Physical Device Interactive Walkthrough:** Owner on-device installation and UI click-through of the updated `chverse-drops-debug.apk` is recommended before Phase 03 sign-off.

## 3. Deferred Backend & Persistence TODOs (Phase 03–05)
- **Phase 03:** Replace in-memory `LocalTaskRepository` and `LocalTrackerRepository` flows with Room DAOs; implement `BiometricPrompt` + `ProcessLifecycleOwner` auto-lock enforcement; wire optional non-custodial wallet connection (WalletConnect / external approval).
- **Phase 04:** Replace `DemoAirdropRepository` with live HTTPS BFF indexer client, freshness/staleness sync, and `WorkManager` notifications.
- **Phase 05:** Connect Android `ChvAiScreen` to the authenticated server-side HTTPS AI proxy (`/api/chvai` pattern) rather than deterministic offline preview copy.
- **Dynamic Launcher Icon Switching:** `<activity-alias>` entries for the 6 launcher color themes (`Cyan`, `Blue`, `Purple`, `Green`, `Pink`, `Amber`) remain deferred per `AUDIT_REPORT.md` §6.
