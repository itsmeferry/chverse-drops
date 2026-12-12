package com.chversedrops.fsw.core.designsystem.components

import androidx.annotation.DrawableRes
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.chversedrops.fsw.R
import com.chversedrops.fsw.domain.model.ChvAgentId

@DrawableRes
fun ChvAgentId.iconRes(): Int = when (this) {
    ChvAgentId.CHV_SCOUT -> R.drawable.agent_chv_scout
    ChvAgentId.CHV_VERIFY -> R.drawable.agent_chv_verify
    ChvAgentId.CHV_PULSE -> R.drawable.agent_chv_pulse
    ChvAgentId.CHV_SHIELD -> R.drawable.agent_chv_shield
    ChvAgentId.CHV_FLOW -> R.drawable.agent_chv_flow
    ChvAgentId.CHV_TRACK -> R.drawable.agent_chv_track
    ChvAgentId.CHV_GUARD -> R.drawable.agent_chv_guard
    ChvAgentId.CHV_CORE -> R.drawable.agent_chv_core
}

@DrawableRes
fun partnerLogoRes(id: String): Int = when (id) {
    "lbank" -> R.drawable.partner_lbank
    "binance" -> R.drawable.partner_binance
    "bybit" -> R.drawable.partner_bybit
    "bitget" -> R.drawable.partner_bitget
    "okx" -> R.drawable.partner_okx
    "tokocrypto" -> R.drawable.partner_tokocrypto
    "pintu" -> R.drawable.partner_pintu
    "reku" -> R.drawable.partner_reku
    "bittime" -> R.drawable.partner_bittime
    "tokenomy" -> R.drawable.partner_tokenomy
    "bingx" -> R.drawable.partner_bingx
    "mexc" -> R.drawable.partner_mexc
    "bydfi" -> R.drawable.partner_bydfi
    "zipmex" -> R.drawable.partner_zipmex
    "bitrue" -> R.drawable.partner_bitrue
    "bkex" -> R.drawable.partner_bkex
    "moonxbt" -> R.drawable.partner_moonxbt
    "boboo" -> R.drawable.partner_boboo
    "crex24" -> R.drawable.partner_crex24
    "aevo" -> R.drawable.partner_aevo
    "nobi" -> R.drawable.partner_nobi
    "brcdex" -> R.drawable.partner_brcdex
    "chverse-hub" -> R.drawable.partner_chverse
    "sandbox" -> R.drawable.partner_sandbox
    "vcgamers" -> R.drawable.partner_vcgamers
    "cardano" -> R.drawable.partner_cardano
    "bullets" -> R.drawable.partner_bullets
    "cfund" -> R.drawable.partner_cfund
    "mediakrypto" -> R.drawable.partner_mediakrypto
    "web3-foundation" -> R.drawable.partner_web3
    else -> R.drawable.partner_chverse
}

enum class CHVerseMascotPalette(val hoodColor: Color, val trimColor: Color) {
    INDIGO(Color(0xFF1E018A), Color(0xFF7C5CFF)),
    ROYAL_BLUE(Color(0xFF003094), Color(0xFF3385FF)),
    VIVID_PURPLE(Color(0xFF340090), Color(0xFF9D5CFF)),
    DEEP_NAVY(Color(0xFF091F54), Color(0xFF00D8FF)),
    TEAL_CYAN(Color(0xFF004B5C), Color(0xFF00E5FF)),
    EMERALD_GREEN(Color(0xFF004B26), Color(0xFF00E676)),
    WARM_AMBER(Color(0xFF563500), Color(0xFFFFBA1A)),
    CRIMSON_RED(Color(0xFF5C0015), Color(0xFFFF2E5B)),
    HOT_PINK(Color(0xFF5C0F3D), Color(0xFFFF66C2)),
    SOFT_LAVENDER(Color(0xFF372B67), Color(0xFFB39EFF)),
    SLATE_GRAY(Color(0xFF2B3442), Color(0xFF94A3B8)),
    DYNAMIC_MATERIAL_YOU(Color.Unspecified, Color.Unspecified),
}

@Composable
fun ProfileMascotAvatar(
    size: Dp = 88.dp,
    innerPadding: Dp = 10.dp,
    animated: Boolean = false,
    modifier: Modifier = Modifier,
    contentDescription: String = "CHVerse profile avatar",
) {
    val primary = MaterialTheme.colorScheme.primary
    val primaryContainer = MaterialTheme.colorScheme.primaryContainer
    val secondaryContainer = MaterialTheme.colorScheme.secondaryContainer
    val centerTint = lerp(primaryContainer, primary, 0.28f)

    Box(
        modifier = modifier
            .size(size)
            .clip(CircleShape)
            .background(
                Brush.radialGradient(
                    colors = listOf(
                        centerTint,
                        primaryContainer,
                        secondaryContainer,
                    ),
                ),
            )
            .padding(innerPadding),
        contentAlignment = Alignment.Center,
    ) {
        CHVerseDynamicMascot(
            animated = animated,
            modifier = Modifier.fillMaxSize(),
            contentDescription = contentDescription,
        )
    }
}

@Composable
fun CHVerseDynamicMascot(
    modifier: Modifier = Modifier,
    animated: Boolean = false,
    palette: CHVerseMascotPalette = CHVerseMascotPalette.DYNAMIC_MATERIAL_YOU,
    hoodMaskRes: Int = R.drawable.mascot_layer_hood_mask,
    trimMaskRes: Int = R.drawable.mascot_layer_trim_mask,
    eyesRes: Int = R.drawable.mascot_layer_eyes,
    emblemRes: Int = R.drawable.mascot_layer_emblem,
    contentDescription: String? = "CHVerse Drops Mascot",
) {
    val primary = MaterialTheme.colorScheme.primary
    val primaryContainer = MaterialTheme.colorScheme.primaryContainer
    val isLightContainer = primaryContainer.luminance() > 0.4f

    val targetHood = if (palette == CHVerseMascotPalette.DYNAMIC_MATERIAL_YOU) {
        if (isLightContainer) {
            Color(0xFF091F54)
        } else {
            primaryContainer
        }
    } else {
        palette.hoodColor
    }
    val targetTrim = if (palette == CHVerseMascotPalette.DYNAMIC_MATERIAL_YOU) {
        if (isLightContainer) {
            lerp(primary, Color(0xFF00D8FF), 0.72f)
        } else {
            primary
        }
    } else {
        palette.trimColor
    }

    val animatedHood by animateColorAsState(
        targetValue = targetHood,
        animationSpec = tween(400),
        label = "hood",
    )
    val animatedTrim by animateColorAsState(
        targetValue = targetTrim,
        animationSpec = tween(400),
        label = "trim",
    )

    val floatPx: Float
    val blinkScaleY: Float
    if (animated) {
        val density = LocalDensity.current
        val infiniteTransition = rememberInfiniteTransition(label = "chverseMascot")
        val floatDp by infiniteTransition.animateFloat(
            initialValue = 0f,
            targetValue = -3.5f,
            animationSpec = infiniteRepeatable(
                animation = tween(durationMillis = 1700, easing = FastOutSlowInEasing),
                repeatMode = RepeatMode.Reverse,
            ),
            label = "mascotFloat",
        )
        floatPx = with(density) { floatDp.dp.toPx() }
        blinkScaleY = infiniteTransition.animateFloat(
            initialValue = 1f,
            targetValue = 1f,
            animationSpec = infiniteRepeatable(
                animation = keyframes {
                    durationMillis = 4600
                    1f at 0
                    1f at 4230
                    0.12f at 4416
                    1f at 4600
                },
            ),
            label = "mascotBlink",
        ).value
    } else {
        floatPx = 0f
        blinkScaleY = 1f
    }

    Box(
        modifier = modifier.graphicsLayer {
            translationY = floatPx
        },
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(
                        animatedTrim.copy(alpha = 0.24f),
                        Color.Transparent,
                    ),
                ),
                radius = size.minDimension * 0.42f,
            )
        }
        Image(
            painter = painterResource(id = hoodMaskRes),
            contentDescription = contentDescription,
            colorFilter = ColorFilter.tint(animatedHood),
            contentScale = ContentScale.Fit,
            modifier = Modifier.fillMaxSize(),
        )
        Image(
            painter = painterResource(id = trimMaskRes),
            contentDescription = null,
            colorFilter = ColorFilter.tint(animatedTrim),
            contentScale = ContentScale.Fit,
            modifier = Modifier.fillMaxSize(),
        )
        Image(
            painter = painterResource(id = eyesRes),
            contentDescription = null,
            contentScale = ContentScale.Fit,
            modifier = Modifier
                .fillMaxSize()
                .graphicsLayer {
                    scaleY = blinkScaleY
                    transformOrigin = TransformOrigin(0.5f, 0.58f)
                },
        )
        Image(
            painter = painterResource(id = emblemRes),
            contentDescription = null,
            contentScale = ContentScale.Fit,
            modifier = Modifier.fillMaxSize(),
        )
    }
}
