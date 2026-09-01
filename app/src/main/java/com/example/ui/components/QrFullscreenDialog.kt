package com.example.ui.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.CloudDone
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Sensors
import androidx.compose.material.icons.filled.VpnKey
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.model.AccessQrPass
import com.example.model.GymUser
import com.example.model.Membership
import com.example.ui.theme.ElectricLime
import com.example.ui.theme.GlassBorder
import com.example.ui.theme.GlassBorderSubtle
import com.example.ui.theme.GlassCardBackgroundDark
import com.example.ui.theme.OnElectricLime
import com.example.ui.theme.TextMuted
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary
import kotlin.math.abs

@Composable
fun QrFullscreenDialog(
    user: GymUser,
    membership: Membership,
    accessPass: AccessQrPass,
    isGenerating: Boolean = false,
    onRegenerateQr: () -> Unit = {},
    onSimulateTurnstileScan: () -> Unit = {},
    onDismiss: () -> Unit
) {
    val infiniteTransition = rememberInfiniteTransition(label = "scan_transition")
    val scanProgress by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(2000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "scan_line"
    )

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Card(
            modifier = Modifier
                .fillMaxWidth(0.92f)
                .padding(vertical = 24.dp)
                .testTag("qr_fullscreen_dialog"),
            shape = RoundedCornerShape(28.dp),
            border = BorderStroke(1.5.dp, GlassBorder),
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
                    .padding(22.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Header
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(
                            text = "PASE DIGITAL EN FIRESTORE",
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = 2.sp),
                            color = ElectricLime
                        )
                        Text(
                            text = user.fullName,
                            style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                            color = TextPrimary
                        )
                    }
                    IconButton(
                        onClick = onDismiss,
                        modifier = Modifier
                            .size(36.dp)
                            .clip(CircleShape)
                            .background(Color(0x22FFFFFF))
                    ) {
                        Icon(Icons.Default.Close, contentDescription = "Cerrar", tint = TextSecondary, modifier = Modifier.size(18.dp))
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // High Contrast QR Surface with dynamic neon scanning bar
                Box(
                    modifier = Modifier
                        .size(240.dp)
                        .clip(RoundedCornerShape(22.dp))
                        .background(Color.White)
                        .padding(16.dp),
                    contentAlignment = Alignment.Center
                ) {
                    // Custom Deterministic QR Matrix Rendering Engine
                    Canvas(modifier = Modifier.size(208.dp)) {
                        val gridSize = 16
                        val cellSize = size.width / gridSize

                        // 1. Draw Corner Finder Patterns (Top-Left, Top-Right, Bottom-Left)
                        drawFullscreenFinder(0f, 0f, cellSize)
                        drawFullscreenFinder(size.width - cellSize * 4.5f, 0f, cellSize)
                        drawFullscreenFinder(0f, size.height - cellSize * 4.5f, cellSize)

                        // 2. Draw Alignment Pattern in bottom-right
                        drawFullscreenAlignment(size.width - cellSize * 4.2f, size.height - cellSize * 4.2f, cellSize)

                        // 3. Draw Timing Tracks
                        for (i in 5 until gridSize - 5) {
                            if (i % 2 == 0) {
                                drawRect(Color.Black, Offset(cellSize * 4f, i * cellSize), Size(cellSize, cellSize))
                                drawRect(Color.Black, Offset(i * cellSize, cellSize * 4f), Size(cellSize, cellSize))
                            }
                        }

                        // 4. Draw Deterministic Data Modules from unique token
                        val hashSeed = abs(accessPass.token.hashCode() xor accessPass.securityCode.hashCode())
                        for (r in 0 until gridSize) {
                            for (c in 0 until gridSize) {
                                val isTopLeft = r < 5 && c < 5
                                val isTopRight = r < 5 && c >= gridSize - 5
                                val isBottomLeft = r >= gridSize - 5 && c < 5
                                val isBottomRight = r >= gridSize - 5 && c >= gridSize - 5
                                val isTiming = r == 4 || c == 4

                                if (!isTopLeft && !isTopRight && !isBottomLeft && !isBottomRight && !isTiming) {
                                    val cellHash = (hashSeed + r * 37 + c * 19 + r * c * 11)
                                    if (cellHash % 3 == 0 || (r + c) % 4 == 0) {
                                        drawRoundRect(
                                            color = Color.Black,
                                            topLeft = Offset(c * cellSize + cellSize * 0.08f, r * cellSize + cellSize * 0.08f),
                                            size = Size(cellSize * 0.84f, cellSize * 0.84f),
                                            cornerRadius = CornerRadius(2f, 2f)
                                        )
                                    }
                                }
                            }
                        }

                        // 5. Center Gymflow Bolt Symbol
                        val centerSize = cellSize * 2.5f
                        val centerOffset = Offset((size.width - centerSize) / 2f, (size.height - centerSize) / 2f)
                        drawRoundRect(
                            color = Color.White,
                            topLeft = centerOffset,
                            size = Size(centerSize, centerSize),
                            cornerRadius = CornerRadius(5f, 5f)
                        )
                        drawRoundRect(
                            color = Color(0xFF0F1016),
                            topLeft = Offset(centerOffset.x + cellSize * 0.2f, centerOffset.y + cellSize * 0.2f),
                            size = Size(centerSize - cellSize * 0.4f, centerSize - cellSize * 0.4f),
                            cornerRadius = CornerRadius(4f, 4f)
                        )
                        drawCircle(
                            color = Color(0xFFC6FF00),
                            radius = cellSize * 0.45f,
                            center = Offset(size.width / 2f, size.height / 2f)
                        )

                        // 6. Scanning laser line
                        val y = size.height * scanProgress
                        drawLine(
                            color = Color(0xFFC6FF00),
                            start = Offset(0f, y),
                            end = Offset(size.width, y),
                            strokeWidth = 6f
                        )
                        drawLine(
                            color = Color(0x66C6FF00),
                            start = Offset(0f, y),
                            end = Offset(size.width, y),
                            strokeWidth = 12f
                        )
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Token & Rolling Security TOTP
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0x1AFFFFFF))
                        .border(1.dp, GlassBorderSubtle, RoundedCornerShape(14.dp))
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("TOKEN FIRESTORE", style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp), color = TextMuted)
                        Text(
                            accessPass.token,
                            style = MaterialTheme.typography.bodyMedium.copy(
                                fontWeight = FontWeight.Bold,
                                fontFamily = FontFamily.Monospace,
                                fontSize = 12.sp
                            ),
                            color = Color.White
                        )
                    }

                    Column(horizontalAlignment = Alignment.End) {
                        Text("CÓDIGO TOTP", style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp), color = TextMuted)
                        Text(
                            accessPass.securityCode,
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontWeight = FontWeight.Black,
                                letterSpacing = 2.sp,
                                fontSize = 14.sp
                            ),
                            color = ElectricLime
                        )
                    }
                }

                Spacer(modifier = Modifier.height(10.dp))

                // Cloud Status
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0x1400E676))
                        .border(1.dp, Color(0x3300E676), RoundedCornerShape(12.dp))
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Icon(
                            Icons.Default.CloudDone,
                            contentDescription = null,
                            tint = Color(0xFF00E676),
                            modifier = Modifier.size(15.dp)
                        )
                        Text(
                            "gyms/${accessPass.gymId}/access_passes",
                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp),
                            color = Color(0xFFB9F6CA)
                        )
                    }

                    Text(
                        "${accessPass.accessCount} usos",
                        style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp, fontWeight = FontWeight.Bold),
                        color = Color(0xFF81C784)
                    )
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Action Controls inside Dialog
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    OutlinedButton(
                        onClick = onRegenerateQr,
                        enabled = !isGenerating,
                        modifier = Modifier
                            .weight(1f)
                            .height(42.dp),
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.dp, ElectricLime.copy(alpha = 0.5f)),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = ElectricLime)
                    ) {
                        Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(15.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Regenerar", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }

                    Button(
                        onClick = {
                            onSimulateTurnstileScan()
                            onDismiss()
                        },
                        modifier = Modifier
                            .weight(1.4f)
                            .height(42.dp),
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = ElectricLime, contentColor = OnElectricLime)
                    ) {
                        Icon(Icons.Default.Sensors, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Simular Escaneo", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawFullscreenFinder(
    x: Float,
    y: Float,
    cellSize: Float
) {
    drawRoundRect(
        color = Color.Black,
        topLeft = Offset(x, y),
        size = Size(cellSize * 4.2f, cellSize * 4.2f),
        cornerRadius = CornerRadius(4f, 4f)
    )
    drawRoundRect(
        color = Color.White,
        topLeft = Offset(x + cellSize * 0.8f, y + cellSize * 0.8f),
        size = Size(cellSize * 2.6f, cellSize * 2.6f),
        cornerRadius = CornerRadius(2f, 2f)
    )
    drawRoundRect(
        color = Color.Black,
        topLeft = Offset(x + cellSize * 1.5f, y + cellSize * 1.5f),
        size = Size(cellSize * 1.2f, cellSize * 1.2f),
        cornerRadius = CornerRadius(1.5f, 1.5f)
    )
}

private fun androidx.compose.ui.graphics.drawscope.DrawScope.drawFullscreenAlignment(
    x: Float,
    y: Float,
    cellSize: Float
) {
    drawRoundRect(
        color = Color.Black,
        topLeft = Offset(x, y),
        size = Size(cellSize * 3f, cellSize * 3f),
        cornerRadius = CornerRadius(3f, 3f)
    )
    drawRoundRect(
        color = Color.White,
        topLeft = Offset(x + cellSize * 0.7f, y + cellSize * 0.7f),
        size = Size(cellSize * 1.6f, cellSize * 1.6f),
        cornerRadius = CornerRadius(1.5f, 1.5f)
    )
    drawRoundRect(
        color = Color.Black,
        topLeft = Offset(x + cellSize * 1.1f, y + cellSize * 1.1f),
        size = Size(cellSize * 0.8f, cellSize * 0.8f),
        cornerRadius = CornerRadius(1f, 1f)
    )
}

