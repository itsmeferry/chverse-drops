package com.chversedrops.fsw.data.remote

import com.chversedrops.fsw.BuildConfig
import com.chversedrops.fsw.domain.model.AgentTraceItem
import com.chversedrops.fsw.domain.model.AgentTraceStatus
import com.chversedrops.fsw.domain.model.AirdropProject
import com.chversedrops.fsw.domain.model.ChvAgentId
import com.chversedrops.fsw.domain.model.ChvAiBrief
import com.chversedrops.fsw.domain.model.ChvAiOrchestratorPreview
import com.chversedrops.fsw.domain.model.DraftTaskSuggestion
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

data class ChvAiFetchResult(
    val brief: ChvAiBrief,
    val isLiveGemini: Boolean,
)

object ChvAiRemoteClient {

    suspend fun analyze(
        query: String,
        project: AirdropProject?,
        isFullAudit: Boolean,
    ): ChvAiFetchResult = withContext(Dispatchers.IO) {
        val fallback = ChvAiOrchestratorPreview.synthesize(
            query = query,
            project = project,
            isFullAudit = isFullAudit,
        )

        runCatching {
            val endpoint = BuildConfig.CHVAI_API_URL
            if (!endpoint.startsWith("https://")) {
                return@runCatching ChvAiFetchResult(brief = fallback, isLiveGemini = false)
            }

            val payload = JSONObject().apply {
                put("query", query)
                put("auditMode", if (isFullAudit) "full-audit" else "quick")
                if (project != null) {
                    put(
                        "project",
                        JSONObject().apply {
                            put("id", project.id)
                            put("name", project.name)
                            put("provenance", project.provenance.name)
                            put("category", project.category)
                            put("network", project.network)
                            put("opportunityScore", project.opportunityScore.value ?: JSONObject.NULL)
                            put("riskScore", project.riskScore.value ?: JSONObject.NULL)
                            put("totalRaiseDisplay", project.totalRaiseDisplay ?: "Not disclosed")
                            put("estimatedDeadline", project.estimatedDeadline ?: "Unknown")
                            put("overview", project.overview)
                        },
                    )
                }
            }

            val conn = (URL(endpoint).openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                connectTimeout = 6_000
                readTimeout = 15_000
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("Accept", "application/json")
                setRequestProperty("User-Agent", "CHVerseDrops-Android/${BuildConfig.VERSION_NAME}")
            }
            conn.outputStream.use { it.write(payload.toString().toByteArray(Charsets.UTF_8)) }

            val code = conn.responseCode
            if (code !in 200..299) {
                conn.disconnect()
                return@runCatching ChvAiFetchResult(brief = fallback, isLiveGemini = false)
            }

            val raw = conn.inputStream.bufferedReader().use { it.readText() }
            conn.disconnect()

            val json = JSONObject(raw)
            val mode = json.optString("mode", "demo-preview")
            val isLive = mode == "live-gemini"

            val tracesJson = json.optJSONArray("agentTraces")
            val parsedTraces = mutableListOf<AgentTraceItem>()
            if (tracesJson != null) {
                for (i in 0 until tracesJson.length()) {
                    val obj = tracesJson.optJSONObject(i) ?: continue
                    val name = obj.optString("agentName", "CHV-Core")
                    val agentId = mapAgentId(name)
                    val statusStr = obj.optString("status", "COMPLETED").uppercase()
                    val status = when {
                        statusStr.contains("GUARD") -> AgentTraceStatus.GUARDED
                        statusStr.contains("STANDBY") -> AgentTraceStatus.STANDBY
                        else -> AgentTraceStatus.COMPLETED
                    }
                    parsedTraces.add(
                        AgentTraceItem(
                            agentId = agentId,
                            agentName = name,
                            role = obj.optString("role", "Specialist"),
                            status = status,
                            finding = obj.optString("finding", ""),
                        ),
                    )
                }
            }

            val tasksJson = json.optJSONArray("suggestedTasks")
            val parsedTasks = mutableListOf<DraftTaskSuggestion>()
            if (tasksJson != null) {
                for (i in 0 until tasksJson.length()) {
                    val obj = tasksJson.optJSONObject(i) ?: continue
                    parsedTasks.add(
                        DraftTaskSuggestion(
                            title = obj.optString("title", "Verify official docs"),
                            projectId = obj.optString("projectId", project?.id ?: "nova-network"),
                            projectName = obj.optString("projectName", project?.name ?: "Nova Network"),
                            xp = obj.optInt("xp", 20),
                            rationale = obj.optString("rationale", ""),
                        ),
                    )
                }
            }

            val factsList = buildList {
                val arr = json.optJSONArray("facts")
                if (arr != null) {
                    for (i in 0 until arr.length()) {
                        val o = arr.optJSONObject(i) ?: continue
                        add("• ${o.optString("statement")} (${o.optString("source")})")
                    }
                }
            }.joinToString("\n").ifBlank { fallback.facts }

            val estList = buildList {
                val arr = json.optJSONArray("estimates")
                if (arr != null) {
                    for (i in 0 until arr.length()) {
                        val o = arr.optJSONObject(i) ?: continue
                        add("• ${o.optString("statement")} (Uncertainty: ${o.optString("uncertainty")})")
                    }
                }
            }.joinToString("\n").ifBlank { fallback.estimates }

            val sugList = buildList {
                val arr = json.optJSONArray("suggestions")
                if (arr != null) {
                    for (i in 0 until arr.length()) {
                        val o = arr.optJSONObject(i) ?: continue
                        add("• ${o.optString("action")} — ${o.optString("rationale")}")
                    }
                }
            }.joinToString("\n").ifBlank { fallback.suggestions }

            val missList = buildList {
                val arr = json.optJSONArray("missingData")
                if (arr != null) {
                    for (i in 0 until arr.length()) {
                        val o = arr.optJSONObject(i) ?: continue
                        add("• ${o.optString("field")}: ${o.optString("whyItMatters")}")
                    }
                }
            }.joinToString("\n").ifBlank { fallback.missingData }

            ChvAiFetchResult(
                brief = ChvAiBrief(
                    summary = json.optString("summary", fallback.summary),
                    isFullAudit = isFullAudit,
                    agentTraces = if (parsedTraces.isNotEmpty()) parsedTraces else fallback.agentTraces,
                    suggestedTasks = if (parsedTasks.isNotEmpty()) parsedTasks else fallback.suggestedTasks,
                    facts = factsList,
                    estimates = estList,
                    suggestions = sugList,
                    missingData = missList,
                ),
                isLiveGemini = isLive,
            )
        }.getOrElse {
            ChvAiFetchResult(brief = fallback, isLiveGemini = false)
        }
    }

    private fun mapAgentId(agentName: String): ChvAgentId = when (agentName.trim().lowercase()) {
        "chv-scout" -> ChvAgentId.CHV_SCOUT
        "chv-verify" -> ChvAgentId.CHV_VERIFY
        "chv-pulse" -> ChvAgentId.CHV_PULSE
        "chv-shield" -> ChvAgentId.CHV_SHIELD
        "chv-flow" -> ChvAgentId.CHV_FLOW
        "chv-track" -> ChvAgentId.CHV_TRACK
        "chv-guard" -> ChvAgentId.CHV_GUARD
        else -> ChvAgentId.CHV_CORE
    }
}
