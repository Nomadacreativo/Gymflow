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

// Color Constants for Start Screen
private val StartScreenLimeBackground = Color(0xFFA6E445) // Fondo color lima oficial
private val DeepPurpleContainer = Color(0xFF1A0046)       // Morado profundo contenedor
private val DeepPurpleDark = Color(0xFF140039)            // Morado obscuro para inputs
private val DeepPurpleBorder = Color(0xFF35007F)          // Borde morado de acento
private val DeepPurplePill = Color(0xFF24005B)            // Morado para botones secundarios
private val JetBlack = Color(0xFF000000)                  // Negro puro
private val MutedPurpleText = Color(0xFFC4C9AC)           // Texto secundario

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

    // Background: Color Lima
    // Marco superior: 5mm (~32dp) + WindowInsets.statusBars para no chocar con la barra de estado
    Box(
        modifier = modifier
            .fillMaxSize()
            .background(StartScreenLimeBackground)
            .windowInsetsPadding(WindowInsets.statusBars)
            .padding(top = 32.dp) // Marco superior de 5mm exactos
            .windowInsetsPadding(WindowInsets.navigationBars)
            .imePadding()
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 22.dp, vertical = 12.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Top
        ) {
            // 1. LOGO DE LA APLICACIÓN (Color Negro / Morado sobre Fondo Lima)
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 12.dp)
            ) {
                GymflowVerticalLogo(
                    scale = 1.2f,
                    showSlogan = true,
                    slogan = "Tu gimnasio, en tu bolsillo",
                    tint = JetBlack, // Logo en negro de alto impacto sobre fondo lima
                    textColor = DeepPurpleContainer,
                    showBadge = true
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            // 2. MÓDULO DE INICIO DE SESIÓN (Elementos en Negro y Morado)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(26.dp))
                    .background(DeepPurpleContainer)
                    .border(1.5.dp, DeepPurpleBorder, RoundedCornerShape(26.dp))
                    .padding(20.dp)
                    .testTag("login_module_card")
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    // Selector de Modo (Iniciar Sesión / Registrarse) en Negro y Morado
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(JetBlack)
                            .border(1.dp, DeepPurpleBorder, RoundedCornerShape(16.dp))
                            .padding(4.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (!isRegisterMode) DeepPurplePill else Color.Transparent)
                                .clickable { isRegisterMode = false }
                                .padding(vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "Iniciar Sesión",
                                style = MaterialTheme.typography.bodyMedium.copy(
                                    fontWeight = if (!isRegisterMode) FontWeight.Bold else FontWeight.Normal,
                                    color = if (!isRegisterMode) Color.White else MutedPurpleText
                                )
                            )
                        }

                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (isRegisterMode) DeepPurplePill else Color.Transparent)
                                .clickable { isRegisterMode = true }
                                .padding(vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "Crear Cuenta",
                                style = MaterialTheme.typography.bodyMedium.copy(
                                    fontWeight = if (isRegisterMode) FontWeight.Bold else FontWeight.Normal,
                                    color = if (isRegisterMode) Color.White else MutedPurpleText
                                )
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Banner de Error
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
                                    .background(Color(0xFF690005))
                                    .border(1.dp, Color(0xFFFF8A80).copy(alpha = 0.6f), RoundedCornerShape(12.dp))
                                    .padding(horizontal = 14.dp, vertical = 10.dp)
                            ) {
                                Text(
                                    text = error,
                                    color = Color(0xFFFFDAD6),
                                    style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Medium)
                                )
                            }
                        }
                    }

                    // Selector de Perfil / Rol
                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = if (isRegisterMode) "Perfil a registrar:" else "Perfil de acceso activo:",
                            style = MaterialTheme.typography.labelSmall.copy(
                                color = MutedPurpleText,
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
                                        .background(if (isSelected) JetBlack else DeepPurpleDark)
                                        .border(
                                            width = if (isSelected) 1.5.dp else 1.dp,
                                            color = if (isSelected) ElectricLime else DeepPurpleBorder,
                                            shape = RoundedCornerShape(12.dp)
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
                                            tint = if (isSelected) ElectricLime else MutedPurpleText,
                                            modifier = Modifier.size(16.dp)
                                        )
                                        Text(
                                            text = label,
                                            style = MaterialTheme.typography.labelSmall.copy(
                                                fontSize = 11.sp,
                                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                                            ),
                                            color = if (isSelected) Color.White else MutedPurpleText
                                        )
                                    }
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Campos de texto para Credenciales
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
                                    Text("Nombre", color = MutedPurpleText.copy(alpha = 0.7f), fontSize = 15.sp)
                                },
                                leadingIcon = {
                                    Icon(Icons.Outlined.Person, contentDescription = null, tint = MutedPurpleText)
                                },
                                singleLine = true,
                                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                                keyboardActions = KeyboardActions(onNext = { focusManager.moveFocus(FocusDirection.Down) }),
                                shape = RoundedCornerShape(16.dp),
                                colors = getStartScreenTextFieldColors(),
                                modifier = Modifier.fillMaxWidth().height(58.dp).testTag("register_name_input")
                            )

                            // Apellidos
                            OutlinedTextField(
                                value = apellidos,
                                onValueChange = { apellidos = it },
                                placeholder = {
                                    Text("Apellidos", color = MutedPurpleText.copy(alpha = 0.7f), fontSize = 15.sp)
                                },
                                leadingIcon = {
                                    Icon(Icons.Outlined.Person, contentDescription = null, tint = MutedPurpleText)
                                },
                                singleLine = true,
                                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next),
                                keyboardActions = KeyboardActions(onNext = { focusManager.moveFocus(FocusDirection.Down) }),
                                shape = RoundedCornerShape(16.dp),
                                colors = getStartScreenTextFieldColors(),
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
                                    color = MutedPurpleText.copy(alpha = 0.7f),
                                    fontSize = 15.sp
                                )
                            },
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Outlined.Email,
                                    contentDescription = "Correo",
                                    tint = MutedPurpleText,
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
                            colors = getStartScreenTextFieldColors(),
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
                                    color = MutedPurpleText.copy(alpha = 0.7f),
                                    fontSize = 15.sp
                                )
                            },
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Outlined.Lock,
                                    contentDescription = "Contraseña",
                                    tint = MutedPurpleText,
                                    modifier = Modifier.size(22.dp)
                                )
                            },
                            trailingIcon = {
                                IconButton(onClick = { isPasswordVisible = !isPasswordVisible }) {
                                    Icon(
                                        imageVector = if (isPasswordVisible) Icons.Outlined.Visibility else Icons.Outlined.VisibilityOff,
                                        contentDescription = if (isPasswordVisible) "Ocultar" else "Mostrar",
                                        tint = MutedPurpleText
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
                            colors = getStartScreenTextFieldColors(),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(58.dp)
                                .testTag("login_password_input")
                        )

                        if (!isRegisterMode) {
                            // Olvidé mi contraseña
                            Text(
                                text = "¿Olvidaste tu contraseña?",
                                style = MaterialTheme.typography.bodyMedium.copy(
                                    color = Color(0xFFEADDFF),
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

                    // Botón Principal de Inicio de Sesión (Píldora en Negro con acento)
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
                            .border(1.5.dp, DeepPurpleBorder, CircleShape)
                            .testTag("login_submit_button"),
                        shape = CircleShape,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = JetBlack,
                            contentColor = Color.White
                        ),
                        elevation = ButtonDefaults.buttonElevation(defaultElevation = 2.dp)
                    ) {
                        if (isLoading) {
                            CircularProgressIndicator(modifier = Modifier.size(22.dp), color = Color.White, strokeWidth = 2.5.dp)
                        } else {
                            Text(
                                text = if (isRegisterMode) "CREAR CUENTA" else "INICIAR SESIÓN",
                                style = MaterialTheme.typography.titleMedium.copy(
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 15.sp,
                                    letterSpacing = 0.5.sp
                                ),
                                color = ElectricLime
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    // Botón de Google Sign-In en Negro / Morado
                    Button(
                        onClick = { onGoogleSignIn(context, selectedRole) },
                        enabled = !isLoading,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .border(1.dp, DeepPurpleBorder, CircleShape)
                            .testTag("google_signin_button"),
                        shape = CircleShape,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = JetBlack,
                            contentColor = Color.White
                        )
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.Center
                        ) {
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
                                    fontSize = 14.sp
                                )
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Acceso Rápido Demo por Perfil en Negro / Morado
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(JetBlack)
                            .border(1.dp, DeepPurpleBorder, RoundedCornerShape(16.dp))
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = "Acceso Rápido Demo por Perfil:",
                            style = MaterialTheme.typography.labelSmall.copy(
                                color = MutedPurpleText,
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
                                        .background(if (selectedRole == role) DeepPurplePill else DeepPurpleDark)
                                        .border(
                                            width = 1.dp,
                                            color = if (selectedRole == role) ElectricLime else DeepPurpleBorder,
                                            shape = RoundedCornerShape(12.dp)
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
            }

            Spacer(modifier = Modifier.height(16.dp))
        }

        // Diálogo de Recuperación de Contraseña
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
                            color = Color(0xFFEADDFF)
                        )
                        OutlinedTextField(
                            value = resetEmail,
                            onValueChange = { resetEmail = it },
                            placeholder = { Text("ejemplo@gymflow.io", color = MutedPurpleText) },
                            singleLine = true,
                            shape = RoundedCornerShape(12.dp),
                            colors = getStartScreenTextFieldColors(),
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
                        colors = ButtonDefaults.buttonColors(containerColor = JetBlack, contentColor = ElectricLime),
                        border = androidx.compose.foundation.BorderStroke(1.dp, DeepPurpleBorder),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text("Enviar Enlace", fontWeight = FontWeight.Bold)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { showResetPasswordDialog = false }) {
                        Text("Cancelar", color = MutedPurpleText)
                    }
                },
                containerColor = DeepPurpleContainer,
                shape = RoundedCornerShape(20.dp)
            )
        }
    }
}

@Composable
private fun getStartScreenTextFieldColors() = OutlinedTextFieldDefaults.colors(
    focusedContainerColor = DeepPurpleDark,
    unfocusedContainerColor = DeepPurpleDark,
    focusedBorderColor = ElectricLime,
    unfocusedBorderColor = DeepPurpleBorder,
    focusedTextColor = Color.White,
    unfocusedTextColor = Color.White,
    cursorColor = ElectricLime
)
