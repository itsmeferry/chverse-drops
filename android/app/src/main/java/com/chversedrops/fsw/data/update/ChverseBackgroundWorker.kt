package com.chversedrops.fsw.data.update

import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import java.util.concurrent.TimeUnit

class ChverseBackgroundWorker(
    appContext: Context,
    params: WorkerParameters,
) : CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result {
        return runCatching {
            val info = ChverseUpdateManager.checkLatestRelease()
            val candidateUrl = info.apkDownloadUrl
            val fileName = info.apkFileName ?: "chverse-drops-v${info.latestVersion}-release.apk"
            if (info.updateAvailable &&
                !candidateUrl.isNullOrBlank() &&
                !candidateUrl.lowercase().contains("debug") &&
                !fileName.lowercase().contains("debug")
            ) {
                val cached = ChverseUpdateManager.findCachedApkFile(applicationContext, fileName)
                if (cached == null) {
                    ChverseUpdateManager.downloadApkFile(
                        context = applicationContext,
                        downloadUrl = candidateUrl,
                        fileName = fileName,
                        onProgress = { _, _, _ -> },
                    )
                }
                ChverseUpdateManager.postSystemUpdateNotification(applicationContext, info)
            }
            Result.success()
        }.getOrElse {
            Result.retry()
        }
    }

    companion object {
        private const val UNIQUE_WORK_NAME = "chverse_background_ota_radar"

        fun schedule(context: Context) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .setRequiresBatteryNotLow(true)
                .build()

            val request = PeriodicWorkRequestBuilder<ChverseBackgroundWorker>(6, TimeUnit.HOURS)
                .setConstraints(constraints)
                .build()

            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                UNIQUE_WORK_NAME,
                ExistingPeriodicWorkPolicy.KEEP,
                request,
            )
        }
    }
}
