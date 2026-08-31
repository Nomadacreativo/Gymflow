package com.example.ui.theme

import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color

// Frosted Glass Core Colors
val ElectricLime = Color(0xFFC6FF00)
val ElectricLimeDim = Color(0xFFA6D600)
val ElectricLimeContainer = Color(0x33C6FF00)
val OnElectricLime = Color(0xFF050505)
val OnElectricLimeContainer = Color(0xFFC6FF00)

// Canvas & Frosted Glass Surfaces (#050505 base with glass overlays)
val GlassCanvasBackground = Color(0xFF050505)
val GlassSurfaceLowest = Color(0xFF09090D)
val GlassSurfaceLow = Color(0xFF0E0E14)
val GlassSurface = Color(0xFF13131A)
val GlassSurfaceContainer = Color(0xFF181822)
val GlassSurfaceHigh = Color(0xFF20202D)
val GlassSurfaceHighest = Color(0xFF282838)

// Translucent Frosted Glass Overlays
val GlassCardBackground = Color(0x1AFFFFFF) // white/10 overlay
val GlassCardBackgroundSubtle = Color(0x0DFFFFFF) // white/5 overlay
val GlassCardBackgroundDark = Color(0xE60D0D14) // dark glass 90% opacity

// Frosted Glass Borders
val GlassBorder = Color(0x24FFFFFF) // white 14%
val GlassBorderSubtle = Color(0x14FFFFFF) // white 8%
val GlassBorderGlowing = Color(0x59C6FF00) // lime 35%
val GlassHighlight = Color(0x40FFFFFF) // white 25%

// Text & Content (Slate hierarchy)
val TextPrimary = Color(0xFFFFFFFF)
val TextSecondary = Color(0xFFCBD5E1) // Slate 300
val TextMuted = Color(0xFF94A3B8) // Slate 400
val TextSubtle = Color(0xFF64748B) // Slate 500
val OnSurfaceLavender = Color(0xFFE2E8F0) // Slate 200
val OnSurfaceVariantMuted = Color(0xFF94A3B8) // Slate 400

// Legacy aliases for backward compatibility across screens
val DeepPurpleBackground = GlassCanvasBackground
val DeepPurpleLowest = GlassSurfaceLowest
val DeepPurpleLow = GlassSurfaceLow
val DeepPurpleContainer = GlassSurface
val DeepPurpleHigh = GlassSurfaceHigh
val DeepPurpleHighest = GlassSurfaceHighest
val DeepPurpleBright = GlassSurfaceHighest

val OutlineGrey = GlassBorder
val OutlineVariantDark = GlassBorderSubtle

// Status Colors
val ErrorRed = Color(0xFFFF5252)
val ErrorRedContainer = Color(0x33FF5252)
val OnErrorDark = Color(0xFF3B0000)

val SuccessGreen = Color(0xFFC6FF00)
val WarningYellow = Color(0xFFFFD54F)
val WarningYellowContainer = Color(0x33FFD54F)
val CardGraphite = Color(0xFF13131A)

// Glass Ambient Gradients
val GlassCardGradient = Brush.verticalGradient(
    colors = listOf(
        Color(0x1FFFFFFF),
        Color(0x0AFFFFFF)
    )
)

val GlassHeaderGradient = Brush.verticalGradient(
    colors = listOf(
        Color(0xF00A0A10),
        Color(0xD9050508)
    )
)

val GlassPassGradient = Brush.linearGradient(
    colors = listOf(
        Color(0xFF1E1E2A),
        Color(0xFF14141E),
        Color(0xFF0A0A10)
    )
)


