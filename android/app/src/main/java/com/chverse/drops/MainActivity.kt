package com.chverse.drops

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Explore
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Layers
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.adaptive.navigationsuite.NavigationSuiteScaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.chverse.drops.core.designsystem.theme.ChverseDropsTheme
import com.chverse.drops.core.designsystem.theme.ChverseSeedPalette
import com.chverse.drops.core.designsystem.theme.ThemeMode
import com.chverse.drops.domain.model.AirdropProject
import com.chverse.drops.domain.model.ConfidenceLevel
import com.chverse.drops.domain.model.DataProvenance
import com.chverse.drops.domain.model.DimensionScore

enum class PrimaryDestination(val label: String, val icon: ImageVector) {
    HOME("Home", Icons.Rounded.Home),
    EXPLORE("Explore", Icons.Rounded.Explore),
    CHVAI("CHVAi", Icons.Rounded.AutoAwesome),
    TASKS("Tasks", Icons.Rounded.CheckCircle),
    TRACKER("Tracker", Icons.Rounded.Layers),
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            var themeMode by rememberSaveable { mutableStateOf(ThemeMode.SYSTEM) }
            var dynamicColor by rememberSaveable { mutableStateOf(true) }
            var seedPalette by rememberSaveable { mutableStateOf(ChverseSeedPalette.AQUA_MINT) }

            ChverseDropsTheme(
                themeMode = themeMode,
                useDynamicMaterialYou = dynamicColor,
                seedPalette = seedPalette,
            ) {
                ChverseAdaptiveShell(
                    themeMode = themeMode,
                    dynamicColor = dynamicColor,
                    onToggleTheme = {
                        themeMode = when (themeMode) {
                            ThemeMode.SYSTEM -> ThemeMode.LIGHT
                            ThemeMode.LIGHT -> ThemeMode.DARK
                            ThemeMode.DARK -> ThemeMode.SYSTEM
                        }
                    },
                    onToggleDynamic = { dynamicColor = !dynamicColor },
                    onSelectSeed = { seedPalette = it },
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ChverseAdaptiveShell(
    themeMode: ThemeMode,
    dynamicColor: Boolean,
    onToggleTheme: () -> Unit,
    onToggleDynamic: () -> Unit,
    onSelectSeed: (ChverseSeedPalette) -> Unit,
) {
    var currentDest by rememberSaveable { mutableStateOf(PrimaryDestination.HOME) }
    val demoProjects = sampleDemoProjects()

    NavigationSuiteScaffold(
        navigationSuiteItems = {
            PrimaryDestination.entries.forEach { dest ->
                item(
                    icon = { Icon(dest.icon, contentDescription = dest.label) },
                    label = { Text(dest.label) },
                    selected = currentDest == dest,
                    onClick = { currentDest = dest },
                )
            }
        },
    ) {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = {
                        Text(
                            text = "CHVerse Drops · ${currentDest.label}",
                            fontWeight = FontWeight.Bold,
                        )
                    },
                    actions = {
                        IconButton(onClick = onToggleTheme) {
                            Icon(
                                imageVector = Icons.Rounded.Palette,
                                contentDescription = "Cycle Theme (${themeMode.name})",
                            )
                        }
                    },
                )
            },
        ) { innerPadding ->
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .padding(horizontal = 16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                item {
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.primaryContainer,
                        ),
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(
                                text = stringResource(R.string.demo_mode_banner),
                                style = MaterialTheme.typography.titleSmall,
                                color = MaterialTheme.colorScheme.onPrimaryContainer,
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = "Android 17 (API 37) Material 3 Expressive · Dynamic Color: ${if (dynamicColor) "Wallpaper" else "Seed Palette"}",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onPrimaryContainer,
                            )
                            Spacer(modifier = Modifier.height(10.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                FilterChip(
                                    selected = dynamicColor,
                                    onClick = onToggleDynamic,
                                    label = { Text("Material You") },
                                )
                                FilterChip(
                                    selected = !dynamicColor,
                                    onClick = {
                                        onToggleDynamic()
                                        onSelectSeed(ChverseSeedPalette.CYAN)
                                    },
                                    label = { Text("CHVerse Seed") },
                                )
                            }
                        }
                    }
                }

                items(demoProjects, key = { it.id }) { project ->
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surfaceContainerLowest,
                        ),
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(
                                text = "${project.provenance.name} · ${project.category} · ${project.network}",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.primary,
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = project.name,
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = project.shortTagline,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            Spacer(modifier = Modifier.height(10.dp))
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                            ) {
                                Text(
                                    text = "Opportunity: ${project.opportunityScore.displayValue()}",
                                    style = MaterialTheme.typography.labelLarge,
                                )
                                Text(
                                    text = "Risk: ${project.riskScore.displayValue()}",
                                    style = MaterialTheme.typography.labelLarge,
                                )
                            }
                        }
                    }
                }

                item {
                    Text(
                        text = stringResource(R.string.score_disclaimer),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(vertical = 8.dp),
                    )
                }
            }
        }
    }
}

private fun sampleDemoProjects(): List<AirdropProject> = listOf(
    AirdropProject(
        id = "nova-network",
        name = "Nova Network",
        shortTagline = "Modular settlement sample record with explainable evidence coverage",
        category = "Layer 1",
        network = "Modular L1",
        provenance = DataProvenance.DEMO,
        checkedAtUtc = "2026-12-11T05:45:00Z",
        totalRaiseDisplay = "$45M (Sample)",
        followersDisplay = "245K+",
        estimatedDeadline = "Est. Q1 2027",
        opportunityScore = DimensionScore(
            value = 84,
            directionNote = "0 = low observed opportunity, 100 = high",
            methodologyVersion = "v1.1-transparent",
            dataCoveragePercent = 86,
            confidenceLevel = ConfidenceLevel.HIGH,
            evidenceLinks = emptyList(),
            lastUpdatedUtc = "2026-12-11T05:45:00Z",
        ),
        riskScore = DimensionScore(
            value = 24,
            directionNote = "0 = lower observed risk, 100 = higher",
            methodologyVersion = "v1.1-transparent",
            dataCoveragePercent = 82,
            confidenceLevel = ConfidenceLevel.MEDIUM,
            evidenceLinks = emptyList(),
            lastUpdatedUtc = "2026-12-11T05:45:00Z",
        ),
    ),
    AirdropProject(
        id = "zenith-mesh",
        name = "Zenith Protocol",
        shortTagline = "Demonstrates Insufficient data guard when coverage is below threshold",
        category = "Cross-chain",
        network = "Arbitrum / Base",
        provenance = DataProvenance.UNVERIFIED,
        checkedAtUtc = "2026-12-09T11:00:00Z",
        totalRaiseDisplay = null,
        followersDisplay = null,
        estimatedDeadline = null,
        opportunityScore = DimensionScore(
            value = null,
            directionNote = "0 = low observed opportunity, 100 = high",
            methodologyVersion = "v1.1-transparent",
            dataCoveragePercent = 28,
            confidenceLevel = ConfidenceLevel.LOW,
            evidenceLinks = emptyList(),
            lastUpdatedUtc = "2026-12-09T11:00:00Z",
        ),
        riskScore = DimensionScore(
            value = null,
            directionNote = "0 = lower observed risk, 100 = higher",
            methodologyVersion = "v1.1-transparent",
            dataCoveragePercent = 22,
            confidenceLevel = ConfidenceLevel.LOW,
            evidenceLinks = emptyList(),
            lastUpdatedUtc = "2026-12-09T11:00:00Z",
        ),
    ),
)
