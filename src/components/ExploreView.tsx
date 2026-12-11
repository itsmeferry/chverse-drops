import React, { useMemo, useState } from 'react';
import { AlertTriangle, ChevronRight, RefreshCw, Search, SlidersHorizontal } from 'lucide-react';
import {
  AirdropProject,
  DataProvenance,
  formatUtcTimestamp,
  PROVENANCE_META,
  SCORE_DISCLAIMER,
} from '../data/chverseData';
import { ProjectAvatar } from './ProjectAvatar';

interface ExploreViewProps {
  demoMode: boolean;
  projects: AirdropProject[];
  onSelectProject: (project: AirdropProject) => void;
  onToggleDemoMode: () => void;
}

type FilterOption = 'ALL' | DataProvenance;
type SimulatedViewState = 'populated' | 'loading' | 'empty' | 'error';

export const ExploreView: React.FC<ExploreViewProps> = ({
  demoMode,
  projects,
  onSelectProject,
  onToggleDemoMode,
}) => {
  const [query, setQuery] = useState('');
  const [provenanceFilter, setProvenanceFilter] = useState<FilterOption>('ALL');
  const [sortBy, setSortBy] = useState<'opportunity' | 'risk' | 'name'>('opportunity');
  const [viewState, setViewState] = useState<SimulatedViewState>('populated');

  const filtered = useMemo(() => {
    if (!demoMode) return [];
    const q = query.trim().toLowerCase();
    return projects
      .filter((p) => {
        const matchesProv = provenanceFilter === 'ALL' || p.provenance === provenanceFilter;
        const matchesQuery =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.network.toLowerCase().includes(q) ||
          p.shortTagline.toLowerCase().includes(q);
        return matchesProv && matchesQuery;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'risk') {
          return (a.riskScore.value ?? 999) - (b.riskScore.value ?? 999);
        }
        return (b.opportunityScore.value ?? -1) - (a.opportunityScore.value ?? -1);
      });
  }, [demoMode, projects, provenanceFilter, query, sortBy]);

  const filterButtons: Array<{ id: FilterOption; label: string }> = [
    { id: 'ALL', label: 'All' },
    { id: 'VERIFIED', label: 'Verified' },
    { id: 'ESTIMATED', label: 'Estimated' },
    { id: 'DEMO', label: 'Demo' },
    { id: 'UNVERIFIED', label: 'Unverified' },
    { id: 'STALE', label: 'Stale' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Explore Airdrops
          </h1>
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {SCORE_DISCLAIMER}
          </p>
        </div>

        {/* UI State Inspector per MASTER_BUILDER.md §8 (Populated / Loading / Empty / Error) */}
        <div
          className="inline-flex items-center gap-1 rounded-full border p-1 shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          {(['populated', 'loading', 'empty', 'error'] as SimulatedViewState[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setViewState(st)}
              className="min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold capitalize transition-colors"
              style={{
                backgroundColor:
                  viewState === st ? 'var(--md-sys-color-primary)' : 'transparent',
                color:
                  viewState === st
                    ? 'var(--md-sys-color-on-primary)'
                    : 'var(--md-sys-color-on-surface-variant)',
              }}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Rounded Search Input & Pill Filters matching Attachment 1 */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects or keywords..."
              aria-label="Search airdrop projects"
              className="min-h-[48px] w-full rounded-full border pl-11 pr-4 text-sm shadow-xs outline-none transition focus:ring-2"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            />
          </div>

          <div className="relative flex items-center">
            <SlidersHorizontal className="pointer-events-none absolute left-4 h-4 w-4 text-[var(--md-sys-color-on-surface-variant)]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'opportunity' | 'risk' | 'name')}
              aria-label="Sort projects"
              className="min-h-[48px] rounded-full border pl-10 pr-5 text-xs font-semibold shadow-xs outline-none"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              <option value="opportunity">Sort: Highest Opportunity</option>
              <option value="risk">Sort: Lowest Risk</option>
              <option value="name">Sort: Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Horizontal Filter Pill Row */}
        <div className="flex flex-wrap items-center gap-2">
          {filterButtons.map((btn) => {
            const active = provenanceFilter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setProvenanceFilter(btn.id)}
                className="min-h-[38px] whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold transition-all"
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
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* State Views */}
      {viewState === 'loading' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-40 border p-5 opacity-70"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-card)',
              }}
            >
              <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-3 h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-2 h-3 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      ) : viewState === 'error' ? (
        <div
          className="border p-8 text-center shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <AlertTriangle className="mx-auto h-8 w-8 text-rose-500" />
          <h2 className="font-display mt-3 text-base font-bold">Indexer Sync Failed</h2>
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Unable to reach upstream verification feed. Missing data is never fabricated.
          </p>
          <button
            type="button"
            onClick={() => setViewState('populated')}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-white"
            style={{ background: 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry Sync</span>
          </button>
        </div>
      ) : viewState === 'empty' || !demoMode || filtered.length === 0 ? (
        <div
          className="border p-8 text-center shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <h2 className="font-display text-base font-bold">
            {!demoMode ? 'Live Feed Offline' : 'No Matching Projects'}
          </h2>
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {!demoMode
              ? 'Demo Mode is turned off. Enable Demo Mode to inspect the 5 sample provenance states.'
              : 'Clear your active search query or provenance filter to restore all sample entries.'}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            {!demoMode ? (
              <button
                type="button"
                onClick={onToggleDemoMode}
                className="min-h-[44px] rounded-full px-5 py-2 text-xs font-semibold text-white"
                style={{ background: 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)' }}
              >
                Enable Demo Mode
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setProvenanceFilter('ALL');
                  setViewState('populated');
                }}
                className="min-h-[44px] rounded-full px-5 py-2 text-xs font-semibold text-white"
                style={{ background: 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)' }}
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((project) => {
            const prov = PROVENANCE_META[project.provenance];
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project)}
                className="flex flex-col justify-between border p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 active:scale-[0.99]"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  borderRadius: 'var(--md-shape-card)',
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <ProjectAvatar projectId={project.id} name={project.name} />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-base font-bold">{project.name}</h2>
                        <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true">
                          ·
                        </span>
                        <span className={`font-mono text-[11px] font-bold ${prov.toneClass}`}>
                          {prov.label}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                        {project.category} · {project.network}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                  {project.shortTagline}
                </p>

                <div
                  className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t pt-3 text-xs tabular-nums"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  <div className="flex items-center gap-5">
                    <div>
                      <span className="text-[var(--md-sys-color-on-surface-variant)]">
                        Opportunity{' '}
                      </span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {project.opportunityScore.value !== null
                          ? `${project.opportunityScore.value}/100`
                          : 'Insufficient data'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--md-sys-color-on-surface-variant)]">
                        Risk{' '}
                      </span>
                      <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                        {project.riskScore.value !== null
                          ? `${project.riskScore.value}/100`
                          : 'Insufficient data'}
                      </span>
                    </div>
                  </div>

                  <span className="font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    {formatUtcTimestamp(project.checkedAtUtc)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
