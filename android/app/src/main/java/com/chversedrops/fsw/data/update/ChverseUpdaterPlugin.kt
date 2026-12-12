package com.chversedrops.fsw.data.update

import androidx.activity.result.ActivityResult
import com.chversedrops.fsw.BuildConfig
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import java.util.Locale

@CapacitorPlugin(name = "ChverseUpdater")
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

        if (!url.startsWith("https://")) {
            call.reject("URL APK wajib menggunakan HTTPS.")
            return
        }
        if (fileName.lowercase(Locale.ROOT).contains("debug")) {
            call.reject("Paket debug diblokir. Hanya Release APK yang diizinkan.")
            return
        }

        // Reuse valid downloaded APK if user is retrying right after granting install permission
        val existingPending = pendingApkFile
        if (existingPending != null &&
            existingPending.exists() &&
            existingPending.name.contains(fileName.replace(Regex("[^a-zA-Z0-9._-]"), "_")) &&
            ChverseUpdateManager.canInstallPackages(context)
        ) {
            pluginScope.launch(Dispatchers.Main) {
                emitProgress(
                    stage = "installing",
                    progress = 100,
                    downloadedBytes = existingPending.length(),
                    totalBytes = existingPending.length(),
                    message = "Membuka pemasang paket Android...",
                )
                ChverseUpdateManager.launchApkInstaller(context, existingPending)
                pendingApkFile = null
                call.resolve(
                    JSObject().apply {
                        put("startedInstaller", true)
                        put("filePath", existingPending.absolutePath)
                    },
                )
            }
            return
        }

        pluginScope.launch {
            emitProgress(
                stage = "downloading",
                progress = 0,
                downloadedBytes = 0L,
                totalBytes = 0L,
                message = "Mengunduh $fileName...",
            )

            val downloadResult = ChverseUpdateManager.downloadApkFile(
                context = context,
                downloadUrl = url,
                fileName = fileName,
                onProgress = { pct, downloaded, total ->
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
                },
            )

            downloadResult.onFailure { err ->
                val message = err.message ?: "Gagal mengunduh Release APK."
                emitProgress(
                    stage = "error",
                    progress = 0,
                    downloadedBytes = 0L,
                    totalBytes = 0L,
                    message = message,
                )
                call.reject(message)
            }.onSuccess { apkFile ->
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
        val apkFile = pendingApkFile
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
