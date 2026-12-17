package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.Crossfade
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import com.example.ui.AppDestination
import com.example.ui.GymflowViewModel
import kotlinx.coroutines.delay
import com.example.ui.components.AddMovementDialog
import com.example.ui.components.GymflowNavBar
import com.example.ui.components.GymflowTopBar
import com.example.ui.components.ManualEntryDialog
import com.example.ui.components.ProposedRoutineDialog
import com.example.ui.components.QrFullscreenDialog
import com.example.ui.components.RoleSwitcherDialog
import com.example.ui.screens.CoachHubScreen
import com.example.ui.screens.DashboardScreen
import com.example.ui.screens.LoginScreen
import com.example.ui.screens.ManagerScreen
import com.example.ui.screens.ReceptionScreen
import com.example.ui.screens.TerminalsScreen
import com.example.ui.theme.ElectricLime
import com.example.ui.theme.ErrorRed
import com.example.ui.theme.GlassCanvasBackground
import com.example.ui.theme.MyApplicationTheme
import com.example.ui.theme.OnElectricLime

class MainActivity : ComponentActivity() {
    private val viewModel: GymflowViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MyApplicationTheme {
                GymflowApp(viewModel = viewModel)
            }
        }
    }
}

@Composable
fun GymflowApp(viewModel: GymflowViewModel) {
    val uiState by viewModel.uiState.collectAsState()
    val currentUser by viewModel.currentUser.collectAsState()
    val currentMembership by viewModel.currentMembership.collectAsState()
    val activeAccessPass by viewModel.activeAccessPass.collectAsState()
    val accessEvents by viewModel.filteredAccessEvents.collectAsState()
    val allAthletes by viewModel.filteredAthletes.collectAsState()
    val trainingPlan by viewModel.currentTrainingPlan.collectAsState()
    val proposedPlan by viewModel.proposedTrainingPlan.collectAsState()
    val nutritionPlan by viewModel.currentNutritionPlan.collectAsState()
    val terminals by viewModel.terminalDevices.collectAsState()
    val syncLogs by viewModel.syncLogs.collectAsState()
    val occupancy by viewModel.currentOccupancy.collectAsState()

    // Auto-dismiss safeguard for notifications so they disappear after 5 seconds
    LaunchedEffect(uiState.feedbackId, uiState.feedbackMessage) {
        if (uiState.feedbackMessage != null) {
            delay(5000L)
            viewModel.dismissFeedback()
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        Crossfade(
            targetState = uiState.isAuthenticated,
            label = "auth_crossfade"
        ) { isAuthenticated ->
            if (!isAuthenticated) {
                // Initial Screen: Login Screen with Firebase Auth & Role Selection
                LoginScreen(
                    isLoading = uiState.isAuthLoading,
                    errorMessage = uiState.authErrorMessage,
                    onLogin = { emailOrUser, password, role ->
                        viewModel.login(emailOrUser, password, role)
                    },
                    onRegister = { email, password, nombre, apellidos, role ->
                        viewModel.register(email, password, nombre, apellidos, role)
                    },
                    onGoogleSignIn = { ctx, role ->
                        viewModel.signInWithGoogle(ctx, role)
                    },
                    onForgotPassword = { email ->
                        viewModel.forgotPassword(email)
                    }
                )
            } else {
                Scaffold(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(GlassCanvasBackground),
                    topBar = {
                        GymflowTopBar(
                            currentDestination = uiState.currentDestination,
                            currentUser = currentUser,
                            onOpenRoleSwitcher = { viewModel.setShowRoleSwitcherDialog(true) },
                            onLogout = { viewModel.logout() }
                        )
                    },
                    bottomBar = {
                        GymflowNavBar(
                            currentDestination = uiState.currentDestination,
                            onNavigate = { viewModel.navigateTo(it) }
                        )
                    }
                ) { innerPadding ->
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding)
                            .background(GlassCanvasBackground)
                    ) {
                        // Main Destination Content
                        when (uiState.currentDestination) {
                            AppDestination.DASHBOARD -> {
                                DashboardScreen(
                                    user = currentUser,
                                    membership = currentMembership,
                                    accessPass = activeAccessPass,
                                    trainingPlan = trainingPlan,
                                    proposedPlan = proposedPlan,
                                    nutritionPlan = nutritionPlan,
                                    uiState = uiState,
                                    onOpenQr = { viewModel.setShowQrFullscreen(true) },
                                    onRegenerateQr = { viewModel.generateNewAccessQrPass() },
                                    onSimulateTurnstileScan = { viewModel.simulateTurnstileQrScan() },
                                    onToggleCheckIn = { viewModel.toggleWorkoutCheckIn() },
                                    onReviewProposed = { viewModel.setShowProposedRoutineDialog(true) },
                                    onRegenerateNutrition = { viewModel.regenerateNutritionDirective() }
                                )
                            }
                            AppDestination.RECEPTION -> {
                                ReceptionScreen(
                                    events = accessEvents,
                                    uiState = uiState,
                                    onFilterChanged = { viewModel.setReceptionFilter(it) },
                                    onSearchChanged = { viewModel.setSearchQuery(it) },
                                    onOpenManualEntry = { viewModel.setShowManualEntryDialog(true) },
                                    onSimulateScan = { forceExpired -> viewModel.simulatePhysicalScan(forceExpired) }
                                )
                            }
                            AppDestination.MANAGER -> {
                                ManagerScreen(
                                    occupancy = occupancy,
                                    terminals = terminals,
                                    recentEvents = accessEvents
                                )
                            }
                            AppDestination.COACH_HUB -> {
                                CoachHubScreen(
                                    athletes = allAthletes,
                                    selectedAthlete = currentUser,
                                    trainingPlan = trainingPlan,
                                    nutritionPlan = nutritionPlan,
                                    uiState = uiState,
                                    onSearchChanged = { viewModel.setCoachSearchQuery(it) },
                                    onSelectAthlete = { },
                                    onGenerateAiRoutine = { athlete -> viewModel.generateAiBlueprint(athlete) },
                                    onOpenAddMovement = { viewModel.setShowAddMovementDialog(true) },
                                    onRegenerateNutrition = { viewModel.regenerateNutritionDirective() }
                                )
                            }
                            AppDestination.TERMINALS -> {
                                TerminalsScreen(
                                    syncLogs = syncLogs,
                                    onTestConnection = { viewModel.testEdgeConnection() }
                                )
                            }
                        }
                    }
                }
            }
        }

        // Real-time Event & Notification Floating Banner
        // Con marco superior de 5mm (~32dp) + WindowInsets.statusBars para que no choque con la barra de estado
        AnimatedVisibility(
            visible = uiState.feedbackMessage != null,
            enter = slideInVertically(initialOffsetY = { -it }) + fadeIn(),
            exit = slideOutVertically(targetOffsetY = { -it }) + fadeOut(),
            modifier = Modifier
                .align(Alignment.TopCenter)
                .windowInsetsPadding(WindowInsets.statusBars)
                .padding(top = 32.dp, start = 20.dp, end = 20.dp)
                .zIndex(999f)
        ) {
            uiState.feedbackMessage?.let { msg ->
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(20.dp))
                        .background(if (uiState.isFeedbackSuccess) Color(0xFF1A0046) else Color(0xFF690005))
                        .border(
                            1.5.dp,
                            if (uiState.isFeedbackSuccess) ElectricLime else Color(0xFFFF8A80),
                            RoundedCornerShape(20.dp)
                        )
                        .clickable { viewModel.dismissFeedback() }
                        .padding(horizontal = 18.dp, vertical = 12.dp)
                        .testTag("feedback_banner")
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Icon(
                            imageVector = if (uiState.isFeedbackSuccess) Icons.Default.CheckCircle else Icons.Default.Warning,
                            contentDescription = null,
                            tint = if (uiState.isFeedbackSuccess) ElectricLime else Color(0xFFFF8A80),
                            modifier = Modifier.size(20.dp)
                        )
                        Text(
                            text = msg,
                            style = MaterialTheme.typography.bodyMedium.copy(
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp
                            ),
                            color = Color.White
                        )
                    }
                }
            }
        }

            // Modal Dialogs
            if (uiState.showQrFullscreen) {
                QrFullscreenDialog(
                    user = currentUser,
                    membership = currentMembership,
                    accessPass = activeAccessPass,
                    isGenerating = uiState.isGeneratingQr,
                    onRegenerateQr = { viewModel.generateNewAccessQrPass() },
                    onSimulateTurnstileScan = { viewModel.simulateTurnstileQrScan() },
                    onDismiss = { viewModel.setShowQrFullscreen(false) }
                )
            }

            if (uiState.showManualEntryDialog) {
                ManualEntryDialog(
                    onDismiss = { viewModel.setShowManualEntryDialog(false) },
                    onSubmit = { idOrPhone, reason ->
                        viewModel.manualCheckIn(idOrPhone, reason)
                    }
                )
            }

            if (uiState.showRoleSwitcherDialog) {
                RoleSwitcherDialog(
                    currentRole = currentUser.role,
                    onSelectRole = { role -> viewModel.switchRole(role) },
                    onLogout = { viewModel.logout() },
                    onDismiss = { viewModel.setShowRoleSwitcherDialog(false) }
                )
            }

            if (uiState.showProposedRoutineDialog) {
                proposedPlan?.let { plan ->
                    ProposedRoutineDialog(
                        plan = plan,
                        onAccept = { viewModel.acceptProposedPlan() },
                        onDismiss = { viewModel.dismissProposedPlan() }
                    )
                }
            }

            if (uiState.showAddMovementDialog) {
                AddMovementDialog(
                    onDismiss = { viewModel.setShowAddMovementDialog(false) },
                    onAdd = { name, category, sets, reps, loadLbs ->
                        viewModel.addMovement(name, category, sets, reps, loadLbs)
                    }
                )
            }
        }
    }



