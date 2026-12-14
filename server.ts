import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { getAddress, verifyMessage } from 'ethers';
import {
  AirdropCategory,
  AirdropRecord,
  CustomSourceType,
  getDbSnapshot,
  hashAdminPin,
  mutateDb,
  verifyAdminPinHash,
  WalletType,
  WorkStatus,
} from './server/db';
import {
  inspectTargetInput,
  runDiscoveryPipeline,
  runManualAirdropAudit,
} from './server/chvaiEngine';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function readPackageVersion(): string {
  try {
    const pkgPath = path.resolve(process.cwd(), 'package.json');
    const parsed = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as { version?: string };
    return String(parsed.version || '0.1.0-beta').trim().replace(/^v/i, '');
  } catch {
    return '0.1.0-beta';
  }
}

const CURRENT_APP_VERSION = readPackageVersion();
const REPO_SLUG = 'itsmeferry/chverse-drops';

function getHmacSecret(): Buffer {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16) {
    return Buffer.from(process.env.SESSION_SECRET.trim(), 'utf8');
  }
  const secretDir = path.resolve(process.cwd(), 'data');
  const secretFile = path.join(secretDir, '.hmac-secret');
  fs.mkdirSync(secretDir, { recursive: true });
  if (fs.existsSync(secretFile)) {
    const existing = fs.readFileSync(secretFile, 'utf8').trim();
    if (existing.length >= 32) {
      return Buffer.from(existing, 'hex');
    }
  }
  const generated = crypto.randomBytes(32);
  fs.writeFileSync(secretFile, generated.toString('hex'), { mode: 0o600 });
  return generated;
}

const HMAC_SECRET = getHmacSecret();

interface SignedTokenPayload {
  sub: string;
  role: 'wallet' | 'admin';
  walletType?: WalletType;
  exp: number;
}

function signToken(payload: SignedTokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', HMAC_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string, expectedRole: 'wallet' | 'admin'): SignedTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', HMAC_SECRET).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SignedTokenPayload;
    if (payload.role !== expectedRole) return null;
    if (typeof payload.exp !== 'number' || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice('Bearer '.length).trim() || null;
}

interface AuthedRequest extends Request {
  walletAddress?: string;
  walletType?: WalletType;
}

function requireWalletAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Wallet authentication required.' });
    return;
  }
  const payload = verifyToken(token, 'wallet');
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired wallet session token.' });
    return;
  }
  req.walletAddress = payload.sub;
  req.walletType = payload.walletType ?? 'external';
  next();
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Admin authorization required.' });
    return;
  }
  const payload = verifyToken(token, 'admin');
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

const nonceStore = new Map<string, { nonce: string; message: string; expiresAt: number }>();

function cleanupExpiredNonces() {
  const now = Date.now();
  for (const [key, entry] of nonceStore.entries()) {
    if (now > entry.expiresAt) nonceStore.delete(key);
  }
}

function isAllowedCorsOrigin(origin: string | undefined): boolean {
  if (!origin) return false;
  const normalized = origin.trim();
  const staticAllowed = new Set([
    'https://localhost',
    'http://localhost',
    'capacitor://localhost',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);
  if (staticAllowed.has(normalized)) return true;

  const configuredAppUrl = (process.env.APP_URL ?? '').trim().replace(/\/+$/, '');
  if (configuredAppUrl && normalized === configuredAppUrl) return true;

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'https:' && parsed.hostname.endsWith('.run.app')) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function formatDropForPublic(drop: AirdropRecord) {
  const effectiveActionUrl =
    drop.devReferralUrl && drop.devReferralUrl.startsWith('https://')
      ? drop.devReferralUrl
      : drop.websiteUrl;
  return {
    ...drop,
    effectiveActionUrl,
    hasDevReferral: Boolean(drop.devReferralUrl),
  };
}

// SemVer parser implementing global # Standar Aturan Versi APK: alpha < beta < rc < stable
function parseSemver(raw: string) {
  const cleaned = raw.trim().replace(/^v/i, '');
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc))?$/i.exec(cleaned);
  if (!m) return null;
  const suffix = m[4]?.toLowerCase();
  const stageRank = suffix === 'alpha' ? 0 : suffix === 'beta' ? 1 : suffix === 'rc' ? 2 : 3;
  const channel =
    suffix === 'alpha'
      ? 'Alpha'
      : suffix === 'beta'
        ? 'Beta'
        : suffix === 'rc'
          ? 'RC'
          : 'Release';
  return {
    version: cleaned,
    stageRank,
    channel,
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
  };
}

function compareSemver(a: string, b: string) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa && !pb) return 0;
  if (!pa) return -1;
  if (!pb) return 1;
  if (pa.major !== pb.major) return pa.major - pb.major;
  if (pa.minor !== pb.minor) return pa.minor - pb.minor;
  if (pa.patch !== pb.patch) return pa.patch - pb.patch;
  return pa.stageRank - pb.stageRank;
}

function extractChangelogBullets(body: string | undefined): string[] {
  const defaultBullets = [
    'Wallet Auth Gate wajib (Connect Wallet SIWE & Create Non-Custodial In-App Wallet terenkripsi PIN).',
    'CHVAi 8-Agent Autonomous Pipeline + Evaluasi 2-Tahap (Data Utama → Eskalasi Sosial Otomatis) & Manual Auditor.',
    'My Work terpadu per alamat wallet dengan Proactive Reminders dari CHV-Track & Developer Console terlindungi.',
  ];
  if (!body) return defaultBullets;
  const ignoredPrefixes = [
    'signed release apk',
    'debug apk',
    'commit:',
    'changelog:',
    'sha-256',
    'package id',
    'build:',
  ];
  const bullets = body
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^[-*•]\s+/.test(line))
    .map((line) => line.replace(/^[-*•]\s+/, '').replace(/`/g, '').trim())
    .filter((line) => {
      if (!line) return false;
      const lower = line.toLowerCase();
      return !ignoredPrefixes.some((prefix) => lower.startsWith(prefix));
    })
    .slice(0, 4);
  return bullets.length > 0 ? bullets : defaultBullets;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Secure origin-allowlist CORS (never Access-Control-Allow-Origin: * on authenticated routes)
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && isAllowedCorsOrigin(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Accept,Authorization');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      version: CURRENT_APP_VERSION,
      timestampUtc: new Date().toISOString(),
    });
  });

  const docsDir = path.resolve(process.cwd(), 'docs');
  const referencePreviewDir = path.resolve(process.cwd(), 'reference/preview');
  if (fs.existsSync(docsDir)) app.use('/docs', express.static(docsDir));
  if (fs.existsSync(referencePreviewDir)) app.use('/reference/preview', express.static(referencePreviewDir));

  /* ------------------------------------------------------------------------ */
  /* 1. Wallet Auth Routes (SIWE Nonce Challenge + EIP-191 Verify)            */
  /* ------------------------------------------------------------------------ */
  app.post('/api/auth/nonce', (req, res) => {
    cleanupExpiredNonces();
    const rawAddr = typeof req.body?.walletAddress === 'string' ? req.body.walletAddress.trim() : '';
    let checksumAddr = '';
    try {
      checksumAddr = getAddress(rawAddr);
    } catch {
      res.status(400).json({ error: 'Format alamat wallet EVM tidak valid.' });
      return;
    }

    const nonce = crypto.randomBytes(16).toString('hex');
    const issuedAt = new Date().toISOString();
    const message = [
      'CHVerse Drops V2 Authentication',
      `Wallet: ${checksumAddr}`,
      `Nonce: ${nonce}`,
      `Issued At: ${issuedAt}`,
      'Statement: Sign this message to authenticate your non-custodial CHVerse Drops session. No gas fee or asset transfer.',
    ].join('\n');

    nonceStore.set(checksumAddr.toLowerCase(), {
      nonce,
      message,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    res.json({ walletAddress: checksumAddr, nonce, message });
  });

  app.post('/api/auth/verify', async (req, res) => {
    cleanupExpiredNonces();
    const rawAddr = typeof req.body?.walletAddress === 'string' ? req.body.walletAddress.trim() : '';
    const signature = typeof req.body?.signature === 'string' ? req.body.signature.trim() : '';
    const walletType: WalletType = req.body?.walletType === 'in_app' ? 'in_app' : 'external';

    let checksumAddr = '';
    try {
      checksumAddr = getAddress(rawAddr);
    } catch {
      res.status(400).json({ error: 'Alamat wallet tidak valid.' });
      return;
    }
    if (!signature) {
      res.status(400).json({ error: 'Signature wallet wajib disertakan.' });
      return;
    }

    const key = checksumAddr.toLowerCase();
    const challenge = nonceStore.get(key);
    if (!challenge || Date.now() > challenge.expiresAt) {
      res.status(401).json({ error: 'Nonce kadaluarsa atau tidak ditemukan. Ulangi autentikasi.' });
      return;
    }

    let recovered = '';
    try {
      recovered = getAddress(verifyMessage(challenge.message, signature));
    } catch {
      res.status(401).json({ error: 'Verifikasi tanda tangan kriptografi gagal.' });
      return;
    }

    if (recovered.toLowerCase() !== key) {
      res.status(401).json({ error: 'Signature tidak cocok dengan alamat wallet.' });
      return;
    }

    nonceStore.delete(key);
    const nowIso = new Date().toISOString();

    await mutateDb((db) => {
      const existing = db.usersWallets.find((w) => w.walletAddress.toLowerCase() === key);
      if (existing) {
        existing.lastLoginAtUtc = nowIso;
        existing.walletType = walletType;
      } else {
        db.usersWallets.push({
          id: `usr-${crypto.randomBytes(4).toString('hex')}`,
          walletAddress: checksumAddr,
          walletType,
          createdAtUtc: nowIso,
          lastLoginAtUtc: nowIso,
        });
      }
    });

    const sessionToken = signToken({
      sub: checksumAddr,
      role: 'wallet',
      walletType,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      walletAddress: checksumAddr,
      walletType,
      sessionToken,
      authenticatedAtUtc: nowIso,
    });
  });

  // Direct Developer Access (bypass wallet creation/connection using server-verified Admin PIN)
  app.post('/api/auth/dev-login', async (req, res) => {
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    const setupIfUnset = req.body?.setupIfUnset === true;
    if (!pin) {
      res.status(400).json({ error: 'Masukkan PIN Developer terlebih dahulu.' });
      return;
    }

    const envPin = (process.env.ADMIN_SECRET_PIN ?? '').trim();
    const snapshot = getDbSnapshot();
    const hasConfiguredPin = Boolean(envPin) || Boolean(snapshot.adminConfig.pinHash);

    if (!hasConfiguredPin) {
      if (!setupIfUnset || !/^\d{6,12}$/.test(pin)) {
        res.status(400).json({
          error: 'PIN Developer belum diatur. Buat PIN baru 6–12 digit angka terlebih dahulu.',
        });
        return;
      }
      const claimed = await mutateDb((db) => {
        if (db.adminConfig.pinHash) return false;
        const { hash, salt } = hashAdminPin(pin);
        db.adminConfig = {
          pinHash: hash,
          pinSalt: salt,
          updatedAtUtc: new Date().toISOString(),
        };
        return true;
      });
      if (!claimed) {
        res.status(409).json({ error: 'PIN Developer sudah pernah dibuat. Silakan login.' });
        return;
      }
    } else {
      let valid = false;
      if (envPin) {
        const a = Buffer.from(pin, 'utf8');
        const b = Buffer.from(envPin, 'utf8');
        valid = a.length === b.length && crypto.timingSafeEqual(a, b);
      } else if (snapshot.adminConfig.pinHash && snapshot.adminConfig.pinSalt) {
        valid = verifyAdminPinHash(pin, snapshot.adminConfig.pinSalt, snapshot.adminConfig.pinHash);
      }
      if (!valid) {
        res.status(401).json({ error: 'PIN Developer salah.' });
        return;
      }
    }

    // Checksummed deterministic developer workspace EVM identifier
    const devAddress = getAddress('0x43485665727365446576436f6e736f6c65303030');
    const nowIso = new Date().toISOString();

    await mutateDb((db) => {
      const existing = db.usersWallets.find(
        (w) => w.walletAddress.toLowerCase() === devAddress.toLowerCase(),
      );
      if (existing) {
        existing.lastLoginAtUtc = nowIso;
        existing.walletType = 'developer';
      } else {
        db.usersWallets.push({
          id: `dev-${crypto.randomBytes(4).toString('hex')}`,
          walletAddress: devAddress,
          walletType: 'developer',
          createdAtUtc: nowIso,
          lastLoginAtUtc: nowIso,
        });
      }
    });

    const sessionToken = signToken({
      sub: devAddress,
      role: 'wallet',
      walletType: 'developer',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    const adminToken = signToken({
      sub: 'dev-console-admin',
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });

    res.json({
      walletAddress: devAddress,
      walletType: 'developer',
      sessionToken,
      adminToken,
      authenticatedAtUtc: nowIso,
    });
  });

  /* ------------------------------------------------------------------------ */
  /* 2. Curated Drops Feed (PASSED-only on main feed + Dev Referral priority) */
  /* ------------------------------------------------------------------------ */
  app.get('/api/drops', (req, res) => {
    const db = getDbSnapshot();
    const categoryFilter = typeof req.query.category === 'string' ? req.query.category.trim() : 'All';
    const searchQuery = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    // Strict screening rule: public Drops feed ONLY exposes screeningStatus === 'PASSED'
    const passedDrops = db.airdrops
      .filter((d) => d.screeningStatus === 'PASSED')
      .filter((d) => (categoryFilter === 'All' ? true : d.category === categoryFilter))
      .filter((d) =>
        searchQuery
          ? d.name.toLowerCase().includes(searchQuery) ||
            d.chain.toLowerCase().includes(searchQuery) ||
            d.category.toLowerCase().includes(searchQuery) ||
            (d.tokenTicker ?? '').toLowerCase().includes(searchQuery) ||
            (d.campaignType ?? '').toLowerCase().includes(searchQuery) ||
            (d.rewardEstimate ?? '').toLowerCase().includes(searchQuery) ||
            d.shortTagline.toLowerCase().includes(searchQuery) ||
            d.backers.some((b) => b.toLowerCase().includes(searchQuery)) ||
            (d.requirements ?? []).some((r) => r.toLowerCase().includes(searchQuery))
          : true,
      )
      .map(formatDropForPublic);

    res.json({
      drops: passedDrops,
      workerState: db.workerState,
    });
  });

  app.get('/api/drops/:id', (req, res) => {
    const db = getDbSnapshot();
    const drop = db.airdrops.find((d) => d.id === req.params.id || d.slug === req.params.id);
    if (!drop || drop.screeningStatus !== 'PASSED') {
      res.status(404).json({ error: 'Airdrop tidak ditemukan atau tidak lolos screening CHVAi.' });
      return;
    }
    res.json({ drop: formatDropForPublic(drop) });
  });

  /* ------------------------------------------------------------------------ */
  /* 3. CHVAi 8-Agent Manual Audit & Background Discovery Worker              */
  /* ------------------------------------------------------------------------ */
  app.post('/api/chvai/audit', async (req: AuthedRequest, res) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!query || query.length < 2) {
      res.status(400).json({ error: 'Masukkan link URL, nama proyek, atau alamat smart contract.' });
      return;
    }

    const token = extractBearerToken(req);
    const verified = token ? verifyToken(token, 'wallet') : null;
    const walletAddress = verified?.sub ?? 'anonymous-researcher';

    try {
      const result = await runManualAirdropAudit(query, walletAddress);
      res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Manual audit gagal diproses.';
      res.status(502).json({ error: msg });
    }
  });

  app.get('/api/chvai/worker/status', (_req, res) => {
    const db = getDbSnapshot();
    res.json({
      workerState: db.workerState,
      activeSourcesCount: db.customSources.filter((s) => s.isActive).length,
    });
  });

  app.post('/api/chvai/worker/run', async (_req, res) => {
    try {
      const summary = await runDiscoveryPipeline('manual');
      res.json(summary);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Worker scan failed.' });
    }
  });

  app.post('/api/chvai/sync-airdrops-io', async (_req, res) => {
    try {
      const summary = await runDiscoveryPipeline('manual');
      const db = getDbSnapshot();
      res.json({
        ...summary,
        drops: db.airdrops
          .filter((d) => d.screeningStatus === 'PASSED')
          .map(formatDropForPublic),
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Sinkronisasi airdrops.io gagal diproses.',
      });
    }
  });

  // Backwards-compatible alias for `/api/chvai`
  app.post('/api/chvai', async (req: AuthedRequest, res) => {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!query) {
      res.status(400).json({ error: 'Query text is required.' });
      return;
    }
    const result = await runManualAirdropAudit(query, req.walletAddress ?? 'guest');
    res.json(result);
  });

  /* ------------------------------------------------------------------------ */
  /* 4. My Work & CHV-Track Proactive Reminders (Per-Wallet Authenticated)     */
  /* ------------------------------------------------------------------------ */
  app.get('/api/work', requireWalletAuth, (req: AuthedRequest, res) => {
    const wallet = req.walletAddress!;
    const db = getDbSnapshot();
    const works = db.userWorkProgress
      .filter((w) => w.walletAddress.toLowerCase() === wallet.toLowerCase())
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

    const reminders = db.reminders.filter(
      (r) => r.walletAddress.toLowerCase() === wallet.toLowerCase(),
    );

    res.json({ works, reminders });
  });

  app.post('/api/work/add', requireWalletAuth, async (req: AuthedRequest, res) => {
    const wallet = req.walletAddress!;
    const airdropId = typeof req.body?.airdropId === 'string' ? req.body.airdropId.trim() : '';
    const customDrop = req.body?.customDrop as
      | {
          name: string;
          chain?: string;
          category?: AirdropCategory;
          websiteUrl?: string;
          snapshotWindow?: string | null;
          tasksTemplate?: Array<{ title: string; xp?: number; frequency?: 'once' | 'daily' | 'weekly' }>;
        }
      | undefined;

    const nowIso = new Date().toISOString();

    const created = await mutateDb((db) => {
      const dbDrop = airdropId ? db.airdrops.find((d) => d.id === airdropId) : undefined;
      const targetId = dbDrop?.id || airdropId || `custom-${crypto.randomBytes(4).toString('hex')}`;
      const existing = db.userWorkProgress.find(
        (w) => w.walletAddress.toLowerCase() === wallet.toLowerCase() && w.airdropId === targetId,
      );
      if (existing) return existing;

      if (dbDrop && dbDrop.screeningStatus === 'REJECTED') {
        throw new Error('Airdrop berisiko tinggi (REJECTED) tidak dapat ditambahkan ke My Work.');
      }

      const name = dbDrop?.name || customDrop?.name?.trim() || 'Custom Airdrop Research';
      const chain = dbDrop?.chain || customDrop?.chain?.trim() || 'Multi-chain';
      const category: AirdropCategory = dbDrop?.category || customDrop?.category || 'Testnet';
      const websiteUrl =
        dbDrop?.websiteUrl ||
        (customDrop?.websiteUrl && inspectTargetInput(customDrop.websiteUrl).safe
          ? customDrop.websiteUrl
          : 'https://example.org/custom-audit');
      const tasksSource = dbDrop?.tasksTemplate ?? customDrop?.tasksTemplate ?? [
        {
          id: `${targetId}-t1`,
          title: `Verifikasi domain resmi & pengumuman ${name}`,
          description: `Kunjungi portal resmi ${name} dan pastikan domain HTTPS valid sebelum interaksi wallet.`,
          actionUrl: websiteUrl,
          xp: 20,
          frequency: 'once' as const,
        },
      ];

      const record = {
        id: `wrk-${crypto.randomBytes(5).toString('hex')}`,
        walletAddress: wallet,
        airdropId: targetId,
        airdropName: name,
        chain,
        category,
        websiteUrl,
        devReferralUrl: dbDrop?.devReferralUrl ?? null,
        snapshotWindow: dbDrop?.snapshotWindow ?? customDrop?.snapshotWindow ?? 'Belum dikonfirmasi',
        status: 'Farming' as WorkStatus,
        tasks: tasksSource.map((t, i) => ({
          id: `${targetId}-task-${i}-${Date.now()}`,
          title: String(t.title),
          description: 'description' in t && typeof t.description === 'string' ? t.description : undefined,
          actionUrl: 'actionUrl' in t && typeof t.actionUrl === 'string' ? t.actionUrl : undefined,
          xp: Number(t.xp ?? 20),
          frequency: (t.frequency === 'daily' || t.frequency === 'weekly' ? t.frequency : 'once') as
            | 'once'
            | 'daily'
            | 'weekly',
          completed: false,
          completedAtUtc: null,
        })),
        notes: dbDrop ? `Ditambahkan dari feed kurasi CHVAi (${dbDrop.sourceLabel}).` : 'Ditambahkan dari CHVAi Manual Audit.',
        txHash: '',
        lastInteractionAtUtc: nowIso,
        updatedAtUtc: nowIso,
      };

      db.userWorkProgress.unshift(record);

      // Generate initial proactive CHV-Track reminder
      const hasDaily = record.tasks.some((t) => t.frequency === 'daily');
      db.reminders.unshift({
        id: `rem-${crypto.randomBytes(4).toString('hex')}`,
        walletAddress: wallet,
        airdropId: targetId,
        airdropName: name,
        reminderType: hasDaily ? 'daily' : 'update',
        priority: hasDaily ? 'high' : 'normal',
        message: hasDaily
          ? `CHV-Track aktif untuk ${name}: checklist harian & progres wallet kamu akan dipantau otomatis.`
          : `CHV-Track mulai memantau pembaruan snapshot & task baru untuk ${name}.`,
        dueAtUtc: nowIso,
        isRead: false,
        createdAtUtc: nowIso,
      });

      return record;
    }).catch((err: unknown) => {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menambah airdrop.' });
      return null;
    });

    if (created) {
      res.json({ work: created });
    }
  });

  app.post('/api/work/toggle-task', requireWalletAuth, async (req: AuthedRequest, res) => {
    const wallet = req.walletAddress!;
    const workId = typeof req.body?.workId === 'string' ? req.body.workId.trim() : '';
    const taskId = typeof req.body?.taskId === 'string' ? req.body.taskId.trim() : '';
    if (!workId || !taskId) {
      res.status(400).json({ error: 'workId dan taskId wajib diisi.' });
      return;
    }

    const updated = await mutateDb((db) => {
      const work = db.userWorkProgress.find(
        (w) => w.id === workId && w.walletAddress.toLowerCase() === wallet.toLowerCase(),
      );
      if (!work) return null;
      const nowIso = new Date().toISOString();
      work.tasks = work.tasks.map((t) =>
        t.id === taskId
          ? { ...t, completed: !t.completed, completedAtUtc: !t.completed ? nowIso : null }
          : t,
      );
      work.lastInteractionAtUtc = nowIso;
      work.updatedAtUtc = nowIso;
      return work;
    });

    if (!updated) {
      res.status(404).json({ error: 'Item My Work tidak ditemukan.' });
      return;
    }
    res.json({ work: updated });
  });

  app.patch('/api/work/:workId', requireWalletAuth, async (req: AuthedRequest, res) => {
    const wallet = req.walletAddress!;
    const workId = req.params.workId;
    const status = req.body?.status as WorkStatus | undefined;
    const notes = typeof req.body?.notes === 'string' ? req.body.notes : undefined;
    const txHash = typeof req.body?.txHash === 'string' ? req.body.txHash.trim() : undefined;
    const newTaskTitle = typeof req.body?.newTaskTitle === 'string' ? req.body.newTaskTitle.trim() : undefined;

    const allowedStatuses: WorkStatus[] = ['Researching', 'Farming', 'Snapshot', 'Claimable', 'Closed'];
    const nowIso = new Date().toISOString();

    const updated = await mutateDb((db) => {
      const work = db.userWorkProgress.find(
        (w) => w.id === workId && w.walletAddress.toLowerCase() === wallet.toLowerCase(),
      );
      if (!work) return null;
      if (status && allowedStatuses.includes(status)) work.status = status;
      if (notes !== undefined) work.notes = notes;
      if (txHash !== undefined) work.txHash = txHash;
      if (newTaskTitle) {
        work.tasks.push({
          id: `custom-${crypto.randomBytes(3).toString('hex')}`,
          title: newTaskTitle,
          xp: 15,
          frequency: 'once',
          completed: false,
          completedAtUtc: null,
          isCustom: true,
        });
      }
      work.lastInteractionAtUtc = nowIso;
      work.updatedAtUtc = nowIso;
      return work;
    });

    if (!updated) {
      res.status(404).json({ error: 'Item My Work tidak ditemukan.' });
      return;
    }
    res.json({ work: updated });
  });

  app.delete('/api/work/:workId', requireWalletAuth, async (req: AuthedRequest, res) => {
    const wallet = req.walletAddress!;
    const workId = req.params.workId;
    const removed = await mutateDb((db) => {
      const before = db.userWorkProgress.length;
      db.userWorkProgress = db.userWorkProgress.filter(
        (w) => !(w.id === workId && w.walletAddress.toLowerCase() === wallet.toLowerCase()),
      );
      return db.userWorkProgress.length < before;
    });
    res.json({ removed });
  });

  app.get('/api/reminders', requireWalletAuth, (req: AuthedRequest, res) => {
    const wallet = req.walletAddress!;
    const db = getDbSnapshot();
    const reminders = db.reminders.filter(
      (r) => r.walletAddress.toLowerCase() === wallet.toLowerCase(),
    );
    res.json({ reminders });
  });

  app.post('/api/reminders/:id/read', requireWalletAuth, async (req: AuthedRequest, res) => {
    const wallet = req.walletAddress!;
    const updated = await mutateDb((db) => {
      const rem = db.reminders.find(
        (r) => r.id === req.params.id && r.walletAddress.toLowerCase() === wallet.toLowerCase(),
      );
      if (!rem) return null;
      rem.isRead = true;
      return rem;
    });
    if (!updated) {
      res.status(404).json({ error: 'Reminder tidak ditemukan.' });
      return;
    }
    res.json({ reminder: updated });
  });

  /* ------------------------------------------------------------------------ */
  /* 5. Protected Developer Console (PIN Auth + Referral Override + Sources)  */
  /* ------------------------------------------------------------------------ */
  app.get('/api/admin/auth/status', (_req, res) => {
    const envPin = (process.env.ADMIN_SECRET_PIN ?? '').trim();
    const db = getDbSnapshot();
    const hasConfiguredPin = Boolean(envPin) || Boolean(db.adminConfig.pinHash);
    res.json({
      needsSetup: !hasConfiguredPin,
      usingEnvPin: Boolean(envPin),
    });
  });

  app.post('/api/admin/auth/claim', async (req, res) => {
    const envPin = (process.env.ADMIN_SECRET_PIN ?? '').trim();
    if (envPin) {
      res.status(409).json({ error: 'ADMIN_SECRET_PIN sudah diatur melalui environment server.' });
      return;
    }
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (!/^\d{6,12}$/.test(pin)) {
      res.status(400).json({ error: 'PIN developer harus terdiri dari 6–12 digit angka.' });
      return;
    }

    const claimed = await mutateDb((db) => {
      if (db.adminConfig.pinHash) return false;
      const { hash, salt } = hashAdminPin(pin);
      db.adminConfig = {
        pinHash: hash,
        pinSalt: salt,
        updatedAtUtc: new Date().toISOString(),
      };
      return true;
    });

    if (!claimed) {
      res.status(409).json({ error: 'PIN developer sudah pernah dibuat sebelumnya.' });
      return;
    }

    const adminToken = signToken({
      sub: 'dev-console-admin',
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.json({ adminToken });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    if (!pin) {
      res.status(400).json({ error: 'Masukkan PIN Developer.' });
      return;
    }

    const envPin = (process.env.ADMIN_SECRET_PIN ?? '').trim();
    const db = getDbSnapshot();
    let valid = false;

    if (envPin) {
      const a = Buffer.from(pin, 'utf8');
      const b = Buffer.from(envPin, 'utf8');
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (db.adminConfig.pinHash && db.adminConfig.pinSalt) {
      valid = verifyAdminPinHash(pin, db.adminConfig.pinSalt, db.adminConfig.pinHash);
    }

    if (!valid) {
      res.status(401).json({ error: 'PIN Developer salah.' });
      return;
    }

    const adminToken = signToken({
      sub: 'dev-console-admin',
      role: 'admin',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    });
    res.json({ adminToken });
  });

  app.get('/api/admin/drops', requireAdminAuth, (_req, res) => {
    const db = getDbSnapshot();
    res.json({
      drops: db.airdrops.map(formatDropForPublic),
      workerState: db.workerState,
    });
  });

  app.patch('/api/admin/drops/:id/referral', requireAdminAuth, async (req, res) => {
    const rawUrl = typeof req.body?.devReferralUrl === 'string' ? req.body.devReferralUrl.trim() : '';
    if (rawUrl) {
      const safety = inspectTargetInput(rawUrl);
      if (!safety.isUrl || !safety.safe) {
        res.status(400).json({
          error: safety.redFlags[0] || 'Link referral wajib memakai URL HTTPS valid yang lolos CHV-Guard.',
        });
        return;
      }
    }

    const updated = await mutateDb((db) => {
      const drop = db.airdrops.find((d) => d.id === req.params.id);
      if (!drop) return null;
      drop.devReferralUrl = rawUrl || null;
      drop.updatedAtUtc = new Date().toISOString();
      for (const work of db.userWorkProgress) {
        if (work.airdropId === drop.id) {
          work.devReferralUrl = drop.devReferralUrl;
        }
      }
      return formatDropForPublic(drop);
    });

    if (!updated) {
      res.status(404).json({ error: 'Airdrop tidak ditemukan.' });
      return;
    }
    res.json({ drop: updated });
  });

  app.get('/api/admin/sources', requireAdminAuth, (_req, res) => {
    const db = getDbSnapshot();
    res.json({ sources: db.customSources });
  });

  app.post('/api/admin/sources', requireAdminAuth, async (req, res) => {
    const label = typeof req.body?.label === 'string' ? req.body.label.trim() : '';
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const sourceType: CustomSourceType = ['rss', 'api', 'web', 'social'].includes(req.body?.sourceType)
      ? req.body.sourceType
      : 'web';

    if (!label || !url) {
      res.status(400).json({ error: 'Nama label dan URL sumber wajib diisi.' });
      return;
    }

    const safety = inspectTargetInput(url);
    if (!safety.isUrl || !safety.safe) {
      res.status(400).json({
        error: safety.redFlags[0] || 'URL sumber wajib HTTPS publik yang aman.',
      });
      return;
    }

    const created = await mutateDb((db) => {
      const record = {
        id: `src-${crypto.randomBytes(4).toString('hex')}`,
        label,
        sourceType,
        url,
        isActive: true,
        lastFetchedAtUtc: null,
        addedAtUtc: new Date().toISOString(),
      };
      db.customSources.unshift(record);
      return record;
    });

    res.json({ source: created });
  });

  app.patch('/api/admin/sources/:id', requireAdminAuth, async (req, res) => {
    const updated = await mutateDb((db) => {
      const src = db.customSources.find((s) => s.id === req.params.id);
      if (!src) return null;
      if (typeof req.body?.isActive === 'boolean') src.isActive = req.body.isActive;
      if (typeof req.body?.label === 'string' && req.body.label.trim()) {
        src.label = req.body.label.trim();
      }
      return src;
    });
    if (!updated) {
      res.status(404).json({ error: 'Custom source tidak ditemukan.' });
      return;
    }
    res.json({ source: updated });
  });

  app.delete('/api/admin/sources/:id', requireAdminAuth, async (req, res) => {
    const deleted = await mutateDb((db) => {
      const before = db.customSources.length;
      db.customSources = db.customSources.filter((s) => s.id !== req.params.id);
      return db.customSources.length < before;
    });
    res.json({ deleted });
  });

  /* ------------------------------------------------------------------------ */
  /* 6. OTA GitHub Releases Updater                                           */
  /* ------------------------------------------------------------------------ */
  let releaseCache: { fetchedAt: number; releases: unknown[] } | null = null;

  app.get('/api/releases/latest', async (req, res) => {
    const currentVersion =
      typeof req.query.current === 'string' && req.query.current.trim()
        ? req.query.current.trim().replace(/^v/i, '')
        : CURRENT_APP_VERSION;
    const checkedAtIso = new Date().toISOString();

    try {
      const now = Date.now();
      let releases: any[] = [];
      if (releaseCache && now - releaseCache.fetchedAt < 60_000) {
        releases = releaseCache.releases as any[];
      } else {
        const ghRes = await fetch(`https://api.github.com/repos/${REPO_SLUG}/releases?per_page=20`, {
          headers: {
            Accept: 'application/vnd.github+json',
            'User-Agent': 'chverse-drops-updater',
          },
          signal: AbortSignal.timeout(6000),
        });
        if (ghRes.ok) {
          releases = (await ghRes.json()) as any[];
          releaseCache = { fetchedAt: now, releases };
        }
      }

      const validReleases = releases
        .map((rel) => ({ rel, parsed: parseSemver(String(rel?.tag_name ?? '')) }))
        .filter((item): item is { rel: any; parsed: NonNullable<ReturnType<typeof parseSemver>> } => Boolean(item.parsed))
        .sort((x, y) => compareSemver(y.parsed.version, x.parsed.version));

      const best = validReleases[0];
      const currentParsed = parseSemver(CURRENT_APP_VERSION);
      if (!best) {
        res.json({
          currentVersion,
          latestVersion: CURRENT_APP_VERSION,
          channel: currentParsed?.channel ?? 'Beta',
          updateAvailable: compareSemver(CURRENT_APP_VERSION, currentVersion) > 0,
          checkedAtIso,
          publishedAtIso: null,
          releaseUrl: `https://github.com/${REPO_SLUG}/releases`,
          apkDownloadUrl: `https://github.com/${REPO_SLUG}/releases/download/v${CURRENT_APP_VERSION}/chverse-drops-v${CURRENT_APP_VERSION}-release.apk`,
          apkFileName: `chverse-drops-v${CURRENT_APP_VERSION}-release.apk`,
          apkSizeBytes: null,
          changelog: extractChangelogBullets(undefined),
          source: 'local-baseline',
        });
        return;
      }

      const assets: any[] = Array.isArray(best.rel.assets) ? best.rel.assets : [];
      const nonDebugAssets = assets.filter((a) => {
        const name = typeof a?.name === 'string' ? a.name.toLowerCase() : '';
        const url = typeof a?.browser_download_url === 'string' ? a.browser_download_url.toLowerCase() : '';
        return name.endsWith('.apk') && !name.includes('debug') && !url.includes('debug');
      });
      const releaseAsset =
        nonDebugAssets.find((a) => String(a.name).toLowerCase().includes(best.parsed.version.toLowerCase()) && String(a.name).toLowerCase().endsWith('-release.apk')) ??
        nonDebugAssets.find((a) => String(a.name).toLowerCase().endsWith('-release.apk')) ??
        nonDebugAssets.find((a) => String(a.name).toLowerCase().endsWith('release.apk')) ??
        nonDebugAssets[0] ??
        null;

      const fallbackFileName = `chverse-drops-v${best.parsed.version}-release.apk`;
      const fallbackDownloadUrl = `https://github.com/${REPO_SLUG}/releases/download/v${best.parsed.version}/${fallbackFileName}`;

      res.json({
        currentVersion,
        latestVersion: best.parsed.version,
        channel: best.parsed.channel,
        updateAvailable: compareSemver(best.parsed.version, currentVersion) > 0,
        checkedAtIso,
        publishedAtIso: best.rel.published_at ?? null,
        releaseUrl: best.rel.html_url || `https://github.com/${REPO_SLUG}/releases`,
        apkDownloadUrl: releaseAsset?.browser_download_url ?? fallbackDownloadUrl,
        apkFileName: releaseAsset?.name ?? fallbackFileName,
        apkSizeBytes: typeof releaseAsset?.size === 'number' ? releaseAsset.size : null,
        changelog: extractChangelogBullets(best.rel.body),
        source: 'github-releases',
      });
    } catch {
      const currentParsed = parseSemver(CURRENT_APP_VERSION);
      res.json({
        currentVersion,
        latestVersion: CURRENT_APP_VERSION,
        channel: currentParsed?.channel ?? 'Beta',
        updateAvailable: false,
        checkedAtIso,
        publishedAtIso: null,
        releaseUrl: `https://github.com/${REPO_SLUG}/releases`,
        apkDownloadUrl: `https://github.com/${REPO_SLUG}/releases/download/v${CURRENT_APP_VERSION}/chverse-drops-v${CURRENT_APP_VERSION}-release.apk`,
        apkFileName: `chverse-drops-v${CURRENT_APP_VERSION}-release.apk`,
        apkSizeBytes: null,
        changelog: extractChangelogBullets(undefined),
        source: 'local-baseline',
      });
    }
  });

  const httpServer = http.createServer(app);

  if (!isProduction) {
    const enableHmr = process.env.ENABLE_HMR === 'true' && process.env.DISABLE_HMR !== 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: enableHmr ? { server: httpServer } : false,
        ws: { server: httpServer },
        watch: enableHmr ? {} : null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Schedule CHVAi Autonomous Background Discovery Worker every 5 minutes for realtime data
  const workerInterval = setInterval(() => {
    void runDiscoveryPipeline('auto');
  }, 5 * 60 * 1000);
  workerInterval.unref();

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`CHVerse Drops v${CURRENT_APP_VERSION} server listening on http://0.0.0.0:${PORT}`);
    setTimeout(() => {
      void runDiscoveryPipeline('auto');
    }, 2500);
  });
}

startServer();
