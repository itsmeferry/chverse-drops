package com.chverse.drops.di

import android.content.Context
import com.chverse.drops.data.local.PreferencesStorage
import com.chverse.drops.data.repository.DemoAirdropRepository
import com.chverse.drops.data.repository.LocalTaskRepository
import com.chverse.drops.data.repository.LocalTrackerRepository
import com.chverse.drops.domain.repository.AirdropRepository
import com.chverse.drops.domain.repository.TaskRepository
import com.chverse.drops.domain.repository.TrackerRepository

class AppContainer(context: Context) {
    val preferencesStorage: PreferencesStorage = PreferencesStorage(context.applicationContext)
    val airdropRepository: AirdropRepository = DemoAirdropRepository()
    val taskRepository: TaskRepository = LocalTaskRepository()
    val trackerRepository: TrackerRepository = LocalTrackerRepository()
}
