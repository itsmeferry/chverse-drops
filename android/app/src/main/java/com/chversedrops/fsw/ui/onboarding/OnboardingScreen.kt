package com.chversedrops.fsw.ui.onboarding

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.chversedrops.fsw.core.designsystem.components.AppearanceVisualPicker
import com.chversedrops.fsw.core.designsystem.components.CHVerseDynamicMascot
import com.chversedrops.fsw.core.designsystem.components.iconRes
import com.chversedrops.fsw.core.designsystem.theme.ChverseStatusColors
import com.chversedrops.fsw.core.designsystem.theme.OutfitFontFamily
import com.chversedrops.fsw.core.designsystem.theme.ThemeMode
import com.chversedrops.fsw.domain.model.CHV_AGENTS_REGISTRY
import kotlin.math.cos
import kotlin.math.sin
import kotlinx.coroutines.launch

private data class OnboardingStage(
    val stepIndex: Int,
    val title: String,
    val subtitle: String,
    val footnote: String,
    val ctaLabel: String,
    val dotIndex: Int?,
)

private val ONBOARDING_STAGES = listOf(
    OnboardingStage(
        stepIndex = 1,
        title = "CHVerse Drops",
        subtitle = "Your Multi-Agent Airdrop Intelligence Companion.",
        footnote = "Material You Adaptive Engine · Walletless Research Architecture",
        ctaLabel = "Continue",
        dotIndex = null,
    ),
    OnboardingStage(
        stepIndex = 2,
        title = "Discover The Best Airdrops",
        subtitle = "Find the most legit and promising airdrop opportunities in Web3 world.",
        footnote = "5 explicit provenance labels: VERIFIED · ESTIMATED · DEMO · UNVERIFIED · STALE",
        ctaLabel = "Next",
        dotIndex = 0,
    ),
    OnboardingStage(
        stepIndex = 3,
        title = "Powered by 8 CHVAi Agents",
        subtitle = "CHV-Scout, Verify, Pulse, Shield, Flow, Track, Guard & CHV-Core collaborate transparently.",
        footnote = "Separates Observed Facts, Model Estimates & Missing Data clearly",
        ctaLabel = "Next",
        dotIndex = 1,
    ),
    OnboardingStage(
        stepIndex = 4,
        title = "Track & Manage Your Tasks",
        subtitle = "Stay organized with smart tasks and activity tracker.",
        footnote = "Editable manual checklists with zero fake auto-farming promises",
        ctaLabel = "Next",
        dotIndex = 2,
    ),
    OnboardingStage(
        stepIndex = 5,
        title = "Earn Rewards & Grow Together",
        subtitle = "Complete tasks, join community, and get amazing rewards.",
        footnote = "Local research XP ledger — no seed phrase or wallet custody required",
        ctaLabel = "Get Started",
        dotIndex = 3,
    ),
    OnboardingStage(
        stepIndex = 6,
        title = "Welcome to CHVerse Drops!",
        subtitle = "Let's explore the Web3 world together.",
        footnote = "Choose your preferred Material You Appearance below",
        ctaLabel = "Start Exploring",
        dotIndex = null,
    ),
)

@Composable
fun OnboardingScreen(
    themeMode: ThemeMode,
    onSelectThemeMode: (ThemeMode) -> Unit,
    onCompleteOnboarding: () -> Unit,
) {
    val pagerState = rememberPagerState(pageCount = { ONBOARDING_STAGES.size })
    val scope = rememberCoroutineScope()
    val currentPage = pagerState.currentPage
    val isLastPage = currentPage == ONBOARDING_STAGES.lastIndex

    val primaryTint = MaterialTheme.colorScheme.primary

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
        contentAlignment = Alignment.Center,
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(
                        primaryTint.copy(alpha = 0.14f),
                        Color.Transparent,
                    ),
                    center = Offset(size.width * 0.92f, size.height * 0.08f),
                    radius = size.maxDimension * 0.55f,
                ),
                center = Offset(size.width * 0.92f, size.height * 0.08f),
                radius = size.maxDimension * 0.55f,
            )
        }

        Box(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(horizontal = 18.dp, vertical = 20.dp),
            contentAlignment = Alignment.Center,
        ) {
            Surface(
                modifier = Modifier
                    .widthIn(max = 448.dp)
                    .fillMaxWidth()
                    .heightIn(min = 600.dp),
                shape = RoundedCornerShape(32.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLowest,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                shadowElevation = 14.dp,
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 24.dp, vertical = 22.dp),
                    verticalArrangement = Arrangement.SpaceBetween,
                ) {
                    // Top Row: Back & Skip (1:1 OnboardingFlow.tsx)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        if (currentPage > 0) {
                            IconButton(
                                onClick = {
                                    scope.launch { pagerState.animateScrollToPage(currentPage - 1) }
                                },
                                modifier = Modifier.size(40.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                                    contentDescription = "Previous onboarding screen",
                                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(20.dp),
                                )
                            }
                        } else {
                            Text(
                                text = "1 / 6",
                                style = MaterialTheme.typography.labelMedium,
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.SemiBold,
                                color = MaterialTheme.colorScheme.primary,
                            )
                        }

                        if (!isLastPage) {
                            TextButton(onClick = onCompleteOnboarding) {
                                Text(
                                    text = "Skip",
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = FontWeight.SemiBold,
                                    color = MaterialTheme.colorScheme.primary,
                                )
                            }
                        } else {
                            Text(
                                text = "6 / 6",
                                style = MaterialTheme.typography.labelMedium,
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.SemiBold,
                                color = MaterialTheme.colorScheme.secondary,
                            )
                        }
                    }

                    HorizontalPager(
                        state = pagerState,
                        modifier = Modifier
                            .weight(1f, fill = false)
                            .fillMaxWidth(),
                    ) { pageIndex ->
                        val stage = ONBOARDING_STAGES[pageIndex]
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .verticalScroll(rememberScrollState())
                                .padding(vertical = 12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center,
                        ) {
                            StageHeroArtwork(stepIndex = stage.stepIndex)

                            Spacer(modifier = Modifier.height(22.dp))
                            Text(
                                text = stage.title,
                                style = MaterialTheme.typography.headlineSmall,
                                fontFamily = OutfitFontFamily,
                                fontWeight = FontWeight.Bold,
                                textAlign = TextAlign.Center,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                            Spacer(modifier = Modifier.height(10.dp))
                            Text(
                                text = stage.subtitle,
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                textAlign = TextAlign.Center,
                                modifier = Modifier.widthIn(max = 310.dp),
                            )
                            Spacer(modifier = Modifier.height(10.dp))
                            Text(
                                text = stage.footnote,
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Medium,
                                color = MaterialTheme.colorScheme.primary,
                                textAlign = TextAlign.Center,
                            )

                            if (stage.stepIndex == 6) {
                                Spacer(modifier = Modifier.height(18.dp))
                                AppearanceVisualPicker(
                                    selectedMode = themeMode,
                                    onSelectMode = onSelectThemeMode,
                                )
                            }
                        }
                    }

                    // Bottom Dots / Status + Gradient Pill CTA
                    val currentStage = ONBOARDING_STAGES[currentPage]
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 10.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(16.dp),
                    ) {
                        if (currentStage.dotIndex != null) {
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                for (dot in 0..3) {
                                    val active = currentStage.dotIndex == dot
                                    Box(
                                        modifier = Modifier
                                            .width(if (active) 24.dp else 8.dp)
                                            .height(8.dp)
                                            .clip(CircleShape)
                                            .background(
                                                if (active) Color(0xFF2563EB)
                                                else MaterialTheme.colorScheme.outlineVariant,
                                            ),
                                    )
                                }
                            }
                        } else if (currentPage == 0) {
                            Text(
                                text = "Loading Experience...",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }

                        val ctaGradient = if (isLastPage) {
                            Brush.horizontalGradient(
                                listOf(Color(0xFF00B4D8), Color(0xFF0284C7)),
                            )
                        } else {
                            Brush.horizontalGradient(
                                listOf(
                                    ChverseStatusColors.ctaGradientStart,
                                    ChverseStatusColors.ctaGradientEnd,
                                ),
                            )
                        }

                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(50.dp)
                                .clip(CircleShape)
                                .background(ctaGradient)
                                .clickable {
                                    if (isLastPage) {
                                        onCompleteOnboarding()
                                    } else {
                                        scope.launch { pagerState.animateScrollToPage(currentPage + 1) }
                                    }
                                },
                            contentAlignment = Alignment.Center,
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Text(
                                    text = currentStage.ctaLabel,
                                    color = Color.White,
                                    style = MaterialTheme.typography.labelLarge,
                                    fontWeight = FontWeight.SemiBold,
                                )
                                Icon(
                                    imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(16.dp),
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun StageHeroArtwork(stepIndex: Int) {
    when (stepIndex) {
        1 -> {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(20.dp),
                modifier = Modifier.padding(vertical = 8.dp),
            ) {
                Box(contentAlignment = Alignment.Center, modifier = Modifier.size(168.dp)) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        drawCircle(
                            brush = Brush.radialGradient(
                                colors = listOf(
                                    Color(0xFF00D8FF).copy(alpha = 0.28f),
                                    Color(0xFF091F54).copy(alpha = 0.12f),
                                    Color.Transparent,
                                ),
                            ),
                            radius = size.minDimension * 0.50f,
                            center = Offset(size.width / 2f, size.height / 2f),
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(32.dp),
                        color = MaterialTheme.colorScheme.surfaceContainerLow,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                        shadowElevation = 12.dp,
                        modifier = Modifier.size(144.dp),
                    ) {
                        CHVerseDynamicMascot(
                            animated = true,
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(12.dp),
                            contentDescription = "CHVerse Drops Official Theme-Reactive Mascot",
                        )
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Box(
                        modifier = Modifier
                            .size(8.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF00B8D9)),
                    )
                    Box(
                        modifier = Modifier
                            .size(8.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF2563EB).copy(alpha = 0.6f)),
                    )
                    Box(
                        modifier = Modifier
                            .size(8.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF4F46E5).copy(alpha = 0.3f)),
                    )
                }
            }
        }
        2 -> StageTwoParachuteCanvas()
        3 -> {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.padding(vertical = 4.dp),
            ) {
                CHV_AGENTS_REGISTRY.chunked(4).forEach { rowAgents ->
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        rowAgents.forEach { agent ->
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = MaterialTheme.colorScheme.surfaceContainerLow,
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            ) {
                                Column(
                                    modifier = Modifier.padding(horizontal = 9.dp, vertical = 8.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    Image(
                                        painter = painterResource(id = agent.id.iconRes()),
                                        contentDescription = agent.name,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier
                                            .size(38.dp)
                                            .clip(CircleShape),
                                    )
                                    Text(
                                        text = agent.name.removePrefix("CHV-"),
                                        fontSize = 9.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = MaterialTheme.colorScheme.onSurface,
                                    )
                                }
                            }
                        }
                    }
                }
                Surface(
                    shape = CircleShape,
                    color = MaterialTheme.colorScheme.surfaceContainerLow,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        CHVerseDynamicMascot(
                            animated = true,
                            modifier = Modifier.size(20.dp),
                            contentDescription = "CHVerse mascot badge",
                        )
                        Text(
                            text = "8-Agent CHVAi Orchestration Mesh",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = MaterialTheme.colorScheme.primary,
                        )
                    }
                }
            }
        }
        4 -> StageFourTasksCanvas()
        5 -> StageFiveRewardsCanvas()
        6 -> {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier.size(160.dp),
            ) {
                Box(
                    modifier = Modifier
                        .offset(y = (-68).dp)
                        .width(4.dp)
                        .height(12.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF38BDF8)),
                )
                Box(
                    modifier = Modifier
                        .offset(y = 68.dp)
                        .width(4.dp)
                        .height(12.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF10B981)),
                )
                Box(
                    modifier = Modifier
                        .offset(x = (-68).dp)
                        .width(12.dp)
                        .height(4.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF6366F1)),
                )
                Box(
                    modifier = Modifier
                        .offset(x = 68.dp)
                        .width(12.dp)
                        .height(4.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFF59E0B)),
                )
                Box(
                    modifier = Modifier
                        .offset(x = (-48).dp, y = (-48).dp)
                        .size(10.dp)
                        .rotate(45f)
                        .clip(RoundedCornerShape(2.dp))
                        .background(Color(0xFFF472B6)),
                )
                Box(
                    modifier = Modifier
                        .offset(x = 48.dp, y = (-48).dp)
                        .size(10.dp)
                        .rotate(45f)
                        .clip(RoundedCornerShape(2.dp))
                        .background(Color(0xFF38BDF8)),
                )
                Box(
                    modifier = Modifier
                        .offset(x = (-48).dp, y = 48.dp)
                        .size(10.dp)
                        .rotate(45f)
                        .clip(RoundedCornerShape(2.dp))
                        .background(Color(0xFF10B981)),
                )
                Box(
                    modifier = Modifier
                        .offset(x = 48.dp, y = 48.dp)
                        .size(10.dp)
                        .rotate(45f)
                        .clip(RoundedCornerShape(2.dp))
                        .background(Color(0xFF818CF8)),
                )

                Surface(
                    modifier = Modifier.size(96.dp),
                    shape = CircleShape,
                    shadowElevation = 14.dp,
                    color = Color.Transparent,
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.linearGradient(
                                    listOf(Color(0xFF00D2FF), Color(0xFF10B981)),
                                ),
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Check,
                            contentDescription = "Welcome check",
                            tint = Color.White,
                            modifier = Modifier.size(48.dp),
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun StageTwoParachuteCanvas() {
    Canvas(
        modifier = Modifier
            .width(260.dp)
            .height(176.dp),
    ) {
        val sx = size.width / 260f
        val sy = size.height / 190f
        fun p(x: Float, y: Float) = Offset(x * sx, y * sy)
        fun s(w: Float, h: Float) = Size(w * sx, h * sy)

        drawOval(
            color = Color(0xFF0EA5E9).copy(alpha = 0.12f),
            topLeft = p(35f, 137f),
            size = s(190f, 36f),
        )
        drawRoundRect(
            brush = Brush.linearGradient(listOf(Color(0xFFBAE6FD), Color(0xFF38BDF8))),
            topLeft = p(44f, 102f),
            size = s(44f, 44f),
            cornerRadius = CornerRadius(11f * sx, 11f * sy),
            alpha = 0.88f,
        )
        drawRoundRect(
            color = Color(0xFFE0F2FE),
            topLeft = p(64f, 74f),
            size = s(32f, 32f),
            cornerRadius = CornerRadius(9f * sx, 9f * sy),
        )
        drawRoundRect(
            color = Color(0xFF7DD3FC),
            topLeft = p(64f, 74f),
            size = s(32f, 32f),
            cornerRadius = CornerRadius(9f * sx, 9f * sy),
            style = Stroke(width = 1.5f * sx),
        )
        drawRoundRect(
            color = Color(0xFF7DD3FC).copy(alpha = 0.7f),
            topLeft = p(94f, 122f),
            size = s(34f, 34f),
            cornerRadius = CornerRadius(9f * sx, 9f * sy),
        )
        drawCircle(color = Color(0xFF38BDF8).copy(alpha = 0.6f), radius = 4f * sx, center = p(48f, 54f))
        drawCircle(color = Color(0xFF2563EB).copy(alpha = 0.4f), radius = 5f * sx, center = p(212f, 84f))

        val canopy = Path().apply {
            moveTo(124f * sx, 44f * sy)
            cubicTo(124f * sx, 14f * sy, 210f * sx, 14f * sy, 210f * sx, 44f * sy)
            close()
        }
        drawPath(
            path = canopy,
            brush = Brush.linearGradient(listOf(Color(0xFF38BDF8), Color(0xFF1D4ED8))),
        )
        val innerCanopy = Path().apply {
            moveTo(150f * sx, 44f * sy)
            cubicTo(150f * sx, 18f * sy, 184f * sx, 18f * sy, 184f * sx, 44f * sy)
            close()
        }
        drawPath(path = innerCanopy, color = Color(0xFF60A5FA).copy(alpha = 0.65f))

        drawLine(color = Color(0xFF64748B), start = p(132f, 44f), end = p(156f, 86f), strokeWidth = 1.6f * sx)
        drawLine(color = Color(0xFF64748B), start = p(167f, 44f), end = p(167f, 86f), strokeWidth = 1.6f * sx)
        drawLine(color = Color(0xFF64748B), start = p(202f, 44f), end = p(178f, 86f), strokeWidth = 1.6f * sx)

        drawCircle(
            brush = Brush.linearGradient(listOf(Color(0xFF0EA5E9), Color(0xFF2563EB))),
            radius = 24f * sx,
            center = p(167f, 106f),
        )
        val hex = Path().apply {
            moveTo(167f * sx, 92f * sy)
            lineTo(179f * sx, 99f * sy)
            lineTo(179f * sx, 113f * sy)
            lineTo(167f * sx, 120f * sy)
            lineTo(155f * sx, 113f * sy)
            lineTo(155f * sx, 99f * sy)
            close()
        }
        drawPath(path = hex, color = Color.White, style = Stroke(width = 2.8f * sx, join = StrokeJoin.Round))
        drawCircle(color = Color(0xFF22D3EE), radius = 4f * sx, center = p(167f, 106f))
    }
}

@Composable
private fun StageFourTasksCanvas() {
    Canvas(
        modifier = Modifier
            .width(260.dp)
            .height(176.dp),
    ) {
        val sx = size.width / 260f
        val sy = size.height / 190f
        fun p(x: Float, y: Float) = Offset(x * sx, y * sy)
        fun s(w: Float, h: Float) = Size(w * sx, h * sy)

        drawOval(
            color = Color(0xFF4F46E5).copy(alpha = 0.12f),
            topLeft = p(42f, 147f),
            size = s(176f, 30f),
        )
        drawRoundRect(
            brush = Brush.linearGradient(listOf(Color(0xFF6366F1), Color(0xFF1D4ED8))),
            topLeft = p(74f, 34f),
            size = s(96f, 124f),
            cornerRadius = CornerRadius(18f * sx, 18f * sy),
        )
        drawRoundRect(
            color = Color(0xFFA5B4FC),
            topLeft = p(103f, 24f),
            size = s(38f, 18f),
            cornerRadius = CornerRadius(7f * sx, 7f * sy),
        )
        drawRoundRect(
            color = Color.White.copy(alpha = 0.95f),
            topLeft = p(86f, 52f),
            size = s(72f, 94f),
            cornerRadius = CornerRadius(12f * sx, 12f * sy),
        )

        val rows = listOf(
            Triple(72f, Color(0xFF3B82F6), 34f),
            Triple(96f, Color(0xFF10B981), 30f),
            Triple(120f, Color(0xFF3B82F6), 26f),
        )
        rows.forEach { (cy, dotColor, barWidth) ->
            drawCircle(color = dotColor, radius = 7f * sx, center = p(101f, cy))
            val checkPath = Path().apply {
                moveTo(98f * sx, cy * sy)
                lineTo(100f * sx, (cy + 2f) * sy)
                lineTo(104f * sx, (cy - 2f) * sy)
            }
            drawPath(
                path = checkPath,
                color = Color.White,
                style = Stroke(width = 2f * sx, cap = StrokeCap.Round, join = StrokeJoin.Round),
            )
            drawRoundRect(
                color = Color(0xFFCBD5E1),
                topLeft = p(115f, cy - 4f),
                size = s(barWidth, 7f),
                cornerRadius = CornerRadius(3.5f * sx, 3.5f * sy),
            )
        }

        drawCircle(color = Color.White, radius = 30f * sx, center = p(170f, 124f))
        drawCircle(
            color = Color(0xFF60A5FA),
            radius = 30f * sx,
            center = p(170f, 124f),
            style = Stroke(width = 5f * sx),
        )
        drawCircle(color = Color(0xFF1D4ED8), radius = 4f * sx, center = p(170f, 124f))
        drawLine(
            color = Color(0xFF1D4ED8),
            start = p(170f, 124f),
            end = p(170f, 108f),
            strokeWidth = 3f * sx,
            cap = StrokeCap.Round,
        )
        drawLine(
            color = Color(0xFF0EA5E9),
            start = p(170f, 124f),
            end = p(183f, 124f),
            strokeWidth = 3f * sx,
            cap = StrokeCap.Round,
        )
    }
}

@Composable
private fun StageFiveRewardsCanvas() {
    Canvas(
        modifier = Modifier
            .width(260.dp)
            .height(176.dp),
    ) {
        val sx = size.width / 260f
        val sy = size.height / 190f
        fun p(x: Float, y: Float) = Offset(x * sx, y * sy)
        fun s(w: Float, h: Float) = Size(w * sx, h * sy)

        fun poly(vararg pts: Pair<Float, Float>) = Path().apply {
            pts.forEachIndexed { idx, (x, y) ->
                if (idx == 0) moveTo(x * sx, y * sy) else lineTo(x * sx, y * sy)
            }
            close()
        }

        drawOval(
            color = Color(0xFFF59E0B).copy(alpha = 0.16f),
            topLeft = p(45f, 148f),
            size = s(170f, 28f),
        )
        val crystalBrush = Brush.linearGradient(listOf(Color(0xFF38BDF8), Color(0xFF6366F1)))
        drawPath(poly(56f to 74f, 70f to 58f, 80f to 78f, 64f to 90f), brush = crystalBrush, alpha = 0.88f)
        drawPath(poly(196f to 62f, 212f to 72f, 204f to 92f, 188f to 82f), brush = crystalBrush, alpha = 0.82f)
        drawPath(poly(62f to 126f, 76f to 116f, 84f to 134f, 68f to 142f), color = Color(0xFF818CF8).copy(alpha = 0.78f))
        drawPath(poly(184f to 122f, 200f to 114f, 206f to 132f, 190f to 140f), color = Color(0xFF38BDF8).copy(alpha = 0.8f))

        val leftHandle = Path().apply {
            moveTo(96f * sx, 52f * sy)
            cubicTo(74f * sx, 52f * sy, 74f * sx, 90f * sy, 98f * sx, 92f * sy)
        }
        drawPath(leftHandle, color = Color(0xFFFBBF24), style = Stroke(width = 7f * sx, cap = StrokeCap.Round))
        val rightHandle = Path().apply {
            moveTo(164f * sx, 52f * sy)
            cubicTo(186f * sx, 52f * sy, 186f * sx, 90f * sy, 162f * sx, 92f * sy)
        }
        drawPath(rightHandle, color = Color(0xFFFBBF24), style = Stroke(width = 7f * sx, cap = StrokeCap.Round))

        val cup = Path().apply {
            moveTo(94f * sx, 42f * sy)
            lineTo(166f * sx, 42f * sy)
            lineTo(156f * sx, 102f * sy)
            cubicTo(152f * sx, 118f * sy, 108f * sx, 118f * sy, 104f * sx, 102f * sy)
            close()
        }
        drawPath(cup, brush = Brush.linearGradient(listOf(Color(0xFFFDE047), Color(0xFFF59E0B))))

        val starPath = Path().apply {
            val cx = 130f
            val cy = 76f
            val outer = 18f
            val inner = 7.5f
            for (i in 0 until 10) {
                val angle = Math.toRadians((-90 + i * 36).toDouble())
                val r = if (i % 2 == 0) outer else inner
                val px = (cx + r * cos(angle)).toFloat() * sx
                val py = (cy + r * sin(angle)).toFloat() * sy
                if (i == 0) moveTo(px, py) else lineTo(px, py)
            }
            close()
        }
        drawPath(starPath, color = Color.White)

        drawRect(color = Color(0xFFD97706), topLeft = p(122f, 112f), size = s(16f, 22f))
        drawRoundRect(
            color = Color(0xFF1E293B),
            topLeft = p(98f, 132f),
            size = s(64f, 20f),
            cornerRadius = CornerRadius(8f * sx, 8f * sy),
        )
    }
}
