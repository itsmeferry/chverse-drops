import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, ExternalLink, Plus, Share2, ShieldCheck } from 'lucide-react';
import {
  AirdropProject,
  formatUtcTimestamp,
  PROVENANCE_META,
  SCORE_DISCLAIMER,
} from '../data/chverseData';
import { ProjectAvatar } from './ProjectAvatar';

interface ProjectDetailSheetProps {
  project: AirdropProject | null;
  isTracked: boolean;
  onClose: () => void;
  onAddToTracker: (project: AirdropProject) => void;
  onAddTask: (project: AirdropProject, title: string, xp: number) => void;
  onInspectUrl: (url: string, label: string) => void;
}

export const ProjectDetailSheet: React.FC<ProjectDetailSheetProps> = ({
  project,
  isTracked,
  onClose,
  onAddToTracker,
  onAddTask,
  onInspectUrl,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'evidence'>('overview');
  const [addedTaskIds, setAddedTaskIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveTab('overview');
    setAddedTaskIds({});
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const prov = PROVENANCE_META[project.provenance];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] shadow-2xl sm:rounded-[28px]"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Deep Blue Gradient Hero Banner */}
        <div
          className="relative px-5 pb-10 pt-4 text-white"
          style={{
            background: 'radial-gradient(circle at 50% 45%, #1D4ED8 0%, #0F2366 68%, #091540 100%)',
          }}
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-xs transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onInspectUrl(project.officialUrl, `${project.name} Official Portal`)}
              aria-label="Inspect official link"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-xs transition-colors hover:bg-white/20"
            >
              <Share2 className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2 flex flex-col items-center justify-center">
            <ProjectAvatar projectId={project.id} name={project.name} size="lg" />
          </div>
        </div>

        {/* Overlapping Curved Content Body */}
        <div
          className="-mt-6 flex-1 space-y-5 overflow-y-auto overscroll-contain px-6 pb-6 pt-5"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderTopLeftRadius: '26px',
            borderTopRightRadius: '26px',
          }}
        >
          {/* Title & Provenance Row */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 id="project-detail-title" className="font-display text-2xl font-bold">
                  {project.name}
                </h2>
                <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true">
                  ·
                </span>
                <span className={`font-mono text-xs font-bold ${prov.toneClass}`}>{prov.label}</span>
              </div>
              <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                {project.shortTagline}
              </p>
            </div>
          </div>

          {/* Overview / Tasks / Evidence Tabs */}
          <div
            className="flex items-center gap-6 border-b"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            {(['overview', 'tasks', 'evidence'] as const).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2.5 text-xs font-semibold capitalize transition-colors ${
                    active
                      ? 'border-b-2 border-[var(--md-sys-color-primary)] text-[var(--md-sys-color-primary)]'
                      : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'
                  }`}
                >
                  {tab === 'evidence' ? 'Evidence' : tab}
                </button>
              );
            })}
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-sm font-bold">Project Overview</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                  {project.overview}
                </p>
              </div>

              {/* 3-Stat Strip */}
              <div
                className="grid grid-cols-3 gap-3 border-y py-3.5 text-center tabular-nums"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
                <div>
                  <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    Total Raise
                  </div>
                  <div className="mt-0.5 text-xs font-bold">
                    {project.totalRaiseDisplay ?? 'Not disclosed'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    Followers
                  </div>
                  <div className="mt-0.5 text-xs font-bold">
                    {project.followersDisplay ?? 'Unknown'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    Category
                  </div>
                  <div className="mt-0.5 text-xs font-bold">{project.category}</div>
                </div>
              </div>

              {/* Separated Opportunity & Risk Indicators */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div
                  className="border p-3.5"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-low)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                    borderRadius: '18px',
                  }}
                >
                  <div className="text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
                    Opportunity Score ({project.opportunityScore.dataCoveragePercent}% cov)
                  </div>
                  <div className="font-display mt-1 text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {project.opportunityScore.value !== null
                      ? `${project.opportunityScore.value} / 100`
                      : 'Insufficient data'}
                  </div>
                </div>
                <div
                  className="border p-3.5"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-low)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                    borderRadius: '18px',
                  }}
                >
                  <div className="text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
                    Observed Risk ({project.riskScore.confidenceLevel})
                  </div>
                  <div className="font-display mt-1 text-xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
                    {project.riskScore.value !== null
                      ? `${project.riskScore.value} / 100`
                      : 'Insufficient data'}
                  </div>
                </div>
              </div>

              <ul className="space-y-2 text-xs">
                {project.keyFeatures.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onInspectUrl(project.officialUrl, `${project.name} Official Portal`)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  <span>Visit Portal (Phishing Guard)</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onInspectUrl(project.docsUrl, `${project.name} Documentation`)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  <span>Inspect Docs</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="space-y-3">
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                Add manual research tasks to your editable checklist. Zero automated wallet signing occurs.
              </p>
              {project.suggestedTasks.map((t) => {
                const isAdded = Boolean(addedTaskIds[t.id]);
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-3 border p-3.5"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                      borderRadius: '18px',
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold">{t.title}</div>
                      <div className="mt-0.5 font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        +{t.xp} XP · {t.requiresOnChainTx ? 'Optional On-chain' : 'Off-chain Research'}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isAdded}
                      onClick={() => {
                        onAddTask(project, t.title, t.xp);
                        setAddedTaskIds((prev) => ({ ...prev, [t.id]: true }));
                      }}
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-transform active:scale-95 disabled:opacity-75"
                      style={{
                        backgroundColor: isAdded
                          ? '#10B981'
                          : 'var(--md-sys-color-primary-container)',
                        color: isAdded ? '#ffffff' : 'var(--md-sys-color-on-primary-container)',
                      }}
                    >
                      {isAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      <span>{isAdded ? 'Added' : 'Add'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'evidence' && (
            <div className="space-y-4 text-xs">
              <div
                className="border p-4"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  borderRadius: '18px',
                }}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <ShieldCheck className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
                  <span>Provenance & Methodology Audit</span>
                </div>
                <p className="mt-1.5 text-[var(--md-sys-color-on-surface-variant)]">{prov.description}</p>
                <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[11px]">
                  <div>Method: {project.opportunityScore.methodologyVersion}</div>
                  <div>Coverage: {project.opportunityScore.dataCoveragePercent}%</div>
                  <div>Confidence: {project.opportunityScore.confidenceLevel}</div>
                  <div>Checked: {formatUtcTimestamp(project.checkedAtUtc)}</div>
                </div>
              </div>

              {project.opportunityScore.evidenceLinks.length === 0 ? (
                <p className="text-[var(--md-sys-color-on-surface-variant)]">
                  No verified primary links attached yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {project.opportunityScore.evidenceLinks.map((link, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onInspectUrl(link.url, link.label)}
                      className="flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                      style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                    >
                      <div>
                        <div className="font-semibold">{link.label}</div>
                        <div className="font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                          Checked {formatUtcTimestamp(link.checkedAtUtc)}
                        </div>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                {SCORE_DISCLAIMER}
              </p>
            </div>
          )}
        </div>

        {/* Bottom Blue Pill CTA */}
        <div
          className="border-t px-6 py-4"
          style={{
            borderColor: 'var(--md-sys-color-outline-variant)',
            paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))',
          }}
        >
          <button
            type="button"
            disabled={isTracked}
            onClick={() => onAddToTracker(project)}
            className="min-h-[48px] w-full rounded-full px-6 text-sm font-semibold text-white shadow-md transition-all active:scale-[0.99] disabled:opacity-55"
            style={{ background: 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)' }}
          >
            {isTracked ? 'Already in My Tracker' : 'Track Airdrop Project'}
          </button>
        </div>
      </div>
    </div>
  );
};
