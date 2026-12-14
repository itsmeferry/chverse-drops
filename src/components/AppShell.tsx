import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Award,
  Bell,
  Box,
  Compass,
  Info,
  LayoutGrid,
  Menu,
  Moon,
  Palette,
  Settings,
  ShieldCheck,
  Sun,
  Terminal,
  UserCircle2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { computeHunterTier, formatShortAddress, WalletType } from '../data/chverseData';
import { triggerLightHaptic } from '../lib/capacitorBridge';
import { useDeviceProfile } from '../lib/useDeviceProfile';
import { CHVERSE_SEED_PRESETS, ThemeMode } from '../theme/materialYou';
import { ProfileMascotAvatar } from './DynamicMascot';

export type NavDestination =
  | 'home'
  | 'chvai'
  | 'work'
  | 'hub'
  | 'profile'
  | 'rewards'
  | 'notifications'
  | 'community'
  | 'settings'
  | 'about';

interface AppShellProps {
  activeDest: NavDestination;
  onNavigate: (dest: NavDestination) => void;
  headerTitle?: string;
  onBackPress?: () => void;
  notifBarOpen?: boolean;
  onToggleNotifBar?: () => void;
  blockDrawerSwipe?: boolean;
  walletAddress: string;
  walletType: WalletType;
  totalXp: number;
  unreadNotifications: number;
  unreadReminders: number;
  themeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
  seedId: string;
  onSelectSeed: (id: string, hex: string) => void;
  drawerOpen: boolean;
  onSetDrawerOpen: (open: boolean) => void;
  onOpenDevConsole: () => void;
  children: React.ReactNode;
}

const PRIMARY_TABS: Array<{
  id: 'home' | 'chvai' | 'work' | 'hub';
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'home', label: 'Home', icon: Compass },
  { id: 'chvai', label: 'CHVAi', icon: Box },
  { id: 'work', label: 'My Work', icon: Wallet },
  { id: 'hub', label: 'Hub', icon: LayoutGrid },
];

const SECONDARY_LINKS: Array<{
  id: NavDestination;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'profile', label: 'Profile', subtitle: 'Identitas & social connect', icon: UserCircle2 },
  { id: 'rewards', label: 'Rewards', subtitle: 'Check-in harian & XP Tier', icon: Award },
  { id: 'notifications', label: 'Notifications', subtitle: 'CHV-Track & push real-time', icon: Bell },
  { id: 'community', label: 'Community', subtitle: 'Alpha feed, leaderboard & partners', icon: Users },
  { id: 'settings', label: 'Settings', subtitle: 'Appearance, App Updates & keamanan', icon: Settings },
  { id: 'about', label: 'About', subtitle: 'Versi, 8-Agent & ekosistem', icon: Info },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeDest,
  onNavigate,
  headerTitle,
  onBackPress,
  notifBarOpen = false,
  onToggleNotifBar,
  blockDrawerSwipe = false,
  walletAddress,
  walletType,
  totalXp,
  unreadNotifications,
  unreadReminders,
  themeMode,
  onChangeThemeMode,
  seedId,
  onSelectSeed,
  drawerOpen,
  onSetDrawerOpen,
  onOpenDevConsole,
  children,
}) => {
  const totalAlerts = unreadNotifications + unreadReminders;
  const { current: tier } = computeHunterTier(totalXp);
  const device = useDeviceProfile();
  const touchStartRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const drawerTouchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleNavClick = (dest: NavDestination) => {
    void triggerLightHaptic();
    onNavigate(dest);
    onSetDrawerOpen(false);
  };

  // Physical Keyboard & Desktop Windowing Shortcuts (Alt+1..4, Alt+S, Alt+M, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        onSetDrawerOpen(false);
        return;
      }
      if (!e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === '1') {
        e.preventDefault();
        handleNavClick('home');
      } else if (key === '2') {
        e.preventDefault();
        handleNavClick('chvai');
      } else if (key === '3') {
        e.preventDefault();
        handleNavClick('work');
      } else if (key === '4') {
        e.preventDefault();
        handleNavClick('hub');
      } else if (key === 's') {
        e.preventDefault();
        handleNavClick('settings');
      } else if (key === 'm') {
        e.preventDefault();
        onSetDrawerOpen(!drawerOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleShellTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (drawerOpen || notifBarOpen || blockDrawerSwipe || e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const targetEl = e.target as HTMLElement | null;
    if (targetEl) {
      if (
        targetEl.closest('[data-no-drawer-swipe="true"]') ||
        targetEl.closest('input, textarea, select')
      ) {
        touchStartRef.current = null;
        return;
      }
      // Do not hijack swipes inside genuinely horizontally scrollable pills/strips
      const horizContainer = targetEl.closest('.no-scrollbar') as HTMLElement | null;
      if (horizContainer && horizContainer.scrollWidth > horizContainer.clientWidth + 6) {
        touchStartRef.current = null;
        return;
      }
    }
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, t: Date.now() };
  };

  const handleShellTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || drawerOpen || notifBarOpen || blockDrawerSwipe || e.changedTouches.length !== 1) {
      return;
    }
    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const dt = Date.now() - start.t;
    if (dx > 66 && Math.abs(dx) > Math.abs(dy) * 1.35 && dt < 650) {
      void triggerLightHaptic();
      onSetDrawerOpen(true);
    }
  };

  const activePrimaryIndex = PRIMARY_TABS.findIndex((t) => t.id === activeDest);
  const showSubmenuHeader = Boolean(headerTitle && onBackPress);

  return (
    <div
      onTouchStart={handleShellTouchStart}
      onTouchEnd={handleShellTouchEnd}
      className="chverse-safe-x min-h-dvh text-[var(--md-sys-color-on-surface)] transition-colors duration-150"
      style={{
        background:
          'linear-gradient(180deg, var(--md-sys-color-surface) 0%, var(--md-sys-color-surface-container-low) 100%)',
      }}
    >
      {/* Android 17 Material You Top App Bar */}
      <header
        className="chverse-safe-top sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-150"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--md-sys-color-surface-container-lowest) 94%, transparent)',
          borderColor: 'var(--md-sys-color-outline-variant)',
          transform: 'translate3d(0, 0, 0)',
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6">
          {/* Left: Contextual Back + Submenu Title OR Drawer Menu + Brand */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-3">
            {showSubmenuHeader ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    void triggerLightHaptic();
                    onBackPress?.();
                  }}
                  aria-label="Kembali"
                  className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-black/5 active:scale-95 dark:hover:bg-white/10"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void triggerLightHaptic();
                    onSetDrawerOpen(true);
                  }}
                  aria-label="Buka menu navigasi"
                  className="hidden min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-black/5 sm:flex dark:hover:bg-white/10"
                >
                  <Menu className="h-4.5 w-4.5" />
                </button>

                <h1 className="font-display min-w-0 truncate text-base font-bold tracking-tight sm:text-lg">
                  {headerTitle}
                </h1>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    void triggerLightHaptic();
                    onSetDrawerOpen(true);
                  }}
                  aria-label="Buka menu navigasi"
                  className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Menu className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('home')}
                  className="font-display flex min-h-[40px] min-w-0 cursor-pointer items-center gap-2 text-left text-base font-bold tracking-tight whitespace-nowrap sm:text-lg"
                >
                  <img
                    src="/chverse_launcher_master.png"
                    alt="CHVerse Drops"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 shrink-0 rounded-xl object-cover shadow-xs"
                  />
                  <span className="truncate">CHVerse Drops</span>
                </button>
              </>
            )}
          </div>

          {/* Desktop 4-Tab Nav Links */}
          <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary navigation">
            {PRIMARY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeDest === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavClick(tab.id)}
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: isActive ? 'var(--md-sys-color-primary)' : 'transparent',
                    color: isActive
                      ? 'var(--md-sys-color-on-primary)'
                      : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.id === 'work' && unreadReminders > 0 && (
                    <span
                      className="rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums"
                      style={{
                        backgroundColor: isActive
                          ? 'rgba(255,255,255,0.22)'
                          : 'var(--md-sys-color-primary-container)',
                        color: isActive
                          ? 'var(--md-sys-color-on-primary)'
                          : 'var(--md-sys-color-on-primary-container)',
                      }}
                    >
                      {unreadReminders}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Wallet chip + Bell Notification Bar Trigger + Avatar */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => handleNavClick('hub')}
              className="hidden min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-semibold transition-colors hover:bg-black/5 sm:inline-flex dark:hover:bg-white/10"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>
                {walletType === 'developer' ? 'Dev Mode' : formatShortAddress(walletAddress)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                void triggerLightHaptic();
                if (onToggleNotifBar) {
                  onToggleNotifBar();
                } else {
                  handleNavClick('notifications');
                }
              }}
              aria-label="Notifications"
              aria-expanded={notifBarOpen}
              className="relative flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{
                backgroundColor: notifBarOpen
                  ? 'var(--md-sys-color-primary-container)'
                  : 'transparent',
                color: notifBarOpen
                  ? 'var(--md-sys-color-on-primary-container)'
                  : 'var(--md-sys-color-on-surface-variant)',
              }}
            >
              <Bell className="h-5 w-5" />
              {totalAlerts > 0 && (
                <span
                  className="absolute right-2 top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold tabular-nums shadow-xs"
                  style={{
                    backgroundColor: 'var(--md-sys-color-primary)',
                    color: 'var(--md-sys-color-on-primary)',
                  }}
                >
                  {totalAlerts > 9 ? '9+' : totalAlerts}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('profile')}
              aria-label="Buka Profile"
              className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95"
            >
              <ProfileMascotAvatar
                sizeClass="h-9 w-9"
                paddingClass="p-1"
                alt="Profile avatar"
              />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-Over Material 3 App Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              onClick={() => onSetDrawerOpen(false)}
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 460, damping: 38 }}
              onTouchStart={(e) => {
                if (e.touches.length === 1) {
                  drawerTouchStartRef.current = {
                    x: e.touches[0].clientX,
                    y: e.touches[0].clientY,
                  };
                }
              }}
              onTouchEnd={(e) => {
                const s = drawerTouchStartRef.current;
                drawerTouchStartRef.current = null;
                if (!s || e.changedTouches.length !== 1) return;
                const dx = e.changedTouches[0].clientX - s.x;
                const dy = e.changedTouches[0].clientY - s.y;
                if (dx < -54 && Math.abs(dx) > Math.abs(dy) * 1.25) {
                  void triggerLightHaptic();
                  onSetDrawerOpen(false);
                }
              }}
              aria-label="App navigation drawer"
              className="chverse-safe-top chverse-safe-bottom relative z-10 flex h-full w-[min(86vw,330px)] flex-col overflow-y-auto border-r p-4 shadow-2xl"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
              }}
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/chverse_launcher_master.png"
                    alt="CHVerse Drops"
                    decoding="async"
                    className="h-8 w-8 rounded-xl object-cover"
                  />
                  <div>
                    <div className="font-display text-sm font-bold leading-tight">
                      CHVerse Drops
                    </div>
                    <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                      Android 17 Material You
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSetDrawerOpen(false)}
                  aria-label="Tutup drawer"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Active Wallet Profile Card */}
              <button
                type="button"
                onClick={() => handleNavClick('profile')}
                className="flex w-full cursor-pointer items-center gap-3 rounded-3xl border p-3.5 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary-container)',
                  borderColor: 'color-mix(in srgb, var(--md-sys-color-primary) 22%, transparent)',
                  color: 'var(--md-sys-color-on-primary-container)',
                }}
              >
                <ProfileMascotAvatar sizeClass="h-12 w-12" paddingClass="p-1.5" animated />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display truncate text-xs font-bold">
                      {walletType === 'developer'
                        ? 'Developer Workspace'
                        : walletType === 'in_app'
                          ? 'In-App Vault'
                          : 'External SIWE'}
                    </span>
                    <span className="font-mono text-[10px] font-bold tabular-nums">
                      {totalXp} XP
                    </span>
                  </div>
                  <div className="mt-0.5 truncate font-mono text-xs font-semibold">
                    {formatShortAddress(walletAddress)}
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-80">
                    Tier: {tier.name}
                  </div>
                </div>
              </button>

              {/* Primary 4 Destinations */}
              <div className="mt-4">
                <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                  Main Modules
                </div>
                <div className="space-y-1">
                  {PRIMARY_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeDest === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => handleNavClick(tab.id)}
                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-full px-3.5 text-sm font-semibold transition-colors"
                        style={{
                          backgroundColor: active
                            ? 'var(--md-sys-color-primary)'
                            : 'transparent',
                          color: active
                            ? 'var(--md-sys-color-on-primary)'
                            : 'var(--md-sys-color-on-surface)',
                        }}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="h-4 w-4" />
                          <span>{tab.label}</span>
                        </span>
                        {tab.id === 'work' && unreadReminders > 0 && (
                          <span className="font-mono text-xs font-bold tabular-nums">
                            {unreadReminders}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* All 6 Secondary Views */}
              <div
                className="mt-4 border-t pt-3"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
                <div className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                  Modules &amp; Preferences
                </div>
                <div className="space-y-1">
                  {SECONDARY_LINKS.map((item) => {
                    const Icon = item.icon;
                    const active = activeDest === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-2xl px-3.5 py-2 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                        style={{
                          backgroundColor: active
                            ? 'var(--md-sys-color-primary-container)'
                            : 'transparent',
                          color: active
                            ? 'var(--md-sys-color-on-primary-container)'
                            : 'var(--md-sys-color-on-surface)',
                        }}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-semibold">
                              {item.label}
                            </span>
                            <span className="block truncate text-[10px] text-[var(--md-sys-color-on-surface-variant)]">
                              {item.subtitle}
                            </span>
                          </span>
                        </span>
                        {item.id === 'notifications' && totalAlerts > 0 && (
                          <span className="font-mono text-xs font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                            {totalAlerts}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Material You Palette + Mode Switcher */}
              <div
                className="mt-4 rounded-3xl border p-3.5"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5">
                    <Palette className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
                    <span>Material You</span>
                  </span>
                  <div className="flex items-center gap-1">
                    {(['light', 'dark', 'amoled'] as ThemeMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onChangeThemeMode(m)}
                        className="cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-bold uppercase transition-colors"
                        style={{
                          backgroundColor:
                            themeMode === m ? 'var(--md-sys-color-primary)' : 'transparent',
                          color:
                            themeMode === m
                              ? 'var(--md-sys-color-on-primary)'
                              : 'var(--md-sys-color-on-surface-variant)',
                        }}
                      >
                        {m === 'light' ? (
                          <Sun className="inline h-3 w-3" />
                        ) : m === 'dark' ? (
                          <Moon className="inline h-3 w-3" />
                        ) : (
                          'OLED'
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {CHVERSE_SEED_PRESETS.map((preset) => {
                    const active = seedId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSelectSeed(preset.id, preset.hex)}
                        title={preset.name}
                        aria-label={`Pilih tema ${preset.name}`}
                        className={`h-6 w-6 cursor-pointer rounded-lg border-2 transition-transform ${
                          active ? 'scale-110 ring-2 ring-[var(--md-sys-color-primary)] ring-offset-1' : ''
                        }`}
                        style={{
                          backgroundColor: preset.hex,
                          borderColor: '#ffffff',
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Dev Console CTA (PIN-gated / Unlocked in Dev Mode) */}
              <button
                type="button"
                onClick={() => {
                  onSetDrawerOpen(false);
                  onOpenDevConsole();
                }}
                className="mt-4 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                style={{
                  backgroundColor: 'var(--md-sys-color-surface-container-low)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              >
                <Terminal className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
                <span>Dev Console (PIN-Gated)</span>
              </button>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Responsive Workspace Shell */}
      <div className="chverse-safe-main-pb mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 pt-5 sm:px-6 lg:grid-cols-12">
        {/* Desktop Persistent Navigation Rail */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-20 space-y-4">
            <div
              className="border p-3 shadow-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-card)',
              }}
            >
              <div className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                Core Workspace
              </div>
              <div className="space-y-1">
                {PRIMARY_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeDest === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleNavClick(tab.id)}
                      className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-full px-3.5 py-2 text-left text-sm font-semibold transition-colors"
                      style={{
                        backgroundColor: isActive
                          ? 'var(--md-sys-color-primary-container)'
                          : 'transparent',
                        color: isActive
                          ? 'var(--md-sys-color-on-primary-container)'
                          : 'var(--md-sys-color-on-surface-variant)',
                      }}
                    >
                      <span className="flex items-center gap-3 truncate">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{tab.label}</span>
                      </span>
                      {tab.id === 'work' && unreadReminders > 0 && (
                        <span className="font-mono text-xs font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                          {unreadReminders}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div
                className="my-3 border-t"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              />

              <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                Hub Modules
              </div>
              <div className="space-y-1">
                {SECONDARY_LINKS.map((link) => {
                  const Icon = link.icon;
                  const isActive = activeDest === link.id;
                  return (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => handleNavClick(link.id)}
                      className="flex min-h-[40px] w-full cursor-pointer items-center justify-between gap-2 rounded-full px-3.5 py-1.5 text-left text-xs font-semibold transition-colors"
                      style={{
                        backgroundColor: isActive
                          ? 'var(--md-sys-color-primary-container)'
                          : 'transparent',
                        color: isActive
                          ? 'var(--md-sys-color-on-primary-container)'
                          : 'var(--md-sys-color-on-surface-variant)',
                      }}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{link.label}</span>
                      </span>
                      {link.id === 'notifications' && totalAlerts > 0 && (
                        <span className="font-mono text-[11px] font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                          {totalAlerts}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div
                className="mt-3 border-t px-3 pt-2.5 text-[10px] text-[var(--md-sys-color-on-surface-variant)]"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
                Shortcuts: Alt+1..4 tabs · Alt+S settings
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="min-w-0 lg:col-span-9">{children}</main>
      </div>

      {/* Zero-Lag 60/120Hz GPU-Composited Bottom Floating Capsule Bar (Mobile & Tablet) */}
      {!device.isKeyboardOpen && (
        <div
          className="chverse-safe-bottom-nav pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3 sm:px-4 lg:hidden"
          style={{
            transform: 'translate3d(0, 0, 0)',
            contain: 'layout style',
          }}
        >
          <nav
            aria-label="Mobile navigation"
            className="pointer-events-auto relative grid w-full max-w-[360px] grid-cols-4 items-center rounded-full border p-1.5 shadow-[0_12px_28px_-8px_rgba(15,23,42,0.28)] backdrop-blur-md"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--md-sys-color-surface-container-lowest) 96%, transparent)',
              borderColor: 'var(--md-sys-color-outline-variant)',
              willChange: 'transform',
            }}
          >
            {/* Pure GPU-Composited Sliding Indicator Pill (zero width/padding reflow) */}
            {activePrimaryIndex >= 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/4)] rounded-full transition-transform duration-200 ease-out"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary)',
                  transform: `translate3d(${activePrimaryIndex * 100}%, 0, 0)`,
                  willChange: 'transform',
                }}
              />
            )}

            {PRIMARY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeDest === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavClick(tab.id)}
                  aria-label={tab.label}
                  aria-current={isActive ? 'page' : undefined}
                  className="relative z-10 flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full px-1 transition-colors duration-150 active:scale-[0.96]"
                  style={{
                    color: isActive
                      ? 'var(--md-sys-color-on-primary)'
                      : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  <Icon
                    className="h-[19px] w-[19px] shrink-0"
                    strokeWidth={isActive ? 2.3 : 1.85}
                  />
                  <span
                    className={`truncate text-[10px] leading-none tracking-tight ${
                      isActive ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {tab.label}
                  </span>

                  {tab.id === 'work' && unreadReminders > 0 && !isActive && (
                    <span
                      className="absolute right-3.5 top-2 h-2 w-2 rounded-full"
                      style={{ backgroundColor: 'var(--md-sys-color-primary)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </div>
  );
};
