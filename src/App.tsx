import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  FileText,
  FolderArchive,
  Images,
  Layers,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { MarkdownRenderer } from './components/MarkdownRenderer';

type ArchitectTabId =
  | 'proposal'
  | 'decisions'
  | 'audit'
  | 'acceptance'
  | 'assets';

interface DocMeta {
  id: Exclude<ArchitectTabId, 'assets'>;
  filename: string;
  title: string;
  subtitle: string;
  path: string;
}

const ARCHITECT_DOCS: DocMeta[] = [
  {
    id: 'proposal',
    filename: 'PHASE_01_ARCHITECTURE_PROPOSAL.md',
    title: 'Architecture Proposal',
    subtitle: 'Product spec, 10-screen UI audit, Clean Architecture & backend plan',
    path: '/docs/architecture/PHASE_01_ARCHITECTURE_PROPOSAL.md',
  },
  {
    id: 'decisions',
    filename: 'DECISION_LOG.md',
    title: 'Decision Log (ADRs)',
    subtitle: 'ADR-001 through ADR-010 architectural & security decisions',
    path: '/docs/architecture/DECISION_LOG.md',
  },
  {
    id: 'audit',
    filename: 'AUDIT_REPORT.md',
    title: 'Audit Report',
    subtitle: 'Reference bundle verification, critical gaps & security baseline',
    path: '/docs/architecture/AUDIT_REPORT.md',
  },
  {
    id: 'acceptance',
    filename: 'PHASE_01_ACCEPTANCE_MATRIX.md',
    title: 'Acceptance Matrix',
    subtitle: '12 traceable Phase 01 gate criteria & checkpoint sign-off',
    path: '/docs/architecture/PHASE_01_ACCEPTANCE_MATRIX.md',
  },
];

const LAUNCHER_VARIANTS = [
  { name: 'Cyan (Default)', hex: '#160F80', img: '/reference/preview/chverse_cyan_launcher.png' },
  { name: 'Blue', hex: '#082670', img: '/reference/preview/chverse_blue_launcher.png' },
  { name: 'Purple', hex: '#2A0C70', img: '/reference/preview/chverse_purple_launcher.png' },
  { name: 'Green', hex: '#054241', img: '/reference/preview/chverse_green_launcher.png' },
  { name: 'Pink', hex: '#4C124B', img: '/reference/preview/chverse_pink_launcher.png' },
  { name: 'Amber', hex: '#4E2B0A', img: '/reference/preview/chverse_amber_launcher.png' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ArchitectTabId>('proposal');
  const [viewMode, setViewMode] = useState<'rendered' | 'raw'>('rendered');
  const [docsContent, setDocsContent] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadAllDocs() {
      try {
        const entries = await Promise.all(
          ARCHITECT_DOCS.map(async (doc) => {
            const res = await fetch(doc.path);
            const text = res.ok ? await res.text() : `Failed to load ${doc.filename}`;
            return [doc.id, text] as const;
          })
        );
        if (!cancelled) {
          setDocsContent(Object.fromEntries(entries));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadAllDocs();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeDoc = ARCHITECT_DOCS.find((d) => d.id === activeTab);
  const activeMarkdown = activeDoc ? docsContent[activeDoc.id] ?? '' : '';

  const handleCopy = async () => {
    if (!activeDoc || !activeMarkdown) return;
    await navigator.clipboard.writeText(activeMarkdown);
    setCopiedId(activeDoc.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#F4FAFB] text-slate-900">
      {/* Top Architect Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/reference/preview/chverse_cyan_launcher.png"
              alt="CHVerse Drops Logo"
              className="h-10 w-10 rounded-xl shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-slate-900">
                  CHVerse Drops — Phase 01 Review Console
                </h1>
                <span className="rounded-md bg-[#160F80]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#160F80]">
                  com.chverse.drops
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Phase 01: Product Architecture &amp; UI/UX • Android Native (Kotlin + Jetpack Compose + Material 3)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Checkpoint 01: PASS (Awaiting Approval)
            </span>
            <a
              href="/docs/archive/CHVerse_Drops_Phase_01_Docs.zip"
              download="CHVerse_Drops_Phase_01_Docs.zip"
              className="inline-flex items-center gap-2 rounded-lg bg-[#160F80] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1e15a8]"
            >
              <FolderArchive className="h-4 w-4 text-cyan-300" />
              Download Phase 01 ZIP
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Constitutional Alignment Banner */}
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-sm text-emerald-950">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div className="space-y-1">
            <p className="font-semibold">
              Phase 01 v1.1 Tersinkronisasi Penuh dengan MASTER_BUILDER.md — Siap Ditinjau
            </p>
            <p className="text-xs leading-relaxed text-emerald-900">
              Seluruh 21 file dari arsip Google Drive dan <code>MASTER_BUILDER.md</code> telah dibaca dan
              diselaraskan (5 tab: <code>Home</code>, <code>Explore</code>, <code>CHVAi</code>,{' '}
              <code>Tasks</code>, <code>Tracker</code>; 5 status provenance wajib; Manual DI awal; keamanan
              Web3 non-custodial; serta daftar destinasi sekunder termasuk <code>About CHVerse</code> &amp;{' '}
              <code>Community</code>). Belum ada kode aplikasi yang dibuat sebelum Anda menyetujui Checkpoint 01.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Architect Menu Sidebar */}
          <aside className="space-y-4 lg:col-span-4 xl:col-span-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs">
              <div className="mb-2 flex items-center gap-2 px-2 py-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Layers className="h-3.5 w-3.5" />
                Menu Architect (Phase 01)
              </div>
              <nav className="space-y-1">
                {ARCHITECT_DOCS.map((doc) => {
                  const isActive = activeTab === doc.id;
                  return (
                    <button
                      key={doc.id}
                      onClick={() => setActiveTab(doc.id)}
                      className={`w-full rounded-xl px-3 py-2.5 text-left transition ${
                        isActive
                          ? 'bg-[#141C2B] text-white shadow-xs'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <FileText
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-[#00D2FF]' : 'text-slate-400'
                          }`}
                        />
                        <span className="text-sm font-semibold">{doc.title}</span>
                      </div>
                      <p
                        className={`mt-0.5 truncate pl-6 font-mono text-[11px] ${
                          isActive ? 'text-cyan-200/90' : 'text-slate-400'
                        }`}
                      >
                        {doc.filename}
                      </p>
                    </button>
                  );
                })}

                <button
                  onClick={() => setActiveTab('assets')}
                  className={`w-full rounded-xl px-3 py-2.5 text-left transition ${
                    activeTab === 'assets'
                      ? 'bg-[#141C2B] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Images
                      className={`h-4 w-4 shrink-0 ${
                        activeTab === 'assets' ? 'text-[#00D2FF]' : 'text-slate-400'
                      }`}
                    />
                    <span className="text-sm font-semibold">Mockup &amp; Icon Audit</span>
                  </div>
                  <p
                    className={`mt-0.5 truncate pl-6 text-[11px] ${
                      activeTab === 'assets' ? 'text-cyan-200/90' : 'text-slate-400'
                    }`}
                  >
                    10-screen UI + 6 Launcher Variants
                  </p>
                </button>
              </nav>
            </div>

            {/* Guardrails Summary Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
              <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Master Builder Guardrails
              </div>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>ID: <code>com.chverse.drops</code></span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Android Native (Kotlin + Compose M3)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>5 Provenance States + Dual Scoring</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Walletless First-Class &amp; 0 Secrets</span>
                </li>
                <li className="flex items-center gap-2">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>0 App Code Before Checkpoint Sign-Off</span>
                </li>
              </ul>
            </div>
          </aside>

          {/* Main Document / Assets Viewer */}
          <section className="lg:col-span-8 xl:col-span-9">
            {activeTab === 'assets' ? (
              <div className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Verified Reference Assets (Google Drive Bundle)
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Disarikan langsung dari arsip lampiran resmi untuk menjaga konsistensi branding 100%.
                  </p>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-slate-800">
                    1. Official 10-Screen UI/UX Mockup (<code>CHVerse_Drops_updated_mockup.png</code>)
                  </h3>
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2">
                    <img
                      src="/reference/preview/CHVerse_Drops_updated_mockup.png"
                      alt="CHVerse Drops Updated 10-Screen Mockup"
                      className="h-auto w-full rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-slate-800">
                    2. Adaptive Launcher Icon Pack — 6 Theme Variants (<code>README.md</code>)
                  </h3>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
                    {LAUNCHER_VARIANTS.map((variant) => (
                      <div
                        key={variant.name}
                        className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-3 text-center"
                      >
                        <img
                          src={variant.img}
                          alt={variant.name}
                          className="h-16 w-16 rounded-2xl shadow-sm"
                        />
                        <span className="mt-2 text-xs font-semibold text-slate-800">
                          {variant.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {variant.hex}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs">
                {/* Document Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
                  <div>
                    <div className="font-mono text-xs font-semibold text-[#160F80]">
                      /docs/architecture/{activeDoc?.filename}
                    </div>
                    <div className="text-xs text-slate-500">{activeDoc?.subtitle}</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                      <button
                        onClick={() => setViewMode('rendered')}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                          viewMode === 'rendered'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        Formatted
                      </button>
                      <button
                        onClick={() => setViewMode('raw')}
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                          viewMode === 'raw'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        Raw .md
                      </button>
                    </div>

                    <button
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {copiedId === activeDoc?.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>

                    {activeDoc && (
                      <a
                        href={activeDoc.path}
                        download={activeDoc.filename}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Download className="h-3.5 w-3.5" />
                        .md
                      </a>
                    )}
                  </div>
                </div>

                {/* Document Body */}
                <div className="p-6">
                  {loading ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                      Loading Phase 01 documentation...
                    </div>
                  ) : viewMode === 'raw' ? (
                    <pre className="overflow-x-auto rounded-xl bg-[#0F172A] p-4 font-mono text-xs leading-relaxed text-slate-100">
                      {activeMarkdown}
                    </pre>
                  ) : (
                    <MarkdownRenderer content={activeMarkdown} />
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
