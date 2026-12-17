package com.example.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.model.AccessEvent
import com.example.model.AccessQrPass
import com.example.model.Exercise
import com.example.model.GymUser
import com.example.model.UserRole
import com.example.repository.GymRepository
import com.example.repository.ScanAudioFeedback
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class AppDestination(val route: String, val title: String) {
    DASHBOARD("dashboard", "Inicio"),
    RECEPTION("reception", "Recepción"),
    MANAGER("manager", "Gerencia"),
    COACH_HUB("coach_hub", "Coach"),
    TERMINALS("terminals", "Terminales")
}

data class GymflowUiState(
    val isAuthenticated: Boolean = false,
    val isAuthLoading: Boolean = false,
    val authErrorMessage: String? = null,
    val currentDestination: AppDestination = AppDestination.DASHBOARD,
    val activeTimerString: String = "00:00:00",
    val isTimerActive: Boolean = false,
    val receptionFilter: String = "Todos",
    val searchQuery: String = "",
    val coachSearchQuery: String = "",
    val isGeneratingAi: Boolean = false,
    val isGeneratingQr: Boolean = false,
    val showManualEntryDialog: Boolean = false,
    val showAddMovementDialog: Boolean = false,
    val showRoleSwitcherDialog: Boolean = false,
    val showProposedRoutineDialog: Boolean = false,
    val showQrFullscreen: Boolean = false,
    val feedbackMessage: String? = null,
    val isFeedbackSuccess: Boolean = true,
    val feedbackId: Long = 0L
)

class GymflowViewModel(
    private val repository: GymRepository = GymRepository()
) : ViewModel() {

    val tenant = repository.tenant
    val currentUser = repository.currentUser
    val currentMembership = repository.currentMembership
    val activeAccessPass = repository.activeAccessPass
    val usersList = repository.usersList
    val accessEvents = repository.accessEvents
    val currentTrainingPlan = repository.currentTrainingPlan
    val proposedTrainingPlan = repository.proposedTrainingPlan
    val currentNutritionPlan = repository.currentNutritionPlan
    val terminalDevices = repository.terminalDevices
    val syncLogs = repository.syncLogs
    val currentOccupancy = repository.currentOccupancy
    val activeCheckInTime = repository.activeCheckInTime
    val isCloudSynced = repository.isCloudSynced

    private val _uiState = MutableStateFlow(GymflowUiState())
    val uiState: StateFlow<GymflowUiState> = _uiState.asStateFlow()

    private var feedbackJob: Job? = null
    private var feedbackCounter: Long = 0L

    /**
     * Shows a real-time notification/feedback banner that auto-dismisses cleanly after durationMs (default 5 seconds).
     * Prevents notifications from staying stuck on screen.
     */
    fun showFeedback(message: String, isSuccess: Boolean = true, durationMs: Long = 5000L) {
        feedbackJob?.cancel()
        val currentId = ++feedbackCounter
        _uiState.update {
            it.copy(
                feedbackMessage = message,
                isFeedbackSuccess = isSuccess,
                feedbackId = currentId
            )
        }
        feedbackJob = viewModelScope.launch {
            delay(durationMs)
            _uiState.update { state ->
                if (state.feedbackId == currentId) state.copy(feedbackMessage = null) else state
            }
        }
    }

    /**
     * Immediately dismisses the active notification banner.
     */
    fun dismissFeedback() {
        feedbackJob?.cancel()
        _uiState.update { it.copy(feedbackMessage = null) }
    }

    // Filtered Access Events for Reception Screen
    val filteredAccessEvents: StateFlow<List<AccessEvent>> = combine(
        accessEvents,
        _uiState
    ) { events, state ->
        events.filter { event ->
            val matchesSearch = state.searchQuery.isBlank() ||
                    event.userName.contains(state.searchQuery, ignoreCase = true) ||
                    event.userId?.contains(state.searchQuery, ignoreCase = true) == true ||
                    event.planName.contains(state.searchQuery, ignoreCase = true)

            val matchesFilter = when (state.receptionFilter) {
                "Incidentes" -> event.estado == "denegado" || event.planName.contains("Expired", ignoreCase = true) || event.planName.contains("Failed", ignoreCase = true)
                "Nuevos" -> event.planName.contains("Guest", ignoreCase = true) || event.planName.contains("Standard", ignoreCase = true)
                else -> true
            }

            matchesSearch && matchesFilter
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // Filtered Athletes for Coach Hub
    val filteredAthletes: StateFlow<List<GymUser>> = combine(
        usersList,
        _uiState
    ) { users, state ->
        users.filter { user ->
            state.coachSearchQuery.isBlank() ||
                    user.fullName.contains(state.coachSearchQuery, ignoreCase = true) ||
                    user.currentGoal.contains(state.coachSearchQuery, ignoreCase = true) ||
                    user.email.contains(state.coachSearchQuery, ignoreCase = true)
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    init {
        // Start continuous active workout clock ticker
        viewModelScope.launch {
            while (true) {
                val checkIn = activeCheckInTime.value
                if (checkIn != null) {
                    val diff = System.currentTimeMillis() - checkIn
                    val seconds = (diff / 1000) % 60
                    val minutes = (diff / (1000 * 60)) % 60
                    val hours = (diff / (1000 * 60 * 60))
                    val timerStr = String.format("%02d:%02d:%02d", hours, minutes, seconds)
                    _uiState.update { it.copy(activeTimerString = timerStr, isTimerActive = true) }
                } else {
                    _uiState.update { it.copy(activeTimerString = "00:00:00", isTimerActive = false) }
                }
                delay(1000)
            }
        }

        // Listen to sound / visual feedback stream
        viewModelScope.launch {
            repository.audioFeedback.collect { feedback ->
                when (feedback) {
                    is ScanAudioFeedback.Permitted -> {
                        showFeedback("✓ ${feedback.message}: ${feedback.userName}", isSuccess = true)
                    }
                    is ScanAudioFeedback.Denied -> {
                        showFeedback("✕ ${feedback.message} - ${feedback.reason}", isSuccess = false)
                    }
                }
            }
        }
    }

    fun login(emailOrUser: String, password: String, role: UserRole) {
        viewModelScope.launch {
            _uiState.update { it.copy(isAuthLoading = true, authErrorMessage = null) }
            val result = repository.signInWithEmail(emailOrUser, password, fallbackRole = role)
            if (result.isSuccess) {
                val user = result.getOrThrow()
                val finalRole = user.role
                val destination = when (finalRole) {
                    UserRole.MEMBER -> AppDestination.DASHBOARD
                    UserRole.STAFF -> AppDestination.RECEPTION
                    UserRole.TRAINER -> AppDestination.COACH_HUB
                    UserRole.ADMIN -> AppDestination.MANAGER
                }
                _uiState.update {
                    it.copy(
                        isAuthenticated = true,
                        isAuthLoading = false,
                        authErrorMessage = null,
                        currentDestination = destination
                    )
                }
                showFeedback("Sesión iniciada como ${user.fullName} (${finalRole.label})", isSuccess = true)
            } else {
                _uiState.update {
                    it.copy(
                        isAuthLoading = false,
                        authErrorMessage = result.exceptionOrNull()?.localizedMessage ?: "Error al iniciar sesión"
                    )
                }
            }
        }
    }

    fun register(email: String, password: String, nombre: String, apellidos: String, role: UserRole) {
        viewModelScope.launch {
            _uiState.update { it.copy(isAuthLoading = true, authErrorMessage = null) }
            val result = repository.registerWithEmail(email, password, nombre, apellidos, role)
            if (result.isSuccess) {
                val user = result.getOrThrow()
                val destination = when (user.role) {
                    UserRole.MEMBER -> AppDestination.DASHBOARD
                    UserRole.STAFF -> AppDestination.RECEPTION
                    UserRole.TRAINER -> AppDestination.COACH_HUB
                    UserRole.ADMIN -> AppDestination.MANAGER
                }
                _uiState.update {
                    it.copy(
                        isAuthenticated = true,
                        isAuthLoading = false,
                        authErrorMessage = null,
                        currentDestination = destination
                    )
                }
                showFeedback("¡Cuenta creada exitosamente! Bienvenido, ${user.nombre}", isSuccess = true)
            } else {
                _uiState.update {
                    it.copy(
                        isAuthLoading = false,
                        authErrorMessage = result.exceptionOrNull()?.localizedMessage ?: "Error al registrar cuenta"
                    )
                }
            }
        }
    }

    fun signInWithGoogle(context: android.content.Context, role: UserRole = UserRole.MEMBER) {
        viewModelScope.launch {
            _uiState.update { it.copy(isAuthLoading = true, authErrorMessage = null) }
            val result = repository.authService.signInWithGoogle(context, defaultRole = role)
            if (result.isSuccess) {
                val user = result.getOrThrow()
                val destination = when (user.role) {
                    UserRole.MEMBER -> AppDestination.DASHBOARD
                    UserRole.STAFF -> AppDestination.RECEPTION
                    UserRole.TRAINER -> AppDestination.COACH_HUB
                    UserRole.ADMIN -> AppDestination.MANAGER
                }
                _uiState.update {
                    it.copy(
                        isAuthenticated = true,
                        isAuthLoading = false,
                        authErrorMessage = null,
                        currentDestination = destination
                    )
                }
                showFeedback("Acceso exitoso con Google: ${user.fullName}", isSuccess = true)
            } else {
                val errorMsg = result.exceptionOrNull()?.localizedMessage ?: "Google Sign-In no disponible"
                val isCancelled = errorMsg.contains("cancelado", ignoreCase = true) || errorMsg.contains("cancellation", ignoreCase = true)
                _uiState.update {
                    it.copy(
                        isAuthLoading = false,
                        authErrorMessage = if (isCancelled) null else errorMsg
                    )
                }
            }
        }
    }

    fun logout(context: android.content.Context? = null) {
        viewModelScope.launch {
            repository.signOut(context)
            _uiState.update {
                it.copy(
                    isAuthenticated = false,
                    isAuthLoading = false,
                    authErrorMessage = null,
                    currentDestination = AppDestination.DASHBOARD
                )
            }
            showFeedback("Sesión cerrada correctamente", isSuccess = true)
        }
    }

    fun forgotPassword(email: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isAuthLoading = true) }
            val result = repository.sendPasswordResetEmail(email)
            _uiState.update { it.copy(isAuthLoading = false) }
            showFeedback(
                if (result.isSuccess) "Se ha enviado un enlace de recuperación a tu correo." else "Error al enviar recuperación.",
                isSuccess = result.isSuccess
            )
        }
    }

    // Role-Based Navigation & Access Control (RN-11)
    fun navigateTo(destination: AppDestination) {
        val userRole = currentUser.value.role

        // RN-11: If role is MEMBER and trying to access Manager or Terminals, enforce restriction
        if (userRole == UserRole.MEMBER && (destination == AppDestination.MANAGER || destination == AppDestination.TERMINALS)) {
            _uiState.update { it.copy(currentDestination = AppDestination.DASHBOARD) }
            showFeedback("Seguridad: El perfil de Socio solo tiene acceso al Panel de Atleta (RN-11)", isSuccess = false)
            return
        }

        _uiState.update { it.copy(currentDestination = destination) }
    }

    fun switchRole(role: UserRole) {
        repository.switchUserRole(role)
        _uiState.update { it.copy(showRoleSwitcherDialog = false) }
        showFeedback("Perfil activo: ${role.label}", isSuccess = true)
        // If switched to member from restricted page, navigate back
        if (role == UserRole.MEMBER && (_uiState.value.currentDestination == AppDestination.MANAGER || _uiState.value.currentDestination == AppDestination.TERMINALS)) {
            _uiState.update { it.copy(currentDestination = AppDestination.DASHBOARD) }
        }
    }

    fun toggleWorkoutCheckIn() {
        repository.toggleActiveWorkoutCheckIn()
    }

    fun simulatePhysicalScan(forceExpired: Boolean = false) {
        repository.simulatePhysicalScan(forceExpired)
    }

    fun manualCheckIn(idOrPhone: String, reason: String) {
        if (idOrPhone.isNotBlank()) {
            repository.manualCheckIn(idOrPhone, reason)
            _uiState.update { it.copy(showManualEntryDialog = false) }
        }
    }

    fun generateAiBlueprint(athlete: GymUser) {
        _uiState.update { it.copy(isGeneratingAi = true) }
        viewModelScope.launch {
            repository.generateAiBlueprint(athlete, athlete.currentGoal) {
                _uiState.update {
                    it.copy(
                        isGeneratingAi = false,
                        showProposedRoutineDialog = true
                    )
                }
                showFeedback("Rutina personalizada generada con IA (${athlete.currentGoal})", isSuccess = true)
            }
        }
    }

    fun regenerateNutritionDirective() {
        _uiState.update { it.copy(isGeneratingAi = true) }
        viewModelScope.launch {
            repository.regenerateNutritionDirective(currentUser.value.currentGoal)
            delay(1200)
            _uiState.update { it.copy(isGeneratingAi = false) }
            showFeedback("Directiva de macros reoptimizada con IA", isSuccess = true)
        }
    }

    fun acceptProposedPlan() {
        repository.acceptProposedPlan()
        _uiState.update { it.copy(showProposedRoutineDialog = false) }
        showFeedback("¡Rutina activada en el panel del socio!", isSuccess = true)
    }

    fun dismissProposedPlan() {
        repository.dismissProposedPlan()
        _uiState.update { it.copy(showProposedRoutineDialog = false) }
    }

    fun addMovement(name: String, category: String, sets: Int, reps: String, loadLbs: Int) {
        if (name.isNotBlank()) {
            val exercise = Exercise(
                nombre = name,
                category = category.ifBlank { "HIPERTROFIA" },
                series = sets,
                repeticiones = reps,
                loadLbs = loadLbs,
                isAiRecommended = true
            )
            repository.addMovementToCurrentPlan(exercise)
            _uiState.update { it.copy(showAddMovementDialog = false) }
            showFeedback("Añadido $name ($sets x $reps @ ${loadLbs} lbs)", isSuccess = true)
        }
    }

    fun testEdgeConnection() {
        repository.testEdgeConnection()
        showFeedback("Prueba de conexión HMAC con torniquetes completada", isSuccess = true)
    }

    fun setReceptionFilter(filter: String) {
        _uiState.update { it.copy(receptionFilter = filter) }
    }

    fun setSearchQuery(query: String) {
        _uiState.update { it.copy(searchQuery = query) }
    }

    fun setCoachSearchQuery(query: String) {
        _uiState.update { it.copy(coachSearchQuery = query) }
    }

    fun setShowManualEntryDialog(show: Boolean) {
        _uiState.update { it.copy(showManualEntryDialog = show) }
    }

    fun setShowAddMovementDialog(show: Boolean) {
        _uiState.update { it.copy(showAddMovementDialog = show) }
    }

    fun setShowRoleSwitcherDialog(show: Boolean) {
        _uiState.update { it.copy(showRoleSwitcherDialog = show) }
    }

    fun setShowProposedRoutineDialog(show: Boolean) {
        _uiState.update { it.copy(showProposedRoutineDialog = show) }
    }

    fun setShowQrFullscreen(show: Boolean) {
        _uiState.update { it.copy(showQrFullscreen = show) }
    }

    fun generateNewAccessQrPass() {
        viewModelScope.launch {
            _uiState.update { it.copy(isGeneratingQr = true) }
            val newPass = repository.generateNewAccessQrPass()
            _uiState.update { it.copy(isGeneratingQr = false) }
            showFeedback("Nuevo pase QR generado y sincronizado en Firestore (${newPass.token})", isSuccess = true)
        }
    }

    fun simulateTurnstileQrScan() {
        viewModelScope.launch {
            val result = repository.simulateTurnstileScanWithQrPass()
            if (result.isSuccess) {
                showFeedback("Acceso QR validado en Torniquete ZKTeco SpeedGate #1", isSuccess = true)
            } else {
                showFeedback("Error al validar QR en torniquete: ${result.exceptionOrNull()?.message}", isSuccess = false)
            }
        }
    }
}

