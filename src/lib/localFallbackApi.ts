import { getAddress, verifyMessage } from 'ethers';
import {
  AirdropCategory,
  AirdropDrop,
  AuditVerdict,
  CustomSourceRecord,
  CustomSourceType,
  ManualAuditResult,
  ProactiveReminder,
  SCORE_DISCLAIMER,
  ScreeningStatus,
  SocialEscalationData,
  WalletSession,
  WorkerRunState,
  WorkEntry,
  WorkStatus,
} from '../data/chverseData';

const LOCAL_DB_STORAGE_KEY = 'chverse_local_db_v1';
const LOCAL_DEV_AUTH_STORAGE_KEY = 'chverse_local_dev_auth_v1';
const DEVELOPER_WORKSPACE_ADDRESS = getAddress('0x43485665727365446576436f6e736f6c65303030');

interface LocalDbState {
  airdrops: AirdropDrop[];
  customSources: CustomSourceRecord[];
  works: WorkEntry[];
  reminders: ProactiveReminder[];
  workerState: WorkerRunState;
}

interface LocalDevAuthRecord {
  pinHashHex: string;
  saltBase64: string;
  updatedAtUtc: string;
}

const LOCAL_SEED_AIRDROPS: AirdropDrop[] = [
  {
    id: 'monad-testnet',
    slug: 'monad-testnet',
    name: 'Monad Testnet',
    shortTagline: 'Parallel EVM Layer-1 dengan throughput 10.000 TPS & dukungan developer penuh.',
    category: 'Testnet',
    chain: 'Monad Testnet',
    websiteUrl: 'https://testnet.monad.xyz',
    devReferralUrl: null,
    docsUrl: 'https://docs.monad.xyz',
    backers: ['Paradigm', 'Electric Capital', 'Dragonfly'],
    totalFunding: '$225M',
    socials: {
      twitter: 'https://x.com/monad_xyz',
      discord: 'https://discord.gg/monad',
      github: 'https://github.com/monad-labs',
    },
    opportunityScore: 91,
    riskScore: 16,
    screeningStatus: 'PASSED',
    socialEscalation: {
      triggered: false,
      stage1Score: 94,
      organicRatio: 91,
      communityActivity: 'Tinggi · Developer testnet aktif & forum governance terverifikasi',
      developerActivity: 'Aktif · Rilis node SDK & RPC publik konsisten setiap minggu',
      verdictNote: 'Lolos langsung Tahap 1: pendanaan besar ($225M) & backers Tier-1 terkonfirmasi.',
    },
    tasksTemplate: [
      { id: 'monad-1', title: 'Klaim faucet MON testnet & verifikasi domain resmi', xp: 20, frequency: 'daily', requiresOnChainTx: false },
      { id: 'monad-2', title: 'Uji swap & bridge token testnet di dApp ekosistem Monad', xp: 35, frequency: 'weekly', requiresOnChainTx: true },
      { id: 'monad-3', title: 'Pantau pengumuman snapshot validator & developer quest', xp: 25, frequency: 'once', requiresOnChainTx: false },
    ],
    snapshotWindow: 'Est. Q1 2027 (Active Testnet)',
    provenance: 'VERIFIED',
    sourceLabel: 'CHV-Scout · Official Portal & CryptoRank',
    checkedAtUtc: '2026-12-12T04:00:00Z',
    updatedAtUtc: '2026-12-12T04:00:00Z',
    effectiveActionUrl: 'https://testnet.monad.xyz',
    hasDevReferral: false,
  },
  {
    id: 'hyperliquid-s2',
    slug: 'hyperliquid-s2',
    name: 'Hyperliquid Season 2',
    shortTagline: 'Protokol orderbook perpetual L1 on-chain & ekosistem HyperEVM Season 2.',
    category: 'DeFi',
    chain: 'HyperEVM / L1',
    websiteUrl: 'https://app.hyperliquid.xyz',
    devReferralUrl: null,
    docsUrl: 'https://hyperliquid.gitbook.io',
    backers: ['Hyperliquid Foundation (Self-Funded)'],
    totalFunding: 'Protocol Revenue · Self-Funded',
    socials: {
      twitter: 'https://x.com/HyperliquidX',
      discord: 'https://discord.gg/hyperliquid',
      github: 'https://github.com/hyperliquid-dex',
    },
    opportunityScore: 87,
    riskScore: 22,
    screeningStatus: 'PASSED',
    socialEscalation: {
      triggered: false,
      stage1Score: 88,
      organicRatio: 88,
      communityActivity: 'Sangat aktif · Volume organik perp & spot L1 terverifikasi on-chain',
      developerActivity: 'Aktif · Deployment ekosistem HyperEVM berjalan terbuka',
      verdictNote: 'Lolos Tahap 1 dengan rekam jejak distribusi Season 1 yang transparan.',
    },
    tasksTemplate: [
      { id: 'hl-1', title: 'Eksplorasi kontrak spot & vault resmi HyperEVM', xp: 30, frequency: 'weekly', requiresOnChainTx: true },
      { id: 'hl-2', title: 'Cek jadwal epoch & poin Season 2 mingguan', xp: 20, frequency: 'weekly', requiresOnChainTx: false },
      { id: 'hl-3', title: 'Verifikasi sertifikat domain app.hyperliquid.xyz sebelum interaksi', xp: 15, frequency: 'once', requiresOnChainTx: false },
    ],
    snapshotWindow: 'Weekly Epoch (Ongoing)',
    provenance: 'VERIFIED',
    sourceLabel: 'CHV-Scout · DefiLlama & Official Docs',
    checkedAtUtc: '2026-12-12T03:40:00Z',
    updatedAtUtc: '2026-12-12T03:40:00Z',
    effectiveActionUrl: 'https://app.hyperliquid.xyz',
    hasDevReferral: false,
  },
  {
    id: 'kaito-yap',
    slug: 'kaito-yap',
    name: 'Kaito Mindshare Yap',
    shortTagline: 'Platform SocialFi riset AI & program poin Yap untuk kreator riset Web3.',
    category: 'Social',
    chain: 'Base / Ethereum',
    websiteUrl: 'https://yaps.kaito.ai',
    devReferralUrl: null,
    docsUrl: 'https://docs.kaito.ai',
    backers: ['Dragonfly', 'Sequoia China', 'Jane Street'],
    totalFunding: '$10.8M',
    socials: {
      twitter: 'https://x.com/KaitoAI',
      discord: 'https://discord.gg/kaitoai',
    },
    opportunityScore: 81,
    riskScore: 19,
    screeningStatus: 'PASSED',
    socialEscalation: {
      triggered: false,
      stage1Score: 83,
      organicRatio: 85,
      communityActivity: 'Organik tinggi · Diskusi riset kripto berbobot tinggi di X',
      developerActivity: 'Stabil · API indexing & dashboard mindshare rutin diperbarui',
      verdictNote: 'Lolos Tahap 1: backers jelas ($10.8M) & tanpa risiko approval on-chain.',
    },
    tasksTemplate: [
      { id: 'kaito-1', title: 'Verifikasi akun X & ikuti pedoman kualitas anti-spam Yap', xp: 20, frequency: 'once', requiresOnChainTx: false },
      { id: 'kaito-2', title: 'Publikasi utas riset Web3 harian dengan data terverifikasi', xp: 25, frequency: 'daily', requiresOnChainTx: false },
    ],
    snapshotWindow: 'Rolling Mindshare Epochs',
    provenance: 'VERIFIED',
    sourceLabel: 'CHV-Scout · RootData & Social Radar',
    checkedAtUtc: '2026-12-12T03:15:00Z',
    updatedAtUtc: '2026-12-12T03:15:00Z',
    effectiveActionUrl: 'https://yaps.kaito.ai',
    hasDevReferral: false,
  },
  {
    id: 'grass-s2-depin',
    slug: 'grass-s2-depin',
    name: 'Grass Season 2 Node',
    shortTagline: 'Jaringan DePIN bandwidth terdesentralisasi untuk pengumpulan data pelatihan AI.',
    category: 'Node/DePIN',
    chain: 'Solana L2',
    websiteUrl: 'https://app.getgrass.io',
    devReferralUrl: null,
    docsUrl: 'https://grass-foundation.gitbook.io',
    backers: ['Polychain Capital', 'Tribe Capital'],
    totalFunding: '$4.5M',
    socials: {
      twitter: 'https://x.com/getgrass_io',
      discord: 'https://discord.gg/getgrass',
      github: 'https://github.com/getgrass-io',
    },
    opportunityScore: 79,
    riskScore: 21,
    screeningStatus: 'PASSED',
    socialEscalation: {
      triggered: false,
      stage1Score: 78,
      organicRatio: 82,
      communityActivity: 'Aktif · Komunitas operator node desktop konsisten',
      developerActivity: 'Aktif · Rilis desktop node v5 dengan audit keamanan ringan',
      verdictNote: 'Lolos Tahap 1: kelanjutan distribusi tervalidasi ke Season 2.',
    },
    tasksTemplate: [
      { id: 'grass-1', title: 'Aktifkan node desktop & cek uptime harian', xp: 15, frequency: 'daily', requiresOnChainTx: false },
      { id: 'grass-2', title: 'Verifikasi wallet penerima reward Solana di dashboard resmi', xp: 20, frequency: 'once', requiresOnChainTx: false },
    ],
    snapshotWindow: 'Stage 2 Epoch Active',
    provenance: 'VERIFIED',
    sourceLabel: 'CHV-Scout · DePIN Scan & Docs',
    checkedAtUtc: '2026-12-12T02:55:00Z',
    updatedAtUtc: '2026-12-12T02:55:00Z',
    effectiveActionUrl: 'https://app.getgrass.io',
    hasDevReferral: false,
  },
  {
    id: 'eclipse-modular-lab',
    slug: 'eclipse-modular-lab',
    name: 'Eclipse Modular Lab',
    shortTagline: 'Ekosistem SVM Rollup dengan eksperimen bridge & aplikasi komunitas awal.',
    category: 'Testnet',
    chain: 'Eclipse (SVM on ETH)',
    websiteUrl: 'https://app.eclipse.xyz',
    devReferralUrl: null,
    docsUrl: 'https://docs.eclipse.xyz',
    backers: [],
    totalFunding: null,
    socials: {
      twitter: 'https://x.com/EclipseFND',
      discord: 'https://discord.gg/eclipse-fnd',
      github: 'https://github.com/Eclipse-Laboratories-Inc',
    },
    opportunityScore: 76,
    riskScore: 27,
    screeningStatus: 'PASSED',
    socialEscalation: {
      triggered: true,
      stage1Score: 58,
      organicRatio: 84,
      communityActivity: 'Organik 84% · Diskusi developer Rust/SVM & builder sangat aktif',
      developerActivity: 'Kuat · 30+ commit mingguan di repo infrastruktur publik',
      verdictNote: 'Tahap 1 skor 58 (funding kampanye belum diumumkan) → Eskalasi Tahap 2 lolos karena kualitas diskusi & GitHub sangat kuat.',
    },
    tasksTemplate: [
      { id: 'ec-1', title: 'Cek status bridge resmi ETH ↔ Eclipse & dokumentasi keamanan', xp: 20, frequency: 'once', requiresOnChainTx: false },
      { id: 'ec-2', title: 'Interaksi rutin mingguan di dApp ekosistem testnet resmi', xp: 30, frequency: 'weekly', requiresOnChainTx: true },
    ],
    snapshotWindow: 'Est. H-18 Snapshot Window',
    provenance: 'ESTIMATED',
    sourceLabel: 'CHV-Scout + Stage 2 Social Escalation',
    checkedAtUtc: '2026-12-12T02:30:00Z',
    updatedAtUtc: '2026-12-12T02:30:00Z',
    effectiveActionUrl: 'https://app.eclipse.xyz',
    hasDevReferral: false,
  },
  {
    id: 'ton-open-league-miniapp',
    slug: 'ton-open-league-miniapp',
    name: 'TON Open Quest Hub',
    shortTagline: 'Kampanye quest resmi ekosistem Telegram Mini-App berbasis jaringan TON.',
    category: 'Mini-App',
    chain: 'TON Network',
    websiteUrl: 'https://ton.org/en/open-league',
    devReferralUrl: null,
    docsUrl: 'https://docs.ton.org',
    backers: ['TON Foundation Ecosystem Grant'],
    totalFunding: null,
    socials: {
      twitter: 'https://x.com/ton_blockchain',
      telegram: 'https://t.me/tonblockchain',
      github: 'https://github.com/ton-blockchain',
    },
    opportunityScore: 74,
    riskScore: 24,
    screeningStatus: 'PASSED',
    socialEscalation: {
      triggered: true,
      stage1Score: 61,
      organicRatio: 89,
      communityActivity: 'Organik 89% · Kampanye terverifikasi kanal resmi @tonblockchain',
      developerActivity: 'Aktif · SDK Mini-App & smart contract FunC diperbarui terbuka',
      verdictNote: 'Tahap 1 skor 61 (tanpa raise VC terpisah) → Eskalasi Sosial Tahap 2 memverifikasi sinyal organik tinggi.',
    },
    tasksTemplate: [
      { id: 'ton-1', title: 'Selesaikan check-in quest harian Mini-App dari tautan resmi TON', xp: 15, frequency: 'daily', requiresOnChainTx: false },
      { id: 'ton-2', title: 'Verifikasi badges & eligibilitas dompet non-custodial TON', xp: 25, frequency: 'once', requiresOnChainTx: false },
    ],
    snapshotWindow: 'Season Open League Active',
    provenance: 'VERIFIED',
    sourceLabel: 'CHV-Scout + Stage 2 Social Escalation',
    checkedAtUtc: '2026-12-12T02:10:00Z',
    updatedAtUtc: '2026-12-12T02:10:00Z',
    effectiveActionUrl: 'https://ton.org/en/open-league',
    hasDevReferral: false,
  },
  {
    id: 'zenith-bridge-watch',
    slug: 'zenith-bridge-watch',
    name: 'Zenith Cross-Bridge',
    shortTagline: 'Protokol likuiditas lintas-chain baru dengan dokumentasi & backers masih terbatas.',
    category: 'DeFi',
    chain: 'Arbitrum / Base',
    websiteUrl: 'https://example.org/zenith-bridge-watch',
    devReferralUrl: null,
    docsUrl: 'https://example.org/zenith-docs',
    backers: [],
    totalFunding: null,
    socials: {
      twitter: 'https://x.com/example_zenith',
    },
    opportunityScore: 52,
    riskScore: 56,
    screeningStatus: 'WATCH',
    socialEscalation: {
      triggered: true,
      stage1Score: 34,
      organicRatio: 49,
      communityActivity: 'Sedang · Banyak komentar repetitif, minim diskusi teknis',
      developerActivity: 'Terbatas · Belum ada repository kontrak publik yang diaudit',
      verdictNote: 'Masuk status WATCH: menunggu kejelasan audit smart contract & pendanaan.',
    },
    tasksTemplate: [
      { id: 'zen-1', title: 'Pantau publikasi audit kontrak sebelum menghubungkan wallet', xp: 15, frequency: 'once', requiresOnChainTx: false },
    ],
    snapshotWindow: 'Belum Dikonfirmasi',
    provenance: 'UNVERIFIED',
    sourceLabel: 'CHV-Scout Watchlist',
    checkedAtUtc: '2026-12-12T01:40:00Z',
    updatedAtUtc: '2026-12-12T01:40:00Z',
    effectiveActionUrl: 'https://example.org/zenith-bridge-watch',
    hasDevReferral: false,
  },
  {
    id: 'claim-airdrop-mirror-trap',
    slug: 'claim-airdrop-mirror-trap',
    name: 'InstantClaim Bonus Mirror',
    shortTagline: 'Kampanye klaim cepat mencurigakan dengan pola drainer permit2 & domain tiruan.',
    category: 'Social',
    chain: 'Ethereum Mainnet',
    websiteUrl: 'https://example.org/blocked-mirror-trap',
    devReferralUrl: null,
    docsUrl: 'https://example.org/blocked-mirror-docs',
    backers: [],
    totalFunding: null,
    socials: {},
    opportunityScore: 11,
    riskScore: 94,
    screeningStatus: 'REJECTED',
    socialEscalation: {
      triggered: true,
      stage1Score: 12,
      organicRatio: 9,
      communityActivity: '91% bot/spam reply & laporan phishing komunitas',
      developerActivity: 'Tidak ada kode terbuka · Pola unlimited ERC-20 approval terdeteksi',
      verdictNote: 'DIBLOKIR oleh CHV-Shield & CHV-Guard: indikasi kuat wallet drainer.',
    },
    tasksTemplate: [],
    snapshotWindow: null,
    provenance: 'UNVERIFIED',
    sourceLabel: 'CHV-Shield Threat Intelligence',
    checkedAtUtc: '2026-12-12T01:00:00Z',
    updatedAtUtc: '2026-12-12T01:00:00Z',
    effectiveActionUrl: 'https://example.org/blocked-mirror-trap',
    hasDevReferral: false,
  },
];

const LOCAL_SEED_SOURCES: CustomSourceRecord[] = [
  {
    id: 'src-defillama',
    label: 'DefiLlama Airdrops Index',
    sourceType: 'api',
    url: 'https://defillama.com/airdrops',
    isActive: true,
    lastFetchedAtUtc: '2026-12-12T04:00:00Z',
    addedAtUtc: '2026-12-11T08:00:00Z',
  },
  {
    id: 'src-cryptorank',
    label: 'CryptoRank Drops Portal',
    sourceType: 'web',
    url: 'https://cryptorank.io/drophunting',
    isActive: true,
    lastFetchedAtUtc: '2026-12-12T04:00:00Z',
    addedAtUtc: '2026-12-11T08:05:00Z',
  },
  {
    id: 'src-chverse-tg',
    label: 'CHVerse Official Signal Feed',
    sourceType: 'social',
    url: 'https://t.me/CHVerse',
    isActive: true,
    lastFetchedAtUtc: '2026-12-12T04:00:00Z',
    addedAtUtc: '2026-12-11T08:10:00Z',
  },
];

function randomHex(byteLength = 12): string {
  const bytes = new Uint8Array(byteLength);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function hashLocalPin(pin: string, saltBytes: Uint8Array): Promise<string> {
  const enc = new TextEncoder();
  if (window.crypto?.subtle) {
    const key = await window.crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, [
      'deriveBits',
    ]);
    const saltBuffer = saltBytes.buffer.slice(
      saltBytes.byteOffset,
      saltBytes.byteOffset + saltBytes.byteLength,
    ) as ArrayBuffer;
    const bits = await window.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: saltBuffer,
        iterations: 100_000,
        hash: 'SHA-256',
      },
      key,
      256,
    );
    return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Safe fallback if subtle is missing on restricted test browser
  let h = 2166136261;
  const combined = `${bytesToBase64(saltBytes)}:${pin}`;
  for (let i = 0; i < combined.length; i += 1) {
    h ^= combined.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function loadLocalDb(): LocalDbState {
  try {
    const raw = localStorage.getItem(LOCAL_DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalDbState>;
      const airdrops =
        Array.isArray(parsed.airdrops) && parsed.airdrops.length > 0
          ? parsed.airdrops
          : LOCAL_SEED_AIRDROPS;
      const customSources =
        Array.isArray(parsed.customSources) && parsed.customSources.length > 0
          ? parsed.customSources
          : LOCAL_SEED_SOURCES;
      return {
        airdrops,
        customSources,
        works: Array.isArray(parsed.works) ? parsed.works : [],
        reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
        workerState: parsed.workerState ?? {
          lastRunAtUtc: new Date().toISOString(),
          lastRunMode: 'auto',
          processedCount: airdrops.length,
          passedCount: airdrops.filter((a) => a.screeningStatus === 'PASSED').length,
          escalatedPassedCount: airdrops.filter(
            (a) => a.screeningStatus === 'PASSED' && a.socialEscalation.triggered,
          ).length,
          watchCount: airdrops.filter((a) => a.screeningStatus === 'WATCH').length,
          rejectedCount: airdrops.filter((a) => a.screeningStatus === 'REJECTED').length,
        },
      };
    }
  } catch {
    // Fallback below
  }

  const initial: LocalDbState = {
    airdrops: LOCAL_SEED_AIRDROPS,
    customSources: LOCAL_SEED_SOURCES,
    works: [],
    reminders: [],
    workerState: {
      lastRunAtUtc: new Date().toISOString(),
      lastRunMode: 'auto',
      processedCount: LOCAL_SEED_AIRDROPS.length,
      passedCount: LOCAL_SEED_AIRDROPS.filter((a) => a.screeningStatus === 'PASSED').length,
      escalatedPassedCount: LOCAL_SEED_AIRDROPS.filter(
        (a) => a.screeningStatus === 'PASSED' && a.socialEscalation.triggered,
      ).length,
      watchCount: LOCAL_SEED_AIRDROPS.filter((a) => a.screeningStatus === 'WATCH').length,
      rejectedCount: LOCAL_SEED_AIRDROPS.filter((a) => a.screeningStatus === 'REJECTED').length,
    },
  };
  saveLocalDb(initial);
  return initial;
}

function saveLocalDb(db: LocalDbState): void {
  try {
    localStorage.setItem(LOCAL_DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota error
  }
}

/* -------------------------------------------------------------------------- */
/* Local SIWE Wallet Auth & Dev Login Fallback                                */
/* -------------------------------------------------------------------------- */
const localNonces = new Map<string, { message: string; expiresAt: number }>();

export function localRequestNonce(walletAddress: string): { walletAddress: string; nonce: string; message: string } {
  const checksumAddr = getAddress(walletAddress.trim());
  const nonce = randomHex(16);
  const issuedAt = new Date().toISOString();
  const message = [
    'CHVerse Drops V2 On-Device Verification',
    `Wallet: ${checksumAddr}`,
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt}`,
    'Statement: Sign this message locally to unlock your non-custodial CHVerse Drops session.',
  ].join('\n');

  localNonces.set(checksumAddr.toLowerCase(), {
    message,
    expiresAt: Date.now() + 5 * 60 * 1000,
  });

  return { walletAddress: checksumAddr, nonce, message };
}

export function localVerifyWalletSignature(
  walletAddress: string,
  signature: string,
  walletType: 'external' | 'in_app',
): WalletSession {
  const checksumAddr = getAddress(walletAddress.trim());
  const key = checksumAddr.toLowerCase();
  const challenge = localNonces.get(key);
  if (!challenge || Date.now() > challenge.expiresAt) {
    throw new Error('Nonce lokal kadaluarsa. Silakan coba lagi.');
  }
  const recovered = getAddress(verifyMessage(challenge.message, signature));
  if (recovered.toLowerCase() !== key) {
    throw new Error('Tanda tangan kriptografi tidak cocok dengan alamat wallet.');
  }
  localNonces.delete(key);

  return {
    walletAddress: checksumAddr,
    walletType,
    sessionToken: `local-wallet-${randomHex(16)}`,
    authenticatedAtUtc: new Date().toISOString(),
  };
}

export function localGetDevAuthStatus(): { needsSetup: boolean; usingEnvPin: boolean } {
  try {
    const raw = localStorage.getItem(LOCAL_DEV_AUTH_STORAGE_KEY);
    if (!raw) return { needsSetup: true, usingEnvPin: false };
    const parsed = JSON.parse(raw) as Partial<LocalDevAuthRecord>;
    return {
      needsSetup: !(parsed.pinHashHex && parsed.saltBase64),
      usingEnvPin: false,
    };
  } catch {
    return { needsSetup: true, usingEnvPin: false };
  }
}

export async function localDevLogin(
  pin: string,
  setupIfUnset: boolean,
): Promise<{ session: WalletSession; adminToken: string }> {
  const cleaned = pin.trim();
  if (!cleaned) {
    throw new Error('Masukkan PIN Developer terlebih dahulu.');
  }

  const status = localGetDevAuthStatus();
  if (status.needsSetup) {
    if (!setupIfUnset && !/^\d{6,12}$/.test(cleaned)) {
      throw new Error('PIN Developer lokal belum dibuat. Gunakan 6–12 digit angka untuk mengatur PIN perangkat.');
    }
    if (!/^\d{6,12}$/.test(cleaned)) {
      throw new Error('PIN Developer baru wajib 6–12 digit angka.');
    }
    const salt = new Uint8Array(16);
    window.crypto.getRandomValues(salt);
    const hashHex = await hashLocalPin(cleaned, salt);
    const record: LocalDevAuthRecord = {
      pinHashHex: hashHex,
      saltBase64: bytesToBase64(salt),
      updatedAtUtc: new Date().toISOString(),
    };
    localStorage.setItem(LOCAL_DEV_AUTH_STORAGE_KEY, JSON.stringify(record));
  } else {
    const raw = localStorage.getItem(LOCAL_DEV_AUTH_STORAGE_KEY);
    const record = raw ? (JSON.parse(raw) as LocalDevAuthRecord) : null;
    if (!record) {
      throw new Error('Konfigurasi PIN Developer lokal tidak ditemukan.');
    }
    const candidateHash = await hashLocalPin(cleaned, base64ToBytes(record.saltBase64));
    if (candidateHash !== record.pinHashHex) {
      throw new Error('PIN Developer perangkat tidak cocok.');
    }
  }

  return {
    session: {
      walletAddress: DEVELOPER_WORKSPACE_ADDRESS,
      walletType: 'developer',
      sessionToken: `local-wallet-dev-${randomHex(12)}`,
      authenticatedAtUtc: new Date().toISOString(),
    },
    adminToken: `local-admin-${randomHex(12)}`,
  };
}

export async function localAdminClaimOrLogin(
  pin: string,
  isClaim: boolean,
): Promise<{ adminToken: string }> {
  const { adminToken } = await localDevLogin(pin, isClaim);
  return { adminToken };
}

/* -------------------------------------------------------------------------- */
/* Local Curated Drops, Worker, Audit, My Work & Dev Console Fallback         */
/* -------------------------------------------------------------------------- */
export function localGetDropsFeed(): {
  drops: AirdropDrop[];
  workerState: WorkerRunState;
  activeSourcesCount: number;
} {
  const db = loadLocalDb();
  const passed = db.airdrops
    .filter((d) => d.screeningStatus === 'PASSED')
    .map((d) => ({
      ...d,
      effectiveActionUrl:
        d.devReferralUrl && d.devReferralUrl.startsWith('https://')
          ? d.devReferralUrl
          : d.websiteUrl,
      hasDevReferral: Boolean(d.devReferralUrl),
    }));
  return {
    drops: passed,
    workerState: db.workerState,
    activeSourcesCount: db.customSources.filter((s) => s.isActive).length,
  };
}

function inspectUrlLocal(rawInput: string): {
  isUrl: boolean;
  safe: boolean;
  protocolValid: boolean;
  hostname: string | null;
  redFlags: string[];
} {
  const trimmed = rawInput.trim();
  const looksLikeUrl =
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ||
    /^[a-zA-Z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(trimmed);

  if (!looksLikeUrl) {
    const redFlags: string[] = [];
    if (/seed phrase|private key|mnemonic|guaranteed profit|1000x/i.test(trimmed)) {
      redFlags.push('Indikasi klaim tidak realistis atau permintaan kunci rahasia wallet.');
    }
    return { isUrl: false, safe: redFlags.length === 0, protocolValid: true, hostname: null, redFlags };
  }

  const candidateUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidateUrl);
    const protocolValid = parsed.protocol === 'https:';
    const host = parsed.hostname.toLowerCase();
    const isLocalHost =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('192.168.') ||
      host.startsWith('10.') ||
      host.endsWith('.local') ||
      host.endsWith('.internal');

    const redFlags: string[] = [];
    if (!protocolValid) {
      redFlags.push('Protokol non-HTTPS terdeteksi — diblokir oleh CHV-Guard.');
    }
    if (isLocalHost) {
      redFlags.push('Alamat jaringan lokal/internal diblokir oleh kebijakan anti-SSRF CHV-Guard.');
    }
    if (/(claim-now|airdrop-claim|mirror-claim|permit2-drain|instant-bonus|verify-seed)/i.test(candidateUrl)) {
      redFlags.push('Pola domain phishing / impersonation airdrop terdeteksi oleh CHV-Shield.');
    }
    if (/xn--/.test(host)) {
      redFlags.push('Domain Punycode (kemungkinan homograph phishing) terdeteksi.');
    }

    return {
      isUrl: true,
      safe: protocolValid && !isLocalHost && redFlags.length === 0,
      protocolValid,
      hostname: host,
      redFlags,
    };
  } catch {
    return {
      isUrl: true,
      safe: false,
      protocolValid: false,
      hostname: null,
      redFlags: ['Format URL tidak valid atau berbahaya.'],
    };
  }
}

export function localRunManualAudit(rawQuery: string): ManualAuditResult {
  const query = rawQuery.trim();
  const db = loadLocalDb();
  const qLower = query.toLowerCase();
  const existingMatch =
    db.airdrops.find(
      (a) =>
        a.slug.toLowerCase() === qLower ||
        a.name.toLowerCase().includes(qLower) ||
        a.websiteUrl.toLowerCase().includes(qLower) ||
        (qLower.length > 4 &&
          a.websiteUrl.toLowerCase().replace(/^https?:\/\//, '') ===
            qLower.replace(/^https?:\/\//, '')),
    ) ?? null;

  const urlCheck = inspectUrlLocal(query);
  const nowStamp = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  const isContract = /^0x[a-fA-F0-9]{40}$/.test(query);

  if (existingMatch && urlCheck.safe) {
    const verdict: AuditVerdict =
      existingMatch.screeningStatus === 'PASSED'
        ? 'LAYAK'
        : existingMatch.screeningStatus === 'WATCH'
          ? 'PANTAU'
          : 'TIDAK_LAYAK';

    const redFlags: string[] = [];
    if (existingMatch.screeningStatus === 'REJECTED') {
      redFlags.push(existingMatch.socialEscalation.verdictNote);
    }
    if (existingMatch.riskScore >= 50) {
      redFlags.push(`Risk Score tinggi (${existingMatch.riskScore}/100). Verifikasi ulang smart contract sebelum interaksi.`);
    }

    return {
      query,
      verdict,
      verdictLabel:
        verdict === 'LAYAK'
          ? 'LAYAK DIKERJAKAN'
          : verdict === 'PANTAU'
            ? 'PANTAU DULU'
            : 'TIDAK LAYAK & BERBAHAYA',
      screeningStatus: existingMatch.screeningStatus,
      opportunityScore: existingMatch.opportunityScore,
      riskScore: existingMatch.riskScore,
      summary: `${existingMatch.name} (${existingMatch.chain}) dievaluasi lokal oleh 8 Agent CHVAi. ${existingMatch.socialEscalation.verdictNote}`,
      primaryData: {
        name: existingMatch.name,
        websiteUrl: existingMatch.websiteUrl,
        chain: existingMatch.chain,
        category: existingMatch.category,
        totalFunding: existingMatch.totalFunding ?? 'Undisclosed (Eskalasi Sosial Aktif)',
        backers: existingMatch.backers.length > 0 ? existingMatch.backers : ['Belum diungkapkan'],
        snapshotWindow: existingMatch.snapshotWindow ?? 'Belum dikonfirmasi',
      },
      socialEscalation: existingMatch.socialEscalation,
      redFlags,
      missingData: [
        ...(existingMatch.totalFunding
          ? []
          : [
              {
                field: 'Total Funding Resmi',
                whyItMatters: 'Pendanaan belum diungkapkan publik; CHVAi mengandalkan sinyal komunitas Tahap 2.',
              },
            ]),
      ],
      agentTraces: [
        { agentName: 'CHV-Scout', role: 'Discovery Scout', status: 'COMPLETED', finding: `Cocok dengan indeks ${existingMatch.name} (${existingMatch.sourceLabel}).` },
        { agentName: 'CHV-Verify', role: 'Provenance Verifier', status: 'COMPLETED', finding: `Domain ${existingMatch.websiteUrl} berstatus ${existingMatch.provenance} per ${nowStamp}.` },
        { agentName: 'CHV-Pulse', role: 'Opportunity Scorer', status: existingMatch.socialEscalation.triggered ? 'ESCALATED' : 'COMPLETED', finding: `Skor Peluang ${existingMatch.opportunityScore}/100 (Stage 1: ${existingMatch.socialEscalation.stage1Score}/100).` },
        { agentName: 'CHV-Shield', role: 'Risk & Anomaly Auditor', status: existingMatch.riskScore >= 65 ? 'ALERT' : 'COMPLETED', finding: `Risk Score ${existingMatch.riskScore}/100 · Organik ${existingMatch.socialEscalation.organicRatio}%.` },
        { agentName: 'CHV-Flow', role: 'Task Strategy Planner', status: 'COMPLETED', finding: `${existingMatch.tasksTemplate.length} langkah checklist siap ditambahkan.` },
        { agentName: 'CHV-Track', role: 'Deadline Monitor', status: 'COMPLETED', finding: `Window kampanye: ${existingMatch.snapshotWindow ?? 'Belum diumumkan'}.` },
        { agentName: 'CHV-Guard', role: 'Phishing Guard', status: 'GUARDED', finding: existingMatch.screeningStatus === 'REJECTED' ? 'Tautan diblokir otomatis.' : 'Proteksi tautan HTTPS-only aktif.' },
        { agentName: 'CHV-Core', role: 'Lead Orchestrator', status: 'COMPLETED', finding: `Vonis akhir: ${existingMatch.screeningStatus} (${verdict}).` },
      ],
      suggestedTasks: existingMatch.tasksTemplate,
      canAddToWork: verdict !== 'TIDAK_LAYAK',
      matchedAirdropId: existingMatch.id,
      mode: 'deterministic-engine',
      disclaimer: SCORE_DISCLAIMER,
    };
  }

  const detectedName = urlCheck.hostname
    ? urlCheck.hostname.replace(/^www\./, '').split('.')[0].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : isContract
      ? `Contract ${query.slice(0, 8)}...${query.slice(-4)}`
      : query;

  const suspiciousWords = /(free-claim|drainer|bonus-eth|claim-airdrop|verify-phrase|seed|http:\/\/)/i.test(query);
  const redFlags = [
    ...urlCheck.redFlags,
    ...(suspiciousWords ? ['Kata kunci indikasi phishing / penipuan klaim instan terdeteksi.'] : []),
  ];

  const isSafeExternal = redFlags.length === 0 && urlCheck.safe;
  const verdict: AuditVerdict = !isSafeExternal ? 'TIDAK_LAYAK' : 'PANTAU';
  const screeningStatus: ScreeningStatus = verdict === 'TIDAK_LAYAK' ? 'REJECTED' : 'WATCH';
  const oppScore = !isSafeExternal ? 18 : 54;
  const riskScore = !isSafeExternal ? 89 : 44;

  const socialEscalation: SocialEscalationData = {
    triggered: true,
    stage1Score: isSafeExternal ? 46 : 16,
    organicRatio: isSafeExternal ? 56 : 14,
    communityActivity: isSafeExternal
      ? 'Perlu verifikasi manual kanal X & Discord resmi proyek.'
      : 'Mencurigakan · Indikasi tautan phishing / non-HTTPS.',
    developerActivity: isContract
      ? 'Perlu verifikasi source code & holder contract di block explorer.'
      : 'Audit berjalan secara offline/standalone di perangkat.',
    verdictNote: isSafeExternal
      ? 'Tahap 1 skor 46 → Eskalasi Tahap 2 menetapkan status PANTAU DULU.'
      : 'Diblokir CHV-Shield & CHV-Guard karena indikasi keamanan.',
  };

  return {
    query,
    verdict,
    verdictLabel: verdict === 'TIDAK_LAYAK' ? 'TIDAK LAYAK & BERBAHAYA' : 'PANTAU DULU',
    screeningStatus,
    opportunityScore: oppScore,
    riskScore,
    summary:
      redFlags.length > 0
        ? `CHV-Shield & CHV-Guard memblokir rekomendasi untuk "${detectedName}" karena ditemukan tanda bahaya keamanan.`
        : `"${detectedName}" diaudit via 8-Agent on-device engine dengan status PANTAU DULU sebelum menghubungkan wallet utama.`,
    primaryData: {
      name: detectedName,
      websiteUrl:
        urlCheck.isUrl && urlCheck.safe
          ? query.startsWith('http')
            ? query
            : `https://${query}`
          : 'https://example.org/unverified',
      chain: isContract ? 'EVM Mainnet / L2' : 'Perlu Konfirmasi',
      category: 'Testnet',
      totalFunding: 'Undisclosed (Verifikasi Mandiri)',
      backers: ['Belum terverifikasi'],
      snapshotWindow: 'Belum diketahui',
    },
    socialEscalation,
    redFlags,
    missingData: [
      { field: 'Total Funding & Backers', whyItMatters: 'Diperlukan untuk mengukur ketahanan proyek & legitimasi tim.' },
      { field: 'Smart Contract Audit & GitHub', whyItMatters: 'Menurunkan risiko rug-pull atau approval drainer sebelum testnet.' },
    ],
    agentTraces: [
      { agentName: 'CHV-Scout', role: 'Discovery Scout', status: 'COMPLETED', finding: `Memindai target "${detectedName}" (On-Device Engine).` },
      { agentName: 'CHV-Verify', role: 'Provenance Verifier', status: 'COMPLETED', finding: urlCheck.hostname ? `Domain host: ${urlCheck.hostname}` : 'Target nama proyek / alamat kontrak.' },
      { agentName: 'CHV-Pulse', role: 'Opportunity Scorer', status: 'ESCALATED', finding: `Stage 1 (${socialEscalation.stage1Score}/100) → eskalasi analisis sinyal komunitas.` },
      { agentName: 'CHV-Shield', role: 'Risk & Anomaly Auditor', status: redFlags.length > 0 ? 'ALERT' : 'COMPLETED', finding: redFlags[0] ?? `Risk Score konservatif ${riskScore}/100.` },
      { agentName: 'CHV-Flow', role: 'Task Strategy Planner', status: 'COMPLETED', finding: 'Menyusun langkah verifikasi mandiri aman.' },
      { agentName: 'CHV-Track', role: 'Deadline Monitor', status: 'COMPLETED', finding: 'Belum ada tanggal snapshot resmi yang dapat dikonfirmasi.' },
      { agentName: 'CHV-Guard', role: 'Phishing Guard', status: redFlags.length > 0 ? 'ALERT' : 'GUARDED', finding: redFlags.length > 0 ? 'Peringatan phishing aktif.' : 'Aturan HTTPS-only & anti-SSRF terpenuhi.' },
      { agentName: 'CHV-Core', role: 'Lead Orchestrator', status: 'COMPLETED', finding: `Vonis akhir: ${verdict} (${screeningStatus}).` },
    ],
    suggestedTasks:
      verdict === 'TIDAK_LAYAK'
        ? []
        : [
            { id: `audit-${Date.now()}-1`, title: `Verifikasi akun X & GitHub resmi ${detectedName}`, xp: 20, frequency: 'once', requiresOnChainTx: false },
            { id: `audit-${Date.now()}-2`, title: 'Cek audit smart contract sebelum menghubungkan wallet utama', xp: 25, frequency: 'once', requiresOnChainTx: false },
          ],
    canAddToWork: verdict !== 'TIDAK_LAYAK',
    matchedAirdropId: null,
    mode: 'deterministic-engine',
    disclaimer: SCORE_DISCLAIMER,
  };
}

export function localGetWorkAndReminders(walletAddress: string): {
  works: WorkEntry[];
  reminders: ProactiveReminder[];
} {
  const db = loadLocalDb();
  const key = walletAddress.toLowerCase();
  const works = db.works
    .filter((w) => w.walletAddress.toLowerCase() === key)
    .map((w) => {
      const drop = db.airdrops.find((d) => d.id === w.airdropId);
      return {
        ...w,
        effectiveActionUrl:
          (drop?.devReferralUrl && drop.devReferralUrl.startsWith('https://')
            ? drop.devReferralUrl
            : drop?.websiteUrl) ?? w.websiteUrl,
      };
    });
  const reminders = db.reminders.filter((r) => r.walletAddress.toLowerCase() === key);
  return { works, reminders };
}

export function localAddWork(
  walletAddress: string,
  payload: {
    airdropId?: string;
    customDrop?: {
      name: string;
      chain?: string;
      category?: AirdropCategory;
      websiteUrl?: string;
      snapshotWindow?: string | null;
      tasksTemplate?: Array<{ title: string; xp?: number; frequency?: 'once' | 'daily' | 'weekly' }>;
    };
  },
): WorkEntry {
  const db = loadLocalDb();
  const nowIso = new Date().toISOString();
  const dbDrop = payload.airdropId ? db.airdrops.find((d) => d.id === payload.airdropId) : undefined;
  const targetId = dbDrop?.id || payload.airdropId || `custom-${randomHex(4)}`;
  const existing = db.works.find(
    (w) => w.walletAddress.toLowerCase() === walletAddress.toLowerCase() && w.airdropId === targetId,
  );
  if (existing) return existing;

  const name = dbDrop?.name || payload.customDrop?.name?.trim() || 'Custom Airdrop Research';
  const chain = dbDrop?.chain || payload.customDrop?.chain?.trim() || 'Multi-chain';
  const category: AirdropCategory = dbDrop?.category || payload.customDrop?.category || 'Testnet';
  const websiteUrl =
    dbDrop?.websiteUrl ||
    (payload.customDrop?.websiteUrl && inspectUrlLocal(payload.customDrop.websiteUrl).safe
      ? payload.customDrop.websiteUrl
      : 'https://example.org/custom-audit');
  const tasksSource = dbDrop?.tasksTemplate ??
    payload.customDrop?.tasksTemplate ?? [
      { id: `${targetId}-t1`, title: `Verifikasi domain resmi & pengumuman ${name}`, xp: 20, frequency: 'once' as const },
    ];

  const record: WorkEntry = {
    id: `wrk-${randomHex(5)}`,
    walletAddress,
    airdropId: targetId,
    airdropName: name,
    chain,
    category,
    websiteUrl,
    devReferralUrl: dbDrop?.devReferralUrl ?? null,
    effectiveActionUrl: dbDrop?.devReferralUrl || websiteUrl,
    snapshotWindow: dbDrop?.snapshotWindow ?? payload.customDrop?.snapshotWindow ?? 'Belum dikonfirmasi',
    status: 'Farming',
    tasks: tasksSource.map((t, i) => ({
      id: `${targetId}-task-${i}-${Date.now()}`,
      title: String(t.title),
      xp: Number(t.xp ?? 20),
      frequency: t.frequency === 'daily' || t.frequency === 'weekly' ? t.frequency : 'once',
      completed: false,
      completedAtUtc: null,
    })),
    notes: dbDrop ? `Ditambahkan dari feed kurasi CHVAi (${dbDrop.sourceLabel}).` : 'Ditambahkan dari CHVAi Manual Audit.',
    txHash: '',
    lastInteractionAtUtc: nowIso,
    updatedAtUtc: nowIso,
  };

  db.works.unshift(record);
  const hasDaily = record.tasks.some((t) => t.frequency === 'daily');
  db.reminders.unshift({
    id: `rem-${randomHex(4)}`,
    walletAddress,
    airdropId: targetId,
    airdropName: name,
    reminderType: hasDaily ? 'daily' : 'update',
    priority: hasDaily ? 'high' : 'normal',
    message: hasDaily
      ? `CHV-Track aktif untuk ${name}: checklist harian & progres wallet kamu dipantau otomatis.`
      : `CHV-Track mulai memantau pembaruan snapshot & task baru untuk ${name}.`,
    dueAtUtc: nowIso,
    isRead: false,
    createdAtUtc: nowIso,
  });

  saveLocalDb(db);
  return record;
}

export function localToggleWorkTask(walletAddress: string, workId: string, taskId: string): void {
  const db = loadLocalDb();
  const work = db.works.find(
    (w) => w.id === workId && w.walletAddress.toLowerCase() === walletAddress.toLowerCase(),
  );
  if (!work) return;
  const nowIso = new Date().toISOString();
  work.tasks = work.tasks.map((t) =>
    t.id === taskId ? { ...t, completed: !t.completed, completedAtUtc: !t.completed ? nowIso : null } : t,
  );
  work.lastInteractionAtUtc = nowIso;
  work.updatedAtUtc = nowIso;
  saveLocalDb(db);
}

export function localUpdateWork(
  walletAddress: string,
  workId: string,
  patch: { status?: WorkStatus; notes?: string; txHash?: string; newTaskTitle?: string },
): void {
  const db = loadLocalDb();
  const work = db.works.find(
    (w) => w.id === workId && w.walletAddress.toLowerCase() === walletAddress.toLowerCase(),
  );
  if (!work) return;
  const nowIso = new Date().toISOString();
  if (patch.status) work.status = patch.status;
  if (patch.notes !== undefined) work.notes = patch.notes;
  if (patch.txHash !== undefined) work.txHash = patch.txHash.trim();
  if (patch.newTaskTitle?.trim()) {
    work.tasks.push({
      id: `custom-${randomHex(3)}`,
      title: patch.newTaskTitle.trim(),
      xp: 15,
      frequency: 'once',
      completed: false,
      completedAtUtc: null,
      isCustom: true,
    });
  }
  work.lastInteractionAtUtc = nowIso;
  work.updatedAtUtc = nowIso;
  saveLocalDb(db);
}

export function localDeleteWork(walletAddress: string, workId: string): void {
  const db = loadLocalDb();
  db.works = db.works.filter(
    (w) => !(w.id === workId && w.walletAddress.toLowerCase() === walletAddress.toLowerCase()),
  );
  saveLocalDb(db);
}

export function localMarkReminderRead(walletAddress: string, reminderId: string): void {
  const db = loadLocalDb();
  const rem = db.reminders.find(
    (r) => r.id === reminderId && r.walletAddress.toLowerCase() === walletAddress.toLowerCase(),
  );
  if (!rem) return;
  rem.isRead = true;
  saveLocalDb(db);
}

export function localRunDiscoveryWorker(): {
  workerState: WorkerRunState;
  activeSourcesCount: number;
} {
  const db = loadLocalDb();
  const nowIso = new Date().toISOString();
  const activeSources = db.customSources.filter((s) => s.isActive);
  for (const src of activeSources) {
    src.lastFetchedAtUtc = nowIso;
  }

  for (const src of activeSources) {
    if (['src-defillama', 'src-cryptorank', 'src-chverse-tg'].includes(src.id)) continue;
    const slug = `source-${src.id}`;
    if (!db.airdrops.some((d) => d.id === slug)) {
      db.airdrops.unshift({
        id: slug,
        slug,
        name: `${src.label} Signal`,
        shortTagline: `Kampanye ditemukan dari sumber kustom ${src.label}.`,
        category: src.sourceType === 'social' ? 'Social' : 'Testnet',
        chain: 'Multi-chain',
        websiteUrl: src.url,
        devReferralUrl: null,
        docsUrl: src.url,
        backers: [],
        totalFunding: null,
        socials: {},
        opportunityScore: 73,
        riskScore: 28,
        screeningStatus: 'PASSED',
        socialEscalation: {
          triggered: true,
          stage1Score: 52,
          organicRatio: 82,
          communityActivity: `Terdeteksi dari sumber kustom developer (${src.sourceType.toUpperCase()}) dengan sinyal organik 82%.`,
          developerActivity: 'Menunggu verifikasi repo kontrak lanjutan oleh CHV-Verify.',
          verdictNote: 'Tahap 2 Social Escalation meloloskan sumber kustom terverifikasi.',
        },
        tasksTemplate: [
          {
            id: `${slug}-1`,
            title: `Tinjau pengumuman kampanye resmi dari ${src.label}`,
            xp: 20,
            frequency: 'once',
            requiresOnChainTx: false,
          },
        ],
        snapshotWindow: 'Pantau Pengumuman Sumber',
        provenance: 'ESTIMATED',
        sourceLabel: `Custom Source · ${src.label}`,
        checkedAtUtc: nowIso,
        updatedAtUtc: nowIso,
        effectiveActionUrl: src.url,
        hasDevReferral: false,
      });
    }
  }

  const passed = db.airdrops.filter((d) => d.screeningStatus === 'PASSED');
  db.workerState = {
    lastRunAtUtc: nowIso,
    lastRunMode: 'manual',
    processedCount: db.airdrops.length,
    passedCount: passed.length,
    escalatedPassedCount: passed.filter((d) => d.socialEscalation.triggered).length,
    watchCount: db.airdrops.filter((d) => d.screeningStatus === 'WATCH').length,
    rejectedCount: db.airdrops.filter((d) => d.screeningStatus === 'REJECTED').length,
  };
  saveLocalDb(db);
  return {
    workerState: db.workerState,
    activeSourcesCount: activeSources.length,
  };
}

export function localAdminGetDropsAndSources(): {
  drops: AirdropDrop[];
  sources: CustomSourceRecord[];
} {
  const db = loadLocalDb();
  return {
    drops: db.airdrops.map((d) => ({
      ...d,
      effectiveActionUrl:
        d.devReferralUrl && d.devReferralUrl.startsWith('https://')
          ? d.devReferralUrl
          : d.websiteUrl,
      hasDevReferral: Boolean(d.devReferralUrl),
    })),
    sources: db.customSources,
  };
}

export function localAdminSetReferral(dropId: string, rawUrl: string): void {
  const cleaned = rawUrl.trim();
  if (cleaned) {
    const check = inspectUrlLocal(cleaned);
    if (!check.isUrl || !check.safe) {
      throw new Error(check.redFlags[0] || 'Link referral wajib memakai URL HTTPS valid yang lolos CHV-Guard.');
    }
  }
  const db = loadLocalDb();
  const drop = db.airdrops.find((d) => d.id === dropId);
  if (!drop) throw new Error('Airdrop tidak ditemukan.');
  drop.devReferralUrl = cleaned || null;
  drop.effectiveActionUrl = cleaned || drop.websiteUrl;
  drop.hasDevReferral = Boolean(cleaned);
  drop.updatedAtUtc = new Date().toISOString();
  for (const w of db.works) {
    if (w.airdropId === dropId) {
      w.devReferralUrl = drop.devReferralUrl;
      w.effectiveActionUrl = drop.effectiveActionUrl;
    }
  }
  saveLocalDb(db);
}

export function localAdminAddSource(
  label: string,
  url: string,
  sourceType: CustomSourceType,
): CustomSourceRecord {
  const check = inspectUrlLocal(url.trim());
  if (!check.isUrl || !check.safe) {
    throw new Error(check.redFlags[0] || 'URL sumber wajib HTTPS publik yang aman.');
  }
  const db = loadLocalDb();
  const created: CustomSourceRecord = {
    id: `src-${randomHex(4)}`,
    label: label.trim(),
    sourceType,
    url: url.trim(),
    isActive: true,
    lastFetchedAtUtc: null,
    addedAtUtc: new Date().toISOString(),
  };
  db.customSources.unshift(created);
  saveLocalDb(db);
  return created;
}

export function localAdminToggleSource(id: string): void {
  const db = loadLocalDb();
  const src = db.customSources.find((s) => s.id === id);
  if (src) {
    src.isActive = !src.isActive;
    saveLocalDb(db);
  }
}

export function localAdminDeleteSource(id: string): void {
  const db = loadLocalDb();
  db.customSources = db.customSources.filter((s) => s.id !== id);
  saveLocalDb(db);
}
