package com.example.util

import android.media.AudioManager
import android.media.ToneGenerator
import android.util.Log

/**
 * Audio feedback engine for access control and scanner validation in Gymflow.
 * Generates distinct auditory cues for permitted entry (pleasant confirmation tone),
 * denied entry (error/alert buzzer), and manual staff overrides.
 */
object AudioFeedbackPlayer {
    private const val TAG = "AudioFeedbackPlayer"

    private var toneGenerator: ToneGenerator? = try {
        ToneGenerator(AudioManager.STREAM_NOTIFICATION, 100)
    } catch (e: Exception) {
        Log.w(TAG, "ToneGenerator initialization note: ${e.message}")
        null
    }

    var isSoundEnabled: Boolean = true

    /**
     * Plays high confirmation chime for authorized member access.
     */
    fun playAccessGranted() {
        if (!isSoundEnabled) return
        try {
            toneGenerator?.startTone(ToneGenerator.TONE_PROP_ACK, 250)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to play access granted tone", e)
        }
    }

    /**
     * Plays alert/rejection buzzer for expired membership or unauthorized access.
     */
    fun playAccessDenied() {
        if (!isSoundEnabled) return
        try {
            toneGenerator?.startTone(ToneGenerator.TONE_PROP_NACK, 400)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to play access denied tone", e)
        }
    }

    /**
     * Plays quick double-beep for manual staff override authorization.
     */
    fun playManualOverride() {
        if (!isSoundEnabled) return
        try {
            toneGenerator?.startTone(ToneGenerator.TONE_PROP_BEEP, 180)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to play manual override tone", e)
        }
    }
}
