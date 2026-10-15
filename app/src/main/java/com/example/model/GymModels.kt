package com.example.model

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

enum class UserRole(val value: String, val label: String) {
    ADMIN("admin", "Gerente / Admin"),
    STAFF("staff", "Recepción / Front Desk"),
    TRAINER("trainer", "Entrenador / Coach"),
    MEMBER("member", "Socio / Atleta")
}

data class GymConfig(
    val diasGracia: Int = 0,
    val diasAlertaVencimiento: Int = 3,
    val moneda: String = "MXN",
    val husoHorario: String = "America/Mexico_City",
    val aiRequiresReview: Boolean = false
)

data class GymTenant(
    val gymId: String = "gym_abc_123",
    val nombre: String = "Gymflow Centro",
    val direccion: String = "Av. Principal 123, Col. Roma",
    val config: GymConfig = GymConfig(),
    val creadoAt: String = "2026-08-31T07:00:00Z"
)

data class GymUser(
    val userId: String,
    val gymId: String = "gym_abc_123",
    val role: UserRole = UserRole.MEMBER,
    val nombre: String,
    val apellidos: String,
    val email: String,
    val telefono: String,
    val fechaNacimiento: String = "1998-05-15",
    val estado: String = "activo", // "activo" | "suspendido" | "baja"
    val fotoKey: String = "",
    val consentimientoBiometricoAt: String = "2026-08-30T15:30:00Z",
    val consentimientoDatosAt: String = "2026-08-30T15:30:00Z",
    val currentGoal: String = "Hipertrofia Muscular",
    val weightLbs: Double = 165.0,
    val bodyFatPct: Double = 14.0,
    val coachProgressPct: Int = 0,
    val creadoAt: String = "2026-10-15T00:00:00Z"
) {
    val fullName: String get() = "$nombre $apellidos"
    val initials: String get() = "${nombre.take(1)}${apellidos.take(1)}".uppercase()
}

data class Membership(
    val membershipId: String = UUID.randomUUID().toString(),
    val planId: String = "plan_mensual_ilimitado",
    val nombrePlan: String = "Membresía Ilimitada",
    val fechaInicio: String = "2026-10-01T00:00:00Z",
    val fechaFin: String = "2026-12-31T23:59:59Z",
    val estado: String = "activa", // "activa" | "por_vencer" | "vencida" | "suspendida" | "cancelada"
    val renovacionAuto: Boolean = false,
    val creadoPor: String = "staff_user_456",
    val price: Double = 49.99
)

data class PlanCatalog(
    val planId: String,
    val nombre: String,
    val duracionDias: Int,
    val precio: Double,
    val visitasLimite: Int? = null,
    val horarioDesde: String = "06:00",
    val horarioHasta: String = "23:00",
    val activo: Boolean = true
)

data class AccessEvent(
    val eventId: String = "evt_" + UUID.randomUUID().toString().take(8),
    val gymId: String = "gym_principal",
    val userId: String? = null,
    val userName: String = "",
    val userPhoto: String = "",
    val planName: String = "Membresía Ilimitada",
    val deviceId: String = "device_lobby_01",
    val deviceName: String = "Torniquete Principal SpeedGate",
    val tipo: String = "entrada", // "entrada" | "salida" | "denegado"
    val metodo: String = "huella", // "huella" | "qr" | "manual"
    val estado: String = "permitido", // "permitido" | "denegado"
    val motivoDenegado: String? = null, // "membresia_vencida" | "suspendido" | "fuera_horario"
    val eventoAt: String = SimpleDateFormat("HH:mm:ss", Locale.getDefault()).format(Date()),
    val rawTimestamp: Long = System.currentTimeMillis()
)

data class Exercise(
    val id: String = UUID.randomUUID().toString(),
    val nombre: String,
    val category: String = "Compuesto Pesado",
    val series: Int,
    val repeticiones: String,
    val loadLbs: Int,
    val descansoSegundos: Int = 90,
    val isAiRecommended: Boolean = true
)

data class WorkoutSession(
    val dia: Int,
    val focus: String = "Enfoque Pecho y Tríceps",
    val ejercicios: List<Exercise>
)

data class TrainingPlan(
    val planId: String = UUID.randomUUID().toString(),
    val gymId: String = "gym_principal",
    val userId: String,
    val userName: String = "",
    val nombre: String = "Plan de Hipertrofia Muscular",
    val objetivo: String = "hipertrofia",
    val frecuenciaSemanal: Int = 4,
    val origen: String = "ia", // "admin" | "ia"
    val estado: String = "activo", // "activo" | "propuesto" | "en_revision" | "rechazado"
    val sesiones: List<WorkoutSession>,
    val creadoAt: String = "2026-10-15T00:00:00Z"
)

data class NutritionPlan(
    val planId: String = UUID.randomUUID().toString(),
    val gymId: String = "gym_principal",
    val userId: String,
    val dailyTargetKcal: Int = 2800,
    val surplusKcal: Int = 250,
    val proteinGrams: Int = 180,
    val carbsGrams: Int = 320,
    val fatsGrams: Int = 75,
    val title: String = "Nutrición para Masa Muscular",
    val subtitle: String = "Protocolo anabólico alto en proteínas",
    val origen: String = "ia", // "admin" | "ia"
    val estado: String = "activo"
)

data class TerminalDevice(
    val deviceId: String,
    val name: String,
    val model: String,
    val ipAddress: String,
    val isOnline: Boolean,
    val lastSync: String = "Just now"
)

data class EdgeSyncLog(
    val eventId: String,
    val time: String,
    val isAck: Boolean
)

data class AccessQrPass(
    val passId: String = "pass_" + UUID.randomUUID().toString().take(8),
    val gymId: String = "gym_abc_123",
    val userId: String = "user_carlos_001",
    val userName: String = "Carlos Silva",
    val membershipId: String = "mem_001",
    val planName: String = "Monthly Unlimited Pro",
    val token: String = "GF-ACC-" + UUID.randomUUID().toString().take(8).uppercase(),
    val qrPayload: String = "",
    val securityCode: String = "849 203",
    val status: String = "active", // "active" | "used" | "expired" | "revoked"
    val facilityName: String = "Gymflow Centro - Torniquete ZKTeco SpeedGate #1",
    val generatedAt: String = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.getDefault()).format(Date()),
    val expiresAt: Long = System.currentTimeMillis() + (24 * 60 * 60 * 1000L), // 24 hours
    val rawTimestamp: Long = System.currentTimeMillis(),
    val accessCount: Int = 0,
    val isFirestoreSynced: Boolean = true
)

