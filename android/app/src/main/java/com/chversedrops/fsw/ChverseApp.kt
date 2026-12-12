package com.chversedrops.fsw

import android.app.Application
import androidx.work.Configuration
import androidx.work.WorkManager
import com.chversedrops.fsw.data.update.ChverseUpdateManager
import com.chversedrops.fsw.data.update.UpdateCheckWorker
import com.chversedrops.fsw.di.AppContainer

class ChverseApp : Application() {
    lateinit var container: AppContainer
        private set

    override fun onCreate() {
        super.onCreate()
        container = AppContainer(this)
        ChverseUpdateManager.ensureNotificationChannel(this)
        runCatching {
            if (!WorkManager.isInitialized()) {
                WorkManager.initialize(this, Configuration.Builder().build())
            }
            UpdateCheckWorker.schedule(this)
        }
    }
}
