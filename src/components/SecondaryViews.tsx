import React, { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Info,
  Lock,
  Monitor,
  Moon,
  Palette,
  ShieldCheck,
  Smartphone,
  Sun,
  Users,
} from 'lucide-react';
import {
  NotificationItem,
  OFFICIAL_COMMUNITY_LINKS,
  RewardEvent,
} from '../data/chverseData';
import { CHVERSE_SEED_PRESETS, ShapeDensity, ThemeMode } from '../theme/materialYou';
import { MarkdownRenderer } from './MarkdownRenderer';
import { NavDestination } from './AppShell';

/* -------------------------------------------------------------------------- */
/* Notifications View                                                         */
/* -------------------------------------------------------------------------- */
export const NotificationsView: React.FC<{
  notifications: NotificationItem[];
  consentEnabled: boolean;
  onToggleConsent: () => void;
  onMarkAllRead: () => void;
}> = ({ notifications, consentEnabled, onToggleConsent, onMarkAllRead }) => {
  const [cat, setCat] = useState<'All' | 'System' | 'Airdrop' | 'Updates'>('All');
  const filtered =
    cat === 'All' ? notifications : notifications.filter((n) => n.category === cat);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Opt-in notification channels compliant with Android 17 Live Updates & consent rules.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleConsent}
            className="min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-semibold"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            Alerts: {consentEnabled ? 'Opted In' : 'Paused'}
          </button>
          <button
            type="button"
            onClick={onMarkAllRead}
            className="min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--md-sys-color-primary-container)',
              color: 'var(--md-sys-color-on-primary-container)',
            }}
          >
            Mark All Read
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(['All', 'System', 'Airdrop', 'Updates'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setCat(tab)}
            className="min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors"
            style={{
              backgroundColor:
                cat === tab
                  ? 'var(--md-sys-color-primary-container)'
                  : 'var(--md-sys-color-surface-container-lowest)',
              color:
                cat === tab
                  ? 'var(--md-sys-color-on-primary-container)'
                  : 'var(--md-sys-color-on-surface-variant)',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div
        className="divide-y border"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        {filtered.map((n) => (
          <div key={n.id} className="flex items-start gap-3.5 px-5 py-4" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
            <div
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
            >
              <Bell className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold">{n.title}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--md-sys-color-on-surface-variant)]">{n.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                  {n.timestampLabel}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">{n.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Rewards View                                                               */
/* -------------------------------------------------------------------------- */
export const RewardsView: React.FC<{
  rewards: RewardEvent[];
  taskXp: number;
}> = ({ rewards, taskXp }) => {
  const totalXp = rewards.reduce((sum, r) => sum + r.xpDelta, 0) + taskXp;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Rewards Ledger</h1>
        <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Local research XP ledger. Points track personal checklist consistency and carry no monetary promise.
        </p>
      </div>

      <section
        className="flex items-center justify-between border p-6"
        style={{
          backgroundColor: 'var(--md-sys-color-primary-container)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
          color: 'var(--md-sys-color-on-primary-container)',
        }}
      >
        <div>
          <div className="text-xs font-semibold">Total Research XP</div>
          <div className="font-display mt-1 text-3xl font-bold tabular-nums">{totalXp} XP</div>
        </div>
        <Award className="h-10 w-10" />
      </section>

      <section
        className="divide-y border"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        {rewards.map((ev) => (
          <div
            key={ev.id}
            className="flex items-center justify-between gap-4 px-5 py-3.5"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            <div>
              <div className="text-sm font-semibold">{ev.title}</div>
              <div className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                {ev.source} · {ev.timestampLabel}
              </div>
            </div>
            <div className="font-mono text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              +{ev.xpDelta} XP
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Profile & Walletless Security View                                         */
/* -------------------------------------------------------------------------- */
export const ProfileView: React.FC<{
  trackedCount: number;
  completedTasks: number;
  onNavigate: (dest: NavDestination) => void;
}> = ({ trackedCount, completedTasks, onNavigate }) => (
  <div className="space-y-6">
    <section
      className="flex flex-wrap items-center justify-between gap-4 border p-6"
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
        borderColor: 'var(--md-sys-color-outline-variant)',
        borderRadius: 'var(--md-shape-card)',
      }}
    >
      <div className="flex items-center gap-4">
        <img
          src="/src/assets/images/chverse_ai_mascot_1796999519893.jpg"
          alt="CHVerse researcher avatar"
          referrerPolicy="no-referrer"
          className="h-16 w-16 rounded-2xl object-cover"
        />
        <div>
          <h1 className="font-display text-xl font-bold">CHVerse Researcher</h1>
          <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Walletless First-Class Profile · No billing active
          </p>
        </div>
      </div>

      <div className="flex gap-6 tabular-nums">
        <div>
          <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Tracked</div>
          <div className="font-display text-lg font-bold">{trackedCount}</div>
        </div>
        <div>
          <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Tasks Done</div>
          <div className="font-display text-lg font-bold">{completedTasks}</div>
        </div>
      </div>
    </section>

    <section
      className="space-y-4 border p-6"
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
        borderColor: 'var(--md-sys-color-outline-variant)',
        borderRadius: 'var(--md-shape-card)',
      }}
    >
      <div className="flex items-center gap-2.5">
        <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
        <h2 className="font-display text-base font-bold">Walletless Security Posture</h2>
      </div>
      <p className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
        CHVerse Drops runs walletless by default. There are no seed-phrase inputs, no private-key
        storage, no automatic signatures, and no background clipboard reads. Optional external wallet
        connection (WalletConnect / external approval) remains gated until explicit Phase 03 rollout.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--md-sys-color-primary)',
            color: 'var(--md-sys-color-on-primary)',
          }}
        >
          Configure Material You & Security
        </button>
        <button
          type="button"
          onClick={() => onNavigate('blueprint')}
          className="min-h-[44px] rounded-xl border px-4 py-2 text-xs font-semibold"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          Inspect Android 17 Architecture
        </button>
      </div>
    </section>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Settings & Material You (Android 17 Expressive) Engine View                */
/* -------------------------------------------------------------------------- */
export const SettingsView: React.FC<{
  themeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
  seedId: string;
  customHex: string;
  onSelectSeed: (id: string, hex: string) => void;
  shapeDensity: ShapeDensity;
  onChangeShapeDensity: (density: ShapeDensity) => void;
  demoMode: boolean;
  onToggleDemoMode: () => void;
  biometricGuard: boolean;
  onToggleBiometricGuard: () => void;
}> = ({
  themeMode,
  onChangeThemeMode,
  seedId,
  customHex,
  onSelectSeed,
  shapeDensity,
  onChangeShapeDensity,
  demoMode,
  onToggleDemoMode,
  biometricGuard,
  onToggleBiometricGuard,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Material You & Android 17 Engine
        </h1>
        <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Live Material 3 Expressive dynamic color engine (API 37 target) with 6 official launcher palettes.
        </p>
      </div>

      {/* Appearance Mode */}
      <section
        className="space-y-4 border p-5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex items-center gap-2 font-display text-base font-bold">
          <Palette className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
          <span>Theme Mode (Light / Dark / Follow System)</span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {(
            [
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Monitor },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = themeMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeThemeMode(item.id)}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--md-sys-color-primary-container)'
                    : 'var(--md-sys-color-surface-container-low)',
                  borderColor: active
                    ? 'var(--md-sys-color-primary)'
                    : 'var(--md-sys-color-outline-variant)',
                  color: active
                    ? 'var(--md-sys-color-on-primary-container)'
                    : 'var(--md-sys-color-on-surface)',
                }}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Material You Seed Color & Adaptive Launcher Theme */}
      <section
        className="space-y-4 border p-5"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold">Material You Dynamic Seed</h2>
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Recomputes all surface, container, primary, secondary, and tertiary tonal roles in real time.
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <span>Custom Seed</span>
            <input
              type="color"
              value={customHex}
              onChange={(e) => onSelectSeed('custom', e.target.value)}
              aria-label="Pick custom Material You seed color"
              className="h-9 w-12 cursor-pointer rounded-lg border bg-transparent p-0.5"
              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CHVERSE_SEED_PRESETS.map((preset) => {
            const active = seedId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectSeed(preset.id, preset.hex)}
                className="flex items-center gap-3 border p-3 text-left transition-transform active:scale-[0.98]"
                style={{
                  borderRadius: 'var(--md-shape-pill)',
                  backgroundColor: active
                    ? 'var(--md-sys-color-primary-container)'
                    : 'var(--md-sys-color-surface-container-low)',
                  borderColor: active
                    ? 'var(--md-sys-color-primary)'
                    : 'var(--md-sys-color-outline-variant)',
                }}
              >
                {preset.launcherImg ? (
                  <img
                    src={preset.launcherImg}
                    alt={`${preset.name} launcher preview`}
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <span
                    className="h-9 w-9 shrink-0 rounded-xl"
                    style={{ backgroundColor: preset.hex }}
                  />
                )}
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold">{preset.name}</div>
                  <div className="font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    {preset.hex}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Expressive Shape Scale */}
        <div className="border-t pt-4" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
          <div className="mb-2 text-xs font-semibold">Material 3 Expressive Shape Scale</div>
          <div className="grid grid-cols-3 gap-2.5">
            {(['compact', 'standard', 'expressive'] as ShapeDensity[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onChangeShapeDensity(d)}
                className="min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold capitalize"
                style={{
                  backgroundColor:
                    shapeDensity === d
                      ? 'var(--md-sys-color-secondary-container)'
                      : 'var(--md-sys-color-surface-container-low)',
                  borderColor:
                    shapeDensity === d
                      ? 'var(--md-sys-color-secondary)'
                      : 'var(--md-sys-color-outline-variant)',
                }}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Android 17 SDK & Security Toggles */}
      <section
        className="divide-y border"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <Smartphone className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
            <div>
              <div className="text-sm font-semibold">Android 17 Target Stack (API 37)</div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                compileSdk 37 · targetSdk 37 · Material 3 1.5.0 · Adaptive NavigationSuite · Predictive Back
              </div>
            </div>
          </div>
          <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
            API 37
          </span>
        </div>

        <div
          className="flex items-center justify-between gap-4 px-5 py-4"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="flex items-center gap-3">
            <Lock className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
            <div>
              <div className="text-sm font-semibold">Biometric & Auto-Lock Preference</div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                Android BiometricPrompt Class 3 + ProcessLifecycleOwner lock policy
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleBiometricGuard}
            className="min-h-[40px] rounded-xl px-4 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: biometricGuard
                ? 'var(--md-sys-color-primary-container)'
                : 'var(--md-sys-color-surface-container-low)',
              color: biometricGuard
                ? 'var(--md-sys-color-on-primary-container)'
                : 'var(--md-sys-color-on-surface-variant)',
            }}
          >
            {biometricGuard ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        <div
          className="flex items-center justify-between gap-4 px-5 py-4"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div>
            <div className="text-sm font-semibold">Demo Dataset Isolation Mode</div>
            <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Show clearly labeled sample records until live HTTPS indexer is connected
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleDemoMode}
            className="min-h-[40px] rounded-xl px-4 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: demoMode
                ? 'var(--md-sys-color-primary-container)'
                : 'var(--md-sys-color-surface-container-low)',
              color: demoMode
                ? 'var(--md-sys-color-on-primary-container)'
                : 'var(--md-sys-color-on-surface-variant)',
            }}
          >
            {demoMode ? 'Active' : 'Hidden'}
          </button>
        </div>
      </section>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Community & About CHVerse Views                                            */
/* -------------------------------------------------------------------------- */
export const CommunityView: React.FC<{
  onInspectUrl: (url: string, label: string) => void;
}> = ({ onInspectUrl }) => (
  <div className="space-y-6">
    <div>
      <h1 className="font-display text-2xl font-bold tracking-tight">Community & Partnerships</h1>
      <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
        Official CHVerse channels protected by the External Link Phishing Guard.
      </p>
    </div>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {OFFICIAL_COMMUNITY_LINKS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onInspectUrl(item.url, item.name)}
          className="flex flex-col justify-between border p-5 text-left transition-transform hover:-translate-y-0.5"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: 'var(--md-shape-card)',
          }}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <Users className="h-5 w-5 text-[var(--md-sys-color-primary)]" />
              <ExternalLink className="h-4 w-4 text-[var(--md-sys-color-on-surface-variant)]" />
            </div>
            <h2 className="font-display mt-3 text-base font-bold">{item.name}</h2>
            <p className="mt-1 font-mono text-xs text-[var(--md-sys-color-primary)]">{item.handle}</p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              {item.description}
            </p>
          </div>
        </button>
      ))}
    </div>

    <section
      className="border p-5"
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container-low)',
        borderColor: 'var(--md-sys-color-outline-variant)',
        borderRadius: 'var(--md-shape-card)',
      }}
    >
      <div className="text-sm font-bold">Project Partnership Status: Pending Review</div>
      <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
        Partnership intake workflows require verification review before listing. No paid placements are
        presented as verified scores.
      </p>
    </section>
  </div>
);

export const AboutView: React.FC = () => (
  <div className="space-y-6">
    <div>
      <h1 className="font-display text-2xl font-bold tracking-tight">About CHVerse Drops</h1>
      <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
        Package ID: com.chverse.drops · Android 17 (API 37) Material You Blueprint & Interactive Workspace
      </p>
    </div>

    <section
      className="space-y-4 border p-6 text-sm leading-relaxed"
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
        borderColor: 'var(--md-sys-color-outline-variant)',
        borderRadius: 'var(--md-shape-card)',
      }}
    >
      <div className="flex items-center gap-2 font-display text-base font-bold">
        <Info className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
        <span>Purpose & Non-Financial Pledge</span>
      </div>
      <p className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
        CHVerse Drops helps users research, organize, and track potential airdrop ecosystems cleanly. It
        informs researchers with separated Opportunity and Risk indicators, explicit provenance labels, and
        verifiable evidence links — never promising rewards, eligibility, or token value.
      </p>
      <div className="border-t pt-4 text-xs text-[var(--md-sys-color-on-surface-variant)]" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
        Source code is licensed under Apache License 2.0. Brand artwork, launcher assets, and UI mockups
        remain governed by NOTICE and docs/ASSET-LICENSE.md.
      </div>
    </section>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Android 17 Architecture & Docs Viewer                                      */
/* -------------------------------------------------------------------------- */
const DOC_FILES = [
  { id: 'proposal', title: 'Architecture Proposal', filename: 'PHASE_01_ARCHITECTURE_PROPOSAL.md', path: '/docs/architecture/PHASE_01_ARCHITECTURE_PROPOSAL.md' },
  { id: 'decisions', title: 'Decision Log (ADRs)', filename: 'DECISION_LOG.md', path: '/docs/architecture/DECISION_LOG.md' },
  { id: 'audit', title: 'Audit Report', filename: 'AUDIT_REPORT.md', path: '/docs/architecture/AUDIT_REPORT.md' },
  { id: 'acceptance', title: 'Acceptance Matrix', filename: 'PHASE_01_ACCEPTANCE_MATRIX.md', path: '/docs/architecture/PHASE_01_ACCEPTANCE_MATRIX.md' },
  { id: 'constitution', title: 'Master Builder', filename: 'MASTER_BUILDER.md', path: '/docs/product/MASTER_BUILDER.md' },
];

export const BlueprintDocsView: React.FC = () => {
  const [activeId, setActiveId] = useState('proposal');
  const [rawMode, setRawMode] = useState(false);
  const [docs, setDocs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const entries = await Promise.all(
          DOC_FILES.map(async (doc) => {
            const res = await fetch(doc.path);
            const text = res.ok ? await res.text() : `Unable to load ${doc.filename}`;
            return [doc.id, text] as const;
          })
        );
        if (!cancelled) setDocs(Object.fromEntries(entries));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentDoc = DOC_FILES.find((d) => d.id === activeId) ?? DOC_FILES[0];
  const content = docs[currentDoc.id] ?? '';

  const handleCopy = async () => {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Android 17 Architecture & Reference Specs
        </h1>
        <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Updated ADRs, SDK 37 / Material 3 Expressive specs, and official adaptive icon assets.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {DOC_FILES.map((doc) => (
          <button
            key={doc.id}
            type="button"
            onClick={() => setActiveId(doc.id)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor:
                activeId === doc.id
                  ? 'var(--md-sys-color-primary-container)'
                  : 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              color:
                activeId === doc.id
                  ? 'var(--md-sys-color-on-primary-container)'
                  : 'var(--md-sys-color-on-surface)',
            }}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{doc.title}</span>
          </button>
        ))}
      </div>

      <section
        className="border"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: 'var(--md-shape-card)',
        }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="font-mono text-xs font-semibold text-[var(--md-sys-color-primary)]">
            {currentDoc.path}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRawMode((r) => !r)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold"
              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>{rawMode ? 'Formatted' : 'Raw .md'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold"
              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <a
              href={currentDoc.path}
              download={currentDoc.filename}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold"
              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>.md</span>
            </a>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-10 text-center text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Loading specification document...
            </div>
          ) : rawMode ? (
            <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-cyan-100">
              {content}
            </pre>
          ) : (
            <MarkdownRenderer content={content} />
          )}
        </div>
      </section>
    </div>
  );
};
