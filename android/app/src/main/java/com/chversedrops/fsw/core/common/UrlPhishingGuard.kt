package com.chversedrops.fsw.core.common

import java.net.URI

data class UrlInspectionResult(
    val isAllowed: Boolean,
    val isHttps: Boolean,
    val host: String,
    val warningMessage: String,
)

object UrlPhishingGuard {
    fun inspect(rawUrl: String): UrlInspectionResult {
        return try {
            val uri = URI(rawUrl.trim())
            val scheme = uri.scheme?.lowercase()
            val host = uri.host ?: "unknown"
            if (scheme != "https") {
                UrlInspectionResult(
                    isAllowed = false,
                    isHttps = false,
                    host = host,
                    warningMessage = "Blocked non-HTTPS link. CHVerse enforces HTTPS-only external navigation.",
                )
            } else {
                UrlInspectionResult(
                    isAllowed = true,
                    isHttps = true,
                    host = host,
                    warningMessage = "External links are untrusted input. Verify domain ownership before signing anything externally.",
                )
            }
        } catch (_: Exception) {
            UrlInspectionResult(
                isAllowed = false,
                isHttps = false,
                host = "invalid",
                warningMessage = "Malformed URL cannot be opened.",
            )
        }
    }
}
