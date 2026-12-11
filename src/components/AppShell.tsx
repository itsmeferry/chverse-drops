import React from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  CheckSquare,
  Compass,
  FileCode2,
  Home,
  Info,
  Palette,
  Search,
  Settings,
  User,
  Users,
} from 'lucide-react';
import { ThemeMode } from '../theme/materialYou';
import { DynamicMascot } from './DynamicMascot';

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

const PRIMARY_TABS: Array<{
  id: NavDestination;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'explore', label: 'Explore', icon: Search },
  { id: 'chvai', label: 'CHVAi', icon: BarChart3 },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'tracker', label: 'Tracker', icon: Activity },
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
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'blueprint', label: 'Android 17 Specs', icon: FileCode2 },
  { id: 'about', label: 'About CHVerse', icon: Info },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeDest,
  onNavigate,
  demoMode,
  unreadNotifications,
  themeMode,
  onCycleThemeMode,
  children,
}) => {
  return (
    <div
      className="min-h-screen text-[var(--md-sys-color-on-surface)]"
      style={{
        background:
          'linear-gradient(180deg, var(--md-sys-color-surface) 0%, var(--md-sys-color-surface-container-low) 100%)',
      }}
    >
      {/* Desktop Top Bar — 3-Zone Contract */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--md-sys-color-surface-container-lowest) 88%, transparent)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-2.5 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display flex min-h-[40px] shrink-0 items-center gap-2.5 text-left text-lg font-bold tracking-tight whitespace-nowrap"
          >
            <img
              src="/chverse_launcher_master.png"
              alt="CHVerse Drops icon"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-xl object-cover shadow-sm"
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
                  className={`min-h-[40px] whitespace-nowrap shrink-0 text-sm font-semibold transition-colors ${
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

          {/* Zone 3: Single Primary Action + Mobile quick icons */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              aria-label="Notifications"
              className="relative flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-black/5 dark:hover:bg-white/10 lg:hidden"
            >
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[var(--md-sys-color-primary)]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              aria-label="Open profile"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full lg:hidden"
            >
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full border p-0.5"
                style={{
                  backgroundColor: 'var(--md-sys-color-primary-container)',
                  borderColor: 'var(--md-sys-color-outline-variant)',
                }}
              >
                <DynamicMascot className="h-full w-full" alt="CHVerse mascot avatar" />
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="hidden min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition-transform active:scale-[0.98] lg:inline-flex"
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

      {/* Main Adaptive Shell: Desktop Navigation Rail + Responsive Canvas */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 pb-28 pt-5 sm:px-6 lg:grid-cols-12 lg:pb-12">
        {/* Desktop Navigation Sidebar (Material 3 Adaptive Rail/Drawer) */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-20 space-y-5">
            <div
              className="border p-3 shadow-sm"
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
                      className="flex min-h-[44px] w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-left text-sm font-medium transition-colors"
                      style={{
                        backgroundColor: isActive
                          ? 'var(--md-sys-color-primary-container)'
                          : 'transparent',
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
                      className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-full px-3.5 py-2 text-left text-sm font-medium transition-colors"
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

            {/* Data Mode & Quick Appearance Card */}
            <div
              className="border p-4 text-xs shadow-sm"
              style={{
                backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
                borderColor: 'var(--md-sys-color-outline-variant)',
                borderRadius: 'var(--md-shape-card)',
              }}
            >
              <div className="flex items-center justify-between gap-2 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Compass className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" />
                  <span>Data Mode</span>
                </span>
                <span className="font-mono text-[var(--md-sys-color-primary)]">
                  {demoMode ? 'DEMO' : 'OFFLINE'}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                {demoMode
                  ? 'Viewing clearly labeled sample records. Walletless browsing active.'
                  : 'Demo data hidden. Connect a live indexer to populate feeds.'}
              </p>
              <div
                className="mt-3 flex items-center justify-between border-t pt-2.5"
                style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}
              >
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
          {/* Compact Mobile Quick Destination Strip (accessible without breaking 15% sticky rule) */}
          <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
            {SECONDARY_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive = activeDest === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-xs transition-colors"
                  style={{
                    backgroundColor: isActive
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-surface-container-lowest)',
                    borderColor: isActive
                      ? 'var(--md-sys-color-primary)'
                      : 'var(--md-sys-color-outline-variant)',
                    color: isActive
                      ? 'var(--md-sys-color-on-primary)'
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

      {/* Exact Mockup-Matched Floating White Pill Bottom Navbar (Attachment 3: ...c5bec335.png) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-[390px] rounded-full border px-3 py-2 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.16)] backdrop-blur-xl lg:hidden"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--md-sys-color-surface-container-lowest) 94%, transparent)',
          borderColor: 'var(--md-sys-color-outline-variant)',
        }}
      >
        <div className="grid grid-cols-5 items-center justify-items-center gap-1">
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeDest === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                aria-label={tab.label}
                aria-current={isActive ? 'page' : undefined}
                title={tab.label}
                className="flex h-11 w-11 items-center justify-center rounded-full transition-all duration-200 active:scale-95"
                style={{
                  backgroundColor: isActive
                    ? 'color-mix(in srgb, var(--md-sys-color-primary) 13%, transparent)'
                    : 'transparent',
                  color: isActive
                    ? 'var(--md-sys-color-primary)'
                    : 'var(--md-sys-color-on-surface-variant)',
                }}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.4 : 1.85} />
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
