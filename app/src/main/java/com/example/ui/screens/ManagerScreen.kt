package com.example.ui.screens

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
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
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Dns
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Receipt
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.AccessEvent
import com.example.model.TerminalDevice
import com.example.ui.theme.ElectricLime
import com.example.ui.theme.ErrorRed
import com.example.ui.theme.GlassBorder
import com.example.ui.theme.GlassBorderSubtle
import com.example.ui.theme.GlassCanvasBackground
import com.example.ui.theme.GlassCardBackground
import com.example.ui.theme.GlassCardBackgroundDark
import com.example.ui.theme.OnElectricLime
import com.example.ui.theme.OnSurfaceLavender
import com.example.ui.theme.TextMuted
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary
import com.example.ui.theme.WarningYellow
import kotlin.math.sin

@Composable
fun ManagerScreen(
    occupancy: Int,
    terminals: List<TerminalDevice>,
    recentEvents: List<AccessEvent>,
    modifier: Modifier = Modifier
) {
    val infiniteTransition = rememberInfiniteTransition(label = "wave_anim")
    val waveOffset by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 6.28f,
        animationSpec = infiniteRepeatable(
            animation = tween(3000, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "wave_offset"
    )

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(GlassCanvasBackground)
            .padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        item { Spacer(modifier = Modifier.height(4.dp)) }

        // SYSTEM STATUS HEADER (Frosted Glass Header)
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("system_status_header_card"),
                shape = RoundedCornerShape(20.dp),
                border = BorderStroke(1.dp, GlassBorder),
                colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            Brush.verticalGradient(
                                colors = listOf(
                                    Color(0x18FFFFFF),
                                    Color(0x08FFFFFF)
                                )
                            )
                        )
                        .padding(18.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "ESTADO DEL SISTEMA",
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = 1.sp),
                            color = ElectricLime
                        )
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
                                text = "Operativo al 100%",
                                style = MaterialTheme.typography.labelSmall,
                                color = ElectricLime
                            )
                        }
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Telemetría en tiempo real del estado de terminales, socios activos y aforo del club.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextMuted
                    )
                }
            }
        }

        // KEY METRICS ROW (Frosted Glass Stat Cards)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                // Revenue Card
                Card(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(18.dp),
                    border = BorderStroke(1.dp, GlassBorder),
                    colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
                ) {
                    Column(
                        modifier = Modifier
                            .background(
                                Brush.verticalGradient(
                                    colors = listOf(
                                        Color(0x18FFFFFF),
                                        Color(0x08FFFFFF)
                                    )
                                )
                            )
                            .padding(14.dp)
                    ) {
                        Text("Ingresos (30d)", style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp), color = TextMuted)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text("$124.5k", style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Black), color = TextPrimary)
                        Spacer(modifier = Modifier.height(4.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.ArrowUpward, contentDescription = null, tint = ElectricLime, modifier = Modifier.size(12.dp))
                            Text("+4.2%", style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold), color = ElectricLime)
                        }
                    }
                }

                // Active Members
                Card(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(18.dp),
                    border = BorderStroke(1.dp, GlassBorder),
                    colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
                ) {
                    Column(
                        modifier = Modifier
                            .background(
                                Brush.verticalGradient(
                                    colors = listOf(
                                        Color(0x18FFFFFF),
                                        Color(0x08FFFFFF)
                                    )
                                )
                            )
                            .padding(14.dp)
                    ) {
                        Text("Socios", style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp), color = TextMuted)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text("1,402", style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Black), color = TextPrimary)
                        Spacer(modifier = Modifier.height(4.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.People, contentDescription = null, tint = ElectricLime, modifier = Modifier.size(12.dp))
                            Text("Activos", style = MaterialTheme.typography.labelSmall, color = ElectricLime)
                        }
                    }
                }

                // Pending Payments
                Card(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(18.dp),
                    border = BorderStroke(1.dp, GlassBorder),
                    colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
                ) {
                    Column(
                        modifier = Modifier
                            .background(
                                Brush.verticalGradient(
                                    colors = listOf(
                                        Color(0x18FFFFFF),
                                        Color(0x08FFFFFF)
                                    )
                                )
                            )
                            .padding(14.dp)
                    ) {
                        Text("Por Cobrar", style = MaterialTheme.typography.labelSmall.copy(fontSize = 11.sp), color = TextMuted)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text("28", style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Black), color = WarningYellow)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("Recibos", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                    }
                }
            }
        }

        // FACILITY OCCUPANCY (Animated Wave Chart in Frosted Glass Container)
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("occupancy_chart_card"),
                shape = RoundedCornerShape(22.dp),
                border = BorderStroke(1.dp, GlassBorder),
                colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            Brush.verticalGradient(
                                colors = listOf(
                                    Color(0x1AFFFFFF),
                                    Color(0x0AFFFFFF)
                                )
                            )
                        )
                        .padding(20.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(10.dp)
                                    .clip(CircleShape)
                                    .background(ElectricLime)
                            )
                            Text(
                                text = "AFORO EN TIEMPO REAL",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = 1.sp),
                                color = ElectricLime
                            )
                        }
                        Text("Capacidad Máx: 150", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Row(
                        verticalAlignment = Alignment.Bottom,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "$occupancy",
                            style = MaterialTheme.typography.headlineLarge.copy(
                                fontWeight = FontWeight.Black,
                                fontSize = 42.sp
                            ),
                            color = TextPrimary
                        )
                        Text(
                            text = "Atletas en sala (${(occupancy * 100) / 150}% Ocupación)",
                            style = MaterialTheme.typography.bodySmall,
                            color = TextMuted,
                            modifier = Modifier.padding(bottom = 8.dp)
                        )
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Wave Canvas
                    Canvas(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(90.dp)
                    ) {
                        val path = Path()
                        val fillPath = Path()
                        val step = size.width / 40f

                        path.moveTo(0f, size.height * 0.5f)
                        fillPath.moveTo(0f, size.height)

                        for (i in 0..40) {
                            val x = i * step
                            val y = (size.height * 0.5f) + (sin(i * 0.3f + waveOffset) * 20f).toFloat()
                            if (i == 0) {
                                path.moveTo(x, y)
                                fillPath.lineTo(x, y)
                            } else {
                                path.lineTo(x, y)
                                fillPath.lineTo(x, y)
                            }
                        }

                        fillPath.lineTo(size.width, size.height)
                        fillPath.close()

                        // Gradient fill under wave
                        drawPath(
                            path = fillPath,
                            brush = Brush.verticalGradient(
                                colors = listOf(
                                    Color(0xFFC6FF00).copy(alpha = 0.35f),
                                    Color(0xFFC6FF00).copy(alpha = 0.02f)
                                )
                            )
                        )

                        // Glowing wave stroke
                        drawPath(
                            path = path,
                            color = Color(0xFFC6FF00),
                            style = Stroke(width = 5f)
                        )
                    }
                }
            }
        }

        // TERMINAL FLEET STATUS
        item {
            Text(
                text = "Flota de Terminales y Torniquetes",
                style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                color = TextPrimary
            )
        }

        items(terminals, key = { it.deviceId }) { term ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("terminal_device_${term.deviceId}"),
                shape = RoundedCornerShape(18.dp),
                border = BorderStroke(1.dp, GlassBorder),
                colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            Brush.verticalGradient(
                                colors = listOf(
                                    Color(0x18FFFFFF),
                                    Color(0x08FFFFFF)
                                )
                            )
                        )
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(CircleShape)
                                .background(if (term.isOnline) ElectricLime.copy(alpha = 0.15f) else Color(0xFF690005))
                                .border(1.dp, if (term.isOnline) ElectricLime.copy(alpha = 0.4f) else ErrorRed.copy(alpha = 0.4f), CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                Icons.Default.Dns,
                                contentDescription = null,
                                tint = if (term.isOnline) ElectricLime else ErrorRed,
                                modifier = Modifier.size(20.dp)
                            )
                        }

                        Column {
                            Text(
                                text = term.name,
                                style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Bold),
                                color = TextPrimary
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "${term.model} · IP: ${term.ipAddress}",
                                style = MaterialTheme.typography.labelSmall,
                                color = TextMuted
                            )
                        }
                    }

                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (term.isOnline) ElectricLime.copy(alpha = 0.2f) else ErrorRed.copy(alpha = 0.2f))
                            .border(1.dp, if (term.isOnline) ElectricLime.copy(alpha = 0.4f) else ErrorRed.copy(alpha = 0.4f), RoundedCornerShape(12.dp))
                            .padding(horizontal = 10.dp, vertical = 4.dp)
                    ) {
                        Text(
                            text = if (term.isOnline) "ONLINE" else "OFFLINE",
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                            color = if (term.isOnline) ElectricLime else ErrorRed
                        )
                    }
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }
    }
}

