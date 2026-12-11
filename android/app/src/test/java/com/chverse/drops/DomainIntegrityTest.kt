package com.chverse.drops

import com.chverse.drops.core.common.UrlPhishingGuard
import com.chverse.drops.domain.model.ConfidenceLevel
import com.chverse.drops.domain.model.DataProvenance
import com.chverse.drops.domain.model.DimensionScore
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
}
