import React, { useState } from 'react';
import { AlertCircle, Bot, Loader2, Send, Sparkles } from 'lucide-react';
import { AirdropProject, ChvAiResponsePayload } from '../data/chverseData';

interface ChvAiViewProps {
  projects: AirdropProject[];
}

const QUICK_PROMPTS = [
  'Analyze Nova Network evidence coverage and missing data risks',
  'Compare Orbit Layer vs MintForge security & transparency posture',
  'What red flags indicate an unverified or phishing airdrop campaign?',
];

export const ChvAiView: React.FC<ChvAiViewProps> = ({ projects }) => {
  const [prompt, setPrompt] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('nova-network');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [response, setResponse] = useState<ChvAiResponsePayload>({
    mode: 'demo-preview',
    summary:
      'CHVAi separates every research response into Observed Facts, Model Estimates, and Actionable Suggestions while explicitly flagging missing data.',
    facts: [
      {
        statement: 'Nova Network is currently stored as a DEMO provenance sample with 86% opportunity evidence coverage.',
        source: 'CHVerse Local Blueprint Registry',
        checkedAt: '2026-12-11 05:45 UTC',
      },
      {
        statement: 'Zenith Protocol has 28% coverage and therefore displays "Insufficient data" instead of a fabricated score.',
        source: 'CHVerse Scoring Guard v1.1',
        checkedAt: '2026-12-09 11:00 UTC',
      },
    ],
    estimates: [
      {
        statement: 'Estimated snapshot window for sample entry MintForge is ~25 days based on governance cadence.',
        method: 'Calendar cadence heuristic',
        uncertainty: 'High — official snapshot dates can shift without prior notice.',
      },
    ],
    suggestions: [
      {
        action: 'Review smart contract audit scope and verify official domain HTTPS links before interacting.',
        rationale: 'Reduces exposure to lookalike phishing portals and broad token approvals.',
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
        whyItMatters: 'Phase 02–03 backend indexer is not yet connected; sample records remain DEMO.',
      },
    ],
    disclaimer:
      'CHVAi provides analytical research summaries only. It does not guarantee rewards, eligibility, token value, or financial returns.',
  });

  const handleAnalyze = async (customPrompt?: string) => {
    const queryText = (customPrompt ?? prompt).trim();
    if (!queryText) return;
    setLoading(true);
    setErrorMsg(null);

    const projectContext = projects.find((p) => p.id === selectedProjectId) ?? null;

    try {
      const res = await fetch('/api/chvai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryText,
          project: projectContext
            ? {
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

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'CHVAi server endpoint returned an error.');
        return;
      }
      setResponse(data);
      if (!customPrompt) setPrompt('');
    } catch {
      setErrorMsg('Unable to reach /api/chvai backend endpoint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section
        className="flex flex-col gap-5 border p-6 sm:flex-row sm:items-center sm:justify-between"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex items-center gap-4">
          <img
            src="/src/assets/images/chverse_ai_mascot_1796999519893.jpg"
            alt="CHVAi Analyst mascot"
            referrerPolicy="no-referrer"
            className="h-16 w-16 shrink-0 rounded-2xl object-cover"
          />
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              <span>CHVAi Research Engine</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[var(--md-sys-color-primary)]">
                {response.mode === 'live-gemini' ? 'GEMINI SERVER PROXY' : 'STRUCTURED PREVIEW'}
              </span>
            </div>
            <h1 className="font-display mt-1 text-2xl font-bold">CHVAi Analyst</h1>
            <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Separates Observed Facts, Model Estimates, Suggestions, and Missing Data transparently.
            </p>
          </div>
        </div>
      </section>

      {/* Prompt Composer */}
      <section
        className="space-y-4 border p-5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label htmlFor="chvai-project" className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
            Context Project:
          </label>
          <select
            id="chvai-project"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="min-h-[40px] rounded-xl border px-3 text-xs font-semibold outline-none"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.provenance})
              </option>
            ))}
          </select>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAnalyze();
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask CHVAi to evaluate risk, missing data, or verification steps..."
            aria-label="Ask CHVAi research question"
            className="min-h-[48px] flex-1 rounded-xl border px-4 text-sm outline-none focus:ring-2"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-low)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition-opacity disabled:opacity-50"
            style={{
              backgroundColor: 'var(--md-sys-color-primary)',
              color: 'var(--md-sys-color-on-primary)',
            }}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>{loading ? 'Analyzing...' : 'Run Analysis'}</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => handleAnalyze(qp)}
              className="min-h-[38px] rounded-xl border px-3 py-1.5 text-left text-xs transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{
                borderColor: 'var(--md-sys-color-outline-variant)',
                color: 'var(--md-sys-color-on-surface-variant)',
              }}
            >
              {qp}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </section>

      {/* Structured 3-Part Brief + Missing Data */}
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
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Bot className="h-4 w-4" />
            <span>Executive Brief</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed">{response.summary}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* 1. Observed Facts */}
          <div
            className="border p-5"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <h2 className="font-display text-base font-bold text-emerald-700 dark:text-emerald-400">
              1. Observed Facts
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

          {/* 2. Model Estimates */}
          <div
            className="border p-5"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <h2 className="font-display text-base font-bold text-sky-700 dark:text-sky-400">
              2. Model Estimates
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

          {/* 3. Actionable Suggestions */}
          <div
            className="border p-5"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: 'var(--md-shape-card)',
            }}
          >
            <h2 className="font-display flex items-center gap-2 text-base font-bold">
              <Sparkles className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
              <span>3. Non-Financial Suggestions</span>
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

          {/* 4. Missing Data & Why It Matters */}
          <div
            className="border p-5"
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
