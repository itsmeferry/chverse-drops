# DECISION LOG — CHVerse Drops (`com.chverse.drops`)
**Project:** CHVerse Drops  
**Phase:** Phase 01 — Product Architecture & UI/UX  
**Version:** v1.1 (Synced with `MASTER_BUILDER.md`)  
**Date:** 2026-11-30  

---

| ID | Keputusan Arsitektur | Opsi yang Dipilih | Alasan & Keselarasan `MASTER_BUILDER.md` | Status |
| :--- | :--- | :--- | :--- | :---: |
| **ADR-001** | **Platform & Application ID** | Android Native: Kotlin + Jetpack Compose + Material 3; `applicationId = "com.chverse.drops"`; `minSdk = 26`, `targetSdk = 35` | Memenuhi §2 (*new project from zero, native Android phone/tablet app, Material You principles without unreleased APIs*). | Approved Baseline |
| **ADR-002** | **Clean Architecture & Dependency Injection** | Clean Architecture (`ui` / `domain` / `data`), pure Kotlin `:domain`, MVVM/UDF (`StateFlow`), dengan **Manual Constructor DI (`AppContainer`)** pada fase awal | Memenuhi §6 (*Keep Android framework dependencies out of domain logic; avoid unnecessary framework complexity in the initial prototype*). Hilt/Koin ditunda hingga dibutuhkan. | Updated per `MASTER_BUILDER.md` |
| **ADR-003** | **Penamaan Tab Navigasi ke-3 & Destinasi Sekunder** | 5 Tab Utama: `Home`, `Explore`, **`CHVAi`**, `Tasks`, `Tracker`; Destinasi Sekunder mencakup `Wallet`, `Profile`, `Settings`, **`About CHVerse`**, `Notifications`, `Rewards`, **`Community`**, `Project Details/Research Report` | Menyelaraskan mockup (`AI Intel`) dengan konstitusi §7 (`CHVAi`) serta menambahkan `About CHVerse` dan `Community` (tautan Telegram & Owner Profile resmi). | Updated per `MASTER_BUILDER.md` |
| **ADR-004** | **Data Provenance & Explainable Scoring** | 5 label wajib: `VERIFIED`, `ESTIMATED`, `DEMO`, `UNVERIFIED`, `STALE`; Missing = `"Unknown"` / `"Insufficient data"`; Opportunity & Risk score terpisah dengan metodologi, coverage, confidence, evidence links, `checkedAt` | Memenuhi §4 (*Non-negotiable data integrity*): melarang keras data palsu, skor tanpa bukti, atau menyamarkan nilai kosong menjadi 0. | Updated per `MASTER_BUILDER.md` |
| **ADR-005** | **Keamanan Web3 & Jadwal Wallet** | Walletless browsing sebagai jalur default; koneksi wallet opsional (external approval flow) baru diimplementasikan saat **Phase 03 disetujui**; 0 seed/private key; 0 auto-connect/auto-sign/clipboard read | Memenuhi §5 (*Security rules — absolute*) dan §8 (*Walletless browsing is the default path*). | Updated per `MASTER_BUILDER.md` |
| **ADR-006** | **AI (`CHVAi`) Transparency & Secret Hygiene** | Server-side HTTPS AI proxy; output wajib memisahkan **Facts**, **Estimates**, dan **Suggestions** serta menjelaskan data yang hilang; 0 API key di APK/Git | Memenuhi §5, §8, dan aturan anti-halusinasi AI. | Approved Baseline |
| **ADR-007** | **Visual Identity & Theme Extensibility** | Pale Aqua / Soft Mint background, White rounded cards, Sky Blue primary, Mint Green accent, original CHVerse mascot; `Light`, `Dark`, `Follow System` + token abstrak untuk custom theme (6 warna launcher) di fase lanjutan | Memenuhi §7 (*Custom theme support can be a later extension; define tokens so it can be added without rewriting screens*) dan `README.md` icon pack. | Updated per `MASTER_BUILDER.md` |
| **ADR-008** | **Product UX Integrity (Tasks, Notifications, Premium, Partnership)** | Tasks dapat diedit user (tanpa klaim auto-farming); Notifications butuh opt-in consent & kategori; Premium UI tidak mengklaim payment processing; Partnership ditandai *Pending Review* | Memenuhi §8 (*Product UX rules*) secara ketat. | Added per `MASTER_BUILDER.md` |
| **ADR-009** | **Penanganan `MASTER_BUILDER.md`** | `MASTER_BUILDER.md` telah diterima dan dibaca penuh (`/public/assets/aistudio/CHVerse_Drops_MASTER_BUILDER_b3e68844.md`); seluruh dokumen Phase 01 direvisi untuk kepatuhan penuh | Menyelesaikan blocker sebelumnya (`CRITICAL-01` resolved). | **Resolved** |
| **ADR-010** | **Lingkungan Build & Target Distribusi APK** | Workspace saat ini adalah container web (`vite`) sehingga kompilasi Android Gradle belum tersedia di sini (`NOT RUN`); seluruh source Android pada Phase 02+ disiapkan sesuai standar Android Studio / GitHub Actions APK Release | Memenuhi §2 (*GitHub Releases APK*) dan §11 (*If the tool did not run a test, mark it NOT RUN*). Perlu konfirmasi workflow ekspor/build dari user sebelum Phase 02. | Open for Phase 02 Alignment |


---

## Repository Governance — License & Asset Boundary (2026-12-11)

- Source code license: Apache License 2.0 (Apache-2.0), documented in the repository root LICENSE.
- Brand and visual assets are excluded from the source-code license grant. Logos, mascot artwork, launcher artwork, UI mockups, screenshots, and other visual/reference assets remain subject to separate rights; see NOTICE and docs/ASSET-LICENSE.md.
- No trademark license is granted for CHVerse / CHVerse Drops names, logos, or marks.
- Repository maintenance approval does not approve Phase 02. Phase 02 remains locked pending separate explicit owner sign-off.
