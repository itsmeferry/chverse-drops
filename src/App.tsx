import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppShell, NavDestination } from './components/AppShell';
import { ChvAiView } from './components/ChvAiView';
import { DevConsoleModal } from './components/DevConsoleModal';
import { HomeView } from './components/HomeView';
import { HubView } from './components/HubView';
import { MyWorkView } from './components/MyWorkView';
import { OnboardingFlow } from './components/OnboardingFlow';
import { PhishingGuardModal } from './components/PhishingGuardModal';
import {
  AboutView,
  CommunityView,
  NotificationsView,
  ProfileView,
  RewardsState,
  RewardsView,
  SettingsView,
} from './components/SecondaryViews';
import { WalletAuthGate } from './components/WalletAuthGate';
import {
  AirdropDrop,
  APP_VERSION,
  CommunityDiscussionPost,
  compareChverseVersions,
  ConnectedSocialHandles,
  DEFAULT_COMMUNITY_DISCUSSIONS,
  DEFAULT_CONNECTED_SOCIALS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_VERSION_CHANGELOG,
  formatShortAddress,
  ManualAuditResult,
  NotificationItem,
  parseChverseVersion,
  ProactiveReminder,
  ReleaseUpdateInfo,
  SocialConnectPlatformId,
  validateExternalUrl,
  WalletSession,
  WorkerRunState,
  WorkEntry,
  WorkStatus,
} from './data/chverseData';
import {
  GITHUB_RELEASES_LATEST_API,
  GITHUB_RELEASES_LIST_API,
  resolveApiUrl,
} from './lib/apiConfig';
import {
  openExternalUrl,
  registerNativeBackButton,
  syncNativeStatusBar,
} from './lib/capacitorBridge';
import { loadSavedKeystore } from './lib/walletCrypto';
import {
  applyMaterialYouTheme,
  CHVERSE_SEED_PRESETS,
  ShapeDensity,
  ThemeMode,
} from './theme/materialYou';

const PREFS_STORAGE_KEYS = {
  onboardingSeen: 'chverse_onboarding_seen_v3',
  notifications: 'chverse_notifications_v4',
  notificationConsent: 'chverse_notification_consent_v3',
  themeMode: 'chverse_theme_mode_v2',
  seedId: 'chverse_seed_id_v2',
  seedHex: 'chverse_seed_hex_v2',
  shapeDensity: 'chverse_shape_density_v2',
  phishingGuardEnabled: 'chverse_phishing_guard_v1',
  autoCheckUpdatesEnabled: 'chverse_auto_check_updates_v1',
  hapticsEnabled: 'chverse_haptics_enabled_v1',
  biometricLockEnabled: 'chverse_biometric_lock_v1',
  connectedSocials: 'chverse_connected_socials_v1',
  profileIdentity: 'chverse_profile_identity_v1',
  rewardsStatePrefix: 'chverse_rewards_v1_',
  discussions: 'chverse_community_discussions_v1',
};

const PRIMARY_TABS: NavDestination[] = ['home', 'chvai', 'work', 'hub'];

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface GitHubReleaseAssetPayload {
  name?: string;
  browser_download_url?: string;
  size?: number;
}

interface GitHubReleasePayload {
  tag_name?: string;
  html_url?: string;
  published_at?: string;
  body?: string;
  assets?: GitHubReleaseAssetPayload[];
}

function extractReleaseChangelogBullets(markdownBody: string): string[] {
  const ignoredPrefixes = [
    'signed release apk',
    'debug apk',
    'commit:',
    'changelog:',
    'sha-256',
    'package id',
    'build:',
  ];
  const bullets = markdownBody
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('- ') || line.startsWith('* ') || line.startsWith('• '))
    .map((line) => line.replace(/^[-*•]\s+/, '').replace(/`/g, '').trim())
    .filter((line) => {
      if (!line) return false;
      const lower = line.toLowerCase();
      return !ignoredPrefixes.some((prefix) => lower.startsWith(prefix));
    })
    .slice(0, 4);

  return bullets.length > 0 ? bullets : DEFAULT_VERSION_CHANGELOG;
}

async function fetchGithubReleasesFallback(currentVersion: string): Promise<ReleaseUpdateInfo | null> {
  const candidates: GitHubReleasePayload[] = [];
  const headers = { Accept: 'application/vnd.github+json' };

  const latestRes = await fetch(GITHUB_RELEASES_LATEST_API, { headers }).catch(() => null);
  if (latestRes?.ok) {
    const item = (await latestRes.json()) as GitHubReleasePayload;
    if (item?.tag_name) candidates.push(item);
  }

  const listRes = await fetch(GITHUB_RELEASES_LIST_API, { headers }).catch(() => null);
  if (listRes?.ok) {
    const items = (await listRes.json()) as GitHubReleasePayload[];
    if (Array.isArray(items)) candidates.push(...items);
  }

  if (candidates.length === 0) return null;

  let best: {
    release: GitHubReleasePayload;
    version: string;
    channel: 'Alpha' | 'Beta' | 'RC' | 'Release';
  } | null = null;

  for (const rel of candidates) {
    const rawTag = (rel.tag_name ?? '').trim();
    const parsed = parseChverseVersion(rawTag);
    if (!parsed) continue;
    const normalized = rawTag.replace(/^v/i, '');
    if (!best || compareChverseVersions(normalized, best.version) > 0) {
      best = { release: rel, version: normalized, channel: parsed.channel };
    }
  }

  if (!best) return null;

  const assets = best.release.assets ?? [];
  const preferredAsset =
    assets.find(
      (a) =>
        typeof a.browser_download_url === 'string' &&
        a.browser_download_url.startsWith('https://') &&
        ((a.name ?? '').endsWith('-release.apk') || (a.name ?? '').endsWith('release.apk')),
    ) ??
    assets.find(
      (a) =>
        typeof a.browser_download_url === 'string' &&
        a.browser_download_url.startsWith('https://') &&
        (a.name ?? '').endsWith('.apk'),
    );

  const parsedCurrent = parseChverseVersion(currentVersion);
  return {
    currentVersion,
    latestVersion: best.version,
    channel: best.channel ?? parsedCurrent?.channel ?? 'Beta',
    updateAvailable: compareChverseVersions(best.version, currentVersion) > 0,
    checkedAtIso: new Date().toISOString(),
    publishedAtIso: best.release.published_at ?? null,
    releaseUrl: best.release.html_url ?? 'https://github.com/itsmeferry/chverse-drops/releases',
    apkDownloadUrl: preferredAsset?.browser_download_url ?? null,
    apkFileName: preferredAsset?.name ?? null,
    apkSizeBytes: typeof preferredAsset?.size === 'number' ? preferredAsset.size : null,
    changelog: extractReleaseChangelogBullets(best.release.body ?? ''),
    source: 'github-releases',
  };
}

export default function App() {
  // Wallet & admin session kept strictly in JS memory (never written to localStorage/sessionStorage)
  const [walletSession, setWalletSession] = useState<WalletSession | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() => {
    const seen = readJsonStorage<boolean>(PREFS_STORAGE_KEYS.onboardingSeen, false);
    const hasKeystore = Boolean(loadSavedKeystore());
    return seen || hasKeystore;
  });

  const [activeDest, setActiveDest] = useState<NavDestination>('home');
  const [backOrigin, setBackOrigin] = useState<NavDestination>('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [phishingUrl, setPhishingUrl] = useState<{ url: string; label: string } | null>(null);
  const [devConsoleOpen, setDevConsoleOpen] = useState(false);

  // Server-backed intelligence & My Work state
  const [drops, setDrops] = useState<AirdropDrop[]>([]);
  const [workerState, setWorkerState] = useState<WorkerRunState | null>(null);
  const [activeSourcesCount, setActiveSourcesCount] = useState<number>(3);
  const [isRefreshingWorker, setIsRefreshingWorker] = useState(false);
  const [works, setWorks] = useState<WorkEntry[]>([]);
  const [reminders, setReminders] = useState<ProactiveReminder[]>([]);

  // Local Material You & UX preferences
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    readJsonStorage<ThemeMode>(PREFS_STORAGE_KEYS.themeMode, 'system'),
  );
  const [seedId, setSeedId] = useState<string>(() =>
    readJsonStorage<string>(PREFS_STORAGE_KEYS.seedId, 'cyan'),
  );
  const [seedHex, setSeedHex] = useState<string>(() => {
    const stored = readJsonStorage<string>(PREFS_STORAGE_KEYS.seedHex, '#0284C7');
    return stored || CHVERSE_SEED_PRESETS[4].hex;
  });
  const [shapeDensity, setShapeDensity] = useState<ShapeDensity>(() =>
    readJsonStorage<ShapeDensity>(PREFS_STORAGE_KEYS.shapeDensity, 'expressive'),
  );
  const [phishingGuardEnabled, setPhishingGuardEnabled] = useState<boolean>(() =>
    readJsonStorage<boolean>(PREFS_STORAGE_KEYS.phishingGuardEnabled, true),
  );
  const [autoCheckUpdatesEnabled, setAutoCheckUpdatesEnabled] = useState<boolean>(() =>
    readJsonStorage<boolean>(PREFS_STORAGE_KEYS.autoCheckUpdatesEnabled, true),
  );
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(() =>
    readJsonStorage<boolean>(PREFS_STORAGE_KEYS.hapticsEnabled, true),
  );
  const [biometricLockEnabled, setBiometricLockEnabled] = useState<boolean>(() =>
    readJsonStorage<boolean>(PREFS_STORAGE_KEYS.biometricLockEnabled, true),
  );
  const [notificationConsent, setNotificationConsent] = useState<boolean>(() =>
    readJsonStorage<boolean>(PREFS_STORAGE_KEYS.notificationConsent, true),
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readJsonStorage<NotificationItem[]>(PREFS_STORAGE_KEYS.notifications, DEFAULT_NOTIFICATIONS),
  );
  const [connectedSocials, setConnectedSocials] = useState<ConnectedSocialHandles>(() => ({
    ...DEFAULT_CONNECTED_SOCIALS,
    ...readJsonStorage<Partial<ConnectedSocialHandles>>(PREFS_STORAGE_KEYS.connectedSocials, {}),
  }));
  const [profileIdentity, setProfileIdentity] = useState<{ alias: string; bio: string }>(() =>
    readJsonStorage<{ alias: string; bio: string }>(PREFS_STORAGE_KEYS.profileIdentity, {
      alias: 'CHVerse Hunter',
      bio: 'Fokus riset L1 Testnet, DeFi, & 8-Agent verified drops.',
    }),
  );
  const [discussions, setDiscussions] = useState<CommunityDiscussionPost[]>(() =>
    readJsonStorage<CommunityDiscussionPost[]>(
      PREFS_STORAGE_KEYS.discussions,
      DEFAULT_COMMUNITY_DISCUSSIONS,
    ),
  );
  const [rewardsState, setRewardsState] = useState<RewardsState>({
    streakDays: 0,
    lastCheckInDate: null,
    checkInBonusXp: 0,
    claimedMilestoneIds: [],
  });

  const [updateInfo, setUpdateInfo] = useState<ReleaseUpdateInfo | null>(null);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);

  // Sync Material You theme tokens
  useEffect(() => {
    const isDark = applyMaterialYouTheme(seedHex, themeMode, shapeDensity);
    void syncNativeStatusBar(isDark);
    localStorage.setItem(PREFS_STORAGE_KEYS.themeMode, JSON.stringify(themeMode));
    localStorage.setItem(PREFS_STORAGE_KEYS.seedId, JSON.stringify(seedId));
    localStorage.setItem(PREFS_STORAGE_KEYS.seedHex, JSON.stringify(seedHex));
    localStorage.setItem(PREFS_STORAGE_KEYS.shapeDensity, JSON.stringify(shapeDensity));
  }, [seedHex, seedId, shapeDensity, themeMode]);

  useEffect(() => {
    if (themeMode !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      const isDark = applyMaterialYouTheme(seedHex, 'system', shapeDensity);
      void syncNativeStatusBar(isDark);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [seedHex, shapeDensity, themeMode]);

  useEffect(() => {
    localStorage.setItem(PREFS_STORAGE_KEYS.notifications, JSON.stringify(notifications));
  }, [notifications]);
  useEffect(() => {
    localStorage.setItem(PREFS_STORAGE_KEYS.notificationConsent, JSON.stringify(notificationConsent));
  }, [notificationConsent]);
  useEffect(() => {
    localStorage.setItem(PREFS_STORAGE_KEYS.phishingGuardEnabled, JSON.stringify(phishingGuardEnabled));
  }, [phishingGuardEnabled]);
  useEffect(() => {
    localStorage.setItem(
      PREFS_STORAGE_KEYS.autoCheckUpdatesEnabled,
      JSON.stringify(autoCheckUpdatesEnabled),
    );
  }, [autoCheckUpdatesEnabled]);
  useEffect(() => {
    localStorage.setItem(PREFS_STORAGE_KEYS.hapticsEnabled, JSON.stringify(hapticsEnabled));
  }, [hapticsEnabled]);
  useEffect(() => {
    localStorage.setItem(PREFS_STORAGE_KEYS.biometricLockEnabled, JSON.stringify(biometricLockEnabled));
  }, [biometricLockEnabled]);
  useEffect(() => {
    localStorage.setItem(PREFS_STORAGE_KEYS.connectedSocials, JSON.stringify(connectedSocials));
  }, [connectedSocials]);
  useEffect(() => {
    localStorage.setItem(PREFS_STORAGE_KEYS.profileIdentity, JSON.stringify(profileIdentity));
  }, [profileIdentity]);
  useEffect(() => {
    localStorage.setItem(PREFS_STORAGE_KEYS.discussions, JSON.stringify(discussions));
  }, [discussions]);

  // Load/save rewards streak per authenticated wallet
  useEffect(() => {
    if (!walletSession) return;
    const key = `${PREFS_STORAGE_KEYS.rewardsStatePrefix}${walletSession.walletAddress.toLowerCase()}`;
    const stored = readJsonStorage<RewardsState>(key, {
      streakDays: 0,
      lastCheckInDate: null,
      checkInBonusXp: 0,
      claimedMilestoneIds: [],
    });
    setRewardsState(stored);
  }, [walletSession]);

  const persistRewardsState = useCallback(
    (next: RewardsState) => {
      setRewardsState(next);
      if (walletSession) {
        const key = `${PREFS_STORAGE_KEYS.rewardsStatePrefix}${walletSession.walletAddress.toLowerCase()}`;
        localStorage.setItem(key, JSON.stringify(next));
      }
    },
    [walletSession],
  );

  const fetchDropsFeed = useCallback(async () => {
    try {
      const [dropsRes, statusRes] = await Promise.all([
        fetch(resolveApiUrl('/api/drops')),
        fetch(resolveApiUrl('/api/chvai/worker/status')),
      ]);
      if (dropsRes.ok) {
        const data = (await dropsRes.json()) as {
          drops: AirdropDrop[];
          workerState: WorkerRunState;
        };
        setDrops(data.drops ?? []);
        setWorkerState(data.workerState ?? null);
      }
      if (statusRes.ok) {
        const st = (await statusRes.json()) as { activeSourcesCount?: number };
        if (typeof st.activeSourcesCount === 'number') {
          setActiveSourcesCount(st.activeSourcesCount);
        }
      }
    } catch {
      // Offline resilient
    }
  }, []);

  const fetchWorkAndReminders = useCallback(async () => {
    if (!walletSession) return;
    try {
      const res = await fetch(resolveApiUrl('/api/work'), {
        headers: { Authorization: `Bearer ${walletSession.sessionToken}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        works: WorkEntry[];
        reminders: ProactiveReminder[];
      };
      setWorks(data.works ?? []);
      setReminders(data.reminders ?? []);

      if (notificationConsent && Array.isArray(data.reminders)) {
        const unread = data.reminders.filter((r) => !r.isRead);
        if (unread.length > 0) {
          setNotifications((prev) => {
            const added: NotificationItem[] = [];
            for (const rem of unread) {
              const nid = `rem-${rem.id}`;
              if (!prev.some((n) => n.id === nid)) {
                added.push({
                  id: nid,
                  category: 'Airdrop',
                  title: `${rem.airdropName} · Reminder (${rem.reminderType})`,
                  message: rem.message,
                  timestampLabel: 'CHV-Track',
                  read: false,
                  actionTarget: 'work',
                });
              }
            }
            return added.length > 0 ? [...added, ...prev] : prev;
          });
        }
      }
    } catch {
      // Offline resilient
    }
  }, [notificationConsent, walletSession]);

  useEffect(() => {
    if (!walletSession) return;
    void fetchDropsFeed();
    void fetchWorkAndReminders();
  }, [fetchDropsFeed, fetchWorkAndReminders, walletSession]);

  const handleTriggerWorker = async () => {
    setIsRefreshingWorker(true);
    try {
      await fetch(resolveApiUrl('/api/chvai/worker/run'), { method: 'POST' });
      await fetchDropsFeed();
      await fetchWorkAndReminders();
    } finally {
      setIsRefreshingWorker(false);
    }
  };

  const handleInspectUrl = useCallback(
    (url: string, label: string) => {
      const check = validateExternalUrl(url);
      if (!check.valid || phishingGuardEnabled) {
        setPhishingUrl({ url, label });
        return;
      }
      void openExternalUrl(url);
    },
    [phishingGuardEnabled],
  );

  const handleStartDropTasks = async (drop: AirdropDrop) => {
    if (!walletSession) return;
    const res = await fetch(resolveApiUrl('/api/work/add'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${walletSession.sessionToken}`,
      },
      body: JSON.stringify({ airdropId: drop.id }),
    });
    if (res.ok) {
      await fetchWorkAndReminders();
    }
    setActiveDest('work');
    handleInspectUrl(
      drop.effectiveActionUrl,
      `${drop.name}${drop.hasDevReferral ? ' (Verified Referral)' : ''}`,
    );
  };

  const handleAddAuditDropToWork = async (audit: ManualAuditResult) => {
    if (!walletSession) return;
    await fetch(resolveApiUrl('/api/work/add'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${walletSession.sessionToken}`,
      },
      body: JSON.stringify(
        audit.matchedAirdropId
          ? { airdropId: audit.matchedAirdropId }
          : {
              customDrop: {
                name: audit.primaryData.name,
                chain: audit.primaryData.chain,
                category: audit.primaryData.category,
                websiteUrl: audit.primaryData.websiteUrl,
                snapshotWindow: audit.primaryData.snapshotWindow,
                tasksTemplate: audit.suggestedTasks,
              },
            },
      ),
    });
    await fetchWorkAndReminders();
  };

  const handleToggleTask = async (workId: string, taskId: string) => {
    if (!walletSession) return;
    const res = await fetch(resolveApiUrl('/api/work/toggle-task'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${walletSession.sessionToken}`,
      },
      body: JSON.stringify({ workId, taskId }),
    });
    if (res.ok) {
      await fetchWorkAndReminders();
    }
  };

  const handleUpdateWork = async (
    workId: string,
    patch: { status?: WorkStatus; notes?: string; txHash?: string; newTaskTitle?: string },
  ) => {
    if (!walletSession) return;
    const res = await fetch(resolveApiUrl(`/api/work/${workId}`), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${walletSession.sessionToken}`,
      },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await fetchWorkAndReminders();
    }
  };

  const handleDeleteWork = async (workId: string) => {
    if (!walletSession) return;
    await fetch(resolveApiUrl(`/api/work/${workId}`), {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${walletSession.sessionToken}` },
    });
    await fetchWorkAndReminders();
  };

  const handleMarkReminderRead = async (reminderId: string) => {
    if (!walletSession) return;
    await fetch(resolveApiUrl(`/api/reminders/${reminderId}/read`), {
      method: 'POST',
      headers: { Authorization: `Bearer ${walletSession.sessionToken}` },
    });
    await fetchWorkAndReminders();
  };

  const handleCheckUpdates = useCallback(async () => {
    setIsCheckingUpdate(true);
    try {
      let data: ReleaseUpdateInfo | null = null;
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 6000);
      try {
        const res = await fetch(
          resolveApiUrl(`/api/releases/latest?current=${encodeURIComponent(APP_VERSION)}`),
          { signal: controller.signal },
        );
        if (res.ok) data = (await res.json()) as ReleaseUpdateInfo;
      } catch {
        // Fallback below
      } finally {
        window.clearTimeout(timeoutId);
      }

      if (!data) data = await fetchGithubReleasesFallback(APP_VERSION);
      if (!data) return;

      setUpdateInfo(data);
      if (data.updateAvailable && notificationConsent) {
        const notifId = `apk-update-${data.latestVersion}`;
        setNotifications((prev) => {
          if (prev.some((n) => n.id === notifId)) return prev;
          return [
            {
              id: notifId,
              category: 'Updates',
              title: `Update APK Tersedia: v${data.latestVersion}`,
              message: `Versi ${data.channel} terbaru tersedia. Buka Hub → About & OTA untuk mengunduh.`,
              timestampLabel: 'Baru saja',
              read: false,
              actionTarget: 'about',
              actionUrl: data.apkDownloadUrl ?? data.releaseUrl,
            },
            ...prev,
          ];
        });
      }
    } finally {
      setIsCheckingUpdate(false);
    }
  }, [notificationConsent]);

  useEffect(() => {
    if (!autoCheckUpdatesEnabled || !walletSession) return;
    void handleCheckUpdates();
    const timer = window.setInterval(handleCheckUpdates, 120_000);
    return () => window.clearInterval(timer);
  }, [autoCheckUpdatesEnabled, handleCheckUpdates, walletSession]);

  const handleNavigate = useCallback(
    (dest: NavDestination) => {
      if (PRIMARY_TABS.includes(dest)) {
        setBackOrigin(dest);
      } else if (PRIMARY_TABS.includes(activeDest)) {
        setBackOrigin(activeDest);
      }
      setActiveDest(dest);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeDest],
  );

  const handleSecondaryBack = useCallback(() => {
    setActiveDest(backOrigin === activeDest ? 'home' : backOrigin);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeDest, backOrigin]);

  useEffect(() => {
    return registerNativeBackButton(() => {
      if (drawerOpen) {
        setDrawerOpen(false);
        return true;
      }
      if (phishingUrl !== null) {
        setPhishingUrl(null);
        return true;
      }
      if (devConsoleOpen) {
        setDevConsoleOpen(false);
        return true;
      }
      if (!walletSession) {
        return false;
      }
      if (!PRIMARY_TABS.includes(activeDest)) {
        handleSecondaryBack();
        return true;
      }
      if (activeDest !== 'home') {
        handleNavigate('home');
        return true;
      }
      return false;
    });
  }, [
    activeDest,
    devConsoleOpen,
    drawerOpen,
    handleNavigate,
    handleSecondaryBack,
    phishingUrl,
    walletSession,
  ]);

  const trackedDropIds = useMemo(() => new Set(works.map((w) => w.airdropId)), [works]);
  const unreadNotifications = notifications.filter((n) => !n.read && !n.archived).length;
  const unreadReminders = reminders.filter((r) => !r.isRead).length;

  const workTasksXp = useMemo(
    () =>
      works.reduce(
        (sum, w) =>
          sum + w.tasks.filter((t) => t.completed).reduce((tSum, t) => tSum + t.xp, 0),
        0,
      ),
    [works],
  );
  const totalXp = workTasksXp + rewardsState.checkInBonusXp;

  const handleSaveSocialHandle = (platformId: SocialConnectPlatformId, value: string) => {
    setConnectedSocials((prev) => ({ ...prev, [platformId]: value.trim() }));
  };

  const handleDailyCheckIn = () => {
    const today = new Date().toISOString().slice(0, 10);
    if (rewardsState.lastCheckInDate === today) return;
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    const nextStreak =
      rewardsState.lastCheckInDate === yesterday ? rewardsState.streakDays + 1 : 1;
    persistRewardsState({
      ...rewardsState,
      streakDays: nextStreak,
      lastCheckInDate: today,
      checkInBonusXp: rewardsState.checkInBonusXp + 25,
    });
  };

  const handleClaimMilestone = (milestoneId: string, bonusXp: number) => {
    if (rewardsState.claimedMilestoneIds.includes(milestoneId)) return;
    persistRewardsState({
      ...rewardsState,
      checkInBonusXp: rewardsState.checkInBonusXp + bonusXp,
      claimedMilestoneIds: [...rewardsState.claimedMilestoneIds, milestoneId],
    });
  };

  const handleClearLocalCache = () => {
    setNotifications(DEFAULT_NOTIFICATIONS);
    setDiscussions(DEFAULT_COMMUNITY_DISCUSSIONS);
    localStorage.removeItem(PREFS_STORAGE_KEYS.notifications);
    localStorage.removeItem(PREFS_STORAGE_KEYS.discussions);
  };

  // Entry Flow: Onboarding -> WalletAuthGate -> Home
  if (!hasCompletedOnboarding) {
    return (
      <OnboardingFlow
        onGetStarted={() => {
          localStorage.setItem(PREFS_STORAGE_KEYS.onboardingSeen, JSON.stringify(true));
          setHasCompletedOnboarding(true);
        }}
      />
    );
  }

  if (!walletSession) {
    return (
      <WalletAuthGate
        onReplayOnboarding={() => setHasCompletedOnboarding(false)}
        onAuthenticated={(session, devToken) => {
          setWalletSession(session);
          setAdminToken(devToken ?? null);
          setActiveDest('home');
        }}
      />
    );
  }

  return (
    <AppShell
      activeDest={activeDest}
      onNavigate={handleNavigate}
      walletAddress={walletSession.walletAddress}
      walletType={walletSession.walletType}
      totalXp={totalXp}
      unreadNotifications={unreadNotifications}
      unreadReminders={unreadReminders}
      themeMode={themeMode}
      onChangeThemeMode={setThemeMode}
      seedId={seedId}
      onSelectSeed={(id, hex) => {
        setSeedId(id);
        setSeedHex(hex);
      }}
      drawerOpen={drawerOpen}
      onSetDrawerOpen={setDrawerOpen}
      onOpenDevConsole={() => setDevConsoleOpen(true)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeDest}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          {activeDest === 'home' && (
            <HomeView
              drops={drops}
              works={works}
              workerState={workerState}
              walletAddress={walletSession.walletAddress}
              trackedDropIds={trackedDropIds}
              unreadReminders={unreadReminders}
              isRefreshingWorker={isRefreshingWorker}
              onTriggerWorker={() => void handleTriggerWorker()}
              onStartTasks={(drop) => void handleStartDropTasks(drop)}
              onInspectUrl={handleInspectUrl}
              onNavigateTab={(tab) => handleNavigate(tab)}
            />
          )}

          {activeDest === 'chvai' && (
            <ChvAiView
              sessionToken={walletSession.sessionToken}
              drops={drops}
              works={works}
              workerState={workerState}
              activeSourcesCount={activeSourcesCount}
              onAddAuditDropToWork={handleAddAuditDropToWork}
              onInspectUrl={handleInspectUrl}
            />
          )}

          {activeDest === 'work' && (
            <MyWorkView
              walletAddress={walletSession.walletAddress}
              works={works}
              reminders={reminders}
              onToggleTask={handleToggleTask}
              onUpdateWork={handleUpdateWork}
              onDeleteWork={handleDeleteWork}
              onMarkReminderRead={handleMarkReminderRead}
              onInspectUrl={handleInspectUrl}
              onGoToHome={() => handleNavigate('home')}
            />
          )}

          {activeDest === 'hub' && (
            <HubView
              session={walletSession}
              totalXp={totalXp}
              unreadNotifications={unreadNotifications}
              updateInfo={updateInfo}
              onNavigate={handleNavigate}
              onOpenDevConsole={() => setDevConsoleOpen(true)}
              onDisconnectWallet={() => {
                setWalletSession(null);
                setAdminToken(null);
                setWorks([]);
                setReminders([]);
                setActiveDest('home');
              }}
            />
          )}

          {activeDest === 'profile' && (
            <ProfileView
              session={walletSession}
              alias={profileIdentity.alias}
              bio={profileIdentity.bio}
              onSaveIdentity={(alias, bio) => setProfileIdentity({ alias, bio })}
              totalXp={totalXp}
              works={works}
              connectedSocials={connectedSocials}
              onSaveSocialHandle={handleSaveSocialHandle}
              onBack={handleSecondaryBack}
            />
          )}

          {activeDest === 'rewards' && (
            <RewardsView
              rewardsState={rewardsState}
              works={works}
              totalXp={totalXp}
              onDailyCheckIn={handleDailyCheckIn}
              onClaimMilestone={handleClaimMilestone}
              onBack={handleSecondaryBack}
            />
          )}

          {activeDest === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              consentEnabled={notificationConsent}
              onToggleConsent={() => setNotificationConsent((v) => !v)}
              onMarkAllRead={() =>
                setNotifications((prev) =>
                  prev.map((n) => (!n.archived ? { ...n, read: true } : n)),
                )
              }
              onClearAll={() =>
                setNotifications((prev) => prev.filter((n) => n.archived))
              }
              onRemoveNotification={(id) =>
                setNotifications((prev) => prev.filter((n) => n.id !== id))
              }
              onArchiveNotification={(id) =>
                setNotifications((prev) =>
                  prev.map((n) =>
                    n.id === id ? { ...n, archived: !n.archived, read: true } : n,
                  ),
                )
              }
              onOpenUpdater={() => handleNavigate('about')}
              onBack={handleSecondaryBack}
            />
          )}

          {activeDest === 'community' && (
            <CommunityView
              walletAddress={walletSession.walletAddress}
              userAlias={profileIdentity.alias}
              userXp={totalXp}
              userStreak={rewardsState.streakDays}
              discussions={discussions}
              onAddDiscussion={(topic, message) => {
                const post: CommunityDiscussionPost = {
                  id: `disc-${Date.now()}`,
                  authorHandle: profileIdentity.alias || 'Hunter',
                  walletHint: formatShortAddress(walletSession.walletAddress),
                  topic,
                  message,
                  createdAtLabel: 'Baru saja',
                };
                setDiscussions((prev) => [post, ...prev]);
              }}
              onInspectUrl={handleInspectUrl}
              onBack={handleSecondaryBack}
            />
          )}

          {activeDest === 'settings' && (
            <SettingsView
              themeMode={themeMode}
              onChangeThemeMode={setThemeMode}
              seedId={seedId}
              onSelectSeed={(id, hex) => {
                setSeedId(id);
                setSeedHex(hex);
              }}
              shapeDensity={shapeDensity}
              onChangeShapeDensity={setShapeDensity}
              notificationConsent={notificationConsent}
              onToggleNotificationConsent={() => setNotificationConsent((v) => !v)}
              hapticsEnabled={hapticsEnabled}
              onToggleHaptics={() => setHapticsEnabled((v) => !v)}
              biometricLockEnabled={biometricLockEnabled}
              onToggleBiometricLock={() => setBiometricLockEnabled((v) => !v)}
              phishingGuardEnabled={phishingGuardEnabled}
              onTogglePhishingGuard={() => setPhishingGuardEnabled((v) => !v)}
              autoCheckUpdatesEnabled={autoCheckUpdatesEnabled}
              onToggleAutoCheckUpdates={() => setAutoCheckUpdatesEnabled((v) => !v)}
              onReplayOnboarding={() => {
                setWalletSession(null);
                setAdminToken(null);
                setHasCompletedOnboarding(false);
              }}
              onClearLocalCache={handleClearLocalCache}
              onBack={handleSecondaryBack}
            />
          )}

          {activeDest === 'about' && (
            <AboutView
              updateInfo={updateInfo}
              isCheckingUpdate={isCheckingUpdate}
              onCheckUpdate={() => void handleCheckUpdates()}
              onInspectUrl={handleInspectUrl}
              onBack={handleSecondaryBack}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <DevConsoleModal
        open={devConsoleOpen}
        onClose={() => setDevConsoleOpen(false)}
        initialAdminToken={adminToken}
        onAdminTokenChange={setAdminToken}
        onDataMutated={async () => {
          await fetchDropsFeed();
          await fetchWorkAndReminders();
        }}
      />

      <PhishingGuardModal
        url={phishingUrl?.url ?? null}
        label={phishingUrl?.label}
        onClose={() => setPhishingUrl(null)}
      />
    </AppShell>
  );
}
