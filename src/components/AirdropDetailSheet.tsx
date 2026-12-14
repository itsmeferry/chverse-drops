import React from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Code2,
  ExternalLink,
  Globe,
  ListChecks,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { AirdropDrop, formatUtcTimestamp } from '../data/chverseData';
import { triggerLightHaptic } from '../lib/capacitorBridge';
import { ProjectAvatar } from './ProjectAvatar';

interface AirdropDetailSheetProps {
  drop: AirdropDrop | null;
  isTracked: boolean;
  onClose: () => void;
  onStartTasks: (drop: AirdropDrop) => void;
  onInspectUrl: (url: string, label: string) => void;
}

export const AirdropDetailSheet: React.FC<AirdropDetailSheetProps> = ({
  drop,
  isTracked,
  onClose,
  onStartTasks,
  onInspectUrl,
}) => {
  if (!drop) return null;

  const steps =
    drop.stepByStepGuide && drop.stepByStepGuide.length > 0
      ? drop.stepByStepGuide
      : drop.tasksTemplate.map((t, idx) => ({
          stepNumber: idx + 1,
          title: t.title,
          instruction: t.description || t.title,
          actionUrl: t.actionUrl || drop.effectiveActionUrl,
          xp: t.xp,
          frequency: t.frequency,
          requiresOnChainTx: t.requiresOnChainTx,
        }));

  const socialLinks: Array<{
    key: string;
    label: string;
    url: string;
    Icon: React.FC<{ className?: string }>;
  }> = [
    {
      key: 'website',
      label: 'Portal Resmi',
      url: drop.socials.website || drop.websiteUrl,
      Icon: Globe,
    },
    ...(drop.docsUrl && drop.docsUrl !== drop.websiteUrl
      ? [{ key: 'docs', label: 'Dokumentasi', url: drop.docsUrl, Icon: BookOpen }]
      : []),
    ...(drop.socials.twitter
      ? [{ key: 'twitter', label: 'X / Twitter', url: drop.socials.twitter, Icon: Users }]
      : []),
    ...(drop.socials.discord
      ? [{ key: 'discord', label: 'Discord', url: drop.socials.discord, Icon: MessageCircle }]
      : []),
    ...(drop.socials.telegram
      ? [{ key: 'telegram', label: 'Telegram', url: drop.socials.telegram, Icon: Send }]
      : []),
    ...(drop.socials.github
      ? [{ key: 'github', label: 'GitHub', url: drop.socials.github, Icon: Code2 }]
      : []),
    ...(drop.sourceListingUrl
      ? [
          {
            key: 'airdrops-io',
            label: 'Airdrops.io Guide',
            url: drop.sourceListingUrl,
            Icon: ExternalLink,
          },
        ]
      : []),
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="airdrop-detail-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] border shadow-2xl sm:rounded-[28px]"
        style={{
          backgroundColor: 'var(--md-sys-color-surface)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div
          className="flex items-start justify-between gap-3 border-b px-5 py-4"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <ProjectAvatar projectId={drop.id} name={drop.name} size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--md-sys-color-primary)]">
                <span>{drop.campaignType ?? 'Verified'}</span>
                {drop.tokenTicker && <span>· {drop.tokenTicker}</span>}
                <span>· {drop.category}</span>
              </div>
              <h2
                id="airdrop-detail-title"
                className="font-display truncate text-lg font-bold tracking-tight sm:text-xl"
              >
                {drop.name}
              </h2>
              <p className="truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">
                {drop.chain} · {drop.sourceLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail airdrop"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-surface)]">
            {drop.shortTagline}
          </p>

          {/* Key Metadata Grid */}
          <div
            className="grid grid-cols-2 gap-3 rounded-2xl border p-4 text-xs sm:grid-cols-3"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          >
            <div>
              <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                Fundraising / Raised
              </div>
              <div className="mt-0.5 font-semibold">
                {drop.totalFunding || 'Undisclosed (Tahap 2)'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                Estimasi Reward
              </div>
              <div className="mt-0.5 font-semibold">
                {drop.rewardEstimate || drop.campaignType || 'Ecosystem Pool'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                CHVAi Score
              </div>
              <div className="mt-0.5 font-mono font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                Opp {drop.opportunityScore}/100 · Risk {drop.riskScore}/100
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                Kesulitan
              </div>
              <div className="mt-0.5 font-semibold">{drop.difficulty ?? 'Medium'}</div>
            </div>
            <div className="col-span-2 sm:col-span-2">
              <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                Snapshot &amp; Deadline
              </div>
              <div className="mt-0.5 font-semibold">
                {drop.snapshotWindow || 'Pantau pengumuman resmi'}
              </div>
            </div>
          </div>

          {/* Backers & Investors */}
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
              Backers &amp; Investor
            </h3>
            <p className="mt-1.5 text-sm font-medium text-[var(--md-sys-color-on-surface)]">
              {drop.backers.length > 0
                ? drop.backers.join(' · ')
                : 'Belum diungkapkan publik (tervalidasi via aktivitas organik Tahap 2).'}
            </p>
          </div>

          {/* Official Socials & Source Links */}
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
              Tautan Resmi &amp; Sosial Media
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {socialLinks.map(({ key, label, url, Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onInspectUrl(url, `${drop.name} · ${label}`)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                >
                  <Icon className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
                  <span>{label}</span>
                  <ArrowUpRight className="h-3 w-3 opacity-60" />
                </button>
              ))}
            </div>
          </div>

          {/* Requirements */}
          {drop.requirements && drop.requirements.length > 0 && (
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                Persyaratan Airdrop
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface)] sm:text-sm">
                {drop.requirements.map((req, idx) => (
                  <li key={`${drop.id}-req-${idx}`}>{req}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Step-by-Step Guide (Mapped 1:1 to My Work Tasks) */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <ListChecks className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
                <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                  Panduan Pengerjaan ({steps.length} Langkah → My Work)
                </h3>
              </div>
              <span className="font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                Sinkronisasi 1:1
              </span>
            </div>

            <div className="mt-2.5 space-y-2.5">
              {steps.map((step) => (
                <div
                  key={`${drop.id}-guide-${step.stepNumber}`}
                  className="rounded-2xl border p-3.5"
                  style={{
                    backgroundColor: 'var(--md-sys-color-surface-container-low)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-[var(--md-sys-color-on-surface)] sm:text-sm">
                      Step {step.stepNumber}: {step.title.replace(/^Step\s+\d+:\s*/i, '')}
                    </div>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--md-sys-color-primary)]">
                      {step.frequency} · +{step.xp} XP
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                    {step.instruction}
                  </p>
                  {step.actionUrl && (
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        {step.requiresOnChainTx ? 'Membutuhkan transaksi on-chain' : 'Verifikasi off-chain / portal'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onInspectUrl(
                            step.actionUrl!,
                            `${drop.name} · Step ${step.stepNumber}`,
                          )
                        }
                        className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full border px-3 text-[11px] font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                        style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                      >
                        <span>Buka Langkah</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 2-Stage Evaluation Note */}
          <div
            className="rounded-2xl border p-3.5 text-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          >
            <div className="flex items-center gap-1.5 font-bold text-[var(--md-sys-color-primary)]">
              {drop.socialEscalation.triggered ? (
                <Sparkles className="h-3.5 w-3.5" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              <span>
                Evaluasi 8-Agent CHVAi · Organik {drop.socialEscalation.organicRatio}%
              </span>
            </div>
            <p className="mt-1 text-[var(--md-sys-color-on-surface-variant)]">
              {drop.socialEscalation.verdictNote}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
              Diverifikasi: {formatUtcTimestamp(drop.checkedAtUtc)}
            </p>
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div
          className="flex items-center justify-between gap-3 border-t px-5 py-3.5 pb-[calc(env(safe-area-inset-bottom,0px)+14px)]"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <button
            type="button"
            onClick={() =>
              onInspectUrl(
                drop.effectiveActionUrl,
                `${drop.name}${drop.hasDevReferral ? ' (Verified Referral)' : ''}`,
              )
            }
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-semibold"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            <ExternalLink className="h-4 w-4" />
            <span>Buka Portal</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void triggerLightHaptic();
              onClose();
              onStartTasks(drop);
            }}
            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs sm:flex-initial"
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
                <CheckCircle2 className="h-4 w-4" />
                <span>Lanjutkan di My Work</span>
              </>
            ) : (
              <>
                <span>Kerjakan di My Work ({steps.length} Task)</span>
                <ArrowUpRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
