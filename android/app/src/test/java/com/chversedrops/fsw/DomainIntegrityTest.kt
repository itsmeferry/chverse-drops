package com.chversedrops.fsw

import com.chversedrops.fsw.core.common.UrlPhishingGuard
import com.chversedrops.fsw.domain.model.AgentTraceStatus
import com.chversedrops.fsw.domain.model.CHV_AGENTS_REGISTRY
import com.chversedrops.fsw.domain.model.ChvAiOrchestratorPreview
import com.chversedrops.fsw.domain.model.ChvAgentId
import com.chversedrops.fsw.domain.model.ConfidenceLevel
import com.chversedrops.fsw.domain.model.DataProvenance
import com.chversedrops.fsw.domain.model.DimensionScore
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class DomainIntegrityTest {

    @Test
    fun `null score renders Insufficient data instead of zero`() {
        val score = DimensionScore(
            value = null,
            directionNote = "0 = low, 100 = high",
            methodologyVersion = "v1.1",
            dataCoveragePercent = 20,
            confidenceLevel = ConfidenceLevel.LOW,
            evidenceLinks = emptyList(),
            lastUpdatedUtc = null,
        )
        assertEquals("Insufficient data", score.displayValue())
    }

    @Test
    fun `phishing guard blocks non-https links and allows https links`() {
        val blocked = UrlPhishingGuard.inspect("http://untrusted-airdrop.example")
        assertFalse(blocked.isAllowed)
        assertFalse(blocked.isHttps)

        val allowed = UrlPhishingGuard.inspect("https://t.me/CHVerse")
        assertTrue(allowed.isAllowed)
        assertTrue(allowed.isHttps)
        assertEquals("t.me", allowed.host)
    }

    @Test
    fun `all five provenance labels exist`() {
        val names = DataProvenance.entries.map { it.name }.toSet()
        assertEquals(setOf("VERIFIED", "ESTIMATED", "DEMO", "UNVERIFIED", "STALE"), names)
    }

    @Test
    fun `all eight CHV agents exist and orchestrator keeps guard active`() {
        assertEquals(8, CHV_AGENTS_REGISTRY.size)
        assertEquals(ChvAgentId.entries.size, CHV_AGENTS_REGISTRY.map { it.id }.toSet().size)
        val expectedNames = setOf(
            "CHV-Scout",
            "CHV-Verify",
            "CHV-Pulse",
            "CHV-Shield",
            "CHV-Flow",
            "CHV-Track",
            "CHV-Guard",
            "CHV-Core",
        )
        assertEquals(expectedNames, CHV_AGENTS_REGISTRY.map { it.name }.toSet())

        val brief = ChvAiOrchestratorPreview.synthesize(
            query = "Audit Nova Network",
            project = null,
            isFullAudit = true,
        )
        assertEquals(8, brief.agentTraces.size)
        val guardTrace = brief.agentTraces.first { it.agentId == ChvAgentId.CHV_GUARD }
        assertEquals(AgentTraceStatus.GUARDED, guardTrace.status)
        assertTrue(brief.suggestedTasks.isNotEmpty())
    }

    @Test
    fun `version comparator enforces beta to alpha to release stage order`() {
        assertTrue(
            com.chversedrops.fsw.core.common.AppVersionRule.isNewer("0.0.2-beta", "0.0.1-beta"),
        )
        assertTrue(
            com.chversedrops.fsw.core.common.AppVersionRule.isNewer("0.1.0-alpha", "0.1.0-beta"),
        )
        assertTrue(
            com.chversedrops.fsw.core.common.AppVersionRule.isNewer("1.0.0", "1.0.0-alpha"),
        )
        assertFalse(
            com.chversedrops.fsw.core.common.AppVersionRule.isNewer("0.0.9-beta", "0.1.0-alpha"),
        )
    }
}
