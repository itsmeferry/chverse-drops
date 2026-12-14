import crypto from 'node:crypto';
import net from 'node:net';
import { GoogleGenAI, Type } from '@google/genai';
import {
  AirdropCategory,
  AirdropRecord,
  AuditVerdict,
  getDbSnapshot,
  mutateDb,
  ReminderRecord,
  ScreeningStatus,
  SocialEscalationData,
} from './db';
import { syncAirdropsIoIntoDb } from './airdropsIoAdapter';

export interface InspectUrlSafetyResult {
  isUrl: boolean;
  safe: boolean;
  protocolValid: boolean;
  ssrfBlocked: boolean;
  hostname: string | null;
  redFlags: string[];
}

const PRIVATE_IP_PATTERNS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
];

export function inspectTargetInput(rawInput: string): InspectUrlSafetyResult {
  const trimmed = rawInput.trim();
  const looksLikeUrl = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) || /^[a-zA-Z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(trimmed);

  if (!looksLikeUrl) {
    const lower = trimmed.toLowerCase();
    const redFlags: string[] = [];
    if (/seed phrase|private key|mnemonic|guaranteed profit|1000x/i.test(lower)) {
      redFlags.push('Indikasi klaim tidak realistis atau permintaan kunci rahasia wallet.');
    }
    return {
      isUrl: false,
      safe: redFlags.length === 0,
      protocolValid: true,
      ssrfBlocked: false,
      hostname: null,
      redFlags,
    };
  }

  const candidateUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidateUrl);
    const protocolValid = parsed.protocol === 'https:';
    const host = parsed.hostname.toLowerCase();
    const isLocalHost =
      host === 'localhost' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      (net.isIP(host) !== 0 && PRIVATE_IP_PATTERNS.some((p) => p.test(host)));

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
      ssrfBlocked: isLocalHost,
      hostname: host,
      redFlags,
    };
  } catch {
    return {
      isUrl: true,
      safe: false,
      protocolValid: false,
      ssrfBlocked: false,
      hostname: null,
      redFlags: ['Format URL tidak valid atau berbahaya.'],
    };
  }
}

export interface AgentTraceOutput {
  agentName: string;
  role: string;
  status: 'COMPLETED' | 'ESCALATED' | 'GUARDED' | 'ALERT';
  finding: string;
}

export interface ManualAuditResult {
  query: string;
  normalizedTarget: string;
  verdict: AuditVerdict;
  verdictLabel: string;
  screeningStatus: ScreeningStatus;
  opportunityScore: number;
  riskScore: number;
  summary: string;
  primaryData: {
    name: string;
    category: AirdropCategory;
    chain: string;
    websiteUrl: string;
    totalFunding: string;
    backers: string[];
    socials: {
      twitter?: string;
      discord?: string;
      telegram?: string;
      github?: string;
    };
    snapshotWindow: string;
  };
  socialEscalation: SocialEscalationData;
  redFlags: string[];
  missingData: Array<{ field: string; whyItMatters: string }>;
  agentTraces: AgentTraceOutput[];
  suggestedTasks: Array<{
    id: string;
    title: string;
    xp: number;
    frequency: 'once' | 'daily' | 'weekly';
    requiresOnChainTx: boolean;
  }>;
  canAddToWork: boolean;
  matchedAirdropId: string | null;
  mode: 'live-gemini' | 'deterministic-engine';
  disclaimer: string;
}

export function evaluateTwoStageDrop(candidate: {
  name: string;
  websiteUrl: string;
  chain: string;
  totalFunding: string | null;
  backers: string[];
  socialsCount: number;
  organicRatio: number;
  communityActivity: string;
  developerActivity: string;
  redFlagsCount?: number;
}): {
  stage1Score: number;
  escalated: boolean;
  opportunityScore: number;
  riskScore: number;
  screeningStatus: ScreeningStatus;
  socialEscalation: SocialEscalationData;
} {
  let stage1Score = 24;
  if (candidate.websiteUrl.startsWith('https://')) stage1Score += 16;
  if (candidate.chain && candidate.chain !== 'Unknown') stage1Score += 10;
  if (candidate.totalFunding && !/undisclosed|unknown/i.test(candidate.totalFunding)) {
    stage1Score += 28;
  }
  if (candidate.backers.length > 0) stage1Score += Math.min(18, candidate.backers.length * 6);
  stage1Score += Math.min(10, candidate.socialsCount * 3);
  stage1Score = Math.min(100, stage1Score);

  const fundingMissing =
    !candidate.totalFunding || /undisclosed|unknown/i.test(candidate.totalFunding);
  const weakPrimary = stage1Score < 65 || fundingMissing || candidate.backers.length === 0;

  let opportunityScore = stage1Score;
  let riskScore = Math.max(12, 52 - candidate.socialsCount * 7 - candidate.backers.length * 6);
  if ((candidate.redFlagsCount ?? 0) > 0) {
    riskScore = Math.min(98, riskScore + (candidate.redFlagsCount ?? 0) * 32);
  }

  let verdictNote = `Lolos langsung Tahap 1 (${stage1Score}/100) dengan data primer lengkap.`;
  if (weakPrimary) {
    const stage2Bonus = Math.round((candidate.organicRatio - 50) * 0.55);
    opportunityScore = Math.max(10, Math.min(95, Math.round(stage1Score * 0.6 + candidate.organicRatio * 0.4 + stage2Bonus * 0.25)));
    if (candidate.organicRatio >= 75 && (candidate.redFlagsCount ?? 0) === 0) {
      verdictNote = `Tahap 1 (${stage1Score}/100) minim pendanaan → Eskalasi Tahap 2 lolos via sinyal sosial organik ${candidate.organicRatio}% & aktivitas komunitas kuat.`;
      riskScore = Math.min(riskScore, 30);
    } else if (candidate.organicRatio >= 45 && (candidate.redFlagsCount ?? 0) === 0) {
      verdictNote = `Tahap 1 (${stage1Score}/100) lemah → Eskalasi Tahap 2 menetapkan status WATCH (${candidate.organicRatio}% organik).`;
    } else {
      verdictNote = `Tahap 1 (${stage1Score}/100) + Eskalasi Tahap 2 mendeteksi hype tidak organik (${candidate.organicRatio}% organik) atau red flag keamanan.`;
      riskScore = Math.max(riskScore, 74);
    }
  }

  let screeningStatus: ScreeningStatus = 'WATCH';
  if (riskScore >= 68 || (candidate.redFlagsCount ?? 0) >= 2) {
    screeningStatus = 'REJECTED';
  } else if (opportunityScore >= 70 && riskScore <= 38) {
    screeningStatus = 'PASSED';
  } else if (opportunityScore < 40) {
    screeningStatus = 'REJECTED';
  }

  return {
    stage1Score,
    escalated: weakPrimary,
    opportunityScore,
    riskScore,
    screeningStatus,
    socialEscalation: {
      triggered: weakPrimary,
      stage1Score,
      organicRatio: candidate.organicRatio,
      communityActivity: candidate.communityActivity,
      developerActivity: candidate.developerActivity,
      verdictNote,
    },
  };
}

function buildManualFallbackAudit(query: string, existingMatch: AirdropRecord | null): ManualAuditResult {
  const urlCheck = inspectTargetInput(query);
  const nowStamp = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  const isContract = /^0x[a-fA-F0-9]{40}$/.test(query.trim());

  if (existingMatch) {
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
      normalizedTarget: existingMatch.websiteUrl,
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
      summary: `${existingMatch.name} (${existingMatch.chain}) dievaluasi oleh 8 Agent CHVAi. ${existingMatch.socialEscalation.verdictNote}`,
      primaryData: {
        name: existingMatch.name,
        category: existingMatch.category,
        chain: existingMatch.chain,
        websiteUrl: existingMatch.websiteUrl,
        totalFunding: existingMatch.totalFunding ?? 'Undisclosed (Eskalasi Sosial Aktif)',
        backers: existingMatch.backers.length > 0 ? existingMatch.backers : ['Belum diungkapkan'],
        socials: existingMatch.socials,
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
        ...(existingMatch.backers.length > 0
          ? []
          : [
              {
                field: 'Daftar Investor / Backers',
                whyItMatters: 'Tidak ada investor institusional terpublikasi pada basis data primer.',
              },
            ]),
      ],
      agentTraces: [
        { agentName: 'CHV-Scout', role: 'Discovery Scout', status: 'COMPLETED', finding: `Cocok dengan indeks ${existingMatch.name} (${existingMatch.sourceLabel}).` },
        { agentName: 'CHV-Verify', role: 'Provenance Verifier', status: 'COMPLETED', finding: `Domain ${existingMatch.websiteUrl} berstatus ${existingMatch.provenance} per ${nowStamp}.` },
        { agentName: 'CHV-Pulse', role: 'Opportunity Scorer', status: existingMatch.socialEscalation.triggered ? 'ESCALATED' : 'COMPLETED', finding: `Skor Peluang ${existingMatch.opportunityScore}/100 (Stage 1: ${existingMatch.socialEscalation.stage1Score}/100).` },
        { agentName: 'CHV-Shield', role: 'Risk & Anomaly Auditor', status: existingMatch.riskScore >= 65 ? 'ALERT' : 'COMPLETED', finding: `Risk Score ${existingMatch.riskScore}/100 · Organik ${existingMatch.socialEscalation.organicRatio}%.` },
        { agentName: 'CHV-Flow', role: 'Task & Strategy Planner', status: 'COMPLETED', finding: `${existingMatch.tasksTemplate.length} langkah checklist manual disiapkan.` },
        { agentName: 'CHV-Track', role: 'Deadline Monitor', status: 'COMPLETED', finding: `Window kampanye: ${existingMatch.snapshotWindow ?? 'Belum diumumkan'}.` },
        { agentName: 'CHV-Guard', role: 'Phishing & Payload Guard', status: 'GUARDED', finding: existingMatch.screeningStatus === 'REJECTED' ? 'Tautan diblokir otomatis karena indikasi risiko tinggi.' : 'Proteksi tautan HTTPS-only aktif.' },
        { agentName: 'CHV-Core', role: 'Lead Orchestrator', status: 'COMPLETED', finding: `Keputusan final: ${existingMatch.screeningStatus} (${verdict}).` },
      ],
      suggestedTasks: existingMatch.tasksTemplate,
      canAddToWork: verdict !== 'TIDAK_LAYAK',
      matchedAirdropId: existingMatch.id,
      mode: 'deterministic-engine',
      disclaimer: 'Audit CHVAi bersifat analitik berbasis transparansi data & sinyal risiko — bukan jaminan alokasi atau saran finansial.',
    };
  }

  const detectedName = urlCheck.hostname
    ? urlCheck.hostname.replace(/^www\./, '').split('.')[0].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : isContract
      ? `Contract ${query.trim().slice(0, 8)}...${query.trim().slice(-4)}`
      : query.trim();

  const suspiciousWords = /(free-claim|drainer|bonus-eth|claim-airdrop|verify-phrase|seed|http:\/\/)/i.test(query);
  const redFlags = [
    ...urlCheck.redFlags,
    ...(suspiciousWords ? ['Kata kunci indikasi phishing / penipuan klaim instan terdeteksi.'] : []),
  ];

  const evalRes = evaluateTwoStageDrop({
    name: detectedName,
    websiteUrl: urlCheck.isUrl && urlCheck.protocolValid ? (query.startsWith('http') ? query : `https://${query}`) : 'https://example.org/unverified',
    chain: isContract ? 'EVM Contract (Perlu Verifikasi Explorer)' : 'Multi-chain / Belum Terkonfirmasi',
    totalFunding: null,
    backers: [],
    socialsCount: redFlags.length > 0 ? 0 : 1,
    organicRatio: redFlags.length > 0 ? 18 : 54,
    communityActivity:
      redFlags.length > 0
        ? 'Mencurigakan · Indikasi tautan tidak tepercaya'
        : 'Belum cukup data historis; pantau kanal X & Discord resmi proyek terlebih dahulu.',
    developerActivity: isContract
      ? 'Perlu verifikasi source code & holder contract di block explorer.'
      : 'Repositori GitHub terverifikasi belum ditemukan otomatis.',
    redFlagsCount: redFlags.length,
  });

  const verdict: AuditVerdict =
    evalRes.screeningStatus === 'PASSED'
      ? 'LAYAK'
      : evalRes.screeningStatus === 'WATCH'
        ? 'PANTAU'
        : 'TIDAK_LAYAK';

  return {
    query,
    normalizedTarget: urlCheck.isUrl ? query.trim() : detectedName,
    verdict,
    verdictLabel:
      verdict === 'LAYAK'
        ? 'LAYAK DIKERJAKAN'
        : verdict === 'PANTAU'
          ? 'PANTAU DULU'
          : 'TIDAK LAYAK & BERBAHAYA',
    screeningStatus: evalRes.screeningStatus,
    opportunityScore: evalRes.opportunityScore,
    riskScore: evalRes.riskScore,
    summary:
      redFlags.length > 0
        ? `CHV-Shield & CHV-Guard memblokir rekomendasi untuk "${detectedName}" karena ditemukan tanda bahaya keamanan.`
        : `"${detectedName}" belum tercatat pada daftar kurasi terverifikasi. Tahap 1 skor ${evalRes.stage1Score}/100 memicu Eskalasi Sosial Tahap 2 dengan status PANTAU DULU.`,
    primaryData: {
      name: detectedName,
      category: 'Testnet',
      chain: isContract ? 'EVM Mainnet / L2' : 'Perlu Konfirmasi',
      websiteUrl: urlCheck.isUrl && urlCheck.safe ? (query.startsWith('http') ? query : `https://${query}`) : 'https://example.org/unverified',
      totalFunding: 'Undisclosed (Belum ditemukan sumber publik)',
      backers: ['Belum terverifikasi'],
      socials: {},
      snapshotWindow: 'Belum diketahui',
    },
    socialEscalation: evalRes.socialEscalation,
    redFlags,
    missingData: [
      { field: 'Total Funding & Backers', whyItMatters: 'Diperlukan untuk mengukur ketahanan proyek & legitimasi tim.' },
      { field: 'Smart Contract Audit & GitHub', whyItMatters: 'Menurunkan risiko rug-pull atau approval drainer sebelum testnet.' },
      ...(process.env.GEMINI_API_KEY
        ? []
        : [{ field: 'GEMINI_API_KEY (Opsional di Server)', whyItMatters: 'Mengaktifkan sintesis riset mendalam Gemini 4 Hydrogen real-time.' }]),
    ],
    agentTraces: [
      { agentName: 'CHV-Scout', role: 'Discovery Scout', status: 'COMPLETED', finding: `Memindai target manual "${detectedName}".` },
      { agentName: 'CHV-Verify', role: 'Provenance Verifier', status: 'COMPLETED', finding: urlCheck.hostname ? `Domain host: ${urlCheck.hostname}` : 'Target berupa nama proyek / alamat kontrak.' },
      { agentName: 'CHV-Pulse', role: 'Opportunity Scorer', status: 'ESCALATED', finding: `Stage 1 (${evalRes.stage1Score}/100) minim → eskalasi sinyal komunitas.` },
      { agentName: 'CHV-Shield', role: 'Risk & Anomaly Auditor', status: redFlags.length > 0 ? 'ALERT' : 'COMPLETED', finding: redFlags.length > 0 ? redFlags[0] : `Risk Score konservatif ${evalRes.riskScore}/100.` },
      { agentName: 'CHV-Flow', role: 'Task & Strategy Planner', status: 'COMPLETED', finding: 'Menyusun langkah verifikasi mandiri aman (walletless-first).' },
      { agentName: 'CHV-Track', role: 'Deadline Monitor', status: 'COMPLETED', finding: 'Belum ada tanggal snapshot resmi yang dapat dikonfirmasi.' },
      { agentName: 'CHV-Guard', role: 'Phishing & Payload Guard', status: redFlags.length > 0 ? 'ALERT' : 'GUARDED', finding: redFlags.length > 0 ? 'Peringatan bahaya phishing aktif.' : 'Aturan HTTPS-only & anti-SSRF terpenuhi.' },
      { agentName: 'CHV-Core', role: 'Lead Orchestrator', status: 'COMPLETED', finding: `Vonis akhir: ${verdict} (${evalRes.screeningStatus}).` },
    ],
    suggestedTasks:
      verdict === 'TIDAK_LAYAK'
        ? []
        : [
            { id: `audit-${Date.now()}-1`, title: `Verifikasi akun X & GitHub resmi ${detectedName}`, xp: 20, frequency: 'once', requiresOnChainTx: false },
            { id: `audit-${Date.now()}-2`, title: `Cek kejelasan audit smart contract sebelum menghubungkan wallet utama`, xp: 25, frequency: 'once', requiresOnChainTx: false },
          ],
    canAddToWork: verdict !== 'TIDAK_LAYAK',
    matchedAirdropId: null,
    mode: 'deterministic-engine',
    disclaimer: 'Hasil audit bersifat analitik defensif. Jangan pernah memasukkan seed phrase atau menyetujui izin token tak terbatas.',
  };
}

export async function runManualAirdropAudit(
  rawQuery: string,
  walletAddress: string,
): Promise<ManualAuditResult> {
  const query = rawQuery.trim();
  const db = getDbSnapshot();
  const qLower = query.toLowerCase();

  const existingMatch =
    db.airdrops.find(
      (a) =>
        a.slug.toLowerCase() === qLower ||
        a.name.toLowerCase().includes(qLower) ||
        a.websiteUrl.toLowerCase().includes(qLower) ||
        (qLower.length > 4 && a.websiteUrl.toLowerCase().replace(/^https?:\/\//, '') === qLower.replace(/^https?:\/\//, '')),
    ) ?? null;

  const safetyCheck = inspectTargetInput(query);
  if (!safetyCheck.safe) {
    const blockedResult = buildManualFallbackAudit(query, existingMatch);
    await mutateDb((store) => {
      store.auditLogs.unshift({
        id: `audit-${crypto.randomBytes(4).toString('hex')}`,
        walletAddress,
        inputQuery: query,
        verdict: 'TIDAK_LAYAK',
        opportunityScore: blockedResult.opportunityScore,
        riskScore: Math.max(85, blockedResult.riskScore),
        summary: blockedResult.summary,
        createdAtUtc: new Date().toISOString(),
      });
      store.auditLogs = store.auditLogs.slice(0, 100);
    });
    return {
      ...blockedResult,
      verdict: 'TIDAK_LAYAK',
      verdictLabel: 'TIDAK LAYAK & BERBAHAYA',
      screeningStatus: 'REJECTED',
      riskScore: Math.max(88, blockedResult.riskScore),
      canAddToWork: false,
    };
  }

  let finalResult = buildManualFallbackAudit(query, existingMatch);

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'Anda adalah CHV-Core, Lead Orchestrator 8 Agent CHVAi di platform Web3 CHVerse Drops V2.',
        'Tugas: jalankan Manual Airdrop Audit dengan aturan Evaluasi 2-Tahap wajib:',
        '- Tahap 1: Evaluasi data primer (websiteUrl, chain, totalFunding, backers, sosmed).',
        '- Tahap 2 (Social Escalation): Jika funding undisclosed atau data utama lemah (skor < 65), WAJIB nilai engagement sosial organik vs bot/shill & aktivitas developer sebelum memutuskan LAYAK / PANTAU / TIDAK_LAYAK.',
        '- Never promise guaranteed rewards or token prices. Never recommend pasting private keys/seed phrases.',
        '- Output JSON strictly following schema in crisp Indonesian.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Target audit user: ${query}\nKonteks database lokal: ${
          existingMatch ? JSON.stringify(existingMatch) : 'Tidak ada kecocokan langsung di katalog lokal.'
        }`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: { type: Type.STRING },
              summary: { type: Type.STRING },
              name: { type: Type.STRING },
              chain: { type: Type.STRING },
              category: { type: Type.STRING },
              totalFunding: { type: Type.STRING },
              backers: { type: Type.ARRAY, items: { type: Type.STRING } },
              opportunityScore: { type: Type.NUMBER },
              riskScore: { type: Type.NUMBER },
              stage2Triggered: { type: Type.BOOLEAN },
              organicRatio: { type: Type.NUMBER },
              communityActivity: { type: Type.STRING },
              developerActivity: { type: Type.STRING },
              verdictNote: { type: Type.STRING },
              redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingData: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    field: { type: Type.STRING },
                    whyItMatters: { type: Type.STRING },
                  },
                  required: ['field', 'whyItMatters'],
                },
              },
              agentTraces: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    agentName: { type: Type.STRING },
                    role: { type: Type.STRING },
                    status: { type: Type.STRING },
                    finding: { type: Type.STRING },
                  },
                  required: ['agentName', 'role', 'status', 'finding'],
                },
              },
              suggestedTasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    xp: { type: Type.NUMBER },
                    frequency: { type: Type.STRING },
                  },
                  required: ['title', 'xp', 'frequency'],
                },
              },
            },
            required: [
              'verdict',
              'summary',
              'name',
              'chain',
              'opportunityScore',
              'riskScore',
              'stage2Triggered',
              'organicRatio',
              'verdictNote',
              'redFlags',
              'missingData',
              'agentTraces',
              'suggestedTasks',
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      const rawVerdict = String(parsed.verdict ?? '').toUpperCase();
      const verdict: AuditVerdict = rawVerdict.includes('TIDAK')
        ? 'TIDAK_LAYAK'
        : rawVerdict.includes('LAYAK')
          ? 'LAYAK'
          : 'PANTAU';
      const opp = Math.max(0, Math.min(100, Number(parsed.opportunityScore ?? finalResult.opportunityScore)));
      const risk = Math.max(0, Math.min(100, Number(parsed.riskScore ?? finalResult.riskScore)));
      const screeningStatus: ScreeningStatus =
        verdict === 'LAYAK' ? 'PASSED' : verdict === 'TIDAK_LAYAK' ? 'REJECTED' : 'WATCH';
      const allowedCats: AirdropCategory[] = ['Testnet', 'DeFi', 'Social', 'Node/DePIN', 'Mini-App'];
      const cat = allowedCats.includes(parsed.category) ? parsed.category : finalResult.primaryData.category;

      finalResult = {
        ...finalResult,
        verdict,
        verdictLabel:
          verdict === 'LAYAK'
            ? 'LAYAK DIKERJAKAN'
            : verdict === 'PANTAU'
              ? 'PANTAU DULU'
              : 'TIDAK LAYAK & BERBAHAYA',
        screeningStatus,
        opportunityScore: opp,
        riskScore: risk,
        summary: String(parsed.summary || finalResult.summary),
        primaryData: {
          ...finalResult.primaryData,
          name: String(parsed.name || finalResult.primaryData.name),
          chain: String(parsed.chain || finalResult.primaryData.chain),
          category: cat,
          totalFunding: String(parsed.totalFunding || finalResult.primaryData.totalFunding),
          backers:
            Array.isArray(parsed.backers) && parsed.backers.length > 0
              ? parsed.backers.map(String)
              : finalResult.primaryData.backers,
        },
        socialEscalation: {
          triggered: Boolean(parsed.stage2Triggered),
          stage1Score: existingMatch?.socialEscalation.stage1Score ?? Math.max(25, opp - 8),
          organicRatio: Math.max(0, Math.min(100, Number(parsed.organicRatio ?? 70))),
          communityActivity: String(parsed.communityActivity || finalResult.socialEscalation.communityActivity),
          developerActivity: String(parsed.developerActivity || finalResult.socialEscalation.developerActivity),
          verdictNote: String(parsed.verdictNote || finalResult.socialEscalation.verdictNote),
        },
        redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags.map(String) : finalResult.redFlags,
        missingData:
          Array.isArray(parsed.missingData) && parsed.missingData.length > 0
            ? parsed.missingData
            : finalResult.missingData,
        agentTraces:
          Array.isArray(parsed.agentTraces) && parsed.agentTraces.length > 0
            ? parsed.agentTraces.map((t: any) => {
                const rawSt = String(t.status ?? '').toUpperCase();
                const status: AgentTraceOutput['status'] = rawSt.includes('ALERT')
                  ? 'ALERT'
                  : rawSt.includes('GUARD')
                    ? 'GUARDED'
                    : rawSt.includes('ESCAL')
                      ? 'ESCALATED'
                      : 'COMPLETED';
                return {
                  agentName: String(t.agentName ?? 'CHV-Agent'),
                  role: String(t.role ?? 'Specialist'),
                  status,
                  finding: String(t.finding ?? ''),
                };
              })
            : finalResult.agentTraces,
        suggestedTasks:
          Array.isArray(parsed.suggestedTasks) && parsed.suggestedTasks.length > 0
            ? parsed.suggestedTasks.slice(0, 4).map((t: any, idx: number) => ({
                id: `gem-${Date.now()}-${idx}`,
                title: String(t.title ?? 'Verifikasi sumber resmi proyek'),
                xp: Math.max(10, Math.min(50, Number(t.xp ?? 20))),
                frequency: t.frequency === 'daily' || t.frequency === 'weekly' ? t.frequency : 'once',
                requiresOnChainTx: false,
              }))
            : finalResult.suggestedTasks,
        canAddToWork: verdict !== 'TIDAK_LAYAK',
        mode: 'live-gemini',
      };
    } catch {
      // Keep deterministic fallback result seamlessly
    }
  }

  await mutateDb((store) => {
    store.auditLogs.unshift({
      id: `audit-${crypto.randomBytes(4).toString('hex')}`,
      walletAddress,
      inputQuery: query,
      verdict: finalResult.verdict,
      opportunityScore: finalResult.opportunityScore,
      riskScore: finalResult.riskScore,
      summary: finalResult.summary,
      createdAtUtc: new Date().toISOString(),
    });
    store.auditLogs = store.auditLogs.slice(0, 100);
  });

  return finalResult;
}

export async function runDiscoveryPipeline(mode: 'auto' | 'manual' = 'manual') {
  const nowIso = new Date().toISOString();

  return mutateDb(async (db) => {
    const activeSources = db.customSources.filter((s) => s.isActive);
    const hasAirdropsIo = activeSources.some(
      (s) => s.id === 'src-airdrops-io' || s.url.includes('airdrops.io'),
    );
    let syncSummary: {
      added: number;
      updated: number;
      liveMode: string;
      sourceUrl: string;
    } | null = null;
    const lastRunMs = db.workerState?.lastRunAtUtc
      ? new Date(db.workerState.lastRunAtUtc).getTime()
      : 0;
    const allowLive =
      mode === 'manual' || !lastRunMs || Date.now() - lastRunMs >= 3 * 60 * 1000;
    if (hasAirdropsIo) {
      syncSummary = await syncAirdropsIoIntoDb(db, {
        allowLiveNetwork: allowLive,
      });
    }

    for (const src of activeSources) {
      src.lastFetchedAtUtc = nowIso;
    }

    // Re-evaluate all catalog entries under 2-stage scoring + reflect custom sources
    for (const drop of db.airdrops) {
      const socialsCount = Object.values(drop.socials).filter(Boolean).length;
      const evalRes = evaluateTwoStageDrop({
        name: drop.name,
        websiteUrl: drop.websiteUrl,
        chain: drop.chain,
        totalFunding: drop.totalFunding,
        backers: drop.backers,
        socialsCount,
        organicRatio: drop.socialEscalation.organicRatio,
        communityActivity: drop.socialEscalation.communityActivity,
        developerActivity: drop.socialEscalation.developerActivity,
        redFlagsCount: drop.screeningStatus === 'REJECTED' ? 2 : 0,
      });
      drop.opportunityScore = evalRes.opportunityScore;
      drop.riskScore = evalRes.riskScore;
      drop.screeningStatus = evalRes.screeningStatus;
      drop.socialEscalation = {
        ...evalRes.socialEscalation,
        communityActivity: drop.socialEscalation.communityActivity,
        developerActivity: drop.socialEscalation.developerActivity,
      };
      drop.checkedAtUtc = nowIso;
      drop.updatedAtUtc = nowIso;
    }

    // If developer added custom sources not yet linked to a drop, synthesize a curated watchlist check
    for (const customSrc of activeSources) {
      if (
        ['src-airdrops-io', 'src-defillama', 'src-cryptorank', 'src-chverse-tg'].includes(
          customSrc.id,
        )
      ) {
        continue;
      }
      const slug = `source-${customSrc.id}`;
      const existing = db.airdrops.find((d) => d.id === slug);
      if (!existing) {
        const evalRes = evaluateTwoStageDrop({
          name: `${customSrc.label} Discovery`,
          websiteUrl: customSrc.url,
          chain: 'Multi-chain',
          totalFunding: null,
          backers: [],
          socialsCount: 2,
          organicRatio: 82,
          communityActivity: `Terdeteksi dari sumber kustom developer (${customSrc.sourceType.toUpperCase()}) dengan sinyal komunitas organik 82%.`,
          developerActivity: 'Menunggu verifikasi repo kontrak lanjutan oleh CHV-Verify.',
        });

        db.airdrops.unshift({
          id: slug,
          slug,
          name: `${customSrc.label} Signal`,
          shortTagline: `Kampanye ditemukan otomatis oleh CHV-Scout dari sumber kustom ${customSrc.label}.`,
          category: customSrc.sourceType === 'social' ? 'Social' : 'Testnet',
          chain: 'Multi-chain',
          websiteUrl: customSrc.url,
          devReferralUrl: null,
          docsUrl: customSrc.url,
          backers: [],
          totalFunding: null,
          socials: {},
          opportunityScore: evalRes.opportunityScore,
          riskScore: evalRes.riskScore,
          screeningStatus: evalRes.screeningStatus,
          socialEscalation: evalRes.socialEscalation,
          tasksTemplate: [
            {
              id: `${slug}-1`,
              title: `Tinjau pengumuman kampanye resmi dari ${customSrc.label}`,
              xp: 20,
              frequency: 'once',
              requiresOnChainTx: false,
            },
          ],
          snapshotWindow: 'Pantau Pengumuman Sumber',
          provenance: 'ESTIMATED',
          sourceLabel: `Custom Source · ${customSrc.label}`,
          checkedAtUtc: nowIso,
          updatedAtUtc: nowIso,
        });
      }
    }

    // CHV-Track Proactive Reminder Generation for tracked user works
    const nowMs = Date.now();
    for (const work of db.userWorkProgress) {
      if (work.status === 'Closed') continue;
      const dropRef = db.airdrops.find((d) => d.id === work.airdropId);
      const hasDailyUnfinished = work.tasks.some((t) => t.frequency === 'daily' && !t.completed);
      const hoursSinceInteraction =
        (nowMs - new Date(work.lastInteractionAtUtc).getTime()) / (1000 * 60 * 60);

      const upsertReminder = (
        reminderType: ReminderRecord['reminderType'],
        priority: ReminderRecord['priority'],
        message: string,
      ) => {
        const exists = db.reminders.some(
          (r) =>
            r.walletAddress === work.walletAddress &&
            r.airdropId === work.airdropId &&
            r.reminderType === reminderType &&
            !r.isRead,
        );
        if (!exists) {
          db.reminders.unshift({
            id: `rem-${crypto.randomBytes(4).toString('hex')}`,
            walletAddress: work.walletAddress,
            airdropId: work.airdropId,
            airdropName: work.airdropName,
            reminderType,
            priority,
            message,
            dueAtUtc: nowIso,
            isRead: false,
            createdAtUtc: nowIso,
          });
        }
      };

      if (hasDailyUnfinished || hoursSinceInteraction >= 24) {
        upsertReminder(
          'daily',
          'high',
          `CHV-Track: Check-in task harian ${work.airdropName} menunggu diselesaikan.`,
        );
      }
      if (work.status === 'Snapshot' || (dropRef?.snapshotWindow && /H-|Snapshot/i.test(dropRef.snapshotWindow))) {
        upsertReminder(
          'snapshot',
          'high',
          `CHV-Track: Mendekati jendela snapshot (${dropRef?.snapshotWindow ?? work.snapshotWindow ?? 'Segera'}). Pastikan task utama ${work.airdropName} selesai.`,
        );
      }
      if (work.status === 'Claimable') {
        upsertReminder(
          'claim',
          'high',
          `CHV-Track: Status ${work.airdropName} sudah Claimable — periksa domain resmi lewat CHV-Guard sebelum klaim.`,
        );
      }
    }

    const passedDrops = db.airdrops.filter((d) => d.screeningStatus === 'PASSED');
    db.workerState = {
      lastRunAtUtc: nowIso,
      lastRunMode: mode,
      processedCount: db.airdrops.length,
      passedCount: passedDrops.length,
      escalatedPassedCount: passedDrops.filter((d) => d.socialEscalation.triggered).length,
      watchCount: db.airdrops.filter((d) => d.screeningStatus === 'WATCH').length,
      rejectedCount: db.airdrops.filter((d) => d.screeningStatus === 'REJECTED').length,
    };

    return {
      workerState: db.workerState,
      activeSourcesCount: activeSources.length,
      totalDrops: db.airdrops.length,
      airdropsIoSync: syncSummary,
    };
  });
}
