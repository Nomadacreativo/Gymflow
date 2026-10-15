package com.example.auth

import android.content.Context
import android.util.Log
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.GetCredentialResponse
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import com.example.model.GymUser
import com.example.model.UserRole
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException
import com.google.firebase.FirebaseApp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.UserProfileChangeRequest
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.SetOptions
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await

private const val TAG = "FirebaseAuthService"

/**
 * Authentication and session management service backed by Firebase Auth and Firestore.
 * Handles Email/Password authentication, Google Sign-In with Credential Manager,
 * role assignment (Admin, Member, Staff, Coach), and user profile synchronization.
 */
class FirebaseAuthService(
    private val auth: FirebaseAuth? = try {
        FirebaseAuth.getInstance()
    } catch (e: Exception) {
        Log.w(TAG, "FirebaseAuth initialization note: ${e.message}")
        null
    },
    private val firestore: FirebaseFirestore? = try {
        val app = FirebaseApp.getInstance()
        FirebaseFirestore.getInstance(app, "ai-studio-android-gymflow-a81ae01f-5ef6-49c2-acc3-f5ab6ec81366")
    } catch (e: Exception) {
        try {
            FirebaseFirestore.getInstance()
        } catch (e2: Exception) {
            Log.w(TAG, "Firestore initialization note: ${e2.message}")
            null
        }
    }
) {

    val isAuthAvailable: Boolean get() = auth != null
    val currentFirebaseUser: FirebaseUser? get() = auth?.currentUser

    /**
     * Flow emitting the current FirebaseUser whenever authentication state changes.
     */
    fun observeAuthState(): Flow<FirebaseUser?> = callbackFlow {
        val firebaseAuth = auth
        if (firebaseAuth == null) {
            trySend(null)
            close()
            return@callbackFlow
        }

        val listener = FirebaseAuth.AuthStateListener { currentAuth ->
            trySend(currentAuth.currentUser)
        }

        firebaseAuth.addAuthStateListener(listener)
        awaitClose { firebaseAuth.removeAuthStateListener(listener) }
    }

    /**
     * Sign in with Email and Password.
     */
    suspend fun signInWithEmail(email: String, password: String): Result<FirebaseUser> = runCatching {
        val firebaseAuth = auth ?: throw IllegalStateException("Firebase Auth no está disponible")
        val authResult = firebaseAuth.signInWithEmailAndPassword(email.trim(), password).await()
        authResult.user ?: throw IllegalStateException("Usuario no encontrado")
    }

    /**
     * Create a new user with Email and Password, then sync profile & role to Firestore.
     */
    suspend fun createUserWithEmail(
        email: String,
        password: String,
        nombre: String,
        apellidos: String,
        role: UserRole = UserRole.MEMBER,
        gymId: String = "gym_principal"
    ): Result<GymUser> = runCatching {
        val firebaseAuth = auth ?: throw IllegalStateException("Firebase Auth no está disponible")
        val authResult = firebaseAuth.createUserWithEmailAndPassword(email.trim(), password).await()
        val user = authResult.user ?: throw IllegalStateException("No se pudo crear el usuario en Firebase Auth")

        // Update display name in Firebase Auth
        val profileUpdates = UserProfileChangeRequest.Builder()
            .setDisplayName("$nombre $apellidos".trim())
            .build()
        user.updateProfile(profileUpdates).await()

        // Create GymUser model
        val gymUser = GymUser(
            userId = user.uid,
            gymId = gymId,
            role = role,
            nombre = nombre.ifBlank { "Usuario" },
            apellidos = apellidos.ifBlank { "" },
            email = email.trim(),
            telefono = "555-0100",
            fechaNacimiento = "1998-01-01",
            estado = "activo",
            fotoKey = user.photoUrl?.toString() ?: "",
            currentGoal = if (role == UserRole.ADMIN) "Gestión" else "Hipertrofia"
        )

        // Save GymUser to Firestore
        syncGymUserToFirestore(gymId, gymUser)
        gymUser
    }

    /**
     * Launch Google Sign-In flow with Android Credential Manager and authenticate with Firebase.
     */
    suspend fun signInWithGoogle(
        context: Context,
        serverClientId: String? = null,
        defaultRole: UserRole = UserRole.MEMBER,
        gymId: String = "gym_principal"
    ): Result<GymUser> = runCatching {
        val firebaseAuth = auth ?: throw IllegalStateException("Firebase Auth no está disponible")
        val credentialManager = CredentialManager.create(context)

        // Resolve Web Client ID from resources or fallback to registered Web Client ID
        val clientId = serverClientId?.ifBlank { null }
            ?: try {
                val resId = context.resources.getIdentifier("default_web_client_id", "string", context.packageName)
                if (resId != 0) context.getString(resId) else null
            } catch (_: Exception) { null }
            ?: "732836760205-sa7ftfavhbdj6v6ias0d51lkhbv2uri3.apps.googleusercontent.com"

        val signInOption = GetSignInWithGoogleOption.Builder(serverClientId = clientId).build()

        val request = GetCredentialRequest.Builder()
            .addCredentialOption(signInOption)
            .build()

        val result: GetCredentialResponse = try {
            credentialManager.getCredential(request = request, context = context)
        } catch (e: GetCredentialCancellationException) {
            Log.w(TAG, "Google Sign-In cancelado por el usuario: ${e.message}")
            throw IllegalStateException("Inicio de sesión cancelado")
        } catch (e: Exception) {
            Log.e(TAG, "Error en GetCredentialResponse: ${e.message}", e)
            throw e
        }

        val credential = result.credential
        if (credential is CustomCredential && credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
            try {
                val googleIdTokenCredential = GoogleIdTokenCredential.createFrom(credential.data)
                val idToken = googleIdTokenCredential.idToken
                val authCredential = GoogleAuthProvider.getCredential(idToken, null)
                val authResult = firebaseAuth.signInWithCredential(authCredential).await()
                val firebaseUser = authResult.user ?: throw IllegalStateException("Error al obtener usuario de Google")

                val displayNameParts = (firebaseUser.displayName ?: "Usuario Google").split(" ", limit = 2)
                val nombre = displayNameParts.getOrElse(0) { "Usuario" }
                val apellidos = displayNameParts.getOrElse(1) { "" }

                // Check if user already exists in Firestore or create
                val existingUser = fetchGymUserFromFirestore(gymId, firebaseUser.uid)
                if (existingUser != null) {
                    existingUser
                } else {
                    val newUser = GymUser(
                        userId = firebaseUser.uid,
                        gymId = gymId,
                        role = defaultRole,
                        nombre = nombre,
                        apellidos = apellidos,
                        email = firebaseUser.email ?: "",
                        telefono = firebaseUser.phoneNumber ?: "555-0199",
                        estado = "activo",
                        fotoKey = firebaseUser.photoUrl?.toString() ?: "",
                        currentGoal = "Hipertrofia"
                    )
                    syncGymUserToFirestore(gymId, newUser)
                    newUser
                }
            } catch (e: GoogleIdTokenParsingException) {
                Log.e(TAG, "Error parseando ID Token de Google", e)
                throw e
            }
        } else {
            throw IllegalStateException("Credencial no reconocida")
        }
    }

    /**
     * Send password reset email.
     */
    suspend fun sendPasswordResetEmail(email: String): Result<Unit> = runCatching {
        val firebaseAuth = auth ?: throw IllegalStateException("Firebase Auth no está disponible")
        firebaseAuth.sendPasswordResetEmail(email.trim()).await()
    }

    /**
     * Sign out from Firebase Auth and clear Credential Manager state.
     */
    suspend fun signOut(context: Context? = null) {
        try {
            auth?.signOut()
            context?.let { ctx ->
                val credentialManager = CredentialManager.create(ctx)
                credentialManager.clearCredentialState(ClearCredentialStateRequest())
            }
        } catch (e: Exception) {
            Log.w(TAG, "Error durante signOut: ${e.message}")
        }
    }

    /**
     * Fetch user profile & role from Firestore `gyms/{gymId}/users/{userId}`.
     */
    suspend fun fetchGymUserFromFirestore(gymId: String, userId: String): GymUser? {
        val db = firestore ?: return null
        return try {
            val doc = db.collection("gyms")
                .document(gymId)
                .collection("users")
                .document(userId)
                .get()
                .await()

            if (doc.exists()) {
                val roleString = doc.getString("role") ?: "member"
                val role = UserRole.entries.find { it.value.equals(roleString, ignoreCase = true) } ?: UserRole.MEMBER
                GymUser(
                    userId = doc.getString("userId") ?: userId,
                    gymId = doc.getString("gymId") ?: gymId,
                    role = role,
                    nombre = doc.getString("nombre") ?: "",
                    apellidos = doc.getString("apellidos") ?: "",
                    email = doc.getString("email") ?: "",
                    telefono = doc.getString("telefono") ?: "",
                    fechaNacimiento = doc.getString("fechaNacimiento") ?: "1998-05-15",
                    estado = doc.getString("estado") ?: "activo",
                    fotoKey = doc.getString("fotoKey") ?: "",
                    currentGoal = doc.getString("currentGoal") ?: "Hipertrofia",
                    weightLbs = doc.getDouble("weightLbs") ?: 180.0,
                    bodyFatPct = doc.getDouble("bodyFatPct") ?: 14.0,
                    coachProgressPct = (doc.getLong("coachProgressPct") ?: 70L).toInt(),
                    creadoAt = doc.getString("creadoAt") ?: "2026-08-30T15:30:00Z"
                )
            } else {
                null
            }
        } catch (e: Exception) {
            Log.w(TAG, "Error fetching user from Firestore: ${e.message}")
            null
        }
    }

    /**
     * Persist / Sync GymUser profile and role in Firestore.
     */
    suspend fun syncGymUserToFirestore(gymId: String, user: GymUser): Result<Unit> = runCatching {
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

    /**
     * Update user role (e.g. admin or member) in Firestore.
     */
    suspend fun updateUserRoleInFirestore(gymId: String, userId: String, newRole: UserRole): Result<Unit> = runCatching {
        val db = firestore ?: return@runCatching
        db.collection("gyms")
            .document(gymId)
            .collection("users")
            .document(userId)
            .update("role", newRole.value)
            .await()
    }
}
