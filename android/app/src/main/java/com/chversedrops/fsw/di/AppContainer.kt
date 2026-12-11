package com.chversedrops.fsw.di

import android.content.Context
import com.chversedrops.fsw.data.local.PreferencesStorage
import com.chversedrops.fsw.data.repository.DemoAirdropRepository
import com.chversedrops.fsw.data.repository.LocalTaskRepository
import com.chversedrops.fsw.data.repository.LocalTrackerRepository
import com.chversedrops.fsw.domain.repository.AirdropRepository
import com.chversedrops.fsw.domain.repository.TaskRepository
import com.chversedrops.fsw.domain.repository.TrackerRepository

class AppContainer(context: Context) {
    val preferencesStorage: PreferencesStorage = PreferencesStorage(context.applicationContext)
    val airdropRepository: AirdropRepository = DemoAirdropRepository()
    val taskRepository: TaskRepository = LocalTaskRepository()
    val trackerRepository: TrackerRepository = LocalTrackerRepository()
}
