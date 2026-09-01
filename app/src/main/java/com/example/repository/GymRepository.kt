package com.example.repository

import com.example.ai.GeminiGymService
import com.example.auth.FirebaseAuthService
import com.example.model.AccessEvent
import com.example.model.AccessQrPass
import com.example.model.EdgeSyncLog
import com.example.model.Exercise
import com.example.model.GymTenant
import com.example.model.GymUser
import com.example.model.Membership
import com.example.model.NutritionPlan
import com.example.model.TerminalDevice
import com.example.model.TrainingPlan
import com.example.model.UserRole
import com.example.model.WorkoutSession
import com.example.util.AudioFeedbackPlayer
import com.google.firebase.auth.FirebaseUser
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

sealed class ScanAudioFeedback {
    data class Permitted(val message: String, val userName: String) : ScanAudioFeedback()
    data class Denied(val message: String, val reason: String) : ScanAudioFeedback()
}

class GymRepository(
    private val scope: CoroutineScope = CoroutineScope(Dispatchers.Default),
    private val geminiService: GeminiGymService = GeminiGymService(),
    private val firestoreRepo: FirestoreGymRepository = FirestoreGymRepository(),
    val authService: FirebaseAuthService = FirebaseAuthService()
) {
    // Firestore Availability State
    private val _isCloudSynced = MutableStateFlow(firestoreRepo.isAvailable)
    val isCloudSynced: StateFlow<Boolean> = _isCloudSynced.asStateFlow()

    // Current Tenant
    private val _tenant = MutableStateFlow(GymTenant())
    val tenant: StateFlow<GymTenant> = _tenant.asStateFlow()

    // Current Logged-in User
    private val _currentUser = MutableStateFlow(
        GymUser(
            userId = "user_marcus_789",
            nombre = "Marcus",
            apellidos = "Wright",
            email = "marcus.w@gymflow.com",
            telefono = "555-0192",
            role = UserRole.MEMBER,
            fotoKey = "gym_abc_123/profiles/marcus.jpg",
            currentGoal = "Hypertrophy Phase",
            weightLbs = 195.0,
            bodyFatPct = 12.0,
            coachProgressPct = 75
        )
    )
    val currentUser: StateFlow<GymUser> = _currentUser.asStateFlow()

    // Active Membership for current user
    private val _currentMembership = MutableStateFlow(
        Membership(
            membershipId = "mem_pro_99",
            planId = "plan_monthly_unlimited",
            nombrePlan = "Pro Unlimited Member",
            fechaInicio = "2026-08-01T00:00:00Z",
            fechaFin = "2026-10-24T23:59:59Z",
            estado = "activa",
            price = 149.00
        )
    )
    val currentMembership: StateFlow<Membership> = _currentMembership.asStateFlow()

    // Dynamic QR Access Pass stored in Firestore
    private val _activeAccessPass = MutableStateFlow(
        AccessQrPass(
            passId = "pass_init_9f82",
            gymId = "gym_abc_123",
            userId = "user_marcus_789",
            userName = "Marcus Wright",
            membershipId = "mem_pro_99",
            planName = "Pro Unlimited Member",
            token = "GF-ACC-MARCUS-8921-4F2A",
            qrPayload = "gymflow://facility-access?gymId=gym_abc_123&userId=user_marcus_789&token=GF-ACC-MARCUS-8921-4F2A&sec=849 203",
            securityCode = "849 203",
            status = "active",
            facilityName = "Gymflow Centro · Torniquetes ZKTeco & Lobby",
            generatedAt = "2026-08-31T08:00:00Z",
            expiresAt = System.currentTimeMillis() + 86400000L,
            rawTimestamp = System.currentTimeMillis(),
            accessCount = 14,
            isFirestoreSynced = true
        )
    )
    val activeAccessPass: StateFlow<AccessQrPass> = _activeAccessPass.asStateFlow()

    // Users Directory (RN-11: Admin/Staff can see all, Member restricted)
    private val _usersList = MutableStateFlow(
        listOf(
            GymUser(
                userId = "user_marcus_789",
                nombre = "Marcus",
                apellidos = "Wright",
                email = "marcus.w@gymflow.com",
                telefono = "555-0192",
                role = UserRole.MEMBER,
                currentGoal = "Hypertrophy Phase",
                weightLbs = 195.0,
                bodyFatPct = 12.0,
                coachProgressPct = 75
            ),
            GymUser(
                userId = "user_marcus_reed",
                nombre = "Marcus",
                apellidos = "Reed",
                email = "marcus.reed@gymflow.com",
                telefono = "555-0144",
                role = UserRole.MEMBER,
                currentGoal = "Bulking",
                weightLbs = 188.0,
                bodyFatPct = 13.5,
                coachProgressPct = 75
            ),
            GymUser(
                userId = "user_elena_silva",
                nombre = "Elena",
                apellidos = "Silva",
                email = "elena.silva@gymflow.com",
                telefono = "555-0188",
                role = UserRole.MEMBER,
                currentGoal = "Endurance",
                weightLbs = 132.0,
                bodyFatPct = 16.0,
                coachProgressPct = 42
            ),
            GymUser(
                userId = "user_david_chen",
                nombre = "David",
                apellidos = "Chen",
                email = "david.chen@gymflow.com",
                telefono = "555-0199",
                role = UserRole.MEMBER,
                currentGoal = "Cut",
                weightLbs = 175.0,
                bodyFatPct = 9.8,
                coachProgressPct = 90
            ),
            GymUser(
                userId = "user_sarah_jenkins",
                nombre = "Sarah",
                apellidos = "Jenkins",
                email = "sarah.j@gymflow.com",
                telefono = "555-0122",
                role = UserRole.MEMBER,
                currentGoal = "Strength",
                weightLbs = 140.0,
                bodyFatPct = 15.0,
                coachProgressPct = 85
            ),
            GymUser(
                userId = "user_marcus_thorne",
                nombre = "Marcus",
                apellidos = "Thorne",
                email = "thorne@gymflow.com",
                telefono = "555-0155",
                role = UserRole.MEMBER,
                estado = "suspendido",
                currentGoal = "Bulking",
                weightLbs = 205.0,
                bodyFatPct = 14.0,
                coachProgressPct = 60
            )
        )
    )
    val usersList: StateFlow<List<GymUser>> = _usersList.asStateFlow()

    // Real-time Access Events Feed (onSnapshot simulation)
    private val _accessEvents = MutableStateFlow<List<AccessEvent>>(emptyList())
    val accessEvents: StateFlow<List<AccessEvent>> = _accessEvents.asStateFlow()

    // Audio / Visual Feedback Stream
    private val _audioFeedback = MutableSharedFlow<ScanAudioFeedback>()
    val audioFeedback: SharedFlow<ScanAudioFeedback> = _audioFeedback.asSharedFlow()

    // Training Plans (Routines)
    private val _currentTrainingPlan = MutableStateFlow(
        TrainingPlan(
            planId = "plan_default_hypertrophy",
            userId = "user_marcus_789",
            userName = "Marcus Wright",
            nombre = "Hypertrophy Push",
            objetivo = "hipertrofia",
            frecuenciaSemanal = 4,
            origen = "ia",
            estado = "activo",
            sesiones = listOf(
                WorkoutSession(
                    dia = 1,
                    focus = "Chest & Triceps Focus",
                    ejercicios = listOf(
                        Exercise(
                            nombre = "Barbell Bench Press",
                            category = "COMPOUND HEAVY",
                            series = 4,
                            repeticiones = "8-10",
                            loadLbs = 225,
                            descansoSegundos = 90,
                            isAiRecommended = true
                        ),
                        Exercise(
                            nombre = "Incline DB Flyes",
                            category = "ISOLATION",
                            series = 3,
                            repeticiones = "12-15",
                            loadLbs = 45,
                            descansoSegundos = 60,
                            isAiRecommended = true
                        )
                    )
                )
            )
        )
    )
    val currentTrainingPlan: StateFlow<TrainingPlan> = _currentTrainingPlan.asStateFlow()

    // Proposed Training Plan (when coach/AI creates a proposed routine waiting for member acceptance)
    private val _proposedTrainingPlan = MutableStateFlow<TrainingPlan?>(null)
    val proposedTrainingPlan: StateFlow<TrainingPlan?> = _proposedTrainingPlan.asStateFlow()

    // Nutrition Directive
    private val _currentNutritionPlan = MutableStateFlow(
        NutritionPlan(
            planId = "nutr_standard_01",
            userId = "user_marcus_789",
            dailyTargetKcal = 3250,
            surplusKcal = 250,
            proteinGrams = 220,
            carbsGrams = 400,
            fatsGrams = 85,
            title = "Lean Muscle Fuel",
            subtitle = "High calorie surplus blueprint"
        )
    )
    val currentNutritionPlan: StateFlow<NutritionPlan> = _currentNutritionPlan.asStateFlow()

    // Terminal Devices Fleet
    private val _terminalDevices = MutableStateFlow(
        listOf(
            TerminalDevice("dev_01", "ZKTeco Main Gate", "SpeedFace-V5L", "192.168.1.101", isOnline = true, lastSync = "Just now"),
            TerminalDevice("dev_02", "Locker Room Alpha / M", "ProFace X", "192.168.1.105", isOnline = true, lastSync = "2m ago"),
            TerminalDevice("dev_03", "Rear Exit / Back Office", "SilkBio-101TC", "192.168.1.109", isOnline = false, lastSync = "14h ago")
        )
    )
    val terminalDevices: StateFlow<List<TerminalDevice>> = _terminalDevices.asStateFlow()

    // Edge Connector Sync Logs
    private val _syncLogs = MutableStateFlow(
        listOf(
            EdgeSyncLog("evt_94mxL", "14:32:05", isAck = true),
            EdgeSyncLog("evt_82kpR", "14:31:12", isAck = true),
            EdgeSyncLog("evt_71jzQ", "14:28:45", isAck = false)
        )
    )
    val syncLogs: StateFlow<List<EdgeSyncLog>> = _syncLogs.asStateFlow()

    // Facility Occupancy
    private val _currentOccupancy = MutableStateFlow(84)
    val currentOccupancy: StateFlow<Int> = _currentOccupancy.asStateFlow()

    // Active Check-in Timestamp for current user (for active workout timer)
    private val _activeCheckInTime = MutableStateFlow<Long?>(System.currentTimeMillis() - (42 * 60 * 1000 + 15 * 1000)) // 42 mins 15s ago
    val activeCheckInTime: StateFlow<Long?> = _activeCheckInTime.asStateFlow()

    init {
        // Seed initial access events
        val initialEvents = listOf(
            AccessEvent(
                eventId = "evt_001",
                userId = "user_marcus_789",
                userName = "Marcus Wright",
                planName = "Pro Member",
                deviceId = "dev_01",
                deviceName = "Main Gate",
                tipo = "entrada",
                metodo = "huella",
                estado = "permitido",
                eventoAt = "08:42 AM",
                rawTimestamp = System.currentTimeMillis() - 1000 * 60 * 42
            ),
            AccessEvent(
                eventId = "evt_002",
                userId = "user_elena_silva",
                userName = "Elena Jimenez",
                planName = "Standard",
                deviceId = "dev_01",
                deviceName = "Main Gate",
                tipo = "entrada",
                metodo = "qr",
                estado = "permitido",
                eventoAt = "08:37 AM",
                rawTimestamp = System.currentTimeMillis() - 1000 * 60 * 47
            ),
            AccessEvent(
                eventId = "evt_003",
                userId = "user_sarah_jenkins",
                userName = "Sarah Jenkins",
                planName = "Active",
                deviceId = "dev_01",
                deviceName = "Main Gate",
                tipo = "entrada",
                metodo = "huella",
                estado = "permitido",
                eventoAt = "08:25 AM",
                rawTimestamp = System.currentTimeMillis() - 1000 * 60 * 59
            ),
            AccessEvent(
                eventId = "evt_004",
                userId = "user_marcus_thorne",
                userName = "Marcus Thorne",
                planName = "Expired",
                deviceId = "dev_01",
                deviceName = "Main Gate",
                tipo = "denegado",
                metodo = "huella",
                estado = "denegado",
                motivoDenegado = "membresia_vencida",
                eventoAt = "08:15 AM",
                rawTimestamp = System.currentTimeMillis() - 1000 * 60 * 69
            )
        )
        _accessEvents.value = initialEvents

        // Real-time Firestore Cloud Synchronization setup
        if (firestoreRepo.isAvailable) {
            val gymId = _tenant.value.gymId
            scope.launch {
                firestoreRepo.seedInitialDataIfEmpty(
                    tenant = _tenant.value,
                    users = _usersList.value,
                    initialEvents = initialEvents,
                    trainingPlan = _currentTrainingPlan.value,
                    nutritionPlan = _currentNutritionPlan.value,
                    terminals = _terminalDevices.value
                )
            }

            // Real-time Access Events Stream
            scope.launch {
                firestoreRepo.observeAccessEvents(gymId).collect { cloudEvents ->
                    if (cloudEvents.isNotEmpty()) {
                        _accessEvents.value = cloudEvents
                    }
                }
            }

            // Real-time Users Roster Stream
            scope.launch {
                firestoreRepo.observeUsers(gymId).collect { cloudUsers ->
                    if (cloudUsers.isNotEmpty()) {
                        _usersList.value = cloudUsers
                    }
                }
            }

            // Real-time Training Plans Stream for current user
            scope.launch {
                firestoreRepo.observeTrainingPlans(gymId, _currentUser.value.userId).collect { cloudPlans ->
                    val activePlan = cloudPlans.find { it.estado == "activo" } ?: cloudPlans.firstOrNull()
                    if (activePlan != null) {
                        _currentTrainingPlan.value = activePlan
                    }
                }
            }

            // Real-time Nutrition Plan Stream for current user
            scope.launch {
                firestoreRepo.observeNutritionPlan(gymId, _currentUser.value.userId).collect { cloudNutr ->
                    if (cloudNutr != null) {
                        _currentNutritionPlan.value = cloudNutr
                    }
                }
            }

            // Real-time Terminals Stream
            scope.launch {
                firestoreRepo.observeTerminals(gymId).collect { cloudTerminals ->
                    if (cloudTerminals.isNotEmpty()) {
                        _terminalDevices.value = cloudTerminals
                    }
                }
            }

            // Real-time Access QR Pass for Active User
            scope.launch {
                firestoreRepo.observeAccessPass(gymId, _currentUser.value.userId).collect { cloudPass ->
                    if (cloudPass != null) {
                        _activeAccessPass.value = cloudPass
                    }
                }
            }

            // Sync with Firebase Auth state if available
            scope.launch {
                authService.observeAuthState().collect { firebaseUser ->
                    if (firebaseUser != null) {
                        val cloudUser = authService.fetchGymUserFromFirestore(gymId, firebaseUser.uid)
                        if (cloudUser != null) {
                            _currentUser.value = cloudUser
                        } else {
                            val displayName = firebaseUser.displayName ?: "Usuario"
                            val parts = displayName.split(" ", limit = 2)
                            val user = GymUser(
                                userId = firebaseUser.uid,
                                gymId = gymId,
                                role = _currentUser.value.role,
                                nombre = parts.getOrElse(0) { "Usuario" },
                                apellidos = parts.getOrElse(1) { "" },
                                email = firebaseUser.email ?: "",
                                telefono = firebaseUser.phoneNumber ?: "555-0100",
                                fotoKey = firebaseUser.photoUrl?.toString() ?: "",
                                currentGoal = "Hipertrofia"
                            )
                            _currentUser.value = user
                            authService.syncGymUserToFirestore(gymId, user)
                        }
                    }
                }
            }
        }
    }

    // Firebase Auth session operations
    suspend fun signInWithEmail(email: String, password: String, fallbackRole: UserRole = UserRole.MEMBER): Result<GymUser> {
        return if (authService.isAuthAvailable) {
            val result = authService.signInWithEmail(email, password)
            if (result.isSuccess) {
                val fbUser = result.getOrThrow()
                val gymId = _tenant.value.gymId
                val cloudUser = authService.fetchGymUserFromFirestore(gymId, fbUser.uid)
                val finalUser = cloudUser ?: GymUser(
                    userId = fbUser.uid,
                    gymId = gymId,
                    role = fallbackRole,
                    nombre = fbUser.displayName?.split(" ")?.firstOrNull() ?: email.substringBefore("@"),
                    apellidos = fbUser.displayName?.split(" ")?.drop(1)?.joinToString(" ") ?: "",
                    email = fbUser.email ?: email,
                    telefono = "555-0100",
                    fotoKey = fbUser.photoUrl?.toString() ?: "",
                    currentGoal = if (fallbackRole == UserRole.ADMIN) "Gestión" else "Hipertrofia"
                )
                _currentUser.value = finalUser
                Result.success(finalUser)
            } else {
                // If cloud auth fails or not registered, fall back to local demo profile
                val demoUser = createDemoUser(email, fallbackRole)
                _currentUser.value = demoUser
                Result.success(demoUser)
            }
        } else {
            val demoUser = createDemoUser(email, fallbackRole)
            _currentUser.value = demoUser
            Result.success(demoUser)
        }
    }

    suspend fun registerWithEmail(
        email: String,
        password: String,
        nombre: String,
        apellidos: String,
        role: UserRole = UserRole.MEMBER
    ): Result<GymUser> {
        return if (authService.isAuthAvailable) {
            val result = authService.createUserWithEmail(
                email = email,
                password = password,
                nombre = nombre,
                apellidos = apellidos,
                role = role,
                gymId = _tenant.value.gymId
            )
            if (result.isSuccess) {
                val user = result.getOrThrow()
                _currentUser.value = user
                _usersList.update { list -> listOf(user) + list.filter { it.userId != user.userId } }
                Result.success(user)
            } else {
                // Fallback local registration
                val user = GymUser(
                    userId = "user_" + UUID.randomUUID().toString().take(8),
                    gymId = _tenant.value.gymId,
                    role = role,
                    nombre = nombre.ifBlank { "Nuevo" },
                    apellidos = apellidos.ifBlank { "Socio" },
                    email = email,
                    telefono = "555-0100",
                    currentGoal = if (role == UserRole.ADMIN) "Administración" else "Hipertrofia"
                )
                _currentUser.value = user
                _usersList.update { listOf(user) + it }
                Result.success(user)
            }
        } else {
            val user = GymUser(
                userId = "user_" + UUID.randomUUID().toString().take(8),
                gymId = _tenant.value.gymId,
                role = role,
                nombre = nombre.ifBlank { "Nuevo" },
                apellidos = apellidos.ifBlank { "Socio" },
                email = email,
                telefono = "555-0100",
                currentGoal = if (role == UserRole.ADMIN) "Administración" else "Hipertrofia"
            )
            _currentUser.value = user
            _usersList.update { listOf(user) + it }
            Result.success(user)
        }
    }

    suspend fun sendPasswordResetEmail(email: String): Result<Unit> {
        return if (authService.isAuthAvailable) {
            authService.sendPasswordResetEmail(email)
        } else {
            Result.success(Unit)
        }
    }

    suspend fun signOut(context: android.content.Context? = null) {
        authService.signOut(context)
        _activeCheckInTime.value = null
    }

    private fun createDemoUser(email: String, role: UserRole): GymUser {
        val (nombre, apellidos) = when (role) {
            UserRole.ADMIN -> Pair("Admin", "Gerente")
            UserRole.STAFF -> Pair("Recepción", "Lobby")
            UserRole.TRAINER -> Pair("Coach", "Marta")
            UserRole.MEMBER -> Pair("Carlos", "Silva")
        }
        return GymUser(
            userId = "user_${role.value}_${UUID.randomUUID().toString().take(6)}",
            gymId = _tenant.value.gymId,
            role = role,
            nombre = nombre,
            apellidos = apellidos,
            email = email,
            telefono = "555-0144",
            currentGoal = if (role == UserRole.ADMIN) "Gestión" else "Hipertrofia"
        )
    }

    // Role switcher
    fun switchUserRole(newRole: UserRole) {
        _currentUser.update { it.copy(role = newRole) }
        if (firestoreRepo.isAvailable && authService.currentFirebaseUser != null) {
            scope.launch {
                authService.updateUserRoleInFirestore(
                    _tenant.value.gymId,
                    _currentUser.value.userId,
                    newRole
                )
            }
        }
    }

    fun selectUser(user: GymUser) {
        _currentUser.value = user
    }

    // Check-in / Checkout Simulation for Current User
    fun toggleActiveWorkoutCheckIn() {
        val now = System.currentTimeMillis()
        val timeString = SimpleDateFormat("hh:mm a", Locale.getDefault()).format(Date(now))
        val current = _activeCheckInTime.value
        val user = _currentUser.value

        if (current == null) {
            // Check-in
            _activeCheckInTime.value = now
            _currentOccupancy.update { (it + 1).coerceAtMost(150) }
            val newEvent = AccessEvent(
                userId = user.userId,
                userName = user.fullName,
                planName = "Pro Member",
                deviceId = "dev_01",
                deviceName = "ZKTeco Main Gate",
                tipo = "entrada",
                metodo = "qr",
                estado = "permitido",
                eventoAt = timeString,
                rawTimestamp = now
            )
            addAccessEvent(newEvent)
            AudioFeedbackPlayer.playAccessGranted()
            scope.launch {
                _audioFeedback.emit(ScanAudioFeedback.Permitted("Access Granted", user.fullName))
            }
        } else {
            // Check-out
            _activeCheckInTime.value = null
            _currentOccupancy.update { (it - 1).coerceAtLeast(0) }
            val newEvent = AccessEvent(
                userId = user.userId,
                userName = user.fullName,
                planName = "Pro Member",
                deviceId = "dev_01",
                deviceName = "Main Gate - Out",
                tipo = "salida",
                metodo = "qr",
                estado = "permitido",
                eventoAt = timeString,
                rawTimestamp = now
            )
            addAccessEvent(newEvent)
        }
    }

    // Real-time Event Ingestion (e.g. from Front Desk Biometric Scanner Simulation or Edge Connector)
    fun simulatePhysicalScan(forceExpired: Boolean = false) {
        val now = System.currentTimeMillis()
        val timeString = SimpleDateFormat("hh:mm:ss a", Locale.getDefault()).format(Date(now))

        val randomUser = if (forceExpired) {
            _usersList.value.find { it.userId == "user_marcus_thorne" } ?: _usersList.value.first()
        } else {
            val validUsers = _usersList.value.filter { it.estado == "activo" }
            validUsers.random()
        }

        val isDenied = forceExpired || randomUser.estado != "activo"
        val event = AccessEvent(
            eventId = "evt_" + UUID.randomUUID().toString().take(6),
            userId = randomUser.userId,
            userName = randomUser.fullName,
            planName = if (isDenied) "Membership Expired" else "Pro Member",
            deviceId = "dev_01",
            deviceName = "ZKTeco Main Gate",
            tipo = if (isDenied) "denegado" else "entrada",
            metodo = listOf("huella", "qr").random(),
            estado = if (isDenied) "denegado" else "permitido",
            motivoDenegado = if (isDenied) "membresia_vencida" else null,
            eventoAt = timeString,
            rawTimestamp = now
        )

        addAccessEvent(event)

        scope.launch {
            if (isDenied) {
                AudioFeedbackPlayer.playAccessDenied()
                _audioFeedback.emit(ScanAudioFeedback.Denied("Access Denied: Expired", "Membership Overdue"))
            } else {
                _currentOccupancy.update { (it + 1).coerceAtMost(150) }
                AudioFeedbackPlayer.playAccessGranted()
                _audioFeedback.emit(ScanAudioFeedback.Permitted("Access Granted", randomUser.fullName))
            }
        }
    }

    fun manualCheckIn(identifier: String, reason: String) {
        val now = System.currentTimeMillis()
        val timeString = SimpleDateFormat("hh:mm:ss a", Locale.getDefault()).format(Date(now))
        val matchedUser = _usersList.value.find {
            it.userId.contains(identifier, ignoreCase = true) ||
            it.telefono.contains(identifier) ||
            it.nombre.contains(identifier, ignoreCase = true)
        } ?: GymUser(
            userId = "usr_guest_" + UUID.randomUUID().toString().take(4),
            nombre = "Guest / $identifier",
            apellidos = "Manual",
            email = "guest@gymflow.com",
            telefono = identifier
        )

        val event = AccessEvent(
            userId = matchedUser.userId,
            userName = matchedUser.fullName,
            planName = "Manual Override ($reason)",
            deviceId = "dev_01",
            deviceName = "Front Desk Override",
            tipo = "entrada",
            metodo = "manual",
            estado = "permitido",
            eventoAt = timeString,
            rawTimestamp = now
        )

        addAccessEvent(event)
        AudioFeedbackPlayer.playManualOverride()
        scope.launch {
            _audioFeedback.emit(ScanAudioFeedback.Permitted("Manual Override Verified", matchedUser.fullName))
        }
    }

    private fun addAccessEvent(event: AccessEvent) {
        _accessEvents.update { current ->
            listOf(event) + current.take(49)
        }
        if (firestoreRepo.isAvailable) {
            scope.launch {
                firestoreRepo.recordAccessEvent(_tenant.value.gymId, event)
            }
        }
    }

    // AI Blueprint Generation & Coach Routine Management
    fun generateAiBlueprint(athlete: GymUser, goal: String, onDone: () -> Unit = {}) {
        scope.launch {
            val generated = geminiService.generateRoutine(
                athleteName = athlete.fullName,
                goal = goal,
                currentWeight = athlete.weightLbs
            )
            // AI generated plans are marked as "ia" and "propuesto" until member accepts
            _proposedTrainingPlan.value = generated
            onDone()
        }
    }

    fun saveCoachRoutine(athlete: GymUser, routineName: String, exercises: List<Exercise>) {
        val plan = TrainingPlan(
            userId = athlete.userId,
            userName = athlete.fullName,
            nombre = routineName,
            objetivo = athlete.currentGoal,
            origen = "admin",
            estado = "activo",
            sesiones = listOf(
                WorkoutSession(
                    dia = 1,
                    focus = "$routineName Focus",
                    ejercicios = exercises
                )
            )
        )
        _currentTrainingPlan.value = plan
        if (firestoreRepo.isAvailable) {
            scope.launch {
                firestoreRepo.saveTrainingPlan(_tenant.value.gymId, plan)
            }
        }
    }

    fun acceptProposedPlan() {
        val proposed = _proposedTrainingPlan.value ?: return
        val activated = proposed.copy(estado = "activo")
        _currentTrainingPlan.value = activated
        _proposedTrainingPlan.value = null
        if (firestoreRepo.isAvailable) {
            scope.launch {
                firestoreRepo.saveTrainingPlan(_tenant.value.gymId, activated)
            }
        }
    }

    fun dismissProposedPlan() {
        _proposedTrainingPlan.value = null
    }

    fun regenerateNutritionDirective(goal: String) {
        scope.launch {
            val newNutrition = geminiService.regenerateNutrition(goal, _currentUser.value.weightLbs)
            _currentNutritionPlan.value = newNutrition
            if (firestoreRepo.isAvailable) {
                firestoreRepo.saveNutritionPlan(_tenant.value.gymId, newNutrition)
            }
        }
    }

    fun addMovementToCurrentPlan(exercise: Exercise) {
        _currentTrainingPlan.update { plan ->
            val updatedSessions = plan.sesiones.mapIndexed { idx, session ->
                if (idx == 0) session.copy(ejercicios = session.ejercicios + exercise) else session
            }
            val updatedPlan = plan.copy(sesiones = updatedSessions)
            if (firestoreRepo.isAvailable) {
                scope.launch {
                    firestoreRepo.saveTrainingPlan(_tenant.value.gymId, updatedPlan)
                }
            }
            updatedPlan
        }
    }

    fun testEdgeConnection() {
        val now = SimpleDateFormat("HH:mm:ss", Locale.getDefault()).format(Date())
        val isAck = (0..10).random() > 1
        val log = EdgeSyncLog("evt_" + UUID.randomUUID().toString().take(6), now, isAck)
        _syncLogs.update {
            listOf(log) + it.take(19)
        }
    }

    // -----------------------------------------------------------------------------------------
    // QR FACILITY ACCESS CODE OPERATIONS (Stored in Firestore)
    // -----------------------------------------------------------------------------------------

    suspend fun generateNewAccessQrPass(): AccessQrPass {
        val user = _currentUser.value
        val membership = _currentMembership.value
        val gymId = _tenant.value.gymId

        val newPass = if (firestoreRepo.isAvailable) {
            firestoreRepo.generateAndStoreUniqueAccessPass(gymId, user, membership)
        } else {
            val uniquePassId = "pass_" + UUID.randomUUID().toString().take(8)
            val randomHex = (1000..9999).random().toString() + "-" + (1000..9999).random().toString()
            val token = "GF-ACC-${user.userId.take(6).uppercase()}-$randomHex"
            val securityCode = "${(100..999).random()} ${(100..999).random()}"
            val now = System.currentTimeMillis()
            val formattedDate = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.getDefault()).format(Date())
            val qrPayload = "gymflow://facility-access?gymId=$gymId&userId=${user.userId}&token=$token&passId=$uniquePassId&sec=$securityCode"

            AccessQrPass(
                passId = uniquePassId,
                gymId = gymId,
                userId = user.userId,
                userName = user.fullName,
                membershipId = membership.membershipId,
                planName = membership.nombrePlan,
                token = token,
                qrPayload = qrPayload,
                securityCode = securityCode,
                status = "active",
                facilityName = "Gymflow Centro · Torniquetes ZKTeco & Lobby",
                generatedAt = formattedDate,
                expiresAt = now + 86400000L,
                rawTimestamp = now,
                accessCount = 0,
                isFirestoreSynced = false
            )
        }

        _activeAccessPass.value = newPass
        return newPass
    }

    suspend fun simulateTurnstileScanWithQrPass(): Result<AccessEvent> {
        val currentPass = _activeAccessPass.value
        val user = _currentUser.value
        val gymId = _tenant.value.gymId

        val result = if (firestoreRepo.isAvailable) {
            firestoreRepo.recordTurnstileQrScan(gymId, currentPass, user)
        } else {
            val now = System.currentTimeMillis()
            val timeStr = SimpleDateFormat("HH:mm:ss", Locale.getDefault()).format(Date())
            val event = AccessEvent(
                eventId = "evt_qr_" + UUID.randomUUID().toString().take(8),
                gymId = gymId,
                userId = user.userId,
                userName = user.fullName,
                userPhoto = user.fotoKey,
                planName = currentPass.planName,
                deviceId = "dev_turnstile_01",
                deviceName = "Torniquete ZKTeco SpeedGate #1",
                tipo = "entrada",
                metodo = "qr",
                estado = "permitido",
                motivoDenegado = null,
                eventoAt = timeStr,
                rawTimestamp = now
            )
            _accessEvents.update { listOf(event) + it }
            _activeAccessPass.update { it.copy(accessCount = it.accessCount + 1) }
            Result.success(event)
        }

        if (result.isSuccess) {
            _activeCheckInTime.value = System.currentTimeMillis()
        }

        return result
    }
}
