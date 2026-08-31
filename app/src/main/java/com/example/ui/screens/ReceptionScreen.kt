package com.example.ui.screens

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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Block
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Fingerprint
import androidx.compose.material.icons.filled.FlashOn
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.AccessEvent
import com.example.ui.GymflowUiState
import com.example.ui.components.RealTimeAccessFeed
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

@Composable
fun ReceptionScreen(
    events: List<AccessEvent>,
    uiState: GymflowUiState,
    onFilterChanged: (String) -> Unit,
    onSearchChanged: (String) -> Unit,
    onOpenManualEntry: () -> Unit,
    onSimulateScan: (forceExpired: Boolean) -> Unit,
    modifier: Modifier = Modifier
) {
    var isFlashOn by remember { mutableStateOf(false) }

    val infiniteTransition = rememberInfiniteTransition(label = "scanner_laser")
    val laserY by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(1800, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "laser_y"
    )

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(GlassCanvasBackground)
            .padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item { Spacer(modifier = Modifier.height(4.dp)) }

        // LIVE SCANNER CAMERA VIEWFINDER (Frosted Glass Viewport)
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("camera_scanner_card"),
                shape = RoundedCornerShape(24.dp),
                border = BorderStroke(1.dp, GlassBorder),
                colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(210.dp)
                        .background(
                            Brush.verticalGradient(
                                colors = listOf(
                                    Color(0x2BFFFFFF),
                                    Color(0x0FFFFFFF),
                                    Color(0x03FFFFFF)
                                )
                            )
                        )
                        .padding(16.dp)
                ) {
                    // Camera Crosshair Frame & Scanning Laser Line
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val cornerLen = 24.dp.toPx()
                        val stroke = 3.dp.toPx()
                        val color = Color(0xFFC6FF00)

                        // Top-left
                        drawLine(color, Offset(0f, 0f), Offset(cornerLen, 0f), strokeWidth = stroke)
                        drawLine(color, Offset(0f, 0f), Offset(0f, cornerLen), strokeWidth = stroke)
                        // Top-right
                        drawLine(color, Offset(size.width, 0f), Offset(size.width - cornerLen, 0f), strokeWidth = stroke)
                        drawLine(color, Offset(size.width, 0f), Offset(size.width, cornerLen), strokeWidth = stroke)
                        // Bottom-left
                        drawLine(color, Offset(0f, size.height), Offset(cornerLen, size.height), strokeWidth = stroke)
                        drawLine(color, Offset(0f, size.height), Offset(0f, size.height - cornerLen), strokeWidth = stroke)
                        // Bottom-right
                        drawLine(color, Offset(size.width, size.height), Offset(size.width - cornerLen, size.height), strokeWidth = stroke)
                        drawLine(color, Offset(size.width, size.height), Offset(size.width, size.height - cornerLen), strokeWidth = stroke)

                        // Laser line
                        val lineY = size.height * laserY
                        drawLine(
                            color = Color(0xFFC6FF00).copy(alpha = 0.9f),
                            start = Offset(10f, lineY),
                            end = Offset(size.width - 10f, lineY),
                            strokeWidth = 4.dp.toPx()
                        )
                    }

                    // Scanner Status overlay
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                modifier = Modifier
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(Color.Black.copy(alpha = 0.6f))
                                    .border(1.dp, GlassBorderSubtle, RoundedCornerShape(16.dp))
                                    .padding(horizontal = 10.dp, vertical = 5.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(8.dp)
                                        .clip(CircleShape)
                                        .background(ElectricLime)
                                )
                                Text(
                                    text = "Escáner Activo",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                    color = TextPrimary
                                )
                            }

                            // Torch / Flash Toggle
                            Box(
                                modifier = Modifier
                                    .size(36.dp)
                                    .clip(CircleShape)
                                    .background(if (isFlashOn) ElectricLime else Color.Black.copy(alpha = 0.5f))
                                    .border(1.dp, GlassBorderSubtle, CircleShape)
                                    .clickable { isFlashOn = !isFlashOn },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    Icons.Default.FlashOn,
                                    contentDescription = "Flash",
                                    tint = if (isFlashOn) OnElectricLime else Color.White,
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                        }

                        // Bottom Actions: Manual Entry & Quick Trigger
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Button(
                                onClick = onOpenManualEntry,
                                shape = RoundedCornerShape(16.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color(0x33FFFFFF),
                                    contentColor = Color.White
                                ),
                                border = BorderStroke(1.dp, GlassBorderSubtle),
                                modifier = Modifier.testTag("manual_entry_button")
                            ) {
                                Icon(Icons.Default.Edit, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Entrada Manual", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                            }

                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Button(
                                    onClick = { onSimulateScan(false) },
                                    shape = RoundedCornerShape(16.dp),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = ElectricLime,
                                        contentColor = OnElectricLime
                                    ),
                                    modifier = Modifier.testTag("simulate_valid_scan_button")
                                ) {
                                    Icon(Icons.Default.Fingerprint, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Escanear", fontSize = 12.sp, fontWeight = FontWeight.Black)
                                }

                                Button(
                                    onClick = { onSimulateScan(true) },
                                    shape = RoundedCornerShape(16.dp),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = Color(0xFF690005),
                                        contentColor = Color.White
                                    ),
                                    modifier = Modifier.testTag("simulate_expired_scan_button")
                                ) {
                                    Icon(Icons.Default.Block, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text("Vencido", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
            }
        }

        // REAL-TIME ACCESS FEED (onSnapshot Firestore & Audio Feedback)
        item {
            RealTimeAccessFeed(
                gymId = "gym_abc_123",
                initialEvents = events,
                onResolveDenied = { onOpenManualEntry() }
            )
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }
    }
}

