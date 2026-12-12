package com.chversedrops.fsw.core.designsystem.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MotionScheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.chversedrops.fsw.R

val OutfitFontFamily = FontFamily(
    Font(R.font.outfit_regular, FontWeight.Normal),
    Font(R.font.outfit_medium, FontWeight.Medium),
    Font(R.font.outfit_semibold, FontWeight.SemiBold),
    Font(R.font.outfit_bold, FontWeight.Bold),
)

val JakartaFontFamily = FontFamily(
    Font(R.font.plus_jakarta_sans_regular, FontWeight.Normal),
    Font(R.font.plus_jakarta_sans_medium, FontWeight.Medium),
    Font(R.font.plus_jakarta_sans_semibold, FontWeight.SemiBold),
    Font(R.font.plus_jakarta_sans_bold, FontWeight.Bold),
)

val ChverseTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = OutfitFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 36.sp,
        lineHeight = 42.sp,
        letterSpacing = (-0.5).sp,
    ),
    displayMedium = TextStyle(
        fontFamily = OutfitFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 30.sp,
        lineHeight = 36.sp,
        letterSpacing = (-0.3).sp,
    ),
    displaySmall = TextStyle(
        fontFamily = OutfitFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 26.sp,
        lineHeight = 32.sp,
        letterSpacing = (-0.25).sp,
    ),
    headlineLarge = TextStyle(
        fontFamily = OutfitFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 28.sp,
        lineHeight = 34.sp,
        letterSpacing = (-0.25).sp,
    ),
    headlineMedium = TextStyle(
        fontFamily = OutfitFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 24.sp,
        lineHeight = 30.sp,
        letterSpacing = (-0.2).sp,
    ),
    headlineSmall = TextStyle(
        fontFamily = OutfitFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 24.sp,
        lineHeight = 30.sp,
        letterSpacing = (-0.2).sp,
    ),
    titleLarge = TextStyle(
        fontFamily = OutfitFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 20.sp,
        lineHeight = 26.sp,
    ),
    titleMedium = TextStyle(
        fontFamily = OutfitFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 17.sp,
        lineHeight = 22.sp,
    ),
    titleSmall = TextStyle(
        fontFamily = OutfitFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 15.sp,
        lineHeight = 20.sp,
    ),
    bodyLarge = TextStyle(
        fontFamily = JakartaFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 22.sp,
    ),
    bodyMedium = TextStyle(
        fontFamily = JakartaFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp,
    ),
    bodySmall = TextStyle(
        fontFamily = JakartaFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 18.sp,
    ),
    labelLarge = TextStyle(
        fontFamily = JakartaFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 13.sp,
        lineHeight = 18.sp,
    ),
    labelMedium = TextStyle(
        fontFamily = JakartaFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 12.sp,
        lineHeight = 16.sp,
    ),
    labelSmall = TextStyle(
        fontFamily = JakartaFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.sp,
        lineHeight = 14.sp,
    ),
)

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
    onPrimaryContainer = Color(0xFF003549),
    secondary = seed.secondaryLight,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFD5F7EC),
    onSecondaryContainer = Color(0xFF063B2D),
    tertiary = Color(0xFF4F46E5),
    onTertiary = Color.White,
    tertiaryContainer = Color(0xFFE8E9FF),
    onTertiaryContainer = Color(0xFF181461),
    background = Color(0xFFF4FAFB),
    onBackground = Color(0xFF0F172A),
    surface = Color(0xFFF4FAFB),
    onSurface = Color(0xFF0F172A),
    surfaceContainerLowest = Color.White,
    surfaceContainerLow = Color(0xFFEDF7F9),
    surfaceContainer = Color(0xFFE5F2F5),
    surfaceContainerHigh = Color(0xFFDCEBEF),
    onSurfaceVariant = Color(0xFF475569),
    outline = Color(0xFF94A3B8),
    outlineVariant = Color(0x160F172A),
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
    tertiary = Color(0xFFA5B4FC),
    onTertiary = Color(0xFF1E1B4B),
    tertiaryContainer = Color(0xFF312E81),
    onTertiaryContainer = Color(0xFFE0E7FF),
    background = Color(0xFF0D141F),
    onBackground = Color(0xFFF1F5F9),
    surface = Color(0xFF0D141F),
    onSurface = Color(0xFFF1F5F9),
    surfaceContainerLowest = Color(0xFF080D14),
    surfaceContainerLow = Color(0xFF131C2B),
    surfaceContainer = Color(0xFF182336),
    surfaceContainerHigh = Color(0xFF202E45),
    onSurfaceVariant = Color(0xFF94A3B8),
    outline = Color(0xFF64748B),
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
        typography = ChverseTypography,
        content = content,
    )
}
