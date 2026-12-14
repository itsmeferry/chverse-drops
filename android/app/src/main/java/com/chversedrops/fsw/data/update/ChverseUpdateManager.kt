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
import java.io.FileInputStream
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

data class ApkUpdateInfo(
    val currentVersion: String = BuildConfig.VERSION_NAME,
    val latestVersion: String = BuildConfig.VERSION_NAME,
    val channelLabel: String = AppVersionRule.parse(BuildConfig.VERSION_NAME)?.channel?.label ?: "Beta",
    val updateAvailable: Boolean = false,
    val checkedAtLabel: String = formatNowLabel(),
    val checkedAtIso: String = formatNowIso(),
    val publishedAtIso: String? = null,
    val releaseUrl: String = "https://github.com/itsmeferry/chverse-drops/releases",
    val apkDownloadUrl: String? = null,
    val apkFileName: String? = null,
    val apkSizeBytes: Long? = null,
    val changelog: List<String> = DEFAULT_CHANGELOG,
)

private val DEFAULT_CHANGELOG = listOf(
    "Integrasi data airdrop terbaru dari airdrops.io lengkap dengan sosial media, backer/investor, total fundraising, estimasi reward, dan syarat partisipasi.",
    "Detail Lengkap Airdrop (AirdropDetailSheet) & sinkronisasi 1:1 instruksi langkah resmi ke checklist My Work.",
    "Tombol Sync Airdrops.io langsung di Home + dukungan multi-tier backend ingestion (WP-JSON/RSS & Gemini Search Grounding).",
)

private fun formatNowLabel(): String =
    SimpleDateFormat("dd MMM yyyy, HH.mm", Locale.getDefault()).format(Date())

private fun formatNowIso(): String =
    SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US).apply {
        timeZone = TimeZone.getTimeZone("UTC")
    }.format(Date())

object ChverseUpdateManager {

    const val CHANNEL_ID = "chverse_app_updates"
    const val LIVE_ALERTS_CHANNEL_ID = "chverse_live_alerts"
    const val EXTRA_OPEN_UPDATER = "extra_open_updater"
    const val EXTRA_NAV_TARGET = "extra_nav_target"
    private const val UPDATE_NOTIFICATION_ID = 17001
    private const val LIVE_ALERT_NOTIFICATION_ID = 17002
    private const val MAX_HTTPS_REDIRECTS = 6
    private const val MIN_VALID_APK_BYTES = 100_000L

    fun ensureNotificationChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                ?: return
            if (manager.getNotificationChannel(CHANNEL_ID) == null) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    "CHVerse APK Updates",
                    NotificationManager.IMPORTANCE_HIGH,
                ).apply {
                    description = "Real-time notifications when a newer signed Release APK is available."
                }
                manager.createNotificationChannel(channel)
            }
            if (manager.getNotificationChannel(LIVE_ALERTS_CHANNEL_ID) == null) {
                val liveChannel = NotificationChannel(
                    LIVE_ALERTS_CHANNEL_ID,
                    "CHV-Track & Shield Live Updates",
                    NotificationManager.IMPORTANCE_HIGH,
                ).apply {
                    description = "Live status alerts for snapshot deadlines, 8-Agent scans, and CHV-Shield risks."
                }
                manager.createNotificationChannel(liveChannel)
            }
        }
    }

    fun hasNotificationPermission(context: Context): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return true
        return ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.POST_NOTIFICATIONS,
        ) == PackageManager.PERMISSION_GRANTED
    }

    fun postSystemUpdateNotification(context: Context, info: ApkUpdateInfo) {
        if (!info.updateAvailable) return
        ensureNotificationChannel(context)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) != PackageManager.PERMISSION_GRANTED
        ) {
            return
        }

        val tapIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra(EXTRA_OPEN_UPDATER, true)
            putExtra(EXTRA_NAV_TARGET, "updates")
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
            .setContentText("Versi ${info.channelLabel} Release APK siap diunduh & dipasang langsung.")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        try {
            NotificationManagerCompat.from(context).notify(UPDATE_NOTIFICATION_ID, notification)
        } catch (_: SecurityException) {
            // Permission revoked by OS at runtime
        }
    }

    fun postLiveUpdateNotification(
        context: Context,
        title: String,
        message: String,
        statusTag: String? = null,
        severity: String = "info",
        targetDest: String? = null,
    ): Boolean {
        ensureNotificationChannel(context)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) != PackageManager.PERMISSION_GRANTED
        ) {
            return false
        }

        val uniqueKey = "${statusTag.orEmpty()}:${title.ifBlank { message }}"
        val notificationId = LIVE_ALERT_NOTIFICATION_ID + (kotlin.math.abs(uniqueKey.hashCode()) % 500)

        val tapIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            if (!targetDest.isNullOrBlank()) {
                putExtra(EXTRA_NAV_TARGET, targetDest)
            }
        }
        val pendingIntent = PendingIntent.getActivity(
            context,
            notificationId,
            tapIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val semanticColor = when (severity.lowercase(Locale.ROOT)) {
            "critical" -> 0xFFEF4444.toInt()
            "warning" -> 0xFFF59E0B.toInt()
            else -> 0xFF0284C7.toInt()
        }

        val builder = NotificationCompat.Builder(context, LIVE_ALERTS_CHANNEL_ID)
            .setSmallIcon(R.drawable.chverse_foreground)
            .setContentTitle(title.ifBlank { "CHVerse Drops Live Monitor" })
            .setContentText(message)
            .setStyle(NotificationCompat.BigTextStyle().bigText(message))
            .setColor(semanticColor)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)

        if (!statusTag.isNullOrBlank()) {
            builder.setSubText(statusTag)
        }

        return try {
            NotificationManagerCompat.from(context).notify(notificationId, builder.build())
            true
        } catch (_: SecurityException) {
            false
        }
    }

    fun extractDynamicPaletteHexMap(context: Context): Map<String, Any> {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            return mapOf("supported" to false)
        }
        return runCatching {
            val primaryColor = ContextCompat.getColor(context, android.R.color.system_accent1_600)
            val secondaryColor = ContextCompat.getColor(context, android.R.color.system_accent2_500)
            val containerLightColor = ContextCompat.getColor(context, android.R.color.system_accent1_100)
            val containerDarkColor = ContextCompat.getColor(context, android.R.color.system_accent1_800)

            fun toHex(color: Int): String = String.format(Locale.US, "#%06X", 0xFFFFFF and color)

            val primaryHex = toHex(primaryColor)
            mapOf(
                "supported" to true,
                "seedHex" to primaryHex,
                "accentPrimaryHex" to primaryHex,
                "accentSecondaryHex" to toHex(secondaryColor),
                "containerLightHex" to toHex(containerLightColor),
                "containerDarkHex" to toHex(containerDarkColor),
                "sourceLabel" to "Android ${Build.VERSION.RELEASE} Material You Wallpaper",
            )
        }.getOrElse {
            mapOf("supported" to false)
        }
    }

    fun findCachedApkFile(context: Context, fileName: String): File? {
        if (fileName.lowercase(Locale.ROOT).contains("debug")) return null
        val safeFileName = fileName.replace(Regex("[^a-zA-Z0-9._-]"), "_")
            .ifBlank { "chverse-drops-release.apk" }
        val file = File(File(context.cacheDir, "updates"), safeFileName)
        if (!file.exists() || file.length() < MIN_VALID_APK_BYTES) return null
        val header = ByteArray(2)
        val headerRead = runCatching { FileInputStream(file).use { it.read(header) } }.getOrDefault(0)
        if (headerRead < 2 || header[0] != 0x50.toByte() || header[1] != 0x4B.toByte()) {
            return null
        }
        return file
    }

    suspend fun checkLatestRelease(): ApkUpdateInfo = withContext(Dispatchers.IO) {
        val currentVersion = BuildConfig.VERSION_NAME
        val checkedLabel = formatNowLabel()
        val checkedIso = formatNowIso()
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
                    checkedAtIso = checkedIso,
                )
            }

            val body = conn.inputStream.bufferedReader().use { it.readText() }
            conn.disconnect()

            val releases = JSONArray(body)
            var bestTagVersion: String? = null
            var bestChannelLabel = "Beta"
            var bestHtmlUrl = "https://github.com/itsmeferry/chverse-drops/releases"
            var bestPublishedAt: String? = null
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

                            val lowerName = name.lowercase(Locale.ROOT)
                            val lowerUrl = downloadUrl.lowercase(Locale.ROOT)
                            // OTA Updater strictly excludes debug APKs (by name or URL) and selects signed release builds only.
                            if (!lowerName.endsWith(".apk") || lowerName.contains("debug") || lowerUrl.contains("debug")) continue

                            val isVersionedRelease = lowerName.contains(parsed.normalized.lowercase(Locale.ROOT)) &&
                                lowerName.endsWith("-release.apk")
                            val isReleaseMatch = isVersionedRelease ||
                                lowerName.endsWith("-release.apk") ||
                                lowerName.endsWith("release.apk")

                            if (isReleaseMatch || chosenUrl == null) {
                                chosenUrl = downloadUrl
                                chosenName = name
                                chosenSize = asset.optLong("size", 0L).takeIf { it > 0L }
                                if (isVersionedRelease) break
                            }
                        }
                    }

                    bestTagVersion = parsed.normalized
                    bestChannelLabel = parsed.channel.label
                    bestHtmlUrl = rel.optString("html_url", bestHtmlUrl)
                    bestPublishedAt = rel.optString("published_at", "").takeIf { it.isNotBlank() }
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
                    checkedAtIso = checkedIso,
                )
            } else {
                ApkUpdateInfo(
                    currentVersion = currentVersion,
                    latestVersion = bestTagVersion,
                    channelLabel = bestChannelLabel,
                    updateAvailable = AppVersionRule.isNewer(bestTagVersion, currentVersion),
                    checkedAtLabel = checkedLabel,
                    checkedAtIso = checkedIso,
                    publishedAtIso = bestPublishedAt,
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
                checkedAtIso = checkedIso,
            )
        }
    }

    fun canInstallPackages(context: Context): Boolean {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.O ||
            context.packageManager.canRequestPackageInstalls()
    }

    fun buildUnknownSourcesIntent(context: Context): Intent {
        return Intent(
            Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
            Uri.parse("package:${context.packageName}"),
        )
    }

    private fun openHttpsConnectionFollowingRedirects(rawUrl: String): HttpURLConnection {
        var currentUrl = rawUrl
        for (hop in 0..MAX_HTTPS_REDIRECTS) {
            if (!currentUrl.startsWith("https://")) {
                error("Non-HTTPS APK download redirect blocked by security policy.")
            }
            val conn = (URL(currentUrl).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = false
                connectTimeout = 15_000
                readTimeout = 45_000
                setRequestProperty("User-Agent", "CHVerseDrops/${BuildConfig.VERSION_NAME}")
                setRequestProperty("Accept", "application/vnd.android.package-archive, application/octet-stream, */*")
            }
            val code = conn.responseCode
            if (code in setOf(301, 302, 303, 307, 308)) {
                val location = conn.getHeaderField("Location")
                conn.disconnect()
                if (location.isNullOrBlank()) {
                    error("Redirect download tanpa header Location.")
                }
                currentUrl = URL(URL(currentUrl), location).toString()
                continue
            }
            return conn
        }
        error("Terlalu banyak redirect saat mengunduh Release APK.")
    }

    suspend fun downloadApkFile(
        context: Context,
        downloadUrl: String,
        fileName: String,
        onProgress: (progressPct: Int, downloadedBytes: Long, totalBytes: Long) -> Unit,
    ): Result<File> = withContext(Dispatchers.IO) {
        runCatching {
            if (!downloadUrl.startsWith("https://")) {
                error("URL unduhan APK non-HTTPS diblokir oleh kebijakan keamanan.")
            }
            if (fileName.lowercase(Locale.ROOT).contains("debug") ||
                downloadUrl.lowercase(Locale.ROOT).contains("debug")
            ) {
                error("Paket debug tidak diizinkan oleh sistem Pembaruan Aplikasi. Pilih Release APK resmi.")
            }

            val updatesDir = File(context.cacheDir, "updates").apply { mkdirs() }
            val safeFileName = fileName.replace(Regex("[^a-zA-Z0-9._-]"), "_")
                .ifBlank { "chverse-drops-release.apk" }
            val tempFile = File(updatesDir, "$safeFileName.part")
            val targetFile = File(updatesDir, safeFileName)
            if (tempFile.exists()) tempFile.delete()
            if (targetFile.exists()) targetFile.delete()

            val conn = openHttpsConnectionFollowingRedirects(downloadUrl)
            try {
                val status = conn.responseCode
                if (status !in 200..299) {
                    error("Gagal mengunduh Release APK (HTTP $status)")
                }

                val totalBytes = conn.contentLengthLong.coerceAtLeast(0L)
                var downloaded = 0L
                var lastEmitPct = -1
                var lastEmitAt = 0L

                conn.inputStream.use { input ->
                    FileOutputStream(tempFile).use { output ->
                        val buffer = ByteArray(32 * 1024)
                        while (true) {
                            val read = input.read(buffer)
                            if (read <= 0) break
                            output.write(buffer, 0, read)
                            downloaded += read

                            val pct = if (totalBytes > 0L) {
                                ((downloaded * 100L) / totalBytes).toInt().coerceIn(0, 100)
                            } else {
                                0
                            }
                            val now = System.currentTimeMillis()
                            if (pct != lastEmitPct && (now - lastEmitAt >= 120L || pct == 100)) {
                                lastEmitPct = pct
                                lastEmitAt = now
                                onProgress(pct, downloaded, totalBytes)
                            }
                        }
                        output.flush()
                    }
                }

                onProgress(100, downloaded, totalBytes.takeIf { it > 0L } ?: downloaded)

                if (downloaded < MIN_VALID_APK_BYTES) {
                    tempFile.delete()
                    error("File APK hasil unduhan tidak lengkap (${downloaded} byte).")
                }

                val header = ByteArray(2)
                val headerRead = FileInputStream(tempFile).use { it.read(header) }
                if (headerRead < 2 || header[0] != 0x50.toByte() || header[1] != 0x4B.toByte()) {
                    tempFile.delete()
                    error("File yang diunduh bukan paket APK Android yang valid.")
                }

                val archiveInfo = runCatching {
                    @Suppress("DEPRECATION")
                    context.packageManager.getPackageArchiveInfo(tempFile.absolutePath, 0)
                }.getOrNull()
                if (archiveInfo != null && archiveInfo.packageName.endsWith(".debug")) {
                    tempFile.delete()
                    error("APK yang diunduh adalah build debug (${archiveInfo.packageName}) dan diblokir oleh sistem Pembaruan Aplikasi.")
                }

                if (!tempFile.renameTo(targetFile)) {
                    tempFile.copyTo(targetFile, overwrite = true)
                    tempFile.delete()
                }
                targetFile
            } finally {
                conn.disconnect()
            }
        }
    }

    suspend fun downloadAndInstallApk(
        context: Context,
        downloadUrl: String,
        fileName: String,
        onProgress: (Float) -> Unit,
    ): Result<Unit> {
        val downloadResult = downloadApkFile(
            context = context,
            downloadUrl = downloadUrl,
            fileName = fileName,
            onProgress = { pct, _, _ -> onProgress((pct / 100f).coerceIn(0f, 1f)) },
        )
        return downloadResult.mapCatching { apkFile ->
            withContext(Dispatchers.Main) {
                launchApkInstaller(context, apkFile)
            }
            Unit
        }
    }

    fun launchApkInstaller(context: Context, apkFile: File): Boolean {
        if (!canInstallPackages(context)) {
            val permissionIntent = buildUnknownSourcesIntent(context).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(permissionIntent)
            return false
        }

        val apkUri = FileProvider.getUriForFile(
            context,
            "${context.packageName}.fileprovider",
            apkFile,
        )
        val viewIntent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(apkUri, "application/vnd.android.package-archive")
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        if (viewIntent.resolveActivity(context.packageManager) != null) {
            context.startActivity(viewIntent)
            return true
        }

        @Suppress("DEPRECATION")
        val installIntent = Intent(Intent.ACTION_INSTALL_PACKAGE).apply {
            data = apkUri
            putExtra(Intent.EXTRA_NOT_UNKNOWN_SOURCE, true)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(installIntent)
        return true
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
