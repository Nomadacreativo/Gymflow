package com.example.repository

import android.util.Log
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
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import com.google.firebase.firestore.SetOptions
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID
import kotlin.random.Random

private const val TAG = "FirestoreGymRepo"

/**
 * Firestore repository layer for Gymflow.
 * Enables real-time synchronization of tenants, access events, memberships,
 * athlete rosters, AI training blueprints, nutrition directives, and terminal device health.
 */
class FirestoreGymRepository(
    private val firestore: FirebaseFirestore? = try {
        val app = com.google.firebase.FirebaseApp.getInstance()
        FirebaseFirestore.getInstance(app, "ai-studio-android-gymflow-a81ae01f-5ef6-49c2-acc3-f5ab6ec81366")
    } catch (e: Exception) {
        try {
            FirebaseFirestore.getInstance()
        } catch (e2: Exception) {
            Log.w(TAG, "Firestore initialization fallback: ${e2.message}")
            null
        }
    }
) {

    val isAvailable: Boolean get() = firestore != null

    // -----------------------------------------------------------------------------------------
    // ACCESS EVENTS (Real-time Scanner & Check-in Sync)
    // -----------------------------------------------------------------------------------------

    fun observeAccessEvents(gymId: String): Flow<List<AccessEvent>> = callbackFlow {
        val db = firestore
        if (db == null) {
            trySend(emptyList())
            close()
            return@callbackFlow
        }

        val listenerRegistration = db.collection("gyms")
            .document(gymId)
            .collection("access_events")
            .orderBy("rawTimestamp", Query.Direction.DESCENDING)
            .limit(50)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    Log.w(TAG, "Listen to access events failed", error)
                    return@addSnapshotListener
                }

                if (snapshot != null) {
                    val events = snapshot.documents.mapNotNull { doc ->
                        try {
                            AccessEvent(
                                eventId = doc.getString("eventId") ?: doc.id,
                                gymId = doc.getString("gymId") ?: gymId,
                                userId = doc.getString("userId"),
                                userName = doc.getString("userName") ?: "",
                                userPhoto = doc.getString("userPhoto") ?: "",
                                planName = doc.getString("planName") ?: "Pro Member",
                                deviceId = doc.getString("deviceId") ?: "dev_01",
                                deviceName = doc.getString("deviceName") ?: "Main Gate",
                                tipo = doc.getString("tipo") ?: "entrada",
                                metodo = doc.getString("metodo") ?: "qr",
                                estado = doc.getString("estado") ?: "permitido",
                                motivoDenegado = doc.getString("motivoDenegado"),
                                eventoAt = doc.getString("eventoAt") ?: "",
                                rawTimestamp = doc.getLong("rawTimestamp") ?: System.currentTimeMillis()
                            )
                        } catch (e: Exception) {
                            Log.e(TAG, "Error mapping access event ${doc.id}", e)
                            null
                        }
                    }
                    trySend(events)
                }
            }

        awaitClose { listenerRegistration.remove() }
    }

    suspend fun recordAccessEvent(gymId: String, event: AccessEvent): Result<Unit> = runCatching {
        val db = firestore ?: return@runCatching
        val eventMap = hashMapOf<String, Any?>(
            "eventId" to event.eventId,
            "gymId" to gymId,
            "userId" to event.userId,
            "userName" to event.userName,
            "userPhoto" to event.userPhoto,
            "planName" to event.planName,
            "deviceId" to event.deviceId,
            "deviceName" to event.deviceName,
            "tipo" to event.tipo,
            "metodo" to event.metodo,
            "estado" to event.estado,
            "motivoDenegado" to event.motivoDenegado,
            "eventoAt" to event.eventoAt,
            "rawTimestamp" to event.rawTimestamp
        )

        db.collection("gyms")
            .document(gymId)
            .collection("access_events")
            .document(event.eventId)
            .set(eventMap, SetOptions.merge())
            .await()
    }

    // -----------------------------------------------------------------------------------------
    // ATHLETES / USERS ROSTER
    // -----------------------------------------------------------------------------------------

    fun observeUsers(gymId: String): Flow<List<GymUser>> = callbackFlow {
        val db = firestore
        if (db == null) {
            trySend(emptyList())
            close()
            return@callbackFlow
        }

        val listener = db.collection("gyms")
            .document(gymId)
            .collection("users")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    Log.w(TAG, "Listen to users failed", error)
                    return@addSnapshotListener
                }

                if (snapshot != null) {
                    val users = snapshot.documents.mapNotNull { doc ->
                        try {
                            val roleString = doc.getString("role") ?: "member"
                            val role = UserRole.entries.find { it.value.equals(roleString, ignoreCase = true) } ?: UserRole.MEMBER

                            GymUser(
                                userId = doc.getString("userId") ?: doc.id,
                                gymId = doc.getString("gymId") ?: gymId,
                                role = role,
                                nombre = doc.getString("nombre") ?: "",
                                apellidos = doc.getString("apellidos") ?: "",
                                email = doc.getString("email") ?: "",
                                telefono = doc.getString("telefono") ?: "",
                                fechaNacimiento = doc.getString("fechaNacimiento") ?: "1998-05-15",
                                estado = doc.getString("estado") ?: "activo",
                                fotoKey = doc.getString("fotoKey") ?: "",
                                currentGoal = doc.getString("currentGoal") ?: "Hypertrophy",
                                weightLbs = doc.getDouble("weightLbs") ?: 180.0,
                                bodyFatPct = doc.getDouble("bodyFatPct") ?: 14.0,
                                coachProgressPct = (doc.getLong("coachProgressPct") ?: 70L).toInt(),
                                creadoAt = doc.getString("creadoAt") ?: "2026-08-30T15:30:00Z"
                            )
                        } catch (e: Exception) {
                            Log.e(TAG, "Error mapping user ${doc.id}", e)
                            null
                        }
                    }
                    trySend(users)
                }
            }

        awaitClose { listener.remove() }
    }

    suspend fun saveUser(gymId: String, user: GymUser): Result<Unit> = runCatching {
        val db = firestore ?: return@runCatching
        val userMap = hashMapOf<String, Any?>(
            "userId" to user.userId,
            "gymId" to gymId,
            "role" to user.role.value,
            "nombre" to user.nombre,
            "apellidos" to user.apellidos,
            "email" to user.email,
            "telefono" to user.telefono,
            "fechaNacimiento" to user.fechaNacimiento,
            "estado" to user.estado,
            "fotoKey" to user.fotoKey,
            "currentGoal" to user.currentGoal,
            "weightLbs" to user.weightLbs,
            "bodyFatPct" to user.bodyFatPct,
            "coachProgressPct" to user.coachProgressPct,
            "creadoAt" to user.creadoAt
        )

        db.collection("gyms")
            .document(gymId)
            .collection("users")
            .document(user.userId)
            .set(userMap, SetOptions.merge())
            .await()
    }

    // -----------------------------------------------------------------------------------------
    // TRAINING PLANS (AI Blueprints & Coach Routines)
    // -----------------------------------------------------------------------------------------

    fun observeTrainingPlans(gymId: String, userId: String): Flow<List<TrainingPlan>> = callbackFlow {
        val db = firestore
        if (db == null) {
            trySend(emptyList())
            close()
            return@callbackFlow
        }

        val listener = db.collection("gyms")
            .document(gymId)
            .collection("training_plans")
            .whereEqualTo("userId", userId)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    Log.w(TAG, "Listen to training plans failed", error)
                    return@addSnapshotListener
                }

                if (snapshot != null) {
                    val plans = snapshot.documents.mapNotNull { doc ->
                        try {
                            mapDocumentToTrainingPlan(doc)
                        } catch (e: Exception) {
                            Log.e(TAG, "Error mapping training plan ${doc.id}", e)
                            null
                        }
                    }
                    trySend(plans)
                }
            }

        awaitClose { listener.remove() }
    }

    suspend fun saveTrainingPlan(gymId: String, plan: TrainingPlan): Result<Unit> = runCatching {
        val db = firestore ?: return@runCatching
        val sessionsList = plan.sesiones.map { session ->
            hashMapOf(
                "dia" to session.dia,
                "focus" to session.focus,
                "ejercicios" to session.ejercicios.map { ex ->
                    hashMapOf(
                        "id" to ex.id,
                        "nombre" to ex.nombre,
                        "category" to ex.category,
                        "series" to ex.series,
                        "repeticiones" to ex.repeticiones,
                        "loadLbs" to ex.loadLbs,
                        "descansoSegundos" to ex.descansoSegundos,
                        "isAiRecommended" to ex.isAiRecommended
                    )
                }
            )
        }

        val planMap = hashMapOf<String, Any?>(
            "planId" to plan.planId,
            "gymId" to gymId,
            "userId" to plan.userId,
            "userName" to plan.userName,
            "nombre" to plan.nombre,
            "objetivo" to plan.objetivo,
            "frecuenciaSemanal" to plan.frecuenciaSemanal,
            "origen" to plan.origen,
            "estado" to plan.estado,
            "sesiones" to sessionsList,
            "creadoAt" to plan.creadoAt
        )

        db.collection("gyms")
            .document(gymId)
            .collection("training_plans")
            .document(plan.planId)
            .set(planMap, SetOptions.merge())
            .await()
    }

    @Suppress("UNCHECKED_CAST")
    private fun mapDocumentToTrainingPlan(doc: com.google.firebase.firestore.DocumentSnapshot): TrainingPlan {
        val sessionsRaw = doc.get("sesiones") as? List<Map<String, Any?>> ?: emptyList()
        val sessions = sessionsRaw.map { sMap ->
            val dia = (sMap["dia"] as? Number)?.toInt() ?: 1
            val focus = sMap["focus"] as? String ?: "Workout Session"
            val exRaw = sMap["ejercicios"] as? List<Map<String, Any?>> ?: emptyList()
            val ejercicios = exRaw.map { exMap ->
                Exercise(
                    id = exMap["id"] as? String ?: "",
                    nombre = exMap["nombre"] as? String ?: "",
                    category = exMap["category"] as? String ?: "Compound Heavy",
                    series = (exMap["series"] as? Number)?.toInt() ?: 3,
                    repeticiones = exMap["repeticiones"] as? String ?: "10",
                    loadLbs = (exMap["loadLbs"] as? Number)?.toInt() ?: 0,
                    descansoSegundos = (exMap["descansoSegundos"] as? Number)?.toInt() ?: 60,
                    isAiRecommended = exMap["isAiRecommended"] as? Boolean ?: true
                )
            }
            WorkoutSession(dia = dia, focus = focus, ejercicios = ejercicios)
        }

        return TrainingPlan(
            planId = doc.getString("planId") ?: doc.id,
            gymId = doc.getString("gymId") ?: "gym_abc_123",
            userId = doc.getString("userId") ?: "",
            userName = doc.getString("userName") ?: "",
            nombre = doc.getString("nombre") ?: "Workout Plan",
            objetivo = doc.getString("objetivo") ?: "hipertrofia",
            frecuenciaSemanal = (doc.getLong("frecuenciaSemanal") ?: 4L).toInt(),
            origen = doc.getString("origen") ?: "admin",
            estado = doc.getString("estado") ?: "activo",
            sesiones = sessions,
            creadoAt = doc.getString("creadoAt") ?: "2026-08-31T00:00:00Z"
        )
    }

    // -----------------------------------------------------------------------------------------
    // NUTRITION DIRECTIVES
    // -----------------------------------------------------------------------------------------

    fun observeNutritionPlan(gymId: String, userId: String): Flow<NutritionPlan?> = callbackFlow {
        val db = firestore
        if (db == null) {
            trySend(null)
            close()
            return@callbackFlow
        }

        val listener = db.collection("gyms")
            .document(gymId)
            .collection("nutrition_plans")
            .whereEqualTo("userId", userId)
            .limit(1)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    Log.w(TAG, "Listen to nutrition plans failed", error)
                    return@addSnapshotListener
                }

                if (snapshot != null && !snapshot.isEmpty) {
                    val doc = snapshot.documents.first()
                    try {
                        val plan = NutritionPlan(
                            planId = doc.getString("planId") ?: doc.id,
                            gymId = doc.getString("gymId") ?: gymId,
                            userId = doc.getString("userId") ?: userId,
                            dailyTargetKcal = (doc.getLong("dailyTargetKcal") ?: 3000L).toInt(),
                            surplusKcal = (doc.getLong("surplusKcal") ?: 250L).toInt(),
                            proteinGrams = (doc.getLong("proteinGrams") ?: 200L).toInt(),
                            carbsGrams = (doc.getLong("carbsGrams") ?: 350L).toInt(),
                            fatsGrams = (doc.getLong("fatsGrams") ?: 80L).toInt(),
                            title = doc.getString("title") ?: "Nutrition Protocol",
                            subtitle = doc.getString("subtitle") ?: "Optimized macros",
                            origen = doc.getString("origen") ?: "ia",
                            estado = doc.getString("estado") ?: "activo"
                        )
                        trySend(plan)
                    } catch (e: Exception) {
                        Log.e(TAG, "Error mapping nutrition plan ${doc.id}", e)
                    }
                }
            }

        awaitClose { listener.remove() }
    }

    suspend fun saveNutritionPlan(gymId: String, plan: NutritionPlan): Result<Unit> = runCatching {
        val db = firestore ?: return@runCatching
        val planMap = hashMapOf<String, Any?>(
            "planId" to plan.planId,
            "gymId" to gymId,
            "userId" to plan.userId,
            "dailyTargetKcal" to plan.dailyTargetKcal,
            "surplusKcal" to plan.surplusKcal,
            "proteinGrams" to plan.proteinGrams,
            "carbsGrams" to plan.carbsGrams,
            "fatsGrams" to plan.fatsGrams,
            "title" to plan.title,
            "subtitle" to plan.subtitle,
            "origen" to plan.origen,
            "estado" to plan.estado
        )

        db.collection("gyms")
            .document(gymId)
            .collection("nutrition_plans")
            .document(plan.planId)
            .set(planMap, SetOptions.merge())
            .await()
    }

    // -----------------------------------------------------------------------------------------
    // TERMINAL DEVICES & EDGE LOGS
    // -----------------------------------------------------------------------------------------

    fun observeTerminals(gymId: String): Flow<List<TerminalDevice>> = callbackFlow {
        val db = firestore
        if (db == null) {
            trySend(emptyList())
            close()
            return@callbackFlow
        }

        val listener = db.collection("gyms")
            .document(gymId)
            .collection("terminals")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    Log.w(TAG, "Listen to terminals failed", error)
                    return@addSnapshotListener
                }

                if (snapshot != null) {
                    val devices = snapshot.documents.mapNotNull { doc ->
                        try {
                            TerminalDevice(
                                deviceId = doc.getString("deviceId") ?: doc.id,
                                name = doc.getString("name") ?: "Terminal",
                                model = doc.getString("model") ?: "SpeedFace-V5L",
                                ipAddress = doc.getString("ipAddress") ?: "192.168.1.100",
                                isOnline = doc.getBoolean("isOnline") ?: true,
                                lastSync = doc.getString("lastSync") ?: "Just now"
                            )
                        } catch (e: Exception) {
                            null
                        }
                    }
                    trySend(devices)
                }
            }

        awaitClose { listener.remove() }
    }

    suspend fun saveTerminal(gymId: String, device: TerminalDevice): Result<Unit> = runCatching {
        val db = firestore ?: return@runCatching
        val devMap = hashMapOf<String, Any?>(
            "deviceId" to device.deviceId,
            "name" to device.name,
            "model" to device.model,
            "ipAddress" to device.ipAddress,
            "isOnline" to device.isOnline,
            "lastSync" to device.lastSync
        )

        db.collection("gyms")
            .document(gymId)
            .collection("terminals")
            .document(device.deviceId)
            .set(devMap, SetOptions.merge())
            .await()
    }

    // -----------------------------------------------------------------------------------------
    // FACILITY ACCESS QR PASSES (Unique Dynamic Access Codes Stored in Firestore)
    // -----------------------------------------------------------------------------------------

    fun observeAccessPass(gymId: String, userId: String): Flow<AccessQrPass?> = callbackFlow {
        val db = firestore
        if (db == null) {
            trySend(null)
            close()
            return@callbackFlow
        }

        val docRef = db.collection("gyms")
            .document(gymId)
            .collection("users")
            .document(userId)
            .collection("access_passes")
            .document("current_active_pass")

        val listener = docRef.addSnapshotListener { snapshot, error ->
            if (error != null) {
                Log.w(TAG, "Listen to access pass failed", error)
                return@addSnapshotListener
            }

            if (snapshot != null && snapshot.exists()) {
                try {
                    val pass = AccessQrPass(
                        passId = snapshot.getString("passId") ?: snapshot.id,
                        gymId = snapshot.getString("gymId") ?: gymId,
                        userId = snapshot.getString("userId") ?: userId,
                        userName = snapshot.getString("userName") ?: "",
                        membershipId = snapshot.getString("membershipId") ?: "",
                        planName = snapshot.getString("planName") ?: "Pro Member",
                        token = snapshot.getString("token") ?: "GF-ACC-LIVE",
                        qrPayload = snapshot.getString("qrPayload") ?: "",
                        securityCode = snapshot.getString("securityCode") ?: "123 456",
                        status = snapshot.getString("status") ?: "active",
                        facilityName = snapshot.getString("facilityName") ?: "Gymflow Centro - Torniquete ZKTeco",
                        generatedAt = snapshot.getString("generatedAt") ?: "",
                        expiresAt = snapshot.getLong("expiresAt") ?: (System.currentTimeMillis() + 86400000L),
                        rawTimestamp = snapshot.getLong("rawTimestamp") ?: System.currentTimeMillis(),
                        accessCount = (snapshot.getLong("accessCount") ?: 0L).toInt(),
                        isFirestoreSynced = true
                    )
                    trySend(pass)
                } catch (e: Exception) {
                    Log.e(TAG, "Error mapping AccessQrPass document", e)
                }
            } else {
                trySend(null)
            }
        }

        awaitClose { listener.remove() }
    }

    suspend fun saveAccessPass(gymId: String, pass: AccessQrPass): Result<Unit> = runCatching {
        val db = firestore ?: return@runCatching
        val passMap = hashMapOf<String, Any?>(
            "passId" to pass.passId,
            "gymId" to gymId,
            "userId" to pass.userId,
            "userName" to pass.userName,
            "membershipId" to pass.membershipId,
            "planName" to pass.planName,
            "token" to pass.token,
            "qrPayload" to pass.qrPayload,
            "securityCode" to pass.securityCode,
            "status" to pass.status,
            "facilityName" to pass.facilityName,
            "generatedAt" to pass.generatedAt,
            "expiresAt" to pass.expiresAt,
            "rawTimestamp" to pass.rawTimestamp,
            "accessCount" to pass.accessCount,
            "lastSyncedAt" to System.currentTimeMillis()
        )

        // 1. Write to user's active pass document
        db.collection("gyms")
            .document(gymId)
            .collection("users")
            .document(pass.userId)
            .collection("access_passes")
            .document("current_active_pass")
            .set(passMap, SetOptions.merge())
            .await()

        // 2. Also register in global gym access_passes ledger for turnstile validator lookup
        db.collection("gyms")
            .document(gymId)
            .collection("access_passes")
            .document(pass.passId)
            .set(passMap, SetOptions.merge())
            .await()

        Log.d(TAG, "Access QR Pass persisted in Firestore: ${pass.passId} (token: ${pass.token})")
    }

    suspend fun generateAndStoreUniqueAccessPass(
        gymId: String,
        user: GymUser,
        membership: Membership
    ): AccessQrPass {
        val uniquePassId = "pass_" + UUID.randomUUID().toString().take(8).lowercase()
        val randomHex = (1000..9999).random().toString() + "-" + (1000..9999).random().toString()
        val token = "GF-ACC-${user.userId.take(6).uppercase()}-$randomHex"
        val securityCode = "${Random.nextInt(100, 999)} ${Random.nextInt(100, 999)}"
        val now = System.currentTimeMillis()
        val formattedDate = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.getDefault()).format(Date())

        val qrPayload = "gymflow://facility-access?gymId=$gymId&userId=${user.userId}&token=$token&passId=$uniquePassId&sec=$securityCode&ts=$now"

        val pass = AccessQrPass(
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
            expiresAt = now + (24 * 60 * 60 * 1000L),
            rawTimestamp = now,
            accessCount = 0,
            isFirestoreSynced = isAvailable
        )

        saveAccessPass(gymId, pass)
        return pass
    }

    suspend fun recordTurnstileQrScan(
        gymId: String,
        pass: AccessQrPass,
        user: GymUser
    ): Result<AccessEvent> = runCatching {
        val now = System.currentTimeMillis()
        val timeStr = SimpleDateFormat("HH:mm:ss", Locale.getDefault()).format(Date())
        val event = AccessEvent(
            eventId = "evt_qr_" + UUID.randomUUID().toString().take(8),
            gymId = gymId,
            userId = user.userId,
            userName = user.fullName,
            userPhoto = user.fotoKey,
            planName = pass.planName,
            deviceId = "dev_turnstile_01",
            deviceName = "Torniquete ZKTeco SpeedGate #1",
            tipo = "entrada",
            metodo = "qr",
            estado = "permitido",
            motivoDenegado = null,
            eventoAt = timeStr,
            rawTimestamp = now
        )

        // 1. Record access event in Firestore
        recordAccessEvent(gymId, event)

        // 2. Increment pass usage count in Firestore
        val updatedPass = pass.copy(accessCount = pass.accessCount + 1)
        saveAccessPass(gymId, updatedPass)

        event
    }

    // -----------------------------------------------------------------------------------------
    // INITIAL CLOUD SEEDING
    // -----------------------------------------------------------------------------------------

    suspend fun seedInitialDataIfEmpty(
        tenant: GymTenant,
        users: List<GymUser>,
        initialEvents: List<AccessEvent>,
        trainingPlan: TrainingPlan,
        nutritionPlan: NutritionPlan,
        terminals: List<TerminalDevice>
    ) {
        val db = firestore ?: return
        try {
            val tenantDoc = db.collection("gyms").document(tenant.gymId).get().await()
            if (!tenantDoc.exists()) {
                // Seed Tenant
                db.collection("gyms").document(tenant.gymId).set(
                    mapOf(
                        "gymId" to tenant.gymId,
                        "nombre" to tenant.nombre,
                        "direccion" to tenant.direccion,
                        "creadoAt" to tenant.creadoAt
                    )
                ).await()

                // Seed Users
                for (u in users) {
                    saveUser(tenant.gymId, u)
                }

                // Seed Initial Events
                for (ev in initialEvents) {
                    recordAccessEvent(tenant.gymId, ev)
                }

                // Seed Plans
                saveTrainingPlan(tenant.gymId, trainingPlan)
                saveNutritionPlan(tenant.gymId, nutritionPlan)

                // Seed Terminals
                for (t in terminals) {
                    saveTerminal(tenant.gymId, t)
                }

                Log.d(TAG, "Gymflow initial cloud seeding completed successfully for ${tenant.gymId}")
            }
        } catch (e: Exception) {
            Log.w(TAG, "Seed check skipped / offline: ${e.message}")
        }
    }
}
