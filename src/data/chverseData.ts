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
}

export interface RewardEvent {
  id: string;
  title: string;
  timestampLabel: string;
  xpDelta: number;
  source: 'Task' | 'Check-in' | 'Research';
}

export interface ChvAiResponsePayload {
  summary: string;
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

export const OFFICIAL_COMMUNITY_LINKS = [
  {
    id: 'tg-channel',
    name: 'CHVerse Official Telegram Channel',
    handle: 't.me/CHVerse',
    description: 'Announcements, checkpoint updates, and verified product releases.',
    url: 'https://t.me/CHVerse',
  },
  {
    id: 'tg-group',
    name: 'CHVerse Community Chat',
    handle: 't.me/CHVerse_Chat',
    description: 'Open discussion with fellow airdrop researchers and testers.',
    url: 'https://t.me/CHVerse_Chat',
  },
  {
    id: 'owner-portfolio',
    name: 'Creator & Owner Portfolio',
    handle: 'itsmefsw-portfolio.ai.studio',
    description: 'Product architecture portfolio and verified builder links.',
    url: 'https://itsmefsw-portfolio.ai.studio/',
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
