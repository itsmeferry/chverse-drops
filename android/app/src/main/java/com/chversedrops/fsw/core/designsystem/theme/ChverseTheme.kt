package com.chversedrops.fsw.core.designsystem.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MotionScheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

enum class ThemeMode {
    LIGHT,
    DARK,
    SYSTEM,
}

enum class ChverseSeedPalette(
    val displayName: String,
    val seedHex: Long,
    val primaryLight: Color,
    val primaryContainerLight: Color,
    val secondaryLight: Color,
    val primaryDark: Color,
    val primaryContainerDark: Color,
) {
    AQUA_MINT(
        displayName = "Aqua Mint",
        seedHex = 0xFF0284C7,
        primaryLight = Color(0xFF0284C7),
        primaryContainerLight = Color(0xFFD8F3FF),
        secondaryLight = Color(0xFF0F9D7A),
        primaryDark = Color(0xFF56C6FF),
        primaryContainerDark = Color(0xFF004C6D),
    ),
    CYAN(
        displayName = "Indigo Cyan",
        seedHex = 0xFF160F80,
        primaryLight = Color(0xFF160F80),
        primaryContainerLight = Color(0xFFE3E0FF),
        secondaryLight = Color(0xFF0099B8),
        primaryDark = Color(0xFFC3C0FF),
        primaryContainerDark = Color(0xFF2B2499),
    ),
    BLUE(
        displayName = "Deep Blue",
        seedHex = 0xFF082670,
        primaryLight = Color(0xFF082670),
        primaryContainerLight = Color(0xFFDBE4FF),
        secondaryLight = Color(0xFF0284C7),
        primaryDark = Color(0xFFB3C7FF),
        primaryContainerDark = Color(0xFF193C94),
    ),
    PURPLE(
        displayName = "Royal Violet",
        seedHex = 0xFF2A0C70,
        primaryLight = Color(0xFF4F28B8),
        primaryContainerLight = Color(0xFFEBDDFF),
        secondaryLight = Color(0xFF0F9D7A),
        primaryDark = Color(0xFFD3BBFF),
        primaryContainerDark = Color(0xFF3E1991),
    ),
    GREEN(
        displayName = "Emerald Teal",
        seedHex = 0xFF054241,
        primaryLight = Color(0xFF055B59),
        primaryContainerLight = Color(0xFFCBF5F2),
        secondaryLight = Color(0xFF0284C7),
        primaryDark = Color(0xFF7ADAD5),
        primaryContainerDark = Color(0xFF034543),
    ),
    PINK(
        displayName = "Berry Rose",
        seedHex = 0xFF4C124B,
        primaryLight = Color(0xFF832380),
        primaryContainerLight = Color(0xFFFFD8F7),
        secondaryLight = Color(0xFF0284C7),
        primaryDark = Color(0xFFF6AEEB),
        primaryContainerDark = Color(0xFF61165F),
    ),
    AMBER(
        displayName = "Warm Amber",
        seedHex = 0xFF4E2B0A,
        primaryLight = Color(0xFF8C4E12),
        primaryContainerLight = Color(0xFFFFE1C4),
        secondaryLight = Color(0xFF0F9D7A),
        primaryDark = Color(0xFFFFB876),
        primaryContainerDark = Color(0xFF67380B),
    ),
}

private fun seedLightScheme(seed: ChverseSeedPalette): ColorScheme = lightColorScheme(
    primary = seed.primaryLight,
    onPrimary = Color.White,
    primaryContainer = seed.primaryContainerLight,
    onPrimaryContainer = Color(0xFF0A192F),
    secondary = seed.secondaryLight,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFD5F7EC),
    onSecondaryContainer = Color(0xFF063B2D),
    background = Color(0xFFF4FAFB),
    onBackground = Color(0xFF0F172A),
    surface = Color(0xFFF4FAFB),
    onSurface = Color(0xFF0F172A),
    surfaceContainerLowest = Color.White,
    surfaceContainerLow = Color(0xFFEDF7F9),
    surfaceContainer = Color(0xFFE5F2F5),
    surfaceContainerHigh = Color(0xFFDCEBEF),
    onSurfaceVariant = Color(0xFF475569),
    outlineVariant = Color(0x170F172A),
)

private fun seedDarkScheme(seed: ChverseSeedPalette): ColorScheme = darkColorScheme(
    primary = seed.primaryDark,
    onPrimary = Color(0xFF0A192F),
    primaryContainer = seed.primaryContainerDark,
    onPrimaryContainer = Color(0xFFF1F5F9),
    secondary = Color(0xFF5EEAD4),
    onSecondary = Color(0xFF062C26),
    secondaryContainer = Color(0xFF134E4A),
    onSecondaryContainer = Color(0xFFCCFBF1),
    background = Color(0xFF0D141F),
    onBackground = Color(0xFFF1F5F9),
    surface = Color(0xFF0D141F),
    onSurface = Color(0xFFF1F5F9),
    surfaceContainerLowest = Color(0xFF080D14),
    surfaceContainerLow = Color(0xFF131C2B),
    surfaceContainer = Color(0xFF182336),
    surfaceContainerHigh = Color(0xFF202E45),
    onSurfaceVariant = Color(0xFF94A3B8),
    outlineVariant = Color(0x1CF1F5F9),
)

val ChverseExpressiveShapes = Shapes(
    extraSmall = RoundedCornerShape(10.dp),
    small = RoundedCornerShape(14.dp),
    medium = RoundedCornerShape(20.dp),
    large = RoundedCornerShape(26.dp),
    extraLarge = RoundedCornerShape(32.dp),
)

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ChverseDropsTheme(
    themeMode: ThemeMode = ThemeMode.SYSTEM,
    useDynamicMaterialYou: Boolean = false,
    seedPalette: ChverseSeedPalette = ChverseSeedPalette.AQUA_MINT,
    content: @Composable () -> Unit,
) {
    val darkTheme = when (themeMode) {
        ThemeMode.LIGHT -> false
        ThemeMode.DARK -> true
        ThemeMode.SYSTEM -> isSystemInDarkTheme()
    }

    val context = LocalContext.current
    val colorScheme = when {
        useDynamicMaterialYou && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            runCatching {
                if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
            }.getOrElse {
                if (darkTheme) seedDarkScheme(seedPalette) else seedLightScheme(seedPalette)
            }
        }
        darkTheme -> seedDarkScheme(seedPalette)
        else -> seedLightScheme(seedPalette)
    }

    MaterialExpressiveTheme(
        colorScheme = colorScheme,
        motionScheme = MotionScheme.expressive(),
        shapes = ChverseExpressiveShapes,
        content = content,
    )
}
