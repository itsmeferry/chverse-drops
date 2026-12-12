import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Check,
  ChevronRight,
  Cpu,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  AirdropProject,
  APP_TAGLINE,
  CHV_AGENTS,
  ChvAiResponsePayload,
} from '../data/chverseData';
import { resolveApiUrl } from '../lib/apiConfig';
import { DynamicMascot } from './DynamicMascot';

interface ChvAiViewProps {
  projects: AirdropProject[];
  onAddTask: (projectId: string, projectName: string, title: string, xp: number) => void;
}

const POPULAR_QUESTIONS = [
  'What are the top sample airdrop signals right now?',
  'Is Nova Network legit and what data is verified vs missing?',
  'Compare Orbit Layer vs MintForge security posture',
  'What red flags indicate an unverified or phishing campaign?',
];

export const ChvAiView: React.FC<ChvAiViewProps> = ({ projects, onAddTask }) => {
  const [prompt, setPrompt] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('nova-network');
  const [auditMode, setAuditMode] = useState<'quick' | 'full-audit'>('full-audit');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [addedDraftTitles, setAddedDraftTitles] = useState<Record<string, boolean>>({});
  const [response, setResponse] = useState<ChvAiResponsePayload>({
    mode: 'demo-preview',
    orchestrationMode: 'full-audit',
    summary:
      'CHV-Core mengorkestrasi 8 Agen AI CHVAi untuk memisahkan Observed Facts, Model Estimates, Draft Tasks, dan Missing Data secara transparan.',
    agentTraces: [
      {
        agentName: 'CHV-Scout',
        role: 'Discovery Scout',
        status: 'COMPLETED',
        finding: 'Indexed Nova Network sample record (Modular L1).',
      },
      {
        agentName: 'CHV-Verify',
        role: 'Provenance Verifier',
        status: 'COMPLETED',
        finding: 'Confirmed DEMO provenance tag & 86% opportunity evidence coverage.',
      },
      {
        agentName: 'CHV-Pulse',
        role: 'Opportunity Scorer',
        status: 'COMPLETED',
        finding: 'Opportunity 84/100; Zenith Protocol withheld as Insufficient data.',
      },
      {
        agentName: 'CHV-Shield',
        role: 'Risk & Anomaly Auditor',
        status: 'COMPLETED',
        finding: 'Risk 24/100 (0 = lower risk); zero unverified approval pattern.',
      },
      {
        agentName: 'CHV-Flow',
        role: 'Task & Strategy Planner',
        status: 'COMPLETED',
        finding: 'Prepared 2 editable manual verification steps pending user approval.',
      },
      {
        agentName: 'CHV-Track',
        role: 'Deadline & Tracker Monitor',
        status: 'COMPLETED',
        finding: 'Estimated Q1 2027 cadence flagged; Aether Compute flagged STALE.',
      },
      {
        agentName: 'CHV-Guard',
        role: 'Phishing & Payload Guard',
        status: 'GUARDED',
        finding: 'Walletless research posture active; HTTPS link check enforced.',
      },
      {
        agentName: 'CHV-Core',
        role: 'Lead Orchestrator',
        status: 'COMPLETED',
        finding: 'Synthesized 4-part structured brief under anti-hallucination policy.',
      },
    ],
    suggestedTasks: [
      {
        title: 'Verify official Nova Network HTTPS docs & explorer URL',
        projectId: 'nova-network',
        projectName: 'Nova Network',
        xp: 20,
        rationale: 'CHV-Guard + CHV-Verify primary-domain hygiene check.',
      },
      {
        title: 'Inspect Orbit Layer audit scope before interacting',
        projectId: 'orbit-layer',
        projectName: 'Orbit Layer',
        xp: 25,
        rationale: 'CHV-Shield check for undisclosed funding projects.',
      },
    ],
    facts: [
      {
        statement:
          'Nova Network is currently stored as a DEMO provenance sample with 86% opportunity evidence coverage.',
        source: 'CHV-Verify · CHVerse Local Registry',
        checkedAt: '2026-12-11 05:45 UTC',
      },
      {
        statement:
          'Zenith Protocol has 28% coverage and therefore displays "Insufficient data" instead of a fabricated score.',
        source: 'CHV-Pulse · Scoring Guard v1.1',
        checkedAt: '2026-12-09 11:00 UTC',
      },
    ],
    estimates: [
      {
        statement:
          'Estimated snapshot window for sample entry MintForge is ~25 days based on governance cadence.',
        method: 'CHV-Track calendar cadence heuristic',
        uncertainty: 'High — official snapshot dates can shift without prior notice.',
      },
    ],
    suggestions: [
      {
        action: 'Review smart contract audit scope and verify official domain HTTPS links before interacting.',
        rationale: 'CHV-Guard protection against lookalike phishing portals.',
      },
      {
        action: 'Keep browsing walletless during initial research and track manual checklist progress locally.',
        rationale: 'Eliminates unnecessary wallet connection surface.',
      },
    ],
    missingData: [
      {
        field: 'Orbit Layer Total Raise',
        whyItMatters: 'Undisclosed funding prevents assessing runway and ecosystem sustainability.',
      },
      {
        field: 'Live Mainnet Indexer Telemetry',
        whyItMatters: 'Live network telemetry is optional; curated sample records remain clearly labeled DEMO.',
      },
    ],
    disclaimer:
      'CHVAi 8-Agent output provides analytical research summaries only. It never promises rewards, eligibility, token value, or financial returns.',
  });

  const handleAnalyze = async (customPrompt?: string) => {
    const queryText = (customPrompt ?? prompt).trim();
    if (!queryText) return;
    setLoading(true);
    setErrorMsg(null);

    const projectContext = projects.find((p) => p.id === selectedProjectId) ?? null;

    try {
      const res = await fetch(resolveApiUrl('/api/chvai'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryText,
          auditMode,
          project: projectContext
            ? {
                id: projectContext.id,
                name: projectContext.name,
                provenance: projectContext.provenance,
                category: projectContext.category,
                network: projectContext.network,
                opportunityScore: projectContext.opportunityScore.value,
                riskScore: projectContext.riskScore.value,
                totalRaiseDisplay: projectContext.totalRaiseDisplay ?? 'Not disclosed',
                estimatedDeadline: projectContext.estimatedDeadline ?? 'Unknown',
                overview: projectContext.overview,
              }
            : null,
        }),
      });

      const rawText = await res.text();
      let data: Partial<ChvAiResponsePayload> & { error?: string } = {};
      try {
        data = rawText ? (JSON.parse(rawText) as Partial<ChvAiResponsePayload> & { error?: string }) : {};
      } catch {
        data = {};
      }
      if (!res.ok) {
        setErrorMsg(data.error || `CHVAi server endpoint returned HTTP ${res.status}.`);
        return;
      }
      if (data.summary && data.facts && data.estimates && data.suggestions && data.missingData) {
        setResponse(data as ChvAiResponsePayload);
      } else {
        setErrorMsg('Received an unexpected response format from CHVAi endpoint.');
        return;
      }
      if (!customPrompt) setPrompt('');
    } catch {
      setErrorMsg('Unable to reach /api/chvai backend endpoint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Radial Ask CHVAi Hero featuring Official CHVerse Mascot */}
      <section
        className="relative overflow-hidden border p-6 text-center shadow-xs sm:p-8"
        style={{
          background:
            'radial-gradient(circle at 50% 20%, color-mix(in srgb, var(--md-sys-color-primary) 18%, transparent) 0%, color-mix(in srgb, var(--md-sys-color-tertiary) 10%, transparent) 44%, var(--md-sys-color-surface-container-lowest) 82%)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '28px',
        }}
      >
        <div className="mx-auto flex max-w-2xl flex-col items-center">
          <div
            className="flex h-24 w-24 items-center justify-center rounded-3xl border p-2 shadow-lg"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              boxShadow: '0 14px 32px -10px color-mix(in srgb, var(--md-mascot-trim) 45%, transparent)',
            }}
          >
            <DynamicMascot
              animated
              className="h-full w-full"
              alt="Official theme-reactive CHVerse Mascot"
            />
          </div>

          <h1 className="font-display mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Ask CHVAi · 8-Agent Mesh
          </h1>
          <p className="mt-1 text-xs font-medium text-[var(--md-sys-color-primary)]">
            {APP_TAGLINE}
          </p>

          {/* Context Project + Audit Mode Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <select
              id="chvai-project"
              aria-label="Select project context"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="min-h-[38px] rounded-full border px-3.5 text-xs font-semibold outline-none"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.provenance})
                </option>
              ))}
            </select>

            <div
              className="inline-flex rounded-full border p-1"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              {(['quick', 'full-audit'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setAuditMode(m)}
                  className="min-h-[30px] rounded-full px-3 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor:
                      auditMode === m ? 'var(--md-sys-color-primary)' : 'transparent',
                    color:
                      auditMode === m
                        ? 'var(--md-sys-color-on-primary)'
                        : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  {m === 'quick' ? 'Quick Ask' : 'Full 8-Agent Audit'}
                </button>
              ))}
            </div>
          </div>

          {/* Pill Search Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAnalyze();
            }}
            className="mt-5 flex w-full items-center gap-2 rounded-full border p-1.5 pl-4 shadow-sm"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask the 8 CHVerse Agents anything..."
              aria-label="Ask CHVAi research question"
              className="min-h-[42px] flex-1 bg-transparent text-sm outline-none"
            />
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              aria-label="Send question to CHVAi"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-transform active:scale-95 disabled:opacity-45"
              style={{ background: 'linear-gradient(135deg, #00B8D9 0%, #2563EB 100%)' }}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
            </button>
          </form>

          {loading && (
            <div
              className="mt-3 flex items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-medium"
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>CHV-Core is coordinating 8 CHVAi specialist agents...</span>
            </div>
          )}

          {errorMsg && (
            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-left text-xs text-amber-700 dark:text-amber-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </section>

      {/* 8 CHV-* Multi-Agent Roster & Live Trace Strip */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
            <h2 className="font-display text-base font-bold">
              8 Agent CHVAi · Specialist Mesh
            </h2>
          </div>
          <span className="font-mono text-[11px] font-semibold text-[var(--md-sys-color-primary)]">
            {response.mode === 'live-gemini' ? 'LIVE GEMINI 4 HYDROGEN' : 'MULTI-AGENT PREVIEW'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {CHV_AGENTS.map((agent) => {
            const trace = response.agentTraces?.find(
              (t) => t.agentName.toLowerCase() === agent.name.toLowerCase()
            );
            const isStandby = trace?.status === 'STANDBY';
            return (
              <div
                key={agent.id}
                className="flex flex-col justify-between border p-3.5 shadow-xs transition-transform hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                  borderRadius: '18px',
                  opacity: isStandby ? 0.72 : 1,
                }}
              >
                <div>
                  <div className="flex items-start gap-3">
                    <img
                      src={agent.icon}
                      alt={`${agent.name} icon`}
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 shrink-0 rounded-full object-cover shadow-xs"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold" style={{ color: agent.accentHex }}>
                          {agent.name}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-[var(--md-sys-color-on-surface-variant)]">
                          {trace?.status ?? 'ACTIVE'}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-[var(--md-sys-color-on-surface)]">
                        {agent.role}
                      </div>
                    </div>
                  </div>
                  <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                    {trace?.finding ?? agent.summary}
                  </p>
                </div>
                <div className="mt-2 border-t pt-1.5 font-mono text-[10px] text-[var(--md-sys-color-on-surface-variant)]" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
                  {agent.surface}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Questions */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold">Popular Questions</h2>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {POPULAR_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => handleAnalyze(q)}
              className="flex items-center justify-between gap-3 border px-4 py-3.5 text-left text-xs font-medium shadow-xs transition-all hover:-translate-y-0.5"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: '18px',
              }}
            >
              <span className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
                <span>{q}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" />
            </button>
          ))}
        </div>
      </section>

      {/* CHV-Core Executive Brief + CHV-Flow Draft Tasks (Manual User Approval Required) */}
      <section className="space-y-4">
        <div
          className="border p-5"
          style={{
            backgroundColor: 'var(--md-sys-color-primary-container)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
            color: 'var(--md-sys-color-on-primary-container)',
          }}
        >
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span className="flex items-center gap-2">
              <img
                src="/agents/CHV-Core.png"
                alt="CHV-Core icon"
                referrerPolicy="no-referrer"
                className="h-6 w-6 rounded-full object-cover shadow-xs"
              />
              <span>CHV-Core Synthesis Summary</span>
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[11px]">
              <img
                src="/agents/CHV-Guard.png"
                alt="CHV-Guard icon"
                referrerPolicy="no-referrer"
                className="h-4 w-4 rounded-full object-cover"
              />
              CHV-Guard Verified
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed">{response.summary}</p>
        </div>

        {response.suggestedTasks && response.suggestedTasks.length > 0 && (
          <div
            className="border p-5 shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src="/agents/CHV-Flow.png"
                  alt="CHV-Flow icon"
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-full object-cover shadow-xs"
                />
                <div>
                  <h2 className="font-display text-base font-bold">
                    CHV-Flow Draft Tasks (User Approval Required)
                  </h2>
                  <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                    Manual checklist drafts only — nothing is automated or executed without your tap.
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-3 space-y-2.5">
              {response.suggestedTasks.map((draft, idx) => {
                const key = `${draft.projectId}-${draft.title}-${idx}`;
                const added = addedDraftTitles[key];
                return (
                  <div
                    key={key}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 text-xs"
                    style={{
                      backgroundColor: 'var(--md-sys-color-surface-container-low)',
                      borderColor: 'var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">
                        {draft.title}{' '}
                        <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                          +{draft.xp} XP
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                        {draft.projectName} · {draft.rationale}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={added}
                      onClick={() => {
                        onAddTask(draft.projectId, draft.projectName, draft.title, draft.xp);
                        setAddedDraftTitles((prev) => ({ ...prev, [key]: true }));
                      }}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-white transition-transform active:scale-95 disabled:opacity-65"
                      style={{
                        background: added
                          ? '#10B981'
                          : 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)',
                      }}
                    >
                      {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      <span>{added ? 'Added to My Tasks' : 'Add to My Tasks'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div
            className="border p-5 shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <h2 className="font-display flex items-center gap-2 text-base font-bold text-emerald-700 dark:text-emerald-400">
              <img
                src="/agents/CHV-Verify.png"
                alt="CHV-Verify icon"
                referrerPolicy="no-referrer"
                className="h-6 w-6 rounded-full object-cover"
              />
              <span>1. Observed Facts (CHV-Verify)</span>
            </h2>
            <div className="mt-3 space-y-3 text-xs">
              {response.facts.map((fact, idx) => (
                <div
                  key={idx}
                  className="border-b pb-3 last:border-b-0 last:pb-0"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  <p className="leading-relaxed">{fact.statement}</p>
                  <div className="mt-1 font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    Source: {fact.source} · {fact.checkedAt}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="border p-5 shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <h2 className="font-display flex items-center gap-2 text-base font-bold text-sky-700 dark:text-sky-400">
              <span className="flex items-center -space-x-1.5">
                <img
                  src="/agents/CHV-Pulse.png"
                  alt="CHV-Pulse icon"
                  referrerPolicy="no-referrer"
                  className="h-6 w-6 rounded-full object-cover"
                />
                <img
                  src="/agents/CHV-Track.png"
                  alt="CHV-Track icon"
                  referrerPolicy="no-referrer"
                  className="h-6 w-6 rounded-full object-cover"
                />
              </span>
              <span>2. Model Estimates (CHV-Pulse & CHV-Track)</span>
            </h2>
            <div className="mt-3 space-y-3 text-xs">
              {response.estimates.map((est, idx) => (
                <div
                  key={idx}
                  className="border-b pb-3 last:border-b-0 last:pb-0"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  <p className="leading-relaxed">{est.statement}</p>
                  <div className="mt-1 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    Method: {est.method} · Uncertainty: {est.uncertainty}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="border p-5 shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <h2 className="font-display flex items-center gap-2 text-base font-bold">
              <img
                src="/agents/CHV-Shield.png"
                alt="CHV-Shield icon"
                referrerPolicy="no-referrer"
                className="h-6 w-6 rounded-full object-cover"
              />
              <span>3. Non-Financial Suggestions (CHV-Shield)</span>
            </h2>
            <div className="mt-3 space-y-3 text-xs">
              {response.suggestions.map((sug, idx) => (
                <div
                  key={idx}
                  className="border-b pb-3 last:border-b-0 last:pb-0"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  <p className="font-semibold">{sug.action}</p>
                  <p className="mt-1 text-[var(--md-sys-color-on-surface-variant)]">{sug.rationale}</p>
                </div>
              ))}
            </div>
          </div>

          <div
            className="border p-5 shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <h2 className="font-display text-base font-bold text-amber-700 dark:text-amber-400">
              4. Missing Data & Why It Matters
            </h2>
            <div className="mt-3 space-y-3 text-xs">
              {response.missingData.map((miss, idx) => (
                <div
                  key={idx}
                  className="border-b pb-3 last:border-b-0 last:pb-0"
                  style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
                >
                  <p className="font-semibold">{miss.field}</p>
                  <p className="mt-1 text-[var(--md-sys-color-on-surface-variant)]">
                    {miss.whyItMatters}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">{response.disclaimer}</p>
      </section>
    </div>
  );
};
