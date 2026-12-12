package com.chversedrops.fsw.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.TrendingUp
import androidx.compose.material.icons.outlined.CheckCircle
import androidx.compose.material.icons.outlined.Explore
import androidx.compose.material.icons.outlined.VerifiedUser
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.Radar
import androidx.compose.material.icons.rounded.SmartToy
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.chversedrops.fsw.R
import com.chversedrops.fsw.core.designsystem.components.CHVerseDynamicMascot
import com.chversedrops.fsw.core.designsystem.components.ChverseGradientButton
import com.chversedrops.fsw.core.designsystem.components.DualScoreInlineSummary
import com.chversedrops.fsw.core.designsystem.components.ProjectAvatarBadge
import com.chversedrops.fsw.core.designsystem.components.ProvenanceInlineTitle
import com.chversedrops.fsw.core.designsystem.components.iconRes
import com.chversedrops.fsw.core.designsystem.theme.ChverseRadius
import com.chversedrops.fsw.core.designsystem.theme.ChverseStatusColors
import com.chversedrops.fsw.core.designsystem.theme.OutfitFontFamily
import com.chversedrops.fsw.domain.model.AirdropProject
import com.chversedrops.fsw.domain.model.CHV_AGENTS_REGISTRY
import com.chversedrops.fsw.domain.model.TaskItem
import com.chversedrops.fsw.domain.model.TrackerEntry

@Composable
fun HomeScreen(
    demoModeEnabled: Boolean,
    projects: List<AirdropProject>,
    tasks: List<TaskItem>,
    trackerEntries: List<TrackerEntry>,
    onToggleDemoMode: () -> Unit,
    onOpenExplore: () -> Unit,
    onOpenChvAi: () -> Unit,
    onOpenTasks: () -> Unit,
    onOpenTracker: () -> Unit,
    onSelectProject: (AirdropProject) -> Unit,
) {
    val completedTasks = tasks.count { it.completed }
    val checklistPct = if (tasks.isEmpty()) 0 else (completedTasks * 100) / tasks.size
    val visibleProjects = if (demoModeEnabled) projects else emptyList()
    val featuredProjects = visibleProjects.take(4)
    val isDark = isSystemInDarkTheme()

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        // Greeting + Bordered Demo Dataset Active Pill (matches Web HomeView.tsx)
        item {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Column {
                    Text(
                        text = "Good morning",
                        style = MaterialTheme.typography.headlineMedium,
                        fontFamily = OutfitFontFamily,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                    Spacer(modifier = Modifier.height(3.dp))
                    Text(
                        text = "Find the best airdrop opportunities with transparent evidence",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }

                Surface(
                    onClick = onToggleDemoMode,
                    shape = CircleShape,
                    color = MaterialTheme.colorScheme.surfaceContainerLowest,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.VerifiedUser,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(15.dp),
                        )
                        Text(
                            text = if (demoModeEnabled) "Demo Dataset Active" else "Live Indexer Offline",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                    }
                }
            }
        }

        // Sky-Blue Gradient Airdrop Radar Hero Card
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(ChverseRadius.card))
                    .background(
                        Brush.linearGradient(
                            listOf(
                                ChverseStatusColors.radarGradientStart,
                                ChverseStatusColors.radarGradientMid,
                                ChverseStatusColors.radarGradientEnd,
                            ),
                        ),
                    )
                    .clickable(onClick = onOpenExplore)
                    .padding(18.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Row(
                        modifier = Modifier.weight(1f),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clip(CircleShape)
                                .background(Color.White.copy(alpha = 0.2f)),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Radar,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(26.dp),
                            )
                        }
                        Column(modifier = Modifier.padding(end = 8.dp)) {
                            Text(
                                text = "Airdrop Radar",
                                color = Color(0xFFCFFAFE),
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Medium,
                            )
                            Text(
                                text = "${visibleProjects.size} ${if (demoModeEnabled) "Sample Opportunities" else "Live Opportunities"}",
                                color = Color.White,
                                fontFamily = OutfitFontFamily,
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Bold,
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "Walletless discovery · Separated Opportunity & Risk scores",
                                color = Color.White.copy(alpha = 0.9f),
                                style = MaterialTheme.typography.bodySmall,
                            )
                        }
                    }

                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(CircleShape)
                            .background(Color.White.copy(alpha = 0.16f)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.ChevronRight,
                            contentDescription = "Open Explore",
                            tint = Color.White,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                }
            }
        }

        // 3 Interactive Metric Tiles (matches Web HomeView.tsx icons + spacing)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                HomeMetricTile(
                    icon = Icons.Outlined.Explore,
                    iconTint = if (isDark) ChverseStatusColors.verifiedDark else ChverseStatusColors.verified,
                    label = "Tracked",
                    value = trackerEntries.size.toString(),
                    onClick = onOpenTracker,
                    modifier = Modifier.weight(1f),
                )
                HomeMetricTile(
                    icon = Icons.Outlined.CheckCircle,
                    iconTint = if (isDark) ChverseStatusColors.estimatedDark else ChverseStatusColors.estimated,
                    label = "Tasks",
                    value = "$completedTasks/${tasks.size}",
                    onClick = onOpenTasks,
                    modifier = Modifier.weight(1f),
                )
                HomeMetricTile(
                    icon = Icons.AutoMirrored.Rounded.TrendingUp,
                    iconTint = if (isDark) ChverseStatusColors.unverifiedDark else ChverseStatusColors.unverified,
                    label = "Checklist",
                    value = "$checklistPct%",
                    onClick = onOpenTasks,
                    modifier = Modifier.weight(1f),
                )
            }
        }

        // Featured Airdrops Header + Disclaimer + See All >
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(modifier = Modifier.weight(1f).padding(end = 8.dp)) {
                    Text(
                        text = "Featured Airdrops",
                        style = MaterialTheme.typography.titleMedium,
                        fontFamily = OutfitFontFamily,
                        fontWeight = FontWeight.Bold,
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = stringResource(id = R.string.score_disclaimer),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .clickable(onClick = onOpenExplore)
                        .padding(horizontal = 6.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    Text(
                        text = "See All",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                    Icon(
                        imageVector = Icons.Rounded.ChevronRight,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(15.dp),
                    )
                }
            }
        }

        if (featuredProjects.isEmpty()) {
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(ChverseRadius.card),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surfaceContainerLowest,
                    ),
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Text(
                            text = "No live indexer connected",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Demo Mode is currently hidden. Enable Demo Mode to inspect isolated sample projects.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Spacer(modifier = Modifier.height(14.dp))
                        ChverseGradientButton(
                            text = "Enable Demo Mode",
                            onClick = onToggleDemoMode,
                            height = 42.dp,
                        )
                    }
                }
            }
        } else {
            items(featuredProjects, key = { it.id }) { project ->
                Card(
                    onClick = { onSelectProject(project) },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(ChverseRadius.card),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surfaceContainerLowest,
                    ),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                    ) {
                        ProjectAvatarBadge(projectId = project.id, projectName = project.name)

                        Column(modifier = Modifier.weight(1f)) {
                            ProvenanceInlineTitle(
                                name = project.name,
                                provenance = project.provenance,
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "${project.category} · ${project.network}",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            DualScoreInlineSummary(
                                opportunityScore = project.opportunityScore,
                                riskScore = project.riskScore,
                            )
                        }

                        Icon(
                            imageVector = Icons.Rounded.ChevronRight,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                }
            }
        }

        // Ask CHVAi · 8 Agents Spotlight Card (matching Web HomeView.tsx)
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(ChverseRadius.card),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surfaceContainerLowest,
                ),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            Brush.linearGradient(
                                listOf(
                                    MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.52f),
                                    MaterialTheme.colorScheme.surfaceContainerLowest,
                                ),
                            ),
                        )
                        .padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = MaterialTheme.colorScheme.surfaceContainerLowest,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            modifier = Modifier.size(60.dp),
                        ) {
                            CHVerseDynamicMascot(
                                animated = true,
                                modifier = Modifier.padding(6.dp),
                                contentDescription = "Official theme-reactive CHVerse mascot",
                            )
                        }
                        Column {
                            Text(
                                text = "Ask CHVAi · 8 Agents",
                                style = MaterialTheme.typography.titleMedium,
                                fontFamily = OutfitFontFamily,
                                fontWeight = FontWeight.Bold,
                            )
                            Text(
                                text = "CHV-Scout · Verify · Pulse · Shield · Guard",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy((-8).dp)) {
                        CHV_AGENTS_REGISTRY.forEach { agent ->
                            Image(
                                painter = painterResource(id = agent.id.iconRes()),
                                contentDescription = agent.name,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier
                                    .size(32.dp)
                                    .clip(CircleShape)
                                    .border(2.dp, MaterialTheme.colorScheme.surfaceContainerLowest, CircleShape),
                            )
                        }
                    }

                    Text(
                        text = "Orkestrasi 8 Agen AI CHVAi memisahkan Observed Facts, Model Estimates, Draft Tasks, dan Missing Data secara transparan lewat Gemini server-side.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )

                    ChverseGradientButton(
                        text = "Open CHVAi",
                        onClick = onOpenChvAi,
                        icon = Icons.Rounded.SmartToy,
                        height = 46.dp,
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }
        }
    }
}

@Composable
private fun HomeMetricTile(
    icon: ImageVector,
    iconTint: Color,
    label: String,
    value: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Surface(
        onClick = onClick,
        modifier = modifier,
        shape = RoundedCornerShape(ChverseRadius.card),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        color = MaterialTheme.colorScheme.surfaceContainerLowest,
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 14.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(5.dp),
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = iconTint,
                    modifier = Modifier.size(14.dp),
                )
                Text(
                    text = label,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Medium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = value,
                fontFamily = OutfitFontFamily,
                fontSize = 23.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface,
            )
        }
    }
}
