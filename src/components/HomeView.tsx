import React, { useMemo, useRef, useState } from 'react';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Box,
  CheckCircle2,
  Code2,
  ExternalLink,
  Globe,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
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

interface HomeViewProps {
  drops: AirdropDrop[];
  works: WorkEntry[];
  workerState: WorkerRunState | null;
  walletAddress: string;
  trackedDropIds: Set<string>;
  unreadReminders: number;
  isRefreshingWorker: boolean;
  onTriggerWorker: () => void;
  onStartTasks: (drop: AirdropDrop) => void;
  onOpenDetail: (drop: AirdropDrop) => void;
  onInspectUrl: (url: string, label: string) => void;
  onNavigateTab: (dest: 'chvai' | 'work') => void;
}

const CATEGORIES: Array<'All' | AirdropCategory> = [
  'All',
  'Testnet',
  'DeFi',
  'Social',
  'Node/DePIN',
  'Mini-App',
];

function buildQuickSocialButtons(drop: AirdropDrop) {
  const buttons: Array<{
    key: string;
    label: string;
    url: string;
    Icon: React.FC<{ className?: string }>;
  }> = [
    {
      key: 'web',
      label: `${drop.name} · Website`,
      url: drop.socials.website || drop.websiteUrl,
      Icon: Globe,
    },
  ];
  if (drop.socials.twitter) {
    buttons.push({
      key: 'x',
      label: `${drop.name} · X`,
      url: drop.socials.twitter,
      Icon: Users,
    });
  }
  if (drop.socials.discord) {
    buttons.push({
      key: 'discord',
      label: `${drop.name} · Discord`,
      url: drop.socials.discord,
      Icon: MessageCircle,
    });
  }
  if (drop.socials.telegram) {
    buttons.push({
      key: 'telegram',
      label: `${drop.name} · Telegram`,
      url: drop.socials.telegram,
      Icon: Send,
    });
  }
  if (drop.socials.github) {
    buttons.push({
      key: 'github',
      label: `${drop.name} · GitHub`,
      url: drop.socials.github,
      Icon: Code2,
    });
  }
  if (drop.sourceListingUrl) {
    buttons.push({
      key: 'airdropsio',
      label: `${drop.name} · Panduan Airdrops.io`,
      url: drop.sourceListingUrl,
      Icon: BookOpen,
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
  onTriggerWorker,
  onStartTasks,
  onOpenDetail,
  onInspectUrl,
  onNavigateTab,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | AirdropCategory>('All');
  const [searchText, setSearchText] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const device = useDeviceProfile();
  const listContainerRef = useRef<HTMLDivElement | null>(null);

  const passedDrops = useMemo(
    () => drops.filter((d) => d.screeningStatus === 'PASSED'),
    [drops],
  );

  const filteredDrops = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return passedDrops.filter((drop) => {
      const matchesCat = selectedCategory === 'All' || drop.category === selectedCategory;
      const matchesQuery =
        !q ||
        drop.name.toLowerCase().includes(q) ||
        drop.chain.toLowerCase().includes(q) ||
        drop.shortTagline.toLowerCase().includes(q) ||
        (drop.tokenTicker ?? '').toLowerCase().includes(q) ||
        drop.backers.some((b) => b.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [passedDrops, selectedCategory, searchText]);

  const columnCount = device.gridColumns >= 2 ? 2 : 1;
  const rowCount = Math.ceil(filteredDrops.length / columnCount);

  const rowVirtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => 408,
    overscan: 5,
    scrollMargin: listContainerRef.current?.offsetTop ?? 0,
  });

  const topPick = useMemo(() => {
    if (passedDrops.length === 0) return null;
    return [...passedDrops].sort((a, b) => b.opportunityScore - a.opportunityScore)[0];
  }, [passedDrops]);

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

  return (
    <div className="space-y-5">
      {/* Greeting & Worker Scan Header */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
            Selamat datang · <span className="font-mono font-semibold">{formatShortAddress(walletAddress)}</span>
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
          className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors hover:bg-black/5 disabled:opacity-50 dark:hover:bg-white/10"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshingWorker ? 'animate-spin' : ''}`} />
          <span>{isRefreshingWorker ? 'Syncing...' : 'Sync Airdrops.io'}</span>
        </button>
      </section>

      {/* Bento Grid: 1 Large Top Pick Card + 2 Side-by-Side Summary Cards */}
      <section className="space-y-3" aria-label="Bento overview">
        {topPick && (
          <article
            className="relative overflow-hidden border p-5 shadow-xs transition-shadow hover:shadow-md"
            style={{
              background:
                'radial-gradient(circle at 92% 14%, color-mix(in srgb, var(--md-sys-color-primary) 18%, transparent) 0%, transparent 55%), var(--md-sys-color-surface-container-lowest)',
              borderColor: 'color-mix(in srgb, var(--md-sys-color-primary) 30%, var(--md-sys-color-outline-variant))',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <ProjectAvatar projectId={topPick.id} name={topPick.name} size="lg" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--md-sys-color-primary)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Top Pick · {topPick.campaignType ?? 'Verified'}</span>
                  </div>
                  <h2 className="font-display mt-0.5 truncate text-xl font-bold sm:text-2xl">
                    {topPick.name}
                  </h2>
                  <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                    {topPick.category} · {topPick.chain}
                    {topPick.tokenTicker ? ` · ${topPick.tokenTicker}` : ''} ·{' '}
                    {topPick.totalFunding || 'Community Organik'}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-mono text-2xl font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                  {topPick.opportunityScore}
                  <span className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">/100</span>
                </div>
                <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                  Risk {topPick.riskScore}/100
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)] sm:text-sm">
              {topPick.shortTagline}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              <span>
                Backers:{' '}
                <strong className="text-[var(--md-sys-color-on-surface)]">
                  {topPick.backers.length > 0 ? topPick.backers.slice(0, 4).join(', ') : 'Organic Verified'}
                </strong>
              </span>
              <div className="flex items-center gap-1.5">
                {buildQuickSocialButtons(topPick).map(({ key, label, url, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    aria-label={label}
                    title={label}
                    onClick={() => onInspectUrl(url, label)}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                    style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => onOpenDetail(topPick)}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Detail &amp; Panduan ({topPick.tasksTemplate.length})</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onInspectUrl(
                      topPick.effectiveActionUrl,
                      `${topPick.name}${topPick.hasDevReferral ? ' (Verified Referral)' : ''}`,
                    )
                  }
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Portal</span>
                </button>
                <button
                  type="button"
                  onClick={() => onStartTasks(topPick)}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-bold shadow-xs"
                  style={{
                    backgroundColor: trackedDropIds.has(topPick.id)
                      ? 'var(--md-sys-color-primary-container)'
                      : 'var(--md-sys-color-primary)',
                    color: trackedDropIds.has(topPick.id)
                      ? 'var(--md-sys-color-on-primary-container)'
                      : 'var(--md-sys-color-on-primary)',
                  }}
                >
                  {trackedDropIds.has(topPick.id) ? (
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
            </div>
          </article>
        )}

        {/* 2 Side-by-Side Bento Cards: CHVAi & My Work */}
        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              void triggerLightHaptic();
              onNavigateTab('chvai');
            }}
            className="flex cursor-pointer flex-col justify-between border p-4 text-left shadow-xs transition-transform hover:-translate-y-0.5 active:scale-[0.99]"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary-container)',
                  color: 'var(--md-sys-color-on-primary-container)',
                }}
              >
                <Box className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--md-sys-color-on-surface-variant)]" />
            </div>

            <div className="mt-4">
              <div className="font-display text-sm font-bold sm:text-base">CHVAi Engine</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                {passedDrops.length} PASSED
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                {workerState?.escalatedPassedCount ?? 0} lolos Tahap 2 · Airdrops.io aktif
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              void triggerLightHaptic();
              onNavigateTab('work');
            }}
            className="flex cursor-pointer flex-col justify-between border p-4 text-left shadow-xs transition-transform hover:-translate-y-0.5 active:scale-[0.99]"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: 'var(--md-sys-color-secondary-container)',
                  color: 'var(--md-sys-color-on-secondary-container)',
                }}
              >
                <Wallet className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[var(--md-sys-color-on-surface-variant)]" />
            </div>

            <div className="mt-4">
              <div className="font-display text-sm font-bold sm:text-base">My Work</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums">
                {workStats.activeProjects} Proyek
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                {workStats.pct}% task selesai · {unreadReminders} reminder
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Search & Interactive Category Filter Tabs */}
      <section className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Cari proyek, ticker token, jaringan, atau backers..."
            className="min-h-[46px] w-full rounded-full border pl-11 pr-4 text-sm"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          />
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className="min-h-[38px] shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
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
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Virtualized 60/120/144Hz Curated Drops Feed */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Curated Drops · Airdrops.io</h2>
          <span className="font-mono text-xs font-semibold tabular-nums text-[var(--md-sys-color-primary)]">
            {filteredDrops.length} Lolos PASSED
          </span>
        </div>

        {filteredDrops.length === 0 ? (
          <div
            className="border p-8 text-center shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <p className="font-display text-base font-bold">Belum ada drops di filter ini</p>
            <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Ubah kategori atau jalankan Sync Airdrops.io untuk memindai daftar terbaru.
            </p>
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
                  className="absolute left-0 top-0 grid w-full gap-4 pb-4"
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
                    const fundingDisplay =
                      drop.totalFunding || 'Undisclosed (Eskalasi Sosial)';
                    const backersDisplay =
                      drop.backers.length > 0
                        ? drop.backers.join(' · ')
                        : 'Community-Backed Organik';
                    const quickSocials = buildQuickSocialButtons(drop);

                    return (
                      <article
                        key={drop.id}
                        className="chverse-card-auto flex flex-col justify-between border p-5 shadow-xs transition-shadow hover:shadow-md"
                        style={{
                          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                          borderColor: 'var(--md-sys-color-outline-variant)',
                          borderRadius: 'var(--md-shape-card)',
                        }}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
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
                              <div className="min-w-0">
                                <h3 className="font-display truncate text-base font-bold">
                                  {drop.name}
                                </h3>
                                <div className="mt-0.5 truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">
                                  {drop.category} · {drop.chain}
                                  {drop.tokenTicker ? ` · ${drop.tokenTicker}` : ''}
                                </div>
                              </div>
                            </button>

                            <div className="shrink-0 text-right">
                              <div className="font-mono text-sm font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                                {drop.opportunityScore}/100
                              </div>
                              <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                                Risk {drop.riskScore}/100
                              </div>
                            </div>
                          </div>

                          <p className="mt-3 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)] sm:text-sm">
                            {drop.shortTagline}
                          </p>

                          <div
                            className="mt-4 space-y-1.5 border-t pt-3 text-xs"
                            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[var(--md-sys-color-on-surface-variant)]">
                                Fundraising
                              </span>
                              <span className="text-right font-semibold">{fundingDisplay}</span>
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[var(--md-sys-color-on-surface-variant)]">
                                Backers
                              </span>
                              <span className="max-w-[68%] truncate text-right font-medium">
                                {backersDisplay}
                              </span>
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[var(--md-sys-color-on-surface-variant)]">
                                Reward
                              </span>
                              <span className="max-w-[68%] truncate text-right font-medium">
                                {drop.rewardEstimate || drop.campaignType || 'Ecosystem Points'}
                              </span>
                            </div>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[var(--md-sys-color-on-surface-variant)]">
                                Snapshot
                              </span>
                              <span className="text-right font-medium">
                                {drop.difficulty ? `${drop.difficulty} · ` : ''}
                                {drop.snapshotWindow || 'Pantau Update'}
                              </span>
                            </div>
                          </div>

                          {/* Official Socials & Source Links Strip */}
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
                              {drop.sourceLabel}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {quickSocials.map(({ key, label, url, Icon }) => (
                                <button
                                  key={key}
                                  type="button"
                                  aria-label={label}
                                  title={label}
                                  onClick={() => onInspectUrl(url, label)}
                                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                                >
                                  <Icon className="h-3.5 w-3.5" />
                                </button>
                              ))}
                            </div>
                          </div>

                          {drop.socialEscalation.triggered && (
                            <div className="mt-3 flex items-start gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>
                                <strong>Social Escalation Verified:</strong> Organik{' '}
                                {drop.socialEscalation.organicRatio}% ·{' '}
                                {drop.socialEscalation.communityActivity}
                              </span>
                            </div>
                          )}

                          {isExpanded && (
                            <div
                              className="mt-3 space-y-2 border-t pt-3 text-xs text-[var(--md-sys-color-on-surface-variant)]"
                              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                            >
                              <div className="flex items-center justify-between gap-2 font-semibold text-[var(--md-sys-color-on-surface)]">
                                <span>
                                  Panduan Langkah ({drop.tasksTemplate.length} Task)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onOpenDetail(drop)}
                                  className="cursor-pointer text-[11px] font-bold text-[var(--md-sys-color-primary)] hover:underline"
                                >
                                  Buka Detail Penuh →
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
                                    {t.description && (
                                      <p className="mt-0.5 text-[11px] leading-relaxed">
                                        {t.description}
                                      </p>
                                    )}
                                  </li>
                                ))}
                              </ul>
                              <p className="text-[11px]">
                                Catatan CHVAi: {drop.socialEscalation.verdictNote}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenDetail(drop)}
                              className="min-h-[40px] cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                            >
                              Detail Lengkap
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedId(isExpanded ? null : drop.id);
                                window.requestAnimationFrame(() => rowVirtualizer.measure());
                              }}
                              className="min-h-[40px] cursor-pointer rounded-full border px-3 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                            >
                              {isExpanded ? 'Tutup' : `Steps (${drop.tasksTemplate.length})`}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onStartTasks(drop)}
                            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold shadow-xs transition-opacity hover:opacity-95"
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
                                <span>Buka di My Work</span>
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

