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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDownward
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Restaurant
import androidx.compose.material.icons.filled.Timer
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.GymUser
import com.example.model.Membership
import com.example.model.NutritionPlan
import com.example.model.TrainingPlan
import com.example.ui.GymflowUiState
import com.example.ui.theme.ElectricLime
import com.example.ui.theme.GlassBorder
import com.example.ui.theme.GlassBorderSubtle
import com.example.ui.theme.GlassCanvasBackground
import com.example.ui.theme.GlassCardBackground
import com.example.ui.theme.GlassCardBackgroundDark
import com.example.ui.theme.GlassHighlight
import com.example.ui.theme.OnElectricLime
import com.example.ui.theme.OnSurfaceLavender
import com.example.ui.theme.OnSurfaceVariantMuted
import com.example.ui.theme.TextMuted
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

@Composable
fun DashboardScreen(
    user: GymUser,
    membership: Membership,
    trainingPlan: TrainingPlan,
    proposedPlan: TrainingPlan?,
    nutritionPlan: NutritionPlan,
    uiState: GymflowUiState,
    onOpenQr: () -> Unit,
    onToggleCheckIn: () -> Unit,
    onReviewProposed: () -> Unit,
    onRegenerateNutrition: () -> Unit,
    modifier: Modifier = Modifier
) {
    val infiniteTransition = rememberInfiniteTransition(label = "scan_transition")
    val scanY by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(2200, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "scan_y"
    )

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(GlassCanvasBackground)
            .padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        item { Spacer(modifier = Modifier.height(4.dp)) }

        // Proposed Routine Alert Banner (Frosted Glass AI Banner)
        if (proposedPlan != null) {
            item {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(20.dp))
                        .clickable { onReviewProposed() }
                        .testTag("proposed_plan_banner"),
                    shape = RoundedCornerShape(20.dp),
                    border = BorderStroke(1.dp, ElectricLime.copy(alpha = 0.6f)),
                    colors = CardDefaults.cardColors(containerColor = Color(0x26C6FF00))
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(
                                Brush.horizontalGradient(
                                    colors = listOf(
                                        Color(0x33C6FF00),
                                        Color(0x1A14141E)
                                    )
                                )
                            )
                            .padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(40.dp)
                                    .clip(CircleShape)
                                    .background(ElectricLime.copy(alpha = 0.2f))
                                    .border(1.dp, ElectricLime.copy(alpha = 0.5f), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = ElectricLime)
                            }
                            Column {
                                Text(
                                    text = "NUEVO PLAN IA DISPONIBLE",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = 1.sp),
                                    color = ElectricLime
                                )
                                Text(
                                    text = proposedPlan.nombre,
                                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold),
                                    color = TextPrimary
                                )
                            }
                        }

                        Button(
                            onClick = onReviewProposed,
                            colors = ButtonDefaults.buttonColors(containerColor = ElectricLime, contentColor = OnElectricLime),
                            shape = RoundedCornerShape(16.dp)
                        ) {
                            Text("Revisar", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        // ACCESS PASS QR CARD (Frosted Glass Card)
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("access_pass_card"),
                shape = RoundedCornerShape(24.dp),
                border = BorderStroke(1.dp, GlassBorder),
                colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            Brush.linearGradient(
                                colors = listOf(
                                    Color(0x33FFFFFF),
                                    Color(0x0FFFFFFF),
                                    Color(0x05FFFFFF)
                                )
                            )
                        )
                        .padding(20.dp)
                ) {
                    Column {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = "PASE DE ACCESO DIGITAL",
                                    style = MaterialTheme.typography.labelSmall.copy(
                                        fontWeight = FontWeight.Bold,
                                        letterSpacing = 2.sp
                                    ),
                                    color = ElectricLime
                                )
                                Text(
                                    text = "Listo para entrenar",
                                    style = MaterialTheme.typography.titleLarge.copy(
                                        fontWeight = FontWeight.Bold
                                    ),
                                    color = TextPrimary
                                )
                            }

                            // Pro Member Badge (Frosted Pill)
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(20.dp))
                                    .background(ElectricLime)
                                    .padding(horizontal = 12.dp, vertical = 6.dp)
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

                        Spacer(modifier = Modifier.height(20.dp))

                        // QR Preview Box
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(110.dp)
                                    .clip(RoundedCornerShape(18.dp))
                                    .background(Color.White)
                                    .border(2.dp, GlassHighlight, RoundedCornerShape(18.dp))
                                    .clickable { onOpenQr() }
                                    .padding(8.dp)
                                    .testTag("qr_preview_box"),
                                contentAlignment = Alignment.Center
                            ) {
                                Canvas(modifier = Modifier.size(94.dp)) {
                                    val cellSize = size.width / 8f
                                    // Top-left finder
                                    drawRect(Color.Black, Offset(0f, 0f), Size(cellSize * 2.5f, cellSize * 2.5f))
                                    drawRect(Color.White, Offset(cellSize * 0.4f, cellSize * 0.4f), Size(cellSize * 1.7f, cellSize * 1.7f))
                                    drawRect(Color.Black, Offset(cellSize * 0.8f, cellSize * 0.8f), Size(cellSize * 0.9f, cellSize * 0.9f))

                                    // Top-right finder
                                    drawRect(Color.Black, Offset(size.width - cellSize * 2.5f, 0f), Size(cellSize * 2.5f, cellSize * 2.5f))
                                    drawRect(Color.White, Offset(size.width - cellSize * 2.1f, cellSize * 0.4f), Size(cellSize * 1.7f, cellSize * 1.7f))
                                    drawRect(Color.Black, Offset(size.width - cellSize * 1.7f, cellSize * 0.8f), Size(cellSize * 0.9f, cellSize * 0.9f))

                                    // Bottom-left finder
                                    drawRect(Color.Black, Offset(0f, size.height - cellSize * 2.5f), Size(cellSize * 2.5f, cellSize * 2.5f))
                                    drawRect(Color.White, Offset(cellSize * 0.4f, size.height - cellSize * 2.1f), Size(cellSize * 1.7f, cellSize * 1.7f))
                                    drawRect(Color.Black, Offset(cellSize * 0.8f, size.height - cellSize * 1.7f), Size(cellSize * 0.9f, cellSize * 0.9f))

                                    // Interior dots
                                    drawRect(Color.Black, Offset(cellSize * 3f, cellSize * 3f), Size(cellSize, cellSize))
                                    drawRect(Color.Black, Offset(cellSize * 4.5f, cellSize * 3.5f), Size(cellSize, cellSize))
                                    drawRect(Color.Black, Offset(cellSize * 3.5f, cellSize * 5f), Size(cellSize, cellSize))

                                    // Animated scan line
                                    val y = size.height * scanY
                                    drawLine(
                                        color = Color(0xFFC6FF00),
                                        start = Offset(0f, y),
                                        end = Offset(size.width, y),
                                        strokeWidth = 4f
                                    )
                                }
                            }

                            Column(
                                modifier = Modifier.weight(1f).padding(start = 16.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Icon(Icons.Default.CheckCircle, contentDescription = null, tint = ElectricLime, modifier = Modifier.size(16.dp))
                                    Text("Próxima Renovación", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                                }
                                Text("24 Oct, 2026", style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold), color = TextPrimary)
                                Text("$149.00 / mes", style = MaterialTheme.typography.bodySmall, color = ElectricLime)

                                OutlinedButton(
                                    onClick = onOpenQr,
                                    modifier = Modifier.fillMaxWidth().height(36.dp),
                                    shape = RoundedCornerShape(12.dp),
                                    border = BorderStroke(1.dp, ElectricLime.copy(alpha = 0.5f)),
                                    colors = ButtonDefaults.outlinedButtonColors(contentColor = ElectricLime)
                                ) {
                                    Icon(Icons.Default.QrCode, contentDescription = null, modifier = Modifier.size(14.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Ampliar QR", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
            }
        }

        // ACTIVE WORKOUT TIMER (Frosted Glass Container)
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("active_timer_card"),
                shape = RoundedCornerShape(24.dp),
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
                                    .background(if (uiState.isTimerActive) ElectricLime else Color.Gray)
                            )
                            Text(
                                text = "TIEMPO DE ENTRENAMIENTO",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = 1.5.sp),
                                color = if (uiState.isTimerActive) ElectricLime else TextMuted
                            )
                        }

                        Text(
                            text = if (uiState.isTimerActive) "Dentro del gimnasio" else "Fuera de instalaciones",
                            style = MaterialTheme.typography.labelSmall,
                            color = TextMuted
                        )
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                Icons.Default.Timer,
                                contentDescription = null,
                                tint = if (uiState.isTimerActive) ElectricLime else TextMuted,
                                modifier = Modifier.size(32.dp)
                            )
                            Spacer(modifier = Modifier.width(12.dp))
                            Text(
                                text = uiState.activeTimerString,
                                style = MaterialTheme.typography.headlineLarge.copy(
                                    fontWeight = FontWeight.Black,
                                    letterSpacing = 2.sp
                                ),
                                color = if (uiState.isTimerActive) TextPrimary else TextMuted
                            )
                        }

                        Button(
                            onClick = onToggleCheckIn,
                            shape = RoundedCornerShape(16.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (uiState.isTimerActive) Color(0xFF690005) else ElectricLime,
                                contentColor = if (uiState.isTimerActive) Color.White else OnElectricLime
                            ),
                            modifier = Modifier.testTag("toggle_check_in_button")
                        ) {
                            Text(
                                text = if (uiState.isTimerActive) "Finalizar" else "Registrar Entrada",
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.sp
                            )
                        }
                    }
                }
            }
        }

        // TODAY'S BLUEPRINT SECTION (Workout + Nutrition)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Plan del Día",
                    style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                    color = TextPrimary
                )
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = ElectricLime, modifier = Modifier.size(14.dp))
                    Text(
                        text = "IA ACTIVA",
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Black, letterSpacing = 1.sp),
                        color = ElectricLime
                    )
                }
            }
        }

        // WORKOUT PROTOCOL CARD (Frosted Glass)
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("workout_blueprint_card"),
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
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .clip(CircleShape)
                                    .background(ElectricLime.copy(alpha = 0.15f))
                                    .border(1.dp, ElectricLime.copy(alpha = 0.4f), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.FitnessCenter, contentDescription = null, tint = ElectricLime, modifier = Modifier.size(20.dp))
                            }
                            Column {
                                Text(
                                    text = "RUTINA DE ENTRENAMIENTO",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                    color = ElectricLime
                                )
                                Text(
                                    text = trainingPlan.nombre,
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                    color = TextPrimary
                                )
                            }
                        }

                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color(0x26FFFFFF))
                                .border(1.dp, GlassBorderSubtle, RoundedCornerShape(12.dp))
                                .padding(horizontal = 10.dp, vertical = 4.dp)
                        ) {
                            Text("60 Min", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Exercise movements list
                    trainingPlan.sesiones.firstOrNull()?.ejercicios?.take(3)?.forEach { ex ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Box(
                                    modifier = Modifier
                                        .size(6.dp)
                                        .clip(CircleShape)
                                        .background(ElectricLime)
                                    )
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(ex.nombre, style = MaterialTheme.typography.bodyMedium, color = TextPrimary)
                            }
                            Text(
                                "${ex.series} × ${ex.repeticiones} @ ${ex.loadLbs} lbs",
                                style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
                                color = ElectricLime
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Button(
                        onClick = {},
                        modifier = Modifier.fillMaxWidth().height(42.dp),
                        shape = RoundedCornerShape(16.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = ElectricLime, contentColor = OnElectricLime)
                    ) {
                        Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Iniciar Rutina Ahora", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // NUTRITION DIRECTIVE CARD (Frosted Glass)
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("nutrition_blueprint_card"),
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
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFFFFD54F).copy(alpha = 0.15f))
                                    .border(1.dp, Color(0xFFFFD54F).copy(alpha = 0.4f), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Restaurant, contentDescription = null, tint = Color(0xFFFFD54F), modifier = Modifier.size(20.dp))
                            }
                            Column {
                                Text(
                                    text = "DIRECTIVA NUTRICIONAL",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                    color = Color(0xFFFFD54F)
                                )
                                Text(
                                    text = nutritionPlan.title,
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                    color = TextPrimary
                                )
                            }
                        }

                        IconButton(onClick = onRegenerateNutrition) {
                            Icon(Icons.Default.Refresh, contentDescription = "Regenerar", tint = TextSecondary)
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceAround
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Calorías", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                            Text("${nutritionPlan.dailyTargetKcal} kcal", style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold), color = TextPrimary)
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Proteínas", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                            Text("${nutritionPlan.proteinGrams}g", style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold), color = ElectricLime)
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Carbos", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                            Text("${nutritionPlan.carbsGrams}g", style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold), color = Color(0xFFFFD54F))
                        }
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("Grasas", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                            Text("${nutritionPlan.fatsGrams}g", style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold), color = Color(0xFFFF8A65))
                        }
                    }
                }
            }
        }

        // VITALS & PROGRESS METRICS (Frosted Glass Cards)
        item {
            Text(
                text = "Métricas y Composición Corporal",
                style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                color = TextPrimary
            )
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                // Weight Card
                Card(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(20.dp),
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
                            .padding(16.dp)
                    ) {
                        Text("Peso Corporal", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("${user.weightLbs} lbs", style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Black), color = TextPrimary)
                        Spacer(modifier = Modifier.height(6.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.ArrowDownward, contentDescription = null, tint = ElectricLime, modifier = Modifier.size(12.dp))
                            Text("1.2 lbs esta semana", style = MaterialTheme.typography.labelSmall, color = ElectricLime)
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        // Sparkline chart
                        Canvas(modifier = Modifier.fillMaxWidth().height(24.dp)) {
                            val path = Path().apply {
                                moveTo(0f, size.height * 0.8f)
                                lineTo(size.width * 0.3f, size.height * 0.6f)
                                lineTo(size.width * 0.6f, size.height * 0.5f)
                                lineTo(size.width, size.height * 0.2f)
                            }
                            drawPath(path, Color(0xFFC6FF00), style = Stroke(width = 4f))
                        }
                    }
                }

                // Body Fat Card
                Card(
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(20.dp),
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
                            .padding(16.dp)
                    ) {
                        Text("Grasa Corporal", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("${user.bodyFatPct}%", style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Black), color = TextPrimary)
                        Spacer(modifier = Modifier.height(6.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.ArrowDownward, contentDescription = null, tint = ElectricLime, modifier = Modifier.size(12.dp))
                            Text("0.4% este ciclo", style = MaterialTheme.typography.labelSmall, color = ElectricLime)
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        Canvas(modifier = Modifier.fillMaxWidth().height(24.dp)) {
                            val path = Path().apply {
                                moveTo(0f, size.height * 0.7f)
                                lineTo(size.width * 0.4f, size.height * 0.6f)
                                lineTo(size.width * 0.7f, size.height * 0.3f)
                                lineTo(size.width, size.height * 0.15f)
                            }
                            drawPath(path, Color(0xFFC6FF00), style = Stroke(width = 4f))
                        }
                    }
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }
    }
}

