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
| Android Unit Tests (`DomainIntegrityTest`) | `gradle testDebugUnitTest --no-daemon` | **PASS** | Verified on GitHub Actions run `48822969740` (`ubuntu-latest`, API 37, AGP 9.1.1, Kotlin 2.3.10) |
| Android Debug APK Build | `gradle assembleDebug --no-daemon` | **PASS** | `BUILD SUCCESSFUL in 2m 27s` — `chverse-drops-debug.apk` (`24.37 MB`) published on release `debug-latest` |
| Android Lint Check | `gradle lintDebug` | **NOT RUN** | Not invoked yet in `.github/workflows/android-debug.yml` |
| 600DPI Launcher Pack Integration | `unzip` + `file` + `ls` verification | **PASS** | All 5 density mipmaps (`mdpi`–`xxxhdpi`), `drawable-nodpi`, `mipmap-anydpi-v26`, `values/colors.xml`, and `public/chverse_launcher_master.png` integrated |

## 2. Android Debug Test APK Download

- **Direct APK Link:** `https://github.com/itsmeferry/chverse-drops/releases/download/debug-latest/chverse-drops-debug.apk`
- **GitHub Pre-Release Page:** `https://github.com/itsmeferry/chverse-drops/releases/tag/debug-latest`
- **CI Workflow Run:** `https://github.com/itsmeferry/chverse-drops/actions/runs/48822969740`

Unit tests verified in `android/app/src/test/java/com/chverse/drops/DomainIntegrityTest.kt`:
- `DimensionScore.displayValue()` renders `"Insufficient data"` when `value == null`.
- `UrlPhishingGuard.inspect()` blocks `http://` and permits `https://`.
- All 5 `DataProvenance` enum values (`VERIFIED`, `ESTIMATED`, `DEMO`, `UNVERIFIED`, `STALE`) match specification.
