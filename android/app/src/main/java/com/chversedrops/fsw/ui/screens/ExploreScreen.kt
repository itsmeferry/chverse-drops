package com.chversedrops.fsw.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.chversedrops.fsw.R
import com.chversedrops.fsw.core.designsystem.components.ChverseFilterPill
import com.chversedrops.fsw.core.designsystem.components.ChverseGradientButton
import com.chversedrops.fsw.core.designsystem.components.DualScoreInlineSummary
import com.chversedrops.fsw.core.designsystem.components.ProjectAvatarBadge
import com.chversedrops.fsw.core.designsystem.components.ProvenanceInlineTitle
import com.chversedrops.fsw.core.designsystem.theme.ChverseRadius
import com.chversedrops.fsw.core.designsystem.theme.OutfitFontFamily
import com.chversedrops.fsw.domain.model.AirdropProject

private enum class ExploreSortOption(val label: String) {
    OPPORTUNITY("Highest Opportunity"),
    RISK("Lowest Risk"),
    NAME("Alphabetical"),
}

private data class ExploreFilterItem(
    val key: String,
    val label: String,
)

private val EXPLORE_FILTER_OPTIONS = listOf(
    ExploreFilterItem("ALL", "All"),
    ExploreFilterItem("VERIFIED", "Verified"),
    ExploreFilterItem("ESTIMATED", "Estimated"),
    ExploreFilterItem("DEMO", "Demo"),
    ExploreFilterItem("UNVERIFIED", "Unverified"),
    ExploreFilterItem("STALE", "Stale"),
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ExploreScreen(
    demoModeEnabled: Boolean,
    projects: List<AirdropProject>,
    onToggleDemoMode: () -> Unit,
    onSelectProject: (AirdropProject) -> Unit,
) {
    var searchQuery by rememberSaveable { mutableStateOf("") }
    var selectedFilter by rememberSaveable { mutableStateOf("ALL") }
    var sortOption by rememberSaveable { mutableStateOf(ExploreSortOption.OPPORTUNITY) }
    var sortMenuExpanded by remember { mutableStateOf(false) }

    val filtered = if (!demoModeEnabled) {
        emptyList()
    } else {
        projects
            .filter { project ->
                val matchesProv = selectedFilter == "ALL" || project.provenance.name == selectedFilter
                val q = searchQuery.trim()
                val matchesQuery = q.isEmpty() ||
                    project.name.contains(q, ignoreCase = true) ||
                    project.network.contains(q, ignoreCase = true) ||
                    project.category.contains(q, ignoreCase = true) ||
                    project.shortTagline.contains(q, ignoreCase = true)
                matchesProv && matchesQuery
            }
            .let { list ->
                when (sortOption) {
                    ExploreSortOption.OPPORTUNITY -> list.sortedByDescending { it.opportunityScore.value ?: -1 }
                    ExploreSortOption.RISK -> list.sortedBy { it.riskScore.value ?: 999 }
                    ExploreSortOption.NAME -> list.sortedBy { it.name.lowercase() }
                }
            }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 108.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Text(
                    text = "Explore Airdrops",
                    style = MaterialTheme.typography.headlineSmall,
                    fontFamily = OutfitFontFamily,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    text = stringResource(id = R.string.score_disclaimer),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Rounded.Search,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.size(18.dp),
                        )
                    },
                    placeholder = {
                        Text(
                            text = "Search projects or keywords...",
                            style = MaterialTheme.typography.bodyMedium,
                        )
                    },
                    singleLine = true,
                    shape = CircleShape,
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = MaterialTheme.colorScheme.surfaceContainerLowest,
                        unfocusedContainerColor = MaterialTheme.colorScheme.surfaceContainerLowest,
                        focusedBorderColor = MaterialTheme.colorScheme.primary,
                        unfocusedBorderColor = MaterialTheme.colorScheme.outlineVariant,
                    ),
                    modifier = Modifier.fillMaxWidth(),
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = "${filtered.size} projects",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )

                    Column {
                        Surface(
                            onClick = { sortMenuExpanded = true },
                            shape = CircleShape,
                            color = MaterialTheme.colorScheme.surfaceContainerLowest,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(7.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Tune,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(16.dp),
                                )
                                Text(
                                    text = "Sort: ${sortOption.label}",
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.SemiBold,
                                )
                            }
                        }
                        DropdownMenu(
                            expanded = sortMenuExpanded,
                            onDismissRequest = { sortMenuExpanded = false },
                        ) {
                            ExploreSortOption.entries.forEach { opt ->
                                DropdownMenuItem(
                                    text = { Text(opt.label) },
                                    onClick = {
                                        sortOption = opt
                                        sortMenuExpanded = false
                                    },
                                )
                            }
                        }
                    }
                }
            }
        }

        item {
            FlowRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                EXPLORE_FILTER_OPTIONS.forEach { opt ->
                    ChverseFilterPill(
                        label = opt.label,
                        selected = selectedFilter == opt.key,
                        onClick = { selectedFilter = opt.key },
                    )
                }
            }
        }

        if (!demoModeEnabled || filtered.isEmpty()) {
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
                            text = if (!demoModeEnabled) "Live Indexer Offline" else "No Matching Projects",
                            style = MaterialTheme.typography.titleSmall,
                            fontFamily = OutfitFontFamily,
                            fontWeight = FontWeight.Bold,
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = if (!demoModeEnabled) {
                                "Demo Mode is turned off. Enable Demo Mode to inspect the 5 sample provenance states."
                            } else {
                                "Clear your active search query or provenance filter to restore all sample entries."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center,
                        )
                        Spacer(modifier = Modifier.height(14.dp))
                        ChverseGradientButton(
                            text = if (!demoModeEnabled) "Enable Demo Mode" else "Reset Filters",
                            onClick = {
                                if (!demoModeEnabled) {
                                    onToggleDemoMode()
                                } else {
                                    searchQuery = ""
                                    selectedFilter = "ALL"
                                }
                            },
                        )
                    }
                }
            }
        } else {
            items(filtered, key = { it.id }) { project ->
                Card(
                    onClick = { onSelectProject(project) },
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
                            .padding(16.dp),
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.Top,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            ProjectAvatarBadge(
                                projectId = project.id,
                                projectName = project.name,
                                size = 46.dp,
                            )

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
                            }

                            Icon(
                                imageVector = Icons.Rounded.ChevronRight,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(top = 4.dp),
                            )
                        }

                        Spacer(modifier = Modifier.height(10.dp))
                        Text(
                            text = project.shortTagline,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                        )

                        Spacer(modifier = Modifier.height(12.dp))
                        HorizontalDivider(
                            thickness = 1.dp,
                            color = MaterialTheme.colorScheme.outlineVariant,
                        )
                        Spacer(modifier = Modifier.height(10.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            DualScoreInlineSummary(
                                opportunityScore = project.opportunityScore,
                                riskScore = project.riskScore,
                            )
                            Text(
                                text = project.checkedAtUtc ?: "Unchecked",
                                style = MaterialTheme.typography.labelSmall,
                                fontFamily = FontFamily.Monospace,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                }
            }
        }
    }
}
