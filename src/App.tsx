import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppShell, NavDestination } from './components/AppShell';
import { ChvAiView } from './components/ChvAiView';
import { ExploreView } from './components/ExploreView';
import { HomeView } from './components/HomeView';
import { OnboardingFlow } from './components/OnboardingFlow';
import { PhishingGuardModal } from './components/PhishingGuardModal';
import { ProjectDetailSheet } from './components/ProjectDetailSheet';
import {
  AboutView,
  CommunityView,
  NotificationsView,
  ProfileView,
  RewardsView,
  SettingsView,
} from './components/SecondaryViews';
import { TasksView } from './components/TasksView';
import { TrackerView } from './components/TrackerView';
import {
  AirdropProject,
  APP_VERSION,
  ConnectedSocialHandles,
  DEFAULT_CONNECTED_SOCIALS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_REWARDS,
  DEFAULT_TASKS,
  DEFAULT_TRACKER_ENTRIES,
  DEMO_PROJECTS,
  NotificationItem,
  ReleaseUpdateInfo,
  SocialConnectPlatformId,
  TaskItem,
  TrackerEntry,
  validateExternalUrl,
} from './data/chverseData';
import {
  applyMaterialYouTheme,
  CHVERSE_SEED_PRESETS,
  ShapeDensity,
  ThemeMode,
} from './theme/materialYou';

const STORAGE_KEYS = {
  onboardingCompleted: 'chverse_onboarding_completed_v2',
  tasks: 'chverse_tasks_v2',
  tracker: 'chverse_tracker_v2',
  notifications: 'chverse_notifications_v3',
  notificationConsent: 'chverse_notification_consent_v3',
  themeMode: 'chverse_theme_mode_v2',
  seedId: 'chverse_seed_id_v2',
  seedHex: 'chverse_seed_hex_v2',
  shapeDensity: 'chverse_shape_density_v2',
  demoMode: 'chverse_demo_mode_v2',
  biometricGuard: 'chverse_biometric_v2',
  phishingGuardEnabled: 'chverse_phishing_guard_v1',
  autoCheckUpdatesEnabled: 'chverse_auto_check_updates_v1',
  connectedSocials: 'chverse_connected_socials_v1',
};

const PRIMARY_TABS: NavDestination[] = ['home', 'explore', 'chvai', 'tasks', 'tracker'];

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('onboarding') === '1') {
      return false;
    }
    return readJsonStorage<boolean>(STORAGE_KEYS.onboardingCompleted, false);
  });
  const [activeDest, setActiveDest] = useState<NavDestination>('home');
  const [backOrigin, setBackOrigin] = useState<NavDestination>('home');
  const [selectedProject, setSelectedProject] = useState<AirdropProject | null>(null);
  const [phishingUrl, setPhishingUrl] = useState<{ url: string; label: string } | null>(null);

  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    readJsonStorage<ThemeMode>(STORAGE_KEYS.themeMode, 'system')
  );
  const [seedId, setSeedId] = useState<string>(() =>
    readJsonStorage<string>(STORAGE_KEYS.seedId, 'aqua')
  );
  const [seedHex, setSeedHex] = useState<string>(() =>
    readJsonStorage<string>(STORAGE_KEYS.seedHex, CHVERSE_SEED_PRESETS[0].hex)
  );
  const [shapeDensity, setShapeDensity] = useState<ShapeDensity>(() =>
    readJsonStorage<ShapeDensity>(STORAGE_KEYS.shapeDensity, 'expressive')
  );
  const [demoMode, setDemoMode] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.demoMode, true)
  );
  const [biometricGuard, setBiometricGuard] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.biometricGuard, true)
  );
  const [phishingGuardEnabled, setPhishingGuardEnabled] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.phishingGuardEnabled, true)
  );
  const [autoCheckUpdatesEnabled, setAutoCheckUpdatesEnabled] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.autoCheckUpdatesEnabled, true)
  );
  const [connectedSocials, setConnectedSocials] = useState<ConnectedSocialHandles>(() => ({
    ...DEFAULT_CONNECTED_SOCIALS,
    ...readJsonStorage<Partial<ConnectedSocialHandles>>(STORAGE_KEYS.connectedSocials, {}),
  }));

  const [tasks, setTasks] = useState<TaskItem[]>(() =>
    readJsonStorage<TaskItem[]>(STORAGE_KEYS.tasks, DEFAULT_TASKS)
  );
  const [trackerEntries, setTrackerEntries] = useState<TrackerEntry[]>(() =>
    readJsonStorage<TrackerEntry[]>(STORAGE_KEYS.tracker, DEFAULT_TRACKER_ENTRIES)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readJsonStorage<NotificationItem[]>(STORAGE_KEYS.notifications, DEFAULT_NOTIFICATIONS)
  );
  const [notificationConsent, setNotificationConsent] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.notificationConsent, true)
  );
  const [updateInfo, setUpdateInfo] = useState<ReleaseUpdateInfo | null>(null);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);

  useEffect(() => {
    applyMaterialYouTheme(seedHex, themeMode, shapeDensity);
    localStorage.setItem(STORAGE_KEYS.themeMode, JSON.stringify(themeMode));
    localStorage.setItem(STORAGE_KEYS.seedId, JSON.stringify(seedId));
    localStorage.setItem(STORAGE_KEYS.seedHex, JSON.stringify(seedHex));
    localStorage.setItem(STORAGE_KEYS.shapeDensity, JSON.stringify(shapeDensity));
  }, [seedHex, seedId, shapeDensity, themeMode]);

  useEffect(() => {
    if (themeMode !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyMaterialYouTheme(seedHex, 'system', shapeDensity);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [seedHex, shapeDensity, themeMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tracker, JSON.stringify(trackerEntries));
  }, [trackerEntries]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notificationConsent, JSON.stringify(notificationConsent));
  }, [notificationConsent]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.demoMode, JSON.stringify(demoMode));
  }, [demoMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.biometricGuard, JSON.stringify(biometricGuard));
  }, [biometricGuard]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.phishingGuardEnabled, JSON.stringify(phishingGuardEnabled));
  }, [phishingGuardEnabled]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.autoCheckUpdatesEnabled, JSON.stringify(autoCheckUpdatesEnabled));
  }, [autoCheckUpdatesEnabled]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.connectedSocials, JSON.stringify(connectedSocials));
  }, [connectedSocials]);

  const handleCheckUpdates = useCallback(async () => {
    setIsCheckingUpdate(true);
    try {
      const res = await fetch(`/api/releases/latest?current=${encodeURIComponent(APP_VERSION)}`);
      if (!res.ok) return;
      const data = (await res.json()) as ReleaseUpdateInfo;
      setUpdateInfo(data);

      if (data.updateAvailable && notificationConsent) {
        const notifId = `apk-update-${data.latestVersion}`;
        setNotifications((prev) => {
          if (prev.some((n) => n.id === notifId)) return prev;
          const newItem: NotificationItem = {
            id: notifId,
            category: 'Updates',
            title: `Update APK Tersedia: v${data.latestVersion}`,
            message: `Versi ${data.channel} terbaru tersedia. Buka menu About & APK Updater untuk mengunduh.`,
            timestampLabel: 'Just now',
            read: false,
            archived: false,
            actionTarget: 'about',
            actionUrl: data.apkDownloadUrl ?? data.releaseUrl,
          };
          return [newItem, ...prev];
        });

        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification(`CHVerse Drops v${data.latestVersion} Tersedia`, {
              body: `Update ${data.channel} terbaru siap diunduh lewat aplikasi.`,
              icon: '/chverse_launcher_master.png',
            });
          } catch {
            // Ignore browser notification restrictions inside iframes
          }
        }
      }
    } catch {
      // Offline or unreachable server; preserve existing state
    } finally {
      setIsCheckingUpdate(false);
    }
  }, [notificationConsent]);

  useEffect(() => {
    if (!autoCheckUpdatesEnabled) return;
    handleCheckUpdates();
    const timer = window.setInterval(handleCheckUpdates, 120_000);
    return () => window.clearInterval(timer);
  }, [autoCheckUpdatesEnabled, handleCheckUpdates]);

  const handleToggleNotificationConsent = () => {
    setNotificationConsent((prev) => {
      const next = !prev;
      if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => undefined);
      }
      return next;
    });
  };

  const handleNavigate = (dest: NavDestination) => {
    if (PRIMARY_TABS.includes(dest)) {
      setBackOrigin(dest);
    } else if (activeDest === 'profile') {
      setBackOrigin('profile');
    } else if (PRIMARY_TABS.includes(activeDest)) {
      setBackOrigin(activeDest);
    }
    setActiveDest(dest);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSecondaryBack = () => {
    const target = activeDest === 'profile' ? 'home' : backOrigin;
    setActiveDest(target === activeDest ? 'home' : target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCycleThemeMode = () => {
    setThemeMode((prev) => (prev === 'light' ? 'dark' : prev === 'dark' ? 'system' : 'light'));
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleCreateTask = (projectId: string, projectName: string, title: string, xp: number) => {
    const newItem: TaskItem = {
      id: `task-${Date.now()}`,
      projectId,
      projectName,
      title,
      xp,
      completed: false,
      dueLabel: 'Custom',
      createdAtUtc: new Date().toISOString(),
    };
    setTasks((prev) => [newItem, ...prev]);
  };

  const handleEditTask = (taskId: string, newTitle: string) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, title: newTitle } : t)));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleAddTrackerEntry = (projectName: string, network: string, notes: string) => {
    const newEntry: TrackerEntry = {
      id: `trk-${Date.now()}`,
      projectId: projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      projectName,
      network,
      status: 'Researching',
      progressPercent: 10,
      endsInLabel: null,
      notes,
      updatedAtUtc: new Date().toISOString(),
    };
    setTrackerEntries((prev) => [newEntry, ...prev]);
  };

  const handleAddProjectToTracker = (project: AirdropProject) => {
    if (trackerEntries.some((e) => e.projectId === project.id)) return;
    const newEntry: TrackerEntry = {
      id: `trk-${Date.now()}`,
      projectId: project.id,
      projectName: project.name,
      network: project.network,
      status: 'Researching',
      progressPercent: 15,
      endsInLabel: project.estimatedDeadline,
      notes: `Added from Explore (${project.provenance})`,
      updatedAtUtc: new Date().toISOString(),
    };
    setTrackerEntries((prev) => [newEntry, ...prev]);
  };

  const handleUpdateTrackerEntry = (id: string, patch: Partial<TrackerEntry>) => {
    setTrackerEntries((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, ...patch, updatedAtUtc: new Date().toISOString() } : e
      )
    );
  };

  const handleDeleteTrackerEntry = (id: string) => {
    setTrackerEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSaveSocialHandle = (platformId: SocialConnectPlatformId, value: string) => {
    setConnectedSocials((prev) => ({
      ...prev,
      [platformId]: value.trim(),
    }));
  };

  const handleResetWorkspace = () => {
    setTasks(DEFAULT_TASKS);
    setTrackerEntries(DEFAULT_TRACKER_ENTRIES);
    setNotifications(DEFAULT_NOTIFICATIONS);
    setConnectedSocials(DEFAULT_CONNECTED_SOCIALS);
    setDemoMode(true);
  };

  const handleInspectUrl = (url: string, label: string) => {
    const check = validateExternalUrl(url);
    if (!check.valid || phishingGuardEnabled) {
      setPhishingUrl({ url, label });
      return;
    }
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  const completedTaskXp = tasks.filter((t) => t.completed).reduce((sum, t) => sum + t.xp, 0);
  const unreadNotifications = notifications.filter((n) => !n.read && !n.archived).length;

  const handleCompleteOnboarding = () => {
    setOnboardingCompleted(true);
    localStorage.setItem(STORAGE_KEYS.onboardingCompleted, JSON.stringify(true));
  };

  if (!onboardingCompleted) {
    return (
      <OnboardingFlow
        themeMode={themeMode}
        onChangeThemeMode={setThemeMode}
        onComplete={handleCompleteOnboarding}
      />
    );
  }

  return (
    <AppShell
      activeDest={activeDest}
      onNavigate={handleNavigate}
      demoMode={demoMode}
      unreadNotifications={unreadNotifications}
      seedId={seedId}
      themeMode={themeMode}
      onCycleThemeMode={handleCycleThemeMode}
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
              demoMode={demoMode}
              projects={DEMO_PROJECTS}
              tasks={tasks}
              trackerEntries={trackerEntries}
              onNavigate={handleNavigate}
              onSelectProject={setSelectedProject}
              onToggleDemoMode={() => setDemoMode((d) => !d)}
            />
          )}

          {activeDest === 'explore' && (
            <ExploreView
              demoMode={demoMode}
              projects={DEMO_PROJECTS}
              onSelectProject={setSelectedProject}
              onToggleDemoMode={() => setDemoMode((d) => !d)}
            />
          )}

          {activeDest === 'chvai' && (
            <ChvAiView projects={DEMO_PROJECTS} onAddTask={handleCreateTask} />
          )}

          {activeDest === 'tasks' && (
            <TasksView
              tasks={tasks}
              projects={DEMO_PROJECTS}
              onToggleTask={handleToggleTask}
              onCreateTask={handleCreateTask}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeDest === 'tracker' && (
            <TrackerView
              entries={trackerEntries}
              onAddEntry={handleAddTrackerEntry}
              onUpdateEntry={handleUpdateTrackerEntry}
              onDeleteEntry={handleDeleteTrackerEntry}
            />
          )}

          {activeDest === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              consentEnabled={notificationConsent}
              onToggleConsent={handleToggleNotificationConsent}
              onMarkAllRead={() =>
                setNotifications((prev) =>
                  prev.map((n) => (!n.archived ? { ...n, read: true } : n))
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
                    n.id === id ? { ...n, archived: !n.archived, read: true } : n
                  )
                )
              }
              onOpenUpdater={() => handleNavigate('about')}
              onBack={handleSecondaryBack}
            />
          )}

          {activeDest === 'rewards' && (
            <RewardsView
              rewards={DEFAULT_REWARDS}
              taskXp={completedTaskXp}
              onBack={handleSecondaryBack}
            />
          )}

          {activeDest === 'profile' && (
            <ProfileView
              trackedCount={trackerEntries.length}
              completedTasks={tasks.filter((t) => t.completed).length}
              projectCount={DEMO_PROJECTS.length}
              unreadNotifications={unreadNotifications}
              connectedSocials={connectedSocials}
              onSaveSocialHandle={handleSaveSocialHandle}
              onNavigate={handleNavigate}
              onBack={handleSecondaryBack}
            />
          )}

          {activeDest === 'settings' && (
            <SettingsView
              themeMode={themeMode}
              onChangeThemeMode={setThemeMode}
              seedId={seedId}
              customHex={seedHex}
              onSelectSeed={(id, hex) => {
                setSeedId(id);
                setSeedHex(hex);
              }}
              shapeDensity={shapeDensity}
              onChangeShapeDensity={setShapeDensity}
              demoMode={demoMode}
              onToggleDemoMode={() => setDemoMode((d) => !d)}
              biometricGuard={biometricGuard}
              onToggleBiometricGuard={() => setBiometricGuard((b) => !b)}
              phishingGuardEnabled={phishingGuardEnabled}
              onTogglePhishingGuard={() => setPhishingGuardEnabled((p) => !p)}
              notificationConsent={notificationConsent}
              onToggleNotificationConsent={handleToggleNotificationConsent}
              autoCheckUpdatesEnabled={autoCheckUpdatesEnabled}
              onToggleAutoCheckUpdates={() => setAutoCheckUpdatesEnabled((u) => !u)}
              onReplayOnboarding={() => {
                setOnboardingCompleted(false);
                localStorage.setItem(STORAGE_KEYS.onboardingCompleted, JSON.stringify(false));
              }}
              onResetWorkspace={handleResetWorkspace}
              onBack={handleSecondaryBack}
            />
          )}

          {activeDest === 'community' && (
            <CommunityView
              onInspectUrl={handleInspectUrl}
              onBack={handleSecondaryBack}
            />
          )}

          {activeDest === 'about' && (
            <AboutView
              updateInfo={updateInfo}
              isCheckingUpdate={isCheckingUpdate}
              onCheckUpdate={handleCheckUpdates}
              onInspectUrl={handleInspectUrl}
              onBack={handleSecondaryBack}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <ProjectDetailSheet
        project={selectedProject}
        isTracked={
          selectedProject !== null &&
          trackerEntries.some((e) => e.projectId === selectedProject.id)
        }
        onClose={() => setSelectedProject(null)}
        onAddToTracker={handleAddProjectToTracker}
        onAddTask={(proj, title, xp) => handleCreateTask(proj.id, proj.name, title, xp)}
        onInspectUrl={handleInspectUrl}
      />

      <PhishingGuardModal
        url={phishingUrl?.url ?? null}
        label={phishingUrl?.label}
        onClose={() => setPhishingUrl(null)}
      />
    </AppShell>
  );
}
