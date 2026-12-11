import React from 'react';
import {
  Bot,
  CheckCircle2,
  ChevronRight,
  Compass,
  Radar,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  AirdropProject,
  CHV_AGENTS,
  PROVENANCE_META,
  SCORE_DISCLAIMER,
  TaskItem,
  TrackerEntry,
} from '../data/chverseData';
import { NavDestination } from './AppShell';
import { DynamicMascot } from './DynamicMascot';
import { ProjectAvatar } from './ProjectAvatar';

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
  const checklistPct = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const visibleProjects = demoMode ? projects : [];

  return (
    <div className="space-y-6">
      {/* Greeting Header + Quiet Demo Toggle */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Good morning
          </h1>
          <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
            Find the best airdrop opportunities with transparent evidence
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleDemoMode}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
          <span>{demoMode ? 'Demo Dataset Active' : 'Live Indexer Offline'}</span>
        </button>
      </section>

      {/* Primary Focal Anchor: Vibrant Sky-Blue Airdrop Radar Gradient Hero + 3 KPI Tiles (Attachment 1 & 2) */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Vibrant Sky Blue Airdrop Radar Card */}
        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="group relative flex items-center justify-between gap-4 overflow-hidden p-5 text-left text-white shadow-[0_18px_36px_-14px_rgba(2,132,199,0.5)] transition-transform active:scale-[0.99] lg:col-span-6"
          style={{
            background: 'linear-gradient(135deg, #00B8D9 0%, #0284C7 52%, #2563EB 100%)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-xs">
              <Radar className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-xs font-medium text-cyan-100">Airdrop Radar</div>
              <div className="font-display mt-0.5 text-xl font-bold tracking-tight tabular-nums sm:text-2xl">
                {visibleProjects.length} {demoMode ? 'Sample Opportunities' : 'Live Opportunities'}
              </div>
              <div className="mt-1 text-xs text-cyan-50/90">
                Walletless discovery · Separated Opportunity & Risk scores
              </div>
            </div>
          </div>

          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5">
            <ChevronRight className="h-5 w-5" />
          </span>
        </button>

        {/* 3 Compact White Metric Tiles matching Attachment 1 */}
        <div className="grid grid-cols-3 gap-3 lg:col-span-6">
          <button
            type="button"
            onClick={() => onNavigate('tracker')}
            className="flex flex-col items-center justify-center border p-4 text-center shadow-xs transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              <Compass className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Tracked</span>
            </div>
            <div className="font-display mt-1.5 text-2xl font-bold tabular-nums">
              {trackerEntries.length}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('tasks')}
            className="flex flex-col items-center justify-center border p-4 text-center shadow-xs transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span>Tasks</span>
            </div>
            <div className="font-display mt-1.5 text-2xl font-bold tabular-nums">
              {completedTasks}/{tasks.length}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('tasks')}
            className="flex flex-col items-center justify-center border p-4 text-center shadow-xs transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              <TrendingUp className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>Checklist</span>
            </div>
            <div className="font-display mt-1.5 text-2xl font-bold tabular-nums">
              {checklistPct}%
            </div>
          </button>
        </div>
      </section>

      {/* Featured Airdrops + CHVAi Companion Card */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold">Featured Airdrops</h2>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                {SCORE_DISCLAIMER}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 text-xs font-semibold text-[var(--md-sys-color-primary)] hover:underline"
            >
              <span>See All</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {visibleProjects.length === 0 ? (
            <div
              className="border p-8 text-center shadow-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-card)',
              }}
            >
              <p className="text-sm font-bold">No live indexer connected</p>
              <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                Demo Mode is currently hidden. Enable Demo Mode to inspect isolated sample projects.
              </p>
              <button
                type="button"
                onClick={onToggleDemoMode}
                className="mt-4 min-h-[42px] rounded-full px-5 py-2 text-xs font-semibold text-white"
                style={{
                  background: 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)',
                }}
              >
                Enable Demo Mode
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleProjects.slice(0, 4).map((project) => {
                const prov = PROVENANCE_META[project.provenance];
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => onSelectProject(project)}
                    className="flex w-full items-center justify-between gap-3 border p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 active:scale-[0.99]"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                      borderRadius: 'var(--md-shape-card)',
                    }}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <ProjectAvatar projectId={project.id} name={project.name} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold">{project.name}</span>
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

                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs tabular-nums">
                          <span>
                            <span className="text-[var(--md-sys-color-on-surface-variant)]">
                              Opportunity{' '}
                            </span>
                            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              {project.opportunityScore.value !== null
                                ? `${project.opportunityScore.value}/100`
                                : 'Insufficient data'}
                            </span>
                          </span>
                          <span>
                            <span className="text-[var(--md-sys-color-on-surface-variant)]">
                              Risk{' '}
                            </span>
                            <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                              {project.riskScore.value !== null
                                ? `${project.riskScore.value}/100`
                                : 'Insufficient data'}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* CHVAi Research Companion Spotlight Card */}
        <div
          className="flex flex-col justify-between border p-5 shadow-xs lg:col-span-4"
          style={{
            background:
              'linear-gradient(160deg, color-mix(in srgb, var(--md-sys-color-primary-container) 55%, var(--md-sys-color-surface-container-lowest)) 0%, var(--md-sys-color-surface-container-lowest) 100%)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div>
            <div className="flex items-center gap-3.5">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border p-1.5 shadow-sm"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              >
                <DynamicMascot
                  animated
                  className="h-full w-full"
                  alt="Official theme-reactive CHVerse mascot"
                />
              </div>
              <div>
                <h2 className="font-display text-base font-bold">Ask CHVAi · 8 Agents</h2>
                <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  CHV-Scout · Verify · Pulse · Shield · Guard
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center -space-x-2">
              {CHV_AGENTS.map((agent) => (
                <img
                  key={agent.id}
                  src={agent.icon}
                  alt={agent.name}
                  title={`${agent.name} — ${agent.role}`}
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-full border-2 object-cover shadow-xs"
                  style={{ borderColor: 'var(--md-sys-color-surface-container-lowest)' }}
                />
              ))}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              Orkestrasi 8 Agen AI CHVAi memisahkan Observed Facts, Model Estimates, Draft Tasks,
              dan Missing Data secara transparan lewat Gemini server-side.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('chvai')}
            className="mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
            style={{
              background: 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)',
            }}
          >
            <Bot className="h-4 w-4" />
            <span>Open CHVAi</span>
          </button>
        </div>
      </section>
    </div>
  );
};
