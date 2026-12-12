package com.chversedrops.fsw.data.update

import android.content.Context
import androidx.work.Configuration
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.chversedrops.fsw.data.local.PreferencesStorage
import kotlinx.coroutines.flow.first
import java.util.concurrent.TimeUnit

class UpdateCheckWorker(
    appContext: Context,
    workerParams: WorkerParameters,
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        val prefs = PreferencesStorage(applicationContext).preferencesFlow.first()
        val info = ChverseUpdateManager.checkLatestRelease()
        if (info.updateAvailable && prefs.notificationsConsent) {
            ChverseUpdateManager.postSystemUpdateNotification(applicationContext, info)
        }
        return Result.success()
    }

    companion object {
        private const val UNIQUE_WORK_NAME = "chverse_apk_realtime_update_check"

        fun schedule(context: Context) {
            runCatching {
                val appContext = context.applicationContext ?: context
                if (!WorkManager.isInitialized()) {
                    WorkManager.initialize(appContext, Configuration.Builder().build())
                }
                val request = PeriodicWorkRequestBuilder<UpdateCheckWorker>(15, TimeUnit.MINUTES)
                    .build()
                WorkManager.getInstance(appContext).enqueueUniquePeriodicWork(
                    UNIQUE_WORK_NAME,
                    ExistingPeriodicWorkPolicy.KEEP,
                    request,
                )
            }
        }
    }
}
