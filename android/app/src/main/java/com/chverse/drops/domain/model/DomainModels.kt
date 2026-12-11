package com.chverse.drops.domain.model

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
)

data class TaskItem(
    val id: String,
    val projectId: String,
    val projectName: String,
    val title: String,
    val xp: Int,
    val completed: Boolean,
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
)
