package com.chversedrops.fsw

import android.app.Application
import com.chversedrops.fsw.data.update.ChverseBackgroundWorker
import com.chversedrops.fsw.data.update.ChverseUpdateManager

class ChverseApp : Application() {
    override fun onCreate() {
        super.onCreate()
        ChverseUpdateManager.ensureNotificationChannel(this)
        // Guard against test runners (Robolectric) that do not initialize WorkManager automatically
        runCatching {
            ChverseBackgroundWorker.schedule(this)
        }
    }
}
