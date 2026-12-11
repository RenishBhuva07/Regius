package com.regius

import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.util.Locale
import java.util.UUID

class RegiusTtsModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  private val lock = Any()
  private var tts: TextToSpeech? = null
  private var isInitializing = false
  private var isInitialized = false
  private var initWaiters = mutableListOf<(Boolean) -> Unit>()

  private var activeGeneration: Long = 0L
  private var activeUtteranceId: String? = null
  private var activeSpeakPromise: Promise? = null

  override fun getName(): String = "RegiusTts"

  private fun targetLocaleForVoice(voiceId: String?): Locale {
    val id = voiceId?.lowercase(Locale.ROOT) ?: ""
    return if (id.startsWith("bf_") || id.startsWith("bm_")) {
      Locale.UK
    } else {
      Locale.US
    }
  }

  private fun isEligibleOfflineVoice(voice: Voice?, targetLocale: Locale): Boolean {
    if (voice == null) return false
    if (voice.isNetworkConnectionRequired) return false
    val features = voice.features
    if (features != null && features.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) {
      return false
    }
    return voice.locale.language.equals(targetLocale.language, ignoreCase = true)
  }

  private fun selectOfflineVoice(engine: TextToSpeech, targetLocale: Locale): Voice? {
    val voices = try {
      engine.voices
    } catch (_: Exception) {
      null
    } ?: return null

    val eligible = voices.filter { isEligibleOfflineVoice(it, targetLocale) }
    if (eligible.isEmpty()) return null

    // Prefer exact locale + country match, then any voice in the same language.
    return eligible.firstOrNull {
      it.locale.language.equals(targetLocale.language, ignoreCase = true) &&
        it.locale.country.equals(targetLocale.country, ignoreCase = true)
    } ?: eligible.first()
  }

  private fun ensureInitialized(callback: (Boolean) -> Unit) {
    val startInit: Boolean
    synchronized(lock) {
      if (isInitialized && tts != null) {
        callback(true)
        return
      }
      initWaiters.add(callback)
      if (isInitializing) {
        return
      }
      isInitializing = true
      startInit = true
    }

    if (!startInit) return

    val initGeneration = synchronized(lock) { activeGeneration }
    var createdTts: TextToSpeech? = null
    createdTts = TextToSpeech(reactApplicationContext) { status ->
      val engineRef = createdTts
      val waiters: List<(Boolean) -> Unit>
      val success: Boolean
      synchronized(lock) {
        if (initGeneration != activeGeneration) {
          // Stopped or torn down during initialization
          isInitializing = false
          isInitialized = false
          waiters = initWaiters.toList()
          initWaiters.clear()
          success = false
          try {
            engineRef?.shutdown()
          } catch (_: Exception) {}
          tts = null
        } else if (status == TextToSpeech.SUCCESS && engineRef != null) {
          engineRef.setOnUtteranceProgressListener(progressListener)
          tts = engineRef
          isInitializing = false
          isInitialized = true
          waiters = initWaiters.toList()
          initWaiters.clear()
          success = true
        } else {
          isInitializing = false
          isInitialized = false
          waiters = initWaiters.toList()
          initWaiters.clear()
          success = false
          try {
            engineRef?.shutdown()
          } catch (_: Exception) {}
          tts = null
        }
      }
      waiters.forEach { it(success) }
    }
  }

  private val progressListener = object : UtteranceProgressListener() {
    override fun onStart(utteranceId: String?) {
      // Utterance started on-device
    }

    override fun onDone(utteranceId: String?) {
      resolveUtterance(utteranceId, true)
    }

    @Deprecated("Deprecated in Java")
    override fun onError(utteranceId: String?) {
      resolveUtterance(utteranceId, false)
    }

    override fun onError(utteranceId: String?, errorCode: Int) {
      resolveUtterance(utteranceId, false)
    }

    override fun onStop(utteranceId: String?, interrupted: Boolean) {
      resolveUtterance(utteranceId, false)
    }
  }

  private fun resolveUtterance(utteranceId: String?, result: Boolean) {
    val promiseToResolve: Promise?
    synchronized(lock) {
      if (utteranceId == null || utteranceId != activeUtteranceId) {
        return
      }
      promiseToResolve = activeSpeakPromise
      activeUtteranceId = null
      activeSpeakPromise = null
    }
    promiseToResolve?.resolve(result)
  }

  @ReactMethod
  fun canSynthesizeOnDevice(voiceId: String?, promise: Promise) {
    val targetLocale = targetLocaleForVoice(voiceId)
    ensureInitialized { ready ->
      if (!ready) {
        promise.resolve(false)
        return@ensureInitialized
      }
      val eligible = synchronized(lock) {
        val engine = tts
        engine != null && selectOfflineVoice(engine, targetLocale) != null
      }
      promise.resolve(eligible)
    }
  }

  @ReactMethod
  fun speak(text: String, voiceId: String?, speed: Double, promise: Promise) {
    if (text.isBlank()) {
      promise.resolve(false)
      return
    }

    val targetLocale = targetLocaleForVoice(voiceId)
    val clampedSpeed = speed.toFloat().coerceIn(0.5f, 2.0f)
    val requestGeneration = synchronized(lock) {
      activeGeneration += 1
      activeSpeakPromise?.resolve(false)
      activeSpeakPromise = null
      activeUtteranceId = null
      activeGeneration
    }

    ensureInitialized { ready ->
      if (!ready) {
        promise.resolve(false)
        return@ensureInitialized
      }

      val utteranceId = "regius_tts_${UUID.randomUUID()}"
      val started: Boolean = synchronized(lock) {
        if (requestGeneration != activeGeneration) {
          false
        } else {
          val engine = tts
          val offlineVoice = if (engine != null) selectOfflineVoice(engine, targetLocale) else null
          if (engine == null || offlineVoice == null) {
            false
          } else {
            engine.voice = offlineVoice
            engine.setSpeechRate(clampedSpeed)
            activeUtteranceId = utteranceId
            activeSpeakPromise = promise
            val params = Bundle().apply {
              putString(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, utteranceId)
            }
            val code = engine.speak(text, TextToSpeech.QUEUE_FLUSH, params, utteranceId)
            if (code != TextToSpeech.SUCCESS) {
              activeUtteranceId = null
              activeSpeakPromise = null
              false
            } else {
              true
            }
          }
        }
      }

      if (!started) {
        promise.resolve(false)
      }
    }
  }

  @ReactMethod
  fun stop(promise: Promise) {
    val promiseToResolve: Promise?
    val waitersToCancel: List<(Boolean) -> Unit>
    val engineToStop: TextToSpeech?
    synchronized(lock) {
      activeGeneration += 1
      promiseToResolve = activeSpeakPromise
      activeSpeakPromise = null
      activeUtteranceId = null
      waitersToCancel = if (isInitializing) initWaiters.toList() else emptyList()
      if (isInitializing) {
        initWaiters.clear()
        isInitializing = false
      }
      engineToStop = tts
    }
    promiseToResolve?.resolve(false)
    waitersToCancel.forEach { it(false) }
    try {
      engineToStop?.stop()
    } catch (_: Exception) {}
    promise.resolve(null)
  }

  override fun invalidate() {
    val promiseToResolve: Promise?
    val waitersToCancel: List<(Boolean) -> Unit>
    val engineToShutdown: TextToSpeech?
    synchronized(lock) {
      activeGeneration += 1
      promiseToResolve = activeSpeakPromise
      activeSpeakPromise = null
      activeUtteranceId = null
      waitersToCancel = initWaiters.toList()
      initWaiters.clear()
      isInitializing = false
      isInitialized = false
      engineToShutdown = tts
      tts = null
    }
    promiseToResolve?.resolve(false)
    waitersToCancel.forEach { it(false) }
    try {
      engineToShutdown?.stop()
      engineToShutdown?.shutdown()
    } catch (_: Exception) {}
    super.invalidate()
  }
}
