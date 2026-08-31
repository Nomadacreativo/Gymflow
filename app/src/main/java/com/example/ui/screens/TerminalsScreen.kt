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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Sensors
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.EdgeSyncLog
import com.example.ui.theme.ElectricLime
import com.example.ui.theme.ErrorRed
import com.example.ui.theme.GlassBorder
import com.example.ui.theme.GlassBorderSubtle
import com.example.ui.theme.GlassCanvasBackground
import com.example.ui.theme.GlassCardBackground
import com.example.ui.theme.GlassCardBackgroundDark
import com.example.ui.theme.OnElectricLime
import com.example.ui.theme.TextMuted
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

@Composable
fun TerminalsScreen(
    syncLogs: List<EdgeSyncLog>,
    onTestConnection: () -> Unit,
    modifier: Modifier = Modifier
) {
    var showSecretKey by remember { mutableStateOf(false) }
    val clipboardManager = LocalClipboardManager.current

    val endpointUrl = "https://api.gymflow.edge/v1/ingest"
    val clientId = "client_live_9f8e7d6c5b4a"
    val secretKey = "sk_live_1234567890abcdef998877"

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(GlassCanvasBackground)
            .padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        item { Spacer(modifier = Modifier.height(4.dp)) }

        // HEADER (Frosted Glass Header)
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("terminals_header_card"),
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
                                    Color(0x18FFFFFF),
                                    Color(0x08FFFFFF)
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
                                    .size(36.dp)
                                    .clip(CircleShape)
                                    .background(ElectricLime.copy(alpha = 0.2f))
                                    .border(1.dp, ElectricLime.copy(alpha = 0.4f), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    Icons.Default.Sensors,
                                    contentDescription = null,
                                    tint = ElectricLime,
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                            Column {
                                Text(
                                    text = "EDGE CONNECTOR",
                                    style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold, letterSpacing = 1.sp),
                                    color = ElectricLime
                                )
                                Text(
                                    text = "Configuración de Enlace",
                                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                                    color = TextPrimary
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Integra torniquetes, lectores biométricos y hardware de control de acceso local con autenticación criptográfica HMAC SHA-256.",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextMuted
                    )
                }
            }
        }

        // CREDENTIALS FORM (Frosted Glass Card)
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("credentials_card"),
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
                    Text(
                        text = "Credenciales de Autenticación",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = TextPrimary
                    )
                    Spacer(modifier = Modifier.height(14.dp))

                    // Endpoint URL
                    OutlinedTextField(
                        value = endpointUrl,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("URL del Endpoint", color = TextSecondary) },
                        trailingIcon = {
                            IconButton(onClick = { clipboardManager.setText(AnnotatedString(endpointUrl)) }) {
                                Icon(Icons.Default.ContentCopy, contentDescription = "Copy", tint = ElectricLime)
                            }
                        },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = Color(0x14FFFFFF),
                            unfocusedContainerColor = Color(0x0DFFFFFF),
                            focusedBorderColor = ElectricLime,
                            unfocusedBorderColor = GlassBorderSubtle,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        singleLine = true
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    // Client ID
                    OutlinedTextField(
                        value = clientId,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Client ID", color = TextSecondary) },
                        trailingIcon = {
                            IconButton(onClick = { clipboardManager.setText(AnnotatedString(clientId)) }) {
                                Icon(Icons.Default.ContentCopy, contentDescription = "Copy", tint = ElectricLime)
                            }
                        },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = Color(0x14FFFFFF),
                            unfocusedContainerColor = Color(0x0DFFFFFF),
                            focusedBorderColor = ElectricLime,
                            unfocusedBorderColor = GlassBorderSubtle,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        singleLine = true
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    // Secret Key
                    OutlinedTextField(
                        value = secretKey,
                        onValueChange = {},
                        readOnly = true,
                        label = { Text("Secret Key (HMAC Shared Secret)", color = TextSecondary) },
                        visualTransformation = if (showSecretKey) VisualTransformation.None else PasswordVisualTransformation(),
                        trailingIcon = {
                            Row {
                                IconButton(onClick = { showSecretKey = !showSecretKey }) {
                                    Icon(
                                        if (showSecretKey) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                        contentDescription = "Toggle",
                                        tint = TextSecondary
                                    )
                                }
                                IconButton(onClick = { clipboardManager.setText(AnnotatedString(secretKey)) }) {
                                    Icon(Icons.Default.ContentCopy, contentDescription = "Copy", tint = ElectricLime)
                                }
                            }
                        },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = Color(0x14FFFFFF),
                            unfocusedContainerColor = Color(0x0DFFFFFF),
                            focusedBorderColor = ElectricLime,
                            unfocusedBorderColor = GlassBorderSubtle,
                            focusedTextColor = TextPrimary,
                            unfocusedTextColor = TextPrimary
                        ),
                        singleLine = true
                    )

                    Spacer(modifier = Modifier.height(18.dp))

                    Button(
                        onClick = onTestConnection,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(44.dp)
                            .testTag("test_edge_connection_button"),
                        shape = RoundedCornerShape(16.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = ElectricLime, contentColor = OnElectricLime)
                    ) {
                        Icon(Icons.Default.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Probar Conexión (Test Handshake)", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // INTEGRATION GUIDE SNIPPET (Dark Translucent Frosted Glass Card)
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("integration_guide_card"),
                shape = RoundedCornerShape(20.dp),
                border = BorderStroke(1.dp, GlassBorder),
                colors = CardDefaults.cardColors(containerColor = GlassCardBackgroundDark)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(18.dp)
                ) {
                    Text(
                        text = "Guía Rápida de Integración (Edge Client)",
                        style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                        color = TextPrimary
                    )
                    Spacer(modifier = Modifier.height(10.dp))

                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color.Black.copy(alpha = 0.6f))
                            .border(1.dp, GlassBorderSubtle, RoundedCornerShape(12.dp))
                            .padding(14.dp)
                    ) {
                        Text(
                            text = """
POST /v1/ingest HTTP/1.1
Host: api.gymflow.edge
Content-Type: application/json
X-Signature: sha256=4f8b2d...

{
  "device_id": "zkteco_main_01",
  "method": "fingerprint",
  "raw_card_uid": "04A1B2C3",
  "timestamp": 1788160000
}
                            """.trimIndent(),
                            fontFamily = FontFamily.Monospace,
                            fontSize = 11.sp,
                            lineHeight = 16.sp,
                            color = ElectricLime
                        )
                    }
                }
            }
        }

        // HISTORIAL DE SINCRONIZACIÓN
        item {
            Text(
                text = "Historial de Sincronización",
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                color = TextPrimary
            )
        }

        items(syncLogs, key = { it.eventId + it.time }) { log ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("sync_log_${log.eventId}"),
                shape = RoundedCornerShape(14.dp),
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
                        .padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(28.dp)
                                .clip(CircleShape)
                                .background(if (log.isAck) ElectricLime.copy(alpha = 0.2f) else ErrorRed.copy(alpha = 0.2f))
                                .border(1.dp, if (log.isAck) ElectricLime.copy(alpha = 0.4f) else ErrorRed.copy(alpha = 0.4f), CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                if (log.isAck) Icons.Default.Check else Icons.Default.Close,
                                contentDescription = null,
                                tint = if (log.isAck) ElectricLime else ErrorRed,
                                modifier = Modifier.size(16.dp)
                            )
                        }

                        Column {
                            Text(
                                text = log.eventId,
                                style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace),
                                color = TextPrimary
                            )
                            Text(
                                text = log.time,
                                style = MaterialTheme.typography.labelSmall,
                                color = TextMuted
                            )
                        }
                    }

                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(if (log.isAck) ElectricLime.copy(alpha = 0.15f) else ErrorRed.copy(alpha = 0.15f))
                            .border(1.dp, if (log.isAck) ElectricLime.copy(alpha = 0.3f) else ErrorRed.copy(alpha = 0.3f), RoundedCornerShape(8.dp))
                            .padding(horizontal = 8.dp, vertical = 3.dp)
                    ) {
                        Text(
                            text = if (log.isAck) "Recibido (ACK)" else "Fallido (NACK)",
                            style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                            color = if (log.isAck) ElectricLime else ErrorRed
                        )
                    }
                }
            }
        }

        item { Spacer(modifier = Modifier.height(24.dp)) }
    }
}

