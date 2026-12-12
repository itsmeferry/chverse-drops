import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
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
  { id: 'notifications', label: 'Notifications', subtitle: 'CHV-Track & rilis OTA', icon: Bell },
  { id: 'community', label: 'Community', subtitle: 'Alpha feed, leaderboard & partners', icon: Users },
  { id: 'settings', label: 'Settings', subtitle: 'Material You, AMOLED & keamanan', icon: Settings },
  { id: 'about', label: 'About & OTA', subtitle: 'Versi, 8-Agent & APK updater', icon: Info },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeDest,
  onNavigate,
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

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSetDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, onSetDrawerOpen]);

  const handleNavClick = (dest: NavDestination) => {
    void triggerLightHaptic();
    onNavigate(dest);
    onSetDrawerOpen(false);
  };

  return (
    <div
      className="chverse-safe-x min-h-dvh text-[var(--md-sys-color-on-surface)] transition-colors duration-200"
      style={{
        background:
          'linear-gradient(180deg, var(--md-sys-color-surface) 0%, var(--md-sys-color-surface-container-low) 100%)',
      }}
    >
      {/* Android 17 Material You Top App Bar */}
      <header
        className="chverse-safe-top sticky top-0 z-30 border-b backdrop-blur-xl transition-colors duration-200"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--md-sys-color-surface-container-lowest) 92%, transparent)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6">
          {/* Left: Hamburger Drawer Toggle + Brand */}
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                void triggerLightHaptic();
                onSetDrawerOpen(true);
              }}
              aria-label="Buka menu navigasi"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="font-display flex min-h-[40px] min-w-0 items-center gap-2 text-left text-base font-bold tracking-tight whitespace-nowrap sm:text-lg"
            >
              <img
                src="/chverse_launcher_master.png"
                alt="CHVerse Drops"
                referrerPolicy="no-referrer"
                className="h-8 w-8 shrink-0 rounded-xl object-cover shadow-xs"
              />
              <span className="truncate">CHVerse Drops</span>
            </button>
          </div>

          {/* Desktop 4-Tab Nav Links */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
            {PRIMARY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeDest === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavClick(tab.id)}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-all"
                  style={{
                    backgroundColor: isActive
                      ? 'var(--md-sys-color-primary)'
                      : 'transparent',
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

          {/* Right: Notification Bell + Profile Avatar */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => handleNavClick('hub')}
              className="hidden min-h-[38px] items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-semibold transition-colors hover:bg-black/5 sm:inline-flex dark:hover:bg-white/10"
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
              onClick={() => handleNavClick('notifications')}
              aria-label="Notifications"
              className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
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
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-transform hover:scale-105 active:scale-95"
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
              transition={{ duration: 0.18 }}
              onClick={() => onSetDrawerOpen(false)}
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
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
                    className="h-8 w-8 rounded-xl object-cover"
                  />
                  <div>
                    <div className="font-display text-sm font-bold leading-tight">
                      CHVerse Drops
                    </div>
                    <div className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                      Material You Navigation
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSetDrawerOpen(false)}
                  aria-label="Tutup drawer"
                  className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Active Wallet Profile Card */}
              <button
                type="button"
                onClick={() => handleNavClick('profile')}
                className="flex w-full items-center gap-3 rounded-3xl border p-3.5 text-left transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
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
                        className="flex min-h-[44px] w-full items-center justify-between rounded-full px-3.5 text-sm font-semibold transition-colors"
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
                        className="flex min-h-[44px] w-full items-center justify-between rounded-2xl px-3.5 py-2 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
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
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase transition-colors"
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
                        className={`h-7 w-7 rounded-full border-2 transition-transform ${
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
                className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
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
                      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-full px-3.5 py-2 text-left text-sm font-semibold transition-colors"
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
                      className="flex min-h-[40px] w-full items-center justify-between gap-2 rounded-full px-3.5 py-1.5 text-left text-xs font-semibold transition-colors"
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
            </div>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="min-w-0 lg:col-span-9">{children}</main>
      </div>

      {/* Compact Dynamic Floating Bottom Navbar (Mobile & Tablet, auto-hidden on soft keyboard) */}
      {!device.isKeyboardOpen && (
        <div className="chverse-safe-bottom-nav pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3 sm:px-4 lg:hidden">
          <nav
            aria-label="Mobile dynamic navigation"
            className="pointer-events-auto inline-flex items-center gap-1 rounded-full border p-1.5 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.28)] backdrop-blur-xl"
            style={{
              backgroundColor:
                'color-mix(in srgb, var(--md-sys-color-surface-container-lowest) 94%, transparent)',
              borderColor: 'var(--md-sys-color-outline-variant)',
            }}
          >
            {PRIMARY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeDest === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  layout
                  type="button"
                  onClick={() => handleNavClick(tab.id)}
                  aria-label={tab.label}
                  aria-current={isActive ? 'page' : undefined}
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  className="relative flex min-h-[46px] items-center justify-center gap-2 rounded-full transition-colors active:scale-95"
                  style={{
                    paddingLeft: isActive ? (device.isCompact ? '13px' : '16px') : device.isCompact ? '11px' : '13px',
                    paddingRight: isActive ? (device.isCompact ? '13px' : '16px') : device.isCompact ? '11px' : '13px',
                    backgroundColor: isActive ? 'var(--md-sys-color-primary)' : 'transparent',
                    color: isActive
                      ? 'var(--md-sys-color-on-primary)'
                      : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  <Icon className="h-[19px] w-[19px] shrink-0" strokeWidth={isActive ? 2.4 : 1.9} />
                  {isActive && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="overflow-hidden whitespace-nowrap text-xs font-bold tracking-tight"
                    >
                      {tab.label}
                    </motion.span>
                  )}
                  {tab.id === 'work' && unreadReminders > 0 && !isActive && (
                    <span
                      className="absolute right-2.5 top-2 h-2 w-2 rounded-full"
                      style={{ backgroundColor: 'var(--md-sys-color-primary)' }}
                    />
                  )}
                </motion.button>
              );
            })}
          </nav>
        </div>
      )}
    </div>
  );
};
