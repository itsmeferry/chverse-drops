# DECISION LOG — CHVerse Drops (`com.chverse.drops`)
**Project:** CHVerse Drops  
**Phase:** Phase 01–02 Transition — Android 17 Engine Upgrade & Modern UI Rebuild  
**Version:** v2.0 (Upgraded to Android 17 API 37 + Material You / Material 3 Expressive)  
**Date:** 2026-12-11  

---

| ID | Keputusan Arsitektur | Opsi yang Dipilih | Alasan & Keselarasan `MASTER_BUILDER.md` | Status |
| :--- | :--- | :--- | :--- | :---: |
| **ADR-001** | **Platform, SDK & Application ID** | Android Native: Kotlin `2.3.10` + Jetpack Compose + Material 3 Expressive (`1.5.0`); `applicationId = "com.chverse.drops"`; `minSdk = 26`, **`compileSdk = 37`**, **`targetSdk = 37`** (Android 17), AGP `9.1.1`, Gradle `9.3.1` | Disetujui eksplisit oleh owner pada `2026-12-11` untuk mengaktifkan penuh fitur Android 17 (Large-Screen Adaptivity tanpa lock orientasi, Material You Dynamic Color, Predictive Back, Edge-to-Edge, Safer DCL, dan batas memori `RemoteViews`). | **Upgraded to API 37** |
| **ADR-002** | **Clean Architecture & Dependency Injection** | Clean Architecture (`ui` / `domain` / `data`), pure Kotlin `:domain`, MVVM/UDF (`StateFlow`), dengan **Manual Constructor DI (`AppContainer`)** pada fase awal | Memenuhi §6 (*Keep Android framework dependencies out of domain logic; avoid unnecessary framework complexity in the initial prototype*). | Approved Baseline |
| **ADR-003** | **Penamaan Tab Navigasi ke-3 & Destinasi Sekunder** | 5 Tab Utama: `Home`, `Explore`, **`CHVAi`**, `Tasks`, `Tracker`; Destinasi Sekunder mencakup `Wallet`, `Profile`, `Settings`, **`About CHVerse`**, `Notifications`, `Rewards`, **`Community`**, `Project Details/Research Report` | Menyelaraskan mockup dengan konstitusi §7 (`CHVAi`) serta menambahkan `About CHVerse` dan `Community` (tautan Telegram & Owner Profile resmi). | Approved Baseline |
| **ADR-004** | **Data Provenance & Explainable Scoring** | 5 label wajib: `VERIFIED`, `ESTIMATED`, `DEMO`, `UNVERIFIED`, `STALE`; Missing = `"Unknown"` / `"Insufficient data"`; Opportunity & Risk score terpisah dengan metodologi, coverage, confidence, evidence links, `checkedAt` | Memenuhi §4 (*Non-negotiable data integrity*): melarang keras data palsu, skor tanpa bukti, atau menyamarkan nilai kosong menjadi `0`. | Approved Baseline |
| **ADR-005** | **Keamanan Web3 & Jadwal Wallet** | Walletless browsing sebagai jalur default; koneksi wallet opsional (external approval flow) baru diimplementasikan saat **Phase 03 disetujui**; 0 seed/private key; 0 auto-connect/auto-sign/clipboard read | Memenuhi §5 (*Security rules — absolute*) dan §8 (*Walletless browsing is the default path*). | Approved Baseline |
| **ADR-006** | **AI (`CHVAi`) Transparency & Secret Hygiene** | Server-side HTTPS AI proxy (`/api/chvai` menggunakan `@google/genai` `gemini-4-hydrogen`); output wajib memisahkan **Facts**, **Estimates**, **Suggestions**, dan **Missing Data**; 0 API key di client/APK/Git | Memenuhi §5, §8, dan aturan anti-halusinasi AI. | **Implemented (Server Proxy)** |
| **ADR-007** | **Visual Identity & Material You Engine** | Full **Material You Dynamic Color** (`dynamicLightColorScheme` / `dynamicDarkColorScheme` Android 12–17) + **Material 3 Expressive** (`MotionScheme.expressive()`, shape-morphing, adaptive `NavigationSuiteScaffold`) + 6 varian warna launcher (`Aqua Mint`, `Cyan`, `Blue`, `Purple`, `Green`, `Pink`, `Amber`) + `Light`/`Dark`/`Follow System` | Memenuhi §7 & instruksi owner `2026-12-11` agar seluruh tema dinamis, halus, responsif, dan fleksibel di setiap ukuran layar. | **Upgraded (Material You + M3 Expressive)** |
| **ADR-008** | **Product UX Integrity (Tasks, Notifications, Premium, Partnership)** | Tasks dapat diedit user (tanpa klaim auto-farming); Notifications butuh opt-in consent & kategori; Premium UI tidak mengklaim payment processing; Partnership ditandai *Pending Review* | Memenuhi §8 (*Product UX rules*) secara ketat. | Approved Baseline |
| **ADR-009** | **Penanganan `MASTER_BUILDER.md`** | `MASTER_BUILDER.md` dibaca penuh dari `docs/product/MASTER_BUILDER.md`; seluruh dokumen & implementasi selaras §1–§12 | Baseline konstitusional aktif. | **Resolved** |
| **ADR-010** | **Lingkungan Build & Target Distribusi APK** | Web workspace (`vite` + `express`) dikompilasi & diverifikasi langsung (`npm run lint`, `npm run build`); proyek Android 17 Gradle (`android/`) disiapkan standar Android Studio / GitHub Actions APK Release (`./gradlew` berstatus `NOT RUN` di container Node.js ini) | Memenuhi §2 & §11 (*If the tool did not run a test, mark it NOT RUN*). | Updated 2026-12-11 |
| **ADR-011** | **Interactive Web Rebuild & Android 17 Scaffold** | Aplikasi web root (`src/`, `server.ts`) dibangun ulang menjadi aplikasi interaktif CHVerse Drops bertema Material You (tidak lagi sekadar viewer statis) sekaligus menyediakan scaffold Android 17 (`android/`) dan tetap menyimpan dokumentasi arsitektur di `docs/` | Memenuhi permintaan eksplisit owner (`2026-12-11`) untuk rebuild UI modern di workspace ini sekaligus memperbarui engine ke Android 17 Material You. | **Implemented** |

---

## Repository Governance — License & Asset Boundary (2026-12-11)

- Source code license: Apache License 2.0 (Apache-2.0), documented in the repository root `LICENSE`.
- Brand and visual assets are excluded from the source-code license grant. Logos, mascot artwork, launcher artwork, UI mockups, screenshots, and other visual/reference assets remain subject to separate rights; see `NOTICE` and `docs/ASSET-LICENSE.md`.
- No trademark license is granted for CHVerse / CHVerse Drops names, logos, or marks.
