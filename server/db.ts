import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type WalletType = 'external' | 'in_app' | 'developer';
export type AirdropCategory = 'Testnet' | 'DeFi' | 'Social' | 'Node/DePIN' | 'Mini-App';
export type ScreeningStatus = 'PASSED' | 'WATCH' | 'REJECTED';
export type WorkStatus = 'Researching' | 'Farming' | 'Snapshot' | 'Claimable' | 'Closed';
export type ReminderType = 'daily' | 'snapshot' | 'claim' | 'update';
export type CustomSourceType = 'rss' | 'api' | 'web' | 'social';
export type AuditVerdict = 'LAYAK' | 'PANTAU' | 'TIDAK_LAYAK';

export interface UserWalletRecord {
  id: string;
  walletAddress: string;
  walletType: WalletType;
  createdAtUtc: string;
  lastLoginAtUtc: string;
}

export interface AirdropTaskTemplate {
  id: string;
  title: string;
  xp: number;
  frequency: 'once' | 'daily' | 'weekly';
  requiresOnChainTx: boolean;
}

export interface SocialEscalationData {
  triggered: boolean;
  stage1Score: number;
  organicRatio: number;
  communityActivity: string;
  developerActivity: string;
  verdictNote: string;
}

export interface AirdropRecord {
  id: string;
  slug: string;
  name: string;
  shortTagline: string;
  category: AirdropCategory;
  chain: string;
  websiteUrl: string;
  devReferralUrl: string | null;
  docsUrl: string;
  backers: string[];
  totalFunding: string | null;
  socials: {
    twitter?: string;
    discord?: string;
    telegram?: string;
    github?: string;
  };
  opportunityScore: number;
  riskScore: number;
  screeningStatus: ScreeningStatus;
  socialEscalation: SocialEscalationData;
  tasksTemplate: AirdropTaskTemplate[];
  snapshotWindow: string | null;
  provenance: 'VERIFIED' | 'ESTIMATED' | 'UNVERIFIED';
  sourceLabel: string;
  checkedAtUtc: string;
  updatedAtUtc: string;
}

export interface CustomSourceRecord {
  id: string;
  label: string;
  sourceType: CustomSourceType;
  url: string;
  isActive: boolean;
  lastFetchedAtUtc: string | null;
  addedAtUtc: string;
}

export interface WorkTaskItem {
  id: string;
  title: string;
  xp: number;
  frequency: 'once' | 'daily' | 'weekly';
  completed: boolean;
  completedAtUtc: string | null;
  isCustom?: boolean;
}

export interface UserWorkProgressRecord {
  id: string;
  walletAddress: string;
  airdropId: string;
  airdropName: string;
  chain: string;
  category: AirdropCategory;
  websiteUrl: string;
  devReferralUrl: string | null;
  snapshotWindow: string | null;
  status: WorkStatus;
  tasks: WorkTaskItem[];
  notes: string;
  txHash: string;
  lastInteractionAtUtc: string;
  updatedAtUtc: string;
}

export interface ReminderRecord {
  id: string;
  walletAddress: string;
  airdropId: string;
  airdropName: string;
  reminderType: ReminderType;
  priority: 'high' | 'normal';
  message: string;
  dueAtUtc: string;
  isRead: boolean;
  createdAtUtc: string;
}

export interface AuditLogRecord {
  id: string;
  walletAddress: string;
  inputQuery: string;
  verdict: AuditVerdict;
  opportunityScore: number;
  riskScore: number;
  summary: string;
  createdAtUtc: string;
}

export interface WorkerRunState {
  lastRunAtUtc: string | null;
  lastRunMode: 'auto' | 'manual';
  processedCount: number;
  passedCount: number;
  escalatedPassedCount: number;
  watchCount: number;
  rejectedCount: number;
}

export interface AdminConfigRecord {
  pinHash: string | null;
  pinSalt: string | null;
  updatedAtUtc: string | null;
}

export interface ChverseDatabase {
  usersWallets: UserWalletRecord[];
  airdrops: AirdropRecord[];
  customSources: CustomSourceRecord[];
  userWorkProgress: UserWorkProgressRecord[];
  reminders: ReminderRecord[];
  auditLogs: AuditLogRecord[];
  workerState: WorkerRunState;
  adminConfig: AdminConfigRecord;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'chverse-db.json');

const SEED_AIRDROPS: AirdropRecord[] = [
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
  },
];

const SEED_SOURCES: CustomSourceRecord[] = [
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

function createInitialDb(): ChverseDatabase {
  const nowIso = new Date().toISOString();
  return {
    usersWallets: [],
    airdrops: SEED_AIRDROPS,
    customSources: SEED_SOURCES,
    userWorkProgress: [],
    reminders: [],
    auditLogs: [],
    workerState: {
      lastRunAtUtc: nowIso,
      lastRunMode: 'auto',
      processedCount: SEED_AIRDROPS.length,
      passedCount: SEED_AIRDROPS.filter((a) => a.screeningStatus === 'PASSED').length,
      escalatedPassedCount: SEED_AIRDROPS.filter(
        (a) => a.screeningStatus === 'PASSED' && a.socialEscalation.triggered,
      ).length,
      watchCount: SEED_AIRDROPS.filter((a) => a.screeningStatus === 'WATCH').length,
      rejectedCount: SEED_AIRDROPS.filter((a) => a.screeningStatus === 'REJECTED').length,
    },
    adminConfig: {
      pinHash: null,
      pinSalt: null,
      updatedAtUtc: null,
    },
  };
}

let memoryDb: ChverseDatabase | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function ensureLoaded(): ChverseDatabase {
  if (memoryDb) return memoryDb;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<ChverseDatabase>;
      const initial = createInitialDb();
      memoryDb = {
        usersWallets: Array.isArray(parsed.usersWallets) ? parsed.usersWallets : [],
        airdrops:
          Array.isArray(parsed.airdrops) && parsed.airdrops.length > 0
            ? parsed.airdrops
            : initial.airdrops,
        customSources:
          Array.isArray(parsed.customSources) && parsed.customSources.length > 0
            ? parsed.customSources
            : initial.customSources,
        userWorkProgress: Array.isArray(parsed.userWorkProgress) ? parsed.userWorkProgress : [],
        reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        workerState: parsed.workerState ?? initial.workerState,
        adminConfig: parsed.adminConfig ?? initial.adminConfig,
      };
      return memoryDb;
    } catch {
      // Fallback to fresh seed if JSON corrupt
    }
  }
  memoryDb = createInitialDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(memoryDb, null, 2), 'utf8');
  return memoryDb;
}

function persistDb(db: ChverseDatabase): Promise<void> {
  memoryDb = db;
  writeQueue = writeQueue.then(async () => {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmpPath = `${DB_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    await fs.promises.writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf8');
    await fs.promises.rename(tmpPath, DB_PATH);
  });
  return writeQueue;
}

export function getDbSnapshot(): ChverseDatabase {
  return ensureLoaded();
}

export async function mutateDb<T>(mutator: (db: ChverseDatabase) => T | Promise<T>): Promise<T> {
  const db = ensureLoaded();
  const result = await mutator(db);
  await persistDb(db);
  return result;
}

export function hashAdminPin(pin: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyAdminPinHash(pin: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashAdminPin(pin, salt);
  const bufA = Buffer.from(hash, 'hex');
  const bufB = Buffer.from(expectedHash, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
