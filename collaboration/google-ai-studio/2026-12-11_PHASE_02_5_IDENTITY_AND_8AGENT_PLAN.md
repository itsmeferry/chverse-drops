# RANCANGAN PEMBARUAN IDENTITAS, TAGLINE & ARSITEKTUR 8-AGENT CHVAi

**Project:** CHVerse Drops (`com.chversedrops.fsw`)  
**Document:** `2026-12-11_PHASE_02_5_IDENTITY_AND_8AGENT_PLAN.md`  
**Status:** Executed (Diimplementasikan di Web & Android `com.chversedrops.fsw` v2.1.0-android17 dengan Paket Maskot Resmi)  
**Constitutional Alignment:** `docs/product/MASTER_BUILDER.md` (§2, §4, §5, §8, §10, §11)

---

## 1. Keputusan yang Disetujui Owner
1. **Namespace & Application ID:** `com.chverse.drops` -> **`com.chversedrops.fsw`** (varian debug APK menjadi **`com.chversedrops.fsw.debug`**).
2. **Tagline Resmi (Pilihan No. 2):** `"Your Multi-Agent Airdrop Intelligence Companion."`
3. **Deskripsi Baru:** Diselaraskan ke identitas *multi-agent Web3 airdrop intelligence* yang *walletless-first*, bebas janji profit/garansi airdrop, dan transparan terhadap sumber data.
4. **Arsitektur AI:** Sistem **8 Agen LLM `CHVAi`** dengan penamaan sederhana berawalan **`CHV-`** agar mudah diingat pengguna dan konsisten dengan merek **CHVerse**.
5. **Maskot Resmi Baru:** Menggunakan paket aset resmi `CHVerse_Drops_Mascots_Android_Pack.zip` (termasuk animasi WebP untuk Web & `CHVerseDynamicMascot` layered Material You pada Android).

---

## 2. Daftar Lengkap & Nama 8 Agen `CHVAi` (`CHV-*` Suite)

| No | Nama Agen | Peran & Tanggung Jawab | Output & Kontrak Data | Layar UI Terkait |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **`CHV-Scout`** | Memindai dan merangkum peluang kampanye Web3 terbaru (L1, L2, DeFi, RWA, Testnet). | Katalog kampanye awal + kategori + jaringan (status awal `UNVERIFIED` sampai lolos verifikasi). | *Home (Airdrop Radar)* & *Explore* |
| **2** | **`CHV-Verify`** | Memeriksa sumber primer resmi (domain HTTPS, GitHub, forum/pengumuman tata kelola) & keutuhan bukti. | Menetapkan provenance (`VERIFIED`, `ESTIMATED`, `DEMO`, `UNVERIFIED`, `STALE`) + stempel `checkedAtUtc`. | Badge provenance di semua layar |
| **3** | **`CHV-Pulse`** | Analis peluang (*Opportunity Scorer*) berdasarkan aktivitas ekosistem, kejelasan program, dan kelengkapan data. | `Opportunity Score` (`0–100`), `% coverage`, atau **`"Insufficient data"`** jika cakupan bukti rendah. | *Explore* & *Project Detail* |
| **4** | **`CHV-Shield`** | Auditor risiko (*Risk & Anomaly Scorer*) terhadap domain tiruan, pola *sybil trap*, tim anonim, dan izin kontrak. | `Risk Score` (`0–100`, `0 = rendah, 100 = tinggi`) + catatan peringatan risiko. | *Explore* & *Project Detail* |
| **5** | **`CHV-Flow`** | Perancang strategi & langkah riset (*Task Strategist*) yang mengubah analisis menjadi langkah aksi terurut. | Draf daftar tugas & estimasi effort/XP yang **wajib disetujui & bisa diedit user** (tanpa klaim *auto-farming*). | *Tasks* |
| **6** | **`CHV-Track`** | Pemantau progres & tenggat (*Tracker Advisor*) yang mengawasi kampanye aktif pengguna. | Deteksi estimasi *snapshot* terdekat, pengingat pembaruan progres, dan penandaan data kadaluwarsa (`STALE`). | *Tracker* & *Notifications* |
| **7** | **`CHV-Guard`** | Penjaga keamanan interaksi Web3 (*Phishing & Payload Guard*). | Validasi URL eksternal (blokir `http://` & phishing) dan penjelas izin transaksi/approval sebelum wallet eksternal dipanggil (Phase 03). | *Phishing Guard Dialog* & *Wallet Preview* |
| **8** | **`CHV-Core`** | Konduktor utama (*Lead Orchestrator*) di tab **CHVAi**. | Merutekan permintaan ke agen relevan secara paralel, menerapkan gerbang anti-halusinasi, dan menyusun output 4-bagian (*Facts / Estimates / Suggestions / Missing Data*). | Tab **CHVAi** |

---

## 3. Mekanisme Alur & Workflow Eksekusi (`CHV-Core` Pipeline)

```text
  [Input User: Pertanyaan di Tab CHVAi / "Audit Proyek" / Refresh Radar]
                                   │
                                   ▼
                     [8. CHV-Core (Lead Router)]
            Menentukan agen mana yang aktif (Mode Cepat / Audit Penuh)
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         ▼                         ▼                         ▼
   [1. CHV-Scout]            [3. CHV-Pulse]            [5. CHV-Flow]
   [2. CHV-Verify]           [4. CHV-Shield]           [6. CHV-Track]
         └─────────────────────────┼─────────────────────────┘
                                   │
                                   ▼
                  [7. CHV-Guard + Integrity Gate]
     • Wajib HTTPS — tolak URL tidak tepercaya / terindikasi phishing
     • Nilai kosong -> "Unknown" / "Not disclosed" (dilarang ubah ke 0)
     • Skor cakupan minim -> "Insufficient data"
     • Pisahkan tegas: Observed Facts | Model Estimates | Suggestions | Missing Data
                                   │
                                   ▼
             [Tampilan UI Android & Web + Konfirmasi User]
     • Tampilkan jejak agen yang aktif ("CHV-Verify ✓ · CHV-Shield ✓ · CHV-Core ✓")
     • Draf tugas dari CHV-Flow baru masuk ke My Tasks setelah user menekan tombol tambah
```

### Keamanan Mutlak Multi-Agent (`MASTER_BUILDER.md` §5)
- Seluruh pemanggilan LLM Gemini (`gemini-4-hydrogen`) tetap berada di **server-side HTTPS proxy** (`/api/chvai` pada Web dan HTTPS BFF pada Android Phase 05); **0 API key** di dalam APK atau repository Git.
- Tidak ada agen yang diizinkan meminta *seed phrase*, *private key*, melakukan tanda tangan otomatis, atau membaca clipboard secara diam-diam.

---

## 4. Spesifikasi Identitas Baru (Final Disetujui Owner)

- **Nama Aplikasi:** `CHVerse Drops` *(tetap)*
- **Namespace / Package / Application ID:** `com.chversedrops.fsw` *(Debug build: `com.chversedrops.fsw.debug`, `versionCode = 3`, `versionName = "2.1.0-android17"`)*
- **Tagline:** `Your Multi-Agent Airdrop Intelligence Companion.`
- **Deskripsi Ringkas (Play Store / Header / `metadata.json`):**
  > `CHVerse Drops adalah platform Web3 Airdrop Intelligence bertenaga sistem multi-agent AI untuk menemukan, memverifikasi sumber, menilai peluang vs risiko secara transparan, serta mengatur progres riset airdrop secara aman tanpa wajib menghubungkan wallet.`
- **Deskripsi Lengkap (*About* & Onboarding):**
  > `Jelajahi peluang ekosistem Web3 dengan riset berbasis bukti, bukan spekulasi. CHVerse Drops memadukan mesin UI adaptif Android 17 Material You dengan orkestrasi 8 Agen AI CHVAi yang memisahkan Observed Facts, Model Estimates, dan Missing Data. Dilengkapi pelacakan tugas manual, Project Tracker, serta perlindungan Phishing Guard—sepenuhnya walletless-first tanpa pernah meminta seed phrase atau private key.`

---

## 5. Daftar File & Dampak Perubahan Saat Eksekusi

### A. Android Native (`android/`)
1. **Gradle & Manifest:**
   - `android/app/build.gradle.kts` (`namespace = "com.chversedrops.fsw"`, `applicationId = "com.chversedrops.fsw"`, `versionCode = 3`, `versionName = "2.1.0-android17"`)
   - `android/app/src/main/AndroidManifest.xml` (update referensial class aplikasi penuh jika diperlukan)
2. **Pemindahan Paket Kotlin (`java/com/chverse/drops/` -> `java/com/chversedrops/fsw/`):**
   - Seluruh deklarasi `package` dan `import` pada 18+ file sumber utama (`ChverseApp`, `MainActivity`, `AppContainer`, `PreferencesStorage`, `DemoRepositories`, `DomainModels`, `UrlPhishingGuard`, `ChverseRepositories`, `ChverseTheme`, `ChverseTokens`, komponen UI, onboarding, seluruh layar) + 2 file unit test (`DomainIntegrityTest`, `MainActivityLaunchTest`).
3. **Strings, Branding & 8-Agent Model/UI:**
   - `res/values/strings.xml`: Tambah `app_tagline` dan perbarui deskripsi singkat/lengkap.
   - `domain/model/DomainModels.kt`: Tambah enum/model `ChvAgentRole` (8 agen `CHV-*`), `AgentExecutionTrace`, dan perluas `ChvAiBrief` agar membawa daftar agen yang berkontribusi.
   - `ui/onboarding/OnboardingScreen.kt`: Tampilkan tagline resmi pada Stage 1 & jelaskan 8-Agent AI (`CHV-Core`, `CHV-Guard`, dll.) pada Stage 3.
   - `ui/screens/ChvAiScreen.kt`: Tampilkan panel interaktif **8 CHVAi Agents** (kartu status 8 agen yang bisa dipilih/dipicu per mode *Quick Chat* vs *Full 8-Agent Audit*), jejak eksekusi agen, dan integrasi aksi draf ke `Tasks`.
   - `ui/screens/SecondaryScreens.kt`: Perbarui layar `AboutScreen` (tampilkan `com.chversedrops.fsw`, tagline, deskripsi baru, dan daftar 8 agen CHVAi).

### B. Web Interactive & Server Proxy (`src/`, `server.ts`, `index.html`, `metadata.json`)
1. `metadata.json` (`description` diperbarui dengan tagline & ID baru; `name` tetap `CHVerse Drops`) dan `index.html` (`<meta name="description">`, `og:description`).
2. `server.ts`: Perluas endpoint `POST /api/chvai` (tetap menggunakan `@google/genai` `gemini-4-hydrogen`) agar mendukung orkestrasi **8-Agent Structured Schema** (`agentTraces[]`: ke-8 agen `CHV-Scout`..`CHV-Core` + `suggestedTasks[]` + 4 bagian *Facts/Estimates/Suggestions/Missing Data*), termasuk fallback deterministik yang lengkap saat offline/limit.
3. `src/types/chverse.ts` & `src/data/demoProjects.ts`: Tambah definisi 8 agen `CHV-*` + trace metadata.
4. `src/components/OnboardingFlow.tsx`, `src/components/ChvAiView.tsx`, `src/components/SecondaryViews.tsx`: Terapkan tagline `"Your Multi-Agent Airdrop Intelligence Companion."`, panel 8 agen interaktif + tombol *"Approve Draft to Tasks"* (tetap manual & editable), dan kartu *About* baru.

### C. Dokumentasi & Governance (`docs/` & `collaboration/`)
- `docs/product/MASTER_BUILDER.md` & `docs/architecture/DECISION_LOG.md`: Catat perubahan baseline `ADR-001` (`com.chversedrops.fsw`), `ADR-006` (`CHVAi 8-Agent Mesh`), deskripsi, dan tagline.
- `collaboration/google-ai-studio/PHASE_02_*.md`: Sinkronkan catatan perubahan.

---

## 6. Rencana Pengujian & Kriteria Penerimaan Eksekusi
1. **Catatan Migrasi Perangkat:** Karena `applicationId` berubah dari `com.chverse.drops.debug` ke `com.chversedrops.fsw.debug`, APK lama di HP harus di-uninstall atau akan terpasang berdampingan sebagai aplikasi terpisah.
2. **Verifikasi Wajib Pasca-Eksekusi:**
   - Web: `npm run lint` (`tsc --noEmit`), `npm run build` (`vite build`), dan `POST /api/chvai` smoke test mengembalikan payload 8 agen yang valid.
   - Android CI (`.github/workflows/android-debug.yml`): `gradle testDebugUnitTest lintDebug assembleDebug` -> `PASS` (memverifikasi `MainActivityLaunchTest` pada paket baru `com.chversedrops.fsw` dan menerbitkan APK baru di GitHub Releases).
