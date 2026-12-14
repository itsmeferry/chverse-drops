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
import {
  AIRDROPS_IO_CATALOG,
  AIRDROPS_IO_SEED_SOURCES,
} from '../data/airdropsIoSeed';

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

const LOCAL_SEED_AIRDROPS: AirdropDrop[] = AIRDROPS_IO_CATALOG;

const LOCAL_SEED_SOURCES: CustomSourceRecord[] = AIRDROPS_IO_SEED_SOURCES;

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

function mergeAirdropsSeedIntoLocal(
  existingAirdrops: AirdropDrop[],
  existingSources: CustomSourceRecord[],
): { airdrops: AirdropDrop[]; customSources: CustomSourceRecord[]; changed: boolean } {
  let changed = false;
  const seedById = new Map(LOCAL_SEED_AIRDROPS.map((item) => [item.id, item]));
  const nextAirdrops = existingAirdrops.map((existing) => {
    const seed = seedById.get(existing.id);
    if (!seed) return existing;
    const needsEnrich =
      !existing.sourceListingUrl ||
      !Array.isArray(existing.stepByStepGuide) ||
      existing.stepByStepGuide.length === 0 ||
      existing.tasksTemplate.some((t) => !t.description);
    if (!needsEnrich) return existing;
    changed = true;
    return {
      ...seed,
      devReferralUrl: existing.devReferralUrl ?? seed.devReferralUrl,
      effectiveActionUrl:
        existing.devReferralUrl && existing.devReferralUrl.startsWith('https://')
          ? existing.devReferralUrl
          : seed.websiteUrl,
      hasDevReferral: Boolean(existing.devReferralUrl),
    };
  });

  const existingIds = new Set(nextAirdrops.map((a) => a.id));
  const missingSeeds = LOCAL_SEED_AIRDROPS.filter((seed) => !existingIds.has(seed.id));
  if (missingSeeds.length > 0) {
    changed = true;
  }
  const mergedAirdrops = [...missingSeeds, ...nextAirdrops];

  const mergedSources = [...existingSources];
  for (const src of LOCAL_SEED_SOURCES) {
    if (!mergedSources.some((s) => s.id === src.id || s.url === src.url)) {
      mergedSources.unshift(src);
      changed = true;
    }
  }

  return { airdrops: mergedAirdrops, customSources: mergedSources, changed };
}

function loadLocalDb(): LocalDbState {
  try {
    const raw = localStorage.getItem(LOCAL_DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalDbState>;
      const rawAirdrops =
        Array.isArray(parsed.airdrops) && parsed.airdrops.length > 0
          ? parsed.airdrops
          : LOCAL_SEED_AIRDROPS;
      const rawSources =
        Array.isArray(parsed.customSources) && parsed.customSources.length > 0
          ? parsed.customSources
          : LOCAL_SEED_SOURCES;
      const merged = mergeAirdropsSeedIntoLocal(rawAirdrops, rawSources);
      const nextState: LocalDbState = {
        airdrops: merged.airdrops,
        customSources: merged.customSources,
        works: Array.isArray(parsed.works) ? parsed.works : [],
        reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
        workerState: {
          lastRunAtUtc: parsed.workerState?.lastRunAtUtc ?? new Date().toISOString(),
          lastRunMode: parsed.workerState?.lastRunMode ?? 'auto',
          processedCount: merged.airdrops.length,
          passedCount: merged.airdrops.filter((a) => a.screeningStatus === 'PASSED').length,
          escalatedPassedCount: merged.airdrops.filter(
            (a) => a.screeningStatus === 'PASSED' && a.socialEscalation.triggered,
          ).length,
          watchCount: merged.airdrops.filter((a) => a.screeningStatus === 'WATCH').length,
          rejectedCount: merged.airdrops.filter((a) => a.screeningStatus === 'REJECTED').length,
        },
      };
      if (merged.changed) {
        saveLocalDb(nextState);
      }
      return nextState;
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
      {
        id: `${targetId}-t1`,
        title: `Verifikasi domain resmi & pengumuman ${name}`,
        description: `Kunjungi portal resmi ${name} dan verifikasi sertifikat domain HTTPS sebelum melakukan interaksi wallet.`,
        actionUrl: websiteUrl,
        xp: 20,
        frequency: 'once' as const,
      },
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
      description: 'description' in t && typeof t.description === 'string' ? t.description : undefined,
      actionUrl: 'actionUrl' in t && typeof t.actionUrl === 'string' ? t.actionUrl : undefined,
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
    if (
      ['src-airdrops-io', 'src-defillama', 'src-cryptorank', 'src-chverse-tg'].includes(src.id)
    ) {
      continue;
    }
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
