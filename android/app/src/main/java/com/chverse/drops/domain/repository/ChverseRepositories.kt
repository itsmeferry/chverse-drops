package com.chverse.drops.domain.repository

import com.chverse.drops.domain.model.AirdropProject
import com.chverse.drops.domain.model.TaskItem
import com.chverse.drops.domain.model.TrackerEntry
import com.chverse.drops.domain.model.TrackerStatus
import kotlinx.coroutines.flow.Flow

interface AirdropRepository {
    fun observeProjects(demoModeEnabled: Boolean): Flow<List<AirdropProject>>
    fun getProjectById(id: String, demoModeEnabled: Boolean): AirdropProject?
}

interface TaskRepository {
    fun observeTasks(): Flow<List<TaskItem>>
    fun toggleTask(taskId: String)
    fun addTask(projectId: String, projectName: String, title: String, xp: Int)
    fun deleteTask(taskId: String)
}

interface TrackerRepository {
    fun observeEntries(): Flow<List<TrackerEntry>>
    fun addFromProject(project: AirdropProject)
    fun updateStatus(entryId: String, status: TrackerStatus)
    fun updateProgress(entryId: String, progressPercent: Int)
    fun deleteEntry(entryId: String)
}
