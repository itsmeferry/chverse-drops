export type DataProvenance = 'VERIFIED' | 'ESTIMATED' | 'DEMO' | 'UNVERIFIED' | 'STALE';

export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface EvidenceLink {
  label: string;
  url: string;
  checkedAtUtc: string;
}

export interface DimensionScore {
  value: number | null;
  directionNote: string;
  methodologyVersion: string;
  dataCoveragePercent: number;
  confidenceLevel: ConfidenceLevel;
  evidenceLinks: EvidenceLink[];
  lastUpdatedUtc: string | null;
}

export interface AirdropProject {
  id: string;
  name: string;
  shortTagline: string;
  category: 'DeFi' | 'Layer 1' | 'Layer 2' | 'RWA' | 'Cross-chain' | 'AI / DePIN';
  network: string;
  provenance: DataProvenance;
  checkedAtUtc: string | null;
  totalRaiseDisplay: string | null;
  followersDisplay: string | null;
  estimatedDeadline: string | null;
  overview: string;
  keyFeatures: string[];
  officialUrl: string;
  docsUrl: string;
  opportunityScore: DimensionScore;
  riskScore: DimensionScore;
  suggestedTasks: Array<{
    id: string;
    title: string;
    xp: number;
    requiresOnChainTx: boolean;
  }>;
  communityNotes: string;
}

export interface TaskItem {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  xp: number;
  completed: boolean;
  dueLabel: string;
  createdAtUtc: string;
}

export type TrackerStatus = 'Researching' | 'Farming' | 'Snapshot' | 'Claimable' | 'Closed';

export interface TrackerEntry {
  id: string;
  projectId: string;
  projectName: string;
  network: string;
  status: TrackerStatus;
  progressPercent: number;
  endsInLabel: string | null;
  notes: string;
  updatedAtUtc: string;
}

export interface NotificationItem {
  id: string;
  category: 'System' | 'Airdrop' | 'Updates';
  title: string;
  message: string;
  timestampLabel: string;
  read: boolean;
  archived?: boolean;
  actionTarget?: 'about' | 'explore' | 'tasks';
  actionUrl?: string;
}

export interface RewardEvent {
  id: string;
  title: string;
  timestampLabel: string;
  xpDelta: number;
  source: 'Task' | 'Check-in' | 'Research';
}

export interface ReleaseUpdateInfo {
  currentVersion: string;
  latestVersion: string;
  channel: 'Beta' | 'Alpha' | 'Release';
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

export const APP_VERSION = '0.0.3-beta';
export const APP_OWNER = 'itsmeferry';
export const APP_GITHUB_URL = 'https://github.com/itsmeferry/chverse-drops';
export const APP_PACKAGE_ID = 'com.chversedrops.fsw';
export const APP_TAGLINE = 'Your Multi-Agent Airdrop Intelligence Companion.';
export const APP_DESCRIPTION_SHORT =
  'CHVerse Drops adalah platform Web3 Airdrop Intelligence bertenaga sistem multi-agent AI untuk menemukan, memverifikasi sumber, menilai peluang vs risiko secara transparan, serta mengatur progres riset airdrop secara aman tanpa wajib menghubungkan wallet.';
export const APP_DESCRIPTION_FULL =
  'Jelajahi peluang ekosistem Web3 dengan riset berbasis bukti, bukan spekulasi. CHVerse Drops memadukan mesin UI adaptif Android 17 Material You dengan orkestrasi 8 Agen AI CHVAi yang memisahkan Observed Facts, Model Estimates, dan Missing Data. Dilengkapi pelacakan tugas manual, Project Tracker, serta perlindungan Phishing Guard—sepenuhnya walletless-first tanpa pernah meminta seed phrase atau private key.';

export const DEFAULT_VERSION_CHANGELOG: string[] = [
  'Tampilan Web, Preview & APK Release kini 100% identik (tipografi Outfit & Plus Jakarta Sans, persistent top bar & pill bottom nav, border kartu 1dp, dan filter pill seragam).',
  'Animasi maskot CHVerse kini aktif pada Onboarding Stage 1 selaras dengan Web & Preview.',
  'Proporsi ikon launcher adaptive di homescreen disempurnakan agar seimbang & signing keystore CI persisten bebas konflik paket.',
];

interface ParsedChverseVersion {
  stageRank: number; // 0 = beta, 1 = alpha, 2 = release
  major: number;
  minor: number;
  patch: number;
  channel: 'Beta' | 'Alpha' | 'Release';
}

export function parseChverseVersion(raw: string): ParsedChverseVersion | null {
  const cleaned = raw.trim().replace(/^v/i, '');
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-(beta|alpha))?$/i.exec(cleaned);
  if (!match) return null;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  const suffix = match[4]?.toLowerCase();
  const stageRank = suffix === 'beta' ? 0 : suffix === 'alpha' ? 1 : 2;
  const channel: 'Beta' | 'Alpha' | 'Release' =
    suffix === 'beta' ? 'Beta' : suffix === 'alpha' ? 'Alpha' : 'Release';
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
    summary: 'Memindai kampanye & testnet Web3 terbaru across L1, L2, DeFi, RWA, dan DePIN.',
    outputContract: 'Candidate project catalog (tagged UNVERIFIED until checked)',
    surface: 'Home Radar & Explore',
    accentHex: '#0EA5E9',
    icon: '/agents/CHV-Scout.png',
  },
  {
    id: 'chv-verify',
    name: 'CHV-Verify',
    role: 'Provenance Verifier',
    summary: 'Memverifikasi domain HTTPS resmi, dokumentasi primer, dan stempel waktu pemeriksaan.',
    outputContract: '5 provenance labels (VERIFIED · ESTIMATED · DEMO · UNVERIFIED · STALE)',
    surface: 'All Project Cards & Detail',
    accentHex: '#10B981',
    icon: '/agents/CHV-Verify.png',
  },
  {
    id: 'chv-pulse',
    name: 'CHV-Pulse',
    role: 'Opportunity Scorer',
    summary: 'Mengukur kekuatan sinyal peluang & kelengkapan data tanpa menjanjikan profit.',
    outputContract: 'Opportunity Score 0–100 or "Insufficient data"',
    surface: 'Explore & Project Detail',
    accentHex: '#2563EB',
    icon: '/agents/CHV-Pulse.png',
  },
  {
    id: 'chv-shield',
    name: 'CHV-Shield',
    role: 'Risk & Anomaly Auditor',
    summary: 'Mendeteksi anomali domain tiruan, jebakan sybil, tim anonim, dan celah izin kontrak.',
    outputContract: 'Independent Risk Score 0–100 (0 = low observed risk)',
    surface: 'Explore & Project Detail',
    accentHex: '#F43F5E',
    icon: '/agents/CHV-Shield.png',
  },
  {
    id: 'chv-flow',
    name: 'CHV-Flow',
    role: 'Task & Strategy Planner',
    summary: 'Menyusun draf langkah riset manual yang wajib disetujui user (nol auto-farming).',
    outputContract: 'Editable draft checklist items + XP estimate',
    surface: 'Tasks & CHVAi Briefs',
    accentHex: '#6366F1',
    icon: '/agents/CHV-Flow.png',
  },
  {
    id: 'chv-track',
    name: 'CHV-Track',
    role: 'Deadline & Tracker Monitor',
    summary: 'Memantau fase campaign aktif, estimasi snapshot, dan peringatan data STALE.',
    outputContract: 'Tracker phase advisory & freshness reminders',
    surface: 'Tracker & Notifications',
    accentHex: '#00B8D9',
    icon: '/agents/CHV-Track.png',
  },
  {
    id: 'chv-guard',
    name: 'CHV-Guard',
    role: 'Phishing & Payload Guard',
    summary: 'Menjaga keamanan tautan eksternal (HTTPS-only) dan memblokir pola berbahaya.',
    outputContract: 'Phishing warning intercept & walletless safety gate',
    surface: 'Phishing Guard & External Links',
    accentHex: '#F59E0B',
    icon: '/agents/CHV-Guard.png',
  },
  {
    id: 'chv-core',
    name: 'CHV-Core',
    role: 'Lead Orchestrator',
    summary: 'Mengorkestrasi 7 agen spesialis & menjaga pagar anti-halusinasi pada setiap jawaban.',
    outputContract: '4-part brief: Facts · Estimates · Suggestions · Missing Data',
    surface: 'CHVAi Workspace',
    accentHex: '#160F80',
    icon: '/agents/CHV-Core.png',
  },
];

export interface AgentTraceItem {
  agentName: string;
  role: string;
  status: 'COMPLETED' | 'GUARDED' | 'STANDBY';
  finding: string;
}

export interface SuggestedDraftTask {
  title: string;
  projectId: string;
  projectName: string;
  xp: number;
  rationale: string;
}

export interface ChvAiResponsePayload {
  summary: string;
  orchestrationMode?: 'quick' | 'full-audit';
  agentTraces: AgentTraceItem[];
  suggestedTasks: SuggestedDraftTask[];
  facts: Array<{ statement: string; source: string; checkedAt: string }>;
  estimates: Array<{ statement: string; method: string; uncertainty: string }>;
  suggestions: Array<{ action: string; rationale: string }>;
  missingData: Array<{ field: string; whyItMatters: string }>;
  mode: 'live-gemini' | 'demo-preview';
  disclaimer: string;
}

export const PROVENANCE_META: Record<
  DataProvenance,
  { label: string; description: string; toneClass: string }
> = {
  VERIFIED: {
    label: 'VERIFIED',
    description: 'Supported by cited primary or trustworthy sources with checked-at timestamp.',
    toneClass: 'text-emerald-700 dark:text-emerald-300',
  },
  ESTIMATED: {
    label: 'ESTIMATED',
    description: 'Model-derived estimate; method, inputs, and uncertainty disclosed.',
    toneClass: 'text-sky-700 dark:text-sky-300',
  },
  DEMO: {
    label: 'DEMO',
    description: 'Illustrative sample record for interface preview — not a live market signal.',
    toneClass: 'text-indigo-700 dark:text-indigo-300',
  },
  UNVERIFIED: {
    label: 'UNVERIFIED',
    description: 'Reported externally but not yet independently confirmed.',
    toneClass: 'text-amber-700 dark:text-amber-300',
  },
  STALE: {
    label: 'STALE',
    description: 'Previously sourced, now outside its freshness window and pending re-verification.',
    toneClass: 'text-rose-700 dark:text-rose-300',
  },
};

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

export const OFFICIAL_COMMUNITY_LINKS = [
  ...CHVERSE_OFFICIAL_SOCIALS.slice(0, 6),
  {
    id: 'owner-portfolio',
    platform: 'Portfolio',
    name: 'Creator & Owner Portfolio',
    handle: 'itsmefsw-portfolio.ai.studio',
    description: 'Portofolio resmi Ferry Surya Windy (@itsmefsw) · Founder CHVerse & 16+ Exchange Track Record.',
    url: 'https://itsmefsw-portfolio.ai.studio/',
    accentHex: '#160F80',
    category: 'creator' as const,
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
    highlights: 'Live Analisa Market di Binance Live & Crypto Hunters × Binance Indonesia AMA.',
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
    highlights: 'Special AMA Copy Trade Bybit & kampanye co-promo Bybit × PINTU.',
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
    highlights: 'Airdrop 1.500 TKO & kampanye kolaborasi Tokocrypto × The Sandbox.',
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
    highlights: 'Kampanye co-promo PINTU × Bybit × CHVerse bagi komunitas Indonesia.',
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
    name: 'VCGamers × Plena Wallet',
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
  'Analytical indicators only. High opportunity is not investment advice; low risk does not mean safe.';

export const DEMO_PROJECTS: AirdropProject[] = [
  {
    id: 'nova-network',
    name: 'Nova Network',
    shortTagline: 'Modular settlement and cross-rollup execution layer (Sample Record)',
    category: 'Layer 1',
    network: 'Modular L1',
    provenance: 'DEMO',
    checkedAtUtc: '2026-12-11T05:45:00Z',
    totalRaiseDisplay: '$45M (Sample)',
    followersDisplay: '245K+',
    estimatedDeadline: 'Est. Q1 2027 (Unconfirmed)',
    overview:
      'Illustrative modular blockchain entry showing how CHVerse Drops presents separated Opportunity and Risk scores, evidence coverage, and non-financial onboarding tasks without requiring wallet keys.',
    keyFeatures: [
      'Modular settlement architecture with public testnet explorer',
      'Open-source SDK and validator documentation',
      'Zero private-key or seed phrase requirement for testnet tracking',
    ],
    officialUrl: 'https://example.org/nova-network-demo',
    docsUrl: 'https://example.org/nova-docs-demo',
    opportunityScore: {
      value: 84,
      directionNote: '0 = low observed opportunity, 100 = high observed opportunity',
      methodologyVersion: 'v1.1-transparent',
      dataCoveragePercent: 86,
      confidenceLevel: 'HIGH',
      evidenceLinks: [
        {
          label: 'Sample Governance Forum Announcement',
          url: 'https://example.org/nova-governance-demo',
          checkedAtUtc: '2026-12-11T05:45:00Z',
        },
        {
          label: 'Sample Public Testnet Explorer',
          url: 'https://example.org/nova-explorer-demo',
          checkedAtUtc: '2026-12-11T05:40:00Z',
        },
      ],
      lastUpdatedUtc: '2026-12-11T05:45:00Z',
    },
    riskScore: {
      value: 24,
      directionNote: '0 = lower observed risk, 100 = higher observed risk',
      methodologyVersion: 'v1.1-transparent',
      dataCoveragePercent: 82,
      confidenceLevel: 'MEDIUM',
      evidenceLinks: [
        {
          label: 'Sample Security Disclosure Policy',
          url: 'https://example.org/nova-security-demo',
          checkedAtUtc: '2026-12-11T05:45:00Z',
        },
      ],
      lastUpdatedUtc: '2026-12-11T05:45:00Z',
    },
    suggestedTasks: [
      { id: 't-nova-1', title: 'Review official Nova testnet documentation', xp: 20, requiresOnChainTx: false },
      { id: 't-nova-2', title: 'Verify domain URL before visiting testnet portal', xp: 15, requiresOnChainTx: false },
      { id: 't-nova-3', title: 'Complete weekly testnet feedback form', xp: 30, requiresOnChainTx: false },
    ],
    communityNotes: 'Sample entry demonstrating full provenance transparency inside Demo Mode.',
  },
  {
    id: 'orbit-layer',
    name: 'Orbit Layer',
    shortTagline: 'Rollup messaging bridge & state verification protocol (Sample Record)',
    category: 'Layer 2',
    network: 'Ethereum L2',
    provenance: 'ESTIMATED',
    checkedAtUtc: '2026-12-10T18:20:00Z',
    totalRaiseDisplay: null,
    followersDisplay: '180K+',
    estimatedDeadline: null,
    overview:
      'Demonstrates how missing fields such as undisclosed funding or deadline remain explicitly shown as "Unknown / Not disclosed" instead of being converted into zero.',
    keyFeatures: [
      'Cross-L2 state proofs under active benchmark testing',
      'Public GitHub repository with transparent commit history',
      'Funding amount not publicly disclosed by maintainers',
    ],
    officialUrl: 'https://example.org/orbit-layer-demo',
    docsUrl: 'https://example.org/orbit-docs-demo',
    opportunityScore: {
      value: 72,
      directionNote: '0 = low observed opportunity, 100 = high observed opportunity',
      methodologyVersion: 'v1.1-transparent',
      dataCoveragePercent: 64,
      confidenceLevel: 'MEDIUM',
      evidenceLinks: [
        {
          label: 'Sample Technical Whitepaper',
          url: 'https://example.org/orbit-paper-demo',
          checkedAtUtc: '2026-12-10T18:20:00Z',
        },
      ],
      lastUpdatedUtc: '2026-12-10T18:20:00Z',
    },
    riskScore: {
      value: 35,
      directionNote: '0 = lower observed risk, 100 = higher observed risk',
      methodologyVersion: 'v1.1-transparent',
      dataCoveragePercent: 58,
      confidenceLevel: 'MEDIUM',
      evidenceLinks: [
        {
          label: 'Sample Audit Scope Summary',
          url: 'https://example.org/orbit-audit-demo',
          checkedAtUtc: '2026-12-10T18:20:00Z',
        },
      ],
      lastUpdatedUtc: '2026-12-10T18:20:00Z',
    },
    suggestedTasks: [
      { id: 't-orb-1', title: 'Read Orbit Layer bridge security checklist', xp: 20, requiresOnChainTx: false },
      { id: 't-orb-2', title: 'Bookmark official governance snapshot space', xp: 10, requiresOnChainTx: false },
    ],
    communityNotes: 'Funding undisclosed; CHVerse displays "Not disclosed" strictly per data integrity rules.',
  },
  {
    id: 'mintforge-rwa',
    name: 'MintForge',
    shortTagline: 'Tokenized treasury settlement & RWA yield indexing (Sample Record)',
    category: 'RWA',
    network: 'Multi-chain',
    provenance: 'VERIFIED',
    checkedAtUtc: '2026-12-11T04:10:00Z',
    totalRaiseDisplay: '$18.5M (Sample)',
    followersDisplay: '120K+',
    estimatedDeadline: 'Ends in ~25 days (Est.)',
    overview:
      'Example of a verified-provenance blueprint record with explicit audit trail links, methodology disclosure, and conservative risk warnings.',
    keyFeatures: [
      'Published smart contract audit summaries with commit hashes',
      'Clear participant documentation without mandatory token approvals',
      'Transparent points formula published by maintainers',
    ],
    officialUrl: 'https://example.org/mintforge-demo',
    docsUrl: 'https://example.org/mintforge-docs-demo',
    opportunityScore: {
      value: 71,
      directionNote: '0 = low observed opportunity, 100 = high observed opportunity',
      methodologyVersion: 'v1.1-transparent',
      dataCoveragePercent: 91,
      confidenceLevel: 'HIGH',
      evidenceLinks: [
        {
          label: 'Sample Verified Docs Portal',
          url: 'https://example.org/mintforge-docs-demo',
          checkedAtUtc: '2026-12-11T04:10:00Z',
        },
      ],
      lastUpdatedUtc: '2026-12-11T04:10:00Z',
    },
    riskScore: {
      value: 28,
      directionNote: '0 = lower observed risk, 100 = higher observed risk',
      methodologyVersion: 'v1.1-transparent',
      dataCoveragePercent: 88,
      confidenceLevel: 'HIGH',
      evidenceLinks: [
        {
          label: 'Sample Smart Contract Audit PDF',
          url: 'https://example.org/mintforge-audit-demo',
          checkedAtUtc: '2026-12-11T04:10:00Z',
        },
      ],
      lastUpdatedUtc: '2026-12-11T04:10:00Z',
    },
    suggestedTasks: [
      { id: 't-mf-1', title: 'Inspect MintForge published audit report', xp: 25, requiresOnChainTx: false },
      { id: 't-mf-2', title: 'Track weekly governance participation dates', xp: 15, requiresOnChainTx: false },
    ],
    communityNotes: 'Maintains high evidence coverage across primary documentation.',
  },
  {
    id: 'zenith-mesh',
    name: 'Zenith Protocol',
    shortTagline: 'Cross-chain liquidity router pending independent review (Sample)',
    category: 'Cross-chain',
    network: 'Arbitrum / Base',
    provenance: 'UNVERIFIED',
    checkedAtUtc: '2026-12-09T11:00:00Z',
    totalRaiseDisplay: null,
    followersDisplay: null,
    estimatedDeadline: null,
    overview:
      'Demonstrates the strict "Insufficient data" guard: because primary evidence coverage is below threshold (28%), CHVerse refuses to invent a numeric Opportunity or Risk score.',
    keyFeatures: [
      'Early community rumor without verified primary repository',
      'Missing funding, team, and smart-contract verification data',
      'Blocked from numeric scoring until verifiable sources exist',
    ],
    officialUrl: 'https://example.org/zenith-unverified-demo',
    docsUrl: 'https://example.org/zenith-docs-demo',
    opportunityScore: {
      value: null,
      directionNote: '0 = low observed opportunity, 100 = high observed opportunity',
      methodologyVersion: 'v1.1-transparent',
      dataCoveragePercent: 28,
      confidenceLevel: 'LOW',
      evidenceLinks: [],
      lastUpdatedUtc: '2026-12-09T11:00:00Z',
    },
    riskScore: {
      value: null,
      directionNote: '0 = lower observed risk, 100 = higher observed risk',
      methodologyVersion: 'v1.1-transparent',
      dataCoveragePercent: 22,
      confidenceLevel: 'LOW',
      evidenceLinks: [],
      lastUpdatedUtc: '2026-12-09T11:00:00Z',
    },
    suggestedTasks: [
      { id: 't-zen-1', title: 'Wait for primary domain & audit verification before engaging', xp: 10, requiresOnChainTx: false },
    ],
    communityNotes: 'Shows "Insufficient data" instead of fabricated scores.',
  },
  {
    id: 'aether-depin',
    name: 'Aether Compute',
    shortTagline: 'Distributed inference node telemetry network (Stale Sample)',
    category: 'AI / DePIN',
    network: 'Solana / DePIN',
    provenance: 'STALE',
    checkedAtUtc: '2026-10-15T08:30:00Z',
    totalRaiseDisplay: '$12M (Old Round)',
    followersDisplay: '98K+',
    estimatedDeadline: 'Freshness window expired',
    overview:
      'Illustrates the STALE provenance state: sources were checked over 45 days ago and have not been re-confirmed within the freshness window.',
    keyFeatures: [
      'Previously documented testnet campaign from October 2026',
      'Requires manual re-verification before active farming',
      'Clearly flagged as STALE across cards and reports',
    ],
    officialUrl: 'https://example.org/aether-stale-demo',
    docsUrl: 'https://example.org/aether-docs-demo',
    opportunityScore: {
      value: 54,
      directionNote: '0 = low observed opportunity, 100 = high observed opportunity',
      methodologyVersion: 'v1.1-transparent',
      dataCoveragePercent: 52,
      confidenceLevel: 'LOW',
      evidenceLinks: [
        {
          label: 'Archived October Campaign Post',
          url: 'https://example.org/aether-archive-demo',
          checkedAtUtc: '2026-10-15T08:30:00Z',
        },
      ],
      lastUpdatedUtc: '2026-10-15T08:30:00Z',
    },
    riskScore: {
      value: 61,
      directionNote: '0 = lower observed risk, 100 = higher observed risk',
      methodologyVersion: 'v1.1-transparent',
      dataCoveragePercent: 48,
      confidenceLevel: 'LOW',
      evidenceLinks: [],
      lastUpdatedUtc: '2026-10-15T08:30:00Z',
    },
    suggestedTasks: [
      { id: 't-aet-1', title: 'Verify whether Season 2 endpoints are still active', xp: 15, requiresOnChainTx: false },
    ],
    communityNotes: 'Outside freshness window — re-verification recommended.',
  },
];

export const DEFAULT_TASKS: TaskItem[] = [
  {
    id: 'task-1',
    projectId: 'nova-network',
    projectName: 'Nova Network',
    title: 'Review Nova official docs & verify contract checksums',
    xp: 20,
    completed: true,
    dueLabel: 'Today',
    createdAtUtc: '2026-12-11T04:00:00Z',
  },
  {
    id: 'task-2',
    projectId: 'mintforge-rwa',
    projectName: 'MintForge',
    title: 'Inspect MintForge published smart contract audit summary',
    xp: 25,
    completed: true,
    dueLabel: 'Today',
    createdAtUtc: '2026-12-11T04:30:00Z',
  },
  {
    id: 'task-3',
    projectId: 'orbit-layer',
    projectName: 'Orbit Layer',
    title: 'Verify Orbit Layer official GitHub & governance snapshot URL',
    xp: 20,
    completed: false,
    dueLabel: 'This week',
    createdAtUtc: '2026-12-11T05:00:00Z',
  },
  {
    id: 'task-4',
    projectId: 'nova-network',
    projectName: 'Nova Network',
    title: 'Log testnet feedback submission in personal tracker',
    xp: 30,
    completed: false,
    dueLabel: 'Tomorrow',
    createdAtUtc: '2026-12-11T05:15:00Z',
  },
];

export const DEFAULT_TRACKER_ENTRIES: TrackerEntry[] = [
  {
    id: 'trk-1',
    projectId: 'nova-network',
    projectName: 'Nova Network',
    network: 'Modular L1',
    status: 'Farming',
    progressPercent: 75,
    endsInLabel: 'Est. Q1 2027',
    notes: 'Completed initial docs review; monitoring governance forum.',
    updatedAtUtc: '2026-12-11T05:30:00Z',
  },
  {
    id: 'trk-2',
    projectId: 'orbit-layer',
    projectName: 'Orbit Layer',
    network: 'Ethereum L2',
    status: 'Researching',
    progressPercent: 45,
    endsInLabel: null,
    notes: 'Awaiting disclosed funding details before deeper participation.',
    updatedAtUtc: '2026-12-10T18:20:00Z',
  },
  {
    id: 'trk-3',
    projectId: 'mintforge-rwa',
    projectName: 'MintForge',
    network: 'Multi-chain',
    status: 'Snapshot',
    progressPercent: 90,
    endsInLabel: 'Est. 25 days',
    notes: 'Audit reviewed. Waiting for official claim portal announcement.',
    updatedAtUtc: '2026-12-11T04:10:00Z',
  },
];

export const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    category: 'System',
    title: 'Android 17 Material You Engine Active',
    message: 'Dynamic tonal palette generation and adaptive layout sizing are enabled.',
    timestampLabel: 'Just now',
    read: false,
  },
  {
    id: 'notif-2',
    category: 'Airdrop',
    title: 'Demo Mode Dataset Active',
    message: 'Sample records (Nova Network, Orbit Layer, MintForge) are isolated under Demo Mode.',
    timestampLabel: '2h ago',
    read: false,
  },
  {
    id: 'notif-3',
    category: 'Updates',
    title: 'Freshness Alert: Aether Compute Marked STALE',
    message: 'Source check exceeded the 30-day freshness window; manual review recommended.',
    timestampLabel: '1d ago',
    read: true,
  },
];

export const DEFAULT_REWARDS: RewardEvent[] = [
  { id: 'rw-1', title: 'Docs Verification Bonus (Nova Network)', timestampLabel: 'Today · 09:12', xpDelta: 20, source: 'Task' },
  { id: 'rw-2', title: 'Audit Read Milestone (MintForge)', timestampLabel: 'Today · 08:30', xpDelta: 25, source: 'Research' },
  { id: 'rw-3', title: 'Daily Researcher Check-in', timestampLabel: 'Yesterday', xpDelta: 15, source: 'Check-in' },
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
        warningReason: 'Non-HTTPS URL blocked by CHVerse security policy.',
      };
    }
    return {
      valid: true,
      isHttps: true,
      hostname: parsed.hostname,
      warningReason: isDemoPlaceholder
        ? 'This is an illustrative Demo Mode placeholder URL (example.org).'
        : 'External links are untrusted input. Verify the domain matches official announcements before connecting any external wallet.',
    };
  } catch {
    return {
      valid: false,
      isHttps: false,
      hostname: 'invalid-url',
      warningReason: 'Malformed URL cannot be opened.',
    };
  }
}

export function formatUtcTimestamp(iso: string | null): string {
  if (!iso) return 'Unknown';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}
