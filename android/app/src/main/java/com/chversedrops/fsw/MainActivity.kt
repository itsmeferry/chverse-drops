package com.chversedrops.fsw

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.SideEffect
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfo
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.window.core.layout.WindowWidthSizeClass
import com.chversedrops.fsw.core.designsystem.components.ChverseTopAppBar
import com.chversedrops.fsw.core.designsystem.components.FloatingPillNavBar
import com.chversedrops.fsw.core.designsystem.components.TopLevelDestination
import com.chversedrops.fsw.core.designsystem.theme.ChverseDropsTheme
import com.chversedrops.fsw.data.local.UserPreferencesState
import com.chversedrops.fsw.data.update.ApkUpdateInfo
import com.chversedrops.fsw.data.update.ChverseUpdateManager
import com.chversedrops.fsw.domain.model.DEFAULT_REWARDS
import com.chversedrops.fsw.domain.model.NotificationCategory
import com.chversedrops.fsw.domain.model.NotificationItem
import com.chversedrops.fsw.domain.model.TrackerStatus
import com.chversedrops.fsw.ui.onboarding.OnboardingScreen
import com.chversedrops.fsw.ui.screens.AboutScreen
import com.chversedrops.fsw.ui.screens.ChvAiScreen
import com.chversedrops.fsw.ui.screens.CommunityScreen
import com.chversedrops.fsw.ui.screens.ExploreScreen
import com.chversedrops.fsw.ui.screens.HomeScreen
import com.chversedrops.fsw.ui.screens.NotificationsScreen
import com.chversedrops.fsw.ui.screens.ProfileScreen
import com.chversedrops.fsw.ui.screens.ProjectDetailScreen
import com.chversedrops.fsw.ui.screens.RewardsScreen
import com.chversedrops.fsw.ui.screens.SettingsScreen
import com.chversedrops.fsw.ui.screens.TasksScreen
import com.chversedrops.fsw.ui.screens.TrackerScreen
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private enum class SecondaryDestination {
    NONE,
    PROFILE,
    SETTINGS,
    NOTIFICATIONS,
    REWARDS,
    COMMUNITY,
    ABOUT,
}

class MainActivity : ComponentActivity() {
    private var launchOpenUpdater by mutableStateOf(false)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        launchOpenUpdater = intent?.getBooleanExtra(ChverseUpdateManager.EXTRA_OPEN_UPDATER, false) == true
        enableEdgeToEdge()
        val container = (application as? ChverseApp)?.container
            ?: com.chversedrops.fsw.di.AppContainer(applicationContext)

        setContent {
            val prefs by container.preferencesStorage.preferencesFlow.collectAsStateWithLifecycle(
                initialValue = UserPreferencesState(),
            )
            val projects by container.airdropRepository
                .observeProjects(prefs.demoModeEnabled)
                .collectAsStateWithLifecycle(initialValue = emptyList())
            val tasks by container.taskRepository.observeTasks().collectAsStateWithLifecycle(
                initialValue = emptyList(),
            )
            val trackerEntries by container.trackerRepository.observeEntries().collectAsStateWithLifecycle(
                initialValue = emptyList(),
            )
            val scope = rememberCoroutineScope()
            val systemDark = isSystemInDarkTheme()
            val isDarkTheme = when (prefs.themeMode) {
                com.chversedrops.fsw.core.designsystem.theme.ThemeMode.LIGHT -> false
                com.chversedrops.fsw.core.designsystem.theme.ThemeMode.DARK -> true
                com.chversedrops.fsw.core.designsystem.theme.ThemeMode.SYSTEM -> systemDark
            }

            SideEffect {
                val barStyle = if (isDarkTheme) {
                    SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
                } else {
                    SystemBarStyle.light(
                        android.graphics.Color.TRANSPARENT,
                        android.graphics.Color.TRANSPARENT,
                    )
                }
                enableEdgeToEdge(statusBarStyle = barStyle, navigationBarStyle = barStyle)
            }

            ChverseDropsTheme(
                themeMode = prefs.themeMode,
                useDynamicMaterialYou = prefs.useDynamicMaterialYou,
                seedPalette = prefs.seedPalette,
            ) {
                if (!prefs.onboardingCompleted) {
                    OnboardingScreen(
                        themeMode = prefs.themeMode,
                        onSelectThemeMode = { mode ->
                            scope.launch { container.preferencesStorage.setThemeMode(mode) }
                        },
                        onCompleteOnboarding = {
                            scope.launch { container.preferencesStorage.setOnboardingCompleted(true) }
                        },
                    )
                } else {
                    ChverseMainAppShell(
                        prefs = prefs,
                        projects = projects,
                        tasks = tasks,
                        trackerEntries = trackerEntries,
                        launchOpenUpdater = launchOpenUpdater,
                        onConsumeOpenUpdater = { launchOpenUpdater = false },
                        onToggleDemo = { enabled ->
                            scope.launch { container.preferencesStorage.setDemoMode(enabled) }
                        },
                        onSelectThemeMode = { mode ->
                            scope.launch { container.preferencesStorage.setThemeMode(mode) }
                        },
                        onToggleDynamicColor = { enabled ->
                            scope.launch { container.preferencesStorage.setUseDynamicMaterialYou(enabled) }
                        },
                        onSelectSeed = { seed ->
                            scope.launch {
                                container.preferencesStorage.setUseDynamicMaterialYou(false)
                                container.preferencesStorage.setSeedPalette(seed)
                            }
                        },
                        onToggleBiometric = { enabled ->
                            scope.launch { container.preferencesStorage.setBiometricLock(enabled) }
                        },
                        onTogglePhishingGuard = { enabled ->
                            scope.launch { container.preferencesStorage.setPhishingGuard(enabled) }
                        },
                        onToggleAutoCheckUpdates = { enabled ->
                            scope.launch { container.preferencesStorage.setAutoCheckUpdates(enabled) }
                        },
                        onToggleNotifications = { enabled ->
                            scope.launch { container.preferencesStorage.setNotificationsConsent(enabled) }
                        },
                        onSaveNotifications = { updated ->
                            scope.launch { container.preferencesStorage.saveNotifications(updated) }
                        },
                        onSaveSocialHandle = { platformId, handle ->
                            scope.launch { container.preferencesStorage.saveSocialHandle(platformId, handle) }
                        },
                        onResetWorkspace = {
                            scope.launch {
                                container.preferencesStorage.clearSocialsAndResetPrefs()
                                container.preferencesStorage.setDemoMode(true)
                            }
                        },
                        onReplayOnboarding = {
                            scope.launch { container.preferencesStorage.setOnboardingCompleted(false) }
                        },
                        onToggleTask = { id -> container.taskRepository.toggleTask(id) },
                        onAddTask = { projectId, projectName, title, xp ->
                            container.taskRepository.addTask(projectId, projectName, title, xp)
                        },
                        onEditTask = { id, newTitle ->
                            container.taskRepository.editTask(id, newTitle)
                        },
                        onAddDraftTask = { draft ->
                            container.taskRepository.addTask(
                                projectId = draft.projectId,
                                projectName = draft.projectName,
                                title = draft.title,
                                xp = draft.xp,
                            )
                        },
                        onDeleteTask = { id -> container.taskRepository.deleteTask(id) },
                        onAddToTracker = { project -> container.trackerRepository.addFromProject(project) },
                        onAddCustomTrackerEntry = { name, network, notes ->
                            container.trackerRepository.addCustomEntry(name, network, notes)
                        },
                        onUpdateTrackerStatus = { id, status ->
                            container.trackerRepository.updateStatus(id, status)
                        },
                        onUpdateTrackerProgress = { id, pct ->
                            container.trackerRepository.updateProgress(id, pct)
                        },
                        onUpdateTrackerNotes = { id, notes ->
                            container.trackerRepository.updateNotes(id, notes)
                        },
                        onDeleteTrackerEntry = { id ->
                            container.trackerRepository.deleteEntry(id)
                        },
                    )
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        if (intent.getBooleanExtra(ChverseUpdateManager.EXTRA_OPEN_UPDATER, false)) {
            launchOpenUpdater = true
        }
    }
}

@Composable
private fun ChverseMainAppShell(
    prefs: UserPreferencesState,
    projects: List<com.chversedrops.fsw.domain.model.AirdropProject>,
    tasks: List<com.chversedrops.fsw.domain.model.TaskItem>,
    trackerEntries: List<com.chversedrops.fsw.domain.model.TrackerEntry>,
    launchOpenUpdater: Boolean,
    onConsumeOpenUpdater: () -> Unit,
    onToggleDemo: (Boolean) -> Unit,
    onSelectThemeMode: (com.chversedrops.fsw.core.designsystem.theme.ThemeMode) -> Unit,
    onToggleDynamicColor: (Boolean) -> Unit,
    onSelectSeed: (com.chversedrops.fsw.core.designsystem.theme.ChverseSeedPalette) -> Unit,
    onToggleBiometric: (Boolean) -> Unit,
    onTogglePhishingGuard: (Boolean) -> Unit,
    onToggleAutoCheckUpdates: (Boolean) -> Unit,
    onToggleNotifications: (Boolean) -> Unit,
    onSaveNotifications: (List<NotificationItem>) -> Unit,
    onSaveSocialHandle: (String, String) -> Unit,
    onResetWorkspace: () -> Unit,
    onReplayOnboarding: () -> Unit,
    onToggleTask: (String) -> Unit,
    onAddTask: (String, String, String, Int) -> Unit,
    onEditTask: (String, String) -> Unit,
    onAddDraftTask: (com.chversedrops.fsw.domain.model.DraftTaskSuggestion) -> Unit,
    onDeleteTask: (String) -> Unit,
    onAddToTracker: (com.chversedrops.fsw.domain.model.AirdropProject) -> Unit,
    onAddCustomTrackerEntry: (String, String, String) -> Unit,
    onUpdateTrackerStatus: (String, TrackerStatus) -> Unit,
    onUpdateTrackerProgress: (String, Int) -> Unit,
    onUpdateTrackerNotes: (String, String) -> Unit,
    onDeleteTrackerEntry: (String) -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var activeTab by rememberSaveable { mutableStateOf(TopLevelDestination.HOME) }
    var secondaryDest by rememberSaveable { mutableStateOf(SecondaryDestination.NONE) }
    var secondaryOrigin by rememberSaveable { mutableStateOf(SecondaryDestination.NONE) }
    var selectedProjectId by rememberSaveable { mutableStateOf<String?>(null) }

    var updateInfo by remember { mutableStateOf(ApkUpdateInfo()) }
    var isCheckingUpdate by remember { mutableStateOf(false) }

    val notificationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission(),
    ) { }

    LaunchedEffect(prefs.notificationsConsent) {
        if (prefs.notificationsConsent && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
    }

    suspend fun runRealtimeUpdateCheck() {
        if (isCheckingUpdate) return
        isCheckingUpdate = true
        val latest = ChverseUpdateManager.checkLatestRelease()
        updateInfo = latest
        isCheckingUpdate = false

        if (latest.updateAvailable && prefs.notificationsConsent) {
            val notifId = "apk-update-${latest.latestVersion}"
            val alreadyInFeed = prefs.notifications.any { it.id == notifId }
            if (!alreadyInFeed) {
                val updateNotif = NotificationItem(
                    id = notifId,
                    category = NotificationCategory.UPDATES,
                    title = "Update APK Tersedia: v${latest.latestVersion}",
                    message = "Versi ${latest.channelLabel} terbaru tersedia. Ketuk untuk mengunduh & pasang langsung.",
                    timestampLabel = "Just now",
                    read = false,
                    archived = false,
                    openUpdater = true,
                )
                onSaveNotifications(listOf(updateNotif) + prefs.notifications)
                ChverseUpdateManager.postSystemUpdateNotification(context, latest)
            }
        }
    }

    LaunchedEffect(launchOpenUpdater) {
        if (launchOpenUpdater) {
            secondaryDest = SecondaryDestination.ABOUT
            onConsumeOpenUpdater()
        }
    }

    LaunchedEffect(prefs.autoCheckUpdatesEnabled) {
        if (!prefs.autoCheckUpdatesEnabled) return@LaunchedEffect
        while (true) {
            runRealtimeUpdateCheck()
            delay(120_000L)
        }
    }

    val notifications = prefs.notifications
    val unreadCount = notifications.count { !it.read && !it.archived }
    val selectedProject = selectedProjectId?.let { id -> projects.firstOrNull { it.id == id } }
    val widthClass = currentWindowAdaptiveInfo().windowSizeClass.windowWidthSizeClass
    val isExpanded = widthClass != WindowWidthSizeClass.COMPACT

    fun navigateSecondary(target: SecondaryDestination) {
        secondaryOrigin = if (secondaryDest == SecondaryDestination.PROFILE) {
            SecondaryDestination.PROFILE
        } else {
            SecondaryDestination.NONE
        }
        secondaryDest = target
    }

    fun navigateBackFromSecondary() {
        secondaryDest = if (secondaryDest != SecondaryDestination.PROFILE && secondaryOrigin == SecondaryDestination.PROFILE) {
            SecondaryDestination.PROFILE
        } else {
            SecondaryDestination.NONE
        }
        secondaryOrigin = SecondaryDestination.NONE
    }

    BackHandler(
        enabled = selectedProject != null ||
            secondaryDest != SecondaryDestination.NONE ||
            activeTab != TopLevelDestination.HOME,
    ) {
        when {
            selectedProject != null -> selectedProjectId = null
            secondaryDest != SecondaryDestination.NONE -> navigateBackFromSecondary()
            activeTab != TopLevelDestination.HOME -> activeTab = TopLevelDestination.HOME
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    listOf(
                        MaterialTheme.colorScheme.surface,
                        MaterialTheme.colorScheme.surfaceContainerLow,
                    ),
                ),
            ),
    ) {
        if (selectedProject != null) {
            ProjectDetailScreen(
                project = selectedProject,
                isTracked = trackerEntries.any { it.projectId == selectedProject.id },
                onBack = { selectedProjectId = null },
                onAddToTracker = onAddToTracker,
                onAddTask = { proj, title, xp ->
                    onAddTask(proj.id, proj.name, title, xp)
                },
            )
        } else {
            Row(modifier = Modifier.fillMaxSize()) {
                if (isExpanded) {
                    NavigationRail(modifier = Modifier.padding(top = 12.dp)) {
                        TopLevelDestination.entries.forEach { dest ->
                            val isSelected = secondaryDest == SecondaryDestination.NONE && activeTab == dest
                            NavigationRailItem(
                                selected = isSelected,
                                onClick = {
                                    secondaryDest = SecondaryDestination.NONE
                                    secondaryOrigin = SecondaryDestination.NONE
                                    activeTab = dest
                                },
                                icon = {
                                    Icon(
                                        imageVector = if (isSelected) dest.selectedIcon else dest.unselectedIcon,
                                        contentDescription = dest.label,
                                    )
                                },
                                label = { Text(dest.label) },
                            )
                        }
                    }
                }

                Box(modifier = Modifier.weight(1f).fillMaxSize()) {
                    Column(modifier = Modifier.fillMaxSize()) {
                        ChverseTopAppBar(
                            unreadCount = unreadCount,
                            onHomeClick = {
                                secondaryDest = SecondaryDestination.NONE
                                secondaryOrigin = SecondaryDestination.NONE
                                activeTab = TopLevelDestination.HOME
                            },
                            onOpenNotifications = { navigateSecondary(SecondaryDestination.NOTIFICATIONS) },
                            onOpenProfile = { navigateSecondary(SecondaryDestination.PROFILE) },
                        )

                        AnimatedContent(
                            targetState = secondaryDest to activeTab,
                            transitionSpec = {
                                fadeIn(animationSpec = tween(180)) togetherWith
                                    fadeOut(animationSpec = tween(140))
                            },
                            label = "shellContentTransition",
                            modifier = Modifier.weight(1f),
                        ) { (sec, tab) ->
                            when (sec) {
                                SecondaryDestination.PROFILE -> ProfileScreen(
                                    trackedCount = trackerEntries.size,
                                    completedTasks = tasks.count { it.completed },
                                    projectCount = projects.size,
                                    unreadNotifications = unreadCount,
                                    connectedSocials = prefs.connectedSocials,
                                    onSaveSocialHandle = onSaveSocialHandle,
                                    onBack = { navigateBackFromSecondary() },
                                    onOpenSettings = { navigateSecondary(SecondaryDestination.SETTINGS) },
                                    onOpenNotifications = { navigateSecondary(SecondaryDestination.NOTIFICATIONS) },
                                    onOpenRewards = { navigateSecondary(SecondaryDestination.REWARDS) },
                                    onOpenCommunity = { navigateSecondary(SecondaryDestination.COMMUNITY) },
                                    onOpenAbout = { navigateSecondary(SecondaryDestination.ABOUT) },
                                )
                                SecondaryDestination.SETTINGS -> SettingsScreen(
                                    prefs = prefs,
                                    onBack = { navigateBackFromSecondary() },
                                    onSelectThemeMode = onSelectThemeMode,
                                    onToggleDynamicColor = onToggleDynamicColor,
                                    onSelectSeedPalette = onSelectSeed,
                                    onToggleDemoMode = onToggleDemo,
                                    onToggleBiometric = onToggleBiometric,
                                    onTogglePhishingGuard = onTogglePhishingGuard,
                                    onToggleAutoCheckUpdates = onToggleAutoCheckUpdates,
                                    onToggleNotifications = onToggleNotifications,
                                    onReplayOnboarding = {
                                        secondaryDest = SecondaryDestination.NONE
                                        secondaryOrigin = SecondaryDestination.NONE
                                        onReplayOnboarding()
                                    },
                                    onResetWorkspace = onResetWorkspace,
                                )
                                SecondaryDestination.NOTIFICATIONS -> NotificationsScreen(
                                    notifications = notifications,
                                    consentEnabled = prefs.notificationsConsent,
                                    onToggleConsent = onToggleNotifications,
                                    onMarkAllRead = {
                                        onSaveNotifications(
                                            notifications.map { if (!it.archived) it.copy(read = true) else it },
                                        )
                                    },
                                    onClearAll = {
                                        onSaveNotifications(notifications.filter { it.archived })
                                    },
                                    onRemoveNotification = { targetId ->
                                        onSaveNotifications(notifications.filterNot { it.id == targetId })
                                    },
                                    onArchiveNotification = { targetId ->
                                        onSaveNotifications(
                                            notifications.map { n ->
                                                if (n.id == targetId) n.copy(archived = !n.archived, read = true) else n
                                            },
                                        )
                                    },
                                    onOpenUpdater = { navigateSecondary(SecondaryDestination.ABOUT) },
                                    onBack = { navigateBackFromSecondary() },
                                )
                                SecondaryDestination.REWARDS -> RewardsScreen(
                                    rewards = DEFAULT_REWARDS,
                                    taskXp = tasks.filter { it.completed }.sumOf { it.xp },
                                    onBack = { navigateBackFromSecondary() },
                                )
                                SecondaryDestination.COMMUNITY -> CommunityScreen(
                                    phishingGuardEnabled = prefs.phishingGuardEnabled,
                                    onBack = { navigateBackFromSecondary() },
                                )
                                SecondaryDestination.ABOUT -> AboutScreen(
                                    updateInfo = updateInfo,
                                    isCheckingUpdate = isCheckingUpdate,
                                    phishingGuardEnabled = prefs.phishingGuardEnabled,
                                    onCheckUpdate = { scope.launch { runRealtimeUpdateCheck() } },
                                    onBack = { navigateBackFromSecondary() },
                                )
                                SecondaryDestination.NONE -> when (tab) {
                                    TopLevelDestination.HOME -> HomeScreen(
                                        demoModeEnabled = prefs.demoModeEnabled,
                                        projects = projects,
                                        tasks = tasks,
                                        trackerEntries = trackerEntries,
                                        onToggleDemoMode = { onToggleDemo(!prefs.demoModeEnabled) },
                                        onOpenExplore = { activeTab = TopLevelDestination.EXPLORE },
                                        onOpenChvAi = { activeTab = TopLevelDestination.CHVAI },
                                        onOpenTasks = { activeTab = TopLevelDestination.TASKS },
                                        onOpenTracker = { activeTab = TopLevelDestination.TRACKER },
                                        onSelectProject = { selectedProjectId = it.id },
                                    )
                                    TopLevelDestination.EXPLORE -> ExploreScreen(
                                        demoModeEnabled = prefs.demoModeEnabled,
                                        projects = projects,
                                        onToggleDemoMode = { onToggleDemo(!prefs.demoModeEnabled) },
                                        onSelectProject = { selectedProjectId = it.id },
                                    )
                                    TopLevelDestination.CHVAI -> ChvAiScreen(
                                        projects = projects,
                                        onAddDraftTask = onAddDraftTask,
                                    )
                                    TopLevelDestination.TASKS -> TasksScreen(
                                        tasks = tasks,
                                        projects = projects,
                                        onToggleTask = onToggleTask,
                                        onAddTask = { projId, projName, title ->
                                            onAddTask(projId, projName, title, 20)
                                        },
                                        onEditTask = onEditTask,
                                        onDeleteTask = onDeleteTask,
                                    )
                                    TopLevelDestination.TRACKER -> TrackerScreen(
                                        entries = trackerEntries,
                                        onAddEntry = onAddCustomTrackerEntry,
                                        onUpdateStatus = onUpdateTrackerStatus,
                                        onUpdateProgress = onUpdateTrackerProgress,
                                        onUpdateNotes = onUpdateTrackerNotes,
                                        onDeleteEntry = onDeleteTrackerEntry,
                                    )
                                }
                            }
                        }
                    }

                    if (!isExpanded) {
                        FloatingPillNavBar(
                            currentDestination = activeTab,
                            highlightSelection = secondaryDest == SecondaryDestination.NONE,
                            onSelect = { dest ->
                                secondaryDest = SecondaryDestination.NONE
                                secondaryOrigin = SecondaryDestination.NONE
                                activeTab = dest
                            },
                            modifier = Modifier.align(Alignment.BottomCenter),
                        )
                    }
                }
            }
        }
    }
}
