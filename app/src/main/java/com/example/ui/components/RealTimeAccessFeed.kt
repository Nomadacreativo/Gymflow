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
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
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
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ErrorOutline
import androidx.compose.material.icons.filled.Fingerprint
import androidx.compose.material.icons.filled.QrCode
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Sensors
import androidx.compose.material.icons.automirrored.filled.VolumeOff
import androidx.compose.material.icons.automirrored.filled.VolumeUp
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.AccessEvent
import com.example.ui.theme.ElectricLime
import com.example.ui.theme.GlassBorder
import com.example.ui.theme.GlassBorderSubtle
import com.example.ui.theme.GlassCardBackgroundDark
import com.example.ui.theme.OnElectricLime
import com.example.ui.theme.TextMuted
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary
import com.example.ui.theme.WarningYellow
import com.example.util.AudioFeedbackPlayer
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ListenerRegistration
import com.google.firebase.firestore.Query
import kotlinx.coroutines.delay

/**
 * RealTimeAccessFeed Component.
 * Connects directly to Firestore via onSnapshot (addSnapshotListener) on the 'access_events' collection
 * and automatically updates the check-in history stream while playing instant audio confirmation cues
 * based on access validation result (Permitted -> Success Chime, Denied -> Warning Buzzer).
 */
@Composable
fun RealTimeAccessFeed(
    gymId: String = "gym_abc_123",
    initialEvents: List<AccessEvent> = emptyList(),
    onResolveDenied: (AccessEvent) -> Unit = {},
    modifier: Modifier = Modifier
) {
    val haptic = LocalHapticFeedback.current
    var isAudioEnabled by remember { mutableStateOf(AudioFeedbackPlayer.isSoundEnabled) }
    var searchQuery by remember { mutableStateOf("") }
    var selectedFilter by remember { mutableStateOf("Todos") }
    var latestAlertMessage by remember { mutableStateOf<String?>(null) }
    var isLatestAlertSuccess by remember { mutableStateOf(true) }
    var latestAlertId by remember { mutableStateOf(0L) }

    // Auto-dismiss real-time alert banner after 5 seconds
    LaunchedEffect(latestAlertId, latestAlertMessage) {
        if (latestAlertMessage != null) {
            delay(5000L)
            latestAlertMessage = null
        }
    }

    // Real-time access events collection list
    val liveEvents = remember { mutableStateListOf<AccessEvent>().apply { addAll(initialEvents) } }
    val observedEventIds = remember { mutableSetOf<String>().apply { addAll(initialEvents.map { it.eventId }) } }

    // Pulsing radar animation for live status
    val infiniteTransition = rememberInfiniteTransition(label = "pulse_radar")
    val radarScale by infiniteTransition.animateFloat(
        initialValue = 0.8f,
        targetValue = 1.3f,
        animationSpec = infiniteRepeatable(
            animation = tween(1200, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "radar_scale"
    )

    // Sync with external initial events if updated
    LaunchedEffect(initialEvents) {
        if (initialEvents.isNotEmpty()) {
            val newOnes = initialEvents.filter { it.eventId !in observedEventIds }
            if (newOnes.isNotEmpty()) {
                newOnes.forEach { ev ->
                    observedEventIds.add(ev.eventId)
                    liveEvents.add(0, ev)
                }
            }
        }
    }

    // Firestore onSnapshot Listener for 'access_events' collection
    DisposableEffect(gymId) {
        var listener: ListenerRegistration? = null
        try {
            val firestore = FirebaseFirestore.getInstance()
            listener = firestore.collection("gyms")
                .document(gymId)
                .collection("access_events")
                .orderBy("rawTimestamp", Query.Direction.DESCENDING)
                .limit(50)
                .addSnapshotListener { snapshot, error ->
                    if (error != null) {
                        return@addSnapshotListener
                    }

                    if (snapshot != null) {
                        val incomingEvents = snapshot.documents.mapNotNull { doc ->
                            try {
                                AccessEvent(
                                    eventId = doc.getString("eventId") ?: doc.id,
                                    gymId = doc.getString("gymId") ?: gymId,
                                    userId = doc.getString("userId"),
                                    userName = doc.getString("userName") ?: "Socio",
                                    userPhoto = doc.getString("userPhoto") ?: "",
                                    planName = doc.getString("planName") ?: "Pro Member",
                                    deviceId = doc.getString("deviceId") ?: "dev_01",
                                    deviceName = doc.getString("deviceName") ?: "Torniquete Principal",
                                    tipo = doc.getString("tipo") ?: "entrada",
                                    metodo = doc.getString("metodo") ?: "qr",
                                    estado = doc.getString("estado") ?: "permitido",
                                    motivoDenegado = doc.getString("motivoDenegado"),
                                    eventoAt = doc.getString("eventoAt") ?: "Ahora",
                                    rawTimestamp = doc.getLong("rawTimestamp") ?: System.currentTimeMillis()
                                )
                            } catch (e: Exception) {
                                null
                            }
                        }

                        // Identify freshly added events that were not previously seen
                        val newlyReceived = incomingEvents.filter { it.eventId !in observedEventIds }
                        if (newlyReceived.isNotEmpty()) {
                            newlyReceived.reversed().forEach { newEvent ->
                                observedEventIds.add(newEvent.eventId)
                                liveEvents.add(0, newEvent)

                                // Trigger sound and haptic confirmation depending on result
                                val isDenied = newEvent.estado == "denegado" ||
                                        newEvent.tipo == "denegado" ||
                                        newEvent.motivoDenegado != null ||
                                        newEvent.planName.contains("Expired", ignoreCase = true) ||
                                        newEvent.planName.contains("Vencid", ignoreCase = true)

                                val isManual = newEvent.metodo == "manual"

                                if (isDenied) {
                                    AudioFeedbackPlayer.playAccessDenied()
                                    haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                    latestAlertMessage = "Acceso Denegado: ${newEvent.userName} (Membresía Vencida)"
                                    isLatestAlertSuccess = false
                                    latestAlertId += 1L
                                } else if (isManual) {
                                    AudioFeedbackPlayer.playManualOverride()
                                    haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                    latestAlertMessage = "Pase Manual Autorizado: ${newEvent.userName}"
                                    isLatestAlertSuccess = true
                                    latestAlertId += 1L
                                } else {
                                    AudioFeedbackPlayer.playAccessGranted()
                                    haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                    latestAlertMessage = "Acceso Autorizado: ${newEvent.userName} (${newEvent.metodo.uppercase()})"
                                    isLatestAlertSuccess = true
                                    latestAlertId += 1L
                                }
                            }
                        }
                    }
                }
        } catch (e: Exception) {
            // Graceful fallback when running in local sandbox without active Cloud backend
        }

        onDispose {
            listener?.remove()
        }
    }

    // Filtered list based on search and selected filter chip
    val filteredList = liveEvents.filter { event ->
        val matchesSearch = searchQuery.isBlank() ||
                event.userName.contains(searchQuery, ignoreCase = true) ||
                event.userId?.contains(searchQuery, ignoreCase = true) == true ||
                event.planName.contains(searchQuery, ignoreCase = true)

        val isDenied = event.estado == "denegado" || event.planName.contains("Expired", ignoreCase = true) || event.planName.contains("Vencid", ignoreCase = true)
        val isManual = event.metodo == "manual" || event.planName.contains("Manual", ignoreCase = true)

        val matchesFilter = when (selectedFilter) {
            "Permitidos" -> !isDenied
            "Denegados" -> isDenied
            "Manuales" -> isManual
            else -> true
        }

        matchesSearch && matchesFilter
    }

    val permittedCount = liveEvents.count { it.estado == "permitido" && !it.planName.contains("Expired", ignoreCase = true) }
    val deniedCount = liveEvents.count { it.estado == "denegado" || it.planName.contains("Expired", ignoreCase = true) || it.planName.contains("Vencid", ignoreCase = true) }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .testTag("real_time_access_feed_container")
    ) {
        // HEADER WITH STATUS & AUDIO CONTROLS
        Card(
            modifier = Modifier.fillMaxWidth(),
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
                                Color(0x22FFFFFF),
                                Color(0x0AFFFFFF)
                            )
                        )
                    )
                    .padding(16.dp)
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
                        Box(contentAlignment = Alignment.Center) {
                            Box(
                                modifier = Modifier
                                    .size(14.dp)
                                    .scale(radarScale)
                                    .clip(CircleShape)
                                    .background(ElectricLime.copy(alpha = 0.35f))
                            )
                            Box(
                                modifier = Modifier
                                    .size(8.dp)
                                    .clip(CircleShape)
                                    .background(ElectricLime)
                            )
                        }

                        Column {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(
                                    text = "onSnapshot FIRESTORE",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = 1.2.sp),
                                    color = ElectricLime
                                )
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(Color(0x33C6FF00))
                                        .padding(horizontal = 6.dp, vertical = 2.dp)
                                ) {
                                    Text("LIVE FEED", style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp, fontWeight = FontWeight.Black), color = ElectricLime)
                                }
                            }
                            Text(
                                text = "Colección 'access_events'",
                                style = MaterialTheme.typography.bodySmall,
                                color = TextMuted
                            )
                        }
                    }

                    // Audio Confirmation Mute/Unmute Toggle
                    IconButton(
                        onClick = {
                            isAudioEnabled = !isAudioEnabled
                            AudioFeedbackPlayer.isSoundEnabled = isAudioEnabled
                            if (isAudioEnabled) {
                                AudioFeedbackPlayer.playAccessGranted()
                            }
                        },
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(if (isAudioEnabled) Color(0x33C6FF00) else Color(0x22FFFFFF))
                            .border(1.dp, if (isAudioEnabled) ElectricLime.copy(alpha = 0.5f) else GlassBorderSubtle, CircleShape)
                            .testTag("audio_feedback_toggle_button")
                    ) {
                        Icon(
                            imageVector = if (isAudioEnabled) Icons.AutoMirrored.Filled.VolumeUp else Icons.AutoMirrored.Filled.VolumeOff,
                            contentDescription = if (isAudioEnabled) "Silenciar Audio" else "Activar Audio",
                            tint = if (isAudioEnabled) ElectricLime else TextMuted,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Real-time Counters Row
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color(0x1AFFFFFF))
                            .border(1.dp, GlassBorderSubtle, RoundedCornerShape(12.dp))
                            .padding(10.dp)
                    ) {
                        Column {
                            Text("Total Registros", style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp), color = TextMuted)
                            Spacer(modifier = Modifier.height(2.dp))
                            Text("${liveEvents.size}", style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold), color = TextPrimary)
                        }
                    }

                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color(0x1AC6FF00))
                            .border(1.dp, ElectricLime.copy(alpha = 0.3f), RoundedCornerShape(12.dp))
                            .padding(10.dp)
                    ) {
                        Column {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = ElectricLime, modifier = Modifier.size(12.dp))
                                Text("Permitidos", style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp), color = ElectricLime)
                            }
                            Spacer(modifier = Modifier.height(2.dp))
                            Text("$permittedCount", style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold), color = ElectricLime)
                        }
                    }

                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color(0x22FF5252))
                            .border(1.dp, Color(0xFFFF5252).copy(alpha = 0.4f), RoundedCornerShape(12.dp))
                            .padding(10.dp)
                    ) {
                        Column {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                Icon(Icons.Default.ErrorOutline, contentDescription = null, tint = Color(0xFFFF5252), modifier = Modifier.size(12.dp))
                                Text("Denegados", style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp), color = Color(0xFFFF5252))
                            }
                            Spacer(modifier = Modifier.height(2.dp))
                            Text("$deniedCount", style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold), color = Color(0xFFFF5252))
                        }
                    }
                }
            }
        }

        // Real-time Audio Toast Alert Banner
        AnimatedVisibility(
            visible = latestAlertMessage != null,
            enter = fadeIn() + slideInVertically(),
            exit = fadeOut() + slideOutVertically()
        ) {
            latestAlertMessage?.let { msg ->
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 10.dp)
                        .clickable { latestAlertMessage = null },
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(
                        1.dp,
                        if (isLatestAlertSuccess) ElectricLime.copy(alpha = 0.6f) else Color(0xFFFF5252).copy(alpha = 0.6f)
                    ),
                    colors = CardDefaults.cardColors(
                        containerColor = if (isLatestAlertSuccess) Color(0x2E00E676) else Color(0x33D50000)
                    )
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Icon(
                            imageVector = if (isLatestAlertSuccess) Icons.Default.Sensors else Icons.Default.Warning,
                            contentDescription = null,
                            tint = if (isLatestAlertSuccess) ElectricLime else Color(0xFFFF5252),
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = msg,
                            style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Bold),
                            color = TextPrimary,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // SEARCH BAR
        OutlinedTextField(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            placeholder = { Text("Buscar en eventos en vivo...", color = TextMuted) },
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, tint = TextMuted) },
            modifier = Modifier
                .fillMaxWidth()
                .testTag("real_time_feed_search_input"),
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

        Spacer(modifier = Modifier.height(10.dp))

        // FILTER CHIPS
        val filterOptions = listOf("Todos", "Permitidos", "Denegados", "Manuales")
        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            items(filterOptions) { filter ->
                val isSelected = selectedFilter == filter
                FilterChip(
                    selected = isSelected,
                    onClick = { selectedFilter = filter },
                    label = {
                        Text(
                            text = filter,
                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                        )
                    },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = ElectricLime,
                        selectedLabelColor = OnElectricLime,
                        containerColor = Color(0x1AFFFFFF),
                        labelColor = TextSecondary
                    ),
                    border = FilterChipDefaults.filterChipBorder(
                        enabled = true,
                        selected = isSelected,
                        borderColor = if (isSelected) ElectricLime else GlassBorderSubtle
                    ),
                    shape = RoundedCornerShape(16.dp)
                )
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // EVENT LIST ITEMS
        if (filteredList.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 32.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "No hay eventos registrados para este criterio.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = TextMuted
                )
            }
        } else {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                filteredList.forEach { event ->
                    RealTimeAccessEventCard(
                        event = event,
                        onResolve = { onResolveDenied(event) }
                    )
                }
            }
        }
    }
}

@Composable
fun RealTimeAccessEventCard(
    event: AccessEvent,
    onResolve: () -> Unit,
    modifier: Modifier = Modifier
) {
    val isDenied = event.estado == "denegado" ||
            event.planName.contains("Expired", ignoreCase = true) ||
            event.planName.contains("Vencid", ignoreCase = true)

    val isManual = event.metodo == "manual" ||
            event.planName.contains("Guest", ignoreCase = true) ||
            event.planName.contains("Manual", ignoreCase = true)

    Card(
        modifier = modifier
            .fillMaxWidth()
            .testTag("real_time_event_${event.eventId}"),
        shape = RoundedCornerShape(18.dp),
        border = BorderStroke(
            1.dp,
            if (isDenied) Color(0xFFFF5252).copy(alpha = 0.4f) else GlassBorder
        ),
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
                .padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.weight(1f)
            ) {
                // Method & User Avatar
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .clip(CircleShape)
                        .background(
                            when {
                                isDenied -> Color(0xFF5A0000)
                                isManual -> Color(0xFF4A3800)
                                else -> Color(0x33C6FF00)
                            }
                        )
                        .border(
                            1.dp,
                            when {
                                isDenied -> Color(0xFFFF5252).copy(alpha = 0.6f)
                                isManual -> WarningYellow.copy(alpha = 0.6f)
                                else -> ElectricLime.copy(alpha = 0.5f)
                            },
                            CircleShape
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = event.userName.take(2).uppercase(),
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = if (isDenied || isManual) Color.White else ElectricLime
                    )
                }

                Column {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            text = event.userName,
                            style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Bold),
                            color = TextPrimary
                        )
                        // Method Icon
                        Icon(
                            imageVector = when (event.metodo.lowercase()) {
                                "huella" -> Icons.Default.Fingerprint
                                "qr" -> Icons.Default.QrCode
                                else -> Icons.Default.Sensors
                            },
                            contentDescription = event.metodo,
                            tint = if (isDenied) Color(0xFFFF5252) else TextMuted,
                            modifier = Modifier.size(14.dp)
                        )
                    }

                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = "${event.eventoAt} · ${event.deviceName}",
                        style = MaterialTheme.typography.labelSmall,
                        color = TextMuted
                    )
                }
            }

            // Status Pill and Action
            Column(horizontalAlignment = Alignment.End) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(
                            when {
                                isDenied -> Color(0xFFFF5252).copy(alpha = 0.22f)
                                isManual -> WarningYellow.copy(alpha = 0.22f)
                                else -> ElectricLime.copy(alpha = 0.22f)
                            }
                        )
                        .border(
                            1.dp,
                            when {
                                isDenied -> Color(0xFFFF5252).copy(alpha = 0.5f)
                                isManual -> WarningYellow.copy(alpha = 0.5f)
                                else -> ElectricLime.copy(alpha = 0.5f)
                            },
                            RoundedCornerShape(12.dp)
                        )
                        .padding(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = when {
                            isDenied -> "Membresía Vencida"
                            isManual -> "Pase Manual"
                            else -> "Permitido"
                        },
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                        color = when {
                            isDenied -> Color(0xFFFF5252)
                            isManual -> WarningYellow
                            else -> ElectricLime
                        }
                    )
                }

                if (isDenied) {
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Resolver",
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                        color = Color(0xFFFF5252),
                        modifier = Modifier
                            .clickable { onResolve() }
                            .padding(top = 2.dp)
                    )
                }
            }
        }
    }
}
