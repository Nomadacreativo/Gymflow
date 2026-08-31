package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val GymflowColorScheme =
  darkColorScheme(
    primary = ElectricLime,
    onPrimary = OnElectricLime,
    primaryContainer = GlassCardBackgroundDark,
    onPrimaryContainer = ElectricLime,
    inversePrimary = ElectricLimeDim,
    secondary = Color(0xFFC8C6C5),
    onSecondary = Color(0xFF313030),
    secondaryContainer = Color(0xFF1E2638),
    onSecondaryContainer = TextSecondary,
    tertiary = Color(0xFFFFFFFF),
    onTertiary = Color(0xFF1A1C1C),
    background = GlassCanvasBackground,
    onBackground = TextPrimary,
    surface = GlassCanvasBackground,
    onSurface = TextPrimary,
    surfaceVariant = Color(0xFF1E2638),
    onSurfaceVariant = TextMuted,
    surfaceContainer = GlassCardBackgroundDark,
    surfaceContainerLow = Color(0xFF111622),
    surfaceContainerLowest = Color(0xFF0B0F19),
    surfaceContainerHigh = Color(0xFF222B3D),
    surfaceContainerHighest = Color(0xFF2B364C),
    surfaceBright = Color(0xFF37435E),
    outline = GlassBorder,
    outlineVariant = GlassBorderSubtle,
    error = ErrorRed,
    onError = OnErrorDark,
    errorContainer = ErrorRedContainer,
    onErrorContainer = Color(0xFFFFDAD6)
  )

@Composable
fun MyApplicationTheme(
  darkTheme: Boolean = isSystemInDarkTheme(),
  dynamicColor: Boolean = false, // Keep distinctive brand colors
  content: @Composable () -> Unit,
) {
  MaterialTheme(
    colorScheme = GymflowColorScheme,
    typography = Typography,
    content = content
  )
}

