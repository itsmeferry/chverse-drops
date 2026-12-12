package com.chversedrops.fsw.domain.model

enum class DataProvenance {
    VERIFIED,
    ESTIMATED,
    DEMO,
    UNVERIFIED,
    STALE,
}

enum class ConfidenceLevel {
    LOW,
    MEDIUM,
    HIGH,
}

data class EvidenceLink(
    val label: String,
    val url: String,
    val checkedAtUtc: String,
)

data class DimensionScore(
    val value: Int?,
    val directionNote: String,
    val methodologyVersion: String,
    val dataCoveragePercent: Int,
    val confidenceLevel: ConfidenceLevel,
    val evidenceLinks: List<EvidenceLink>,
    val lastUpdatedUtc: String?,
) {
    fun displayValue(): String = value?.let { "$it/100" } ?: "Insufficient data"
}

data class SuggestedProjectTask(
    val id: String,
    val title: String,
    val xp: Int,
    val requiresOnChainTx: Boolean = false,
)

data class AirdropProject(
    val id: String,
    val name: String,
    val shortTagline: String,
    val category: String,
    val network: String,
    val provenance: DataProvenance,
    val checkedAtUtc: String?,
    val totalRaiseDisplay: String?,
    val followersDisplay: String?,
    val estimatedDeadline: String?,
    val opportunityScore: DimensionScore,
    val riskScore: DimensionScore,
    val overview: String = shortTagline,
    val keyFeatures: List<String> = emptyList(),
    val officialUrl: String = "https://example.org/$id-demo",
    val docsUrl: String = "https://example.org/$id-docs-demo",
    val suggestedTasks: List<SuggestedProjectTask> = emptyList(),
)

data class TaskItem(
    val id: String,
    val projectId: String,
    val projectName: String,
    val title: String,
    val xp: Int,
    val completed: Boolean,
    val dueLabel: String = "Today",
)

enum class TrackerStatus {
    RESEARCHING,
    FARMING,
    SNAPSHOT,
    CLAIMABLE,
    CLOSED,
}

data class TrackerEntry(
    val id: String,
    val projectId: String,
    val projectName: String,
    val network: String,
    val status: TrackerStatus,
    val progressPercent: Int,
    val notes: String,
    val endsInLabel: String? = null,
)

enum class NotificationCategory(val label: String) {
    SYSTEM("System"),
    AIRDROP("Airdrop"),
    UPDATES("Updates"),
}

data class NotificationItem(
    val id: String,
    val category: NotificationCategory,
    val title: String,
    val message: String,
    val timestampLabel: String,
    val read: Boolean,
    val archived: Boolean = false,
    val openUpdater: Boolean = false,
)

data class RewardEvent(
    val id: String,
    val title: String,
    val timestampLabel: String,
    val xpDelta: Int,
    val source: String,
)

val DEFAULT_NOTIFICATIONS: List<NotificationItem> = listOf(
    NotificationItem(
        id = "notif-1",
        category = NotificationCategory.SYSTEM,
        title = "Android 17 Material You Engine Active",
        message = "Dynamic tonal palette generation and adaptive layout sizing are enabled.",
        timestampLabel = "Just now",
        read = false,
    ),
    NotificationItem(
        id = "notif-2",
        category = NotificationCategory.AIRDROP,
        title = "Demo Mode Dataset Active",
        message = "Sample records (Nova Network, Orbit Layer, MintForge) are isolated under Demo Mode.",
        timestampLabel = "2h ago",
        read = false,
    ),
    NotificationItem(
        id = "notif-3",
        category = NotificationCategory.UPDATES,
        title = "Freshness Alert: Aether Compute Marked STALE",
        message = "Source check exceeded the 30-day freshness window; manual review recommended.",
        timestampLabel = "1d ago",
        read = true,
    ),
)

val DEFAULT_REWARDS: List<RewardEvent> = listOf(
    RewardEvent(
        id = "rw-1",
        title = "Docs Verification Bonus (Nova Network)",
        timestampLabel = "Today · 09:12",
        xpDelta = 20,
        source = "Task",
    ),
    RewardEvent(
        id = "rw-2",
        title = "Audit Read Milestone (MintForge)",
        timestampLabel = "Today · 08:30",
        xpDelta = 25,
        source = "Research",
    ),
    RewardEvent(
        id = "rw-3",
        title = "Daily Researcher Check-in",
        timestampLabel = "Yesterday",
        xpDelta = 15,
        source = "Check-in",
    ),
)

enum class ChvAgentId {
    CHV_SCOUT,
    CHV_VERIFY,
    CHV_PULSE,
    CHV_SHIELD,
    CHV_FLOW,
    CHV_TRACK,
    CHV_GUARD,
    CHV_CORE,
}

enum class AgentTraceStatus {
    COMPLETED,
    GUARDED,
    STANDBY,
}

data class ChvAgentSpec(
    val id: ChvAgentId,
    val name: String,
    val role: String,
    val summary: String,
    val surface: String,
)

data class AgentTraceItem(
    val agentId: ChvAgentId,
    val agentName: String,
    val role: String,
    val status: AgentTraceStatus,
    val finding: String,
)

data class DraftTaskSuggestion(
    val title: String,
    val projectId: String,
    val projectName: String,
    val xp: Int,
    val rationale: String,
)

data class ChvAiBrief(
    val summary: String,
    val isFullAudit: Boolean,
    val agentTraces: List<AgentTraceItem>,
    val suggestedTasks: List<DraftTaskSuggestion>,
    val facts: String,
    val estimates: String,
    val suggestions: String,
    val missingData: String,
)

val CHV_AGENTS_REGISTRY: List<ChvAgentSpec> = listOf(
    ChvAgentSpec(
        id = ChvAgentId.CHV_SCOUT,
        name = "CHV-Scout",
        role = "Discovery Scout",
        summary = "Memindai kampanye & testnet Web3 terbaru across L1, L2, DeFi, RWA, dan DePIN.",
        surface = "Home Radar & Explore",
    ),
    ChvAgentSpec(
        id = ChvAgentId.CHV_VERIFY,
        name = "CHV-Verify",
        role = "Provenance Verifier",
        summary = "Memverifikasi domain HTTPS resmi, dokumentasi primer, dan stempel waktu pemeriksaan.",
        surface = "Provenance Badges",
    ),
    ChvAgentSpec(
        id = ChvAgentId.CHV_PULSE,
        name = "CHV-Pulse",
        role = "Opportunity Scorer",
        summary = "Mengukur kekuatan sinyal peluang & cakupan bukti (0–100 atau 'Insufficient data').",
        surface = "Explore & Detail",
    ),
    ChvAgentSpec(
        id = ChvAgentId.CHV_SHIELD,
        name = "CHV-Shield",
        role = "Risk & Anomaly Auditor",
        summary = "Mendeteksi domain tiruan, jebakan sybil, tim anonim, dan risiko izin kontrak.",
        surface = "Risk Score 0–100",
    ),
    ChvAgentSpec(
        id = ChvAgentId.CHV_FLOW,
        name = "CHV-Flow",
        role = "Task & Strategy Planner",
        summary = "Menyusun draf langkah riset manual yang wajib disetujui user (nol auto-farming).",
        surface = "Tasks & CHVAi Briefs",
    ),
    ChvAgentSpec(
        id = ChvAgentId.CHV_TRACK,
        name = "CHV-Track",
        role = "Deadline & Tracker Monitor",
        summary = "Memantau progres kampanye aktif, estimasi snapshot, dan peringatan data STALE.",
        surface = "Tracker & Alerts",
    ),
    ChvAgentSpec(
        id = ChvAgentId.CHV_GUARD,
        name = "CHV-Guard",
        role = "Phishing & Payload Guard",
        summary = "Menegakkan proteksi tautan HTTPS-only serta mode walletless-first.",
        surface = "Phishing Guard",
    ),
    ChvAgentSpec(
        id = ChvAgentId.CHV_CORE,
        name = "CHV-Core",
        role = "Lead Orchestrator",
        summary = "Mengorkestrasi 7 agen spesialis dan menjaga pagar anti-halusinasi 4-bagian.",
        surface = "CHVAi Workspace",
    ),
)

object ChvAiOrchestratorPreview {
    fun synthesize(
        query: String,
        project: AirdropProject?,
        isFullAudit: Boolean,
    ): ChvAiBrief {
        val projName = project?.name ?: "CHVerse Ecosystem"
        val projId = project?.id ?: "nova-network"
        val provLabel = project?.provenance?.name ?: "DEMO"
        val oppDisplay = project?.opportunityScore?.displayValue() ?: "Insufficient data"
        val riskDisplay = project?.riskScore?.displayValue() ?: "Insufficient data"
        val deadlineLabel = project?.estimatedDeadline ?: "Unknown / Not disclosed"
        val raiseLabel = project?.totalRaiseDisplay ?: "Not disclosed"

        val traces = listOf(
            AgentTraceItem(
                agentId = ChvAgentId.CHV_SCOUT,
                agentName = "CHV-Scout",
                role = "Discovery Scout",
                status = AgentTraceStatus.COMPLETED,
                finding = "Indexed $projName (${project?.category ?: "Web3"} · ${project?.network ?: "Multi-chain"}).",
            ),
            AgentTraceItem(
                agentId = ChvAgentId.CHV_VERIFY,
                agentName = "CHV-Verify",
                role = "Provenance Verifier",
                status = AgentTraceStatus.COMPLETED,
                finding = "Verified provenance badge is $provLabel (checked ${project?.checkedAtUtc ?: "local demo snapshot"}).",
            ),
            AgentTraceItem(
                agentId = ChvAgentId.CHV_PULSE,
                agentName = "CHV-Pulse",
                role = "Opportunity Scorer",
                status = if (isFullAudit) AgentTraceStatus.COMPLETED else AgentTraceStatus.STANDBY,
                finding = "Opportunity score: $oppDisplay (analytical indicator only).",
            ),
            AgentTraceItem(
                agentId = ChvAgentId.CHV_SHIELD,
                agentName = "CHV-Shield",
                role = "Risk & Anomaly Auditor",
                status = AgentTraceStatus.COMPLETED,
                finding = "Risk score: $riskDisplay (0 = lower observed risk, 100 = higher).",
            ),
            AgentTraceItem(
                agentId = ChvAgentId.CHV_FLOW,
                agentName = "CHV-Flow",
                role = "Task & Strategy Planner",
                status = if (isFullAudit) AgentTraceStatus.COMPLETED else AgentTraceStatus.STANDBY,
                finding = "Prepared editable manual research checklist drafts pending your confirmation.",
            ),
            AgentTraceItem(
                agentId = ChvAgentId.CHV_TRACK,
                agentName = "CHV-Track",
                role = "Deadline & Tracker Monitor",
                status = if (isFullAudit) AgentTraceStatus.COMPLETED else AgentTraceStatus.STANDBY,
                finding = "Estimated timeline: $deadlineLabel.",
            ),
            AgentTraceItem(
                agentId = ChvAgentId.CHV_GUARD,
                agentName = "CHV-Guard",
                role = "Phishing & Payload Guard",
                status = AgentTraceStatus.GUARDED,
                finding = "Walletless safety enforced: HTTPS-only checks & zero seed-phrase requests.",
            ),
            AgentTraceItem(
                agentId = ChvAgentId.CHV_CORE,
                agentName = "CHV-Core",
                role = "Lead Orchestrator",
                status = AgentTraceStatus.COMPLETED,
                finding = "Coordinated ${if (isFullAudit) "Full 8-Agent Audit" else "Quick Ask"} for prompt: \"$query\".",
            ),
        )

        val drafts = listOf(
            DraftTaskSuggestion(
                title = "Verify official HTTPS domain & docs for $projName",
                projectId = projId,
                projectName = projName,
                xp = 20,
                rationale = "CHV-Guard & CHV-Verify domain safety hygiene check.",
            ),
            DraftTaskSuggestion(
                title = "Inspect audit disclosures & governance updates for $projName",
                projectId = projId,
                projectName = projName,
                xp = 25,
                rationale = "CHV-Shield check before committing manual research time.",
            ),
        )

        return ChvAiBrief(
            summary = "CHV-Core mengorkestrasi ${traces.count { it.status != AgentTraceStatus.STANDBY }} agen aktif untuk \"$projName\" ($provLabel). Hasil di bawah memisahkan fakta terobservasi, estimasi model, draf tugas manual, dan data yang belum tersedia.",
            isFullAudit = isFullAudit,
            agentTraces = traces,
            suggestedTasks = drafts,
            facts = "• $projName berstatus $provLabel (${project?.category ?: "Web3"} · ${project?.network ?: "Multi-chain"}).\n• Opportunity: $oppDisplay | Risk: $riskDisplay.",
            estimates = "• Estimasi tenggat: $deadlineLabel (Uncertainty: High — jadwal resmi dapat berubah kapan saja tanpa pemberitahuan).",
            suggestions = "• Pertahankan riset mode walletless-first dan verifikasi link resmi lewat CHV-Guard sebelum berinteraksi di luar aplikasi.",
            missingData = "• Total Raise ($projName): $raiseLabel.\n• Live HTTPS BFF AI proxy terjadwal terhubung penuh pada Phase 05.",
        )
    }
}
