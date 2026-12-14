import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  ListChecks,
  Loader2,
  Plus,
  Radar,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  AirdropDrop,
  CHV_AGENTS,
  ManualAuditResult,
  WorkerRunState,
  WorkEntry,
} from '../data/chverseData';
import {
  formatSafeUiError,
  isConnectivityFailure,
  apiRequestJson,
} from '../lib/apiConfig';
import { handoffContinueUrl } from '../lib/otaUpdater';
import { useDeviceProfile } from '../lib/useDeviceProfile';
import { runAuditInWorker } from '../lib/workerBridge';
import { DynamicMascot } from './DynamicMascot';

interface ChvAiViewProps {
  sessionToken: string;
  drops: AirdropDrop[];
  works: WorkEntry[];
  workerState: WorkerRunState | null;
  activeSourcesCount: number;
  onAddAuditDropToWork: (audit: ManualAuditResult) => Promise<void>;
  onInspectUrl: (url: string, label: string) => void;
}

const SAMPLE_AUDIT_QUERIES = [
  'https://testnet.monad.xyz',
  'Eclipse Modular Lab',
  'https://example.org/zenith-bridge-watch',
  'http://instant-bonus-claim-mirror.example',
];

const SemiCircularGauge: React.FC<{
  score: number;
  riskScore: number;
  label: string;
  subtitle: string;
  compact?: boolean;
}> = ({ score, riskScore, label, subtitle, compact = false }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  // Semi-circle path arc length for r=74 is pi * 74 = 232.48
  const arcLen = Math.PI * 74;
  const dashOffset = arcLen * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center justify-center py-2 text-center">
      <div className={`relative flex w-full flex-col items-center ${compact ? 'max-w-[208px]' : 'max-w-[260px]'}`}>
        <svg viewBox="0 0 180 104" className="w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="chvai-gauge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--md-sys-color-primary)" />
              <stop offset="100%" stopColor="var(--md-sys-color-secondary)" />
            </linearGradient>
          </defs>
          {/* Track */}
          <path
            d="M 16 90 A 74 74 0 0 1 164 90"
            fill="none"
            stroke="var(--md-sys-color-surface-container-high)"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Progress */}
          <path
            d="M 16 90 A 74 74 0 0 1 164 90"
            fill="none"
            stroke="url(#chvai-gauge-grad)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={arcLen}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>

        <div className=" -mt-12 flex flex-col items-center">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--md-sys-color-primary)]">
            {label}
          </span>
          <div className="font-mono text-3xl font-bold tabular-nums leading-tight">
            {clamped}
            <span className="text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]">/100</span>
          </div>
          <span className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {subtitle} · Risk {riskScore}/100
          </span>
        </div>
      </div>
    </div>
  );
};

export const ChvAiView: React.FC<ChvAiViewProps> = ({
  sessionToken,
  drops,
  works,
  workerState,
  activeSourcesCount,
  onAddAuditDropToWork,
  onInspectUrl,
}) => {
  const device = useDeviceProfile();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [addingToWork, setAddingToWork] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showTraces, setShowTraces] = useState(true);
  const [result, setResult] = useState<ManualAuditResult | null>(null);

  const ecosystemRadar = useMemo(() => {
    const passed = drops.filter((d) => d.screeningStatus === 'PASSED');
    if (passed.length === 0) return { avgOpp: 76, avgRisk: 18 };
    const avgOpp = Math.round(
      passed.reduce((sum, d) => sum + d.opportunityScore, 0) / passed.length,
    );
    const avgRisk = Math.round(
      passed.reduce((sum, d) => sum + d.riskScore, 0) / passed.length,
    );
    return { avgOpp, avgRisk };
  }, [drops]);

  const tasksTrackedSummary = useMemo(() => {
    const total = works.reduce((acc, w) => acc + w.tasks.length, 0);
    const completed = works.reduce(
      (acc, w) => acc + w.tasks.filter((t) => t.completed).length,
      0,
    );
    return { total, completed };
  }, [works]);

  const handleRunAudit = async (overrideQuery?: string) => {
    const target = (overrideQuery ?? query).trim();
    if (!target) return;
    if (overrideQuery) setQuery(overrideQuery);
    setLoading(true);
    setErrorMsg(null);
    setAddedSuccess(false);

    if (sessionToken.startsWith('local-')) {
      const workerResult = await runAuditInWorker(target);
      setResult(workerResult);
      setLoading(false);
      return;
    }

    try {
      const data = await apiRequestJson<ManualAuditResult>('/api/chvai/audit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({ query: target }),
      });
      setResult(data);
    } catch (err) {
      if (isConnectivityFailure(err)) {
        const workerResult = await runAuditInWorker(target);
        setResult(workerResult);
      } else {
        setErrorMsg(formatSafeUiError(err, 'Gagal memproses audit CHVAi.'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddToMyWork = async () => {
    if (!result || !result.canAddToWork) return;
    setAddingToWork(true);
    try {
      await onAddAuditDropToWork(result);
      setAddedSuccess(true);
    } finally {
      setAddingToWork(false);
    }
  };

  const verdictTone = (v: ManualAuditResult['verdict']) => {
    if (v === 'LAYAK') {
      return {
        bg: 'color-mix(in srgb, #10b981 12%, transparent)',
        text: 'text-emerald-700 dark:text-emerald-300',
        Icon: CheckCircle2,
      };
    }
    if (v === 'PANTAU') {
      return {
        bg: 'color-mix(in srgb, #f59e0b 14%, transparent)',
        text: 'text-amber-700 dark:text-amber-300',
        Icon: AlertTriangle,
      };
    }
    return {
      bg: 'color-mix(in srgb, #f43f5e 14%, transparent)',
      text: 'text-rose-700 dark:text-rose-300',
      Icon: ShieldAlert,
    };
  };

  return (
    <div className="space-y-5">
      {/* Semi-Circular Gauge Radar Score + 2 Metric Cards */}
      <section className="space-y-3">
        <div
          className="border p-5 shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
                CHVAi 8-Agent Radar
              </h1>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                Skor peluang &amp; risiko real-time berbasis Evaluasi 2-Tahap
              </p>
            </div>
            <DynamicMascot animated className="h-11 w-11 shrink-0" alt="CHVAi Lead" />
          </div>

          <SemiCircularGauge
            score={result ? result.opportunityScore : ecosystemRadar.avgOpp}
            riskScore={result ? result.riskScore : ecosystemRadar.avgRisk}
            label={result ? result.primaryData.name : 'Radar Index'}
            subtitle={result ? result.verdictLabel : `${workerState?.passedCount ?? drops.length} Proyek PASSED`}
            compact={device.densityMode === 'compact'}
          />
        </div>

        {/* 2 Side-by-Side Metric Cards (1 col on ultra-narrow <360px phones) */}
        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
          <div
            className="border p-4 shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
                Active Sources
              </span>
              <Database className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums">
              {activeSourcesCount}
            </div>
            <p className="mt-0.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
              Agregator &amp; custom feed aktif
            </p>
          </div>

          <div
            className="border p-4 shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
                Tasks Tracked
              </span>
              <ListChecks className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums">
              {tasksTrackedSummary.completed}
              <span className="text-sm font-normal text-[var(--md-sys-color-on-surface-variant)]">
                /{tasksTrackedSummary.total}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
              Dari {works.length} proyek di My Work
            </p>
          </div>
        </div>
      </section>

      {/* Manual Airdrop Audit Card */}
      <section
        className="border p-5 shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <h2 className="font-display text-lg font-bold">Manual Airdrop Audit</h2>
        <p className="mt-0.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
          Tempel URL airdrop, handle X/Discord, nama proyek, atau alamat smart contract (`0x...`) untuk pemeriksaan penuh 8 Agen CHVAi.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleRunAudit();
          }}
          className="mt-4 flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="https://..., nama proyek, atau 0x contract"
            className="min-h-[48px] flex-1 rounded-full border px-4 text-sm"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold shadow-xs transition-opacity disabled:opacity-50"
            style={{
              backgroundColor: 'var(--md-sys-color-primary)',
              color: 'var(--md-sys-color-on-primary)',
            }}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Radar className="h-4 w-4" />}
            <span>{loading ? 'Mengaudit...' : 'Audit Sekarang'}</span>
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-2">
          {SAMPLE_AUDIT_QUERIES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => void handleRunAudit(sample)}
              className="min-h-[34px] rounded-full border px-3 py-1 text-[11px] font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              {sample}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="mt-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}
      </section>

      {/* Default 8-Agent Roster before Audit Result */}
      {!result && (
        <section
          className="border p-5 shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
            <h2 className="font-display text-base font-bold">8 Agen Spesialis CHVAi</h2>
          </div>
          <div
            className={`mt-3 grid gap-3 ${
              device.gridColumns >= 3
                ? 'grid-cols-3'
                : device.gridColumns === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-1'
            }`}
          >
            {CHV_AGENTS.map((agent) => (
              <div
                key={agent.id}
                className="flex items-start gap-3 rounded-2xl border p-3"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              >
                <img
                  src={agent.icon}
                  alt={agent.name}
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-10 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold">
                    {agent.name} ·{' '}
                    <span className="font-normal text-[var(--md-sys-color-on-surface-variant)]">
                      {agent.role}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                    {agent.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Structured 4-Part Audit Verdict */}
      {result && (
        <div className="space-y-4">
          {(() => {
            const tone = verdictTone(result.verdict);
            const VerdictIcon = tone.Icon;
            return (
              <div
                className="border p-5 shadow-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  borderRadius: 'var(--md-shape-card)',
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tone.text}`}
                      style={{ backgroundColor: tone.bg }}
                    >
                      <VerdictIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className={`font-display text-lg font-bold ${tone.text}`}>
                        {result.verdictLabel}
                      </div>
                      <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                        {result.primaryData.name} · {result.primaryData.chain} · Engine: {result.mode}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 text-right">
                    <div>
                      <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        Opportunity
                      </div>
                      <div className="font-mono text-lg font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                        {result.opportunityScore}/100
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        Risk Score
                      </div>
                      <div className="font-mono text-lg font-bold tabular-nums">
                        {result.riskScore}/100
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed">{result.summary}</p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {result.canAddToWork && (
                    <button
                      type="button"
                      disabled={addingToWork || addedSuccess}
                      onClick={() => void handleAddToMyWork()}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs disabled:opacity-60"
                      style={{
                        backgroundColor: 'var(--md-sys-color-primary)',
                        color: 'var(--md-sys-color-on-primary)',
                      }}
                    >
                      {addedSuccess ? <CheckCircle2 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      <span>
                        {addedSuccess
                          ? 'Tersimpan di My Work'
                          : addingToWork
                            ? 'Menyimpan...'
                            : 'Tambahkan ke My Work'}
                      </span>
                    </button>
                  )}

                  {result.primaryData.websiteUrl !== 'https://example.org/unverified' && (
                    <button
                      type="button"
                      onClick={() =>
                        onInspectUrl(result.primaryData.websiteUrl, result.primaryData.name)
                      }
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-semibold"
                      style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Inspeksi URL via CHV-Guard</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      void handoffContinueUrl({
                        url: result.primaryData.websiteUrl,
                        title: `CHVAi Audit · ${result.primaryData.name}`,
                        note: `${result.verdictLabel} (${result.opportunityScore}/100 Opp, ${result.riskScore}/100 Risk) — ${result.summary}`,
                      })
                    }
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-semibold"
                    style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Continue On / Handoff</span>
                  </button>
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div
              className="border p-5 shadow-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-card)',
              }}
            >
              <h3 className="font-display text-sm font-bold">Profil Data Primer (Tahap 1)</h3>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--md-sys-color-on-surface-variant)]">Total Funding</dt>
                  <dd className="text-right font-semibold">{result.primaryData.totalFunding}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--md-sys-color-on-surface-variant)]">Backers</dt>
                  <dd className="text-right font-medium">{result.primaryData.backers.join(', ')}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--md-sys-color-on-surface-variant)]">Kategori / Chain</dt>
                  <dd className="text-right font-medium">
                    {result.primaryData.category} · {result.primaryData.chain}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--md-sys-color-on-surface-variant)]">Snapshot Window</dt>
                  <dd className="text-right font-medium">{result.primaryData.snapshotWindow}</dd>
                </div>
              </dl>
            </div>

            <div
              className="border p-5 shadow-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-card)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display flex items-center gap-1.5 text-sm font-bold">
                  <Sparkles className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
                  <span>Eskalasi Sosial (Tahap 2)</span>
                </h3>
                <span className="font-mono text-xs font-semibold tabular-nums">
                  Organik {result.socialEscalation.organicRatio}%
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                {result.socialEscalation.verdictNote}
              </p>
              <div className="mt-2.5 space-y-1 text-xs">
                <div>
                  <span className="text-[var(--md-sys-color-on-surface-variant)]">Komunitas: </span>
                  <span>{result.socialEscalation.communityActivity}</span>
                </div>
                <div>
                  <span className="text-[var(--md-sys-color-on-surface-variant)]">Developer: </span>
                  <span>{result.socialEscalation.developerActivity}</span>
                </div>
              </div>
            </div>
          </div>

          {(result.redFlags.length > 0 || result.missingData.length > 0) && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div
                className="border p-5 shadow-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  borderRadius: 'var(--md-shape-card)',
                }}
              >
                <h3 className="font-display text-sm font-bold">Red Flags &amp; Peringatan Keamanan</h3>
                {result.redFlags.length === 0 ? (
                  <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-300">
                    Tidak ada pola wallet drainer atau phishing URL yang terdeteksi.
                  </p>
                ) : (
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-rose-700 dark:text-rose-300">
                    {result.redFlags.map((flag, i) => (
                      <li key={i}>{flag}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div
                className="border p-5 shadow-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  borderRadius: 'var(--md-shape-card)',
                }}
              >
                <h3 className="font-display text-sm font-bold">Missing Data</h3>
                {result.missingData.length === 0 ? (
                  <p className="mt-2 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                    Seluruh metrik primer utama tersedia pada snapshot ini.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2 text-xs">
                    {result.missingData.map((m, i) => (
                      <li key={i}>
                        <div className="font-semibold">{m.field}</div>
                        <div className="text-[var(--md-sys-color-on-surface-variant)]">
                          {m.whyItMatters}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          <div
            className="border p-5 shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <button
              type="button"
              onClick={() => setShowTraces((v) => !v)}
              className="flex min-h-[36px] w-full items-center justify-between text-left"
            >
              <span className="font-display text-sm font-bold">
                Trace Keputusan 8 Agent ({result.agentTraces.length})
              </span>
              {showTraces ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showTraces && (
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {result.agentTraces.map((trace, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border p-3 text-xs"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{trace.agentName}</span>
                      <span className="font-mono text-[10px] font-semibold text-[var(--md-sys-color-primary)]">
                        {trace.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[var(--md-sys-color-on-surface-variant)]">
                      {trace.finding}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
