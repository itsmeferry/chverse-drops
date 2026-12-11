package com.chverse.drops

import android.app.Application
import com.chverse.drops.di.AppContainer

class ChverseApp : Application() {
    lateinit var container: AppContainer
        private set

    override fun onCreate() {
        super.onCreate()
        container = AppContainer(this)
    }
}
