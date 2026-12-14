import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Box,
  CheckCircle2,
  Clock,
  Coins,
  Layers,
  Loader2,
  Radar,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  AirdropCategory,
  AirdropDrop,
  formatShortAddress,
  SCORE_DISCLAIMER,
  WorkerRunState,
  WorkEntry,
} from '../data/chverseData';
import { triggerLightHaptic } from '../lib/capacitorBridge';
import { useDeviceProfile } from '../lib/useDeviceProfile';
import { ProjectAvatar } from './ProjectAvatar';
import { SocialIconByKey } from './SocialIcons';

interface HomeViewProps {
  drops: AirdropDrop[];
  works: WorkEntry[];
  workerState: WorkerRunState | null;
  walletAddress: string;
  trackedDropIds: Set<string>;
  unreadReminders: number;
  isRefreshingWorker: boolean;
  isSearchingLive?: boolean;
  lastLiveSyncIso?: string | null;
  onTriggerWorker: () => void;
  onLiveSearchAirdrop?: (query: string) => Promise<void>;
  onStartTasks: (drop: AirdropDrop) => void;
  onOpenDetail: (drop: AirdropDrop) => void;
  onInspectUrl: (url: string, label: string) => void;
  onNavigateTab: (dest: 'chvai' | 'work') => void;
}

type SortMode = 'score' | 'latest' | 'easy';

const CATEGORIES: Array<'All' | AirdropCategory> = [
  'All',
  'Testnet',
  'DeFi',
  'Social',
  'Node/DePIN',
  'Mini-App',
];

function formatRelativeSync(iso: string | null | undefined): string {
  if (!iso) return 'Live';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 45) return 'Baru saja';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m lalu`;
  return `${Math.floor(diffSec / 3600)}j lalu`;
}

function buildQuickSocialButtons(drop: AirdropDrop) {
  const buttons: Array<{
    key: string;
    label: string;
    url: string;
  }> = [
    {
      key: 'web',
      label: `${drop.name} · Website`,
      url: drop.socials.website || drop.websiteUrl,
    },
  ];
  if (drop.socials.twitter) {
    buttons.push({ key: 'x', label: `${drop.name} · X`, url: drop.socials.twitter });
  }
  if (drop.socials.discord) {
    buttons.push({ key: 'discord', label: `${drop.name} · Discord`, url: drop.socials.discord });
  }
  if (drop.socials.telegram) {
    buttons.push({ key: 'telegram', label: `${drop.name} · Telegram`, url: drop.socials.telegram });
  }
  if (drop.socials.github) {
    buttons.push({ key: 'github', label: `${drop.name} · GitHub`, url: drop.socials.github });
  }
  if (drop.socials.medium) {
    buttons.push({ key: 'medium', label: `${drop.name} · Medium`, url: drop.socials.medium });
  }
  if (drop.sourceListingUrl) {
    buttons.push({
      key: 'airdropsio',
      label: `${drop.name} · Panduan Airdrops.io`,
      url: drop.sourceListingUrl,
    });
  }
  return buttons;
}

export const HomeView: React.FC<HomeViewProps> = ({
  drops,
  works,
  workerState,
  walletAddress,
  trackedDropIds,
  unreadReminders,
  isRefreshingWorker,
  isSearchingLive = false,
  lastLiveSyncIso,
  onTriggerWorker,
  onLiveSearchAirdrop,
  onStartTasks,
  onOpenDetail,
  onInspectUrl,
  onNavigateTab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | AirdropCategory>('All');
  const [sortMode, setSortMode] = useState<SortMode>('score');
  const [searchText, setSearchText] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [scrollMargin, setScrollMargin] = useState(0);
  const device = useDeviceProfile();
  const listContainerRef = useRef<HTMLDivElement | null>(null);

  const passedDrops = useMemo(
    () => drops.filter((d) => d.screeningStatus === 'PASSED'),
    [drops],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: passedDrops.length };
    for (const cat of CATEGORIES) {
      if (cat !== 'All') counts[cat] = 0;
    }
    for (const d of passedDrops) {
      counts[d.category] = (counts[d.category] || 0) + 1;
    }
    return counts;
  }, [passedDrops]);

  const topPickId = useMemo(() => {
    if (passedDrops.length === 0) return null;
    return [...passedDrops].sort((a, b) => b.opportunityScore - a.opportunityScore)[0].id;
  }, [passedDrops]);

  const filteredDrops = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const list = passedDrops.filter((drop) => {
      const matchesCat = selectedCategory === 'All' || drop.category === selectedCategory;
      const matchesQuery =
        !q ||
        drop.name.toLowerCase().includes(q) ||
        drop.chain.toLowerCase().includes(q) ||
        drop.category.toLowerCase().includes(q) ||
        (drop.campaignType ?? '').toLowerCase().includes(q) ||
        (drop.rewardEstimate ?? '').toLowerCase().includes(q) ||
        drop.shortTagline.toLowerCase().includes(q) ||
        (drop.tokenTicker ?? '').toLowerCase().includes(q) ||
        drop.backers.some((b) => b.toLowerCase().includes(q)) ||
        (drop.requirements ?? []).some((r) => r.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });

    if (sortMode === 'latest') {
      return [...list].sort(
        (a, b) => new Date(b.updatedAtUtc).getTime() - new Date(a.updatedAtUtc).getTime(),
      );
    }
    if (sortMode === 'easy') {
      const rank = { Easy: 0, Medium: 1, Hard: 2 };
      return [...list].sort((a, b) => {
        const ra = rank[a.difficulty ?? 'Medium'];
        const rb = rank[b.difficulty ?? 'Medium'];
        if (ra !== rb) return ra - rb;
        return b.opportunityScore - a.opportunityScore;
      });
    }
    return [...list].sort((a, b) => b.opportunityScore - a.opportunityScore);
  }, [passedDrops, selectedCategory, searchText, sortMode]);

  const columnCount = device.gridColumns >= 2 ? 2 : 1;
  const rowCount = Math.ceil(filteredDrops.length / columnCount);

  useLayoutEffect(() => {
    const el = listContainerRef.current;
    if (!el) return;
    const syncOffset = () => setScrollMargin(el.offsetTop);
    syncOffset();
    const ro = new ResizeObserver(syncOffset);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, [filteredDrops.length, selectedCategory, searchText]);

  const rowVirtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => 390,
    overscan: 5,
    scrollMargin,
  });

  const workStats = useMemo(() => {
    const totalTasks = works.reduce((acc, w) => acc + w.tasks.length, 0);
    const doneTasks = works.reduce(
      (acc, w) => acc + w.tasks.filter((t) => t.completed).length,
      0,
    );
    const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
    return { activeProjects: works.length, totalTasks, doneTasks, pct };
  }, [works]);

  const virtualRows = rowVirtualizer.getVirtualItems();
  const syncLabel = formatRelativeSync(lastLiveSyncIso ?? workerState?.lastRunAtUtc);

  return (
    <div className="space-y-4">
      {/* Compact Header + Realtime Sync Status */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
            <span className="font-mono font-semibold">{formatShortAddress(walletAddress)}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="chverse-live-dot h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Live · {syncLabel}</span>
            </span>
          </div>
          <h1 className="font-display mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">
            CHVerse Discovery
          </h1>
        </div>

        <button
          type="button"
          disabled={isRefreshingWorker}
          onClick={() => {
            void triggerLightHaptic();
            onTriggerWorker();
          }}
          className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/10"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshingWorker ? 'animate-spin' : ''}`} />
          <span>{isRefreshingWorker ? 'Syncing...' : 'Sync Realtime'}</span>
        </button>
      </section>

      {/* Slim Quick-Jump Strip: CHVAi Engine & My Work */}
      <section className="grid grid-cols-2 gap-2.5" aria-label="Ringkasan cepat">
        <button
          type="button"
          onClick={() => {
            void triggerLightHaptic();
            onNavigateTab('chvai');
          }}
          className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.99]"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
            >
              <Box className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold">CHVAi Radar</div>
              <div className="truncate font-mono text-[11px] font-semibold text-[var(--md-sys-color-primary)]">
                {passedDrops.length} PASSED
              </div>
            </div>
          </div>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
        </button>

        <button
          type="button"
          onClick={() => {
            void triggerLightHaptic();
            onNavigateTab('work');
          }}
          className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.99]"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--md-sys-color-secondary-container)',
                color: 'var(--md-sys-color-on-secondary-container)',
              }}
            >
              <Wallet className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold">My Work</div>
              <div className="truncate font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                {workStats.activeProjects} Proyek · {workStats.pct}%
                {unreadReminders > 0 ? ` · ${unreadReminders} alert` : ''}
              </div>
            </div>
          </div>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
        </button>
      </section>

      {/* Active Airdrop Search & Category Filter Pills */}
      <section className="space-y-2.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (searchText.trim().length >= 2 && filteredDrops.length === 0 && onLiveSearchAirdrop) {
              void onLiveSearchAirdrop(searchText.trim());
            }
          }}
          className="relative flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Cari airdrop, ticker, chain, atau backers..."
              aria-label="Cari airdrop"
              className="min-h-[46px] w-full rounded-full border pl-11 pr-10 text-sm"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            />
            {searchText && (
              <button
                type="button"
                onClick={() => setSearchText('')}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {searchText.trim().length >= 2 && onLiveSearchAirdrop && (
            <button
              type="button"
              disabled={isSearchingLive}
              onClick={() => {
                void triggerLightHaptic();
                void onLiveSearchAirdrop(searchText.trim());
              }}
              className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-bold shadow-xs transition-opacity hover:opacity-95 disabled:opacity-50"
              style={{
                backgroundColor: 'var(--md-sys-color-primary)',
                color: 'var(--md-sys-color-on-primary)',
              }}
              title="Cari & audit live airdrop dengan 8-Agent CHVAi"
            >
              {isSearchingLive ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Radar className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Cari Live</span>
            </button>
          )}
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto pb-0.5">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const count = categoryCounts[category] ?? 0;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    void triggerLightHaptic();
                    setSelectedCategory(category);
                  }}
                  className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-surface-container-lowest)',
                    borderColor: active
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-outline-variant)',
                    color: active
                      ? 'var(--md-sys-color-on-primary)'
                      : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  <span>{category}</span>
                  <span className="font-mono text-[10px] opacity-80">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Compact Sort Pills */}
          <div
            className="flex shrink-0 items-center gap-1 rounded-full border p-0.5 text-[11px]"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          >
            {(
              [
                { id: 'score', label: 'Top' },
                { id: 'latest', label: 'Terbaru' },
                { id: 'easy', label: 'Easy' },
              ] as Array<{ id: SortMode; label: string }>
            ).map((opt) => {
              const active = sortMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortMode(opt.id)}
                  className="cursor-pointer rounded-full px-2.5 py-1 font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--md-sys-color-primary-container)' : 'transparent',
                    color: active
                      ? 'var(--md-sys-color-on-primary-container)'
                      : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Curated Drops Feed with Info Pills */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold sm:text-lg">Curated Drops</h2>
          <span className="font-mono text-xs font-semibold tabular-nums text-[var(--md-sys-color-primary)]">
            {filteredDrops.length} Lolos PASSED
          </span>
        </div>

        {filteredDrops.length === 0 ? (
          <div
            className="border p-7 text-center shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <p className="font-display text-base font-bold">
              {searchText.trim()
                ? `Tidak ditemukan "${searchText.trim()}" di katalog lokal`
                : 'Belum ada drops di filter ini'}
            </p>
            <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              {searchText.trim()
                ? 'Jalankan pencarian live CHVAi 8-Agent untuk memindai dan memverifikasi proyek ini secara real-time.'
                : 'Ubah kategori atau jalankan Sync Realtime untuk memperbarui daftar.'}
            </p>
            {searchText.trim().length >= 2 && onLiveSearchAirdrop && (
              <button
                type="button"
                disabled={isSearchingLive}
                onClick={() => void onLiveSearchAirdrop(searchText.trim())}
                className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary)',
                  color: 'var(--md-sys-color-on-primary)',
                }}
              >
                {isSearchingLive ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Radar className="h-4 w-4" />
                )}
                <span>
                  {isSearchingLive
                    ? 'Memindai dengan CHVAi...'
                    : `Cari Live "${searchText.trim()}"`}
                </span>
              </button>
            )}
          </div>
        ) : (
          <div
            ref={listContainerRef}
            className="relative w-full"
            style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
          >
            {virtualRows.map((virtualRow) => {
              const startIndex = virtualRow.index * columnCount;
              const rowItems = filteredDrops.slice(startIndex, startIndex + columnCount);

              return (
                <div
                  key={virtualRow.key}
                  data-index={virtualRow.index}
                  ref={rowVirtualizer.measureElement}
                  className="absolute left-0 top-0 grid w-full gap-3.5 pb-3.5"
                  style={{
                    gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
                    transform: `translate3d(0, ${
                      virtualRow.start - rowVirtualizer.options.scrollMargin
                    }px, 0)`,
                  }}
                >
                  {rowItems.map((drop) => {
                    const isTracked = trackedDropIds.has(drop.id);
                    const isExpanded = expandedId === drop.id;
                    const isTopPick = drop.id === topPickId;
                    const fundingDisplay = drop.totalFunding || 'Organic Verified';
                    const backersDisplay =
                      drop.backers.length > 0
                        ? drop.backers.length > 2
                          ? `${drop.backers.slice(0, 2).join(', ')} +${drop.backers.length - 2}`
                          : drop.backers.join(', ')
                        : null;
                    const rewardDisplay =
                      drop.rewardEstimate || drop.campaignType || 'Ecosystem Points';
                    const quickSocials = buildQuickSocialButtons(drop);

                    return (
                      <article
                        key={drop.id}
                        className="chverse-card-auto flex flex-col justify-between border p-4 shadow-xs transition-shadow hover:shadow-md sm:p-5"
                        style={{
                          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                          borderColor: isTopPick
                            ? 'color-mix(in srgb, var(--md-sys-color-primary) 34%, var(--md-sys-color-outline-variant))'
                            : 'var(--md-sys-color-outline-variant)',
                          borderRadius: 'var(--md-shape-card)',
                        }}
                      >
                        <div>
                          {/* Card Header */}
                          <div className="flex items-start justify-between gap-2.5">
                            <button
                              type="button"
                              onClick={() => onOpenDetail(drop)}
                              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                            >
                              <ProjectAvatar
                                projectId={drop.id}
                                name={drop.name}
                                size="md"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <h3 className="font-display truncate text-base font-bold">
                                    {drop.name}
                                  </h3>
                                  {drop.tokenTicker && (
                                    <span className="rounded-full bg-[var(--md-sys-color-surface-container)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--md-sys-color-on-surface)]">
                                      {drop.tokenTicker}
                                    </span>
                                  )}
                                  {isTopPick && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--md-sys-color-primary-container)] px-2 py-0.5 text-[10px] font-bold text-[var(--md-sys-color-on-primary-container)]">
                                      <Sparkles className="h-2.5 w-2.5" />
                                      Top Pick
                                    </span>
                                  )}
                                </div>
                                <div className="mt-0.5 truncate text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
                                  {drop.sourceLabel}
                                </div>
                              </div>
                            </button>

                            {/* Score Pill */}
                            <div className="shrink-0 text-right">
                              <div className="inline-flex items-center gap-1 rounded-full bg-[var(--md-sys-color-primary-container)] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[var(--md-sys-color-on-primary-container)]">
                                <TrendingUp className="h-3 w-3" />
                                <span>{drop.opportunityScore}</span>
                              </div>
                              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-sys-color-on-surface-variant)]">
                                Risk {drop.riskScore}
                              </div>
                            </div>
                          </div>

                          {/* Tagline */}
                          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                            {drop.shortTagline}
                          </p>

                          {/* Info Pills Grid */}
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            <span className="chverse-info-pill chverse-info-pill-primary">
                              <Layers className="h-3 w-3 shrink-0" />
                              <span>
                                {drop.category}
                                {drop.campaignType ? ` · ${drop.campaignType}` : ''}
                              </span>
                            </span>

                            <span className="chverse-info-pill">
                              <Box className="h-3 w-3 shrink-0 text-[var(--md-sys-color-primary)]" />
                              <span className="truncate">{drop.chain}</span>
                            </span>

                            <span className="chverse-info-pill chverse-info-pill-secondary">
                              <Coins className="h-3 w-3 shrink-0" />
                              <span className="truncate">{fundingDisplay}</span>
                            </span>

                            <span className="chverse-info-pill chverse-info-pill-tertiary">
                              <Sparkles className="h-3 w-3 shrink-0" />
                              <span className="truncate">{rewardDisplay}</span>
                            </span>

                            <span className="chverse-info-pill">
                              <Clock className="h-3 w-3 shrink-0" />
                              <span className="truncate">
                                {drop.difficulty ? `${drop.difficulty} · ` : ''}
                                {drop.snapshotWindow || 'Pantau Update'}
                              </span>
                            </span>

                            {backersDisplay && (
                              <span className="chverse-info-pill">
                                <Users className="h-3 w-3 shrink-0" />
                                <span className="truncate">{backersDisplay}</span>
                              </span>
                            )}
                          </div>

                          {/* Official Social Media Brand Icons Strip */}
                          <div
                            className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5"
                            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              {quickSocials.map(({ key, label, url }) => (
                                <button
                                  key={key}
                                  type="button"
                                  aria-label={label}
                                  title={label}
                                  onClick={() => onInspectUrl(url, label)}
                                  className="chverse-social-chip cursor-pointer"
                                >
                                  <SocialIconByKey platform={key} className="h-3.5 w-3.5" />
                                </button>
                              ))}
                            </div>

                            {drop.socialEscalation.triggered && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                <ShieldCheck className="h-3 w-3 shrink-0" />
                                <span>Organik {drop.socialEscalation.organicRatio}%</span>
                              </span>
                            )}
                          </div>

                          {/* Expandable Quick Steps */}
                          {isExpanded && (
                            <div
                              className="mt-3 space-y-2 border-t pt-3 text-xs text-[var(--md-sys-color-on-surface-variant)]"
                              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                            >
                              <div className="flex items-center justify-between gap-2 font-semibold text-[var(--md-sys-color-on-surface)]">
                                <span>Panduan ({drop.tasksTemplate.length} Task)</span>
                                <button
                                  type="button"
                                  onClick={() => onOpenDetail(drop)}
                                  className="cursor-pointer text-[11px] font-bold text-[var(--md-sys-color-primary)] hover:underline"
                                >
                                  Detail Penuh →
                                </button>
                              </div>
                              <ul className="space-y-1.5">
                                {drop.tasksTemplate.map((t) => (
                                  <li key={t.id} className="leading-relaxed">
                                    <span className="font-semibold text-[var(--md-sys-color-on-surface)]">
                                      {t.title}
                                    </span>{' '}
                                    <span className="font-mono text-[11px]">
                                      ({t.frequency} · +{t.xp} XP)
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* Card Action Footer */}
                        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenDetail(drop)}
                              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                            >
                              <BookOpen className="h-3.5 w-3.5" />
                              <span>Detail</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedId(isExpanded ? null : drop.id);
                                window.requestAnimationFrame(() => rowVirtualizer.measure());
                              }}
                              className="min-h-[38px] cursor-pointer rounded-full border px-3 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                            >
                              {isExpanded ? 'Tutup' : `Steps (${drop.tasksTemplate.length})`}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onStartTasks(drop)}
                            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold shadow-xs transition-opacity hover:opacity-95"
                            style={{
                              backgroundColor: isTracked
                                ? 'var(--md-sys-color-primary-container)'
                                : 'var(--md-sys-color-primary)',
                              color: isTracked
                                ? 'var(--md-sys-color-on-primary-container)'
                                : 'var(--md-sys-color-on-primary)',
                            }}
                          >
                            {isTracked ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Di My Work</span>
                              </>
                            ) : (
                              <>
                                <span>Start Tasks</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </>
                            )}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <p className="flex items-center gap-1.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        <span>{SCORE_DISCLAIMER}</span>
      </p>
    </div>
  );
};
