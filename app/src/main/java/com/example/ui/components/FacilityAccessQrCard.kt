package com.example.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.CloudDone
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.FlashOn
import androidx.compose.material.icons.filled.Fullscreen
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Security
import androidx.compose.material.icons.filled.Sensors
import androidx.compose.material.icons.filled.VpnKey
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.AccessQrPass
import com.example.model.GymUser
import com.example.model.Membership
import com.example.ui.theme.ElectricLime
import com.example.ui.theme.GlassBorder
import com.example.ui.theme.GlassBorderSubtle
import com.example.ui.theme.GlassCardBackgroundDark
import com.example.ui.theme.GlassHighlight
import com.example.ui.theme.OnElectricLime
import com.example.ui.theme.TextMuted
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary
import kotlinx.coroutines.delay
import kotlin.math.abs

/**
 * High-performance UI component that generates, visualizes, and manages
 * unique QR codes for gym facility access stored in Firestore.
 */
@Composable
fun FacilityAccessQrCard(
    user: GymUser,
    membership: Membership,
    accessPass: AccessQrPass,
    isGenerating: Boolean = false,
    onRegenerateQr: () -> Unit,
    onSimulateTurnstileScan: () -> Unit,
    onOpenFullscreen: () -> Unit,
    modifier: Modifier = Modifier
) {
    var highContrastMode by remember { mutableStateOf(false) }
    var secondsRemaining by remember { mutableIntStateOf(45) }

    // Dynamic TOTP countdown simulation for rotating security tokens
    LaunchedEffect(accessPass.token) {
        secondsRemaining = 45
        while (secondsRemaining > 0) {
            delay(1000L)
            secondsRemaining -= 1
            if (secondsRemaining == 0) {
                // Auto-refresh dynamic token countdown
                secondsRemaining = 45
            }
        }
    }

    // Laser scan beam transition
    val infiniteTransition = rememberInfiniteTransition(label = "qr_laser_scan")
    val laserProgress by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(2200, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "laser_y"
    )

    Card(
        modifier = modifier
            .fillMaxWidth()
            .testTag("facility_access_qr_card"),
        shape = RoundedCornerShape(26.dp),
        border = BorderStroke(1.dp, GlassBorder),
        colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        colors = listOf(
                            Color(0x35FFFFFF),
                            Color(0x10FFFFFF),
                            Color(0x05FFFFFF)
                        )
                    )
                )
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Header: Title, Facility Location & Membership Badge
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(8.dp)
                                .clip(CircleShape)
                                .background(ElectricLime)
                        )
                        Text(
                            text = "PASE DE ACCESO DIGITAL",
                            style = MaterialTheme.typography.labelSmall.copy(
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 2.sp
                            ),
                            color = ElectricLime
                        )
                    }
                    Text(
                        text = accessPass.facilityName,
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = TextPrimary,
                        maxLines = 1
                    )
                }

                // Member Status Pill
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(20.dp))
                        .background(ElectricLime)
                        .padding(horizontal = 10.dp, vertical = 5.dp)
                ) {
                    Text(
                        text = "SOCIO PRO",
                        style = MaterialTheme.typography.labelSmall.copy(
                            fontWeight = FontWeight.Black,
                            letterSpacing = 0.5.sp
                        ),
                        color = OnElectricLime
                    )
                }
            }

            // Central QR Display Area: High-Density Interactive Matrix
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                // QR Canvas Box
                Box(
                    modifier = Modifier
                        .size(140.dp)
                        .clip(RoundedCornerShape(20.dp))
                        .background(if (highContrastMode) Color.White else Color(0xFFF8F9FA))
                        .border(
                            2.dp,
                            if (highContrastMode) Color.White else GlassHighlight,
                            RoundedCornerShape(20.dp)
                        )
                        .clickable { onOpenFullscreen() }
                        .padding(10.dp)
                        .testTag("qr_matrix_container"),
                    contentAlignment = Alignment.Center
                ) {
                    // Custom Deterministic QR Matrix Rendering Engine
                    Canvas(modifier = Modifier.size(120.dp)) {
                        val gridSize = 14
                        val cellSize = size.width / gridSize

                        // 1. Draw Corner Finder Patterns (Top-Left, Top-Right, Bottom-Left)
                        drawFinderPattern(0f, 0f, cellSize)
                        drawFinderPattern(size.width - cellSize * 4f, 0f, cellSize)
                        drawFinderPattern(0f, size.height - cellSize * 4f, cellSize)

                        // 2. Draw Alignment Pattern (Bottom-Right)
                        drawAlignmentPattern(size.width - cellSize * 3.5f, size.height - cellSize * 3.5f, cellSize)

                        // 3. Draw Timing Patterns (Alternating track)
                        for (i in 4 until gridSize - 4) {
                            if (i % 2 == 0) {
                                drawRect(Color.Black, Offset(cellSize * 3f, i * cellSize), Size(cellSize, cellSize))
                                drawRect(Color.Black, Offset(i * cellSize, cellSize * 3f), Size(cellSize, cellSize))
                            }
                        }

                        // 4. Draw Deterministic Data Modules from unique QR Token hash
                        val hashSeed = abs(accessPass.token.hashCode() xor accessPass.securityCode.hashCode())
                        for (r in 0 until gridSize) {
                            for (c in 0 until gridSize) {
                                // Skip finder pattern areas
                                val isTopLeft = r < 4 && c < 4
                                val isTopRight = r < 4 && c >= gridSize - 4
                                val isBottomLeft = r >= gridSize - 4 && c < 4
                                val isBottomRight = r >= gridSize - 4 && c >= gridSize - 4
                                val isTiming = r == 3 || c == 3

                                if (!isTopLeft && !isTopRight && !isBottomLeft && !isBottomRight && !isTiming) {
                                    val cellHash = (hashSeed + r * 31 + c * 17 + r * c * 7)
                                    if (cellHash % 3 == 0 || (r + c) % 4 == 0) {
                                        drawRoundRect(
                                            color = Color.Black,
                                            topLeft = Offset(c * cellSize + cellSize * 0.08f, r * cellSize + cellSize * 0.08f),
                                            size = Size(cellSize * 0.84f, cellSize * 0.84f),
                                            cornerRadius = CornerRadius(1.5f, 1.5f)
                                        )
                                    }
                                }
                            }
                        }

                        // 5. Center Gymflow Brand Logo / Bolt Symbol
                        val centerSize = cellSize * 2.2f
                        val centerOffset = Offset((size.width - centerSize) / 2f, (size.height - centerSize) / 2f)
                        drawRoundRect(
                            color = Color.White,
                            topLeft = centerOffset,
                            size = Size(centerSize, centerSize),
                            cornerRadius = CornerRadius(4f, 4f)
                        )
                        drawRoundRect(
                            color = Color(0xFF0F1016),
                            topLeft = Offset(centerOffset.x + cellSize * 0.2f, centerOffset.y + cellSize * 0.2f),
                            size = Size(centerSize - cellSize * 0.4f, centerSize - cellSize * 0.4f),
                            cornerRadius = CornerRadius(3f, 3f)
                        )
                        // Electric Bolt in center
                        drawCircle(
                            color = Color(0xFFC6FF00),
                            radius = cellSize * 0.4f,
                            center = Offset(size.width / 2f, size.height / 2f)
                        )

                        // 6. Laser Scan Bar (Animated Neon Beam)
                        val laserY = size.height * laserProgress
                        drawLine(
                            color = Color(0xFFC6FF00),
                            start = Offset(0f, laserY),
                            end = Offset(size.width, laserY),
                            strokeWidth = 4.5f
                        )
                        // Laser glow line
                        drawLine(
                            color = Color(0x66C6FF00),
                            start = Offset(0f, laserY),
                            end = Offset(size.width, laserY),
                            strokeWidth = 9f
                        )
                    }

                    // Progress overlay when generating new QR
                    if (isGenerating) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(120.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(0xCC000000)),
                            contentAlignment = Alignment.Center
                        ) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(32.dp),
                                color = ElectricLime,
                                strokeWidth = 3.dp
                            )
                        }
                    }
                }

                // QR Pass Details & Token Metadata
                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    // Token Identifier
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Icon(
                            Icons.Default.VpnKey,
                            contentDescription = null,
                            tint = ElectricLime,
                            modifier = Modifier.size(13.dp)
                        )
                        Text(
                            text = "TOKEN ÚNICO FIRESTORE",
                            style = MaterialTheme.typography.labelSmall.copy(
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold
                            ),
                            color = TextMuted
                        )
                    }

                    Text(
                        text = accessPass.token,
                        style = MaterialTheme.typography.bodyMedium.copy(
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            fontSize = 12.sp
                        ),
                        color = Color.White
                    )

                    // Rolling Security Code (TOTP)
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color(0x1AFFFFFF))
                            .border(1.dp, GlassBorderSubtle, RoundedCornerShape(10.dp))
                            .padding(horizontal = 8.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text(
                                text = "CÓDIGO DINÁMICO",
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp),
                                color = TextMuted
                            )
                            Text(
                                text = accessPass.securityCode,
                                style = MaterialTheme.typography.titleMedium.copy(
                                    fontWeight = FontWeight.Black,
                                    letterSpacing = 2.sp,
                                    fontSize = 14.sp
                                ),
                                color = ElectricLime
                            )
                        }

                        // Live rotation countdown circle
                        Box(contentAlignment = Alignment.Center) {
                            CircularProgressIndicator(
                                progress = { secondsRemaining / 45f },
                                modifier = Modifier.size(24.dp),
                                color = ElectricLime,
                                trackColor = Color(0x33C6FF00),
                                strokeWidth = 2.5.dp
                            )
                            Text(
                                text = "${secondsRemaining}s",
                                style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp),
                                color = TextSecondary
                            )
                        }
                    }

                    // Turnstile Access Count Badge
                    Text(
                        text = "Accesos registrados: ${accessPass.accessCount} entradas",
                        style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp),
                        color = TextMuted
                    )
                }
            }

            // Cloud Sync Status Strip (Real-time Firestore Verification)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0x1400E676))
                    .border(1.dp, Color(0x3300E676), RoundedCornerShape(12.dp))
                    .padding(horizontal = 12.dp, vertical = 7.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        Icons.Default.CloudDone,
                        contentDescription = "Sincronizado",
                        tint = Color(0xFF00E676),
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = "Pase activo guardado en Firestore",
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.SemiBold),
                        color = Color(0xFFB9F6CA)
                    )
                }

                Text(
                    text = "ID: ${accessPass.passId.take(10)}",
                    style = MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace, fontSize = 10.sp),
                    color = Color(0xFF81C784)
                )
            }

            // Action Buttons: Regenerate, Turnstile Simulation, Fullscreen
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                // Regenerate Unique QR Pass
                OutlinedButton(
                    onClick = onRegenerateQr,
                    enabled = !isGenerating,
                    modifier = Modifier
                        .weight(1f)
                        .height(42.dp)
                        .testTag("regenerate_qr_button"),
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, ElectricLime.copy(alpha = 0.5f)),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = ElectricLime)
                ) {
                    Icon(
                        Icons.Default.Refresh,
                        contentDescription = null,
                        modifier = Modifier.size(15.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = if (isGenerating) "Generando..." else "Nuevo QR",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                // Simulate Turnstile Scan Check-In
                Button(
                    onClick = onSimulateTurnstileScan,
                    modifier = Modifier
                        .weight(1.3f)
                        .height(42.dp)
                        .testTag("simulate_turnstile_scan_button"),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = ElectricLime,
                        contentColor = OnElectricLime
                    )
                ) {
                    Icon(
                        Icons.Default.Sensors,
                        contentDescription = null,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "Escanear en Torniquete",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                // Fullscreen Expansion Button
                IconButton(
                    onClick = onOpenFullscreen,
                    modifier = Modifier
                        .size(42.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0x1FFFFFFF))
                        .border(1.dp, GlassBorderSubtle, RoundedCornerShape(14.dp))
                        .testTag("fullscreen_qr_button")
                ) {
                    Icon(
                        Icons.Default.Fullscreen,
                        contentDescription = "Pantalla Completa",
                        tint = TextPrimary
                    )
                }
            }
        }
    }
}

/**
 * Helper to render authentic QR Corner Finder Pattern
 */
private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawFinderPattern(
    x: Float,
    y: Float,
    cellSize: Float
) {
    // Outer 4x4 black box
    drawRoundRect(
        color = Color.Black,
        topLeft = Offset(x, y),
        size = Size(cellSize * 3.8f, cellSize * 3.8f),
        cornerRadius = CornerRadius(4f, 4f)
    )
    // White inner ring
    drawRoundRect(
        color = Color.White,
        topLeft = Offset(x + cellSize * 0.7f, y + cellSize * 0.7f),
        size = Size(cellSize * 2.4f, cellSize * 2.4f),
        cornerRadius = CornerRadius(2f, 2f)
    )
    // Center black dot
    drawRoundRect(
        color = Color.Black,
        topLeft = Offset(x + cellSize * 1.3f, y + cellSize * 1.3f),
        size = Size(cellSize * 1.2f, cellSize * 1.2f),
        cornerRadius = CornerRadius(1f, 1f)
    )
}

/**
 * Helper to render QR Alignment Pattern
 */
private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawAlignmentPattern(
    x: Float,
    y: Float,
    cellSize: Float
) {
    drawRoundRect(
        color = Color.Black,
        topLeft = Offset(x, y),
        size = Size(cellSize * 2.6f, cellSize * 2.6f),
        cornerRadius = CornerRadius(2f, 2f)
    )
    drawRoundRect(
        color = Color.White,
        topLeft = Offset(x + cellSize * 0.6f, y + cellSize * 0.6f),
        size = Size(cellSize * 1.4f, cellSize * 1.4f),
        cornerRadius = CornerRadius(1f, 1f)
    )
    drawRoundRect(
        color = Color.Black,
        topLeft = Offset(x + cellSize * 0.9f, y + cellSize * 0.9f),
        size = Size(cellSize * 0.8f, cellSize * 0.8f),
        cornerRadius = CornerRadius(1f, 1f)
    )
}
