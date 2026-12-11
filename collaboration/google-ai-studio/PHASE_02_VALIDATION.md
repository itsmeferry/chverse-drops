# PHASE 02 — VALIDATION REPORT
**Project:** CHVerse Drops (`com.chverse.drops`)  
**Date:** 2026-12-11  
**Environments:**  
1. AI Studio Linux Container (`Node.js v22.23.5`, `npm 10.9.9`)  
2. GitHub Actions Runner (`ubuntu-latest`, Temurin JDK 21, Android SDK `platforms;android-37.0`, `build-tools;37.0.0`, Gradle 9.9.4)

---

## 1. Checks Executed & Verified Results

| Check | Command / Tool | Outcome | Evidence |
| :--- | :--- | :---: | :--- |
| TypeScript Check | `lint_applet` (`tsc --noEmit`) | **PASS** | Exit code 0; zero type errors across all React components and `server.ts` |
| Production Web Bundle | `compile_applet` (`vite build`) | **PASS** | Built cleanly into `dist/` |
| Dev Server & HTTP Smoke Tests | `restart_dev_server` + `curl` | **PASS** | `GET /` -> `200`; `GET /chverse_launcher_master.png` -> `200`; `POST /api/chvai` validates empty input (`400`) and invokes Gemini SDK proxy cleanly |
| Android Unit & Launch Tests | `gradle testDebugUnitTest --no-daemon` | **PASS** | `DomainIntegrityTest` + Robolectric `MainActivityLaunchTest` (verifying `ChverseApp` manifest wiring & `MainActivity` -> `RESUMED` without crash) on CI run `48826280982` (`1ad8628`) |
| Android Lint | `gradle lintDebug --no-daemon` | **PASS** | Zero fatal lint errors on CI run `48826280982` |
| Android Debug APK Build | `gradle assembleDebug --no-daemon` | **PASS** | `BUILD SUCCESSFUL in 2m 58s` — `chverse-drops-debug.apk` (`24.37 MB`) published on release `debug-latest` |
| 600DPI Launcher Pack Integration | `unzip` + `file` + `ls` verification | **PASS** | All 5 density mipmaps (`mdpi`–`xxxhdpi`), `drawable-nodpi`, `mipmap-anydpi-v26`, `values/colors.xml`, and `public/chverse_launcher_master.png` integrated |

## 2. Startup Crash Root Cause & Fix Verified
- **Root Cause:** `AndroidManifest.xml` omitted `android:name=".ChverseApp"`, causing `MainActivity.onCreate()` (`(application as ChverseApp).container`) to throw `ClassCastException` immediately on launch.
- **Fix Verified by `MainActivityLaunchTest`:** Added `android:name=".ChverseApp"` to `AndroidManifest.xml`, added safe fallback resolution in `MainActivity.kt`, wrapped `dynamicLightColorScheme`/`dynamicDarkColorScheme` in `runCatching` fallback (`ChverseTheme.kt`), guarded DataStore `IOException` (`PreferencesStorage.kt`), added `verticalScroll` to onboarding stages (`OnboardingScreen.kt`), and wrapped external browser `Intent` calls with `runCatching`.

## 3. Android Debug Test APK Download

- **Direct APK Link:** `https://github.com/itsmeferry/chverse-drops/releases/download/debug-latest/chverse-drops-debug.apk`
- **GitHub Pre-Release Page:** `https://github.com/itsmeferry/chverse-drops/releases/tag/debug-latest`
- **CI Workflow Run:** `https://github.com/itsmeferry/chverse-drops/actions/runs/48826280982`
