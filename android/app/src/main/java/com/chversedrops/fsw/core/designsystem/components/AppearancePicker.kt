package com.chversedrops.fsw.core.designsystem.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.chversedrops.fsw.core.designsystem.theme.ThemeMode

private val ActiveAccentIndigo = Color(0xFF4F46E5)

@Composable
fun AppearanceVisualPicker(
    selectedMode: ThemeMode,
    onSelectMode: (ThemeMode) -> Unit,
    modifier: Modifier = Modifier,
) {
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(22.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow,
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            AppearancePreviewTile(
                label = "System",
                mode = ThemeMode.SYSTEM,
                isSelected = selectedMode == ThemeMode.SYSTEM,
                onClick = { onSelectMode(ThemeMode.SYSTEM) },
                modifier = Modifier.weight(1f),
            )
            AppearancePreviewTile(
                label = "Light",
                mode = ThemeMode.LIGHT,
                isSelected = selectedMode == ThemeMode.LIGHT,
                onClick = { onSelectMode(ThemeMode.LIGHT) },
                modifier = Modifier.weight(1f),
            )
            AppearancePreviewTile(
                label = "Dark",
                mode = ThemeMode.DARK,
                isSelected = selectedMode == ThemeMode.DARK,
                onClick = { onSelectMode(ThemeMode.DARK) },
                modifier = Modifier.weight(1f),
            )
        }
    }
}

@Composable
private fun AppearancePreviewTile(
    label: String,
    mode: ThemeMode,
    isSelected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val tileShape = RoundedCornerShape(18.dp)
    val borderColor = if (isSelected) ActiveAccentIndigo else Color.Transparent

    Column(
        modifier = modifier
            .clip(RoundedCornerShape(18.dp))
            .clickable(role = Role.RadioButton, onClick = onClick)
            .semantics {
                selected = isSelected
                contentDescription = "Appearance theme: $label"
            },
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(0.95f)
                .clip(tileShape)
                .border(width = if (isSelected) 2.5.dp else 1.dp, color = borderColor, shape = tileShape),
        ) {
            when (mode) {
                ThemeMode.SYSTEM -> {
                    Row(modifier = Modifier.fillMaxSize()) {
                        MiniPhoneSkeleton(isDark = false, modifier = Modifier.weight(1f).fillMaxHeight())
                        MiniPhoneSkeleton(isDark = true, modifier = Modifier.weight(1f).fillMaxHeight())
                    }
                }
                ThemeMode.LIGHT -> {
                    MiniPhoneSkeleton(isDark = false, modifier = Modifier.fillMaxSize())
                }
                ThemeMode.DARK -> {
                    MiniPhoneSkeleton(isDark = true, modifier = Modifier.fillMaxSize())
                }
            }

            if (isSelected) {
                Box(
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(8.dp)
                        .size(22.dp)
                        .clip(CircleShape)
                        .background(ActiveAccentIndigo),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Check,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(14.dp),
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = label,
            style = MaterialTheme.typography.labelLarge,
            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
            color = MaterialTheme.colorScheme.onSurface,
        )
    }
}

@Composable
private fun MiniPhoneSkeleton(
    isDark: Boolean,
    modifier: Modifier = Modifier,
) {
    val frameBg = if (isDark) Color(0xFF1A1D24) else Color(0xFFE7E9EE)
    val screenBg = if (isDark) Color(0xFF262A34) else Color(0xFFFDFDFE)
    val blockColor = if (isDark) Color(0xFF333845) else Color(0xFFECEFF4)
    val islandColor = if (isDark) Color(0xFF101217) else Color(0xFF1E2430)

    Box(
        modifier = modifier
            .background(frameBg)
            .padding(top = 8.dp, start = 6.dp, end = 6.dp),
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .clip(RoundedCornerShape(topStart = 12.dp, topEnd = 12.dp))
                .background(screenBg)
                .padding(6.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(5.dp),
        ) {
            Box(
                modifier = Modifier
                    .width(20.dp)
                    .height(4.dp)
                    .clip(CircleShape)
                    .background(islandColor),
            )
            Box(
                modifier = Modifier
                    .fillMaxWidth(0.7f)
                    .height(7.dp)
                    .clip(RoundedCornerShape(4.dp))
                    .background(blockColor),
            )
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .clip(RoundedCornerShape(6.dp))
                    .background(blockColor),
            )
        }
    }
}
