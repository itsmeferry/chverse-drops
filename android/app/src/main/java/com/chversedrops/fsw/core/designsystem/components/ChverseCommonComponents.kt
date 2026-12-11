package com.chversedrops.fsw.core.designsystem.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Eco
import androidx.compose.material.icons.rounded.Hub
import androidx.compose.material.icons.rounded.Layers
import androidx.compose.material.icons.rounded.Memory
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.chversedrops.fsw.R
import com.chversedrops.fsw.core.common.UrlPhishingGuard
import com.chversedrops.fsw.core.designsystem.theme.ChverseRadius
import com.chversedrops.fsw.core.designsystem.theme.ChverseStatusColors
import com.chversedrops.fsw.domain.model.DataProvenance
import com.chversedrops.fsw.domain.model.DimensionScore

@Composable
fun ChverseTopAppBar(
    unreadCount: Int,
    onOpenNotifications: () -> Unit,
    onOpenProfile: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        color = MaterialTheme.colorScheme.surface.copy(alpha = 0.94f),
        tonalElevation = 1.dp,
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = Color(0xFF160F80),
                    modifier = Modifier.size(34.dp),
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.chverse_foreground),
                        contentDescription = "CHVerse Drops icon",
                        modifier = Modifier.padding(4.dp),
                    )
                }
                Text(
                    text = "CHVerse Drops",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                IconButton(onClick = onOpenNotifications) {
                    Box {
                        Icon(
                            imageVector = Icons.Rounded.Notifications,
                            contentDescription = "Notifications",
                        )
                        if (unreadCount > 0) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .size(9.dp)
                                    .clip(CircleShape)
                                    .background(MaterialTheme.colorScheme.primary)
                                    .border(1.5.dp, MaterialTheme.colorScheme.surface, CircleShape),
                            )
                        }
                    }
                }

                IconButton(onClick = onOpenProfile) {
                    Surface(
                        shape = CircleShape,
                        color = MaterialTheme.colorScheme.primaryContainer,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        modifier = Modifier.size(34.dp),
                    ) {
                        Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(3.dp)) {
                            CHVerseDynamicMascot(
                                modifier = Modifier.size(28.dp),
                                contentDescription = "Profile",
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ProjectAvatarBadge(
    projectId: String,
    projectName: String,
    size: Dp = 44.dp,
    modifier: Modifier = Modifier,
) {
    val gradient = when (projectId) {
        "nova-network" -> Brush.linearGradient(listOf(Color(0xFF0B3B8C), Color(0xFF0284C7)))
        "orbit-layer" -> Brush.linearGradient(listOf(Color(0xFF6D28D9), Color(0xFFA855F7)))
        "mintforge-rwa" -> Brush.linearGradient(listOf(Color(0xFF059669), Color(0xFF10B981)))
        "zenith-mesh" -> Brush.linearGradient(listOf(Color(0xFF1D4ED8), Color(0xFF3B82F6)))
        "aether-depin" -> Brush.linearGradient(listOf(Color(0xFF0891B2), Color(0xFF6366F1)))
        else -> Brush.linearGradient(listOf(Color(0xFF0F766E), Color(0xFF14B8A6)))
    }

    Box(
        modifier = modifier
            .size(size)
            .clip(CircleShape)
            .background(gradient),
        contentAlignment = Alignment.Center,
    ) {
        when (projectId) {
            "nova-network" -> Text(
                text = "N",
                color = Color.White,
                fontWeight = FontWeight.ExtraBold,
                fontSize = (size.value * 0.44f).sp,
            )
            "orbit-layer" -> Icon(
                imageVector = Icons.Rounded.Hub,
                contentDescription = projectName,
                tint = Color.White,
                modifier = Modifier.size(size * 0.5f),
            )
            "mintforge-rwa" -> Icon(
                imageVector = Icons.Rounded.Eco,
                contentDescription = projectName,
                tint = Color.White,
                modifier = Modifier.size(size * 0.5f),
            )
            "zenith-mesh" -> Icon(
                imageVector = Icons.Rounded.Layers,
                contentDescription = projectName,
                tint = Color.White,
                modifier = Modifier.size(size * 0.5f),
            )
            else -> Icon(
                imageVector = Icons.Rounded.Memory,
                contentDescription = projectName,
                tint = Color.White,
                modifier = Modifier.size(size * 0.5f),
            )
        }
    }
}

@Composable
fun ProvenanceBadge(
    provenance: DataProvenance,
    modifier: Modifier = Modifier,
) {
    val (bg, fg) = when (provenance) {
        DataProvenance.VERIFIED -> ChverseStatusColors.verifiedContainer to ChverseStatusColors.verified
        DataProvenance.ESTIMATED -> ChverseStatusColors.estimatedContainer to ChverseStatusColors.estimated
        DataProvenance.DEMO -> ChverseStatusColors.demoContainer to ChverseStatusColors.demo
        DataProvenance.UNVERIFIED -> ChverseStatusColors.unverifiedContainer to ChverseStatusColors.unverified
        DataProvenance.STALE -> ChverseStatusColors.staleContainer to ChverseStatusColors.stale
    }

    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(ChverseRadius.chip),
        color = bg,
    ) {
        Text(
            text = provenance.name,
            color = fg,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
        )
    }
}

@Composable
fun DualScoreRow(
    opportunityScore: DimensionScore,
    riskScore: DimensionScore,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        ScoreDimensionCard(
            title = "Opportunity",
            score = opportunityScore,
            accent = ChverseStatusColors.verified,
            modifier = Modifier.weight(1f),
        )
        ScoreDimensionCard(
            title = "Observed Risk",
            score = riskScore,
            accent = ChverseStatusColors.stale,
            modifier = Modifier.weight(1f),
        )
    }
}

@Composable
private fun ScoreDimensionCard(
    title: String,
    score: DimensionScore,
    accent: Color,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow,
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(
                text = title,
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = score.displayValue(),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                color = accent,
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = "${score.dataCoveragePercent}% cov · ${score.confidenceLevel.name}",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

@Composable
fun PhishingGuardDialog(
    url: String,
    label: String,
    onDismiss: () -> Unit,
    onConfirmOpen: (String) -> Unit,
) {
    val result = UrlPhishingGuard.inspect(url)

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(text = "External Link Security Check") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = label,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.SemiBold,
                )
                Text(
                    text = "Host: ${result.host}",
                    style = MaterialTheme.typography.bodySmall,
                )
                Text(
                    text = result.warningMessage,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        },
        confirmButton = {
            if (result.isAllowed) {
                Button(onClick = { onConfirmOpen(url) }) {
                    Text("Open Verified Link")
                }
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Stay in App")
            }
        },
    )
}
