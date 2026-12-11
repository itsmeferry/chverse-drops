package com.chversedrops.fsw.data.repository

import com.chversedrops.fsw.domain.model.AirdropProject
import com.chversedrops.fsw.domain.model.ConfidenceLevel
import com.chversedrops.fsw.domain.model.DataProvenance
import com.chversedrops.fsw.domain.model.DimensionScore
import com.chversedrops.fsw.domain.model.EvidenceLink
import com.chversedrops.fsw.domain.model.TaskItem
import com.chversedrops.fsw.domain.model.TrackerEntry
import com.chversedrops.fsw.domain.model.TrackerStatus
import com.chversedrops.fsw.domain.repository.AirdropRepository
import com.chversedrops.fsw.domain.repository.TaskRepository
import com.chversedrops.fsw.domain.repository.TrackerRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.update

// TODO(Phase 04): Connect HTTPS BFF indexer and Room persistence.
// All records in DemoAirdropRepository are explicitly labeled DEMO/ESTIMATED/UNVERIFIED/STALE
// and never presented as live production feeds.
class DemoAirdropRepository : AirdropRepository {

    private val demoProjects = MutableStateFlow(
        listOf(
            AirdropProject(
                id = "nova-network",
                name = "Nova Network",
                shortTagline = "Modular settlement layer (Demo sample record)",
                category = "Layer 1",
                network = "Modular L1",
                provenance = DataProvenance.DEMO,
                checkedAtUtc = "2026-12-11T05:45:00Z",
                totalRaiseDisplay = "$45M (Sample)",
                followersDisplay = "245K+",
                estimatedDeadline = "Est. Q1 2027",
                opportunityScore = DimensionScore(
                    value = 84,
                    directionNote = "0 = low observed opportunity, 100 = high",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 86,
                    confidenceLevel = ConfidenceLevel.HIGH,
                    evidenceLinks = listOf(
                        EvidenceLink(
                            label = "Sample Governance Announcement",
                            url = "https://example.org/nova-governance-demo",
                            checkedAtUtc = "2026-12-11T05:45:00Z",
                        ),
                    ),
                    lastUpdatedUtc = "2026-12-11T05:45:00Z",
                ),
                riskScore = DimensionScore(
                    value = 24,
                    directionNote = "0 = lower observed risk, 100 = higher",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 82,
                    confidenceLevel = ConfidenceLevel.MEDIUM,
                    evidenceLinks = listOf(
                        EvidenceLink(
                            label = "Sample Security Disclosure",
                            url = "https://example.org/nova-security-demo",
                            checkedAtUtc = "2026-12-11T05:45:00Z",
                        ),
                    ),
                    lastUpdatedUtc = "2026-12-11T05:45:00Z",
                ),
            ),
            AirdropProject(
                id = "orbit-layer",
                name = "Orbit Layer",
                shortTagline = "Rollup messaging protocol (Funding undisclosed sample)",
                category = "Layer 2",
                network = "Ethereum L2",
                provenance = DataProvenance.ESTIMATED,
                checkedAtUtc = "2026-12-10T18:20:00Z",
                totalRaiseDisplay = null,
                followersDisplay = "180K+",
                estimatedDeadline = null,
                opportunityScore = DimensionScore(
                    value = 72,
                    directionNote = "0 = low observed opportunity, 100 = high",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 64,
                    confidenceLevel = ConfidenceLevel.MEDIUM,
                    evidenceLinks = emptyList(),
                    lastUpdatedUtc = "2026-12-10T18:20:00Z",
                ),
                riskScore = DimensionScore(
                    value = 35,
                    directionNote = "0 = lower observed risk, 100 = higher",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 58,
                    confidenceLevel = ConfidenceLevel.MEDIUM,
                    evidenceLinks = emptyList(),
                    lastUpdatedUtc = "2026-12-10T18:20:00Z",
                ),
            ),
            AirdropProject(
                id = "mintforge-rwa",
                name = "MintForge",
                shortTagline = "Tokenized treasury settlement (Verified blueprint sample)",
                category = "RWA",
                network = "Multi-chain",
                provenance = DataProvenance.VERIFIED,
                checkedAtUtc = "2026-12-11T04:10:00Z",
                totalRaiseDisplay = "$18.5M (Sample)",
                followersDisplay = "120K+",
                estimatedDeadline = "Est. 25 days",
                opportunityScore = DimensionScore(
                    value = 71,
                    directionNote = "0 = low observed opportunity, 100 = high",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 91,
                    confidenceLevel = ConfidenceLevel.HIGH,
                    evidenceLinks = listOf(
                        EvidenceLink(
                            label = "Sample Audit Summary",
                            url = "https://example.org/mintforge-audit-demo",
                            checkedAtUtc = "2026-12-11T04:10:00Z",
                        ),
                    ),
                    lastUpdatedUtc = "2026-12-11T04:10:00Z",
                ),
                riskScore = DimensionScore(
                    value = 28,
                    directionNote = "0 = lower observed risk, 100 = higher",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 88,
                    confidenceLevel = ConfidenceLevel.HIGH,
                    evidenceLinks = emptyList(),
                    lastUpdatedUtc = "2026-12-11T04:10:00Z",
                ),
            ),
            AirdropProject(
                id = "zenith-mesh",
                name = "Zenith Protocol",
                shortTagline = "Insufficient data guard sample (no fabricated score)",
                category = "Cross-chain",
                network = "Arbitrum / Base",
                provenance = DataProvenance.UNVERIFIED,
                checkedAtUtc = "2026-12-09T11:00:00Z",
                totalRaiseDisplay = null,
                followersDisplay = null,
                estimatedDeadline = null,
                opportunityScore = DimensionScore(
                    value = null,
                    directionNote = "0 = low observed opportunity, 100 = high",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 28,
                    confidenceLevel = ConfidenceLevel.LOW,
                    evidenceLinks = emptyList(),
                    lastUpdatedUtc = "2026-12-09T11:00:00Z",
                ),
                riskScore = DimensionScore(
                    value = null,
                    directionNote = "0 = lower observed risk, 100 = higher",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 22,
                    confidenceLevel = ConfidenceLevel.LOW,
                    evidenceLinks = emptyList(),
                    lastUpdatedUtc = "2026-12-09T11:00:00Z",
                ),
            ),
        ),
    )

    override fun observeProjects(demoModeEnabled: Boolean): Flow<List<AirdropProject>> =
        demoProjects.map { list -> if (demoModeEnabled) list else emptyList() }

    override fun getProjectById(id: String, demoModeEnabled: Boolean): AirdropProject? =
        if (!demoModeEnabled) null else demoProjects.value.firstOrNull { it.id == id }
}

// TODO(Phase 03): Persist tasks in Room database.
class LocalTaskRepository : TaskRepository {
    private val tasks = MutableStateFlow(
        listOf(
            TaskItem("task-1", "nova-network", "Nova Network", "Review Nova official docs & checksums", 20, true),
            TaskItem("task-2", "mintforge-rwa", "MintForge", "Inspect published smart contract audit", 25, true),
            TaskItem("task-3", "orbit-layer", "Orbit Layer", "Verify official GitHub & snapshot URL", 20, false),
            TaskItem("task-4", "nova-network", "Nova Network", "Log testnet feedback in tracker", 30, false),
        ),
    )

    override fun observeTasks(): Flow<List<TaskItem>> = tasks.asStateFlow()

    override fun toggleTask(taskId: String) {
        tasks.update { list ->
            list.map { if (it.id == taskId) it.copy(completed = !it.completed) else it }
        }
    }

    override fun addTask(projectId: String, projectName: String, title: String, xp: Int) {
        val clean = title.trim()
        if (clean.isEmpty()) return
        tasks.update { list ->
            listOf(
                TaskItem(
                    id = "task-${System.currentTimeMillis()}",
                    projectId = projectId,
                    projectName = projectName,
                    title = clean,
                    xp = xp,
                    completed = false,
                ),
            ) + list
        }
    }

    override fun deleteTask(taskId: String) {
        tasks.update { list -> list.filterNot { it.id == taskId } }
    }
}

// TODO(Phase 03): Persist tracker entries in Room database.
class LocalTrackerRepository : TrackerRepository {
    private val entries = MutableStateFlow(
        listOf(
            TrackerEntry("trk-1", "nova-network", "Nova Network", "Modular L1", TrackerStatus.FARMING, 75, "Monitoring governance forum"),
            TrackerEntry("trk-2", "orbit-layer", "Orbit Layer", "Ethereum L2", TrackerStatus.RESEARCHING, 40, "Awaiting disclosed funding"),
            TrackerEntry("trk-3", "mintforge-rwa", "MintForge", "Multi-chain", TrackerStatus.SNAPSHOT, 90, "Audit reviewed"),
        ),
    )

    override fun observeEntries(): Flow<List<TrackerEntry>> = entries.asStateFlow()

    override fun addFromProject(project: AirdropProject) {
        entries.update { list ->
            if (list.any { it.projectId == project.id }) {
                list
            } else {
                listOf(
                    TrackerEntry(
                        id = "trk-${System.currentTimeMillis()}",
                        projectId = project.id,
                        projectName = project.name,
                        network = project.network,
                        status = TrackerStatus.RESEARCHING,
                        progressPercent = 15,
                        notes = "Added from Explore (${project.provenance.name})",
                    ),
                ) + list
            }
        }
    }

    override fun updateStatus(entryId: String, status: TrackerStatus) {
        entries.update { list ->
            list.map { if (it.id == entryId) it.copy(status = status) else it }
        }
    }

    override fun updateProgress(entryId: String, progressPercent: Int) {
        val clamped = progressPercent.coerceIn(0, 100)
        entries.update { list ->
            list.map { if (it.id == entryId) it.copy(progressPercent = clamped) else it }
        }
    }

    override fun deleteEntry(entryId: String) {
        entries.update { list -> list.filterNot { it.id == entryId } }
    }
}
