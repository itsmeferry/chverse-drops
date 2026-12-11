import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Bot, ChevronRight, Loader2, Sparkles } from 'lucide-react';
import { AirdropProject, ChvAiResponsePayload } from '../data/chverseData';

interface ChvAiViewProps {
  projects: AirdropProject[];
}

const POPULAR_QUESTIONS = [
  'What are the top sample airdrop signals right now?',
  'Is Nova Network legit and what data is verified vs missing?',
  'Compare Orbit Layer vs MintForge security posture',
  'What red flags indicate an unverified or phishing campaign?',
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
        statement:
          'Nova Network is currently stored as a DEMO provenance sample with 86% opportunity evidence coverage.',
        source: 'CHVerse Local Blueprint Registry',
        checkedAt: '2026-12-11 05:45 UTC',
      },
      {
        statement:
          'Zenith Protocol has 28% coverage and therefore displays "Insufficient data" instead of a fabricated score.',
        source: 'CHVerse Scoring Guard v1.1',
        checkedAt: '2026-12-09 11:00 UTC',
      },
    ],
    estimates: [
      {
        statement:
          'Estimated snapshot window for sample entry MintForge is ~25 days based on governance cadence.',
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
      {/* Radial Ask CHVAi Orb Hero matching Attachment 1 & 2 */}
      <section
        className="relative overflow-hidden border p-6 text-center shadow-xs sm:p-8"
        style={{
          background:
            'radial-gradient(circle at 50% 24%, color-mix(in srgb, var(--md-sys-color-primary) 16%, transparent) 0%, color-mix(in srgb, var(--md-sys-color-tertiary) 10%, transparent) 42%, var(--md-sys-color-surface-container-lowest) 82%)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '28px',
        }}
      >
        <div className="mx-auto flex max-w-xl flex-col items-center">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl shadow-[0_14px_30px_-8px_rgba(37,99,235,0.45)]"
            style={{
              background: 'linear-gradient(135deg, #160F80 0%, #2563EB 60%, #00B8D9 100%)',
            }}
          >
            <Sparkles className="h-8 w-8 text-cyan-200" />
          </div>

          <h1 className="font-display mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Ask CHVAi
          </h1>
          <p className="mt-1.5 text-xs text-[var(--md-sys-color-on-surface-variant)] sm:text-sm">
            Your AI Research Assistant for Web3 Opportunities
          </p>

          {/* Context Project Selector */}
          <div className="mt-4 flex items-center gap-2">
            <label
              htmlFor="chvai-project"
              className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]"
            >
              Project Context:
            </label>
            <select
              id="chvai-project"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="min-h-[36px] rounded-full border px-3.5 text-xs font-semibold outline-none"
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
          </div>

          {/* Pill Search Input with Circular Send Arrow matching Attachment 1 */}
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
              placeholder="Ask anything..."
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

          {errorMsg && (
            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-left text-xs text-amber-700 dark:text-amber-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </section>

      {/* Popular Questions List matching Attachment 1 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold">Popular Questions</h2>
          <span className="font-mono text-[11px] font-semibold text-[var(--md-sys-color-primary)]">
            {response.mode === 'live-gemini' ? 'GEMINI SERVER PROXY' : 'STRUCTURED PREVIEW'}
          </span>
        </div>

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

      {/* Structured 4-Part Analytical Output (Facts / Estimates / Suggestions / Missing Data) */}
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
            <span>Executive Summary</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed">{response.summary}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div
            className="border p-5 shadow-xs"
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

          <div
            className="border p-5 shadow-xs"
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

          <div
            className="border p-5 shadow-xs"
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
