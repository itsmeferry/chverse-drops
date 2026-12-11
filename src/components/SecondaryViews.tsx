import React, { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  CalendarCheck2,
  Check,
  ChevronRight,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Gem,
  Gift,
  HelpCircle,
  Info,
  Lock,
  Palette,
  RotateCcw,
  Shield,
  ShieldCheck,
  Smartphone,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import {
  APP_DESCRIPTION_FULL,
  APP_DESCRIPTION_SHORT,
  APP_PACKAGE_ID,
  APP_TAGLINE,
  CHV_AGENTS,
  NotificationItem,
  OFFICIAL_COMMUNITY_LINKS,
  RewardEvent,
} from '../data/chverseData';
import { CHVERSE_SEED_PRESETS, ShapeDensity, ThemeMode } from '../theme/materialYou';
import { AppearanceVisualPicker } from './AppearanceVisualPicker';
import { DynamicMascot } from './DynamicMascot';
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
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Opt-in notification channels compliant with Android 17 Live Updates & consent rules.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleConsent}
            className="min-h-[40px] rounded-full border px-4 py-2 text-xs font-semibold shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          >
            Alerts: {consentEnabled ? 'Opted In' : 'Paused'}
          </button>
          <button
            type="button"
            onClick={onMarkAllRead}
            className="min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold text-white shadow-xs"
            style={{ background: 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)' }}
          >
            Mark All Read
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['All', 'System', 'Airdrop', 'Updates'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setCat(tab)}
            className="min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors"
            style={{
              backgroundColor:
                cat === tab
                  ? 'var(--md-sys-color-primary)'
                  : 'var(--md-sys-color-surface-container-lowest)',
              borderColor:
                cat === tab ? 'var(--md-sys-color-primary)' : 'var(--md-sys-color-outline-variant)',
              color:
                cat === tab
                  ? 'var(--md-sys-color-on-primary)'
                  : 'var(--md-sys-color-on-surface-variant)',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((n) => (
          <div
            key={n.id}
            className="flex items-start gap-3.5 border p-4 shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: '20px',
            }}
          >
            <div
              className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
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
/* Rewards View (Attachment 1: Gradient Hero Card + History List)             */
/* -------------------------------------------------------------------------- */
export const RewardsView: React.FC<{
  rewards: RewardEvent[];
  taskXp: number;
}> = ({ rewards, taskXp }) => {
  const totalXp = rewards.reduce((sum, r) => sum + r.xpDelta, 0) + taskXp;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Rewards</h1>
        <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Local research XP ledger. Tracks checklist consistency with zero monetary promises.
        </p>
      </div>

      {/* Gradient Aqua/Cyan Hero Card matching Attachment 1 */}
      <section
        className="flex items-center justify-between gap-4 p-6 text-white shadow-[0_18px_36px_-14px_rgba(2,132,199,0.45)]"
        style={{
          background: 'linear-gradient(135deg, #00B8D9 0%, #3B82F6 65%, #6366F1 100%)',
          borderRadius: '24px',
        }}
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-100">
            <Gem className="h-4 w-4" />
            <span>Total Rewards</span>
          </div>
          <div className="font-display mt-1.5 text-3xl font-bold tabular-nums">{totalXp} XP</div>
          <p className="mt-1 text-xs text-cyan-50/90">
            Personal offline research milestones
          </p>
        </div>
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
          <Gift className="h-9 w-9 text-white" />
        </div>
      </section>

      <div className="space-y-3">
        <h2 className="font-display text-base font-bold">Rewards History</h2>
        {rewards.map((ev, idx) => (
          <div
            key={ev.id}
            className="flex items-center justify-between gap-4 border px-4 py-3.5 shadow-xs"
            style={{
              backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              borderRadius: '20px',
            }}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  idx === 0
                    ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300'
                    : idx === 1
                    ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300'
                }`}
              >
                {idx === 0 ? (
                  <Award className="h-5 w-5" />
                ) : idx === 1 ? (
                  <CalendarCheck2 className="h-5 w-5" />
                ) : (
                  <Users className="h-5 w-5" />
                )}
              </div>
              <div>
                <div className="text-sm font-semibold">{ev.title}</div>
                <div className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  {ev.source} · {ev.timestampLabel}
                </div>
              </div>
            </div>
            <div className="font-mono text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              +{ev.xpDelta} XP
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Profile View (Attachment 1 & 2 Centered Avatar + Stats + Grouped List)     */
/* -------------------------------------------------------------------------- */
export const ProfileView: React.FC<{
  trackedCount: number;
  completedTasks: number;
  projectCount: number;
  onNavigate: (dest: NavDestination) => void;
  onReplayOnboarding: () => void;
}> = ({ trackedCount, completedTasks, projectCount, onNavigate, onReplayOnboarding }) => {
  const menuItems: Array<{
    label: string;
    subtitle: string;
    badge?: string;
    icon: React.ComponentType<{ className?: string }>;
    action: () => void;
  }> = [
    {
      label: 'Appearance & Material You',
      subtitle: 'Light, Dark, System & dynamic seed palettes',
      icon: Palette,
      action: () => onNavigate('settings'),
    },
    {
      label: 'Wallet Connection',
      subtitle: 'Walletless default — external approval deferred to Phase 03',
      badge: 'Optional',
      icon: Wallet,
      action: () => onNavigate('about'),
    },
    {
      label: 'Notifications',
      subtitle: 'Manage alert opt-in and freshness updates',
      icon: Bell,
      action: () => onNavigate('notifications'),
    },
    {
      label: 'Security & Privacy',
      subtitle: 'Biometric guard & Phishing Protection',
      icon: Shield,
      action: () => onNavigate('settings'),
    },
    {
      label: 'Community & Help',
      subtitle: 'Official Telegram channels & Owner links',
      icon: HelpCircle,
      action: () => onNavigate('community'),
    },
    {
      label: 'Android 17 Architecture Specs',
      subtitle: 'Inspect ADRs, SDK 37 & Master Builder constitution',
      icon: FileText,
      action: () => onNavigate('blueprint'),
    },
    {
      label: 'About CHVerse Drops',
      subtitle: 'Package ID, licenses & non-financial notice',
      icon: Info,
      action: () => onNavigate('about'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Centered Profile Header Card matching Attachment 1 & 2 */}
      <section
        className="flex flex-col items-center border p-6 text-center shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '26px',
        }}
      >
        <div
          className="flex h-22 w-22 items-center justify-center rounded-full border-2 p-2 shadow-md"
          style={{
            backgroundColor: 'var(--md-sys-color-primary-container)',
            borderColor: 'var(--md-sys-color-primary)',
          }}
        >
          <DynamicMascot
            animated
            className="h-full w-full"
            alt="Official theme-reactive CHVerse mascot avatar"
          />
        </div>
        <h1 className="font-display mt-3 text-xl font-bold">CHVerse Member</h1>
        <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
          @chverse_user · Walletless Researcher
        </p>

        {/* 3-Column Stats Strip */}
        <div
          className="mt-5 grid w-full max-w-md grid-cols-3 divide-x rounded-2xl border py-3 tabular-nums"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <div>
            <div className="font-display text-lg font-bold">{trackedCount}</div>
            <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Tracked</div>
          </div>
          <div style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
            <div className="font-display text-lg font-bold">{completedTasks}</div>
            <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Tasks Done</div>
          </div>
          <div style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
            <div className="font-display text-lg font-bold">{projectCount}</div>
            <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">Indexed</div>
          </div>
        </div>
      </section>

      {/* Grouped White Menu Card matching Attachment 1 & 2 */}
      <section
        className="divide-y border shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '24px',
        }}
      >
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'var(--md-sys-color-primary-container)',
                    color: 'var(--md-sys-color-on-primary-container)',
                  }}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{item.label}</div>
                  <div className="truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">
                    {item.subtitle}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {item.badge && (
                  <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {item.badge}
                  </span>
                )}
                <ChevronRight className="h-4 w-4 text-[var(--md-sys-color-on-surface-variant)]" />
              </div>
            </button>
          );
        })}
      </section>

      {/* Soft Rose Action Pill matching Attachment 1 & 2 footer button */}
      <button
        type="button"
        onClick={onReplayOnboarding}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-rose-50 px-5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25"
      >
        <RotateCcw className="h-4 w-4" />
        <span>Replay 6-Stage Onboarding Walkthrough</span>
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Settings & Material You (Attachment 1 + Appearance Reference Image)        */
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
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Settings</h1>
        <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Material 3 Expressive dynamic theme engine (Android 17 API 37) and security preferences.
        </p>
      </div>

      {/* App Preferences Grouped Card matching Attachment 1 + Turn 2 Visual Appearance Picker */}
      <section
        className="space-y-4 border p-5 shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '24px',
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <Palette className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
            <span>App Preferences · Appearance</span>
          </div>
          <span className="font-mono text-xs font-semibold capitalize text-[var(--md-sys-color-primary)]">
            {themeMode}
          </span>
        </div>

        <AppearanceVisualPicker
          themeMode={themeMode}
          onChangeThemeMode={onChangeThemeMode}
        />

        {/* Material You Dynamic Seed */}
        <div
          className="border-t pt-4"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border p-1.5 shadow-xs"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              >
                <DynamicMascot
                  animated
                  className="h-full w-full"
                  alt="Theme-reactive mascot preview"
                />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold">
                  Material You Dynamic Seed & Mascot Sync
                </h2>
                <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  Recomputes tonal roles, floating navbar, and mascot hood/trim colors in real time
                </p>
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <span>Custom</span>
              <input
                type="color"
                value={customHex}
                onChange={(e) => onSelectSeed('custom', e.target.value)}
                aria-label="Pick custom Material You seed color"
                className="h-8 w-11 cursor-pointer rounded-full border bg-transparent p-0.5"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              />
            </label>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CHVERSE_SEED_PRESETS.map((preset) => {
              const active = seedId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectSeed(preset.id, preset.hex)}
                  className="flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition-transform active:scale-[0.98]"
                  style={{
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
                      className="h-8 w-8 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <span
                      className="h-8 w-8 shrink-0 rounded-xl"
                      style={{ backgroundColor: preset.hex }}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{preset.name}</div>
                    <div className="font-mono text-[10px] text-[var(--md-sys-color-on-surface-variant)]">
                      {preset.hex}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Expressive Shape Scale */}
        <div
          className="border-t pt-4"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="mb-2 text-xs font-semibold">Material 3 Expressive Shape Scale</div>
          <div className="grid grid-cols-3 gap-2">
            {(['compact', 'standard', 'expressive'] as ShapeDensity[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onChangeShapeDensity(d)}
                className="min-h-[40px] rounded-full border px-3 py-1.5 text-xs font-semibold capitalize"
                style={{
                  backgroundColor:
                    shapeDensity === d
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-surface-container-low)',
                  borderColor:
                    shapeDensity === d
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-outline-variant)',
                  color:
                    shapeDensity === d
                      ? 'var(--md-sys-color-on-primary)'
                      : 'var(--md-sys-color-on-surface-variant)',
                }}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Security & Engine Grouped Card matching Attachment 1 */}
      <section
        className="divide-y border shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '24px',
        }}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <Smartphone className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
            <div>
              <div className="text-sm font-semibold">Android 17 Target Stack</div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                compileSdk 37 · targetSdk 37 · Material 3 1.5.0 Expressive · Predictive Back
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
              <div className="text-sm font-semibold">Biometric Login</div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                BiometricPrompt Class 3 + 5-minute Auto Lock policy
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleBiometricGuard}
            className="min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: biometricGuard
                ? 'var(--md-sys-color-secondary-container)'
                : 'var(--md-sys-color-surface-container-low)',
              color: biometricGuard
                ? 'var(--md-sys-color-on-secondary-container)'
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
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
            <div>
              <div className="text-sm font-semibold">Demo Dataset Isolation Mode</div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                Show clearly labeled sample records until live indexer connects
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleDemoMode}
            className="min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold"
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
      <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
        Community & Partnerships
      </h1>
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
          className="flex flex-col justify-between border p-5 text-left shadow-xs transition-transform hover:-translate-y-0.5"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: '24px',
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
      className="border p-5 shadow-xs"
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
        borderColor: 'var(--md-sys-color-outline-variant)',
        borderRadius: '24px',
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
      <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
        About CHVerse Drops
      </h1>
      <p className="mt-1 text-xs font-medium text-[var(--md-sys-color-primary)]">
        {APP_TAGLINE}
      </p>
      <p className="mt-1 font-mono text-xs text-[var(--md-sys-color-on-surface-variant)]">
        Package ID: {APP_PACKAGE_ID} · Android 17 (API 37) Material You Workspace
      </p>
    </div>

    <section
      className="space-y-4 border p-6 text-sm leading-relaxed shadow-xs"
      style={{
        backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
        borderColor: 'var(--md-sys-color-outline-variant)',
        borderRadius: '24px',
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border p-1.5"
          style={{
            backgroundColor: 'var(--md-sys-color-primary-container)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <DynamicMascot
            animated
            className="h-full w-full"
            alt="CHVerse Drops official dynamic mascot"
          />
        </div>
        <div>
          <div className="flex items-center gap-2 font-display text-base font-bold">
            <Info className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
            <span>Identitas & Deskripsi Resmi</span>
          </div>
          <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {APP_PACKAGE_ID}
          </p>
        </div>
      </div>

      <p className="text-xs leading-relaxed font-medium text-[var(--md-sys-color-on-surface)]">
        {APP_DESCRIPTION_SHORT}
      </p>
      <p className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
        {APP_DESCRIPTION_FULL}
      </p>

      <div
        className="border-t pt-4"
        style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
      >
        <h2 className="font-display text-sm font-bold">Arsitektur 8 Agen AI CHVAi (CHV-* Suite)</h2>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {CHV_AGENTS.map((agent) => (
            <div
              key={agent.id}
              className="flex items-start gap-3 rounded-2xl border p-3 text-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              <img
                src={agent.icon}
                alt={`${agent.name} icon`}
                referrerPolicy="no-referrer"
                className="h-10 w-10 shrink-0 rounded-full object-cover shadow-xs"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold" style={{ color: agent.accentHex }}>
                    {agent.name}
                  </span>
                  <span className="text-[11px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
                    {agent.role}
                  </span>
                </div>
                <p className="mt-1 leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                  {agent.summary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        className="border-t pt-4 text-xs text-[var(--md-sys-color-on-surface-variant)]"
        style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
      >
        Source code is licensed under Apache License 2.0. Brand artwork, mascot pack, launcher assets,
        and UI mockups remain governed by NOTICE and docs/ASSET-LICENSE.md.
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
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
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
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors"
            style={{
              backgroundColor:
                activeId === doc.id
                  ? 'var(--md-sys-color-primary)'
                  : 'var(--md-sys-color-surface-container-lowest)',
              borderColor:
                activeId === doc.id
                  ? 'var(--md-sys-color-primary)'
                  : 'var(--md-sys-color-outline-variant)',
              color:
                activeId === doc.id
                  ? 'var(--md-sys-color-on-primary)'
                  : 'var(--md-sys-color-on-surface)',
            }}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{doc.title}</span>
          </button>
        ))}
      </div>

      <section
        className="border shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '24px',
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
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold"
              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>{rawMode ? 'Formatted' : 'Raw .md'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold"
              style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <a
              href={currentDoc.path}
              download={currentDoc.filename}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold"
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
