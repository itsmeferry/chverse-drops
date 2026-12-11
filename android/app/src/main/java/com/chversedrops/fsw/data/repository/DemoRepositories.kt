package com.chversedrops.fsw.data.repository

import com.chversedrops.fsw.domain.model.AirdropProject
import com.chversedrops.fsw.domain.model.ConfidenceLevel
import com.chversedrops.fsw.domain.model.DataProvenance
import com.chversedrops.fsw.domain.model.DimensionScore
import com.chversedrops.fsw.domain.model.EvidenceLink
import com.chversedrops.fsw.domain.model.SuggestedProjectTask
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
                shortTagline = "Modular settlement and cross-rollup execution layer (Sample Record)",
                category = "Layer 1",
                network = "Modular L1",
                provenance = DataProvenance.DEMO,
                checkedAtUtc = "2026-12-11T05:45:00Z",
                totalRaiseDisplay = "$45M (Sample)",
                followersDisplay = "245K+",
                estimatedDeadline = "Est. Q1 2027",
                overview = "Illustrative modular blockchain entry showing how CHVerse Drops presents separated Opportunity and Risk scores, evidence coverage, and non-financial onboarding tasks without requiring wallet keys.",
                keyFeatures = listOf(
                    "Modular settlement architecture with public testnet explorer",
                    "Open-source SDK and validator documentation",
                    "Zero private-key or seed phrase requirement for testnet tracking",
                ),
                officialUrl = "https://example.org/nova-network-demo",
                docsUrl = "https://example.org/nova-docs-demo",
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
                        EvidenceLink(
                            label = "Sample Public Testnet Explorer",
                            url = "https://example.org/nova-explorer-demo",
                            checkedAtUtc = "2026-12-11T05:40:00Z",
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
                suggestedTasks = listOf(
                    SuggestedProjectTask("t-nova-1", "Review official Nova testnet documentation", 20, false),
                    SuggestedProjectTask("t-nova-2", "Verify domain URL before visiting testnet portal", 15, false),
                    SuggestedProjectTask("t-nova-3", "Complete weekly testnet feedback form", 30, false),
                ),
            ),
            AirdropProject(
                id = "orbit-layer",
                name = "Orbit Layer",
                shortTagline = "Rollup messaging bridge & state verification protocol (Sample Record)",
                category = "Layer 2",
                network = "Ethereum L2",
                provenance = DataProvenance.ESTIMATED,
                checkedAtUtc = "2026-12-10T18:20:00Z",
                totalRaiseDisplay = null,
                followersDisplay = "180K+",
                estimatedDeadline = null,
                overview = "Demonstrates how missing fields such as undisclosed funding or deadline remain explicitly shown as \"Unknown / Not disclosed\" instead of being converted into zero.",
                keyFeatures = listOf(
                    "Cross-L2 state proofs under active benchmark testing",
                    "Public GitHub repository with transparent commit history",
                    "Funding amount not publicly disclosed by maintainers",
                ),
                officialUrl = "https://example.org/orbit-layer-demo",
                docsUrl = "https://example.org/orbit-docs-demo",
                opportunityScore = DimensionScore(
                    value = 72,
                    directionNote = "0 = low observed opportunity, 100 = high",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 64,
                    confidenceLevel = ConfidenceLevel.MEDIUM,
                    evidenceLinks = listOf(
                        EvidenceLink(
                            label = "Sample Technical Whitepaper",
                            url = "https://example.org/orbit-paper-demo",
                            checkedAtUtc = "2026-12-10T18:20:00Z",
                        ),
                    ),
                    lastUpdatedUtc = "2026-12-10T18:20:00Z",
                ),
                riskScore = DimensionScore(
                    value = 35,
                    directionNote = "0 = lower observed risk, 100 = higher",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 58,
                    confidenceLevel = ConfidenceLevel.MEDIUM,
                    evidenceLinks = listOf(
                        EvidenceLink(
                            label = "Sample Audit Scope Summary",
                            url = "https://example.org/orbit-audit-demo",
                            checkedAtUtc = "2026-12-10T18:20:00Z",
                        ),
                    ),
                    lastUpdatedUtc = "2026-12-10T18:20:00Z",
                ),
                suggestedTasks = listOf(
                    SuggestedProjectTask("t-orb-1", "Read Orbit Layer bridge security checklist", 20, false),
                    SuggestedProjectTask("t-orb-2", "Bookmark official governance snapshot space", 10, false),
                ),
            ),
            AirdropProject(
                id = "mintforge-rwa",
                name = "MintForge",
                shortTagline = "Tokenized treasury settlement & RWA yield indexing (Sample Record)",
                category = "RWA",
                network = "Multi-chain",
                provenance = DataProvenance.VERIFIED,
                checkedAtUtc = "2026-12-11T04:10:00Z",
                totalRaiseDisplay = "$18.5M (Sample)",
                followersDisplay = "120K+",
                estimatedDeadline = "Est. 25 days",
                overview = "Example of a verified-provenance blueprint record with explicit audit trail links, methodology disclosure, and conservative risk warnings.",
                keyFeatures = listOf(
                    "Published smart contract audit summaries with commit hashes",
                    "Clear participant documentation without mandatory token approvals",
                    "Transparent points formula published by maintainers",
                ),
                officialUrl = "https://example.org/mintforge-demo",
                docsUrl = "https://example.org/mintforge-docs-demo",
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
                suggestedTasks = listOf(
                    SuggestedProjectTask("t-mf-1", "Inspect MintForge published audit report", 25, false),
                    SuggestedProjectTask("t-mf-2", "Track weekly governance participation dates", 15, false),
                ),
            ),
            AirdropProject(
                id = "zenith-mesh",
                name = "Zenith Protocol",
                shortTagline = "Cross-chain liquidity router pending independent review (Sample)",
                category = "Cross-chain",
                network = "Arbitrum / Base",
                provenance = DataProvenance.UNVERIFIED,
                checkedAtUtc = "2026-12-09T11:00:00Z",
                totalRaiseDisplay = null,
                followersDisplay = null,
                estimatedDeadline = null,
                overview = "Demonstrates the strict \"Insufficient data\" guard: because primary evidence coverage is below threshold (28%), CHVerse refuses to invent a numeric Opportunity or Risk score.",
                keyFeatures = listOf(
                    "Early community rumor without verified primary repository",
                    "Missing funding, team, and smart-contract verification data",
                    "Blocked from numeric scoring until verifiable sources exist",
                ),
                officialUrl = "https://example.org/zenith-unverified-demo",
                docsUrl = "https://example.org/zenith-docs-demo",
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
                suggestedTasks = listOf(
                    SuggestedProjectTask("t-zen-1", "Wait for primary domain & audit verification before engaging", 10, false),
                ),
            ),
            AirdropProject(
                id = "aether-depin",
                name = "Aether Compute",
                shortTagline = "Distributed inference node telemetry network (Stale Sample)",
                category = "AI / DePIN",
                network = "Solana / DePIN",
                provenance = DataProvenance.STALE,
                checkedAtUtc = "2026-10-15T08:30:00Z",
                totalRaiseDisplay = "$12M (Old Round)",
                followersDisplay = "98K+",
                estimatedDeadline = "Freshness window expired",
                overview = "Illustrates the STALE provenance state: sources were checked over 45 days ago and have not been re-confirmed within the freshness window.",
                keyFeatures = listOf(
                    "Previously documented testnet campaign from October 2026",
                    "Requires manual re-verification before active farming",
                    "Clearly flagged as STALE across cards and reports",
                ),
                officialUrl = "https://example.org/aether-stale-demo",
                docsUrl = "https://example.org/aether-docs-demo",
                opportunityScore = DimensionScore(
                    value = 54,
                    directionNote = "0 = low observed opportunity, 100 = high",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 52,
                    confidenceLevel = ConfidenceLevel.LOW,
                    evidenceLinks = listOf(
                        EvidenceLink(
                            label = "Archived October Campaign Post",
                            url = "https://example.org/aether-archive-demo",
                            checkedAtUtc = "2026-10-15T08:30:00Z",
                        ),
                    ),
                    lastUpdatedUtc = "2026-10-15T08:30:00Z",
                ),
                riskScore = DimensionScore(
                    value = 61,
                    directionNote = "0 = lower observed risk, 100 = higher",
                    methodologyVersion = "v1.1-transparent",
                    dataCoveragePercent = 48,
                    confidenceLevel = ConfidenceLevel.LOW,
                    evidenceLinks = emptyList(),
                    lastUpdatedUtc = "2026-10-15T08:30:00Z",
                ),
                suggestedTasks = listOf(
                    SuggestedProjectTask("t-aet-1", "Verify whether Season 2 endpoints are still active", 15, false),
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
            TaskItem("task-1", "nova-network", "Nova Network", "Review Nova official docs & verify contract checksums", 20, true, "Today"),
            TaskItem("task-2", "mintforge-rwa", "MintForge", "Inspect MintForge published smart contract audit summary", 25, true, "Today"),
            TaskItem("task-3", "orbit-layer", "Orbit Layer", "Verify Orbit Layer official GitHub & governance snapshot URL", 20, false, "This week"),
            TaskItem("task-4", "nova-network", "Nova Network", "Log testnet feedback submission in personal tracker", 30, false, "Tomorrow"),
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
                    dueLabel = "Custom",
                ),
            ) + list
        }
    }

    override fun editTask(taskId: String, newTitle: String) {
        val clean = newTitle.trim()
        if (clean.isEmpty()) return
        tasks.update { list ->
            list.map { if (it.id == taskId) it.copy(title = clean) else it }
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
            TrackerEntry("trk-1", "nova-network", "Nova Network", "Modular L1", TrackerStatus.FARMING, 75, "Completed initial docs review; monitoring governance forum.", "Est. Q1 2027"),
            TrackerEntry("trk-2", "orbit-layer", "Orbit Layer", "Ethereum L2", TrackerStatus.RESEARCHING, 45, "Awaiting disclosed funding details before deeper participation.", null),
            TrackerEntry("trk-3", "mintforge-rwa", "MintForge", "Multi-chain", TrackerStatus.SNAPSHOT, 90, "Audit reviewed. Waiting for official claim portal announcement.", "Est. 25 days"),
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
                        endsInLabel = project.estimatedDeadline,
                    ),
                ) + list
            }
        }
    }

    override fun addCustomEntry(projectName: String, network: String, notes: String) {
        val cleanName = projectName.trim()
        if (cleanName.isEmpty()) return
        val slug = cleanName.lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-')
        entries.update { list ->
            listOf(
                TrackerEntry(
                    id = "trk-${System.currentTimeMillis()}",
                    projectId = slug.ifEmpty { "custom" },
                    projectName = cleanName,
                    network = network.trim().ifEmpty { "Unknown" },
                    status = TrackerStatus.RESEARCHING,
                    progressPercent = 10,
                    notes = notes.trim(),
                    endsInLabel = null,
                ),
            ) + list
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

    override fun updateNotes(entryId: String, notes: String) {
        entries.update { list ->
            list.map { if (it.id == entryId) it.copy(notes = notes) else it }
        }
    }

    override fun deleteEntry(entryId: String) {
        entries.update { list -> list.filterNot { it.id == entryId } }
    }
}
