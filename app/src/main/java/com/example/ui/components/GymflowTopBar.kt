package com.example.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.Logout
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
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
import com.example.model.UserRole
import com.example.ui.AppDestination
import com.example.ui.theme.ElectricLime
import com.example.ui.theme.GlassBorderSubtle
import com.example.ui.theme.GlassHighlight

@Composable
fun GymflowTopBar(
    currentDestination: AppDestination,
    currentUser: GymUser,
    onOpenRoleSwitcher: () -> Unit,
    onLogout: () -> Unit = {},
    modifier: Modifier = Modifier
) {
    val roleSpanishLabel = when (currentUser.role) {
        UserRole.ADMIN -> "Gerente"
        UserRole.STAFF -> "Recepción"
        UserRole.TRAINER -> "Coach"
        UserRole.MEMBER -> "Socio"
    }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .windowInsetsPadding(WindowInsets.statusBars)
            .background(
                Brush.verticalGradient(
                    colors = listOf(
                        Color(0xF208080C),
                        Color(0xEB0D0D14)
                    )
                )
            )
            .border(
                width = 1.dp,
                brush = Brush.verticalGradient(
                    colors = listOf(
                        GlassHighlight.copy(alpha = 0.15f),
                        GlassBorderSubtle
                    )
                ),
                shape = androidx.compose.ui.graphics.RectangleShape
            )
            .padding(horizontal = 16.dp, vertical = 10.dp)
            .testTag("top_bar")
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Official Horizontal Gymflow Logo (GYM outlined white + FLOW solid lime)
            GymflowHorizontalLogo(
                height = 24.dp,
                modifier = Modifier.clickable { onOpenRoleSwitcher() }
            )

            // User Role Chip & Profile Actions
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                // Role Badge Button
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(20.dp))
                        .background(
                            when (currentUser.role) {
                                UserRole.ADMIN -> Color(0x33FF5252)
                                UserRole.STAFF -> Color(0x3364B5F6)
                                UserRole.TRAINER -> Color(0x33BA68C8)
                                UserRole.MEMBER -> Color(0x2EC6FF00)
                            }
                        )
                        .border(
                            1.dp,
                            when (currentUser.role) {
                                UserRole.ADMIN -> Color(0x80FF5252)
                                UserRole.STAFF -> Color(0x8064B5F6)
                                UserRole.TRAINER -> Color(0x80BA68C8)
                                UserRole.MEMBER -> Color(0x80C6FF00)
                            },
                            RoundedCornerShape(20.dp)
                        )
                        .clickable { onOpenRoleSwitcher() }
                        .padding(horizontal = 10.dp, vertical = 5.dp)
                        .testTag("role_switcher_button"),
                    contentAlignment = Alignment.Center
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Shield,
                            contentDescription = "Rol",
                            tint = when (currentUser.role) {
                                UserRole.ADMIN -> Color(0xFFFF5252)
                                UserRole.STAFF -> Color(0xFF64B5F6)
                                UserRole.TRAINER -> Color(0xFFBA68C8)
                                UserRole.MEMBER -> ElectricLime
                            },
                            modifier = Modifier.size(12.dp)
                        )
                        Text(
                            text = roleSpanishLabel,
                            style = MaterialTheme.typography.labelSmall.copy(
                                fontWeight = FontWeight.Bold,
                                fontSize = 11.sp
                            ),
                            color = Color.White
                        )
                    }
                }

                // Avatar with Frosted Ring
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(CircleShape)
                        .background(Color(0x26FFFFFF))
                        .border(1.5.dp, ElectricLime.copy(alpha = 0.75f), CircleShape)
                        .clickable { onOpenRoleSwitcher() },
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = currentUser.initials,
                        style = MaterialTheme.typography.labelMedium.copy(
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp
                        ),
                        color = Color.White
                    )
                }

                // Logout Button
                IconButton(
                    onClick = { onLogout() },
                    modifier = Modifier.size(32.dp)
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Outlined.Logout,
                        contentDescription = "Cerrar sesión",
                        tint = Color(0xFFA0A3AF),
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        }
    }
}


