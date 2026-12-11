# PHASE 01 — ACCEPTANCE CRITERIA & VERIFICATION MATRIX
**Project:** CHVerse Drops (`com.chverse.drops`)  
**Phase:** Phase 01 — Product Architecture & UI/UX  
**Version:** v1.1 (Aligned with `MASTER_BUILDER.md`)  
**Date:** 2026-11-30  

---

| ID | Acceptance Criterion | Referensi `MASTER_BUILDER.md` | Bukti / Lokasi Dokumen | Status Phase 01 | Sign-Off |
| :--- | :--- | :--- | :--- | :---: | :---: |
| **AC-01** | Seluruh file lampiran Google Drive (21 file) dan `MASTER_BUILDER.md` telah dibaca, diinventarisasi, dan dianalisis secara menyeluruh. | §1, §12 | `AUDIT_REPORT.md` §2 | **PASS** | [x] |
| **AC-02** | Identitas proyek terkunci pada `applicationId = "com.chverse.drops"`, platform Android Native (Kotlin + Jetpack Compose + Material 3), proyek baru dari nol, target APK via GitHub Releases. | §2 | `PHASE_01_ARCHITECTURE_PROPOSAL.md` §1, §3.1; `DECISION_LOG.md` (`ADR-001`) | **PASS** | [x] |
| **AC-03** | Clean Architecture (`ui` / `domain` / `data`), pure Kotlin `:domain`, MVVM/UDF (`StateFlow`), Coroutines/Flow, dan Manual Constructor DI awal terdokumentasi tanpa framework complexity berlebih. | §6 | `PHASE_01_ARCHITECTURE_PROPOSAL.md` §3; `DECISION_LOG.md` (`ADR-002`) | **PASS** | [x] |
| **AC-04** | Navigasi awal 5 tab (`Home`, `Explore`, `CHVAi`, `Tasks`, `Tracker`) dan seluruh destinasi sekunder (`Wallet`, `Profile`, `Settings`, `About CHVerse`, `Notifications`, `Rewards`, `Community`, `Project Details/Research Report`) terpetakan lengkap. | §7 | `PHASE_01_ARCHITECTURE_PROPOSAL.md` §2.2; `DECISION_LOG.md` (`ADR-003`) | **PASS** | [x] |
| **AC-05** | Identitas visual mempertahankan Pale Aqua / Soft Mint background, White rounded cards, Sky Blue primary, Mint Green accent, mascot original CHVerse, adaptive icon pack (`README.md`), serta `Light`, `Dark`, `Follow System` + token ekstensi tema. | §7 | `PHASE_01_ARCHITECTURE_PROPOSAL.md` §5; `DECISION_LOG.md` (`ADR-007`) | **PASS** | [x] |
| **AC-06** | Integritas data menggunakan 5 status provenance wajib (`VERIFIED`, `ESTIMATED`, `DEMO`, `UNVERIFIED`, `STALE`), missing = unknown (bukan 0), dan tidak mengarang data proyek/metrik. | §4, §8 | `PHASE_01_ARCHITECTURE_PROPOSAL.md` §4.1; `DECISION_LOG.md` (`ADR-004`) | **PASS** | [x] |
| **AC-07** | Opportunity Score & Risk Score terpisah (`0..100` dengan arah eksplisit), menampilkan metodologi/versi, coverage, confidence, evidence links, `checkedAt`, serta `"Insufficient data"` jika bukti tidak cukup. | §4 | `PHASE_01_ARCHITECTURE_PROPOSAL.md` §4.2; `DECISION_LOG.md` (`ADR-004`) | **PASS** | [x] |
| **AC-08** | Aturan keamanan absolut terpenuhi: 0 seed/private key, walletless browsing default, wallet opsional baru aktif di Phase 03, phishing link guard, 0 auto-sign/clipboard read, dan 0 API secret di APK/Git. | §5, §8 | `PHASE_01_ARCHITECTURE_PROPOSAL.md` §6; `DECISION_LOG.md` (`ADR-005`, `ADR-006`) | **PASS** | [x] |
| **AC-09** | `CHVAi` memisahkan Facts, Estimates, Suggestions dan menjelaskan data yang hilang; Tasks editable; Notifications opt-in consent; Premium tanpa payment palsu; Partnership berstatus *Pending Review*. | §8 | `PHASE_01_ARCHITECTURE_PROPOSAL.md` §2.2, §7; `DECISION_LOG.md` (`ADR-008`) | **PASS** | [x] |
| **AC-10** | Workflow Phase 01–06, sequential implementation prompts untuk Phase 02, rencana test (dengan aturan `NOT RUN` jujur), serta review keamanan & aksesibilitas tersedia. | §9, §11 | `PHASE_01_ARCHITECTURE_PROPOSAL.md` §8, §9; `AUDIT_REPORT.md` §3–§5 | **PASS** | [x] |
| **AC-11** | Output wajib tersedia dalam format Markdown (4 dokumen wajib) + ZIP backup di menu Architect, dan **belum ada kode aplikasi CHVerse Drops yang dibuat**. | §9, §12 | `docs/architecture/*.md` + `CHVerse_Drops_Phase_01_Docs.zip` | **PASS** | [x] |

---

## Ringkasan Checkpoint Phase 01
- **Total Kriteria:** 11 (`11 PASS`, `0 FAIL`, `0 BLOCKED`)
- **Status Checkpoint:** **PASS — Siap Menunggu Persetujuan Eksplisit User untuk Membuka Phase 02**


---

## Repository Maintenance Acceptance — 2026-12-11

| ID | Criterion | Result |
|---|---|---|
| RM-01 | Canonical architecture documentation retained once | PASS |
| RM-02 | Duplicate ZIP archive removed while preserving one historical copy | PASS |
| RM-03 | Master Builder constitution retained in product docs | PASS |
| RM-04 | Review console paths aligned with canonical docs and reference previews | PASS |
| RM-05 | Apache-2.0 applies to source code with separate visual-asset rights boundary | PASS |
| RM-06 | Repository contribution, security, and conduct guidance added | PASS |
| RM-07 | Android implementation remains blocked pending separate approval | PASS |
| RM-08 | Local build/typecheck after restructure | NOT RUN (not available in this environment) |
| RM-09 | GitHub Actions frozen-lockfile install, TypeScript check, and Vite build | PASS — run #2 |
