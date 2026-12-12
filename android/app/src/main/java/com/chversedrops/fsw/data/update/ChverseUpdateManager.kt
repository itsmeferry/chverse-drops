package com.chversedrops.fsw.data.update

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import com.chversedrops.fsw.BuildConfig
import com.chversedrops.fsw.MainActivity
import com.chversedrops.fsw.R
import com.chversedrops.fsw.core.common.AppVersionRule
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

data class ApkUpdateInfo(
    val currentVersion: String = BuildConfig.VERSION_NAME,
    val latestVersion: String = BuildConfig.VERSION_NAME,
    val channelLabel: String = AppVersionRule.parse(BuildConfig.VERSION_NAME)?.channel?.label ?: "Beta",
    val updateAvailable: Boolean = false,
    val checkedAtLabel: String = formatNowLabel(),
    val releaseUrl: String = "https://github.com/itsmeferry/chverse-drops/releases",
    val apkDownloadUrl: String? = null,
    val apkFileName: String? = null,
    val apkSizeBytes: Long? = null,
    val changelog: List<String> = DEFAULT_CHANGELOG,
)

private val DEFAULT_CHANGELOG = listOf(
    "Tampilan Web, Preview & APK Release kini 100% identik (tipografi Outfit & Plus Jakarta Sans, persistent top bar & pill bottom nav, border kartu 1dp, dan filter pill seragam).",
    "Animasi maskot CHVerse kini aktif pada Onboarding Stage 1 selaras dengan Web & Preview.",
    "Proporsi ikon launcher adaptive di homescreen disempurnakan agar seimbang & signing keystore CI persisten bebas konflik paket.",
)

private fun formatNowLabel(): String =
    SimpleDateFormat("dd MMM yyyy, HH.mm", Locale.getDefault()).format(Date())

object ChverseUpdateManager {

    const val CHANNEL_ID = "chverse_app_updates"
    const val EXTRA_OPEN_UPDATER = "extra_open_updater"
    private const val UPDATE_NOTIFICATION_ID = 17001

    fun ensureNotificationChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                ?: return
            val existing = manager.getNotificationChannel(CHANNEL_ID)
            if (existing == null) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    "CHVerse APK Updates",
                    NotificationManager.IMPORTANCE_HIGH,
                ).apply {
                    description = "Real-time notifications when a newer Beta, Alpha, or Release APK is available."
                }
                manager.createNotificationChannel(channel)
            }
        }
    }

    fun postSystemUpdateNotification(context: Context, info: ApkUpdateInfo) {
        if (!info.updateAvailable) return
        ensureNotificationChannel(context)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) return
        }

        val tapIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra(EXTRA_OPEN_UPDATER, true)
        }
        val pendingIntent = PendingIntent.getActivity(
            context,
            UPDATE_NOTIFICATION_ID,
            tapIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.chverse_foreground)
            .setContentTitle("Update APK Tersedia: v${info.latestVersion}")
            .setContentText("Versi ${info.channelLabel} terbaru siap diunduh & dipasang langsung.")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        runCatching {
            NotificationManagerCompat.from(context).notify(UPDATE_NOTIFICATION_ID, notification)
        }
    }

    suspend fun checkLatestRelease(): ApkUpdateInfo = withContext(Dispatchers.IO) {
        val currentVersion = BuildConfig.VERSION_NAME
        val checkedLabel = formatNowLabel()
        runCatching {
            val url = URL("${BuildConfig.GITHUB_RELEASES_API}?per_page=20")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 8_000
                readTimeout = 8_000
                setRequestProperty("Accept", "application/vnd.github+json")
                setRequestProperty("User-Agent", "CHVerseDrops/${BuildConfig.VERSION_NAME}")
            }
            val code = conn.responseCode
            if (code !in 200..299) {
                conn.disconnect()
                return@runCatching ApkUpdateInfo(
                    currentVersion = currentVersion,
                    latestVersion = currentVersion,
                    checkedAtLabel = checkedLabel,
                )
            }

            val body = conn.inputStream.bufferedReader().use { it.readText() }
            conn.disconnect()

            val releases = JSONArray(body)
            var bestTagVersion: String? = null
            var bestChannelLabel = "Beta"
            var bestHtmlUrl = "https://github.com/itsmeferry/chverse-drops/releases"
            var bestBody = ""
            var bestAssetUrl: String? = null
            var bestAssetName: String? = null
            var bestAssetSize: Long? = null

            for (i in 0 until releases.length()) {
                val rel = releases.optJSONObject(i) ?: continue
                val tag = rel.optString("tag_name", "")
                val parsed = AppVersionRule.parse(tag) ?: continue
                if (bestTagVersion == null || AppVersionRule.isNewer(parsed.normalized, bestTagVersion)) {
                    val assets = rel.optJSONArray("assets")
                    var chosenUrl: String? = null
                    var chosenName: String? = null
                    var chosenSize: Long? = null
                    if (assets != null) {
                        for (j in 0 until assets.length()) {
                            val asset = assets.optJSONObject(j) ?: continue
                            val name = asset.optString("name", "")
                            val downloadUrl = asset.optString("browser_download_url", "")
                            if (!downloadUrl.startsWith("https://")) continue
                            val isReleaseMatch = if (BuildConfig.DEBUG) {
                                name.endsWith("-debug.apk") || name.endsWith("debug.apk")
                            } else {
                                name.endsWith("-release.apk") || name.endsWith("release.apk")
                            }
                            if (isReleaseMatch || (chosenUrl == null && name.endsWith(".apk"))) {
                                chosenUrl = downloadUrl
                                chosenName = name
                                chosenSize = asset.optLong("size", 0L).takeIf { it > 0L }
                                if (isReleaseMatch) break
                            }
                        }
                    }

                    bestTagVersion = parsed.normalized
                    bestChannelLabel = parsed.channel.label
                    bestHtmlUrl = rel.optString("html_url", bestHtmlUrl)
                    bestBody = rel.optString("body", "")
                    bestAssetUrl = chosenUrl
                    bestAssetName = chosenName
                    bestAssetSize = chosenSize
                }
            }

            if (bestTagVersion == null) {
                ApkUpdateInfo(
                    currentVersion = currentVersion,
                    latestVersion = currentVersion,
                    checkedAtLabel = checkedLabel,
                )
            } else {
                ApkUpdateInfo(
                    currentVersion = currentVersion,
                    latestVersion = bestTagVersion,
                    channelLabel = bestChannelLabel,
                    updateAvailable = AppVersionRule.isNewer(bestTagVersion, currentVersion),
                    checkedAtLabel = checkedLabel,
                    releaseUrl = bestHtmlUrl,
                    apkDownloadUrl = bestAssetUrl,
                    apkFileName = bestAssetName,
                    apkSizeBytes = bestAssetSize,
                    changelog = parseBullets(bestBody),
                )
            }
        }.getOrElse {
            ApkUpdateInfo(
                currentVersion = currentVersion,
                latestVersion = currentVersion,
                checkedAtLabel = checkedLabel,
            )
        }
    }

    suspend fun downloadAndInstallApk(
        context: Context,
        downloadUrl: String,
        fileName: String,
        onProgress: (Float) -> Unit,
    ): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            if (!downloadUrl.startsWith("https://")) {
                error("Non-HTTPS APK download URL blocked by security policy.")
            }
            val updatesDir = File(context.cacheDir, "updates").apply { mkdirs() }
            val safeFileName = fileName.replace(Regex("[^a-zA-Z0-9._-]"), "_")
            val targetFile = File(updatesDir, safeFileName)
            if (targetFile.exists()) targetFile.delete()

            val conn = (URL(downloadUrl).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = true
                connectTimeout = 15_000
                readTimeout = 30_000
                setRequestProperty("User-Agent", "CHVerseDrops/${BuildConfig.VERSION_NAME}")
            }
            val status = conn.responseCode
            if (status !in 200..299) {
                conn.disconnect()
                error("Gagal mengunduh APK (HTTP $status)")
            }

            val totalBytes = conn.contentLengthLong.coerceAtLeast(1L)
            var downloaded = 0L
            conn.inputStream.use { input ->
                FileOutputStream(targetFile).use { output ->
                    val buffer = ByteArray(16 * 1024)
                    while (true) {
                        val read = input.read(buffer)
                        if (read <= 0) break
                        output.write(buffer, 0, read)
                        downloaded += read
                        onProgress((downloaded.toFloat() / totalBytes.toFloat()).coerceIn(0f, 1f))
                    }
                    output.flush()
                }
            }
            conn.disconnect()
            onProgress(1f)

            withContext(Dispatchers.Main) {
                launchApkInstaller(context, targetFile)
            }
        }
    }

    fun launchApkInstaller(context: Context, apkFile: File) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !context.packageManager.canRequestPackageInstalls()) {
            val permissionIntent = Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:${context.packageName}"),
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(permissionIntent)
            return
        }

        val apkUri = FileProvider.getUriForFile(
            context,
            "${context.packageName}.fileprovider",
            apkFile,
        )
        val installIntent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(apkUri, "application/vnd.android.package-archive")
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(installIntent)
    }

    private fun parseBullets(markdownBody: String): List<String> {
        val ignoredPrefixes = listOf(
            "signed release apk",
            "debug apk",
            "commit:",
            "changelog:",
            "sha-256",
            "package id",
            "build:",
        )
        val bullets = markdownBody.lines()
            .map { it.trim() }
            .filter { it.startsWith("- ") || it.startsWith("* ") || it.startsWith("• ") }
            .map { it.removePrefix("- ").removePrefix("* ").removePrefix("• ").replace("`", "").trim() }
            .filter { line ->
                line.isNotEmpty() && ignoredPrefixes.none { prefix ->
                    line.lowercase(Locale.ROOT).startsWith(prefix)
                }
            }
            .take(4)
        return if (bullets.isNotEmpty()) bullets else DEFAULT_CHANGELOG
    }
}
