package com.chversedrops.fsw.core.designsystem.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.chversedrops.fsw.domain.model.ChvAgentId
import com.chversedrops.fsw.domain.model.DataProvenance

object ChverseSpacing {
    val xs = 4.dp
    val sm = 8.dp
    val md = 12.dp
    val lg = 16.dp
    val xl = 24.dp
    val xxl = 32.dp
}

object ChverseRadius {
    val chip = 14.dp
    val button = 24.dp
    val card = 22.dp
    val modal = 28.dp
    val floatingNav = 36.dp
}

object ChverseStatusColors {
    val verified = Color(0xFF059669)
    val verifiedDark = Color(0xFF34D399)
    val verifiedContainer = Color(0xFFE7F9F1)
    val estimated = Color(0xFF0284C7)
    val estimatedDark = Color(0xFF38BDF8)
    val estimatedContainer = Color(0xFFE0F2FE)
    val demo = Color(0xFF4F46E5)
    val demoDark = Color(0xFF818CF8)
    val demoContainer = Color(0xFFEEF2FF)
    val unverified = Color(0xFFD97706)
    val unverifiedDark = Color(0xFFFBBF24)
    val unverifiedContainer = Color(0xFFFFF6E5)
    val stale = Color(0xFFE11D48)
    val staleDark = Color(0xFFFB7185)
    val staleContainer = Color(0xFFFDECEC)

    val ctaGradientStart = Color(0xFF00B8D9)
    val ctaGradientEnd = Color(0xFF2563EB)
    val radarGradientStart = Color(0xFF00B8D9)
    val radarGradientMid = Color(0xFF0284C7)
    val radarGradientEnd = Color(0xFF2563EB)
    val rewardsGradientEnd = Color(0xFF6366F1)

    val mintCelebrateContainer = Color(0xFFD5F7EC)
    val mintCelebrateContent = Color(0xFF063B2D)
    val projectHeroDeep = Color(0xFF091540)
    val projectHeroMid = Color(0xFF0F2366)
    val projectHeroBright = Color(0xFF1D4ED8)
}

fun provenanceToneColor(provenance: DataProvenance, isDark: Boolean = false): Color = when (provenance) {
    DataProvenance.VERIFIED -> if (isDark) ChverseStatusColors.verifiedDark else ChverseStatusColors.verified
    DataProvenance.ESTIMATED -> if (isDark) ChverseStatusColors.estimatedDark else ChverseStatusColors.estimated
    DataProvenance.DEMO -> if (isDark) ChverseStatusColors.demoDark else ChverseStatusColors.demo
    DataProvenance.UNVERIFIED -> if (isDark) ChverseStatusColors.unverifiedDark else ChverseStatusColors.unverified
    DataProvenance.STALE -> if (isDark) ChverseStatusColors.staleDark else ChverseStatusColors.stale
}

fun ChvAgentId.accentColor(): Color = when (this) {
    ChvAgentId.CHV_SCOUT -> Color(0xFF0284C7)
    ChvAgentId.CHV_VERIFY -> Color(0xFF059669)
    ChvAgentId.CHV_PULSE -> Color(0xFF2563EB)
    ChvAgentId.CHV_SHIELD -> Color(0xFFD97706)
    ChvAgentId.CHV_FLOW -> Color(0xFF0D9488)
    ChvAgentId.CHV_TRACK -> Color(0xFF4F46E5)
    ChvAgentId.CHV_GUARD -> Color(0xFFE11D48)
    ChvAgentId.CHV_CORE -> Color(0xFF7C3AED)
}
