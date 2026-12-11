package com.chversedrops.fsw.domain.repository

import com.chversedrops.fsw.domain.model.AirdropProject
import com.chversedrops.fsw.domain.model.TaskItem
import com.chversedrops.fsw.domain.model.TrackerEntry
import com.chversedrops.fsw.domain.model.TrackerStatus
import kotlinx.coroutines.flow.Flow

interface AirdropRepository {
    fun observeProjects(demoModeEnabled: Boolean): Flow<List<AirdropProject>>
    fun getProjectById(id: String, demoModeEnabled: Boolean): AirdropProject?
}

interface TaskRepository {
    fun observeTasks(): Flow<List<TaskItem>>
    fun toggleTask(taskId: String)
    fun addTask(projectId: String, projectName: String, title: String, xp: Int)
    fun editTask(taskId: String, newTitle: String)
    fun deleteTask(taskId: String)
}

interface TrackerRepository {
    fun observeEntries(): Flow<List<TrackerEntry>>
    fun addFromProject(project: AirdropProject)
    fun addCustomEntry(projectName: String, network: String, notes: String)
    fun updateStatus(entryId: String, status: TrackerStatus)
    fun updateProgress(entryId: String, progressPercent: Int)
    fun updateNotes(entryId: String, notes: String)
    fun deleteEntry(entryId: String)
}
