import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import {
  AIRDROPS_IO_CATALOG,
  AIRDROPS_IO_SEED_SOURCES,
} from '../src/data/airdropsIoSeed';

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
  description?: string;
  actionUrl?: string;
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

const SEED_AIRDROPS: AirdropRecord[] = AIRDROPS_IO_CATALOG.map(
  ({ effectiveActionUrl: _effectiveActionUrl, hasDevReferral: _hasDevReferral, ...rest }) => rest,
);

const SEED_SOURCES: CustomSourceRecord[] = AIRDROPS_IO_SEED_SOURCES;

export function mergeCatalogSeedIntoDb(db: ChverseDatabase): boolean {
  let changed = false;
  const seedById = new Map(SEED_AIRDROPS.map((item) => [item.id, item]));
  const existingById = new Map(db.airdrops.map((item) => [item.id, item]));

  for (let i = 0; i < db.airdrops.length; i += 1) {
    const existing = db.airdrops[i];
    const seed = seedById.get(existing.id);
    if (seed) {
      const needsRichEnrichment =
        !existing.sourceListingUrl ||
        !Array.isArray(existing.stepByStepGuide) ||
        existing.stepByStepGuide.length === 0 ||
        existing.tasksTemplate.some((t) => !t.description);
      if (needsRichEnrichment) {
        db.airdrops[i] = {
          ...seed,
          devReferralUrl: existing.devReferralUrl ?? seed.devReferralUrl,
          checkedAtUtc: existing.checkedAtUtc || seed.checkedAtUtc,
        };
        changed = true;
      }
    }
  }

  // Prepend newly introduced airdrops.io entries that are not yet in db.airdrops
  const toPrepend: AirdropRecord[] = [];
  for (const seed of SEED_AIRDROPS) {
    if (!existingById.has(seed.id)) {
      toPrepend.push(seed);
      changed = true;
    }
  }
  if (toPrepend.length > 0) {
    db.airdrops = [...toPrepend, ...db.airdrops];
  }

  for (const src of SEED_SOURCES) {
    if (!db.customSources.some((s) => s.id === src.id || s.url === src.url)) {
      db.customSources.unshift(src);
      changed = true;
    }
  }

  if (changed) {
    const passed = db.airdrops.filter((d) => d.screeningStatus === 'PASSED');
    db.workerState = {
      ...db.workerState,
      processedCount: db.airdrops.length,
      passedCount: passed.length,
      escalatedPassedCount: passed.filter((d) => d.socialEscalation.triggered).length,
      watchCount: db.airdrops.filter((d) => d.screeningStatus === 'WATCH').length,
      rejectedCount: db.airdrops.filter((d) => d.screeningStatus === 'REJECTED').length,
    };
  }

  return changed;
}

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
      if (mergeCatalogSeedIntoDb(memoryDb)) {
        fs.writeFileSync(DB_PATH, JSON.stringify(memoryDb, null, 2), 'utf8');
      }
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
