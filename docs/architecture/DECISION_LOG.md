# DECISION LOG — CHVerse Drops (`com.chversedrops.fsw`)
**Project:** CHVerse Drops  
**Tagline:** `Your Multi-Agent Airdrop Intelligence Companion.`  
**Phase:** Phase 02.5 — Identity Update, Official Mascot Pack & 8-Agent CHVAi Architecture  
**Version:** v2.1 (`versionCode = 3`, `2.1.0-android17` · Android 17 API 37 + Material You)  
**Date:** 2026-12-11  

---

| ID | Keputusan Arsitektur | Opsi yang Dipilih | Alasan & Keselarasan `MASTER_BUILDER.md` | Status |
| :--- | :--- | :--- | :--- | :---: |
| **ADR-001** | **Platform, SDK & Application ID** | Android Native: Kotlin `2.3.10` + Jetpack Compose + Material 3 Expressive (`1.5.0`); `applicationId = "com.chversedrops.fsw"` (debug: `com.chversedrops.fsw.debug`), `versionCode = 3`; `minSdk = 26`, **`compileSdk = 37`**, **`targetSdk = 37`** (Android 17), AGP `9.1.1` | Diperbarui atas persetujuan eksplisit owner (`2026-12-11`) dari `com.chverse.drops` menjadi `com.chversedrops.fsw` dengan target penuh Android 17 API 37. | **Updated (`com.chversedrops.fsw`)** |
| **ADR-002** | **Clean Architecture & Dependency Injection** | Clean Architecture (`ui` / `domain` / `data`), pure Kotlin `:domain`, MVVM/UDF (`StateFlow`), dengan **Manual Constructor DI (`AppContainer`)** pada fase awal | Memenuhi §6 (*Keep Android framework dependencies out of domain logic; avoid unnecessary framework complexity in the initial prototype*). | Approved Baseline |
| **ADR-003** | **Penamaan Tab Navigasi ke-3 & Destinasi Sekunder** | 5 Tab Utama: `Home`, `Explore`, **`CHVAi`**, `Tasks`, `Tracker`; Destinasi Sekunder mencakup `Wallet`, `Profile`, `Settings`, **`About CHVerse`**, `Notifications`, `Rewards`, **`Community`**, `Project Details/Research Report` | Menyelaraskan mockup dengan konstitusi §7 (`CHVAi`) serta menambahkan `About CHVerse` dan `Community` (tautan Telegram & Owner Profile resmi). | Approved Baseline |
| **ADR-004** | **Data Provenance & Explainable Scoring** | 5 label wajib: `VERIFIED`, `ESTIMATED`, `DEMO`, `UNVERIFIED`, `STALE`; Missing = `"Unknown"` / `"Insufficient data"`; Opportunity & Risk score terpisah dengan metodologi, coverage, confidence, evidence links, `checkedAt` | Memenuhi §4 (*Non-negotiable data integrity*): melarang keras data palsu, skor tanpa bukti, atau menyamarkan nilai kosong menjadi `0`. | Approved Baseline |
| **ADR-005** | **Keamanan Web3 & Jadwal Wallet** | Walletless browsing sebagai jalur default; koneksi wallet opsional (external approval flow) baru diimplementasikan saat **Phase 03 disetujui**; 0 seed/private key; 0 auto-connect/auto-sign/clipboard read | Memenuhi §5 (*Security rules — absolute*) dan §8 (*Walletless browsing is the default path*). | Approved Baseline |
| **ADR-006** | **8-Agent AI (`CHVAi`) Mesh & Secret Hygiene** | Orkestrasi 8 agen (`CHV-Scout`, `CHV-Verify`, `CHV-Pulse`, `CHV-Shield`, `CHV-Flow`, `CHV-Track`, `CHV-Guard`, `CHV-Core`) melalui `/api/chvai` (`@google/genai` `gemini-4-hydrogen`); output 4 bagian + trace 8 agen + draf tugas manual butuh persetujuan user | Disetujui owner pada `2026-12-11`; mematuhi §5 (0 API key di APK) & §8 (anti-halusinasi & no auto-farming). | **Implemented (8-Agent Mesh)** |
| **ADR-007** | **Visual Identity, Mascot Pack & Material You** | Full **Material You Dynamic Color** + **Material 3 Expressive** + **Official CHVerse Mascot Pack** (`CHVerseDynamicMascot` & `mascot_chverse_dynamic_anim.webp`) + `Light`/`Dark`/`System` visual picker | Diperbarui dengan aset resmi maskot CHVerse dari owner (`CHVerse_Drops_Mascots_Android_Pack.zip`) di Android & Web. | **Updated (Mascot Pack + M3 Expressive)** |
| **ADR-008** | **Product UX Integrity (Tasks, Notifications, Premium, Partnership)** | Tasks dapat diedit user (tanpa klaim auto-farming); Notifications butuh opt-in consent & kategori; Premium UI tidak mengklaim payment processing; Partnership ditandai *Pending Review* | Memenuhi §8 (*Product UX rules*) secara ketat. | Approved Baseline |
| **ADR-009** | **Penanganan `MASTER_BUILDER.md`** | `MASTER_BUILDER.md` dibaca penuh dari `docs/product/MASTER_BUILDER.md`; seluruh dokumen & implementasi selaras §1–§12 | Baseline konstitusional aktif. | **Resolved** |
| **ADR-010** | **Lingkungan Build & Target Distribusi APK** | Web workspace (`vite` + `express`) diverifikasi via `npm run lint` & `npm run build`; APK Android 17 dikompilasi, di-lint, diuji (JUnit + Robolectric), dan dipublikasikan via GitHub Actions `android-debug.yml` ke Release `debug-latest` | Memenuhi §2 & §11 dengan verifikasi CI nyata setiap rilis. | **CI Active** |
| **ADR-011** | **Interactive Web Rebuild & Android 17 Scaffold** | Aplikasi web root (`src/`, `server.ts`) dan proyek native Android 17 (`android/`) berbagi arsitektur, maskot resmi, dan kontrak 8 agen `CHVAi` | Menjaga paritas visual dan konseptual antara Web Preview dan APK Android. | **Implemented** |

---

## Repository Governance — License & Asset Boundary (2026-12-11)

- Source code license: Apache License 2.0 (Apache-2.0), documented in the repository root `LICENSE`.
- Brand and visual assets are excluded from the source-code license grant. Logos, mascot artwork, launcher artwork, UI mockups, screenshots, and other visual/reference assets remain subject to separate rights; see `NOTICE` and `docs/ASSET-LICENSE.md`.
- No trademark license is granted for CHVerse / CHVerse Drops names, logos, or marks.
