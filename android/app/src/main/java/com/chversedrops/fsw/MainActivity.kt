package com.chversedrops.fsw

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.adaptive.currentWindowAdaptiveInfo
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.window.core.layout.WindowWidthSizeClass
import com.chversedrops.fsw.core.designsystem.components.FloatingPillNavBar
import com.chversedrops.fsw.core.designsystem.components.TopLevelDestination
import com.chversedrops.fsw.core.designsystem.theme.ChverseDropsTheme
import com.chversedrops.fsw.data.local.UserPreferencesState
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
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val container = (application as? com.chversedrops.fsw.ChverseApp)?.container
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
                            scope.launch { container.preferencesStorage.setSeedPalette(seed) }
                        },
                        onToggleBiometric = { enabled ->
                            scope.launch { container.preferencesStorage.setBiometricLock(enabled) }
                        },
                        onToggleNotifications = { enabled ->
                            scope.launch { container.preferencesStorage.setNotificationsConsent(enabled) }
                        },
                        onReplayOnboarding = {
                            scope.launch { container.preferencesStorage.setOnboardingCompleted(false) }
                        },
                        onToggleTask = { id -> container.taskRepository.toggleTask(id) },
                        onAddTask = { title ->
                            container.taskRepository.addTask("custom", "Custom Research", title, 20)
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
                        onUpdateTrackerProgress = { id, pct ->
                            container.trackerRepository.updateProgress(id, pct)
                        },
                    )
                }
            }
        }
    }
}

@Composable
private fun ChverseMainAppShell(
    prefs: UserPreferencesState,
    projects: List<com.chversedrops.fsw.domain.model.AirdropProject>,
    tasks: List<com.chversedrops.fsw.domain.model.TaskItem>,
    trackerEntries: List<com.chversedrops.fsw.domain.model.TrackerEntry>,
    onToggleDemo: (Boolean) -> Unit,
    onSelectThemeMode: (com.chversedrops.fsw.core.designsystem.theme.ThemeMode) -> Unit,
    onToggleDynamicColor: (Boolean) -> Unit,
    onSelectSeed: (com.chversedrops.fsw.core.designsystem.theme.ChverseSeedPalette) -> Unit,
    onToggleBiometric: (Boolean) -> Unit,
    onToggleNotifications: (Boolean) -> Unit,
    onReplayOnboarding: () -> Unit,
    onToggleTask: (String) -> Unit,
    onAddTask: (String) -> Unit,
    onAddDraftTask: (com.chversedrops.fsw.domain.model.DraftTaskSuggestion) -> Unit,
    onDeleteTask: (String) -> Unit,
    onAddToTracker: (com.chversedrops.fsw.domain.model.AirdropProject) -> Unit,
    onUpdateTrackerProgress: (String, Int) -> Unit,
) {
    var activeTab by rememberSaveable { mutableStateOf(TopLevelDestination.HOME) }
    var secondaryDest by rememberSaveable { mutableStateOf(SecondaryDestination.NONE) }
    var selectedProjectId by rememberSaveable { mutableStateOf<String?>(null) }

    val selectedProject = selectedProjectId?.let { id -> projects.firstOrNull { it.id == id } }
    val widthClass = currentWindowAdaptiveInfo().windowSizeClass.windowWidthSizeClass
    val isExpanded = widthClass != WindowWidthSizeClass.COMPACT

    Surface(modifier = Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.surface) {
        when {
            selectedProject != null -> {
                ProjectDetailScreen(
                    project = selectedProject,
                    isTracked = trackerEntries.any { it.projectId == selectedProject.id },
                    onBack = { selectedProjectId = null },
                    onAddToTracker = onAddToTracker,
                )
            }
            secondaryDest == SecondaryDestination.PROFILE -> {
                ProfileScreen(
                    trackedCount = trackerEntries.size,
                    completedTasks = tasks.count { it.completed },
                    onBack = { secondaryDest = SecondaryDestination.NONE },
                    onOpenSettings = { secondaryDest = SecondaryDestination.SETTINGS },
                    onOpenRewards = { secondaryDest = SecondaryDestination.REWARDS },
                    onOpenCommunity = { secondaryDest = SecondaryDestination.COMMUNITY },
                    onOpenAbout = { secondaryDest = SecondaryDestination.ABOUT },
                    onReplayOnboarding = {
                        secondaryDest = SecondaryDestination.NONE
                        onReplayOnboarding()
                    },
                )
            }
            secondaryDest == SecondaryDestination.SETTINGS -> {
                SettingsScreen(
                    prefs = prefs,
                    onBack = { secondaryDest = SecondaryDestination.NONE },
                    onSelectThemeMode = onSelectThemeMode,
                    onToggleDynamicColor = onToggleDynamicColor,
                    onSelectSeedPalette = onSelectSeed,
                    onToggleDemoMode = onToggleDemo,
                    onToggleBiometric = onToggleBiometric,
                    onToggleNotifications = onToggleNotifications,
                    onReplayOnboardingDebug = onReplayOnboarding,
                )
            }
            secondaryDest == SecondaryDestination.NOTIFICATIONS -> {
                NotificationsScreen(
                    consentEnabled = prefs.notificationsConsent,
                    onBack = { secondaryDest = SecondaryDestination.NONE },
                )
            }
            secondaryDest == SecondaryDestination.REWARDS -> {
                RewardsScreen(
                    totalXp = tasks.filter { it.completed }.sumOf { it.xp },
                    onBack = { secondaryDest = SecondaryDestination.NONE },
                )
            }
            secondaryDest == SecondaryDestination.COMMUNITY -> {
                CommunityScreen(onBack = { secondaryDest = SecondaryDestination.NONE })
            }
            secondaryDest == SecondaryDestination.ABOUT -> {
                AboutScreen(onBack = { secondaryDest = SecondaryDestination.NONE })
            }
            else -> {
                Row(modifier = Modifier.fillMaxSize()) {
                    if (isExpanded) {
                        NavigationRail(modifier = Modifier.padding(top = 12.dp)) {
                            TopLevelDestination.entries.forEach { dest ->
                                val isSelected = activeTab == dest
                                NavigationRailItem(
                                    selected = isSelected,
                                    onClick = { activeTab = dest },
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
                        when (activeTab) {
                            TopLevelDestination.HOME -> HomeScreen(
                                demoModeEnabled = prefs.demoModeEnabled,
                                projects = projects,
                                tasks = tasks,
                                trackerEntries = trackerEntries,
                                onToggleDemoMode = { onToggleDemo(!prefs.demoModeEnabled) },
                                onOpenExplore = { activeTab = TopLevelDestination.EXPLORE },
                                onOpenChvAi = { activeTab = TopLevelDestination.CHVAI },
                                onOpenNotifications = { secondaryDest = SecondaryDestination.NOTIFICATIONS },
                                onOpenProfile = { secondaryDest = SecondaryDestination.PROFILE },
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
                                onToggleTask = onToggleTask,
                                onAddTask = onAddTask,
                                onDeleteTask = onDeleteTask,
                            )
                            TopLevelDestination.TRACKER -> TrackerScreen(
                                entries = trackerEntries,
                                onUpdateProgress = onUpdateTrackerProgress,
                            )
                        }

                        if (!isExpanded) {
                            FloatingPillNavBar(
                                currentDestination = activeTab,
                                onSelect = { activeTab = it },
                                modifier = Modifier.align(Alignment.BottomCenter),
                            )
                        }
                    }
                }
            }
        }
    }
}
