package com.regius

import android.app.Activity
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File
import java.io.FileOutputStream
import java.util.UUID
import java.util.concurrent.Executors
import kotlin.math.max
import kotlin.math.roundToInt

class RegiusProfilePhotoModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  companion object {
    private const val PICK_PHOTO_REQUEST_CODE = 49201
    private const val PHOTOS_FOLDER_NAME = "regius-profile-photos"
    private const val MAX_DIMENSION = 1024
  }

  private val ioExecutor = Executors.newSingleThreadExecutor()
  private var pendingPickPromise: Promise? = null

  private val activityEventListener = object : BaseActivityEventListener() {
    override fun onActivityResult(
      activity: Activity,
      requestCode: Int,
      resultCode: Int,
      data: Intent?
    ) {
      if (requestCode != PICK_PHOTO_REQUEST_CODE) {
        return
      }
      val promise = pendingPickPromise
      pendingPickPromise = null
      if (promise == null) {
        return
      }

      if (resultCode != Activity.RESULT_OK || data?.data == null) {
        promise.resolve(null)
        return
      }

      val selectedUri = data.data!!
      ioExecutor.execute {
        try {
          val stagedFile = stageImageFromUri(selectedUri)
          val result = Arguments.createMap().apply {
            putString("uri", Uri.fromFile(stagedFile).toString())
          }
          promise.resolve(result)
        } catch (e: Exception) {
          promise.reject("STAGE_FAILED", e.message ?: "Could not load selected photo.", e)
        }
      }
    }
  }

  init {
    reactContext.addActivityEventListener(activityEventListener)
  }

  override fun getName(): String = "RegiusProfilePhoto"

  private fun photosDir(): File {
    val dir = File(reactContext.filesDir, PHOTOS_FOLDER_NAME)
    if (!dir.exists()) {
      dir.mkdirs()
    }
    return dir
  }

  private fun fileFromPathOrUri(value: String): File {
    return if (value.startsWith("file://")) {
      File(Uri.parse(value).path ?: value.removePrefix("file://"))
    } else {
      File(value)
    }
  }

  private fun stageImageFromUri(sourceUri: Uri): File {
    val resolver = reactContext.contentResolver
    val destFile = File(reactContext.cacheDir, "regius_photo_stage_${UUID.randomUUID()}.jpg")

    val boundsOpts = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    resolver.openInputStream(sourceUri)?.use { stream ->
      BitmapFactory.decodeStream(stream, null, boundsOpts)
    }

    var sampleSize = 1
    val maxSide = max(boundsOpts.outWidth, boundsOpts.outHeight)
    if (maxSide > MAX_DIMENSION) {
      while (maxSide / sampleSize > MAX_DIMENSION * 2) {
        sampleSize *= 2
      }
    }

    val decodeOpts = BitmapFactory.Options().apply { inSampleSize = sampleSize }
    val decoded = resolver.openInputStream(sourceUri)?.use { stream ->
      BitmapFactory.decodeStream(stream, null, decodeOpts)
    }

    if (decoded == null) {
      resolver.openInputStream(sourceUri)?.use { input ->
        FileOutputStream(destFile).use { output ->
          input.copyTo(output)
        }
      } ?: throw IllegalStateException("Unable to read selected photo.")
      return destFile
    }

    var bitmap = decoded
    val rotation = try {
      resolver.openInputStream(sourceUri)?.use { exifStream ->
        when (
          ExifInterface(exifStream).getAttributeInt(
            ExifInterface.TAG_ORIENTATION,
            ExifInterface.ORIENTATION_NORMAL
          )
        ) {
          ExifInterface.ORIENTATION_ROTATE_90 -> 90f
          ExifInterface.ORIENTATION_ROTATE_180 -> 180f
          ExifInterface.ORIENTATION_ROTATE_270 -> 270f
          else -> 0f
        }
      } ?: 0f
    } catch (_: Exception) {
      0f
    }

    if (rotation != 0f) {
      val matrix = Matrix().apply { postRotate(rotation) }
      val rotated = Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
      if (rotated !== bitmap) {
        bitmap.recycle()
        bitmap = rotated
      }
    }

    val currentMax = max(bitmap.width, bitmap.height)
    if (currentMax > MAX_DIMENSION) {
      val ratio = MAX_DIMENSION.toFloat() / currentMax.toFloat()
      val targetW = max(1, (bitmap.width * ratio).roundToInt())
      val targetH = max(1, (bitmap.height * ratio).roundToInt())
      val scaled = Bitmap.createScaledBitmap(bitmap, targetW, targetH, true)
      if (scaled !== bitmap) {
        bitmap.recycle()
        bitmap = scaled
      }
    }

    FileOutputStream(destFile).use { out ->
      if (!bitmap.compress(Bitmap.CompressFormat.JPEG, 90, out)) {
        throw IllegalStateException("Could not encode selected image.")
      }
    }
    bitmap.recycle()
    return destFile
  }

  @ReactMethod
  fun pickPhoto(promise: Promise) {
    val activity = reactContext.currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "Unable to present photo picker.")
      return
    }
    if (pendingPickPromise != null) {
      promise.reject("PICKER_BUSY", "Photo picker is already open.")
      return
    }

    pendingPickPromise = promise
    try {
      val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        Intent(MediaStore.ACTION_PICK_IMAGES).apply {
          type = "image/*"
        }
      } else {
        Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
          addCategory(Intent.CATEGORY_OPENABLE)
          type = "image/*"
        }
      }
      activity.startActivityForResult(intent, PICK_PHOTO_REQUEST_CODE)
    } catch (e: Exception) {
      pendingPickPromise = null
      promise.reject("PICKER_ERROR", e.message ?: "Failed to open photo picker.", e)
    }
  }

  @ReactMethod
  fun commitPhoto(stagedUri: String, promise: Promise) {
    ioExecutor.execute {
      try {
        val sourceFile = fileFromPathOrUri(stagedUri)
        if (!sourceFile.exists()) {
          promise.reject("MISSING_STAGED_FILE", "Selected photo is no longer available.")
          return@execute
        }

        val dir = photosDir()
        val shortId = UUID.randomUUID().toString().take(8).lowercase()
        val fileName = "avatar_${System.currentTimeMillis()}_$shortId.jpg"
        val destFile = File(dir, fileName)
        sourceFile.copyTo(destFile, overwrite = true)

        val result = Arguments.createMap().apply {
          putString("fileName", fileName)
          putString("uri", Uri.fromFile(destFile).toString())
        }
        promise.resolve(result)
      } catch (e: Exception) {
        promise.reject("COMMIT_FAILED", e.message ?: "Failed to save profile photo.", e)
      }
    }
  }

  @ReactMethod
  fun resolvePhotoUri(reference: String, promise: Promise) {
    val trimmed = reference.trim()
    if (trimmed.isEmpty()) {
      promise.resolve(null)
      return
    }

    ioExecutor.execute {
      try {
        if (trimmed.startsWith("file://") || trimmed.startsWith("/")) {
          val direct = fileFromPathOrUri(trimmed)
          if (direct.exists()) {
            promise.resolve(Uri.fromFile(direct).toString())
            return@execute
          }
          val fallback = File(photosDir(), direct.name)
          if (fallback.exists()) {
            promise.resolve(Uri.fromFile(fallback).toString())
            return@execute
          }
          promise.resolve(null)
          return@execute
        }

        val file = File(photosDir(), trimmed)
        if (file.exists()) {
          promise.resolve(Uri.fromFile(file).toString())
        } else {
          promise.resolve(null)
        }
      } catch (_: Exception) {
        promise.resolve(null)
      }
    }
  }

  @ReactMethod
  fun deleteFile(filePathOrRef: String, promise: Promise) {
    val trimmed = filePathOrRef.trim()
    if (trimmed.isEmpty()) {
      promise.resolve(null)
      return
    }

    ioExecutor.execute {
      try {
        val target = if (trimmed.startsWith("file://") || trimmed.startsWith("/")) {
          fileFromPathOrUri(trimmed)
        } else {
          File(photosDir(), trimmed)
        }
        if (target.exists()) {
          target.delete()
        }
      } catch (_: Exception) {
        // Ignore cleanup errors for missing/stale files
      }
      promise.resolve(null)
    }
  }
}
