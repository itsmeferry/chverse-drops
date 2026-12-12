package com.chversedrops.fsw

import android.app.Application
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
        UpdateCheckWorker.schedule(this)
    }
}
