package com.chversedrops.fsw.data.update

import android.Manifest
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.activity.result.ActivityResult
import com.chversedrops.fsw.BuildConfig
import com.chversedrops.fsw.MainActivity
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.PermissionState
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.util.Locale

@CapacitorPlugin(
    name = "ChverseUpdater",
    permissions = [
        Permission(
            alias = "notifications",
            strings = [Manifest.permission.POST_NOTIFICATIONS],
        ),
    ],
)
class ChverseUpdaterPlugin : Plugin() {

    private val pluginScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    @Volatile
    private var pendingApkFile: File? = null

    override fun handleOnDestroy() {
        pluginScope.cancel()
        super.handleOnDestroy()
    }

    @PluginMethod
    fun getAppInfo(call: PluginCall) {
        val payload = JSObject().apply {
            put("versionName", BuildConfig.VERSION_NAME)
            put("versionCode", BuildConfig.VERSION_CODE)
            put("packageName", context.packageName)
            put("isDebug", BuildConfig.DEBUG)
        }
        call.resolve(payload)
    }

    @PluginMethod
    fun getDynamicSystemPalette(call: PluginCall) {
        val palette = ChverseUpdateManager.extractDynamicPaletteHexMap(context)
        val payload = JSObject()
        palette.forEach { (k, v) -> payload.put(k, v) }
        call.resolve(payload)
    }

    @PluginMethod
    fun checkNotificationPermission(call: PluginCall) {
        val granted = ChverseUpdateManager.hasNotificationPermission(context)
        val state = if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            "granted"
        } else {
            getPermissionState("notifications").toString().lowercase(Locale.ROOT)
        }
        call.resolve(
            JSObject().apply {
                put("granted", granted)
                put("state", if (granted) "granted" else state)
            },
        )
    }

    @PluginMethod
    fun requestNotificationPermission(call: PluginCall) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
            ChverseUpdateManager.hasNotificationPermission(context)
        ) {
            call.resolve(
                JSObject().apply {
                    put("granted", true)
                    put("state", "granted")
                },
            )
            return
        }
        requestPermissionForAlias("notifications", call, "handleNotificationPermissionResult")
    }

    @PermissionCallback
    private fun handleNotificationPermissionResult(call: PluginCall) {
        val granted = ChverseUpdateManager.hasNotificationPermission(context) ||
            getPermissionState("notifications") == PermissionState.GRANTED
        val state = if (granted) {
            "granted"
        } else {
            getPermissionState("notifications").toString().lowercase(Locale.ROOT)
        }
        call.resolve(
            JSObject().apply {
                put("granted", granted)
                put("state", state)
            },
        )
    }

    @PluginMethod
    fun postLiveUpdateAlert(call: PluginCall) {
        val title = call.getString("title")?.trim().orEmpty()
        val message = call.getString("message")?.trim().orEmpty()
        val statusTag = call.getString("statusTag")?.trim()
        val severity = call.getString("severity")?.trim() ?: "info"
        val targetDest = call.getString("targetDest")?.trim()

        if (message.isBlank()) {
            call.resolve(JSObject().apply { put("posted", false) })
            return
        }

        val posted = ChverseUpdateManager.postLiveUpdateNotification(
            context = context,
            title = title,
            message = message,
            statusTag = statusTag,
            severity = severity,
            targetDest = targetDest,
        )
        call.resolve(JSObject().apply { put("posted", posted) })
    }

    @PluginMethod
    fun enterMonitorPip(call: PluginCall) {
        pluginScope.launch(Dispatchers.Main) {
            val entered = (activity as? MainActivity)?.enterMonitorPipMode() ?: false
            call.resolve(JSObject().apply { put("entered", entered) })
        }
    }

    @PluginMethod
    fun handoffContinueUrl(call: PluginCall) {
        val url = call.getString("url")?.trim().orEmpty()
        val title = call.getString("title")?.trim().orEmpty().ifBlank { "CHVerse Drops Handoff" }
        val note = call.getString("note")?.trim().orEmpty()

        if (!url.startsWith("https://")) {
            call.reject("Handoff URL wajib HTTPS.")
            return
        }

        pluginScope.launch(Dispatchers.Main) {
            val shareText = if (note.isNotBlank()) "$title\n$note\n$url" else "$title\n$url"
            val sendIntent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_SUBJECT, title)
                putExtra(Intent.EXTRA_TEXT, shareText)
            }
            val chooser = Intent.createChooser(sendIntent, "Continue On / Handoff").apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            val shared = runCatching {
                context.startActivity(chooser)
                true
            }.getOrDefault(false)
            call.resolve(JSObject().apply { put("shared", shared) })
        }
    }

    @PluginMethod
    fun checkForUpdate(call: PluginCall) {
        pluginScope.launch {
            val info = ChverseUpdateManager.checkLatestRelease()
            val changelogArr = JSArray()
            info.changelog.forEach { changelogArr.put(it) }

            val payload = JSObject().apply {
                put("currentVersion", info.currentVersion)
                put("latestVersion", info.latestVersion)
                put("channel", info.channelLabel)
                put("updateAvailable", info.updateAvailable)
                put("checkedAtIso", info.checkedAtIso)
                put("publishedAtIso", info.publishedAtIso)
                put("releaseUrl", info.releaseUrl)
                put("apkDownloadUrl", info.apkDownloadUrl)
                put("apkFileName", info.apkFileName)
                put("apkSizeBytes", info.apkSizeBytes)
                put("changelog", changelogArr)
                put("source", "github-releases")
            }
            call.resolve(payload)
        }
    }

    @PluginMethod
    fun downloadAndInstall(call: PluginCall) {
        val url = call.getString("url")?.trim().orEmpty()
        val fileName = call.getString("fileName")?.trim()
            ?.takeIf { it.isNotBlank() } ?: "chverse-drops-release.apk"
        val silentPreload = call.getBoolean("silentPreload") ?: false

        if (!url.startsWith("https://")) {
            call.reject("URL APK wajib menggunakan HTTPS.")
            return
        }
        if (fileName.lowercase(Locale.ROOT).contains("debug") ||
            url.lowercase(Locale.ROOT).contains("debug")
        ) {
            call.reject("Paket debug diblokir. Hanya Release APK yang diizinkan.")
            return
        }

        // Reuse valid preloaded/pending APK immediately if user tapped Install
        val cachedValidFile = ChverseUpdateManager.findCachedApkFile(context, fileName)
        if (silentPreload && cachedValidFile != null) {
            call.resolve(
                JSObject().apply {
                    put("startedInstaller", false)
                    put("preloaded", true)
                    put("filePath", cachedValidFile.absolutePath)
                },
            )
            return
        }

        val readyFile = cachedValidFile ?: pendingApkFile?.takeIf {
            it.exists() && it.name.contains(fileName.replace(Regex("[^a-zA-Z0-9._-]"), "_"))
        }
        if (!silentPreload && readyFile != null && ChverseUpdateManager.canInstallPackages(context)) {
            pluginScope.launch(Dispatchers.Main) {
                emitProgress(
                    stage = "installing",
                    progress = 100,
                    downloadedBytes = readyFile.length(),
                    totalBytes = readyFile.length(),
                    message = "Membuka pemasang paket Android...",
                )
                ChverseUpdateManager.launchApkInstaller(context, readyFile)
                pendingApkFile = null
                call.resolve(
                    JSObject().apply {
                        put("startedInstaller", true)
                        put("filePath", readyFile.absolutePath)
                    },
                )
            }
            return
        }

        pluginScope.launch {
            if (!silentPreload) {
                emitProgress(
                    stage = "downloading",
                    progress = 0,
                    downloadedBytes = 0L,
                    totalBytes = 0L,
                    message = "Mengunduh $fileName...",
                )
            }

            val downloadResult = ChverseUpdateManager.downloadApkFile(
                context = context,
                downloadUrl = url,
                fileName = fileName,
                onProgress = { pct, downloaded, total ->
                    if (!silentPreload) {
                        emitProgress(
                            stage = "downloading",
                            progress = pct,
                            downloadedBytes = downloaded,
                            totalBytes = total,
                            message = if (total > 0L) {
                                "Mengunduh Release APK ($pct%)..."
                            } else {
                                "Mengunduh Release APK..."
                            },
                        )
                    }
                },
            )

            downloadResult.onFailure { err ->
                val message = err.message ?: "Gagal mengunduh Release APK."
                if (!silentPreload) {
                    emitProgress(
                        stage = "error",
                        progress = 0,
                        downloadedBytes = 0L,
                        totalBytes = 0L,
                        message = message,
                    )
                }
                call.reject(message)
            }.onSuccess { apkFile ->
                if (silentPreload) {
                    pendingApkFile = apkFile
                    call.resolve(
                        JSObject().apply {
                            put("startedInstaller", false)
                            put("preloaded", true)
                            put("filePath", apkFile.absolutePath)
                        },
                    )
                    return@onSuccess
                }

                emitProgress(
                    stage = "verifying",
                    progress = 100,
                    downloadedBytes = apkFile.length(),
                    totalBytes = apkFile.length(),
                    message = "Memverifikasi integritas Release APK...",
                )

                withContext(Dispatchers.Main) {
                    if (ChverseUpdateManager.canInstallPackages(context)) {
                        emitProgress(
                            stage = "installing",
                            progress = 100,
                            downloadedBytes = apkFile.length(),
                            totalBytes = apkFile.length(),
                            message = "Membuka installer Android langsung di dalam aplikasi...",
                        )
                        ChverseUpdateManager.launchApkInstaller(context, apkFile)
                        pendingApkFile = null
                        call.resolve(
                            JSObject().apply {
                                put("startedInstaller", true)
                                put("filePath", apkFile.absolutePath)
                            },
                        )
                    } else {
                        pendingApkFile = apkFile
                        context.getSharedPreferences("chverse_ota_prefs", Context.MODE_PRIVATE)
                            .edit()
                            .putString("pending_apk_name", apkFile.name)
                            .apply()
                        emitProgress(
                            stage = "permission_required",
                            progress = 100,
                            downloadedBytes = apkFile.length(),
                            totalBytes = apkFile.length(),
                            message = "Aktifkan izin 'Install unknown apps' untuk CHVerse Drops agar instalasi berlanjut otomatis.",
                        )
                        startActivityForResult(
                            call,
                            ChverseUpdateManager.buildUnknownSourcesIntent(context),
                            "handleInstallPermissionResult",
                        )
                    }
                }
            }
        }
    }

    @ActivityCallback
    fun handleInstallPermissionResult(call: PluginCall?, _result: ActivityResult) {
        val savedCall = call ?: return
        val prefs = context.getSharedPreferences("chverse_ota_prefs", Context.MODE_PRIVATE)
        val savedName = prefs.getString("pending_apk_name", null)
        val apkFile = pendingApkFile
            ?: savedName?.let { ChverseUpdateManager.findCachedApkFile(context, it) }
        if (apkFile != null && apkFile.exists() && ChverseUpdateManager.canInstallPackages(context)) {
            emitProgress(
                stage = "installing",
                progress = 100,
                downloadedBytes = apkFile.length(),
                totalBytes = apkFile.length(),
                message = "Izin aktif! Membuka pemasang paket Android...",
            )
            ChverseUpdateManager.launchApkInstaller(context, apkFile)
            pendingApkFile = null
            prefs.edit().remove("pending_apk_name").apply()
            savedCall.resolve(
                JSObject().apply {
                    put("startedInstaller", true)
                    put("filePath", apkFile.absolutePath)
                },
            )
        } else {
            savedCall.resolve(
                JSObject().apply {
                    put("startedInstaller", false)
                    put("permissionRequested", true)
                },
            )
        }
    }

    private fun emitProgress(
        stage: String,
        progress: Int,
        downloadedBytes: Long,
        totalBytes: Long,
        message: String,
    ) {
        val data = JSObject().apply {
            put("stage", stage)
            put("progress", progress)
            put("downloadedBytes", downloadedBytes)
            put("totalBytes", totalBytes)
            put("message", message)
        }
        notifyListeners("otaDownloadProgress", data)
    }
}
