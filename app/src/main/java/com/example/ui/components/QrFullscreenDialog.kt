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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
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

@Composable
fun QrFullscreenDialog(
    user: GymUser,
    membership: Membership,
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

    Dialog(onDismissRequest = onDismiss) {
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
                .testTag("qr_fullscreen_dialog"),
            shape = RoundedCornerShape(28.dp),
            border = BorderStroke(1.dp, GlassBorder),
            colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                Color(0x28FFFFFF),
                                Color(0x10FFFFFF)
                            )
                        )
                    )
                    .padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(
                            text = "PASE DIGITAL DE ACCESO",
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = 2.sp),
                            color = ElectricLime
                        )
                        Text(
                            text = user.fullName,
                            style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                            color = TextPrimary
                        )
                    }
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Default.Close, contentDescription = "Cerrar", tint = TextSecondary)
                    }
                }

                Spacer(modifier = Modifier.height(20.dp))

                // High Contrast QR Surface with dynamic neon scanning bar
                Box(
                    modifier = Modifier
                        .size(240.dp)
                        .clip(RoundedCornerShape(20.dp))
                        .background(Color.White)
                        .padding(16.dp),
                    contentAlignment = Alignment.Center
                ) {
                    // QR Canvas simulation with stylized finder patterns
                    Canvas(modifier = Modifier.size(200.dp)) {
                        val gridSize = 10
                        val cellSize = size.width / gridSize

                        // Outer finder blocks
                        drawRect(Color.Black, Offset(0f, 0f), Size(cellSize * 3, cellSize * 3))
                        drawRect(Color.White, Offset(cellSize * 0.5f, cellSize * 0.5f), Size(cellSize * 2, cellSize * 2))
                        drawRect(Color.Black, Offset(cellSize * 1f, cellSize * 1f), Size(cellSize, cellSize))

                        drawRect(Color.Black, Offset(size.width - cellSize * 3, 0f), Size(cellSize * 3, cellSize * 3))
                        drawRect(Color.White, Offset(size.width - cellSize * 2.5f, cellSize * 0.5f), Size(cellSize * 2, cellSize * 2))
                        drawRect(Color.Black, Offset(size.width - cellSize * 2f, cellSize * 1f), Size(cellSize, cellSize))

                        drawRect(Color.Black, Offset(0f, size.height - cellSize * 3), Size(cellSize * 3, cellSize * 3))
                        drawRect(Color.White, Offset(cellSize * 0.5f, size.height - cellSize * 2.5f), Size(cellSize * 2, cellSize * 2))
                        drawRect(Color.Black, Offset(cellSize * 1f, size.height - cellSize * 2f), Size(cellSize, cellSize))

                        // Center grid simulation
                        for (r in 3..7) {
                            for (c in 3..7) {
                                if ((r + c) % 2 == 0) {
                                    drawRect(
                                        Color.Black,
                                        Offset(c * cellSize + cellSize * 0.1f, r * cellSize + cellSize * 0.1f),
                                        Size(cellSize * 0.8f, cellSize * 0.8f)
                                    )
                                }
                            }
                        }

                        // Scanning laser line
                        val y = size.height * scanProgress
                        drawLine(
                            color = Color(0xFFC6FF00),
                            start = Offset(0f, y),
                            end = Offset(size.width, y),
                            strokeWidth = 6f
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(8.dp)
                            .clip(CircleShape)
                            .background(ElectricLime)
                    )
                    Text(
                        text = "Token Dinámico · Válido para Torniquetes ZKTeco",
                        style = MaterialTheme.typography.labelSmall,
                        color = TextMuted
                    )
                }

                Spacer(modifier = Modifier.height(20.dp))

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0x14FFFFFF))
                        .border(1.dp, GlassBorderSubtle, RoundedCornerShape(16.dp))
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Text("Estado del Plan", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                        Text(membership.nombrePlan, style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold), color = TextPrimary)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text("Vencimiento", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                        Text("24 Oct, 2026", style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold), color = ElectricLime)
                    }
                }

                Spacer(modifier = Modifier.height(20.dp))

                Button(
                    onClick = onDismiss,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(24.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = ElectricLime, contentColor = OnElectricLime)
                ) {
                    Text("Cerrar Pase", style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold))
                }
            }
        }
    }
}

