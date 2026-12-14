import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AirdropDetailSheet } from './components/AirdropDetailSheet';
import { AppShell, NavDestination } from './components/AppShell';
import { HomeView } from './components/HomeView';
import { NotificationsPanel } from './components/NotificationsPanel';
import { OnboardingFlow } from './components/OnboardingFlow';
import { PhishingGuardModal } from './components/PhishingGuardModal';
import {
  AboutView,
  CommunityView,
  NotificationsView,
  ProfileView,
  RewardsState,
  RewardsView,
  SettingsSubPage,
  SettingsView,
} from './components/SecondaryViews';
import { WalletAuthGate } from './components/WalletAuthGate';

const ChvAiView = lazy(() =>
  import('./components/ChvAiView').then((m) => ({ default: m.ChvAiView })),
);
const MyWorkView = lazy(() =>
  import('./components/MyWorkView').then((m) => ({ default: m.MyWorkView })),
);
const HubView = lazy(() =>
  import('./components/HubView').then((m) => ({ default: m.HubView })),
);
const DevConsoleModal = lazy(() =>
  import('./components/DevConsoleModal').then((m) => ({ default: m.DevConsoleModal })),
);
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
  ApiConnectivityError,
  apiRequestJson,
  GITHUB_RELEASES_LATEST_API,
  GITHUB_RELEASES_LIST_API,
} from './lib/apiConfig';
import {
  isNativeCapacitor,
  openExternalUrl,
  registerNativeBackButton,
  syncNativeStatusBar,
} from './lib/capacitorBridge';
import {
  localAddWork,
  localDeleteWork,
  localGetDropsFeed,
  localGetWorkAndReminders,
  localMarkReminderRead,
  localRunDiscoveryWorker,
  localToggleWorkTask,
  localUpdateWork,
} from './lib/localFallbackApi';
import {
  checkDeviceNotificationPermission,
  checkNativeOtaUpdate,
  DeviceNotificationPermissionState,
  dispatchDevicePushNotification,
  downloadAndInstallReleaseApk,
  getNativeAppInfo,
  getNativeDynamicSystemPalette,
  INITIAL_OTA_DOWNLOAD_STATE,
  isDebugApkReference,
  OtaDownloadState,
  preloadReleaseApkSilently,
  requestDeviceNotificationPermission,
  resolveSafeReleaseAsset,
} from './lib/otaUpdater';
import { initWebPwaAutoUpdate } from './lib/pwaSync';
import { runAuditInWorker } from './lib/workerBridge';
import { loadSavedKeystore } from './lib/walletCrypto';
import {
  applyMaterialYouTheme,
  NativeDynamicPalette,
  normalizeSeedPreset,
  ShapeDensity,
  ThemeMode,
} from './theme/materialYou';

const PREFS_STORAGE_KEYS = {
  onboardingSeen: 'chverse_onboarding_seen_v3',
  notifications: 'chverse_notifications_v4',
  notificationConsent: 'chverse_notification_consent_v3',
  themeMode: 'chverse_theme_mode_v2',
  dynamicColorEnabled: 'chverse_dynamic_color_v1',
  seedId: 'chverse_seed_id_v2',
  seedHex: 'chverse_seed_hex_v2',
  shapeDensity: 'chverse_shape_density_v2',
  phishingGuardEnabled: 'chverse_phishing_guard_v1',
  autoCheckUpdatesEnabled: 'chverse_auto_check_updates_v1',
  silentOtaEnabled: 'chverse_silent_ota_v1',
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

function selectReleaseApkAsset(
  assets: GitHubReleaseAssetPayload[],
  normalizedVersion: string,
): GitHubReleaseAssetPayload | undefined {
  const releaseApks = assets.filter((a) => {
    const name = (a.name ?? '').toLowerCase();
    const url = (a.browser_download_url ?? '').trim();
    return (
      typeof url === 'string' &&
      url.startsWith('https://') &&
      name.endsWith('.apk') &&
      !name.includes('debug') &&
      !url.toLowerCase().includes('debug')
    );
  });

  if (releaseApks.length === 0) return undefined;

  const verLower = normalizedVersion.toLowerCase();
  return (
    releaseApks.find((a) => {
      const n = (a.name ?? '').toLowerCase();
      return n.includes(verLower) && n.endsWith('-release.apk');
    }) ??
    releaseApks.find((a) => {
      const n = (a.name ?? '').toLowerCase();
      return n.endsWith('-release.apk') || n.endsWith('release.apk');
    }) ??
    releaseApks[0]
  );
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

  const preferredAsset = selectReleaseApkAsset(best.release.assets ?? [], best.version);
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
  const [installedVersion, setInstalledVersion] = useState<string>(APP_VERSION);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() => {
    const seen = readJsonStorage<boolean>(PREFS_STORAGE_KEYS.onboardingSeen, false);
    const hasKeystore = Boolean(loadSavedKeystore());
    return seen || hasKeystore;
  });

  const [activeDest, setActiveDest] = useState<NavDestination>('home');
  const [backOrigin, setBackOrigin] = useState<NavDestination>('home');
  const [settingsSubPage, setSettingsSubPage] = useState<SettingsSubPage>('main');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifBarOpen, setNotifBarOpen] = useState(false);
  const [phishingUrl, setPhishingUrl] = useState<{ url: string; label: string } | null>(null);
  const [selectedDropDetail, setSelectedDropDetail] = useState<AirdropDrop | null>(null);
  const [devConsoleOpen, setDevConsoleOpen] = useState(false);
  const [deviceNotificationPermission, setDeviceNotificationPermission] =
    useState<DeviceNotificationPermissionState>('prompt');

  // Server-backed + local fallback intelligence & My Work state
  const [drops, setDrops] = useState<AirdropDrop[]>([]);
  const [workerState, setWorkerState] = useState<WorkerRunState | null>(null);
  const [activeSourcesCount, setActiveSourcesCount] = useState<number>(3);
  const [isRefreshingWorker, setIsRefreshingWorker] = useState(false);
  const [isSearchingLive, setIsSearchingLive] = useState(false);
  const [lastLiveSyncIso, setLastLiveSyncIso] = useState<string | null>(null);
  const [works, setWorks] = useState<WorkEntry[]>([]);
  const [reminders, setReminders] = useState<ProactiveReminder[]>([]);

  // Local Material You & UX preferences
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    readJsonStorage<ThemeMode>(PREFS_STORAGE_KEYS.themeMode, 'system'),
  );
  const [dynamicColorEnabled, setDynamicColorEnabled] = useState<boolean>(() =>
    readJsonStorage<boolean>(PREFS_STORAGE_KEYS.dynamicColorEnabled, isNativeCapacitor()),
  );
  const [nativeDynamicPalette, setNativeDynamicPalette] = useState<NativeDynamicPalette | null>(null);
  const [seedId, setSeedId] = useState<string>(() => {
    const rawId = readJsonStorage<string>(PREFS_STORAGE_KEYS.seedId, 'aqua_mint');
    return normalizeSeedPreset(rawId).id;
  });
  const [seedHex, setSeedHex] = useState<string>(() => {
    const rawId = readJsonStorage<string>(PREFS_STORAGE_KEYS.seedId, 'aqua_mint');
    const rawHex = readJsonStorage<string>(PREFS_STORAGE_KEYS.seedHex, '#0284C7');
    return normalizeSeedPreset(rawId, rawHex).hex;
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
  const [silentOtaEnabled, setSilentOtaEnabled] = useState<boolean>(() =>
    readJsonStorage<boolean>(PREFS_STORAGE_KEYS.silentOtaEnabled, true),
  );
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(() =>
    readJsonStorage<boolean>(PREFS_STORAGE_KEYS.hapticsEnabled, false),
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
  const [otaDownloadState, setOtaDownloadState] = useState<OtaDownloadState>(
    INITIAL_OTA_DOWNLOAD_STATE,
  );

  // Detect real installed APK version, sync phone notification permission, & register PWA autoUpdate
  useEffect(() => {
    initWebPwaAutoUpdate();
    void getNativeAppInfo().then((info) => {
      if (info?.versionName) {
        setInstalledVersion(info.versionName);
      }
    });
    const refreshPermission = () => {
      void checkDeviceNotificationPermission().then(setDeviceNotificationPermission);
    };
    refreshPermission();
    window.addEventListener('focus', refreshPermission);
    return () => window.removeEventListener('focus', refreshPermission);
  }, []);

  // Fetch Android 12–17 Dynamic Color Wallpaper Palette when Material You Dynamic Color is enabled
  useEffect(() => {
    if (!dynamicColorEnabled) {
      setNativeDynamicPalette(null);
      return;
    }
    void getNativeDynamicSystemPalette().then((pal) => {
      if (pal?.supported) {
        setNativeDynamicPalette(pal);
      }
    });
  }, [dynamicColorEnabled, themeMode]);

  // Sync Material You theme tokens
  useEffect(() => {
    const activeDyn = dynamicColorEnabled ? nativeDynamicPalette : null;
    const isDark = applyMaterialYouTheme(seedHex, themeMode, shapeDensity, activeDyn);
    void syncNativeStatusBar(isDark);
    localStorage.setItem(PREFS_STORAGE_KEYS.themeMode, JSON.stringify(themeMode));
    localStorage.setItem(PREFS_STORAGE_KEYS.dynamicColorEnabled, JSON.stringify(dynamicColorEnabled));
    localStorage.setItem(PREFS_STORAGE_KEYS.seedId, JSON.stringify(seedId));
    localStorage.setItem(PREFS_STORAGE_KEYS.seedHex, JSON.stringify(seedHex));
    localStorage.setItem(PREFS_STORAGE_KEYS.shapeDensity, JSON.stringify(shapeDensity));
  }, [dynamicColorEnabled, nativeDynamicPalette, seedHex, seedId, shapeDensity, themeMode]);

  useEffect(() => {
    if (themeMode !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      const activeDyn = dynamicColorEnabled ? nativeDynamicPalette : null;
      const isDark = applyMaterialYouTheme(seedHex, 'system', shapeDensity, activeDyn);
      void syncNativeStatusBar(isDark);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [dynamicColorEnabled, nativeDynamicPalette, seedHex, shapeDensity, themeMode]);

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
    localStorage.setItem(PREFS_STORAGE_KEYS.silentOtaEnabled, JSON.stringify(silentOtaEnabled));
  }, [silentOtaEnabled]);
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

  const isLocalSession = Boolean(walletSession?.sessionToken.startsWith('local-'));

  const fetchDropsFeed = useCallback(async () => {
    if (isLocalSession) {
      const localFeed = localGetDropsFeed();
      setDrops(localFeed.drops);
      setWorkerState(localFeed.workerState);
      setActiveSourcesCount(localFeed.activeSourcesCount);
      setLastLiveSyncIso(new Date().toISOString());
      return;
    }

    try {
      const [dropsData, statusData] = await Promise.all([
        apiRequestJson<{ drops: AirdropDrop[]; workerState: WorkerRunState }>('/api/drops'),
        apiRequestJson<{ activeSourcesCount?: number }>('/api/chvai/worker/status'),
      ]);
      setDrops(dropsData.drops ?? []);
      setWorkerState(dropsData.workerState ?? null);
      if (typeof statusData.activeSourcesCount === 'number') {
        setActiveSourcesCount(statusData.activeSourcesCount);
      }
      setLastLiveSyncIso(new Date().toISOString());
    } catch {
      const localFeed = localGetDropsFeed();
      setDrops(localFeed.drops);
      setWorkerState(localFeed.workerState);
      setActiveSourcesCount(localFeed.activeSourcesCount);
      setLastLiveSyncIso(new Date().toISOString());
    }
  }, [isLocalSession]);

  const applyWorkData = useCallback(
    (nextWorks: WorkEntry[], nextReminders: ProactiveReminder[]) => {
      setWorks(nextWorks);
      setReminders(nextReminders);

      if (notificationConsent && Array.isArray(nextReminders)) {
        const unread = nextReminders.filter((r) => !r.isRead);
        if (unread.length > 0) {
          let newlyAddedTop: ProactiveReminder | null = null;
          setNotifications((prev) => {
            const added: NotificationItem[] = [];
            for (const rem of unread) {
              const nid = `rem-${rem.id}`;
              if (!prev.some((n) => n.id === nid)) {
                if (!newlyAddedTop) newlyAddedTop = rem;
                added.push({
                  id: nid,
                  category: 'Airdrop',
                  actor: 'CHV-Track',
                  targetName: rem.airdropName,
                  title: `${rem.airdropName} · Reminder (${rem.reminderType})`,
                  message: rem.message,
                  timestampLabel: 'Baru saja',
                  createdAtIso: new Date().toISOString(),
                  actionType: 'task',
                  read: false,
                  actionTarget: 'work',
                });
              }
            }
            return added.length > 0 ? [...added, ...prev] : prev;
          });

          if (newlyAddedTop) {
            const pushTarget = newlyAddedTop as ProactiveReminder;
            void dispatchDevicePushNotification({
              title: `CHV-Track · ${pushTarget.airdropName}`,
              message: pushTarget.message,
              statusTag: 'CHV-TRACK',
              severity: pushTarget.priority === 'high' ? 'warning' : 'info',
              targetDest: 'work',
            });
          }
        }
      }
    },
    [notificationConsent],
  );

  const fetchWorkAndReminders = useCallback(async () => {
    if (!walletSession) return;
    if (walletSession.sessionToken.startsWith('local-')) {
      const local = localGetWorkAndReminders(walletSession.walletAddress);
      applyWorkData(local.works, local.reminders);
      return;
    }

    try {
      const data = await apiRequestJson<{
        works: WorkEntry[];
        reminders: ProactiveReminder[];
      }>('/api/work', {
        headers: { Authorization: `Bearer ${walletSession.sessionToken}` },
      });
      applyWorkData(data.works ?? [], data.reminders ?? []);
    } catch {
      const local = localGetWorkAndReminders(walletSession.walletAddress);
      applyWorkData(local.works, local.reminders);
    }
  }, [applyWorkData, walletSession]);

  useEffect(() => {
    if (!walletSession) return;
    void fetchDropsFeed();
    void fetchWorkAndReminders();

    // Realtime visible-tab polling every 3 minutes
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchDropsFeed();
      }
    }, 180_000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void fetchDropsFeed();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('online', handleVisibilityOrFocus);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('online', handleVisibilityOrFocus);
    };
  }, [fetchDropsFeed, fetchWorkAndReminders, walletSession]);

  const handleTriggerWorker = async () => {
    setIsRefreshingWorker(true);
    try {
      if (isLocalSession) {
        localRunDiscoveryWorker();
      } else {
        try {
          await apiRequestJson('/api/chvai/sync-airdrops-io', { method: 'POST' }, 9000);
        } catch (err) {
          if (err instanceof ApiConnectivityError) {
            localRunDiscoveryWorker();
          } else {
            throw err;
          }
        }
      }
      await fetchDropsFeed();
      await fetchWorkAndReminders();

      if (notificationConsent) {
        const nowIso = new Date().toISOString();
        const scanId = `scan-${Date.now()}`;
        setNotifications((prev) => [
          {
            id: scanId,
            category: 'Airdrop',
            actor: '8-Agent CHVAi',
            targetName: 'Curated Radar Scan',
            title: 'Scan 8-Agent Selesai',
            message: 'Radar CHV-Scout & CHV-Verify telah memperbarui daftar peluang airdrop terbaru.',
            timestampLabel: 'Baru saja',
            createdAtIso: nowIso,
            actionType: 'alert',
            read: false,
            actionTarget: 'home',
          },
          ...prev.slice(0, 29),
        ]);
        void dispatchDevicePushNotification({
          title: 'CHVAi 8-Agent Radar Selesai',
          message: 'Daftar Curated Drops telah diperbarui dengan evaluasi 2-tahap terbaru.',
          statusTag: 'RADAR',
          severity: 'info',
          targetDest: 'home',
        });
      }
    } catch {
      localRunDiscoveryWorker();
      await fetchDropsFeed();
      await fetchWorkAndReminders();
    } finally {
      setIsRefreshingWorker(false);
    }
  };

  const handleLiveSearchAirdrop = async (queryText: string) => {
    const clean = queryText.trim();
    if (!clean || !walletSession) return;
    setIsSearchingLive(true);
    try {
      let audit: ManualAuditResult;
      if (isLocalSession) {
        audit = await runAuditInWorker(clean);
      } else {
        try {
          audit = await apiRequestJson<ManualAuditResult>('/api/chvai/audit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${walletSession.sessionToken}`,
            },
            body: JSON.stringify({ query: clean }),
          });
        } catch (err) {
          if (err instanceof ApiConnectivityError) {
            audit = await runAuditInWorker(clean);
          } else {
            throw err;
          }
        }
      }

      if (audit.matchedAirdropId) {
        const existing = drops.find((d) => d.id === audit.matchedAirdropId);
        if (existing) {
          setSelectedDropDetail(existing);
          return;
        }
      }

      if (audit.verdict !== 'TIDAK_LAYAK') {
        const nowIso = new Date().toISOString();
        const slug =
          clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'live-drop';
        const synthesizedDrop: AirdropDrop = {
          id: audit.matchedAirdropId || `live-${slug}-${Date.now()}`,
          slug,
          name: audit.primaryData.name,
          shortTagline: audit.summary,
          category: audit.primaryData.category,
          chain: audit.primaryData.chain,
          websiteUrl: audit.primaryData.websiteUrl,
          devReferralUrl: null,
          docsUrl: audit.primaryData.websiteUrl,
          backers: [],
          totalFunding: null,
          socials: { website: audit.primaryData.websiteUrl },
          opportunityScore: audit.opportunityScore,
          riskScore: audit.riskScore,
          screeningStatus: 'PASSED',
          socialEscalation: {
            triggered: true,
            stage1Score: audit.opportunityScore,
            organicRatio: 82,
            communityActivity: 'Dipindai langsung via pencarian live 8-Agent CHVAi.',
            developerActivity: audit.verdictLabel,
            verdictNote: audit.summary,
          },
          tasksTemplate: audit.suggestedTasks,
          snapshotWindow: audit.primaryData.snapshotWindow || 'Live Scan · Pantau Update',
          provenance: audit.mode === 'gemini-4-hydrogen' ? 'VERIFIED' : 'ESTIMATED',
          sourceLabel: 'CHVAi · Live Search',
          checkedAtUtc: nowIso,
          updatedAtUtc: nowIso,
          effectiveActionUrl: audit.primaryData.websiteUrl,
          hasDevReferral: false,
        };
        setDrops((prev) => {
          if (prev.some((d) => d.name.toLowerCase() === synthesizedDrop.name.toLowerCase())) {
            return prev;
          }
          return [synthesizedDrop, ...prev];
        });
        setSelectedDropDetail(synthesizedDrop);
        setLastLiveSyncIso(nowIso);
      } else {
        setActiveDest('chvai');
      }
    } catch {
      setActiveDest('chvai');
    } finally {
      setIsSearchingLive(false);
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
    if (isLocalSession) {
      localAddWork(walletSession.walletAddress, { airdropId: drop.id });
    } else {
      try {
        await apiRequestJson('/api/work/add', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${walletSession.sessionToken}`,
          },
          body: JSON.stringify({ airdropId: drop.id }),
        });
      } catch (err) {
        if (err instanceof ApiConnectivityError) {
          localAddWork(walletSession.walletAddress, { airdropId: drop.id });
        }
      }
    }
    await fetchWorkAndReminders();
    setActiveDest('work');
    handleInspectUrl(
      drop.effectiveActionUrl,
      `${drop.name}${drop.hasDevReferral ? ' (Verified Referral)' : ''}`,
    );
  };

  const handleAddAuditDropToWork = async (audit: ManualAuditResult) => {
    if (!walletSession) return;
    const payload = audit.matchedAirdropId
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
        };

    if (isLocalSession) {
      localAddWork(walletSession.walletAddress, payload);
    } else {
      try {
        await apiRequestJson('/api/work/add', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${walletSession.sessionToken}`,
          },
          body: JSON.stringify(payload),
        });
      } catch (err) {
        if (err instanceof ApiConnectivityError) {
          localAddWork(walletSession.walletAddress, payload);
        }
      }
    }
    await fetchWorkAndReminders();
  };

  const handleToggleTask = async (workId: string, taskId: string) => {
    if (!walletSession) return;
    if (isLocalSession) {
      localToggleWorkTask(walletSession.walletAddress, workId, taskId);
    } else {
      try {
        await apiRequestJson('/api/work/toggle-task', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${walletSession.sessionToken}`,
          },
          body: JSON.stringify({ workId, taskId }),
        });
      } catch (err) {
        if (err instanceof ApiConnectivityError) {
          localToggleWorkTask(walletSession.walletAddress, workId, taskId);
        }
      }
    }
    await fetchWorkAndReminders();
  };

  const handleUpdateWork = async (
    workId: string,
    patch: { status?: WorkStatus; notes?: string; txHash?: string; newTaskTitle?: string },
  ) => {
    if (!walletSession) return;
    if (isLocalSession) {
      localUpdateWork(walletSession.walletAddress, workId, patch);
    } else {
      try {
        await apiRequestJson(`/api/work/${workId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${walletSession.sessionToken}`,
          },
          body: JSON.stringify(patch),
        });
      } catch (err) {
        if (err instanceof ApiConnectivityError) {
          localUpdateWork(walletSession.walletAddress, workId, patch);
        }
      }
    }
    await fetchWorkAndReminders();
  };

  const handleDeleteWork = async (workId: string) => {
    if (!walletSession) return;
    if (isLocalSession) {
      localDeleteWork(walletSession.walletAddress, workId);
    } else {
      try {
        await apiRequestJson(`/api/work/${workId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${walletSession.sessionToken}` },
        });
      } catch (err) {
        if (err instanceof ApiConnectivityError) {
          localDeleteWork(walletSession.walletAddress, workId);
        }
      }
    }
    await fetchWorkAndReminders();
  };

  const handleMarkReminderRead = async (reminderId: string) => {
    if (!walletSession) return;
    if (isLocalSession) {
      localMarkReminderRead(walletSession.walletAddress, reminderId);
    } else {
      try {
        await apiRequestJson(`/api/reminders/${reminderId}/read`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${walletSession.sessionToken}` },
        });
      } catch (err) {
        if (err instanceof ApiConnectivityError) {
          localMarkReminderRead(walletSession.walletAddress, reminderId);
        }
      }
    }
    await fetchWorkAndReminders();
  };

  const handleCheckUpdates = useCallback(
    async (options?: { silent?: boolean }) => {
      const isSilent = Boolean(options?.silent);
      if (!isSilent) {
        setIsCheckingUpdate(true);
      }
      try {
        let data: ReleaseUpdateInfo | null = null;

        if (isNativeCapacitor()) {
          data = await checkNativeOtaUpdate();
        }

        if (!data) {
          try {
            const remoteData = await apiRequestJson<ReleaseUpdateInfo>(
              `/api/releases/latest?current=${encodeURIComponent(installedVersion)}`,
              {},
              3800,
            );
            const hasDebugAsset = isDebugApkReference(
              remoteData.apkDownloadUrl,
              remoteData.apkFileName,
            );
            const safeAsset = resolveSafeReleaseAsset(
              remoteData.latestVersion,
              hasDebugAsset ? null : remoteData.apkDownloadUrl,
              hasDebugAsset ? null : remoteData.apkFileName,
            );
            data = {
              ...remoteData,
              apkDownloadUrl: safeAsset.url,
              apkFileName: safeAsset.url ? safeAsset.fileName : null,
            };
          } catch {
            // Fallback directly to GitHub Releases API below
          }
        }

        if (!data) {
          data = await fetchGithubReleasesFallback(installedVersion);
        }
        if (!data) return;

        if (isDebugApkReference(data.apkDownloadUrl, data.apkFileName) || (data.updateAvailable && !data.apkDownloadUrl)) {
          const safeAsset = resolveSafeReleaseAsset(data.latestVersion, null, null);
          data = {
            ...data,
            apkDownloadUrl: safeAsset.url,
            apkFileName: safeAsset.url ? safeAsset.fileName : null,
          };
        }

        setUpdateInfo(data);
        if (data.updateAvailable) {
          if (silentOtaEnabled && data.apkDownloadUrl && data.apkFileName && isNativeCapacitor()) {
            void preloadReleaseApkSilently(data.apkDownloadUrl, data.apkFileName);
          }

          if (notificationConsent) {
            const notifId = `apk-update-${data.latestVersion}`;
            setNotifications((prev) => {
              if (prev.some((n) => n.id === notifId)) return prev;
              return [
                {
                  id: notifId,
                  category: 'Updates',
                  actor: 'CHVerse Releases',
                  targetName: `v${data.latestVersion} (${data.channel})`,
                  title: `Update Release APK Tersedia: v${data.latestVersion}`,
                  message: `Versi ${data.channel} terbaru siap diunduh dan dipasang langsung melalui Settings → App Updates.`,
                  timestampLabel: 'Baru saja',
                  createdAtIso: new Date().toISOString(),
                  actionType: 'update',
                  read: false,
                  actionTarget: 'updates',
                  actionUrl: data.apkDownloadUrl ?? data.releaseUrl,
                },
                ...prev,
              ];
            });

            void dispatchDevicePushNotification({
              title: `CHVerse Update v${data.latestVersion}`,
              message: `Release APK (${data.channel}) siap dipasang langsung dari Settings → App Updates.`,
              statusTag: 'APP UPDATE',
              severity: 'info',
              targetDest: 'updates',
            });
          }
        }
      } finally {
        if (!isSilent) {
          setIsCheckingUpdate(false);
        }
      }
    },
    [installedVersion, notificationConsent, silentOtaEnabled],
  );

  const handleDownloadAndInstallApk = useCallback(
    async (downloadUrl: string, fileName: string) => {
      await downloadAndInstallReleaseApk(downloadUrl, fileName, (nextState) => {
        setOtaDownloadState(nextState);
      });
    },
    [],
  );

  useEffect(() => {
    if (!autoCheckUpdatesEnabled || !walletSession) return;
    let idleTimer = 0;
    const scheduleSilentCheck = () => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => void handleCheckUpdates({ silent: true }), {
          timeout: 4500,
        });
      } else {
        idleTimer = window.setTimeout(() => void handleCheckUpdates({ silent: true }), 1800);
      }
    };
    scheduleSilentCheck();
    const timer = window.setInterval(
      () => void handleCheckUpdates({ silent: true }),
      180_000,
    );
    return () => {
      if (idleTimer) window.clearTimeout(idleTimer);
      window.clearInterval(timer);
    };
  }, [autoCheckUpdatesEnabled, handleCheckUpdates, walletSession]);

  const handleNavigate = useCallback(
    (dest: NavDestination) => {
      if (PRIMARY_TABS.includes(dest)) {
        setBackOrigin(dest);
      } else if (PRIMARY_TABS.includes(activeDest)) {
        setBackOrigin(activeDest);
      }
      if (dest !== 'settings') {
        setSettingsSubPage('main');
      }
      setNotifBarOpen(false);
      setActiveDest(dest);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeDest],
  );

  const handleSecondaryBack = useCallback(() => {
    if (activeDest === 'settings' && settingsSubPage !== 'main') {
      setSettingsSubPage('main');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    setActiveDest(backOrigin === activeDest ? 'home' : backOrigin);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeDest, backOrigin, settingsSubPage]);

  const handleRequestDevicePermission = useCallback(async () => {
    const next = await requestDeviceNotificationPermission();
    setDeviceNotificationPermission(next);
    if (next === 'granted') {
      setNotificationConsent(true);
      await dispatchDevicePushNotification({
        title: 'Push Notifikasi HP Aktif',
        message: 'CHV-Track, scan 8-Agent, dan info App Updates kini terkirim real-time ke HP Anda.',
        statusTag: 'PUSH READY',
        severity: 'info',
        targetDest: 'notifications',
      });
    }
  }, []);

  const handleSendTestDeviceNotification = useCallback(async () => {
    const nowIso = new Date().toISOString();
    const sent = await dispatchDevicePushNotification({
      title: 'CHVerse Drops Real-Time Alert',
      message: 'Notifikasi Push HP berjalan real-time. Ketuk untuk membuka Notification Bar.',
      statusTag: 'LIVE TEST',
      severity: 'info',
      targetDest: 'notifications',
    });

    setNotifications((prev) => [
      {
        id: `live-test-${Date.now()}`,
        category: 'System',
        actor: 'Push Monitor',
        targetName: sent ? 'Terkirim ke HP' : 'Mode In-App',
        title: sent ? 'Notifikasi Push Terkirim ke HP' : 'Alert Real-Time Tercatat',
        message: sent
          ? 'Notifikasi real-time berhasil dikirim ke panel notifikasi perangkat Anda.'
          : 'Notifikasi in-app tercatat. Aktifkan izin notifikasi browser/Android agar muncul di status bar HP.',
        timestampLabel: 'Baru saja',
        createdAtIso: nowIso,
        actionType: 'alert',
        read: false,
        actionTarget: 'home',
      },
      ...prev.slice(0, 29),
    ]);
  }, []);

  const handleNotificationActionNavigate = useCallback(
    (item: NotificationItem) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
      );
      setNotifBarOpen(false);
      if (item.actionTarget === 'updates') {
        setBackOrigin(PRIMARY_TABS.includes(activeDest) ? activeDest : 'hub');
        setActiveDest('settings');
        setSettingsSubPage('updates');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      handleNavigate(item.actionTarget ?? 'home');
    },
    [activeDest, handleNavigate],
  );

  useEffect(() => {
    return registerNativeBackButton(() => {
      if (notifBarOpen) {
        setNotifBarOpen(false);
        return true;
      }
      if (drawerOpen) {
        setDrawerOpen(false);
        return true;
      }
      if (phishingUrl !== null) {
        setPhishingUrl(null);
        return true;
      }
      if (selectedDropDetail !== null) {
        setSelectedDropDetail(null);
        return true;
      }
      if (devConsoleOpen) {
        setDevConsoleOpen(false);
        return true;
      }
      if (!walletSession) {
        return false;
      }
      if (activeDest === 'settings' && settingsSubPage !== 'main') {
        setSettingsSubPage('main');
        return true;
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
    notifBarOpen,
    phishingUrl,
    selectedDropDetail,
    settingsSubPage,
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

  const subMenuHeaderTitle = useMemo(() => {
    if (activeDest === 'profile') return 'Hunter Profile';
    if (activeDest === 'rewards') return 'Rewards & Hunter Tier';
    if (activeDest === 'notifications') return 'Notifications';
    if (activeDest === 'community') return 'Community';
    if (activeDest === 'about') return 'About CHVerse Drops';
    if (activeDest === 'settings') {
      if (settingsSubPage === 'appearance') return 'Appearance';
      if (settingsSubPage === 'updates') return 'App Updates';
      if (settingsSubPage === 'server') return 'Server API & Sync';
      return 'Settings';
    }
    return undefined;
  }, [activeDest, settingsSubPage]);

  // Entry Flow: Onboarding -> WalletAuthGate -> Home
  if (!hasCompletedOnboarding) {
    return (
      <MotionConfig reducedMotion="user">
        <OnboardingFlow
          onGetStarted={() => {
            localStorage.setItem(PREFS_STORAGE_KEYS.onboardingSeen, JSON.stringify(true));
            setHasCompletedOnboarding(true);
          }}
        />
      </MotionConfig>
    );
  }

  if (!walletSession) {
    return (
      <MotionConfig reducedMotion="user">
        <WalletAuthGate
          onReplayOnboarding={() => setHasCompletedOnboarding(false)}
          onAuthenticated={(session, devToken) => {
            setWalletSession(session);
            setAdminToken(devToken ?? null);
            setActiveDest('home');
          }}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        activeDest={activeDest}
        onNavigate={handleNavigate}
        headerTitle={subMenuHeaderTitle}
        onBackPress={subMenuHeaderTitle ? handleSecondaryBack : undefined}
        notifBarOpen={notifBarOpen}
        onToggleNotifBar={() => setNotifBarOpen((v) => !v)}
        blockDrawerSwipe={phishingUrl !== null || devConsoleOpen || selectedDropDetail !== null}
        walletAddress={walletSession.walletAddress}
        walletType={walletSession.walletType}
        totalXp={totalXp}
        unreadNotifications={unreadNotifications}
        unreadReminders={unreadReminders}
        themeMode={themeMode}
        onChangeThemeMode={setThemeMode}
        seedId={seedId}
        onSelectSeed={(id, hex) => {
          setDynamicColorEnabled(false);
          setSeedId(id);
          setSeedHex(hex);
        }}
        drawerOpen={drawerOpen}
        onSetDrawerOpen={setDrawerOpen}
        onOpenDevConsole={() => setDevConsoleOpen(true)}
      >
        <Suspense
          fallback={
            <div className="flex min-h-[40vh] items-center justify-center text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Memuat modul...
            </div>
          }
        >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeDest}-${activeDest === 'settings' ? settingsSubPage : ''}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.11, ease: [0.16, 1, 0.3, 1] }}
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
                isSearchingLive={isSearchingLive}
                lastLiveSyncIso={lastLiveSyncIso}
                onTriggerWorker={() => void handleTriggerWorker()}
                onLiveSearchAirdrop={handleLiveSearchAirdrop}
                onStartTasks={(drop) => void handleStartDropTasks(drop)}
                onOpenDetail={(drop) => setSelectedDropDetail(drop)}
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
              />
            )}

            {activeDest === 'rewards' && (
              <RewardsView
                rewardsState={rewardsState}
                works={works}
                totalXp={totalXp}
                onDailyCheckIn={handleDailyCheckIn}
                onClaimMilestone={handleClaimMilestone}
              />
            )}

            {activeDest === 'notifications' && (
              <NotificationsView
                notifications={notifications}
                consentEnabled={notificationConsent}
                devicePermission={deviceNotificationPermission}
                onRequestDevicePermission={handleRequestDevicePermission}
                onSendTestDeviceNotification={handleSendTestDeviceNotification}
                onToggleConsent={() => setNotificationConsent((v) => !v)}
                onMarkRead={(id) =>
                  setNotifications((prev) =>
                    prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
                  )
                }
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
                onActionNavigate={handleNotificationActionNavigate}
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
              />
            )}

            {activeDest === 'settings' && (
              <SettingsView
                subPage={settingsSubPage}
                onChangeSubPage={(sub) => {
                  setSettingsSubPage(sub);
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                themeMode={themeMode}
                onChangeThemeMode={setThemeMode}
                dynamicColorEnabled={dynamicColorEnabled}
                onToggleDynamicColor={() => setDynamicColorEnabled((v) => !v)}
                seedId={seedId}
                onSelectSeed={(id, hex) => {
                  setDynamicColorEnabled(false);
                  setSeedId(id);
                  setSeedHex(hex);
                }}
                shapeDensity={shapeDensity}
                onChangeShapeDensity={setShapeDensity}
                notificationConsent={notificationConsent}
                onToggleNotificationConsent={() => setNotificationConsent((v) => !v)}
                deviceNotificationPermission={deviceNotificationPermission}
                onRequestDeviceNotificationPermission={handleRequestDevicePermission}
                onSendTestDeviceNotification={handleSendTestDeviceNotification}
                hapticsEnabled={hapticsEnabled}
                onToggleHaptics={() => setHapticsEnabled((v) => !v)}
                biometricLockEnabled={biometricLockEnabled}
                onToggleBiometricLock={() => setBiometricLockEnabled((v) => !v)}
                phishingGuardEnabled={phishingGuardEnabled}
                onTogglePhishingGuard={() => setPhishingGuardEnabled((v) => !v)}
                autoCheckUpdatesEnabled={autoCheckUpdatesEnabled}
                onToggleAutoCheckUpdates={() => setAutoCheckUpdatesEnabled((v) => !v)}
                silentOtaEnabled={silentOtaEnabled}
                onToggleSilentOta={() => setSilentOtaEnabled((v) => !v)}
                installedVersion={installedVersion}
                updateInfo={updateInfo}
                isCheckingUpdate={isCheckingUpdate}
                otaDownloadState={otaDownloadState}
                onCheckUpdate={() => void handleCheckUpdates({ silent: false })}
                onDownloadAndInstall={(url, fileName) =>
                  void handleDownloadAndInstallApk(url, fileName)
                }
                onInspectUrl={handleInspectUrl}
                onNavigateToAbout={() => handleNavigate('about')}
                onNavigateToVault={() => handleNavigate('hub')}
                onServerEndpointChanged={() => {
                  void fetchDropsFeed();
                  void fetchWorkAndReminders();
                }}
                onReplayOnboarding={() => {
                  setWalletSession(null);
                  setAdminToken(null);
                  setHasCompletedOnboarding(false);
                }}
                onClearLocalCache={handleClearLocalCache}
              />
            )}

            {activeDest === 'about' && (
              <AboutView
                installedVersion={installedVersion}
                updateInfo={updateInfo}
                onOpenUpdatesInSettings={() => {
                  setBackOrigin('about');
                  setActiveDest('settings');
                  setSettingsSubPage('updates');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                onInspectUrl={handleInspectUrl}
              />
            )}
          </motion.div>
        </AnimatePresence>
        </Suspense>

        {/* Interactive Top-Bar Notification Bar Overlay (Image 4 Style) */}
        <AnimatePresence>
          {notifBarOpen && (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-start sm:items-end">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                onClick={() => setNotifBarOpen(false)}
                className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]"
              />

              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 mt-[calc(env(safe-area-inset-top,0px)+64px)] w-[min(94vw,430px)] sm:mr-6"
              >
                <NotificationsPanel
                  mode="bar"
                  notifications={notifications}
                  consentEnabled={notificationConsent}
                  devicePermission={deviceNotificationPermission}
                  onRequestDevicePermission={handleRequestDevicePermission}
                  onSendTestDeviceNotification={handleSendTestDeviceNotification}
                  onToggleConsent={() => setNotificationConsent((v) => !v)}
                  onMarkRead={(id) =>
                    setNotifications((prev) =>
                      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
                    )
                  }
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
                  onActionNavigate={handleNotificationActionNavigate}
                  onViewAllNotifications={() => handleNavigate('notifications')}
                  onCloseBar={() => setNotifBarOpen(false)}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {devConsoleOpen && (
          <Suspense fallback={null}>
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
          </Suspense>
        )}

        <AirdropDetailSheet
          drop={selectedDropDetail}
          isTracked={Boolean(selectedDropDetail && trackedDropIds.has(selectedDropDetail.id))}
          onClose={() => setSelectedDropDetail(null)}
          onStartTasks={(drop) => void handleStartDropTasks(drop)}
          onInspectUrl={handleInspectUrl}
        />

        <PhishingGuardModal
          url={phishingUrl?.url ?? null}
          label={phishingUrl?.label}
          onClose={() => setPhishingUrl(null)}
        />
      </AppShell>
    </MotionConfig>
  );
}
