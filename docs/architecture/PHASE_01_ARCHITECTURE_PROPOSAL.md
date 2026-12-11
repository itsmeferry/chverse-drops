# PHASE 01 — PRODUCT ARCHITECTURE & UI/UX PROPOSAL
**Project:** CHVerse Drops (`com.chverse.drops`)  
**Phase:** Phase 01 — Product Architecture & UI/UX  
**Version:** v1.1 (Aligned with `MASTER_BUILDER.md`)  
**Date:** 2026-11-30  
**Target Platform:** Native Android (Kotlin + Jetpack Compose + Material 3)  
**Distribution Target:** APK attached to GitHub Releases  

---

## 1. Goal, Scope & Constitutional Alignment

Dokumen ini merupakan rancangan arsitektur resmi **Phase 01** untuk **CHVerse Drops** yang disusun berdasarkan:
1. **`MASTER_BUILDER.md`** (Konstitusi Proyek Resmi — dibaca penuh dari `docs/product/MASTER_BUILDER.md`).
2. **Mockup UI Resmi** (`preview/CHVerse_Drops_updated_mockup.png` — 10 layar).
3. **Adaptive Launcher Icon Pack** (`README.md`, `android/res/`, `assets/png/`, `preview/` — 6 varian tema + monochrome Android 13+).

### 1.1 In-Scope (Phase 01)
- Analisis menyeluruh terhadap `MASTER_BUILDER.md`, mockup UI, dan adaptive launcher icon pack.
- Penetapan arsitektur Clean Architecture (`Presentation` → `Domain` → `Data`), struktur paket `com.chverse.drops`, dan navigation graph (5 tab utama + 8 destinasi sekunder).
- Definisi Design System Material 3 (Pale Aqua / Soft Mint / Sky Blue / Mint Green, Light/Dark/System, token untuk ekstensi tema masa depan, dan 6 varian launcher icon).
- Definisi model data domain dengan 5 status provenance wajib (`VERIFIED`, `ESTIMATED`, `DEMO`, `UNVERIFIED`, `STALE`) dan aturan explainable Opportunity/Risk Score.
- Arsitektur keamanan Web3 non-custodial, rencana backend & server-side AI, serta rencana QA/testing & sequential prompts untuk Phase 02.

### 1.2 Out-of-Scope (Phase 01)
- Penulisan kode aplikasi Android/Kotlin produksi (ditahan hingga user menyetujui Checkpoint Phase 01 secara eksplisit).
- Pembuatan fitur palsu, angka airdrop fiktif, atau integrasi wallet/transaksi otomatis.
- Payment processing untuk Premium Membership (UI tidak boleh mengklaim pembayaran aktif sebelum billing terverifikasi diimplementasikan).

---

## 2. Reference Audit & Screen Mapping (10 Mockup Screens + Master Builder Destinations)

### 2.1 Primary Capabilities Roadmap (`MASTER_BUILDER.md` §3)
1. AI-assisted project discovery (`CHVAi` + `Explore`)
2. Automated project research from traceable sources
3. Independent Opportunity Score (`0 = low observed opportunity`, `100 = high observed opportunity`)
4. Independent Risk Score (`0 = lower observed risk`, `100 = higher observed risk`)
5. Explainable AI recommendations (memisahkan **Facts**, **Estimates**, dan **Suggestions**)
6. Airdrop farming task/checklist (editable, manual/verified tracking — tanpa klaim auto-farming palsu)
7. Project tracker
8. Optional wallet connectivity (**walletless browsing remains first-class**)
9. Project details & research reports
10. Community integration (Telegram Channel, Telegram Group, Owner Portfolio)
11. Premium membership (informational/tier gate — tanpa klaim payment gateway palsu)
12. Project partnership (ditandai **Pending Review** hingga workflow backend tersedia)

### 2.2 Pemetaan Navigasi Utama & Sekunder (`MASTER_BUILDER.md` §7 vs Mockup)
| Tipe | Destinasi (`MASTER_BUILDER.md`) | Referensi Layar di Mockup | Fungsi & Catatan Implementasi |
| :--- | :--- | :--- | :--- |
| **Tab 1** | `Home` | Layar 1 (*Home*) | Sapaan waktu lokal, **Airdrop Radar** banner, KPI strip (`Tracked`, `Joined`, `Success` — menampilkan `—` / `0` riil tanpa data palsu), **Featured Airdrops**, akses Bell & Profile. |
| **Tab 2** | `Explore` | Layar 2 (*Explore Airdrops*) | Search bar reversible, filter chips (`All`, `Verified`, `Trending`, `New`), card proyek dengan Provenance badge, `checked-at` timestamp, Opportunity & Risk score + confidence/coverage. |
| **Tab 3** | `CHVAi` | Layar 6 (*AI Intel*) | **Penyesuaian resmi:** Label tab mengikuti `MASTER_BUILDER.md` (`CHVAi`) sambil mempertahankan layout mascot robot CHVerse + `Beta` badge, hero `AI Analysis Ready`, dan feed `Insights` (Facts / Estimates / Suggestions). |
| **Tab 4** | `Tasks` | Layar 4 (*My Tasks*) | Progress ring + linear bar, checklist tugas yang **editable** dan melacak penyelesaian, XP feedback, dan total rewards riil. |
| **Tab 5** | `Tracker` | Layar 7 (*My Tracker*) | Filter `All`, `Active`, `Completed`, countdown deadline (atau `Unknown` jika tidak ada sumber resmi), progress bar tugas. |
| **Secondary** | `Project Details / Research Report` | Layar 3 (*Airdrop Detail*) | Share, Bookmark, Opportunity vs Risk score cards + metodologi/versi/coverage/evidence links, sub-tabs (`Overview`, `Tasks`, `Community`), sticky CTA (`Join Airdrop` / `Track`). |
| **Secondary** | `Profile` | Layar 5 (*Profile*) | Avatar, handle, status tier, 3-stat card, menu ke Account, Wallet (`Optional`), Notifications, Security & Privacy, Appearance, Community, About CHVerse, Help & Support, Sign Out. |
| **Secondary** | `Wallet` | Diakses dari `Profile -> Wallet Connection (Optional)` | **Ditargetkan aktif setelah Phase 03 disetujui.** WalletConnect / external wallet approval flow; 0 private key/seed phrase; browsing tetap berfungsi penuh tanpa wallet. |
| **Secondary** | `Notifications` | Layar 8 (*Notifications*) | Filter `All`, `System`, `Airdrop`, `Updates`; butuh **user consent** & kategori yang dapat dikonfigurasi. |
| **Secondary** | `Rewards` | Layar 9 (*Rewards*) | Total XP hero card + riwayat transaksi XP riil; jelas membedakan XP tracker aplikasi dari janji token finansial. |
| **Secondary** | `Settings` | Layar 10 (*Settings*) | Theme (`Light`, `Dark`, `Follow System` + token siap ekstensi tema kustom), Language, Notification consent/categories, Biometric Login, Auto Lock. |
| **Secondary** | `Community` | Destinasi resmi §7 | Tautan terverifikasi dengan URL confirmation/phishing guard: Telegram Channel (`https://t.me/CHVerse`), Telegram Group (`https://t.me/CHVerse_Chat`), Owner Profile (`https://itsmefsw-portfolio.ai.studio/`). |
| **Secondary** | `About CHVerse` | Destinasi resmi §7 | Informasi misi produk (informasi riset, bukan nasihat investasi/jaminan profit), versi aplikasi, lisensi open-source, dan Partnership inquiry (*Pending Review*). |

---

## 3. Arsitektur Android Native & Clean Architecture Boundaries

### 3.1 Tech Stack & SDK Guardrails (`MASTER_BUILDER.md` §2 & §6 — Upgraded to Android 17)
- **Application ID:** `com.chverse.drops`
- **Language & Build:** Kotlin `2.3.10` (Coroutines + Flow / StateFlow), AGP `9.1.1`, Gradle `9.3.1`
- **UI Toolkit:** Jetpack Compose BOM `2026.10.00` + **Material 3 Expressive (`material3:1.5.0`)** + **Material You Dynamic Color** (`dynamicLightColorScheme` / `dynamicDarkColorScheme` + 6 seed launcher fallbacks) + `material3-adaptive:1.2.0` (`NavigationSuiteScaffold` & `WindowSizeClass`)
- **Target SDK:** `compileSdk = 37`, `targetSdk = 37` (**Android 17 — Cinnamon Bun**), `minSdk = 26` — mendukung penuh Large-Screen Adaptivity tanpa lock orientasi, Edge-to-Edge default, Predictive Back gesture (`enableOnBackInvokedCallback="true"`), Safer Dynamic Code Loading, serta batas memori `RemoteViews` / `Glance` API 37.
- **Activity Model:** Single-Activity (`MainActivity`) + Jetpack Navigation Compose (`type-safe routes`) + `core-splashscreen:1.2.0`.
- **Dependency Injection:** **Manual Constructor DI (`AppContainer`)** pada fase awal (`Phase 02–03`) sesuai `MASTER_BUILDER.md` §6.
- **Persistence:** Room `2.8.0` (cache proyek, tracker, tugas editable, notifikasi) + Jetpack DataStore `1.2.0` (preferensi tema Material You, seed palette, bahasa, consent notifikasi, auto-lock).
- **Peripherals & Security:** `androidx.biometric:biometric:1.4.0-alpha02`, `androidx.browser:browser:1.9.0` (Custom Tabs dengan Phishing Guard), `androidx.work:work-runtime-ktx:2.11.0`, `androidx.glance:glance-appwidget:1.2.0`, Ktor Client / OkHttp (HTTPS TLS 1.3 only, `usesCleartextTraffic="false"`).

### 3.2 Struktur Paket / Modul (Clean Architecture)
```text
com.chverse.drops/
├── MainActivity.kt                  # Single-activity host, Auto-Lock observer, Edge-to-Edge
├── ChverseApp.kt                    # Application root + AppContainer (Manual DI)
├── core/
│   ├── designsystem/
│   │   ├── theme/                   # ColorTokens (Pale Aqua/Mint/Sky Blue), Type, Shape, CHVerseTheme
│   │   └── components/              # FloatingPillNavBar, ProvenanceBadge, ScoreCard, StateContainers
│   ├── common/                      # AppResult, DateFormatter, UrlValidator, PhishingGuard
│   └── security/                    # BiometricPromptHelper, AutoLockManager, KeystoreStorage
├── domain/                          # PURE KOTLIN (0 Android framework imports!)
│   ├── model/                       # AirdropProject, DataProvenance, ScoreExplanation, TaskItem, etc.
│   ├── repository/                  # Interfaces: AirdropRepository, TaskRepository, TrackerRepository, AiIntelRepository, SettingsRepository
│   └── usecase/                     # GetExploreProjectsUseCase, EvaluateScoreExplainabilityUseCase, ToggleTaskUseCase
├── data/
│   ├── local/                       # Room DAOs, Entities, DataStore Preferences, Explicit Demo Dataset (isolated)
│   ├── remote/                      # HTTPS API Services, DTOs, Provenance/Freshness Mapper
│   └── repository/                  # Repository Implementations (Offline-first + Freshness checks)
└── ui/
    ├── navigation/                  # ChverseNavHost, TopLevelDestinations (5 tabs), SecondaryRoutes
    ├── home/                        # HomeScreen, HomeViewModel, HomeUiState
    ├── explore/                     # ExploreScreen, ExploreViewModel, FilterSheet
    ├── chvai/                       # ChvAiScreen, ChvAiViewModel, AiReportSheet
    ├── tasks/                       # TasksScreen, TasksViewModel, TaskEditorDialog
    ├── tracker/                     # TrackerScreen, TrackerViewModel
    ├── detail/                      # ProjectDetailScreen, ScoreMethodologySheet
    ├── profile/                     # ProfileScreen, WalletPlaceholderSheet (Phase 03), CommunityScreen, AboutScreen
    ├── notifications/               # NotificationsScreen (with category consent)
    ├── rewards/                     # RewardsScreen
    └── settings/                    # SettingsScreen (Light/Dark/System, Biometric, AutoLock)
```

---

## 4. Non-Negotiable Data Integrity & Scoring Semantics (`MASTER_BUILDER.md` §4 & §8)

### 4.1 Provenance State Machine (5 Label Wajib)
```kotlin
enum class DataProvenance {
    VERIFIED,     // Didukung sumber primer/terpercaya yang dapat diinspeksi + checkedAt timestamp
    ESTIMATED,    // Estimasi model/kalkulasi; wajib tampilkan metode, input, dan ketidakpastian
    DEMO,         // Konten sampel ilustratif; DILARANG dicampur dengan data live tanpa DEMO mode & badge persisten
    UNVERIFIED,   // Dilaporkan namun belum dikonfirmasi secara independen
    STALE         // Pernah bersumber namun melewati jendela kesegaran (freshness window)
}
```
- **Missing = Unknown:** Field yang kosong/null (`totalRaise`, `deadline`, `tvl`, `followers`) ditampilkan sebagai `"Unknown"` atau `"Not disclosed"` — **dilarang keras** mengubah missing value menjadi `0`.
- **Demo Mode Isolation:** Jika user berada di mode demo/preview sebelum backend live terhubung, seluruh kartu dan banner wajib menampilkan badge persisten **`DEMO`** dan toggle `Demo Mode` yang terpisah jelas dari data live.

### 4.2 Explainable Dual-Scoring Contract
```kotlin
data class DimensionScore(
    val value: Int?,                  // null -> tampilkan "Insufficient data"
    val directionNote: String,        // "0 = low observed opportunity, 100 = high" atau "0 = lower risk, 100 = higher"
    val methodologyVersion: String,   // mis. "v1.0-transparent"
    val dataCoveragePercent: Int,     // 0..100% kelengkapan bukti
    val confidenceLevel: Confidence,  // LOW / MEDIUM / HIGH
    val evidenceLinks: List<EvidenceLink>,
    val lastUpdatedUtc: Instant?
)
```
- **Opportunity Score** dan **Risk Score** wajib selalu terpisah (tidak pernah digabung menjadi satu skor tunggal).
- Jika `dataCoveragePercent < threshold` atau bukti tidak cukup, `value = null` dan UI menampilkan **"Insufficient data"** alih-alih mengarang angka.
- Disclaimer permanen pada detail skor: *"Analytical indicators only. High opportunity is not investment advice; low risk does not mean safe."*

---

## 5. Design System & Adaptive Launcher Integration (`MASTER_BUILDER.md` §7 & `README.md`)

- **Palette & Atmosphere:**
  - Background Light: Pale Aqua / Soft Mint gradient (`#F4FAFB` → `#E6F7F6`)
  - Elevated Surface: Crisp White (`#FFFFFF`) dengan sudut membulat (`16.dp`–`20.dp`) dan whitespace lapang
  - Primary Action: Sky Blue (`#0EA5E9` / `#00B8D9` gradient `#2F80ED` → `#00B8D9`)
  - Secondary / Supportive Accent: Mint Green (`#10B981` / soft surface `#E7F9F1`)
  - Risk / Warning Semantic: Coral Red (`#DC2626` / `#FDECEC`) & Amber (`#D97706` / `#FFF6E5`)
  - Floating Bottom Nav Capsule: Dark Navy (`#141C2B`) dengan indikator aktif Cyan (`#00D2FF`)
  - Brand Mascot: Karakter robot CHVerse original pada `CHVerse_Drops_updated_mockup.png` dipertahankan (tidak diganti maskot lain).
- **Theme Engine:** `ThemeMode` (`LIGHT`, `DARK`, `SYSTEM`) langsung memperbarui `MaterialTheme.colorScheme`. Token warna didesain terabstraksi (`ChverseColors`) agar dukungan *Custom Theme* / 6 varian aksen (`Cyan #160F80`, `Blue #082670`, `Purple #2A0C70`, `Green #054241`, `Pink #4C124B`, `Amber #4E2B0A`) dapat ditambahkan di fase lanjutan tanpa menulis ulang layar.
- **Adaptive Launcher Icon:** Menggunakan resource resmi `android/res/` (`ic_launcher.xml`, `ic_launcher_round.xml`, `chverse_foreground.png`, `chverse_monochrome.png`, `colors.xml` `#160F80`), dengan arsitektur `<activity-alias>` siap pakai bila custom launcher theme diaktifkan.

---

## 6. Security, Privacy & Web3 Threat Model (`MASTER_BUILDER.md` §5)

1. **Zero Key / Zero Seed Policy:** Tidak ada field impor seed phrase atau penyimpanan private key di aplikasi.
2. **Walletless First-Class:** Seluruh fitur discovery, research, AI Intel, tasks, dan tracker dapat digunakan **tanpa menghubungkan wallet**.
3. **Phase 03 Wallet Integration Gate:** Koneksi wallet opsional (WalletConnect / external wallet approval) hanya diimplementasikan setelah Phase 03 disetujui. Tidak ada penandatanganan transaksi atau pengiriman aset pada rilis awal.
4. **Untrusted Input & Link Phishing Guard:** Semua URL proyek, kontrak pintar, dan tautan komunitas divalidasi (`https://` only, host check) dan menampilkan dialog **External Link / Phishing Warning** sebelum membuka Custom Tabs/Browser.
5. **No Automatic Actions:** Nol koneksi wallet otomatis, nol tanda tangan otomatis, nol pembacaan clipboard otomatis.
6. **Zero Client Secrets:** API key LLM/indexer tidak pernah berada di Android client code atau Git. Semua panggilan AI melalui backend HTTPS terautentikasi.
7. **Biometric & Auto-Lock:** Menggunakan `BiometricPrompt` dan `ProcessLifecycleOwner` untuk auto-lock sesuai preferensi user di `Settings`.

---

## 7. Backend & AI Quality Plan (`CHVAi`)

- **Backend API (BFF HTTPS):** Menyediakan katalog proyek terverifikasi, riwayat skor dengan `evidenceLinks` & `checkedAt`, serta proxy server-side untuk `CHVAi`.
- **CHVAi Response Structure:** Setiap jawaban/laporan AI wajib memisahkan tiga bagian terstruktur:
  1. **Observed Facts** (disertai sumber & tanggal cek)
  2. **Model Estimates** (metode & tingkat ketidakpastian)
  3. **Actionable Suggestions** (non-finansial, lengkap dengan catatan data yang hilang dan mengapa data tersebut penting).
- **Honest Local Prototype State (Phase 02–03):** Sebelum backend produksi terhubung, data sampel lokal hanya boleh ditampilkan dengan label **`DEMO`** persisten di bawah mode demo eksplisit, atau status **`UNAVAILABLE / Offline`** jika live mode dipilih.

---

## 8. 6-Phase Roadmap & Sequential Prompts untuk Phase 02

| Fase | Fokus Utama | Gate Status |
| :--- | :--- | :--- |
| **Phase 01** | Product Architecture, Design System Spec, Data/Security Model & Audit | **Selesai Disusun — Menunggu Persetujuan User** |
| **Phase 02** | Project Scaffolding (`com.chverse.drops`), Core Domain Models & Provenance System, Material 3 Theme (`Light`/`Dark`/`System`), Adaptive Icons, Reusable Components & 5-Tab Navigation Shell (`Home`, `Explore`, `CHVAi`, `Tasks`, `Tracker` + Secondary stubs) | Terkunci hingga Checkpoint 01 `PASS` & disetujui |
| **Phase 03** | Local Persistence (Room + DataStore), Editable Tasks & Tracker Flows, Security Engine (Biometric + Auto-Lock + Phishing URL Guard), & Optional Non-Custodial Wallet Connection (setelah approval) | Terkunci |
| **Phase 04** | Live HTTPS Backend Integration, Provenance Freshness (`STALE`/`VERIFIED`), Explainable Dual-Scoring Audit Sheet & Notifications Consent/Channels | Terkunci |
| **Phase 05** | `CHVAi` Server-Side AI Research Integration (Facts/Estimates/Suggestions), Community & Partnership (Pending Review), Rewards Ledger | Terkunci |
| **Phase 06** | Full Accessibility & Security Audit, Tablet/Responsive Polish, Release Signing Config, GitHub Releases APK Pipeline & Final QA | Terkunci |

### Sequential Implementation Prompts (Siap Eksekusi Setelah Approval Phase 01)
1. **Prompt 2.1:** Inisialisasi struktur proyek Gradle Kotlin DSL (`com.chverse.drops`), `AndroidManifest.xml`, dan integrasi resource `android/res/` adaptive launcher icon.
2. **Prompt 2.2:** Implementasi `:domain` pure Kotlin models (`DataProvenance`, `DimensionScore`, `AirdropProject`, `TaskItem`, `TrackerEntry`, `ChvAiBrief`) + unit tests.
3. **Prompt 2.3:** Implementasi Design System Material 3 (`Light`/`Dark`/`System`), tokens Pale Aqua/Mint/Sky Blue, dan komponen reusable (`ChvFloatingBottomBar`, `ChvProvenanceBadge`, `ChvDualScoreCard`, `ChvStateView`).
4. **Prompt 2.4:** Implementasi Single-Activity Navigation Graph (5 tab utama + destinasi sekunder) dan skeleton UI seluruh layar dengan explicit `Loading`/`Empty`/`Error`/`Demo` states serta unit & Compose UI tests.

---

## 9. Testing, Security & Accessibility Plan

- **Unit Tests:** Pure domain tests untuk `DataProvenance`, `Insufficient data` scoring guard, `UrlValidator` phishing checks, dan ViewModel state transitions (`StateFlow` + `Turbine`).
- **UI & Accessibility Tests (Compose Test Rule):**
  - Contrast ratio >= 4.5:1 (Light & Dark themes), touch target >= `48.dp`, `semantics { contentDescription = ... }`, text scaling hingga `1.5x` tanpa teks terpotong, dan responsivitas phone + tablet layout.
- **Security Verification:** Static check memastikan 0 secret di kode/Git, 0 private-key/seed-phrase API, dan `usesCleartextTraffic="false"`.
- **Reporting Rule (`MASTER_BUILDER.md` §11):** Setiap test yang tidak dijalankan oleh tooling di lingkungan saat ini wajib ditulis eksplisit sebagai **`NOT RUN`**.
