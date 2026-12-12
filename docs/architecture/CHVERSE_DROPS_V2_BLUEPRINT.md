# CHVerse Drops V2 — Master Architecture, Workflow & UI/UX Blueprint

Dokumen ini merangkum seluruh perombakan konsep, sistem kerja aplikasi, arsitektur **CHVAi (8 Agent)**, tata letak UI/UX, skema data, serta perbaikan **CI/CD GitHub Actions** untuk aplikasi **CHVerse Drops** (`com.chversedrops.fsw`). Simpan dokumen ini di `docs/architecture/CHVERSE_DROPS_V2_BLUEPRINT.md` sebagai acuan pengembangan dan catatan sejarah arsitektur.

---

## Ringkasan Evolusi Sistem (V1 → V2)

| Aspek | Kondisi Saat Ini (V1 / v0.0.4-beta) | Target Arsitektur Baru (V2) |
| :--- | :--- | :--- |
| **Akses Awal** | Onboarding statis, tanpa login wallet | **Wajib Wallet Auth Gate** (Connect Wallet atau Create Wallet In-App) |
| **Sumber Data Airdrop** | Hardcoded lokal (`DEMO_PROJECTS` di `chverseData.ts`) | **Database dinamis** diisi otomatis oleh **CHVAi 8-Agent Background Worker** |
| **Kualitas & Transparansi** | Skor statis tanpa pemeriksaan sosial lanjutan | **Evaluasi 2-Tahap**: Data Utama (Funding, Backers, Chain, Sosmed) → jika lemah, eskalasi otomatis ke **Social & Community Check** |
| **Pengecekan Manual** | Tanya jawab AI bebas di `ChvAiView.tsx` | **Manual Airdrop Auditor**: input link/nama/kontrak → vonis **Layak/Tidak**, **Aman/Berbahaya**, plus data kosong |
| **Kontrol Developer** | Tidak ada panel referral atau manajemen sumber | **Dev Console**: override link referral personal per airdrop & kelola daftar sumber informasi (`custom_sources`) |
| **Pengerjaan & Reminder** | `TasksView` dan `TrackerView` terpisah di `localStorage` | **My Work** terpadu per wallet + **Proactive Reminder Engine** (snapshot, daily check-in, claim) |
| **Backend & CI/CD** | URL preview sementara (`ais-pre-...run.app`), release notes statis, versi tersebar di 3 file | Backend persisten + DB, `android-release.yml` dinamis, single source of truth versi dari `package.json` |

---

## 1. Wallet Auth Gate (Connect & Create Wallet In-App)

Ketika aplikasi pertama kali dibuka, pengguna **wajib masuk** menggunakan salah satu dari dua metode berikut sebelum mengakses feed airdrop:

### A. Connect Existing Wallet
- Mendukung koneksi dompet Web3 standar: WalletConnect v2, EIP-6963 (browser), atau deep-link ke MetaMask, OKX Wallet, Phantom, dan Trust Wallet saat berjalan di Android Capacitor (`@capacitor/browser` / App Links).
- Proses login menggunakan pola **SIWE (Sign-In With Ethereum)** atau *nonce signature challenge*:
  1. Client meminta `nonce` dari `POST /api/auth/nonce`.
  2. Pengguna menandatangani pesan verifikasi kepemilikan alamat di wallet.
  3. Server memverifikasi signature via `POST /api/auth/verify` dan menerbitkan JWT session token.

### B. Create New Wallet Langsung di Aplikasi
- **Aturan Keamanan Non-Custodial (Wajib)**:
  - Pembuatan *mnemonic/seed phrase* dan *keypair* dilakukan **100% di sisi klien** (menggunakan library kriptografi standar seperti `ethers` atau `viem` + WebCrypto).
  - Seed phrase ditampilkan **satu kali** kepada pengguna untuk dicatat/backup dengan konfirmasi verifikasi kata.
  - Private key dienkripsi secara lokal menggunakan PIN atau Biometrik perangkat sebelum disimpan di storage terenkripsi perangkat.
  - **Private key dan seed phrase tidak pernah dikirim ke server** maupun dicatat di log. Server hanya menerima alamat publik dan tanda tangan sesi.

---

## 2. CHVAi (8 Agent) — Background Pipeline & Evaluasi 2-Tahap

CHVAi bekerja dalam dua mode: **Autonomous Background Worker** (berjalan terjadwal di server untuk memperbarui feed utama) dan **On-Demand Manual Audit** (saat pengguna memasukkan link/proyek secara manual).

### Pembagian Tugas 8 Agent

| Agen | Peran Utama di V2 |
| :--- | :--- |
| **CHV-Scout** | Menyisir sumber tepercaya (DefiLlama, CryptoRank, RootData, Galxe, Layer3, blog resmi) + **Custom Sources** dari Developer untuk menemukan kampanye airdrop terbaru. |
| **CHV-Verify** | Memvalidasi kelengkapan data utama secara transparan: Website resmi, Jaringan/Chain, Backers/Investor, Total Funding, serta tautan resmi X, Discord, Telegram, dan GitHub. |
| **CHV-Pulse** | Menghitung **Opportunity Score (0–100)**. Jika data utama kurang kuat/minim, memicu **Tahap 2 (Social & Community Escalation)** untuk menilai engagement sosmed dan sentimen komunitas kripto. |
| **CHV-Shield** | Mengaudit risiko keamanan, pola *sybil trap*, keaslian domain, aktivitas smart contract mencurigakan, dan mendeteksi hype buatan/bot di komunitas. |
| **CHV-Flow** | Menyusun checklist task manual yang spesifik sesuai jenis airdrop (`Testnet`, `DeFi`, `Social Quest`, `Node/DePIN`, `Telegram Mini-App`). |
| **CHV-Track** | Memantau perubahan status kampanye (task baru, tanggal snapshot, TGE/claim window) dan memicu pengingat ke pengguna yang sudah mengerjakan proyek tersebut. |
| **CHV-Guard** | Penjaga lapisan tautan (HTTPS-only, deteksi homograph/phishing domain) sebelum pengguna membuka URL eksternal atau link registrasi. |
| **CHV-Core** | Lead Orchestrator yang menggabungkan seluruh temuan 7 agen menjadi keputusan final (`PASSED`, `WATCH`, `REJECTED`) beserta ringkasan terstruktur. |

### Aturan Evaluasi 2-Tahap (Primary Data → Social Escalation)

1. **Tahap 1 — Pemeriksaan Data Utama**:
   - Agen mengecek kejelasan **Website, Chain, Backers, Funding, dan Sosmed resmi**.
   - Jika pendanaan besar, backers terverifikasi, dan dokumentasi lengkap → lanjut skoring normal ke **CHV-Core**.
2. **Tahap 2 — Eskalasi Sosial & Komunitas (Otomatis jika Data Utama Kurang Menarik/Minim)**:
   - Jika *funding* tidak diungkapkan (*undisclosed*), *backers* tidak jelas, atau skor tahap 1 di bawah ambang batas (mis. `< 65`):
   - **CHV-Scout + CHV-Pulse + CHV-Shield** otomatis memeriksa **engagement media sosial dan komunitas kripto** (pertumbuhan pengikut organik X/Discord/Telegram, rasio interaksi asli vs spam/bot, aktivitas developer di GitHub, serta diskusi komunitas).
   - **CHV-Core** kemudian mengeluarkan kesimpulan akhir: apakah proyek ini *hidden gem* berbasis komunitas yang layak masuk feed (`PASSED`), perlu dipantau (`WATCH`), atau berisiko/tidak layak (`REJECTED`).

---

## 3. Manual Airdrop Audit (Input User)

Pengguna dapat menempelkan **URL website airdrop, link X/Discord, nama proyek, atau alamat smart contract** pada fitur Manual Audit:
- Kedelapan agen menjalankan analisis real-time terhadap input tersebut.
- Output wajib menampilkan:
  1. **Vonis Utama**: `LAYAK DIKERJAKAN` / `PANTAU DULU` / `TIDAK LAYAK / BERBAHAYA`.
  2. **Skor Transparan**: Opportunity Score vs Risk Score (`0–100`).
  3. **Kelengkapan Profil**: Website, Chain, Backers, Funding, Sosmed, serta hasil **Social Escalation** jika data utama minim.
  4. **Red Flags & Missing Data**: Peringatan eksplisit jika terindikasi *wallet drainer*, domain palsu, atau informasi krusial yang tidak ditemukan.
  5. **Tombol Aksi**: Jika aman dan layak, pengguna bisa langsung memasukkannya ke daftar pengerjaan pribadi (`My Work`).

---

## 4. Kontrol Developer (Referral Override & Custom Sources)

Agar aplikasi dapat dimonetisasi dan diperbarui tanpa merilis ulang APK setiap saat, disediakan **Dev Console** (dilindungi autentikasi admin / `ADMIN_KEY` di server):

1. **Dev Referral Link Override**:
   - Setiap proyek di database memiliki `official_url` (dari CHV-Verify) dan kolom opsional `dev_referral_url`.
   - Saat user menekan tombol daftar/mulai airdrop di aplikasi, sistem menggunakan `dev_referral_url` jika tersedia (dan tetap melewati inspeksi HTTPS CHV-Guard).
2. **Manajemen Sumber Informasi (`custom_sources`)**:
   - Developer dapat menambah, mengaktifkan/menonaktifkan, atau menghapus sumber data untuk **CHV-Scout** (misalnya URL JSON/API, RSS feed, kanal pengumuman, atau situs aggregator tertentu).
   - Background worker otomatis menggabungkan sumber bawaan dengan `custom_sources` yang aktif pada siklus penyisiran berikutnya.

---

## 5. Tracker Pengerjaan & Proactive Reminder Engine

- **Pencatatan Terstruktur**: Setiap kali user mengerjakan task pada suatu airdrop, progres disimpan ke server (terikat ke `wallet_address` user) sehingga aman meskipun user ganti perangkat atau menghapus cache.
- **Data yang Dicatat**: Status (`Researching` → `Farming` → `Snapshot` → `Claimable` → `Closed`), daftar task selesai/belum, tanggal interaksi terakhir, dan catatan bukti/TX hash opsional.
- **Proactive Reminders**:
  - **CHV-Track** mencocokkan daftar airdrop yang sedang dikerjakan user dengan pembaruan terbaru dari pipeline latar belakang.
  - Jika ada **task harian yang reset**, **penambahan quest baru**, **mendekati batas snapshot**, atau **claim dibuka**, sistem menghasilkan reminder otomatis di tab **My Work** dan memicu notifikasi perangkat.

---

## 6. Perombakan Tata Letak & Visual UI/UX

Struktur navigasi dirapikan menjadi **1 Auth Gate + 4 Tab Utama + 1 Dev Console** dengan gaya **Material 3 Expressive** yang tetap mempertahankan tema dinamis Material You:

1. **Screen Awal: `WalletAuthScreen`**
   - Muncul jika belum ada sesi wallet aktif.
   - Menampilkan logo/maskot CHVerse, penjelasan singkat *non-custodial*, dua tombol utama (**Connect Wallet** dan **Create New Wallet**), serta alur backup seed phrase + set PIN untuk wallet baru.
2. **Tab 1: `Drops` (Feed Airdrop Terkurasi)**
   - Header ringkas: sapaan alamat wallet aktif (mis. `0x71C...9A2`), status update terakhir CHVAi Worker, dan filter jenis airdrop (`All`, `Testnet`, `DeFi`, `Social`, `DePIN`, `Mini-App`).
   - Kartu Airdrop menampilkan informasi transparan: Nama & Chain, Badge **Funding & Backers**, **Opportunity / Risk Pill**, indikator apakah lolos langsung atau lewat **Social Escalation**, serta tombol **Kerjakan Airdrop** (yang mengarah ke checklist task + link referral dev).
3. **Tab 2: `CHVAi Audit` (Pengecekan Manual & Radar Agen)**
   - Kotak input menonjol di atas untuk menempelkan URL/nama/kontrak airdrop yang ingin dicek manual.
   - Hasil audit tampil dalam kartu 4-bagian yang bersih: **Vonis Kelayakan & Keamanan**, **Profil Lengkap (Funding, Backers, Chain, Sosmed)**, **Trace 8 Agent** (bisa di-expand), dan **Missing Data**.
4. **Tab 3: `My Work` (Riwayat Pengerjaan & Reminder)**
   - Bagian atas: **Upcoming Reminders** (daftar pengingat *check-in*, *snapshot*, dan *claim* untuk airdrop yang sudah dikerjakan).
   - Bagian bawah: **Active & Completed Airdrops** lengkap dengan progress bar task, catatan pribadi, dan filter status.
5. **Tab 4: `Wallet & Settings`**
   - Info wallet aktif, opsi ganti/putuskan wallet, lihat backup seed phrase (dengan verifikasi PIN, khusus wallet in-app), pengaturan notifikasi reminder, pemilih tema Material You, dan cek update APK OTA.
   - Akses **Dev Console** (muncul setelah verifikasi admin/PIN khusus developer) untuk mengatur **Dev Referral Links** dan **Custom Sources**.

---

## 7. Skema Database & Endpoint API

Disarankan menggunakan **PostgreSQL (Supabase / Neon)** atau **SQLite (Turso/VPS)** untuk menggantikan ketergantungan pada `localStorage` dan data statis.

### Skema Tabel Inti

| Nama Tabel | Kolom Utama | Fungsi |
| :--- | :--- | :--- |
| `users_wallets` | `id`, `wallet_address` (unique), `wallet_type` (`external` / `in_app`), `created_at`, `last_login_at` | Menyimpan identitas wallet yang terautentikasi |
| `airdrops` | `id`, `slug`, `name`, `category`, `chain`, `website_url`, `dev_referral_url`, `socials_json`, `backers_json`, `funding_text`, `opportunity_score`, `risk_score`, `social_escalation_json`, `screening_status` (`PASSED` / `WATCH` / `REJECTED`), `tasks_template_json`, `snapshot_at`, `updated_at` | Menyimpan seluruh airdrop hasil kurasi 8 Agent + referral override |
| `custom_sources` | `id`, `label`, `source_type` (`rss` / `api` / `web` / `social`), `url`, `is_active`, `last_fetched_at` | Daftar sumber tambahan dari developer untuk CHV-Scout |
| `user_airdrop_progress` | `id`, `wallet_address`, `airdrop_id`, `status`, `completed_task_ids_json`, `notes`, `updated_at` | Menyimpan riwayat pengerjaan task user per wallet |
| `reminders` | `id`, `wallet_address`, `airdrop_id`, `reminder_type` (`daily` / `snapshot` / `claim` / `update`), `message`, `due_at`, `is_read` | Menyimpan pengingat proaktif dari CHV-Track |
| `audit_logs` | `id`, `wallet_address`, `input_query`, `verdict`, `payload_json`, `created_at` | Riwayat hasil pengecekan manual user |

### Daftar Endpoint API (`server.ts`)

- **Auth**: `POST /api/auth/nonce`, `POST /api/auth/verify`
- **Drops Feed**: `GET /api/drops` (filter by category/status, otomatis memakai `dev_referral_url` bila ada), `GET /api/drops/:id`
- **CHVAi**: `POST /api/chvai/audit` (pengecekan manual 8 Agent + evaluasi 2-tahap), `POST /api/chvai/worker/run` (dipicu cron untuk background discovery)
- **User Progress & Reminders**: `GET /api/work`, `POST /api/work/toggle-task`, `GET /api/reminders`, `POST /api/reminders/:id/read`
- **Dev Console (Protected)**: `GET/POST/PATCH/DELETE /api/admin/sources`, `PATCH /api/admin/drops/:id/referral`
- **OTA Release**: `GET /api/releases/latest`

---

## 8. Perbaikan Workflow CI/CD GitHub Actions

Perubahan yang diperlukan agar pipeline build dan rilis konsisten:

1. **Single Source of Truth Versi**: Gunakan `version` di `package.json` sebagai acuan utama, lalu buat skrip sinkronisasi otomatis sebelum build agar `android/app/build.gradle.kts` (`versionName` & `versionCode`) dan `server.ts` (`CURRENT_APP_VERSION`) selalu sama.
2. **Environment Variable Backend**: Hapus URL preview `ais-pre-...run.app` yang di-hardcode di workflow dan `build.gradle.kts`. Gunakan GitHub Variable `vars.API_BASE_URL` yang mengarah ke server backend persisten.
3. **Dynamic Release Notes**: Ambil catatan perubahan otomatis dari `CHANGELOG.md` sesuai tag versi, bukan teks statis.
4. **Penamaan Workflow**: Ganti `android-debug.yml` menjadi `android-release.yml` agar mencerminkan fungsinya membuild APK Debug dan Signed Release.

### Template `.github/workflows/quality.yml`

```yaml
name: Quality Checks

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  web-console:
    name: Web App & TypeScript Checks
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
      - run: npm ci || npm install
      - run: npm run lint
      - run: npm run build
```

### Template `.github/workflows/android-release.yml`

```yaml
name: Android 17 Debug & Release APK Build

on:
  push:
    branches: [main]
    paths:
      - 'android/**'
      - 'src/**'
      - 'public/**'
      - 'index.html'
      - 'package.json'
      - 'vite.config.ts'
      - 'capacitor.config.ts'
      - 'CHANGELOG.md'
      - '.github/workflows/android-release.yml'
  workflow_dispatch:

permissions:
  contents: write

jobs:
  android-build:
    name: Build & Publish Android 17 Debug + Release APK
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci || npm install

      - name: Read Version from package.json & Validate Channel
        run: |
          VERSION_NAME=$(node -p "require('./package.json').version")
          echo "APP_VERSION=$VERSION_NAME" >> "$GITHUB_ENV"
          if [[ "$VERSION_NAME" =~ ^0\.0\.[1-9][0-9]*-beta$|^0\.1\.0-beta$ ]]; then
            echo "RELEASE_CHANNEL=Beta ($VERSION_NAME)" >> "$GITHUB_ENV"
          elif [[ "$VERSION_NAME" =~ ^0\.[1-9][0-9]*\.[0-9]+-alpha$|^1\.0\.0-alpha$ ]]; then
            echo "RELEASE_CHANNEL=Alpha ($VERSION_NAME)" >> "$GITHUB_ENV"
          elif [[ "$VERSION_NAME" =~ ^[1-9][0-9]*\.[0-9]+\.[0-9]+$ ]]; then
            echo "RELEASE_CHANNEL=Production ($VERSION_NAME)" >> "$GITHUB_ENV"
          else
            echo "Invalid version '$VERSION_NAME' in package.json"
            exit 1
          fi

      - name: Build Web Bundle & Sync Capacitor Android
        env:
          VITE_API_BASE_URL: ${{ vars.API_BASE_URL }}
        run: npm run build && npx cap sync android

      - uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '21'

      - name: Install Android 17 SDK & Build Tools
        run: |
          SDK_ROOT="${ANDROID_HOME:-/usr/local/lib/android/sdk}"
          echo "ANDROID_HOME=$SDK_ROOT" >> "$GITHUB_ENV"
          echo "ANDROID_SDK_ROOT=$SDK_ROOT" >> "$GITHUB_ENV"
          SDKMANAGER=$(find "$SDK_ROOT/cmdline-tools" -name sdkmanager -type f | sort -V | tail -n 1)
          yes | "$SDKMANAGER" --sdk_root="$SDK_ROOT" --licenses >/dev/null 2>&1 || true
          BUILD_TOOLS=$("$SDKMANAGER" --sdk_root="$SDK_ROOT" --list | grep -oE 'build-tools;37\.[0-9]+\.[0-9]+' | sort -V | tail -n 1 || echo "build-tools;36.0.0")
          yes | "$SDKMANAGER" --sdk_root="$SDK_ROOT" "platform-tools" "platforms;android-37.2" "$BUILD_TOOLS"

      - name: Restore Persistent CI Signing Keystore Cache
        uses: actions/cache@v4
        with:
          path: ~/.chverse-ci-keystore
          key: chverse-ci-release-keystore-v1

      - name: Configure Release Signing Keystore
        env:
          RELEASE_KEYSTORE_BASE64: ${{ secrets.RELEASE_KEYSTORE_BASE64 }}
          RELEASE_KEYSTORE_PASSWORD: ${{ secrets.RELEASE_KEYSTORE_PASSWORD }}
          RELEASE_KEY_ALIAS_SECRET: ${{ secrets.RELEASE_KEY_ALIAS }}
          RELEASE_KEY_PASSWORD_SECRET: ${{ secrets.RELEASE_KEY_PASSWORD }}
        run: |
          if [ -n "$RELEASE_KEYSTORE_BASE64" ]; then
            KEYSTORE_PATH="$RUNNER_TEMP/chverse-release.jks"
            echo "$RELEASE_KEYSTORE_BASE64" | base64 --decode > "$KEYSTORE_PATH"
            echo "RELEASE_STORE_FILE=$KEYSTORE_PATH" >> "$GITHUB_ENV"
            echo "RELEASE_STORE_PASSWORD=$RELEASE_KEYSTORE_PASSWORD" >> "$GITHUB_ENV"
            echo "RELEASE_KEY_ALIAS=$RELEASE_KEY_ALIAS_SECRET" >> "$GITHUB_ENV"
            echo "RELEASE_KEY_PASSWORD=$RELEASE_KEY_PASSWORD_SECRET" >> "$GITHUB_ENV"
            echo "RELEASE_SIGNING_MODE=owner-keystore" >> "$GITHUB_ENV"
          else
            KEYSTORE_DIR="$HOME/.chverse-ci-keystore"
            KEYSTORE_PATH="$KEYSTORE_DIR/chverse-release.jks"
            mkdir -p "$KEYSTORE_DIR"
            CI_PASS="chverse-ci-release-signing"
            if [ ! -f "$KEYSTORE_PATH" ]; then
              keytool -genkeypair -v -keystore "$KEYSTORE_PATH" -storepass "$CI_PASS" -keypass "$CI_PASS" \
                -alias chverse_ci_release -keyalg RSA -keysize 2048 -validity 3650 \
                -dname "CN=CHVerse Drops CI, OU=Mobile, O=CHVerse, C=ID"
            fi
            echo "RELEASE_STORE_FILE=$KEYSTORE_PATH" >> "$GITHUB_ENV"
            echo "RELEASE_STORE_PASSWORD=$CI_PASS" >> "$GITHUB_ENV"
            echo "RELEASE_KEY_ALIAS=chverse_ci_release" >> "$GITHUB_ENV"
            echo "RELEASE_KEY_PASSWORD=$CI_PASS" >> "$GITHUB_ENV"
            echo "RELEASE_SIGNING_MODE=persistent-ci-keystore" >> "$GITHUB_ENV"
          fi

      - uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '9.9.4'

      - name: Run Tests, Lint & Build APKs
        working-directory: android
        run: gradle testDebugUnitTest lintDebug assembleDebug assembleRelease --no-daemon --stacktrace

      - name: Stage APKs
        run: |
          cp android/app/build/outputs/apk/debug/app-debug.apk "chverse-drops-debug.apk"
          cp android/app/build/outputs/apk/release/app-release.apk "chverse-drops-v${APP_VERSION}-release.apk"
          cp android/app/build/outputs/apk/release/app-release.apk "chverse-drops-release.apk"

      - name: Extract Dynamic Release Notes & Publish Release
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        run: |
          TAG="v${APP_VERSION}"
          PRE_FLAG=""
          if [[ "$APP_VERSION" == *"-beta"* || "$APP_VERSION" == *"-alpha"* ]]; then
            PRE_FLAG="--prerelease"
          fi
          CHANGELOG_SECTION=$(awk "/^## \[?v?${APP_VERSION}/,/^## \[?v?[0-9]/" CHANGELOG.md | sed '1d;$d' | head -n 30)
          if [ -z "$CHANGELOG_SECTION" ]; then
            CHANGELOG_SECTION="- Build otomatis versi v${APP_VERSION} (${RELEASE_CHANNEL}) dari commit ${GITHUB_SHA::7}."
          fi
          NOTES=$(printf "## CHVerse Drops v%s (%s)\n\n%s\n\nBuild: \`%s\` · Signing: \`%s\`" \
            "$APP_VERSION" "$RELEASE_CHANNEL" "$CHANGELOG_SECTION" "${GITHUB_SHA::7}" "$RELEASE_SIGNING_MODE")
          if gh release view "$TAG" >/dev/null 2>&1; then
            gh release upload "$TAG" "chverse-drops-v${APP_VERSION}-release.apk" chverse-drops-release.apk chverse-drops-debug.apk --clobber
            gh release edit "$TAG" --title "CHVerse Drops v${APP_VERSION}" --notes "$NOTES" --target "$GITHUB_SHA"
          else
            gh release create "$TAG" "chverse-drops-v${APP_VERSION}-release.apk" chverse-drops-release.apk chverse-drops-debug.apk \
              --title "CHVerse Drops v${APP_VERSION}" --notes "$NOTES" $PRE_FLAG --target "$GITHUB_SHA"
          fi
```
