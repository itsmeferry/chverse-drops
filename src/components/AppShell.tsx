import React from 'react';
import {
  Award,
  Bell,
  Bot,
  CheckSquare,
  Compass,
  FileCode2,
  Home,
  Info,
  Layers,
  Palette,
  Settings,
  User,
  Users,
} from 'lucide-react';
import { CHVERSE_SEED_PRESETS, ThemeMode } from '../theme/materialYou';

export type NavDestination =
  | 'home'
  | 'explore'
  | 'chvai'
  | 'tasks'
  | 'tracker'
  | 'notifications'
  | 'rewards'
  | 'profile'
  | 'settings'
  | 'community'
  | 'about'
  | 'blueprint';

interface AppShellProps {
  activeDest: NavDestination;
  onNavigate: (dest: NavDestination) => void;
  demoMode: boolean;
  unreadNotifications: number;
  seedId: string;
  themeMode: ThemeMode;
  onCycleThemeMode: () => void;
  children: React.ReactNode;
}

const PRIMARY_TABS: Array<{ id: NavDestination; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'chvai', label: 'CHVAi', icon: Bot },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'tracker', label: 'Tracker', icon: Layers },
];

const SECONDARY_LINKS: Array<{
  id: NavDestination;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'rewards', label: 'Rewards', icon: Award },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'settings', label: 'Material You', icon: Settings },
  { id: 'blueprint', label: 'Android 17 Specs', icon: FileCode2 },
  { id: 'about', label: 'About CHVerse', icon: Info },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeDest,
  onNavigate,
  demoMode,
  unreadNotifications,
  seedId,
  themeMode,
  onCycleThemeMode,
  children,
}) => {
  const activeSeed = CHVERSE_SEED_PRESETS.find((s) => s.id === seedId) ?? CHVERSE_SEED_PRESETS[0];

  return (
    <div className="min-h-screen bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)]">
      {/* Desktop Top Bar — 3-Zone Contract */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--md-sys-color-surface-container-lowest) 88%, transparent)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display flex min-h-[40px] shrink-0 items-center gap-2.5 text-left text-lg font-bold tracking-tight whitespace-nowrap"
          >
            <img
              src={activeSeed.launcherImg || '/reference/preview/chverse_cyan_launcher.png'}
              alt="CHVerse Drops icon"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-xl object-cover"
            />
            <span>CHVerse Drops</span>
          </button>

          {/* Zone 2: Concise single-line desktop nav links */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
            {PRIMARY_TABS.map((tab) => {
              const isActive = activeDest === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onNavigate(tab.id)}
                  className={`min-h-[40px] whitespace-nowrap shrink-0 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[var(--md-sys-color-primary)] underline decoration-2 underline-offset-8'
                      : 'text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--md-sys-color-primary)',
                color: 'var(--md-sys-color-on-primary)',
              }}
            >
              <Palette className="h-3.5 w-3.5" />
              <span>Theme Studio</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Adaptive Shell: Navigation Rail / Drawer on Desktop + Fluid Canvas */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 pb-28 pt-5 sm:px-6 lg:grid-cols-12 lg:pb-12">
        {/* Desktop Navigation Sidebar (Material 3 Adaptive Rail/Drawer) */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-20 space-y-5">
            <div
              className="border p-3"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-card)',
              }}
            >
              <div className="px-3 pb-2 pt-1 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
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
                      onClick={() => onNavigate(tab.id)}
                      className="flex min-h-[44px] w-full items-center gap-3 px-3.5 py-2.5 text-left text-sm font-medium transition-colors"
                      style={{
                        borderRadius: 'var(--md-shape-pill)',
                        backgroundColor: isActive ? 'var(--md-sys-color-primary-container)' : 'transparent',
                        color: isActive
                          ? 'var(--md-sys-color-on-primary-container)'
                          : 'var(--md-sys-color-on-surface-variant)',
                      }}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div
                className="my-3 border-t"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              />

              <div className="px-3 pb-2 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
                Destinations & Specs
              </div>
              <div className="space-y-1">
                {SECONDARY_LINKS.map((link) => {
                  const Icon = link.icon;
                  const isActive = activeDest === link.id;
                  return (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => onNavigate(link.id)}
                      className="flex min-h-[42px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-sm font-medium transition-colors"
                      style={{
                        borderRadius: 'var(--md-shape-pill)',
                        backgroundColor: isActive ? 'var(--md-sys-color-secondary-container)' : 'transparent',
                        color: isActive
                          ? 'var(--md-sys-color-on-secondary-container)'
                          : 'var(--md-sys-color-on-surface-variant)',
                      }}
                    >
                      <span className="flex items-center gap-3 truncate">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{link.label}</span>
                      </span>
                      {link.id === 'notifications' && unreadNotifications > 0 && (
                        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--md-sys-color-primary)]">
                          {unreadNotifications}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Honest Mode & Engine Context Panel */}
            <div
              className="border p-4 text-xs"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-low)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-card)',
              }}
            >
              <div className="flex items-center justify-between gap-2 font-semibold">
                <span>Data Mode</span>
                <span className="font-mono text-[var(--md-sys-color-primary)]">
                  {demoMode ? 'DEMO' : 'OFFLINE'}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                {demoMode
                  ? 'Viewing isolated sample projects. No live wallet or seed keys required.'
                  : 'Demo data hidden. Waiting for live backend indexer connection.'}
              </p>
              <div className="mt-3 flex items-center justify-between border-t pt-2.5" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
                <span className="text-[var(--md-sys-color-on-surface-variant)]">Appearance</span>
                <button
                  type="button"
                  onClick={onCycleThemeMode}
                  className="font-semibold text-[var(--md-sys-color-primary)] hover:underline"
                >
                  {themeMode === 'system' ? 'System' : themeMode === 'dark' ? 'Dark' : 'Light'}
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Primary Viewport Canvas */}
        <main className="min-w-0 lg:col-span-9">
          {/* Mobile Quick Secondary Bar (Compact, under 15% cap combined with bottom nav) */}
          <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
            {SECONDARY_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = activeDest === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: isActive
                      ? 'var(--md-sys-color-primary-container)'
                      : 'var(--md-sys-color-surface-container-lowest)',
                    borderColor: 'var(--md-sys-color-outline-variant)',
                    color: isActive
                      ? 'var(--md-sys-color-on-primary-container)'
                      : 'var(--md-sys-color-on-surface-variant)',
                  }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </div>

          {children}
        </main>
      </div>

      {/* Mobile Floating Capsule Bottom Bar (<= 15% viewport height, 44px+ hit targets) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-md rounded-3xl bg-[#141C2B]/95 px-2 py-1.5 text-white shadow-xl backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-5 items-center">
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeDest === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 transition-colors"
                style={{
                  color: isActive ? '#38BDF8' : '#94A3B8',
                  backgroundColor: isActive ? 'rgba(56, 189, 248, 0.14)' : 'transparent',
                }}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px] font-medium tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
