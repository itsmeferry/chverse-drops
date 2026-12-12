import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Award,
  Bell,
  BellOff,
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  Gem,
  Gift,
  HelpCircle,
  Loader2,
  Lock,
  Palette,
  RefreshCw,
  RotateCcw,
  Shield,
  ShieldCheck,
  Smartphone,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import {
  APP_DESCRIPTION_FULL,
  APP_DESCRIPTION_SHORT,
  APP_GITHUB_URL,
  APP_OWNER,
  APP_PACKAGE_ID,
  APP_TAGLINE,
  APP_VERSION,
  CHV_AGENTS,
  DEFAULT_VERSION_CHANGELOG,
  NotificationItem,
  OFFICIAL_COMMUNITY_LINKS,
  ReleaseUpdateInfo,
  RewardEvent,
} from '../data/chverseData';
import { CHVERSE_SEED_PRESETS, ShapeDensity, ThemeMode } from '../theme/materialYou';
import { AppearanceVisualPicker } from './AppearanceVisualPicker';
import { NavDestination } from './AppShell';
import { DynamicMascot } from './DynamicMascot';

const SecondaryBackBar: React.FC<{
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}> = ({ title, subtitle, onBack, rightSlot }) => (
  <div className="flex flex-wrap items-start justify-between gap-4">
    <div className="flex items-start gap-3">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-xs transition-all hover:-translate-x-0.5 active:scale-95"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
      )}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">{subtitle}</p>
        )}
      </div>
    </div>
    {rightSlot}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Notifications View (Clear All + Swipe Right Remove + Swipe Left Archive)   */
/* -------------------------------------------------------------------------- */
export const NotificationsView: React.FC<{
  notifications: NotificationItem[];
  consentEnabled: boolean;
  onToggleConsent: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onRemoveNotification: (id: string) => void;
  onArchiveNotification: (id: string) => void;
  onOpenUpdater?: () => void;
  onBack?: () => void;
}> = ({
  notifications,
  consentEnabled,
  onToggleConsent,
  onMarkAllRead,
  onClearAll,
  onRemoveNotification,
  onArchiveNotification,
  onOpenUpdater,
  onBack,
}) => {
  const [cat, setCat] = useState<'All' | 'System' | 'Airdrop' | 'Updates' | 'Archived'>('All');
  const activeList = notifications.filter((n) => !n.archived);
  const archivedList = notifications.filter((n) => n.archived);
  const filtered =
    cat === 'Archived'
      ? archivedList
      : cat === 'All'
        ? activeList
        : activeList.filter((n) => n.category === cat);
  const hasUnread = activeList.some((n) => !n.read);

  return (
    <div className="space-y-5">
      <SecondaryBackBar
        title="Notifications"
        subtitle="Opt-in notification channels compliant with Android 17 Live Updates & consent rules."
        onBack={onBack}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleConsent}
              className="min-h-[40px] rounded-full border px-4 py-2 text-xs font-semibold shadow-xs transition-colors hover:bg-black/5 dark:hover:bg-white/10"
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
              disabled={!hasUnread}
              className="min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold text-white shadow-xs transition-opacity disabled:opacity-45"
              style={{ background: 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)' }}
            >
              Mark All Read
            </button>
            <button
              type="button"
              onClick={onClearAll}
              disabled={activeList.length === 0}
              className="min-h-[40px] rounded-full border px-4 py-2 text-xs font-semibold shadow-xs transition-opacity hover:bg-rose-50 disabled:opacity-45 dark:hover:bg-rose-500/15"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              Clear All
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(['All', 'System', 'Airdrop', 'Updates', 'Archived'] as const).map((tab) => {
          const label = tab === 'Archived' ? `Archived (${archivedList.length})` : tab;
          return (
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
              {label}
            </button>
          );
        })}
      </div>

      <p className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
        {cat === 'Archived'
          ? 'Geser kanan untuk hapus permanen · Geser kiri untuk pulihkan'
          : 'Geser ke kanan untuk hapus · Geser ke kiri untuk arsipkan'}
      </p>

      {filtered.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center border px-6 py-12 text-center shadow-xs"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
            borderColor: 'var(--md-sys-color-outline-variant)',
            borderRadius: '24px',
          }}
        >
          <BellOff className="h-9 w-9 text-[var(--md-sys-color-on-surface-variant)]" />
          <div className="font-display mt-3 text-sm font-bold">
            {cat === 'Archived' ? 'Belum ada notifikasi di arsip' : 'Tidak ada notifikasi aktif'}
          </div>
          <p className="mt-1 max-w-sm text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {cat === 'Archived'
              ? 'Notifikasi yang Anda geser ke kiri akan tersimpan rapi di sini.'
              : 'Pemberitahuan sistem dan info pembaruan APK real-time akan muncul di sini.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <SwipeableNotificationCard
              key={n.id}
              item={n}
              onRemove={() => onRemoveNotification(n.id)}
              onArchive={() => onArchiveNotification(n.id)}
              onOpenUpdater={n.actionTarget === 'about' ? onOpenUpdater : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const SwipeableNotificationCard: React.FC<{
  item: NotificationItem;
  onRemove: () => void;
  onArchive: () => void;
  onOpenUpdater?: () => void;
}> = ({ item, onRemove, onArchive, onOpenUpdater }) => {
  const [dragDir, setDragDir] = useState<'none' | 'left' | 'right'>('none');

  return (
    <div className="relative overflow-hidden rounded-[20px]">
      {/* Swipe Reveal Underlay */}
      <div
        className={`absolute inset-0 flex items-center justify-between px-5 text-xs font-bold transition-colors ${
          dragDir === 'right'
            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/25 dark:text-rose-200'
            : dragDir === 'left'
              ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]'
              : 'bg-[var(--md-sys-color-surface-container-low)] text-[var(--md-sys-color-on-surface-variant)]'
        }`}
      >
        <span className="flex items-center gap-1.5">
          <Trash2 className="h-4 w-4" />
          <span>Hapus</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span>{item.archived ? 'Pulihkan' : 'Arsipkan'}</span>
          {item.archived ? (
            <ArchiveRestore className="h-4 w-4" />
          ) : (
            <Archive className="h-4 w-4" />
          )}
        </span>
      </div>

      {/* Foreground Draggable Card */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -140, right: 140 }}
        dragElastic={0.22}
        dragSnapToOrigin
        onDrag={(_e, info) => {
          if (info.offset.x > 18) setDragDir('right');
          else if (info.offset.x < -18) setDragDir('left');
          else setDragDir('none');
        }}
        onDragEnd={(_e, info) => {
          setDragDir('none');
          if (info.offset.x > 85) {
            onRemove();
          } else if (info.offset.x < -85) {
            onArchive();
          }
        }}
        onClick={() => {
          if (onOpenUpdater) onOpenUpdater();
        }}
        className={`relative flex items-start gap-3.5 border p-4 shadow-xs transition-colors ${
          onOpenUpdater ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
        }`}
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor:
            !item.read && !item.archived
              ? 'color-mix(in srgb, var(--md-sys-color-primary) 45%, var(--md-sys-color-outline-variant))'
              : 'var(--md-sys-color-outline-variant)',
          borderRadius: '20px',
          touchAction: 'pan-y',
        }}
      >
        <div
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
          style={{
            backgroundColor: 'var(--md-sys-color-primary-container)',
            color: 'var(--md-sys-color-on-primary-container)',
          }}
        >
          {item.actionTarget === 'about' ? (
            <Download className="h-4 w-4" />
          ) : (
            <Bell className="h-4 w-4" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold">{item.title}</span>
            {!item.read && !item.archived && (
              <span
                className="h-2 w-2 rounded-full bg-[var(--md-sys-color-primary)]"
                aria-label="Unread"
              />
            )}
            <span aria-hidden="true">·</span>
            <span className="text-[var(--md-sys-color-on-surface-variant)]">{item.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
              {item.timestampLabel}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
            {item.message}
          </p>
        </div>

        {/* Accessible Quick Actions (Archive / Remove) */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onArchive();
            }}
            aria-label={item.archived ? 'Pulihkan notifikasi' : 'Arsipkan notifikasi'}
            title={item.archived ? 'Pulihkan' : 'Arsipkan'}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            {item.archived ? (
              <ArchiveRestore className="h-3.5 w-3.5" />
            ) : (
              <Archive className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            aria-label="Hapus notifikasi"
            title="Hapus"
            className="flex h-8 w-8 items-center justify-center rounded-full text-rose-500 transition-colors hover:bg-rose-50 dark:hover:bg-rose-500/15"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Rewards View (Gradient Hero Card + History List)                           */
/* -------------------------------------------------------------------------- */
export const RewardsView: React.FC<{
  rewards: RewardEvent[];
  taskXp: number;
  onBack?: () => void;
}> = ({ rewards, taskXp, onBack }) => {
  const totalXp = rewards.reduce((sum, r) => sum + r.xpDelta, 0) + taskXp;

  return (
    <div className="space-y-6">
      <SecondaryBackBar
        title="Rewards"
        subtitle="Local research XP ledger. Tracks checklist consistency with zero monetary promises."
        onBack={onBack}
      />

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
            <div className="flex min-w-0 items-center gap-3.5">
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
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{ev.title}</div>
                <div className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  {ev.source} · {ev.timestampLabel}
                </div>
              </div>
            </div>
            <div className="shrink-0 font-mono text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              +{ev.xpDelta} XP
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Profile View (Centered Avatar + Stats + Grouped List)                      */
/* -------------------------------------------------------------------------- */
export const ProfileView: React.FC<{
  trackedCount: number;
  completedTasks: number;
  projectCount: number;
  unreadNotifications?: number;
  onNavigate: (dest: NavDestination) => void;
  onReplayOnboarding: () => void;
  onBack?: () => void;
}> = ({
  trackedCount,
  completedTasks,
  projectCount,
  unreadNotifications = 0,
  onNavigate,
  onReplayOnboarding,
  onBack,
}) => {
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
      label: 'Rewards Ledger',
      subtitle: 'Local research XP & milestone history',
      icon: Gift,
      action: () => onNavigate('rewards'),
    },
    {
      label: 'Notifications',
      subtitle: 'Manage alert opt-in, archive & APK updates',
      badge: unreadNotifications > 0 ? `${unreadNotifications} new` : undefined,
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
      label: 'About & APK Updater',
      subtitle: `v${APP_VERSION} · Pembaruan aplikasi & info`,
      icon: Download,
      action: () => onNavigate('about'),
    },
  ];

  return (
    <div className="space-y-6">
      <SecondaryBackBar title="Profile" onBack={onBack} />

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
        <h2 className="font-display mt-3 text-xl font-bold">CHVerse Member</h2>
        <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
          @chverse_user · Walletless Researcher
        </p>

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

      <section
        className="divide-y overflow-hidden border shadow-xs"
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
/* Settings & Material You                                                    */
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
  notificationConsent: boolean;
  onToggleNotificationConsent: () => void;
  onBack?: () => void;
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
  notificationConsent,
  onToggleNotificationConsent,
  onBack,
}) => {
  return (
    <div className="space-y-6">
      <SecondaryBackBar
        title="Settings"
        subtitle="Material 3 Expressive dynamic theme engine (Android 17 API 37) and security preferences."
        onBack={onBack}
      />

      <section
        className="space-y-4 border p-5 shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '24px',
        }}
      >
        <div className="flex items-center justify-between">
          <div className="font-display flex items-center gap-2 text-base font-bold">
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

        <div
          className="border-t pt-4"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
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
              <div className="min-w-0">
                <h2 className="font-display text-sm font-bold">
                  Material You Dynamic Seed & Mascot Sync
                </h2>
                <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  Recomputes tonal roles, floating navbar, and mascot hood/trim colors in real time
                </p>
              </div>
            </div>
            <label className="flex shrink-0 items-center gap-2 text-xs font-semibold">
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
                className="min-h-[40px] rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition-colors"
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

      <section
        className="divide-y overflow-hidden border shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '24px',
        }}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <Smartphone className="h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
            <div>
              <div className="text-sm font-semibold">Android 17 Target Stack</div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                compileSdk 37 · targetSdk 37 · Material 3 1.5.0 Expressive · Predictive Back
              </div>
            </div>
          </div>
          <span className="shrink-0 font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
            API 37
          </span>
        </div>

        <div
          className="flex items-center justify-between gap-4 px-5 py-4"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="flex items-center gap-3">
            <Bell className="h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
            <div>
              <div className="text-sm font-semibold">Notifications Opt-In</div>
              <div className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                Real-time APK update & airdrop alerts
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleNotificationConsent}
            className="min-h-[38px] shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: notificationConsent
                ? 'var(--md-sys-color-primary-container)'
                : 'var(--md-sys-color-surface-container-low)',
              color: notificationConsent
                ? 'var(--md-sys-color-on-primary-container)'
                : 'var(--md-sys-color-on-surface-variant)',
            }}
          >
            {notificationConsent ? 'Opted In' : 'Paused'}
          </button>
        </div>

        <div
          className="flex items-center justify-between gap-4 px-5 py-4"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <div className="flex items-center gap-3">
            <Lock className="h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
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
            className="min-h-[38px] shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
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
            <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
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
            className="min-h-[38px] shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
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
/* Community & About CHVerse Views (With Built-In APK Updater Card)           */
/* -------------------------------------------------------------------------- */
export const CommunityView: React.FC<{
  onInspectUrl: (url: string, label: string) => void;
  onBack?: () => void;
}> = ({ onInspectUrl, onBack }) => (
  <div className="space-y-6">
    <SecondaryBackBar
      title="Community & Partnerships"
      subtitle="Official CHVerse channels protected by the External Link Phishing Guard."
      onBack={onBack}
    />

    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {OFFICIAL_COMMUNITY_LINKS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onInspectUrl(item.url, item.name)}
          className="flex flex-col justify-between border p-5 text-left shadow-xs transition-transform hover:-translate-y-0.5 active:scale-[0.99]"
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
      <p className="mt-1 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
        Partnership intake workflows require verification review before listing. No paid placements are
        presented as verified scores.
      </p>
    </section>
  </div>
);

function formatCheckedAt(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const AboutView: React.FC<{
  updateInfo: ReleaseUpdateInfo | null;
  isCheckingUpdate: boolean;
  onCheckUpdate: () => void;
  onInspectUrl: (url: string, label: string) => void;
  onBack?: () => void;
}> = ({ updateInfo, isCheckingUpdate, onCheckUpdate, onInspectUrl, onBack }) => {
  const effectiveVersion = updateInfo?.currentVersion ?? APP_VERSION;
  const latestVersion = updateInfo?.latestVersion ?? APP_VERSION;
  const updateAvailable = updateInfo?.updateAvailable ?? false;
  const checkedLabel = updateInfo ? formatCheckedAt(updateInfo.checkedAtIso) : 'Baru saja';
  const changelog =
    updateInfo && updateInfo.changelog.length > 0 ? updateInfo.changelog : DEFAULT_VERSION_CHANGELOG;
  const apkUrl = updateInfo?.apkDownloadUrl ?? null;

  return (
    <div className="space-y-6">
      <SecondaryBackBar title="About CHVerse Drops" onBack={onBack} />

      {/* Centered Brand Hero matching Screenshot 1 */}
      <section className="flex flex-col items-center py-2 text-center">
        <div
          className="flex h-21 w-21 items-center justify-center rounded-[22px] p-2.5 shadow-md"
          style={{ backgroundColor: '#160F80' }}
        >
          <img
            src="/chverse_launcher_master.png"
            alt="CHVerse Drops launcher"
            referrerPolicy="no-referrer"
            className="h-full w-full rounded-2xl object-cover"
          />
        </div>
        <h2 className="font-display mt-3.5 text-2xl font-bold tracking-tight">CHVerse Drops</h2>
        <p className="mt-1 text-sm font-semibold text-[var(--md-sys-color-primary)]">
          {APP_TAGLINE}
        </p>
        <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
          {APP_DESCRIPTION_SHORT}
        </p>
      </section>

      {/* 3-Row Identity Card (Versi / Aplikasi ID / Pemilik) */}
      <section
        className="divide-y overflow-hidden border shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '22px',
        }}
      >
        <div className="flex items-center justify-between px-5 py-3.5 text-sm">
          <span className="text-[var(--md-sys-color-on-surface-variant)]">Versi</span>
          <span className="font-mono font-semibold">{effectiveVersion}</span>
        </div>
        <div
          className="flex items-center justify-between px-5 py-3.5 text-sm"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <span className="text-[var(--md-sys-color-on-surface-variant)]">Aplikasi ID</span>
          <span className="font-mono font-semibold">{APP_PACKAGE_ID}</span>
        </div>
        <button
          type="button"
          onClick={() => onInspectUrl(APP_GITHUB_URL, `GitHub Repository (${APP_OWNER})`)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-sm transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
          style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
        >
          <span className="text-[var(--md-sys-color-on-surface-variant)]">Pemilik</span>
          <span className="flex items-center gap-1.5 font-semibold text-[var(--md-sys-color-primary)]">
            <span>{APP_OWNER}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </span>
        </button>
      </section>

      {/* APK Updater Card matching Screenshot 1 (NASHIRA reference) */}
      <section
        className="space-y-4 border p-5 shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '24px',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--md-sys-color-primary-container)',
                color: 'var(--md-sys-color-on-primary-container)',
              }}
            >
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold sm:text-base">
                Pembaruan Aplikasi (Update APK)
              </h3>
              <p className="mt-0.5 text-xs font-semibold">Versi terpasang: v{effectiveVersion}</p>
              <p className="mt-0.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                Terakhir dicek: {checkedLabel}
              </p>
            </div>
          </div>

          <span
            className="rounded-full px-3.5 py-1.5 text-[11px] font-semibold"
            style={{
              backgroundColor: updateAvailable
                ? 'rgba(16, 185, 129, 0.14)'
                : 'var(--md-sys-color-primary-container)',
              color: updateAvailable
                ? '#059669'
                : 'var(--md-sys-color-on-primary-container)',
            }}
          >
            {isCheckingUpdate
              ? 'Memeriksa...'
              : updateAvailable
                ? 'Update Tersedia'
                : 'Sudah Versi Terbaru'}
          </span>
        </div>

        {/* Inner Changelog Card */}
        <div
          className="space-y-2.5 rounded-[18px] border p-4"
          style={{
            backgroundColor: 'var(--md-sys-color-surface-container-low)',
            borderColor: 'var(--md-sys-color-outline-variant)',
          }}
        >
          <div className="text-xs font-bold text-[var(--md-sys-color-primary)]">
            Apa yang Baru (v{latestVersion})
          </div>
          <div className="space-y-2">
            {changelog.map((line, i) => (
              <div key={i} className="flex items-start gap-2 text-xs leading-relaxed">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]" />
                <span>{line}</span>
              </div>
            ))}
          </div>
          <div
            className="border-t pt-2.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)]"
            style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
          >
            {updateAvailable
              ? `Siap unduh CHVerse Drops v${latestVersion} (${updateInfo?.channel ?? 'Beta'}).`
              : `Terpasang CHVerse Drops v${effectiveVersion} · Kanal ${updateInfo?.channel ?? 'Beta'}.`}
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onCheckUpdate}
            disabled={isCheckingUpdate}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-xs font-bold shadow-xs transition-transform active:scale-[0.99] disabled:opacity-60"
            style={{
              backgroundColor: 'var(--md-sys-color-primary-container)',
              color: 'var(--md-sys-color-on-primary-container)',
            }}
          >
            {isCheckingUpdate ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>{isCheckingUpdate ? 'Memeriksa Pembaruan...' : 'Cek Pembaruan Sekarang'}</span>
          </button>

          {apkUrl && (
            <button
              type="button"
              onClick={() => onInspectUrl(apkUrl, `Download APK v${latestVersion}`)}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-xs font-bold text-white shadow-xs transition-transform active:scale-[0.99]"
              style={{ background: 'linear-gradient(90deg, #00B8D9 0%, #2563EB 100%)' }}
            >
              <Download className="h-4 w-4" />
              <span>Unduh Release APK (v{latestVersion})</span>
            </button>
          )}
        </div>
      </section>

      {/* Versioning Scheme Card */}
      <section
        className="border p-5 text-xs shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '22px',
        }}
      >
        <h3 className="font-display text-sm font-bold">Skema Rilis Versi CHVerse Drops</h3>
        <ul className="mt-2 space-y-1 text-[var(--md-sys-color-on-surface-variant)]">
          <li>1. Beta: 0.0.1-beta sampai 0.1.0-beta</li>
          <li>2. Alpha: 0.1.0-alpha sampai 1.0.0-alpha</li>
          <li>3. Release: 1.0.0 sampai seterusnya</li>
        </ul>
      </section>

      {/* 8 Agent Architecture Overview */}
      <section
        className="space-y-4 border p-6 text-sm leading-relaxed shadow-xs"
        style={{
          backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          borderRadius: '24px',
        }}
      >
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
};
