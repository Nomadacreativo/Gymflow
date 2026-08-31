package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Restaurant
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.GymUser
import com.example.model.NutritionPlan
import com.example.model.TrainingPlan
import com.example.ui.GymflowUiState
import com.example.ui.theme.ElectricLime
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
fun CoachHubScreen(
    athletes: List<GymUser>,
    selectedAthlete: GymUser,
    trainingPlan: TrainingPlan,
    nutritionPlan: NutritionPlan,
    uiState: GymflowUiState,
    onSearchChanged: (String) -> Unit,
    onSelectAthlete: (GymUser) -> Unit,
    onGenerateAiRoutine: (GymUser) -> Unit,
    onOpenAddMovement: () -> Unit,
    onRegenerateNutrition: () -> Unit,
    modifier: Modifier = Modifier
) {
    var activeAthlete by remember { mutableStateOf(selectedAthlete) }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(GlassCanvasBackground)
            .padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        item { Spacer(modifier = Modifier.height(4.dp)) }

        // SEARCH BAR (Frosted Glass Search)
        item {
            OutlinedTextField(
                value = uiState.coachSearchQuery,
                onValueChange = onSearchChanged,
                placeholder = { Text("Buscar atletas por nombre u objetivo...", color = TextMuted) },
                leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, tint = TextMuted) },
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("coach_search_input"),
                shape = RoundedCornerShape(16.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = Color(0x14FFFFFF),
                    unfocusedContainerColor = Color(0x0DFFFFFF),
                    focusedBorderColor = ElectricLime,
                    unfocusedBorderColor = GlassBorder,
                    focusedTextColor = TextPrimary,
                    unfocusedTextColor = TextPrimary,
                    cursorColor = ElectricLime
                ),
                singleLine = true
            )
        }

        // ACTIVE CLIENTS CAROUSEL (Frosted Glass Cards)
        item {
            Column {
                Text(
                    text = "Atletas Asignados",
                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                    color = TextPrimary
                )
                Spacer(modifier = Modifier.height(12.dp))

                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    items(athletes) { athlete ->
                        val isSelected = activeAthlete.userId == athlete.userId
                        Card(
                            modifier = Modifier
                                .width(170.dp)
                                .clip(RoundedCornerShape(18.dp))
                                .border(
                                    width = if (isSelected) 1.5.dp else 1.dp,
                                    color = if (isSelected) ElectricLime else GlassBorder,
                                    shape = RoundedCornerShape(18.dp)
                                )
                                .clickable {
                                    activeAthlete = athlete
                                    onSelectAthlete(athlete)
                                }
                                .testTag("athlete_card_${athlete.userId}"),
                            colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
                        ) {
                            Column(
                                modifier = Modifier
                                    .background(
                                        Brush.verticalGradient(
                                            colors = listOf(
                                                if (isSelected) Color(0x28FFFFFF) else Color(0x14FFFFFF),
                                                Color(0x08FFFFFF)
                                            )
                                        )
                                    )
                                    .padding(14.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(CircleShape)
                                            .background(Color(0x33C6FF00))
                                            .border(1.dp, ElectricLime.copy(alpha = 0.4f), CircleShape),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            text = athlete.initials,
                                            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Bold),
                                            color = ElectricLime
                                        )
                                    }

                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(ElectricLime.copy(alpha = 0.15f))
                                            .border(1.dp, ElectricLime.copy(alpha = 0.3f), RoundedCornerShape(10.dp))
                                            .padding(horizontal = 6.dp, vertical = 2.dp)
                                    ) {
                                        Text(
                                            text = athlete.currentGoal,
                                            style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp, fontWeight = FontWeight.Bold),
                                            color = ElectricLime
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.height(10.dp))
                                Text(
                                    text = athlete.fullName,
                                    style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold),
                                    color = TextPrimary
                                )
                                Text(
                                    text = "${athlete.weightLbs} lbs · ${athlete.bodyFatPct}% GC",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = TextMuted
                                )

                                Spacer(modifier = Modifier.height(10.dp))
                                LinearProgressIndicator(
                                    progress = { athlete.coachProgressPct / 100f },
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(6.dp)
                                        .clip(RoundedCornerShape(3.dp)),
                                    color = ElectricLime,
                                    trackColor = Color(0x33FFFFFF),
                                )
                            }
                        }
                    }
                }
            }
        }

        // AI BLUEPRINT GENERATOR HERO CARD (Frosted Glass Container)
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("ai_blueprint_generator_card"),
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
                                    Color(0x24FFFFFF),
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
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .clip(CircleShape)
                                    .background(ElectricLime.copy(alpha = 0.2f))
                                    .border(1.dp, ElectricLime.copy(alpha = 0.4f), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    Icons.Default.Psychology,
                                    contentDescription = null,
                                    tint = ElectricLime,
                                    modifier = Modifier.size(22.dp)
                                )
                            }
                            Column {
                                Text(
                                    text = "SINTETIZADOR DE PLANES CON IA",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = 1.sp),
                                    color = ElectricLime
                                )
                                Text(
                                    text = "Rutina Hiperpersonalizada",
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                    color = TextPrimary
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "Atleta seleccionado: ${activeAthlete.fullName} · Objetivo: ${activeAthlete.currentGoal} (${activeAthlete.weightLbs} lbs). Emplea razonamiento Gemini AI para optimizar tensión mecánica y volumen.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextMuted
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    Button(
                        onClick = { onGenerateAiRoutine(activeAthlete) },
                        enabled = !uiState.isGeneratingAi,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .testTag("generate_ai_routine_button"),
                        shape = RoundedCornerShape(16.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = ElectricLime,
                            contentColor = OnElectricLime
                        )
                    ) {
                        if (uiState.isGeneratingAi) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(20.dp),
                                color = OnElectricLime,
                                strokeWidth = 2.dp
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Sintetizando Protocolo...", fontWeight = FontWeight.Bold)
                        } else {
                            Icon(Icons.Default.Bolt, contentDescription = null, modifier = Modifier.size(20.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("GENERAR RUTINA CON GEMINI AI ⚡", fontWeight = FontWeight.Black)
                        }
                    }
                }
            }
        }

        // TODAY'S PROTOCOL MOVEMENTS EDITOR
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Ejercicios del Protocolo Activo",
                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                    color = TextPrimary
                )
                Text(
                    text = trainingPlan.nombre,
                    style = MaterialTheme.typography.labelSmall,
                    color = ElectricLime
                )
            }
        }

        items(trainingPlan.sesiones.firstOrNull()?.ejercicios ?: emptyList()) { ex ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("exercise_item_${ex.id}"),
                shape = RoundedCornerShape(16.dp),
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
                    Column(modifier = Modifier.weight(1f)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text(
                                text = ex.nombre,
                                style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Bold),
                                color = TextPrimary
                            )
                            if (ex.isAiRecommended) {
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(ElectricLime.copy(alpha = 0.15f))
                                        .border(1.dp, ElectricLime.copy(alpha = 0.3f), RoundedCornerShape(8.dp))
                                        .padding(horizontal = 6.dp, vertical = 2.dp)
                                ) {
                                    Text(
                                        text = "Carga IA",
                                        style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp, fontWeight = FontWeight.Bold),
                                        color = ElectricLime
                                    )
                                }
                            }
                        }
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = ex.category,
                            style = MaterialTheme.typography.labelSmall,
                            color = TextMuted
                        )
                    }

                    Column(horizontalAlignment = Alignment.End) {
                        Text(
                            text = "${ex.series} Series × ${ex.repeticiones}",
                            style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold),
                            color = TextPrimary
                        )
                        Text(
                            text = "@ ${ex.loadLbs} lbs",
                            style = MaterialTheme.typography.labelSmall,
                            color = ElectricLime
                        )
                    }
                }
            }
        }

        // ADD MOVEMENT BUTTON
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color(0x14FFFFFF))
                    .border(1.dp, GlassBorder, RoundedCornerShape(16.dp))
                    .clickable { onOpenAddMovement() }
                    .padding(vertical = 14.dp)
                    .testTag("add_movement_trigger"),
                contentAlignment = Alignment.Center
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(Icons.Default.Add, contentDescription = null, tint = ElectricLime, modifier = Modifier.size(18.dp))
                    Text(
                        text = "Añadir Ejercicio Personalizado",
                        style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold),
                        color = ElectricLime
                    )
                }
            }
        }

        // NUTRITION DIRECTIVE
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("coach_nutrition_directive_card"),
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
                                    .size(36.dp)
                                    .clip(CircleShape)
                                    .background(WarningYellow.copy(alpha = 0.15f))
                                    .border(1.dp, WarningYellow.copy(alpha = 0.4f), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Default.Restaurant, contentDescription = null, tint = WarningYellow, modifier = Modifier.size(18.dp))
                            }
                            Column {
                                Text(
                                    text = "DIRECTIVA NUTRICIONAL",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                    color = WarningYellow
                                )
                                Text(
                                    text = "Meta Diaria: ${nutritionPlan.dailyTargetKcal} kcal",
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                    color = TextPrimary
                                )
                            }
                        }

                        IconButton(onClick = onRegenerateNutrition) {
                            Icon(Icons.Default.Refresh, contentDescription = "Regenerar", tint = TextSecondary)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Progress Bars for Macros
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("Proteínas (${nutritionPlan.proteinGrams}g)", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text("Meta: 220g", style = MaterialTheme.typography.labelSmall, color = ElectricLime)
                        }
                        LinearProgressIndicator(
                            progress = { (nutritionPlan.proteinGrams / 240f).coerceIn(0f, 1f) },
                            modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
                            color = ElectricLime,
                            trackColor = Color(0x33FFFFFF)
                        )

                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("Carbohidratos (${nutritionPlan.carbsGrams}g)", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                            Text("Meta: 400g", style = MaterialTheme.typography.labelSmall, color = WarningYellow)
                        }
                        LinearProgressIndicator(
                            progress = { (nutritionPlan.carbsGrams / 450f).coerceIn(0f, 1f) },
                            modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
                            color = WarningYellow,
                            trackColor = Color(0x33FFFFFF)
                        )
                    }
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }
    }
}

