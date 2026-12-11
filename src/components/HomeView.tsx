import React from 'react';
import { ArrowRight, Bot, CheckCircle2, Layers, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import {
  AirdropProject,
  PROVENANCE_META,
  SCORE_DISCLAIMER,
  TaskItem,
  TrackerEntry,
} from '../data/chverseData';
import { NavDestination } from './AppShell';

interface HomeViewProps {
  demoMode: boolean;
  projects: AirdropProject[];
  tasks: TaskItem[];
  trackerEntries: TrackerEntry[];
  onNavigate: (dest: NavDestination) => void;
  onSelectProject: (project: AirdropProject) => void;
  onToggleDemoMode: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  demoMode,
  projects,
  tasks,
  trackerEntries,
  onNavigate,
  onSelectProject,
  onToggleDemoMode,
}) => {
  const completedTasks = tasks.filter((t) => t.completed).length;
  const visibleProjects = demoMode ? projects : [];

  return (
    <div className="space-y-6">
      {/* Demo / Live Isolation Notice */}
      <section
        className="flex flex-wrap items-center justify-between gap-4 border px-5 py-3.5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-low)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex items-center gap-3 text-xs">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
          <div>
            <span className="font-semibold">
              {demoMode ? 'DEMO MODE ACTIVE' : 'LIVE MODE (OFFLINE INDEXER)'}
            </span>
            <span className="mx-2 text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true">
              ·
            </span>
            <span className="text-[var(--md-sys-color-on-surface-variant)]">
              {demoMode
                ? 'Sample opportunities are clearly labeled and isolated from live market feeds. Walletless browsing enabled.'
                : 'Sample records are hidden. Switch to Demo Mode to explore interactive previews.'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleDemoMode}
          className="min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          {demoMode ? 'Hide Demo Data' : 'Enable Demo Mode'}
        </button>
      </section>

      {/* Hero Split Banner */}
      <section
        className="grid grid-cols-1 items-stretch overflow-hidden border lg:grid-cols-12"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              <span>Android 17 Material You</span>
              <span aria-hidden="true">·</span>
              <span>Walletless Intelligence</span>
            </div>
            <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Discover and verify airdrop opportunities clearly
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              CHVerse Drops separates Opportunity and Risk scores, cites primary evidence with freshness
              timestamps, and keeps every task and tracker entry under your control.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--md-sys-color-primary)',
                color: 'var(--md-sys-color-on-primary)',
              }}
            >
              <span>Open Airdrop Radar</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('chvai')}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
            >
              <Bot className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
              <span>Ask CHVAi Analyst</span>
            </button>
          </div>
        </div>

        <div
          className="relative min-h-[220px] lg:col-span-5"
          style={{ backgroundColor: 'var(--md-sys-color-primary-container)' }}
        >
          <img
            src="/src/assets/images/chverse_hero_radar_1796999520912.jpg"
            alt="CHVerse Drops concentric airdrop radar glass sculpture"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="text-xs font-medium text-cyan-200">
              Airdrop Radar · {visibleProjects.length} Sample Entries
            </div>
            <div className="font-display mt-0.5 text-lg font-semibold">
              Explainable Dual-Scoring Engine
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 3-Metric Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('tracker')}
          className="flex items-center justify-between border p-5 text-left transition-transform active:scale-[0.99]"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div>
            <div className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              Tracked Projects
            </div>
            <div className="font-display mt-1 text-2xl font-bold tabular-nums">
              {trackerEntries.length}
            </div>
          </div>
          <div
            className="flex h-11 w-11 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--md-sys-color-primary-container)',
              color: 'var(--md-sys-color-on-primary-container)',
            }}
          >
            <Layers className="h-5 w-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="flex items-center justify-between border p-5 text-left transition-transform active:scale-[0.99]"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div>
            <div className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              Checklist Completed
            </div>
            <div className="font-display mt-1 text-2xl font-bold tabular-nums">
              {completedTasks} / {tasks.length}
            </div>
          </div>
          <div
            className="flex h-11 w-11 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--md-sys-color-secondary-container)',
              color: 'var(--md-sys-color-on-secondary-container)',
            }}
          >
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="flex items-center justify-between border p-5 text-left transition-transform active:scale-[0.99]"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div>
            <div className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              Android SDK Target
            </div>
            <div className="font-display mt-1 text-2xl font-bold tabular-nums">API 37</div>
          </div>
          <div
            className="flex h-11 w-11 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--md-sys-color-tertiary-container)',
              color: 'var(--md-sys-color-on-tertiary-container)',
            }}
          >
            <SlidersHorizontal className="h-5 w-5" />
          </div>
        </button>
      </section>

      {/* Featured Opportunities + CHVAi Mascot Spotlight */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className="border p-6 lg:col-span-8"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold">Featured Opportunities</h2>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                {SCORE_DISCLAIMER}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="min-h-[40px] shrink-0 whitespace-nowrap text-xs font-semibold text-[var(--md-sys-color-primary)] hover:underline"
            >
              View All
            </button>
          </div>

          {visibleProjects.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold">No live indexer connected</p>
              <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                Live project feeds are offline in this standalone preview. Enable Demo Mode to inspect sample
                projects.
              </p>
              <button
                type="button"
                onClick={onToggleDemoMode}
                className="mt-4 min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary)',
                  color: 'var(--md-sys-color-on-primary)',
                }}
              >
                Enable Demo Mode
              </button>
            </div>
          ) : (
            <div className="mt-4 divide-y" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
              {visibleProjects.slice(0, 4).map((project) => {
                const prov = PROVENANCE_META[project.provenance];
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="flex w-full flex-wrap items-center justify-between gap-4 py-4 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-semibold">{project.name}</span>
                        <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true">
                          ·
                        </span>
                        <span className={`font-mono text-xs font-semibold ${prov.toneClass}`}>
                          {prov.label}
                        </span>
                        <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                          {project.category} / {project.network}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">
                        {project.shortTagline}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-6 tabular-nums">
                      <div>
                        <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                          Opportunity
                        </div>
                        <div className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">
                          {project.opportunityScore.value !== null
                            ? `${project.opportunityScore.value}/100`
                            : 'Insufficient data'}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                          Risk
                        </div>
                        <div className="font-mono text-sm font-bold text-amber-600 dark:text-amber-400">
                          {project.riskScore.value !== null
                            ? `${project.riskScore.value}/100`
                            : 'Insufficient data'}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* CHVAi Mascot Companion Card */}
        <div
          className="flex flex-col justify-between border p-6 lg:col-span-4"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div>
            <div className="flex items-center gap-4">
              <img
                src="/src/assets/images/chverse_ai_mascot_1796999519893.jpg"
                alt="CHVerse AI mascot robot"
                referrerPolicy="no-referrer"
                className="h-16 w-16 shrink-0 rounded-2xl object-cover"
              />
              <div>
                <h2 className="font-display text-base font-bold">CHVAi Research</h2>
                <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  Facts · Estimates · Suggestions
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              Run structured research briefs powered by server-side Gemini. Every answer explicitly separates
              verified facts, calculated estimates, and missing evidence.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('chvai')}
            className="mt-5 min-h-[44px] w-full rounded-xl px-4 py-2.5 text-xs font-semibold transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--md-sys-color-secondary-container)',
              color: 'var(--md-sys-color-on-secondary-container)',
            }}
          >
            Launch CHVAi Analyst
          </button>
        </div>
      </section>
    </div>
  );
};
