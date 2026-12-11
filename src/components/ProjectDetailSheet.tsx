import React, { useState } from 'react';
import { CheckCircle2, ExternalLink, Plus, ShieldCheck, X } from 'lucide-react';
import {
  AirdropProject,
  formatUtcTimestamp,
  PROVENANCE_META,
  SCORE_DISCLAIMER,
} from '../data/chverseData';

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

  if (!project) return null;

  const prov = PROVENANCE_META[project.provenance];

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-detail-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border shadow-2xl"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-4 border-b px-6 py-4"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`font-mono font-semibold ${prov.toneClass}`}>{prov.label}</span>
              <span className="text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true">
                ·
              </span>
              <span className="text-[var(--md-sys-color-on-surface-variant)]">
                {project.category} · {project.network}
              </span>
            </div>
            <h2 id="project-detail-title" className="font-display mt-1 text-xl font-bold">
              {project.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project detail"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--md-sys-color-on-surface-variant)] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Dual Score Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className="border p-4"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-pill)',
              }}
            >
              <div className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
                Opportunity Score
              </div>
              <div className="font-display mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {project.opportunityScore.value !== null
                  ? `${project.opportunityScore.value} / 100`
                  : 'Insufficient data'}
              </div>
              <div className="mt-1 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                {project.opportunityScore.directionNote}
              </div>
            </div>

            <div
              className="border p-4"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-pill)',
              }}
            >
              <div className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
                Observed Risk Score
              </div>
              <div className="font-display mt-1 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                {project.riskScore.value !== null
                  ? `${project.riskScore.value} / 100`
                  : 'Insufficient data'}
              </div>
              <div className="mt-1 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                {project.riskScore.directionNote}
              </div>
            </div>
          </div>

          {/* Section Tabs */}
          <div
            className="inline-flex rounded-xl border p-1"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          >
            {(['overview', 'tasks', 'evidence'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className="min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition-colors"
                style={{
                  backgroundColor:
                    activeTab === tab ? 'var(--md-sys-color-surface-container-lowest)' : 'transparent',
                  color:
                    activeTab === tab
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-on-surface-variant)',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                {project.overview}
              </p>

              <div className="grid grid-cols-3 gap-3 border-y py-3.5 text-center tabular-nums" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
                <div>
                  <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Total Raise</div>
                  <div className="mt-0.5 text-xs font-bold">
                    {project.totalRaiseDisplay ?? 'Not disclosed'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Followers</div>
                  <div className="mt-0.5 text-xs font-bold">
                    {project.followersDisplay ?? 'Unknown'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Deadline</div>
                  <div className="mt-0.5 text-xs font-bold">
                    {project.estimatedDeadline ?? 'Unknown'}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
                  Key Observations
                </h3>
                <ul className="mt-2 space-y-2 text-xs">
                  {project.keyFeatures.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onInspectUrl(project.officialUrl, `${project.name} Official Portal`)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  <span>Visit Portal (Phishing Guard)</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onInspectUrl(project.docsUrl, `${project.name} Documentation`)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10"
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
                Add research or testnet tasks directly to your editable personal checklist. No automated
                wallet signing occurs.
              </p>
              {project.suggestedTasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 border p-3.5"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-low)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                    borderRadius: 'var(--md-shape-pill)',
                  }}
                >
                  <div>
                    <div className="text-xs font-semibold">{t.title}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                      +{t.xp} XP · {t.requiresOnChainTx ? 'Optional On-chain' : 'Off-chain Research'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddTask(project, t.title, t.xp)}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--md-sys-color-primary-container)',
                      color: 'var(--md-sys-color-on-primary-container)',
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Task</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'evidence' && (
            <div className="space-y-4 text-xs">
              <div
                className="border p-4"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  borderRadius: 'var(--md-shape-pill)',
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

              <div>
                <h4 className="font-semibold text-[var(--md-sys-color-on-surface-variant)]">
                  Cited Evidence Links
                </h4>
                {project.opportunityScore.evidenceLinks.length === 0 ? (
                  <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">
                    No verified evidence links attached yet.
                  </p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {project.opportunityScore.evidenceLinks.map((link, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onInspectUrl(link.url, link.label)}
                        className="flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left hover:bg-black/5 dark:hover:bg-white/10"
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
              </div>

              <p className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                {SCORE_DISCLAIMER}
              </p>
            </div>
          )}
        </div>

        {/* Sticky Footer Action */}
        <div
          className="flex items-center justify-between gap-3 border-t px-6 py-4"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Walletless Tracking · No Keys Required
          </div>
          <button
            type="button"
            disabled={isTracked}
            onClick={() => onAddToTracker(project)}
            className="min-h-[44px] rounded-xl px-5 py-2 text-xs font-semibold transition-opacity disabled:opacity-60"
            style={{
              backgroundColor: 'var(--md-sys-color-primary)',
              color: 'var(--md-sys-color-on-primary)',
            }}
          >
            {isTracked ? 'Already in Tracker' : 'Add to My Tracker'}
          </button>
        </div>
      </div>
    </div>
  );
};
