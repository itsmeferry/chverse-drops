export type DataProvenance = 'VERIFIED' | 'ESTIMATED' | 'DEMO' | 'UNVERIFIED' | 'STALE';
export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type WalletType = 'external' | 'in_app' | 'developer';
export type AirdropCategory = 'Testnet' | 'DeFi' | 'Social' | 'Node/DePIN' | 'Mini-App';
export type ScreeningStatus = 'PASSED' | 'WATCH' | 'REJECTED';
export type WorkStatus = 'Researching' | 'Farming' | 'Snapshot' | 'Claimable' | 'Closed';
export type ReminderType = 'daily' | 'snapshot' | 'claim' | 'update';
export type CustomSourceType = 'rss' | 'api' | 'web' | 'social';
export type AuditVerdict = 'LAYAK' | 'PANTAU' | 'TIDAK_LAYAK';

export interface WalletSession {
  walletAddress: string;
  walletType: WalletType;
  sessionToken: string;
  authenticatedAtUtc: string;
}

export interface WalletKeystoreRecord {
  version: 2;
  walletAddress: string;
  saltBase64: string;
  ivBase64: string;
  ciphertextBase64: string;
  createdAtUtc: string;
}

export interface AirdropTaskTemplate {
  id: string;
  title: string;
  description?: string;
  actionUrl?: string;
  xp: number;
  frequency: 'once' | 'daily' | 'weekly';
  requiresOnChainTx: boolean;
}

export interface AirdropStepInstruction {
  stepNumber: number;
  title: string;
  instruction: string;
  actionUrl?: string;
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

export interface AirdropDrop {
  id: string;
  slug: string;
  name: string;
  shortTagline: string;
  category: AirdropCategory;
  chain: string;
  websiteUrl: string;
  devReferralUrl: string | null;
  docsUrl: string;
  sourceListingUrl?: string;
  tokenTicker?: string | null;
  rewardEstimate?: string | null;
  campaignType?: 'Confirmed' | 'Potential' | 'Testnet' | 'Retroactive' | 'Claimable';
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  requirements?: string[];
  stepByStepGuide?: AirdropStepInstruction[];
  backers: string[];
  totalFunding: string | null;
  socials: {
    twitter?: string;
    discord?: string;
    telegram?: string;
    github?: string;
    medium?: string;
    website?: string;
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
  effectiveActionUrl: string;
  hasDevReferral: boolean;
}

export interface WorkTaskItem {
  id: string;
  title: string;
  description?: string;
  actionUrl?: string;
  xp: number;
  frequency: 'once' | 'daily' | 'weekly';
  completed: boolean;
  completedAtUtc: string | null;
  isCustom?: boolean;
}

export interface WorkEntry {
  id: string;
  walletAddress: string;
  airdropId: string;
  airdropName: string;
  chain: string;
  category: AirdropCategory;
  websiteUrl: string;
  devReferralUrl: string | null;
  effectiveActionUrl: string;
  snapshotWindow: string | null;
  status: WorkStatus;
  tasks: WorkTaskItem[];
  notes: string;
  txHash: string;
  lastInteractionAtUtc: string;
  updatedAtUtc: string;
}

export interface ProactiveReminder {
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

export interface CustomSourceRecord {
  id: string;
  label: string;
  sourceType: CustomSourceType;
  url: string;
  isActive: boolean;
  lastFetchedAtUtc: string | null;
  addedAtUtc: string;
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

export interface ManualAuditResult {
  query: string;
  verdict: AuditVerdict;
  verdictLabel: string;
  screeningStatus: ScreeningStatus;
  opportunityScore: number;
  riskScore: number;
  summary: string;
  primaryData: {
    name: string;
    websiteUrl: string;
    chain: string;
    category: AirdropCategory;
    totalFunding: string;
    backers: string[];
    snapshotWindow: string | null;
  };
  socialEscalation: SocialEscalationData;
  redFlags: string[];
  missingData: Array<{ field: string; whyItMatters: string }>;
  agentTraces: Array<{
    agentName: string;
    role: string;
    status: 'COMPLETED' | 'GUARDED' | 'ALERT' | 'ESCALATED';
    finding: string;
  }>;
  suggestedTasks: AirdropTaskTemplate[];
  canAddToWork: boolean;
  matchedAirdropId: string | null;
  mode: 'gemini-4-hydrogen' | 'deterministic-engine';
  disclaimer: string;
}

export interface NotificationItem {
  id: string;
  category: 'System' | 'Airdrop' | 'Updates';
  title: string;
  message: string;
  timestampLabel: string;
  createdAtIso?: string;
  actor?: string;
  targetName?: string;
  actionType?: 'update' | 'task' | 'alert';
  read: boolean;
  archived?: boolean;
  actionTarget?: 'about' | 'updates' | 'home' | 'work';
  actionUrl?: string;
}

export interface ReleaseUpdateInfo {
  currentVersion: string;
  latestVersion: string;
  channel: 'Beta' | 'Alpha' | 'RC' | 'Release';
  updateAvailable: boolean;
  checkedAtIso: string;
  publishedAtIso: string | null;
  releaseUrl: string;
  apkDownloadUrl: string | null;
  apkFileName: string | null;
  apkSizeBytes: number | null;
  changelog: string[];
  source: 'github-releases' | 'local-baseline';
}

export const APP_VERSION = '0.1.6-beta';
export const APP_OWNER = 'itsmeferry';
export const APP_GITHUB_URL = 'https://github.com/itsmeferry/chverse-drops';
export const APP_PACKAGE_ID = 'com.chversedrops.fsw';
export const APP_TAGLINE = 'Your Multi-Agent Airdrop Intelligence Companion.';
export const APP_DESCRIPTION_SHORT =
  'CHVerse Drops adalah platform Web3 Airdrop Intelligence & Eksekusi Non-Custodial bertenaga 8 Agen CHVAi dengan evaluasi 2-tahap (data primer & eskalasi sosial organik), manajemen My Work, serta proteksi anti-phishing.';
export const APP_DESCRIPTION_FULL =
  'Jelajahi peluang ekosistem Web3 dengan riset berbasis bukti, bukan spekulasi. CHVerse Drops V2 memadukan bahasa desain Material You adaptif (System, Light, Dark, AMOLED) dengan arsitektur Hybrid Capacitor Android serta orkestrasi 8 Agen AI CHVAi. Pembuatan dan backup wallet berjalan 100% non-custodial di sisi klien (PBKDF2 + AES-GCM), tanpa pernah mengirim seed phrase atau private key ke server.';

export const DEFAULT_VERSION_CHANGELOG: string[] = [
  'Integrasi langsung katalog airdrop terkurasi dari airdrops.io melalui multi-tier ingestion adapter (Express + Gemini Search Grounding + sinkronisasi on-device).',
  'Tampilan Detail Lengkap setiap airdrop (AirdropDetailSheet): Tautan Resmi & Sosial Media lengkap, daftar Backer/Investor, Total Fundraising, Token Ticker, Estimasi Reward, Tingkat Kesulitan, dan Syarat Partisipasi.',
  'Binding Task 1:1 sesuai instruksi resmi airdrops.io di Home & My Work lengkap dengan instruksi langkah terperinci serta tombol aksi langsung di tiap langkah.',
];

interface ParsedChverseVersion {
  stageRank: number; // 0 = alpha, 1 = beta, 2 = rc, 3 = release
  major: number;
  minor: number;
  patch: number;
  channel: 'Alpha' | 'Beta' | 'RC' | 'Release';
}

export function parseChverseVersion(raw: string): ParsedChverseVersion | null {
  const cleaned = raw.trim().replace(/^v/i, '');
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc))?$/i.exec(cleaned);
  if (!match) return null;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  const suffix = match[4]?.toLowerCase();
  const stageRank = suffix === 'alpha' ? 0 : suffix === 'beta' ? 1 : suffix === 'rc' ? 2 : 3;
  const channel: 'Alpha' | 'Beta' | 'RC' | 'Release' =
    suffix === 'alpha'
      ? 'Alpha'
      : suffix === 'beta'
        ? 'Beta'
        : suffix === 'rc'
          ? 'RC'
          : 'Release';
  return { stageRank, major, minor, patch, channel };
}

export function compareChverseVersions(a: string, b: string): number {
  const pa = parseChverseVersion(a);
  const pb = parseChverseVersion(b);
  if (!pa && !pb) return 0;
  if (!pa) return -1;
  if (!pb) return 1;
  if (pa.stageRank !== pb.stageRank) return pa.stageRank - pb.stageRank;
  if (pa.major !== pb.major) return pa.major - pb.major;
  if (pa.minor !== pb.minor) return pa.minor - pb.minor;
  return pa.patch - pb.patch;
}

export type ChvAgentId =
  | 'chv-scout'
  | 'chv-verify'
  | 'chv-pulse'
  | 'chv-shield'
  | 'chv-flow'
  | 'chv-track'
  | 'chv-guard'
  | 'chv-core';

export interface ChvAgentSpec {
  id: ChvAgentId;
  name: string;
  role: string;
  summary: string;
  outputContract: string;
  surface: string;
  accentHex: string;
  icon: string;
}

export const CHV_AGENTS: ChvAgentSpec[] = [
  {
    id: 'chv-scout',
    name: 'CHV-Scout',
    role: 'Discovery Scout',
    summary: 'Memindai kampanye & testnet Web3 terbaru across L1, L2, DeFi, DePIN, dan Mini-App.',
    outputContract: 'Candidate project catalog dengan asal-usul terverifikasi',
    surface: 'Home Discovery & Worker',
    accentHex: '#0EA5E9',
    icon: '/agents/CHV-Scout.png',
  },
  {
    id: 'chv-verify',
    name: 'CHV-Verify',
    role: 'Provenance Verifier',
    summary: 'Memverifikasi domain HTTPS resmi, dokumentasi primer, dan keabsahan repo terbuka.',
    outputContract: 'Provenance VERIFIED · ESTIMATED · UNVERIFIED',
    surface: 'Curated Drops & CHVAi Audit',
    accentHex: '#10B981',
    icon: '/agents/CHV-Verify.png',
  },
  {
    id: 'chv-pulse',
    name: 'CHV-Pulse',
    role: 'Opportunity Scorer',
    summary: 'Menjalankan Evaluasi 2-Tahap: bobot pendanaan primer plus eskalasi sinyal sosial organik.',
    outputContract: 'Opportunity Score 0–100 + Rasio Organik',
    surface: 'CHVAi Radar & Home Bento',
    accentHex: '#2563EB',
    icon: '/agents/CHV-Pulse.png',
  },
  {
    id: 'chv-shield',
    name: 'CHV-Shield',
    role: 'Risk & Anomaly Auditor',
    summary: 'Mendeteksi domain impersonation, jebakan sybil, spam bot, dan izin kontrak berbahaya.',
    outputContract: 'Risk Score 0–100 + Red Flags List',
    surface: 'CHVAi Audit & Security Guard',
    accentHex: '#F43F5E',
    icon: '/agents/CHV-Shield.png',
  },
  {
    id: 'chv-flow',
    name: 'CHV-Flow',
    role: 'Task & Strategy Planner',
    summary: 'Menyusun langkah farming dan checklist terstruktur ke ruang kerja My Work user.',
    outputContract: 'Actionable checklist items + XP weight',
    surface: 'My Work & Home CTA',
    accentHex: '#6366F1',
    icon: '/agents/CHV-Flow.png',
  },
  {
    id: 'chv-track',
    name: 'CHV-Track',
    role: 'Deadline & Tracker Monitor',
    summary: 'Memantau fase campaign aktif, estimasi snapshot, dan mengirim reminder proaktif.',
    outputContract: 'Proactive snapshot & daily reset reminders',
    surface: 'My Work & Notifications',
    accentHex: '#00B8D9',
    icon: '/agents/CHV-Track.png',
  },
  {
    id: 'chv-guard',
    name: 'CHV-Guard',
    role: 'Phishing & Payload Guard',
    summary: 'Menjaga keamanan URL eksternal (HTTPS-only) & memblokir alamat jaringan lokal/SSRF.',
    outputContract: 'Phishing warning intercept & wallet safety check',
    surface: 'Phishing Guard & Manual Audit',
    accentHex: '#F59E0B',
    icon: '/agents/CHV-Guard.png',
  },
  {
    id: 'chv-core',
    name: 'CHV-Core',
    role: 'Lead Orchestrator',
    summary: 'Mengorkestrasi 7 agen spesialis & menjaga pagar anti-halusinasi pada setiap vonis akhir.',
    outputContract: 'Vonis LAYAK · PANTAU · TIDAK_LAYAK dengan 8 agent traces',
    surface: 'CHVAi Workspace',
    accentHex: '#160F80',
    icon: '/agents/CHV-Core.png',
  },
];

export interface OfficialSocialChannel {
  id: string;
  platform: string;
  name: string;
  handle: string;
  description: string;
  url: string;
  accentHex: string;
  category: 'chverse' | 'creator';
}

export interface OfficialExchangePartner {
  id: string;
  name: string;
  listedAs: string;
  region: 'Global' | 'Indonesia' | 'SEA';
  tier: string;
  role: string;
  highlights: string;
  logo: string;
  url: string;
}

export interface Web3EcosystemPartner {
  id: string;
  name: string;
  ticker: string;
  category: string;
  description: string;
  logo: string;
  url: string;
}

export type SocialConnectPlatformId = 'telegram' | 'x' | 'discord' | 'github' | 'tiktok';

export interface SocialConnectProfileSpec {
  id: SocialConnectPlatformId;
  name: string;
  placeholder: string;
  helper: string;
  requiredForDrops: boolean;
  accentHex: string;
}

export type ConnectedSocialHandles = Record<SocialConnectPlatformId, string>;

export const SOCIAL_CONNECT_SPECS: SocialConnectProfileSpec[] = [
  {
    id: 'telegram',
    name: 'Telegram',
    placeholder: '@username',
    helper: 'Wajib untuk AMA CHVerse, bot verifikasi & grup airdrop',
    requiredForDrops: true,
    accentHex: '#26A5E4',
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    placeholder: '@handle',
    helper: 'Dibutuhkan untuk verifikasi tugas sosial & kampanye ekosistem',
    requiredForDrops: true,
    accentHex: '#0F172A',
  },
  {
    id: 'discord',
    name: 'Discord',
    placeholder: 'username#0 atau @handle',
    helper: 'Verifikasi role komunitas testnet, NFT & validator',
    requiredForDrops: true,
    accentHex: '#5865F2',
  },
  {
    id: 'github',
    name: 'GitHub',
    placeholder: 'username',
    helper: 'Aktivitas open-source & klaim developer/testnet',
    requiredForDrops: false,
    accentHex: '#24292F',
  },
  {
    id: 'tiktok',
    name: 'TikTok / YouTube',
    placeholder: '@handle',
    helper: 'Opsional untuk kampanye kreator & edukasi Web3',
    requiredForDrops: false,
    accentHex: '#EC4899',
  },
];

export const DEFAULT_CONNECTED_SOCIALS: ConnectedSocialHandles = {
  telegram: '',
  x: '',
  discord: '',
  github: '',
  tiktok: '',
};

export const CHVERSE_OFFICIAL_SOCIALS: OfficialSocialChannel[] = [
  {
    id: 'chv-channel',
    platform: 'Telegram',
    name: 'CHVerse Official Channel',
    handle: '@CHVerse',
    description: 'Pengumuman resmi, riset proyek & jadwal kampanye airdrop.',
    url: 'https://t.me/CHVerse',
    accentHex: '#26A5E4',
    category: 'chverse',
  },
  {
    id: 'chv-chat',
    platform: 'Telegram',
    name: 'CHVerse Community Chat',
    handle: '@CHVerse_Chat',
    description: 'Diskusi komunitas terbuka, tanya-jawab riset & berbagi info testnet.',
    url: 'https://t.me/CHVerse_Chat',
    accentHex: '#0EA5E9',
    category: 'chverse',
  },
  {
    id: 'chv-trading',
    platform: 'Telegram',
    name: 'CHVerse Trading',
    handle: '@CHVerse_Trading',
    description: 'Analisa teknikal market, TRABAR live & manajemen risiko.',
    url: 'https://t.me/CHVerse_Trading',
    accentHex: '#0284C7',
    category: 'chverse',
  },
  {
    id: 'chv-ama',
    platform: 'Telegram',
    name: 'CHVerse AMA Archive',
    handle: '@CHVerse_AM',
    description: 'Arsip AMA proyek, kolaborasi developer & highlight partner.',
    url: 'https://t.me/CHVerse_AM',
    accentHex: '#38BDF8',
    category: 'chverse',
  },
  {
    id: 'chv-x',
    platform: 'X (Twitter)',
    name: 'CHVerse Official X',
    handle: '@CHVerse_ID',
    description: 'Update resmi agensi digital CHVerse, thread riset & event.',
    url: 'https://x.com/CHVerse_ID',
    accentHex: '#0F172A',
    category: 'chverse',
  },
  {
    id: 'chv-link3',
    platform: 'Link3',
    name: 'CHVerse Link3 Hub',
    handle: 'link3.to/chverse',
    description: 'Direktori lengkap mitra exchange, proyek & kanal resmi CHVerse.',
    url: 'https://link3.to/chverse',
    accentHex: '#2563EB',
    category: 'chverse',
  },
  {
    id: 'creator-youtube',
    platform: 'YouTube',
    name: 'YouTube @itsmefsw',
    handle: '@itsmefsw',
    description: 'Tutorial Web3, edukasi blockchain, analisa market & review ekosistem.',
    url: 'https://youtube.com/@itsmefsw',
    accentHex: '#FF0000',
    category: 'creator',
  },
  {
    id: 'creator-tiktok',
    platform: 'TikTok',
    name: 'TikTok @itsmefsw',
    handle: '@itsmefsw',
    description: 'Video singkat edukasi trading & insight peluang crypto harian.',
    url: 'https://tiktok.com/@itsmefsw',
    accentHex: '#111827',
    category: 'creator',
  },
  {
    id: 'creator-instagram',
    platform: 'Instagram',
    name: 'Instagram @itsmefsw',
    handle: '@itsmefsw',
    description: 'Highlight kolaborasi event, komunitas & profil founder CHVerse.',
    url: 'https://instagram.com/@itsmefsw',
    accentHex: '#E4405F',
    category: 'creator',
  },
  {
    id: 'creator-github',
    platform: 'GitHub',
    name: 'GitHub @itsmeferry',
    handle: 'github.com/itsmeferry',
    description: 'Repositori sumber terbuka aplikasi Android & Web3 CHVerse.',
    url: 'https://github.com/itsmeferry',
    accentHex: '#24292F',
    category: 'creator',
  },
];

export const OFFICIAL_EXCHANGE_PARTNERS: OfficialExchangePartner[] = [
  {
    id: 'lbank',
    name: 'LBank Exchange',
    listedAs: 'LBank',
    region: 'Global',
    tier: 'Global Listing Exchange',
    role: 'Business Development & 35+ Event Kolaborasi',
    highlights: '25+ tur AMA komunitas Indonesia, Voice AMA & 16 Episode TRABAS.',
    logo: '/assets/partners/lbank_cmc.png',
    url: 'https://www.lbank.com',
  },
  {
    id: 'binance',
    name: 'Binance',
    listedAs: 'Binance',
    region: 'Global',
    tier: 'Tier-1 Global Exchange',
    role: 'Binance Live (CHVerse_Official), Feed & AMA Host',
    highlights: 'Live Analisa Market di Binance Live & Crypto Hunters x Binance Indonesia AMA.',
    logo: '/assets/partners/binance_cmc.png',
    url: 'https://www.binance.com',
  },
  {
    id: 'bybit',
    name: 'Bybit',
    listedAs: 'Bybit',
    region: 'Global',
    tier: 'Derivatives & Spot Exchange',
    role: 'Brand Ambassador (2021–2022) & Partner',
    highlights: 'Special AMA Copy Trade Bybit & kampanye co-promo Bybit x PINTU.',
    logo: '/assets/partners/bybit_cmc.png',
    url: 'https://www.bybit.com',
  },
  {
    id: 'bitget',
    name: 'Bitget',
    listedAs: 'Bitget',
    region: 'Global',
    tier: 'Tier-1 Copy & Derivatives',
    role: 'BD Associate (2019–2020) & CHVerse Partner',
    highlights: 'Ekspansi komunitas Indonesia & edukasi Copy Trade Bitget.',
    logo: '/assets/partners/bitget_cmc.png',
    url: 'https://www.bitget.com',
  },
  {
    id: 'okx',
    name: 'OKX',
    listedAs: 'OKX (ex-OKEx)',
    region: 'Global',
    tier: 'Tier-1 Global Exchange',
    role: 'Trading Coach & CHVerse Exchange Partner',
    highlights: 'OKEx ID Trading Live Class & kolaborasi edukasi pasar global.',
    logo: '/assets/partners/okx_cmc.png',
    url: 'https://www.okx.com',
  },
  {
    id: 'tokocrypto',
    name: 'Tokocrypto',
    listedAs: 'Tokocrypto',
    region: 'Indonesia',
    tier: 'Licensed Indonesian Exchange',
    role: 'Community & Ecosystem Partner',
    highlights: 'Airdrop 1.500 TKO & kampanye kolaborasi Tokocrypto x The Sandbox.',
    logo: '/assets/partners/tokocrypto_cmc.png',
    url: 'https://www.tokocrypto.com',
  },
  {
    id: 'pintu',
    name: 'PINTU',
    listedAs: 'PINTU',
    region: 'Indonesia',
    tier: 'OJK / CFX Regulated Exchange',
    role: 'Local Market Partner & Content Creator',
    highlights: 'Kampanye co-promo PINTU x Bybit x CHVerse bagi komunitas Indonesia.',
    logo: '/assets/partners/pintu_v3.jpg',
    url: 'https://pintu.co.id',
  },
  {
    id: 'reku',
    name: 'Reku',
    listedAs: 'Reku',
    region: 'Indonesia',
    tier: 'Licensed Crypto & US Stocks',
    role: 'Media & Community Roadshow Partner',
    highlights: 'Sesi edukasi Bulan Literasi Kripto & diskusi komunitas trader Indonesia.',
    logo: '/assets/partners/reku_v3.jpg',
    url: 'https://reku.id',
  },
  {
    id: 'bittime',
    name: 'Bittime',
    listedAs: 'Bittime',
    region: 'Indonesia',
    tier: 'Licensed Indonesian Exchange',
    role: 'Exchange Partner & Content Creator',
    highlights: 'Aktivasi pasar kripto teregulasi & edukasi ekosistem lokal.',
    logo: '/assets/partners/bittime_fav.png',
    url: 'https://www.bittime.com',
  },
  {
    id: 'tokenomy',
    name: 'Tokenomy',
    listedAs: 'Tokenomy',
    region: 'SEA',
    tier: 'Token Launchpad & Exchange',
    role: 'Featured Speaker & Launchpad Partner',
    highlights: 'Live Trading & kolaborasi peluncuran proyek Web3 Asia Tenggara.',
    logo: '/assets/partners/tokenomy_v3.jpg',
    url: 'https://www.tokenomy.com',
  },
  {
    id: 'bingx',
    name: 'BingX',
    listedAs: 'BingX Exchange',
    region: 'Global',
    tier: 'Social Copy & Derivatives',
    role: 'Community Builder & Project Partner',
    highlights: 'Kemitraan komunitas trader aktif & kampanye edukasi derivatif.',
    logo: '/assets/partners/bingx_official.png',
    url: 'https://bingx.com',
  },
  {
    id: 'mexc',
    name: 'MEXC',
    listedAs: 'MEXC (ex-MXC)',
    region: 'Global',
    tier: 'Global Altcoin Exchange',
    role: 'Project Partner & AMA Market Expansion',
    highlights: 'Kolaborasi listing token & ekspansi komunitas altcoin global.',
    logo: '/assets/partners/mexc_official.png',
    url: 'https://www.mexc.com',
  },
  {
    id: 'bydfi',
    name: 'BYDFi',
    listedAs: 'BYDFi (ex-Bityard)',
    region: 'Global',
    tier: 'Derivatives & Social Trading',
    role: 'Affiliate Partner & Live Educator',
    highlights: 'Edukasi trading manajemen risiko & kompetisi komunitas.',
    logo: '/assets/partners/bydfi_official.png',
    url: 'https://www.bydfi.com',
  },
  {
    id: 'zipmex',
    name: 'Zipmex',
    listedAs: 'Zipmex',
    region: 'SEA',
    tier: 'Regional Exchange Partner',
    role: 'Community Builder & Project Partner',
    highlights: 'Jejak kemitraan ekosistem aset digital Asia Tenggara.',
    logo: '/assets/partners/zipmex_v3.png',
    url: 'https://zipmex.com',
  },
  {
    id: 'bitrue',
    name: 'Bitrue',
    listedAs: 'Bitrue Exchange',
    region: 'Global',
    tier: 'Global Altcoin & Staking',
    role: 'Exchange Ecosystem & AMA Partner',
    highlights: 'Penyelenggaraan AMA ekosistem & aktivasi proyek Web3.',
    logo: '/assets/partners/bitrue_cmc.png',
    url: 'https://www.bitrue.com',
  },
  {
    id: 'bkex',
    name: 'BKEX',
    listedAs: 'BKEX Exchange',
    region: 'Global',
    tier: 'Global Spot & Altcoin',
    role: 'CHVerse Exchange AMA Partner',
    highlights: 'Sesi AMA resmi BKEX Global bersama komunitas CHVerse.',
    logo: '/assets/partners/bkex_official_v3.png',
    url: 'https://t.me/CHVerse/1778',
  },
  {
    id: 'moonxbt',
    name: 'MoonXBT',
    listedAs: 'MoonXBT Exchange',
    region: 'Global',
    tier: 'Social Derivatives Exchange',
    role: 'Derivatives Community & AMA Partner',
    highlights: 'Kolaborasi AMA derivatif & kampanye edukasi komunitas.',
    logo: '/assets/partners/moonxbt_official.png',
    url: 'https://t.me/CHVerse/992',
  },
  {
    id: 'boboo',
    name: 'Boboo',
    listedAs: 'Boboo Exchange',
    region: 'Global',
    tier: 'Global Digital Asset Exchange',
    role: 'Project Partner & Community Promoter',
    highlights: 'Program komunitas & kampanye token ekosistem Boboo.',
    logo: '/assets/partners/boboo_official_v3.png',
    url: 'https://t.me/CHVerse',
  },
  {
    id: 'crex24',
    name: 'Crex24',
    listedAs: 'Crex24 Exchange',
    region: 'Global',
    tier: 'Altcoin Market Exchange',
    role: 'Altcoin Trader & Liquidity Partner',
    highlights: 'Jejak aktivitas komunitas altcoin & likuiditas global.',
    logo: '/assets/partners/crex24_official_v3.png',
    url: 'https://t.me/CHVerse',
  },
  {
    id: 'aevo',
    name: 'Aevo',
    listedAs: 'Aevo Exchange',
    region: 'Global',
    tier: 'Decentralized Options & Perps',
    role: 'Derivatives DEX Ecosystem Partner',
    highlights: 'Riset & kolaborasi protokol derivatif terdesentralisasi.',
    logo: '/assets/partners/aevo_cmc.png',
    url: 'https://app.aevo.xyz',
  },
  {
    id: 'nobi',
    name: 'NOBI',
    listedAs: 'NOBI (Honest Mining)',
    region: 'Indonesia',
    tier: 'Crypto Yield & Portfolio App',
    role: 'Indonesian Ecosystem & AMA Partner',
    highlights: 'AMA komunitas staking & yield portfolio di Indonesia.',
    logo: '/assets/partners/nobi_mark.svg',
    url: 'https://t.me/CHVerse/1573',
  },
  {
    id: 'brcdex',
    name: 'BRCDEX',
    listedAs: 'BRCDEX (BRC-20 DEX)',
    region: 'Global',
    tier: 'Bitcoin BRC-20 & Ordinals DEX',
    role: 'Web3 Ecosystem & Launchpad Partner',
    highlights: 'Eksplorasi ekosistem Bitcoin Ordinals & BRC-20 DEX.',
    logo: '/assets/partners/brcdex_cmc.png',
    url: 'https://t.me/CHVerse/2394',
  },
];

export const WEB3_ECOSYSTEM_PARTNERS: Web3EcosystemPartner[] = [
  {
    id: 'chverse-hub',
    name: 'CHVerse Official Agency',
    ticker: 'CHV · ECOSYSTEM',
    category: 'Web3 Community & Agency',
    description: 'Komunitas & agensi digital Web3 mengelola kemitraan 16+ exchange dan 40+ proyek blockchain.',
    logo: '/assets/partners/chverse_official.jpg',
    url: 'https://link3.to/chverse',
  },
  {
    id: 'sandbox',
    name: 'The Sandbox',
    ticker: 'SAND · METAVERSE',
    category: 'Metaverse & Gaming Partner',
    description: 'Kampanye aktivasi $SAND bersama Tokocrypto Indonesia & ekosistem Metaverse Web3.',
    logo: '/assets/partners/sandbox_cmc.png',
    url: 'https://t.me/CHVerse/1302',
  },
  {
    id: 'vcgamers',
    name: 'VCGamers x Plena Wallet',
    ticker: 'VCG · GAMEFI',
    category: 'Web3 Gaming & Smart Wallet',
    description: 'AMA Developer membahas adopsi smart wallet & infrastruktur GameFi Indonesia.',
    logo: '/assets/partners/vcgamers_cmc.png',
    url: 'https://t.me/CHVerse/2850',
  },
  {
    id: 'cardano',
    name: 'Cardano Spot Ecosystem',
    ticker: 'ADA · L1 RESEARCH',
    category: 'Layer-1 Research & Community',
    description: 'Kolaborasi konten & hub riset ekosistem Cardano untuk komunitas pembangun.',
    logo: '/assets/partners/cardano_cmc.png',
    url: 'https://link3.to/chverse',
  },
  {
    id: 'bullets',
    name: 'Bulletswap Finance',
    ticker: 'BLT · DEFI BOUNTY',
    category: 'DeFi & Liquidity Protocol',
    description: 'AMA resmi Bulletswap Finance disertai program bounty komunitas senilai $5,000.',
    logo: '/assets/partners/bullets_official.png',
    url: 'https://t.me/CHVerse/2248',
  },
  {
    id: 'cfund',
    name: 'PT. CFUND Asia',
    ticker: 'CFUND · ADVISORY',
    category: 'Digital Asset Research',
    description: 'AMA resmi membahas prospek pasar aset kripto & strategi manajemen risiko.',
    logo: '/assets/partners/cfund_official.png',
    url: 'https://t.me/CHVerse',
  },
  {
    id: 'mediakrypto',
    name: 'Media Kripto Official',
    ticker: 'MK · MEDIA',
    category: 'Crypto Media Partner',
    description: 'Publikasi independen berita blockchain, edukasi pasar, serta liputan AMA resmi.',
    logo: '/assets/partners/mediakrypto_official.jpg',
    url: 'https://link3.to/chverse',
  },
  {
    id: 'web3-foundation',
    name: 'Solana · Avalanche · Aave · SeaPAD',
    ticker: 'L1 · DEFI · LAUNCHPAD',
    category: 'Global Web3 Partner Network',
    description: 'Jaringan mitra di CHVerse Link3: Solana, Avalanche, Aave, IoTeX, Archerswap, SeaPAD, NUSA, Laika AI, Taroverse, IDRT & Kommunitas.',
    logo: '/assets/partners/web3_official.png',
    url: 'https://link3.to/chverse',
  },
];

export const SCORE_DISCLAIMER =
  'Indikator riset analitik CHVAi — bukan nasihat finansial maupun jaminan alokasi token.';

export const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    category: 'System',
    actor: 'CHV-Core',
    targetName: 'Material You 144Hz',
    title: 'CHVerse Drops Material You 144Hz Aktif',
    message:
      '8 Agen CHVAi, Evaluasi 2-Tahap, dan Wallet Non-Custodial aktif dengan sinkronisasi real-time & proteksi anti-phishing.',
    timestampLabel: 'Baru saja',
    createdAtIso: new Date(Date.now() - 10 * 60_000).toISOString(),
    actionType: 'alert',
    read: false,
    actionTarget: 'home',
  },
  {
    id: 'notif-2',
    category: 'Airdrop',
    actor: 'CHV-Track',
    targetName: 'My Work Snapshot',
    title: 'CHV-Track Siap Memantau Progres Kerja',
    message:
      'Tambahkan proyek dari Curated Drops atau CHVAi Audit ke My Work untuk mendapat pengingat otomatis langsung ke HP.',
    timestampLabel: 'Hari ini',
    createdAtIso: new Date(Date.now() - 2 * 3_600_000).toISOString(),
    actionType: 'task',
    read: false,
    actionTarget: 'work',
  },
  {
    id: 'notif-3',
    category: 'Updates',
    actor: 'CHVerse Releases',
    targetName: 'App Updates',
    title: 'Pembaruan Aplikasi Terintegrasi di Settings',
    message:
      'Periksa & pasang pembaruan Release APK langsung dari Settings → App Updates tanpa keluar aplikasi.',
    timestampLabel: 'Kemarin',
    createdAtIso: new Date(Date.now() - 26 * 3_600_000).toISOString(),
    actionType: 'update',
    read: true,
    actionTarget: 'updates',
  },
];

/* -------------------------------------------------------------------------- */
/* Hunter Tiers, Rewards & Community Datasets (v0.1.0-beta)                   */
/* -------------------------------------------------------------------------- */
export interface HunterTierSpec {
  id: 'scout' | 'verifier' | 'strategist' | 'core_hunter';
  name: string;
  minXp: number;
  badgeColor: string;
  perk: string;
}

export const HUNTER_TIERS: HunterTierSpec[] = [
  {
    id: 'scout',
    name: 'Bronze Scout',
    minXp: 0,
    badgeColor: '#B45309',
    perk: 'Akses Curated Drops, CHVAi Radar & My Work dasar.',
  },
  {
    id: 'verifier',
    name: 'Silver Verifier',
    minXp: 120,
    badgeColor: '#64748B',
    perk: 'Prioritas alert snapshot & validasi provenance lintas chain.',
  },
  {
    id: 'strategist',
    name: 'Gold Strategist',
    minXp: 300,
    badgeColor: '#D97706',
    perk: 'Status kontributor alpha komunitas & insight farming mendalam.',
  },
  {
    id: 'core_hunter',
    name: 'Platinum Core',
    minXp: 650,
    badgeColor: '#6366F1',
    perk: 'Peringkat elite CHVerse Hunter dengan streak konsisten.',
  },
];

export function computeHunterTier(totalXp: number): {
  current: HunterTierSpec;
  next: HunterTierSpec | null;
  progressPct: number;
} {
  let current = HUNTER_TIERS[0];
  let currentIdx = 0;
  for (let i = 0; i < HUNTER_TIERS.length; i += 1) {
    if (totalXp >= HUNTER_TIERS[i].minXp) {
      current = HUNTER_TIERS[i];
      currentIdx = i;
    }
  }
  const next = currentIdx + 1 < HUNTER_TIERS.length ? HUNTER_TIERS[currentIdx + 1] : null;
  if (!next) {
    return { current, next: null, progressPct: 100 };
  }
  const span = Math.max(1, next.minXp - current.minXp);
  const progressPct = Math.min(100, Math.max(0, Math.round(((totalXp - current.minXp) / span) * 100)));
  return { current, next, progressPct };
}

export interface RewardMilestoneSpec {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
  requirementLabel: string;
  conditionType: 'streak_3' | 'work_2' | 'tasks_5' | 'xp_250';
}

export const REWARD_MILESTONES: RewardMilestoneSpec[] = [
  {
    id: 'ms-streak-3',
    title: 'Konsistensi 3 Hari',
    description: 'Lakukan check-in riset harian 3 hari berturut-turut untuk membangun habit konsisten.',
    xpBonus: 40,
    requirementLabel: 'Streak >= 3 hari',
    conditionType: 'streak_3',
  },
  {
    id: 'ms-work-2',
    title: 'Multi-Chain Tracker',
    description: 'Aktif memantau minimal 2 proyek berbeda di daftar kerja My Work.',
    xpBonus: 50,
    requirementLabel: 'Minimal 2 proyek di My Work',
    conditionType: 'work_2',
  },
  {
    id: 'ms-tasks-5',
    title: 'Eksekutor Disiplin',
    description: 'Selesaikan minimal 5 tugas checklist terverifikasi di My Work.',
    xpBonus: 75,
    requirementLabel: '5 tugas checklist selesai',
    conditionType: 'tasks_5',
  },
  {
    id: 'ms-xp-250',
    title: 'Hunter Berpengalaman',
    description: 'Kumpulkan akumulasi minimal 250 XP dari check-in, milestone, dan penyelesaian tugas.',
    xpBonus: 100,
    requirementLabel: 'Total XP >= 250',
    conditionType: 'xp_250',
  },
];

export interface CommunityAlphaPost {
  id: string;
  author: string;
  role: string;
  tag: 'Testnet Alpha' | 'Social Signal' | 'Security Alert' | 'Snapshot Radar';
  title: string;
  summary: string;
  chain: string;
  postedAt: string;
}

export const COMMUNITY_ALPHA_FEED: CommunityAlphaPost[] = [
  {
    id: 'alpha-1',
    author: 'CHV-Core Analyst',
    role: 'Lead Orchestrator',
    tag: 'Snapshot Radar',
    title: 'Monad & Hyperliquid Epoch Tracker: Fokus Interaksi Organik',
    summary:
      'Utamakan transaksi natural mingguan di ekosistem resmi tanpa pola spam berulang agar terhindar dari filter anti-sybil.',
    chain: 'Monad / HyperEVM',
    postedAt: '2 jam lalu',
  },
  {
    id: 'alpha-2',
    author: 'CHV-Guard Team',
    role: 'Anti-Phishing Division',
    tag: 'Security Alert',
    title: 'Waspada Link Claim Palsu Menggunakan Domain Punycode & Permit2',
    summary:
      'Selalu inspeksi URL via CHVAi Audit sebelum menghubungkan wallet eksternal dan gunakan akun sekunder saat uji testnet baru.',
    chain: 'Multi-Chain',
    postedAt: '5 jam lalu',
  },
  {
    id: 'alpha-3',
    author: 'CHV-Pulse',
    role: 'Social Signal Lab',
    tag: 'Social Signal',
    title: 'Eclipse SVM & TON Open League Lolos Eskalasi Organik Tahap 2',
    summary:
      'Meski data pendanaan primer minimal, rasio diskusi developer & aktivitas GitHub terbuka melampaui ambang batas verifikasi.',
    chain: 'Eclipse / TON',
    postedAt: '1 hari lalu',
  },
];

export interface HunterLeaderboardEntry {
  rank: number;
  handle: string;
  walletHint: string;
  tier: string;
  xp: number;
  streakDays: number;
}

export const HUNTER_LEADERBOARD: HunterLeaderboardEntry[] = [
  { rank: 1, handle: '@0xNusaHunter', walletHint: '0x94A1...4E2C', tier: 'Platinum Core', xp: 940, streakDays: 21 },
  { rank: 2, handle: '@FerrySW_Lab', walletHint: '0x71C0...B819', tier: 'Platinum Core', xp: 780, streakDays: 16 },
  { rank: 3, handle: '@DePINScout_ID', walletHint: '0x38D4...11F0', tier: 'Gold Strategist', xp: 540, streakDays: 12 },
  { rank: 4, handle: '@SuiMoveBuilder', walletHint: '0xA209...6C77', tier: 'Gold Strategist', xp: 410, streakDays: 9 },
  { rank: 5, handle: '@AirdropGarisKeras', walletHint: '0x5F12...9A03', tier: 'Silver Verifier', xp: 245, streakDays: 6 },
];

export interface CommunityDiscussionPost {
  id: string;
  authorHandle: string;
  walletHint: string;
  topic: string;
  message: string;
  createdAtLabel: string;
}

export const DEFAULT_COMMUNITY_DISCUSSIONS: CommunityDiscussionPost[] = [
  {
    id: 'disc-1',
    authorHandle: '@0xNusaHunter',
    walletHint: '0x94A1...4E2C',
    topic: 'Testnet Alpha',
    message:
      'Faucet Monad kadang padat di jam sibuk UTC, paling lancar dicek pagi hari lalu catat tx hash di tab My Work.',
    createdAtLabel: 'Hari ini · 08:15 UTC',
  },
  {
    id: 'disc-2',
    authorHandle: '@DePINScout_ID',
    walletHint: '0x38D4...11F0',
    topic: 'Node & DePIN',
    message:
      'Grass Season 2 lebih stabil pakai client desktop resmi; pastikan wallet penerima sudah terverifikasi sebelum epoch berakhir.',
    createdAtLabel: 'Kemarin · 19:40 UTC',
  },
];

export interface UrlValidationResult {
  valid: boolean;
  isHttps: boolean;
  hostname: string;
  warningReason: string | null;
}

export function validateExternalUrl(rawUrl: string): UrlValidationResult {
  try {
    const parsed = new URL(rawUrl);
    const isHttps = parsed.protocol === 'https:';
    const isDemoPlaceholder = parsed.hostname === 'example.org';
    if (!isHttps) {
      return {
        valid: false,
        isHttps: false,
        hostname: parsed.hostname || 'unknown',
        warningReason: 'URL non-HTTPS diblokir oleh kebijakan keamanan CHV-Guard.',
      };
    }
    return {
      valid: true,
      isHttps: true,
      hostname: parsed.hostname,
      warningReason: isDemoPlaceholder
        ? 'Ini adalah placeholder URL ilustrasi (example.org).'
        : 'Tautan eksternal merupakan input pihak ketiga. Pastikan domain cocok dengan pengumuman resmi sebelum menandatangani transaksi.',
    };
  } catch {
    return {
      valid: false,
      isHttps: false,
      hostname: 'invalid-url',
      warningReason: 'Format URL tidak valid dan tidak dapat dibuka.',
    };
  }
}

export function formatUtcTimestamp(iso: string | null): string {
  if (!iso) return 'Unknown';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}

export function formatShortAddress(address: string): string {
  const clean = address.trim();
  if (clean.length <= 12) return clean;
  return `${clean.slice(0, 6)}...${clean.slice(-4)}`;
}
