# PHASE 02 — VALIDATION REPORT
**Project:** CHVerse Drops (`com.chversedrops.fsw`)  
**Version:** `2.1.0-android17` (`versionCode = 3`)  
**Date:** 2026-12-11  
**Environments:**  
1. AI Studio Linux Container (`Node.js v22.23.5`, `npm 10.9.9`)  
2. GitHub Actions Runner (`ubuntu-latest`, Temurin JDK 21, Android SDK `platforms;android-37.0`, `build-tools;37.0.0`)

---

## 1. Checks Executed & Verified Results

| Check | Command / Tool | Outcome | Evidence |
| :--- | :--- | :---: | :--- |
| TypeScript Check | `lint_applet` (`tsc --noEmit`) & GitHub Actions `48835047376` | **PASS** | Exit code 0; zero type errors across Web UI, 8-agent data models, and `server.ts` |
| Production Web Bundle | `compile_applet` (`vite build`) & GitHub Actions `48835047376` | **PASS** | Built cleanly into `dist/` |
| Dev Server & Asset Smoke Tests | `restart_dev_server` + `curl` | **PASS** | `GET /` -> `200`; `GET /mascot/mascot_chverse_dynamic_anim.webp` -> `200`; `POST /api/chvai` live Gemini proxy verified |
| Android Unit & Launch Tests | `gradle testDebugUnitTest --no-daemon` | **PASS** | `DomainIntegrityTest` (incl. 8 `CHV-*` agent registry & `CHV-Guard` assertions) + Robolectric `MainActivityLaunchTest` on `com.chversedrops.fsw` (`48835047287`, `ba0bede`) |
| Android Lint | `gradle lintDebug --no-daemon` | **PASS** | Zero fatal lint errors on CI run `48835047287` |
| Android Debug APK Build | `gradle assembleDebug --no-daemon` | **PASS** | Completed `success` on CI run `48835047287` — `chverse-drops-debug.apk` (`28.24 MB`) published on release `debug-latest` |
| Official Mascot Pack Integration | Visual check + AAPT2 link + Compose render | **PASS** | Integrated `mascot_chverse_dynamic_anim.webp`, `mascot_chverse_default.png`, layered Material You `CHVerseDynamicMascot`, and multi-density drawables |

## 2. Startup & Build Verification Summary
- **Package & Manifest:** `com.chversedrops.fsw` (`debug`: `com.chversedrops.fsw.debug`), `android:name=".ChverseApp"` verified instantiated by Robolectric `MainActivityLaunchTest` reaching `Lifecycle.State.RESUMED`.
- **8-Agent CHVAi Integrity:** Verified via `DomainIntegrityTest` (`8` unique `CHV-*` agents: `CHV-Scout`, `CHV-Verify`, `CHV-Pulse`, `CHV-Shield`, `CHV-Flow`, `CHV-Track`, `CHV-Guard`, `CHV-Core`; `CHV-Guard` strictly `GUARDED`).

## 3. Android Debug Test APK Download

- **Direct APK Link (28.24 MB):** `https://github.com/itsmeferry/chverse-drops/releases/download/debug-latest/chverse-drops-debug.apk`
- **GitHub Pre-Release Page:** `https://github.com/itsmeferry/chverse-drops/releases/tag/debug-latest`
- **Android CI Run:** `https://github.com/itsmeferry/chverse-drops/actions/runs/48835047287`
- **Web Quality Checks Run:** `https://github.com/itsmeferry/chverse-drops/actions/runs/48835047376`
- **Catatan Instalasi Ulang:** Hapus APK debug lama (`com.chverse.drops.debug`) terlebih dahulu jika tidak ingin terpasang berdampingan dengan `com.chversedrops.fsw.debug`.
