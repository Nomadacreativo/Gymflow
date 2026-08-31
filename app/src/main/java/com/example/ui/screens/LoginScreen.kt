package com.example.ui.screens

import android.content.Context
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.outlined.Email
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.Visibility
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusDirection
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.UserRole
import com.example.ui.components.GymflowVerticalLogo
import com.example.ui.theme.ElectricLime

@Composable
fun LoginScreen(
    isLoading: Boolean = false,
    errorMessage: String? = null,
    onLogin: (emailOrUser: String, password: String, role: UserRole) -> Unit,
    onRegister: (email: String, password: String, nombre: String, apellidos: String, role: UserRole) -> Unit,
    onGoogleSignIn: (context: Context, role: UserRole) -> Unit,
    onForgotPassword: (email: String) -> Unit,
    modifier: Modifier = Modifier
) {
    var isRegisterMode by remember { mutableStateOf(false) }
    var emailOrUser by remember { mutableStateOf("carlos.silva@gymflow.io") }
    var password by remember { mutableStateOf("••••••••") }
    var nombre by remember { mutableStateOf("") }
    var apellidos by remember { mutableStateOf("") }
    var isPasswordVisible by remember { mutableStateOf(false) }
    var selectedRole by remember { mutableStateOf(UserRole.MEMBER) }
    var showResetPasswordDialog by remember { mutableStateOf(false) }
    var resetEmail by remember { mutableStateOf("") }

    val context = LocalContext.current
    val focusManager = LocalFocusManager.current

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Color(0xFF07080A))
            .windowInsetsPadding(WindowInsets.statusBars)
            .windowInsetsPadding(WindowInsets.navigationBars)
            .imePadding()
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 24.dp, vertical = 20.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Spacer(modifier = Modifier.height(16.dp))

            // Upper Branding Section with Vertical Gymflow Logo & Official Slogan
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.fillMaxWidth()
            ) {
                GymflowVerticalLogo(
                    scale = 1.15f,
                    showSlogan = true,
                    slogan = "Tu gimnasio, en tu bolsillo"
                )
            }

            Spacer(modifier = Modifier.height(24.dp))

            // Mode Selector: Iniciar Sesión / Registrarse
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color(0xFF121318))
                    .border(1.dp, Color(0xFF22242D), RoundedCornerShape(16.dp))
                    .padding(4.dp)
            ) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (!isRegisterMode) ElectricLime else Color.Transparent)
                        .clickable { isRegisterMode = false }
                        .padding(vertical = 10.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Iniciar Sesión",
                        style = MaterialTheme.typography.bodyMedium.copy(
                            fontWeight = if (!isRegisterMode) FontWeight.Bold else FontWeight.Normal,
                            color = if (!isRegisterMode) Color.Black else Color(0xFF9E9EA8)
                        )
                    )
                }

                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (isRegisterMode) ElectricLime else Color.Transparent)
                        .clickable { isRegisterMode = true }
                        .padding(vertical = 10.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Crear Cuenta",
                        style = MaterialTheme.typography.bodyMedium.copy(
                            fontWeight = if (isRegisterMode) FontWeight.Bold else FontWeight.Normal,
                            color = if (isRegisterMode) Color.Black else Color(0xFF9E9EA8)
                        )
                    )
                }
            }

            Spacer(modifier = Modifier.height(18.dp))

            // Error Banner if Firebase returns an error
            AnimatedVisibility(
                visible = errorMessage != null,
                enter = fadeIn(),
                exit = fadeOut()
            ) {
                errorMessage?.let { error ->
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 12.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color(0xFF4A1012))
                            .border(1.dp, Color(0xFFFF5252).copy(alpha = 0.5f), RoundedCornerShape(12.dp))
                            .padding(horizontal = 14.dp, vertical = 10.dp)
                    ) {
                        Text(
                            text = error,
                            color = Color(0xFFFF8A80),
                            style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Medium)
                        )
                    }
                }
            }

            // Role Selector Chip Row (Admin vs Miembro / Socio vs Staff vs Coach)
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text(
                    text = if (isRegisterMode) "Selecciona tu perfil / rol:" else "Rol de acceso activo:",
                    style = MaterialTheme.typography.labelSmall.copy(
                        color = Color(0xFF8E92A2),
                        fontWeight = FontWeight.SemiBold
                    )
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf(
                        Triple(UserRole.MEMBER, "Socio", Icons.Default.Person),
                        Triple(UserRole.ADMIN, "Admin", Icons.Default.AdminPanelSettings),
                        Triple(UserRole.STAFF, "Recepción", Icons.Default.Badge),
                        Triple(UserRole.TRAINER, "Coach", Icons.Default.FitnessCenter)
                    ).forEach { (role, label, icon) ->
                        val isSelected = selectedRole == role
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (isSelected) ElectricLime.copy(alpha = 0.18f) else Color(0xFF13141A))
                                .border(
                                    1.dp,
                                    if (isSelected) ElectricLime else Color(0xFF232530),
                                    RoundedCornerShape(12.dp)
                                )
                                .clickable { selectedRole = role }
                                .padding(vertical = 8.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(2.dp)
                            ) {
                                Icon(
                                    imageVector = icon,
                                    contentDescription = null,
                                    tint = if (isSelected) ElectricLime else Color(0xFF7A7D8A),
                                    modifier = Modifier.size(16.dp)
                                )
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelSmall.copy(
                                        fontSize = 11.sp,
                                        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                                    ),
                                    color = if (isSelected) ElectricLime else Color.White
                                )
                            }
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(18.dp))

            // Credentials Input Fields
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                if (isRegisterMode) {
                    // Nombre
                    OutlinedTextField(
                        value = nombre,
                        onValueChange = { nombre = it },
                        placeholder = {
                            Text("Nombre", color = Color(0xFF7A7D8A), fontSize = 15.sp)
                        },
                        leadingIcon = {
                            Icon(Icons.Outlined.Person, contentDescription = null, tint = Color(0xFF9E9EA8))
                        },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                        keyboardActions = KeyboardActions(onNext = { focusManager.moveFocus(FocusDirection.Down) }),
                        shape = RoundedCornerShape(16.dp),
                        colors = getTextFieldColors(),
                        modifier = Modifier.fillMaxWidth().height(58.dp).testTag("register_name_input")
                    )

                    // Apellidos
                    OutlinedTextField(
                        value = apellidos,
                        onValueChange = { apellidos = it },
                        placeholder = {
                            Text("Apellidos", color = Color(0xFF7A7D8A), fontSize = 15.sp)
                        },
                        leadingIcon = {
                            Icon(Icons.Outlined.Person, contentDescription = null, tint = Color(0xFF9E9EA8))
                        },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                        keyboardActions = KeyboardActions(onNext = { focusManager.moveFocus(FocusDirection.Down) }),
                        shape = RoundedCornerShape(16.dp),
                        colors = getTextFieldColors(),
                        modifier = Modifier.fillMaxWidth().height(58.dp).testTag("register_lastname_input")
                    )
                }

                // Correo Electrónico
                OutlinedTextField(
                    value = emailOrUser,
                    onValueChange = { emailOrUser = it },
                    placeholder = {
                        Text(
                            text = if (isRegisterMode) "Correo electrónico" else "Correo o usuario",
                            color = Color(0xFF7A7D8A),
                            fontSize = 15.sp
                        )
                    },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Outlined.Email,
                            contentDescription = "Correo",
                            tint = Color(0xFF9E9EA8),
                            modifier = Modifier.size(22.dp)
                        )
                    },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Email,
                        imeAction = ImeAction.Next
                    ),
                    keyboardActions = KeyboardActions(
                        onNext = { focusManager.moveFocus(FocusDirection.Down) }
                    ),
                    shape = RoundedCornerShape(16.dp),
                    colors = getTextFieldColors(),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(58.dp)
                        .testTag("login_username_input")
                )

                // Contraseña
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    placeholder = {
                        Text(
                            text = "Contraseña",
                            color = Color(0xFF7A7D8A),
                            fontSize = 15.sp
                        )
                    },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Outlined.Lock,
                            contentDescription = "Contraseña",
                            tint = Color(0xFF9E9EA8),
                            modifier = Modifier.size(22.dp)
                        )
                    },
                    trailingIcon = {
                        IconButton(onClick = { isPasswordVisible = !isPasswordVisible }) {
                            Icon(
                                imageVector = if (isPasswordVisible) Icons.Outlined.Visibility else Icons.Outlined.VisibilityOff,
                                contentDescription = if (isPasswordVisible) "Ocultar" else "Mostrar",
                                tint = Color(0xFF888B98)
                            )
                        }
                    },
                    visualTransformation = if (isPasswordVisible) VisualTransformation.None else PasswordVisualTransformation(),
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Password,
                        imeAction = ImeAction.Done
                    ),
                    keyboardActions = KeyboardActions(
                        onDone = {
                            focusManager.clearFocus()
                            if (isRegisterMode) {
                                onRegister(emailOrUser, password, nombre, apellidos, selectedRole)
                            } else {
                                onLogin(emailOrUser, password, selectedRole)
                            }
                        }
                    ),
                    shape = RoundedCornerShape(16.dp),
                    colors = getTextFieldColors(),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(58.dp)
                        .testTag("login_password_input")
                )

                if (!isRegisterMode) {
                    // Forgot password link
                    Text(
                        text = "¿Olvidaste tu contraseña?",
                        style = MaterialTheme.typography.bodyMedium.copy(
                            color = Color(0xFF9497A4),
                            fontSize = 14.sp
                        ),
                        modifier = Modifier
                            .padding(top = 2.dp, bottom = 4.dp)
                            .clickable {
                                resetEmail = if (emailOrUser.contains("@")) emailOrUser else ""
                                showResetPasswordDialog = true
                            }
                            .testTag("forgot_password_button")
                    )
                }
            }

            Spacer(modifier = Modifier.height(18.dp))

            // Action Buttons Section
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Primary Action Button (Electric Lime Pill)
                Button(
                    onClick = {
                        if (isRegisterMode) {
                            onRegister(emailOrUser, password, nombre, apellidos, selectedRole)
                        } else {
                            onLogin(emailOrUser, password, selectedRole)
                        }
                    },
                    enabled = !isLoading,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(54.dp)
                        .testTag("login_submit_button"),
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = ElectricLime,
                        contentColor = Color.Black
                    ),
                    elevation = ButtonDefaults.buttonElevation(defaultElevation = 2.dp)
                ) {
                    if (isLoading) {
                        CircularProgressIndicator(modifier = Modifier.size(22.dp), color = Color.Black, strokeWidth = 2.5.dp)
                    } else {
                        Text(
                            text = if (isRegisterMode) "Crear cuenta con Firebase" else "Iniciar sesión",
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontWeight = FontWeight.Bold,
                                fontSize = 16.sp,
                                letterSpacing = 0.2.sp
                            )
                        )
                    }
                }

                // Google Sign-In Button
                Button(
                    onClick = { onGoogleSignIn(context, selectedRole) },
                    enabled = !isLoading,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(54.dp)
                        .border(1.dp, Color(0xFF2B2E3A), CircleShape)
                        .testTag("google_signin_button"),
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color(0xFF13141A),
                        contentColor = Color.White
                    )
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center
                    ) {
                        // Google "G" Stylized Marker
                        Box(
                            modifier = Modifier
                                .size(22.dp)
                                .clip(CircleShape)
                                .background(Color.White),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "G",
                                fontWeight = FontWeight.Black,
                                fontSize = 13.sp,
                                color = Color(0xFF4285F4)
                            )
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(
                            text = "Continuar con Google",
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontWeight = FontWeight.SemiBold,
                                fontSize = 15.sp
                            )
                        )
                    }
                }

                // Fast Demo Role Shortcuts
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFF101116))
                        .border(1.dp, Color(0xFF1D1F28), RoundedCornerShape(16.dp))
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "Acceso Rápido Demo por Perfil:",
                        style = MaterialTheme.typography.labelSmall.copy(
                            color = Color(0xFF7A7D8A),
                            fontWeight = FontWeight.SemiBold
                        )
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        listOf(
                            Triple("Socio", UserRole.MEMBER, "carlos.silva@gymflow.io"),
                            Triple("Admin", UserRole.ADMIN, "admin@gymflow.io"),
                            Triple("Recepción", UserRole.STAFF, "recepcion@gymflow.io"),
                            Triple("Coach", UserRole.TRAINER, "coach.marta@gymflow.io")
                        ).forEach { (label, role, demoEmail) ->
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(if (selectedRole == role) ElectricLime.copy(alpha = 0.2f) else Color(0xFF171820))
                                    .border(
                                        1.dp,
                                        if (selectedRole == role) ElectricLime.copy(alpha = 0.6f) else Color(0xFF242632),
                                        RoundedCornerShape(12.dp)
                                    )
                                    .clickable {
                                        selectedRole = role
                                        emailOrUser = demoEmail
                                        onLogin(demoEmail, "••••••••", role)
                                    }
                                    .padding(horizontal = 8.dp, vertical = 6.dp)
                            ) {
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelSmall.copy(
                                        fontSize = 11.sp,
                                        fontWeight = if (selectedRole == role) FontWeight.Bold else FontWeight.Normal
                                    ),
                                    color = if (selectedRole == role) ElectricLime else Color.White
                                )
                            }
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(16.dp))
        }

        // Reset Password Dialog
        if (showResetPasswordDialog) {
            AlertDialog(
                onDismissRequest = { showResetPasswordDialog = false },
                title = {
                    Text(
                        text = "Recuperar Contraseña",
                        style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                        color = Color.White
                    )
                },
                text = {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text(
                            text = "Ingresa el correo asociado a tu cuenta para enviarte un enlace de recuperación con Firebase Auth:",
                            style = MaterialTheme.typography.bodyMedium,
                            color = Color(0xFFB0B3C1)
                        )
                        OutlinedTextField(
                            value = resetEmail,
                            onValueChange = { resetEmail = it },
                            placeholder = { Text("ejemplo@gymflow.io", color = Color(0xFF7A7D8A)) },
                            singleLine = true,
                            shape = RoundedCornerShape(12.dp),
                            colors = getTextFieldColors(),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                },
                confirmButton = {
                    Button(
                        onClick = {
                            if (resetEmail.isNotBlank()) {
                                onForgotPassword(resetEmail)
                                showResetPasswordDialog = false
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = ElectricLime, contentColor = Color.Black),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Enviar Enlace", fontWeight = FontWeight.Bold)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { showResetPasswordDialog = false }) {
                        Text("Cancelar", color = Color(0xFF9E9EA8))
                    }
                },
                containerColor = Color(0xFF171821),
                shape = RoundedCornerShape(20.dp)
            )
        }
    }
}

@Composable
private fun getTextFieldColors() = OutlinedTextFieldDefaults.colors(
    focusedContainerColor = Color(0xFF14151B),
    unfocusedContainerColor = Color(0xFF121318),
    focusedBorderColor = ElectricLime.copy(alpha = 0.8f),
    unfocusedBorderColor = Color(0xFF242630),
    focusedTextColor = Color.White,
    unfocusedTextColor = Color.White,
    cursorColor = ElectricLime
)
