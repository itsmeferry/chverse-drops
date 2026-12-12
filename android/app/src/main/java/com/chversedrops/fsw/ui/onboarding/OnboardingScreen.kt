package com.chversedrops.fsw.ui.onboarding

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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Paragliding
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.chversedrops.fsw.core.designsystem.components.AppearanceVisualPicker
import com.chversedrops.fsw.core.designsystem.components.CHVerseDynamicMascot
import com.chversedrops.fsw.core.designsystem.components.iconRes
import com.chversedrops.fsw.core.designsystem.theme.ChverseStatusColors
import com.chversedrops.fsw.core.designsystem.theme.ThemeMode
import com.chversedrops.fsw.domain.model.CHV_AGENTS_REGISTRY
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

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = MaterialTheme.colorScheme.surface,
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(horizontal = 24.dp, vertical = 16.dp),
        ) {
            // Top Bar: Back + Skip matching Attachment 2
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                if (currentPage > 0) {
                    IconButton(onClick = {
                        scope.launch { pagerState.animateScrollToPage(currentPage - 1) }
                    }) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = "Back",
                        )
                    }
                } else {
                    Text(
                        text = "1 / 6",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }

                if (!isLastPage) {
                    TextButton(onClick = onCompleteOnboarding) {
                        Text("Skip", fontWeight = FontWeight.SemiBold)
                    }
                } else {
                    Text(
                        text = "6 / 6",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.SemiBold,
                        color = ChverseStatusColors.verified,
                    )
                }
            }

            HorizontalPager(
                state = pagerState,
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
            ) { pageIndex ->
                val stage = ONBOARDING_STAGES[pageIndex]
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState())
                        .padding(vertical = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                ) {
                    StageHeroArtwork(stepIndex = stage.stepIndex)

                    Spacer(modifier = Modifier.height(26.dp))
                    Text(
                        text = stage.title,
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold,
                        textAlign = TextAlign.Center,
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = stage.subtitle,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        textAlign = TextAlign.Center,
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = stage.footnote,
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.primary,
                        textAlign = TextAlign.Center,
                    )

                    if (stage.stepIndex == 6) {
                        Spacer(modifier = Modifier.height(20.dp))
                        AppearanceVisualPicker(
                            selectedMode = themeMode,
                            onSelectMode = onSelectThemeMode,
                        )
                    }
                }
            }

            // Bottom Dots + Gradient Pill CTA matching Attachment 2
            val currentStage = ONBOARDING_STAGES[currentPage]
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 8.dp),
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
                                        if (active) ChverseStatusColors.radarGradientEnd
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

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.horizontalGradient(
                                listOf(
                                    ChverseStatusColors.radarGradientStart,
                                    ChverseStatusColors.radarGradientEnd,
                                ),
                            ),
                        )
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
                            modifier = Modifier.size(18.dp),
                        )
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
            ) {
                Box(contentAlignment = Alignment.Center, modifier = Modifier.size(164.dp)) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        drawCircle(
                            color = Color(0xFF00B8D9).copy(alpha = 0.18f),
                            radius = size.minDimension * 0.48f,
                            center = Offset(size.width / 2f, size.height / 2f),
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(32.dp),
                        color = MaterialTheme.colorScheme.surfaceContainerLow,
                        border = androidx.compose.foundation.BorderStroke(
                            1.dp,
                            MaterialTheme.colorScheme.outlineVariant,
                        ),
                        shadowElevation = 8.dp,
                        modifier = Modifier.size(144.dp),
                    ) {
                        CHVerseDynamicMascot(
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
        6 -> {
            Box(
                modifier = Modifier
                    .size(120.dp)
                    .clip(CircleShape)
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
                    modifier = Modifier.size(56.dp),
                )
            }
        }
        3 -> {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp),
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
                                border = androidx.compose.foundation.BorderStroke(
                                    1.dp,
                                    MaterialTheme.colorScheme.outlineVariant,
                                ),
                            ) {
                                Column(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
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
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                    )
                                }
                            }
                        }
                    }
                }
                Surface(
                    shape = CircleShape,
                    color = MaterialTheme.colorScheme.surfaceContainerLow,
                    border = androidx.compose.foundation.BorderStroke(
                        1.dp,
                        MaterialTheme.colorScheme.outlineVariant,
                    ),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        CHVerseDynamicMascot(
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
        else -> {
            val (gradient, icon) = when (stepIndex) {
                2 -> Brush.linearGradient(listOf(Color(0xFF38BDF8), Color(0xFF2563EB))) to Icons.Rounded.Paragliding
                4 -> Brush.linearGradient(listOf(Color(0xFF6366F1), Color(0xFF1D4ED8))) to Icons.Rounded.CheckCircle
                else -> Brush.linearGradient(listOf(Color(0xFFFBBF24), Color(0xFFD97706))) to Icons.Rounded.EmojiEvents
            }
            Box(contentAlignment = Alignment.Center, modifier = Modifier.size(156.dp)) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    drawCircle(
                        color = Color(0xFF38BDF8).copy(alpha = 0.14f),
                        radius = size.minDimension * 0.46f,
                        center = Offset(size.width / 2f, size.height / 2f),
                    )
                }
                Box(
                    modifier = Modifier
                        .size(104.dp)
                        .clip(RoundedCornerShape(30.dp))
                        .background(gradient),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(50.dp),
                    )
                }
            }
        }
    }
}
