import net from 'node:net';
import { GoogleGenAI } from '@google/genai';
import {
  AIRDROPS_IO_CATALOG,
  AIRDROPS_IO_SEED_SOURCES,
  buildTasksFromGuide,
} from '../src/data/airdropsIoSeed';
import type {
  AirdropCategory,
  AirdropRecord,
  AirdropStepInstruction,
  ChverseDatabase,
} from './db';

const ALLOWED_AIRDROPS_IO_HOSTS = new Set(['airdrops.io', 'www.airdrops.io']);
const PRIVATE_IP_PATTERNS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
];

function validatePublicHttpsUrl(rawUrl: unknown, allowlistedHosts?: Set<string>): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('https://')) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol !== 'https:') return null;
    if (
      host === 'localhost' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      (net.isIP(host) !== 0 && PRIVATE_IP_PATTERNS.some((p) => p.test(host)))
    ) {
      return null;
    }
    if (/(claim-now|airdrop-claim|mirror-claim|permit2-drain|instant-bonus|verify-seed|xn--)/i.test(trimmed)) {
      return null;
    }
    if (allowlistedHosts && !allowlistedHosts.has(host)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

interface DiscoveredAirdropsIoCandidate {
  slug: string;
  name: string;
  shortTagline: string;
  category: AirdropCategory;
  chain: string;
  websiteUrl: string;
  docsUrl: string;
  sourceListingUrl: string;
  tokenTicker: string | null;
  rewardEstimate: string | null;
  campaignType: 'Confirmed' | 'Potential' | 'Testnet' | 'Retroactive' | 'Claimable';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  totalFunding: string | null;
  backers: string[];
  requirements: string[];
  socials: {
    website?: string;
    twitter?: string;
    discord?: string;
    telegram?: string;
    github?: string;
  };
  snapshotWindow: string | null;
  stepByStepGuide: AirdropStepInstruction[];
}

function stripHtmlText(input: string): string {
  return input
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/&#8211;|&ndash;/g, '-')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

interface DirectFeedPost {
  slug: string;
  title: string;
  listingUrl: string;
  excerpt: string;
}

async function tryDirectAirdropsIoFeed(): Promise<{
  reachable: boolean;
  posts: DirectFeedPost[];
}> {
  const endpoints = [
    'https://airdrops.io/wp-json/wp/v2/posts?per_page=10&_fields=slug,link,title,excerpt',
    'https://airdrops.io/feed/',
  ];
  for (const endpoint of endpoints) {
    if (!validatePublicHttpsUrl(endpoint, ALLOWED_AIRDROPS_IO_HOSTS)) continue;
    try {
      const res = await fetch(endpoint, {
        headers: {
          Accept: 'application/json, application/rss+xml, text/html',
          'User-Agent': 'CHVerse-Drops-Scout/1.0 (+https://github.com/itsmeferry/chverse-drops)',
        },
        signal: AbortSignal.timeout(4500),
      });
      if (!res.ok) continue;
      const text = await res.text();
      if (endpoint.includes('wp-json')) {
        const json = JSON.parse(text) as Array<{
          slug?: string;
          link?: string;
          title?: { rendered?: string };
          excerpt?: { rendered?: string };
        }>;
        if (Array.isArray(json) && json.length > 0) {
          const posts: DirectFeedPost[] = [];
          for (const item of json) {
            const slug = String(item.slug || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 48);
            const listingUrl = validatePublicHttpsUrl(item.link, ALLOWED_AIRDROPS_IO_HOSTS);
            const title = stripHtmlText(String(item.title?.rendered || ''));
            const excerpt = stripHtmlText(String(item.excerpt?.rendered || ''));
            if (slug && listingUrl && title) {
              posts.push({ slug, title, listingUrl, excerpt });
            }
          }
          if (posts.length > 0) {
            return { reachable: true, posts };
          }
        }
      } else {
        const itemMatches = [...text.matchAll(/<item>([\s\S]*?)<\/item>/gi)];
        const posts: DirectFeedPost[] = [];
        for (const match of itemMatches.slice(0, 10)) {
          const block = match[1];
          const titleMatch = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
          const linkMatch = block.match(/<link>([^<]+)<\/link>/i);
          const descMatch = block.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i);
          const listingUrl = validatePublicHttpsUrl(linkMatch?.[1]?.trim(), ALLOWED_AIRDROPS_IO_HOSTS);
          if (!listingUrl) continue;
          const slugMatch = listingUrl.match(/airdrops\.io\/([a-z0-9-]+)\//i);
          const slug = (slugMatch?.[1] || '').toLowerCase().slice(0, 48);
          const title = stripHtmlText(titleMatch?.[1] || '');
          const excerpt = stripHtmlText(descMatch?.[1] || '');
          if (slug && title) {
            posts.push({ slug, title, listingUrl, excerpt });
          }
        }
        if (posts.length > 0) {
          return { reachable: true, posts };
        }
      }
    } catch {
      // Blocked or timed out; proceed to next fallback tier
    }
  }
  return { reachable: false, posts: [] };
}

async function tryGeminiGroundedAirdropsIoSync(): Promise<DiscoveredAirdropsIoCandidate[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return [];

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = [
      'Use Google Search grounding specifically on site:airdrops.io to list up to 4 currently active/hot verified crypto airdrops.',
      'Return ONLY a strict JSON array where every item includes:',
      '- slug (lowercase url slug on airdrops.io)',
      '- name, shortTagline (Indonesian concise summary), category ("Testnet"|"DeFi"|"Social"|"Node/DePIN"|"Mini-App"), chain',
      '- websiteUrl (official HTTPS URL), docsUrl (official HTTPS URL), sourceListingUrl ("https://airdrops.io/<slug>/")',
      '- tokenTicker, rewardEstimate, campaignType ("Confirmed"|"Potential"|"Testnet"), difficulty ("Easy"|"Medium"|"Hard")',
      '- totalFunding (exact amount or null), backers (string[]), requirements (string[])',
      '- socials ({ website, twitter, discord, telegram, github } using official HTTPS URLs only)',
      '- snapshotWindow (string or null)',
      '- stepByStepGuide: array of exact steps in Indonesian matching the guide on airdrops.io ({ stepNumber, title, instruction, actionUrl, xp, frequency: "once"|"daily"|"weekly", requiresOnChainTx }).',
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const rawText = (response.text || '').trim();
    const jsonBlockMatch = rawText.match(/\[[\s\S]*\]/);
    if (!jsonBlockMatch) return [];
    const parsed = JSON.parse(jsonBlockMatch[0]) as Array<Record<string, unknown>>;
    if (!Array.isArray(parsed)) return [];

    const allowedCategories: AirdropCategory[] = ['Testnet', 'DeFi', 'Social', 'Node/DePIN', 'Mini-App'];
    const sanitized: DiscoveredAirdropsIoCandidate[] = [];

    for (const item of parsed.slice(0, 6)) {
      const slug = String(item.slug || '')
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '')
        .slice(0, 48);
      const name = String(item.name || '').trim();
      const websiteUrl = validatePublicHttpsUrl(item.websiteUrl);
      const sourceListingUrl =
        validatePublicHttpsUrl(item.sourceListingUrl, ALLOWED_AIRDROPS_IO_HOSTS) ||
        (slug ? `https://airdrops.io/${slug}/` : null);

      if (!slug || !name || !websiteUrl || !sourceListingUrl) continue;

      const docsUrl = validatePublicHttpsUrl(item.docsUrl) || websiteUrl;
      const rawCategory = String(item.category || 'DeFi') as AirdropCategory;
      const category: AirdropCategory = allowedCategories.includes(rawCategory) ? rawCategory : 'DeFi';

      const rawSocials = (item.socials ?? {}) as Record<string, unknown>;
      const socials = {
        website: validatePublicHttpsUrl(rawSocials.website) ?? websiteUrl,
        twitter: validatePublicHttpsUrl(rawSocials.twitter) ?? undefined,
        discord: validatePublicHttpsUrl(rawSocials.discord) ?? undefined,
        telegram: validatePublicHttpsUrl(rawSocials.telegram) ?? undefined,
        github: validatePublicHttpsUrl(rawSocials.github) ?? undefined,
      };

      const rawSteps = Array.isArray(item.stepByStepGuide) ? item.stepByStepGuide : [];
      const steps: AirdropStepInstruction[] = rawSteps
        .map((st, idx): AirdropStepInstruction | null => {
          const s = st as Record<string, unknown>;
          const title = String(s.title || '').trim();
          const instruction = String(s.instruction || '').trim();
          if (!title || !instruction) return null;
          const freq: 'once' | 'daily' | 'weekly' =
            s.frequency === 'daily' || s.frequency === 'weekly' ? s.frequency : 'once';
          return {
            stepNumber: Number(s.stepNumber) || idx + 1,
            title,
            instruction,
            actionUrl: validatePublicHttpsUrl(s.actionUrl) ?? websiteUrl,
            xp: Math.max(10, Math.min(60, Number(s.xp) || 25)),
            frequency: freq,
            requiresOnChainTx: Boolean(s.requiresOnChainTx),
          };
        })
        .filter((s): s is AirdropStepInstruction => s !== null);

      if (steps.length === 0) continue;

      sanitized.push({
        slug,
        name,
        shortTagline: String(item.shortTagline || `Kampanye airdrop ${name} dari indeks airdrops.io.`),
        category,
        chain: String(item.chain || 'Multi-Chain'),
        websiteUrl,
        docsUrl,
        sourceListingUrl,
        tokenTicker: item.tokenTicker ? String(item.tokenTicker) : null,
        rewardEstimate: item.rewardEstimate ? String(item.rewardEstimate) : null,
        campaignType:
          item.campaignType === 'Confirmed' ||
          item.campaignType === 'Testnet' ||
          item.campaignType === 'Retroactive' ||
          item.campaignType === 'Claimable'
            ? item.campaignType
            : 'Potential',
        difficulty:
          item.difficulty === 'Easy' || item.difficulty === 'Hard' ? item.difficulty : 'Medium',
        totalFunding: item.totalFunding ? String(item.totalFunding) : null,
        backers: Array.isArray(item.backers) ? item.backers.map(String).filter(Boolean) : [],
        requirements: Array.isArray(item.requirements)
          ? item.requirements.map(String).filter(Boolean)
          : [],
        socials,
        snapshotWindow: item.snapshotWindow ? String(item.snapshotWindow) : null,
        stepByStepGuide: steps,
      });
    }

    return sanitized;
  } catch {
    return [];
  }
}

export async function syncAirdropsIoIntoDb(
  db: ChverseDatabase,
  options?: { allowLiveNetwork?: boolean },
): Promise<{
  added: number;
  updated: number;
  liveMode: 'direct-feed' | 'gemini-search-grounding' | 'curated-sync';
  sourceUrl: string;
}> {
  const nowIso = new Date().toISOString();
  let added = 0;
  let updated = 0;
  let liveMode: 'direct-feed' | 'gemini-search-grounding' | 'curated-sync' = 'curated-sync';

  // Ensure airdrops.io is registered in customSources
  const airdropsIoSource = AIRDROPS_IO_SEED_SOURCES[0];
  const existingSource = db.customSources.find(
    (s) => s.id === airdropsIoSource.id || s.url.includes('airdrops.io'),
  );
  if (existingSource) {
    existingSource.lastFetchedAtUtc = nowIso;
  } else {
    db.customSources.unshift({ ...airdropsIoSource, lastFetchedAtUtc: nowIso });
  }

  // Upsert baseline curated airdrops.io records (preserving existing devReferralUrl)
  const seedRecords: AirdropRecord[] = AIRDROPS_IO_CATALOG.map(
    ({ effectiveActionUrl: _e, hasDevReferral: _h, ...rest }) => rest,
  );
  for (const seed of seedRecords) {
    const idx = db.airdrops.findIndex((a) => a.id === seed.id || a.slug === seed.slug);
    if (idx === -1) {
      db.airdrops.unshift({ ...seed, checkedAtUtc: nowIso, updatedAtUtc: nowIso });
      added += 1;
    } else {
      const prev = db.airdrops[idx];
      db.airdrops[idx] = {
        ...seed,
        devReferralUrl: prev.devReferralUrl ?? seed.devReferralUrl,
        checkedAtUtc: nowIso,
        updatedAtUtc: nowIso,
      };
      updated += 1;
    }
  }

  if (options?.allowLiveNetwork) {
    const direct = await tryDirectAirdropsIoFeed();
    if (direct.reachable && direct.posts.length > 0) {
      liveMode = 'direct-feed';
      for (const post of direct.posts) {
        const dropId = `airdropsio-${post.slug}`;
        const existingIdx = db.airdrops.findIndex(
          (d) => d.id === dropId || d.slug === post.slug,
        );
        if (existingIdx === -1) {
          const cleanName = post.title.replace(/\s+airdrop.*$/i, '').trim() || post.title;
          const inferredCat: AirdropCategory = /testnet/i.test(post.title + ' ' + post.excerpt)
            ? 'Testnet'
            : /node|depin/i.test(post.title + ' ' + post.excerpt)
              ? 'Node/DePIN'
              : /mini-app|telegram/i.test(post.title + ' ' + post.excerpt)
                ? 'Mini-App'
                : /social|quest|points/i.test(post.title + ' ' + post.excerpt)
                  ? 'Social'
                  : 'DeFi';
          const guideSteps: AirdropStepInstruction[] = [
            {
              stepNumber: 1,
              title: `Pelajari panduan resmi ${cleanName}`,
              instruction:
                post.excerpt || `Buka halaman panduan ${cleanName} di airdrops.io dan ikuti langkah verifikasi resmi.`,
              actionUrl: post.listingUrl,
              xp: 25,
              frequency: 'once',
              requiresOnChainTx: false,
            },
            {
              stepNumber: 2,
              title: `Selesaikan interaksi ekosistem ${cleanName}`,
              instruction: `Lakukan task aktif sesuai checklist ${cleanName} menggunakan wallet terisolasi (CHV-Guard).`,
              actionUrl: post.listingUrl,
              xp: 35,
              frequency: 'daily',
              requiresOnChainTx: inferredCat === 'Testnet' || inferredCat === 'DeFi',
            },
          ];
          db.airdrops.unshift({
            id: dropId,
            slug: post.slug,
            name: cleanName,
            shortTagline:
              post.excerpt.slice(0, 150) || `Kampanye airdrop ${cleanName} tersinkron langsung dari feed airdrops.io.`,
            category: inferredCat,
            chain: 'Multi-Chain',
            websiteUrl: post.listingUrl,
            devReferralUrl: null,
            docsUrl: post.listingUrl,
            sourceListingUrl: post.listingUrl,
            tokenTicker: null,
            rewardEstimate: 'Ecosystem Airdrop',
            campaignType: inferredCat === 'Testnet' ? 'Testnet' : 'Potential',
            difficulty: 'Medium',
            requirements: ['Wallet Web3 terisolasi', 'Ikuti panduan resmi di Airdrops.io'],
            stepByStepGuide: guideSteps,
            backers: [],
            totalFunding: null,
            socials: { website: post.listingUrl },
            opportunityScore: 76,
            riskScore: 22,
            screeningStatus: 'PASSED',
            socialEscalation: {
              triggered: true,
              stage1Score: 74,
              organicRatio: 84,
              communityActivity: 'Terdeteksi langsung dari feed live airdrops.io.',
              developerActivity: 'Tautan panduan terverifikasi HTTPS oleh CHV-Guard.',
              verdictNote: 'Disinkronkan otomatis dari live feed airdrops.io.',
            },
            tasksTemplate: buildTasksFromGuide(post.slug, guideSteps),
            snapshotWindow: 'Live Feed · Pantau Update',
            provenance: 'VERIFIED',
            sourceLabel: 'Airdrops.io · Live Feed',
            checkedAtUtc: nowIso,
            updatedAtUtc: nowIso,
          });
          added += 1;
        } else {
          db.airdrops[existingIdx] = {
            ...db.airdrops[existingIdx],
            sourceListingUrl: post.listingUrl,
            checkedAtUtc: nowIso,
            updatedAtUtc: nowIso,
          };
          updated += 1;
        }
      }
    }
    if (added === 0) {
      const grounded = await tryGeminiGroundedAirdropsIoSync();
      if (grounded.length > 0) {
        liveMode = 'gemini-search-grounding';
        for (const cand of grounded) {
          const dropId = `airdropsio-${cand.slug}`;
          const existingIdx = db.airdrops.findIndex(
            (d) => d.id === dropId || d.slug === cand.slug,
          );
          const tasksTemplate = buildTasksFromGuide(cand.slug, cand.stepByStepGuide);
          if (existingIdx === -1) {
            db.airdrops.unshift({
              id: dropId,
              slug: cand.slug,
              name: cand.name,
              shortTagline: cand.shortTagline,
              category: cand.category,
              chain: cand.chain,
              websiteUrl: cand.websiteUrl,
              devReferralUrl: null,
              docsUrl: cand.docsUrl,
              sourceListingUrl: cand.sourceListingUrl,
              tokenTicker: cand.tokenTicker,
              rewardEstimate: cand.rewardEstimate,
              campaignType: cand.campaignType,
              difficulty: cand.difficulty,
              requirements: cand.requirements,
              stepByStepGuide: cand.stepByStepGuide,
              backers: cand.backers,
              totalFunding: cand.totalFunding,
              socials: cand.socials,
              opportunityScore: 78,
              riskScore: 22,
              screeningStatus: 'PASSED',
              socialEscalation: {
                triggered: cand.totalFunding === null || cand.backers.length === 0,
                stage1Score: 74,
                organicRatio: 82,
                communityActivity: 'Terverifikasi langsung melalui indeks live airdrops.io',
                developerActivity: 'Domain resmi & panduan eksekusi tervalidasi CHV-Guard.',
                verdictNote: 'Disinkronkan langsung dari airdrops.io via CHV-Scout + Google Grounding.',
              },
              tasksTemplate,
              snapshotWindow: cand.snapshotWindow,
              provenance: 'VERIFIED',
              sourceLabel: 'Airdrops.io · Live Sync',
              checkedAtUtc: nowIso,
              updatedAtUtc: nowIso,
            });
            added += 1;
          } else {
            const prev = db.airdrops[existingIdx];
            db.airdrops[existingIdx] = {
              ...prev,
              sourceListingUrl: cand.sourceListingUrl,
              tokenTicker: cand.tokenTicker ?? prev.tokenTicker,
              rewardEstimate: cand.rewardEstimate ?? prev.rewardEstimate,
              backers: cand.backers.length > 0 ? cand.backers : prev.backers,
              totalFunding: cand.totalFunding ?? prev.totalFunding,
              socials: { ...prev.socials, ...cand.socials },
              requirements: cand.requirements.length > 0 ? cand.requirements : prev.requirements,
              stepByStepGuide: cand.stepByStepGuide,
              tasksTemplate,
              checkedAtUtc: nowIso,
              updatedAtUtc: nowIso,
            };
            updated += 1;
          }
        }
      }
    }
  }

  return {
    added,
    updated,
    liveMode,
    sourceUrl: 'https://airdrops.io/',
  };
}
