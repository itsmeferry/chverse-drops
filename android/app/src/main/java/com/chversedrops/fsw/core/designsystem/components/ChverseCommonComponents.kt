package com.chversedrops.fsw.core.designsystem.components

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
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.rounded.Eco
import androidx.compose.material.icons.rounded.Hub
import androidx.compose.material.icons.rounded.Layers
import androidx.compose.material.icons.rounded.Memory
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.chversedrops.fsw.R
import com.chversedrops.fsw.core.common.UrlPhishingGuard
import com.chversedrops.fsw.core.designsystem.theme.ChverseRadius
import com.chversedrops.fsw.core.designsystem.theme.ChverseStatusColors
import com.chversedrops.fsw.core.designsystem.theme.OutfitFontFamily
import com.chversedrops.fsw.core.designsystem.theme.provenanceToneColor
import com.chversedrops.fsw.domain.model.DataProvenance
import com.chversedrops.fsw.domain.model.DimensionScore

@Composable
fun ChverseTopAppBar(
    unreadCount: Int,
    onHomeClick: () -> Unit = {},
    onOpenNotifications: () -> Unit,
    onOpenProfile: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(MaterialTheme.colorScheme.surfaceContainerLowest.copy(alpha = 0.92f)),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .windowInsetsPadding(
                    WindowInsets.safeDrawing.only(WindowInsetsSides.Top + WindowInsetsSides.Horizontal),
                )
                .padding(horizontal = 16.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .clickable(onClick = onHomeClick)
                    .padding(vertical = 2.dp, horizontal = 2.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Image(
                    painter = painterResource(id = R.drawable.chverse_launcher_master),
                    contentDescription = "CHVerse Drops icon",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .size(32.dp)
                        .clip(RoundedCornerShape(10.dp)),
                )
                Text(
                    text = "CHVerse Drops",
                    style = MaterialTheme.typography.titleMedium,
                    fontFamily = OutfitFontFamily,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface,
                )
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                IconButton(
                    onClick = onOpenNotifications,
                    modifier = Modifier.size(40.dp),
                ) {
                    Box {
                        Icon(
                            imageVector = Icons.Outlined.Notifications,
                            contentDescription = "Notifications",
                            tint = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.size(21.dp),
                        )
                        if (unreadCount > 0) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .size(8.dp)
                                    .clip(CircleShape)
                                    .background(MaterialTheme.colorScheme.primary)
                                    .border(1.5.dp, MaterialTheme.colorScheme.surfaceContainerLowest, CircleShape),
                            )
                        }
                    }
                }

                IconButton(
                    onClick = onOpenProfile,
                    modifier = Modifier.size(40.dp),
                ) {
                    ProfileMascotAvatar(
                        size = 32.dp,
                        innerPadding = 4.dp,
                        contentDescription = "Profile",
                    )
                }
            }
        }
        HorizontalDivider(
            thickness = 1.dp,
            color = MaterialTheme.colorScheme.outlineVariant,
        )
    }
}

@Composable
fun SecondaryBackBar(
    title: String,
    subtitle: String? = null,
    onBack: (() -> Unit)? = null,
    rightSlot: (@Composable () -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            if (onBack != null) {
                Surface(
                    onClick = onBack,
                    shape = CircleShape,
                    color = MaterialTheme.colorScheme.surfaceContainerLowest,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    shadowElevation = 1.dp,
                    modifier = Modifier
                        .padding(top = 2.dp)
                        .size(40.dp),
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = "Go back",
                            tint = MaterialTheme.colorScheme.onSurface,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                }
            }

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.headlineSmall,
                    fontFamily = OutfitFontFamily,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface,
                )
                if (!subtitle.isNullOrBlank()) {
                    Spacer(modifier = Modifier.height(3.dp))
                    Text(
                        text = subtitle,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }

            if (rightSlot != null && subtitle.isNullOrBlank()) {
                rightSlot()
            }
        }
        if (rightSlot != null && !subtitle.isNullOrBlank()) {
            rightSlot()
        }
    }
}

@Composable
fun ChverseFilterPill(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    leadingContent: (@Composable () -> Unit)? = null,
) {
    val bgColor = if (selected) {
        MaterialTheme.colorScheme.primary
    } else {
        MaterialTheme.colorScheme.surfaceContainerLowest
    }
    val borderColor = if (selected) {
        MaterialTheme.colorScheme.primary
    } else {
        MaterialTheme.colorScheme.outlineVariant
    }
    val textColor = if (selected) {
        MaterialTheme.colorScheme.onPrimary
    } else {
        MaterialTheme.colorScheme.onSurfaceVariant
    }

    Surface(
        onClick = onClick,
        modifier = modifier,
        shape = CircleShape,
        color = bgColor,
        border = BorderStroke(1.dp, borderColor),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 15.dp, vertical = 9.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            if (leadingContent != null) {
                leadingContent()
            }
            Text(
                text = label,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.SemiBold,
                color = textColor,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
fun ChverseGradientButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    height: Dp = 44.dp,
    icon: ImageVector? = null,
    contentPadding: PaddingValues = PaddingValues(horizontal = 18.dp),
) {
    val brush = Brush.horizontalGradient(
        colors = listOf(
            ChverseStatusColors.ctaGradientStart,
            ChverseStatusColors.ctaGradientEnd,
        ),
    )
    Box(
        modifier = modifier
            .height(height)
            .alpha(if (enabled) 1f else 0.45f)
            .clip(CircleShape)
            .background(brush)
            .clickable(enabled = enabled, role = Role.Button, onClick = onClick)
            .padding(contentPadding),
        contentAlignment = Alignment.Center,
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(7.dp),
        ) {
            if (icon != null) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(16.dp),
                )
            }
            Text(
                text = text,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.SemiBold,
                color = Color.White,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
fun ProvenanceInlineTitle(
    name: String,
    provenance: DataProvenance,
    isHeading: Boolean = false,
    modifier: Modifier = Modifier,
) {
    val toneColor = provenanceToneColor(provenance, isSystemInDarkTheme())
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(7.dp),
    ) {
        Text(
            text = name,
            style = if (isHeading) MaterialTheme.typography.headlineSmall else MaterialTheme.typography.titleSmall,
            fontFamily = OutfitFontFamily,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
        Text(
            text = "·",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Text(
            text = provenance.name,
            style = MaterialTheme.typography.labelSmall,
            fontFamily = FontFamily.Monospace,
            fontWeight = FontWeight.Bold,
            color = toneColor,
        )
    }
}

@Composable
fun DualScoreInlineSummary(
    opportunityScore: DimensionScore,
    riskScore: DimensionScore,
    modifier: Modifier = Modifier,
) {
    val isDark = isSystemInDarkTheme()
    val oppColor = if (isDark) ChverseStatusColors.verifiedDark else ChverseStatusColors.verified
    val riskColor = if (isDark) ChverseStatusColors.staleDark else ChverseStatusColors.stale

    Row(
        modifier = modifier,
        horizontalArrangement = Arrangement.spacedBy(16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                text = "Opportunity",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(
                text = opportunityScore.displayValue(),
                style = MaterialTheme.typography.bodySmall,
                fontFamily = FontFamily.Monospace,
                fontWeight = FontWeight.Bold,
                color = oppColor,
            )
        }
        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                text = "Risk",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(
                text = riskScore.displayValue(),
                style = MaterialTheme.typography.bodySmall,
                fontFamily = FontFamily.Monospace,
                fontWeight = FontWeight.Bold,
                color = riskColor,
            )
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
                fontFamily = OutfitFontFamily,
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
            fontFamily = FontFamily.Monospace,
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
    val isDark = isSystemInDarkTheme()
    val oppColor = if (isDark) ChverseStatusColors.verifiedDark else ChverseStatusColors.verified
    val riskColor = if (isDark) ChverseStatusColors.staleDark else ChverseStatusColors.stale
    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        ScoreDimensionCard(
            title = "Opportunity Score (${opportunityScore.dataCoveragePercent}% cov)",
            score = opportunityScore,
            accent = oppColor,
            modifier = Modifier.weight(1f),
        )
        ScoreDimensionCard(
            title = "Observed Risk (${riskScore.confidenceLevel.name})",
            score = riskScore,
            accent = riskColor,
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
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Text(
                text = title,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = score.value?.let { "$it / 100" } ?: "Insufficient data",
                style = MaterialTheme.typography.titleLarge,
                fontFamily = OutfitFontFamily,
                fontWeight = FontWeight.Bold,
                color = accent,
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
