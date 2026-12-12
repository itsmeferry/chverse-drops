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
            missingData = "• Total Raise ($projName): $raiseLabel.\n• Sinkronisasi indeks jaringan langsung bersifat opsional; analisis Gemini AI berjalan aman lewat proxy CHVerse.",
        )
    }
}

data class OfficialSocialChannel(
    val id: String,
    val platform: String,
    val name: String,
    val handle: String,
    val description: String,
    val url: String,
)

data class OfficialExchangePartner(
    val id: String,
    val name: String,
    val region: String,
    val tier: String,
    val role: String,
    val url: String,
)

data class Web3EcosystemPartner(
    val id: String,
    val name: String,
    val ticker: String,
    val category: String,
    val description: String,
    val url: String,
)

data class SocialConnectSpec(
    val id: String,
    val name: String,
    val placeholder: String,
    val helper: String,
    val requiredForDrops: Boolean,
)

val SOCIAL_CONNECT_SPECS: List<SocialConnectSpec> = listOf(
    SocialConnectSpec("telegram", "Telegram", "@username", "Wajib untuk AMA CHVerse, bot verifikasi & grup airdrop", true),
    SocialConnectSpec("x", "X (Twitter)", "@handle", "Dibutuhkan untuk verifikasi tugas sosial & kampanye ekosistem", true),
    SocialConnectSpec("discord", "Discord", "username", "Verifikasi role komunitas testnet, NFT & validator", true),
    SocialConnectSpec("github", "GitHub", "username", "Aktivitas open-source & klaim developer/testnet", false),
    SocialConnectSpec("tiktok", "TikTok / YouTube", "@handle", "Opsional untuk kampanye kreator & edukasi Web3", false),
)

val CHVERSE_OFFICIAL_SOCIALS: List<OfficialSocialChannel> = listOf(
    OfficialSocialChannel("chv-channel", "Telegram", "CHVerse Official Channel", "@CHVerse", "Pengumuman resmi, riset proyek & jadwal kampanye airdrop.", "https://t.me/CHVerse"),
    OfficialSocialChannel("chv-chat", "Telegram", "CHVerse Community Chat", "@CHVerse_Chat", "Diskusi komunitas terbuka, tanya-jawab riset & info testnet.", "https://t.me/CHVerse_Chat"),
    OfficialSocialChannel("chv-trading", "Telegram", "CHVerse Trading", "@CHVerse_Trading", "Analisa teknikal market, TRABAR live & manajemen risiko.", "https://t.me/CHVerse_Trading"),
    OfficialSocialChannel("chv-ama", "Telegram", "CHVerse AMA Archive", "@CHVerse_AM", "Arsip AMA proyek, kolaborasi developer & highlight partner.", "https://t.me/CHVerse_AM"),
    OfficialSocialChannel("chv-x", "X (Twitter)", "CHVerse Official X", "@CHVerse_ID", "Update resmi agensi digital CHVerse, thread riset & event.", "https://x.com/CHVerse_ID"),
    OfficialSocialChannel("chv-link3", "Link3", "CHVerse Link3 Hub", "link3.to/chverse", "Direktori lengkap mitra exchange, proyek & kanal resmi.", "https://link3.to/chverse"),
    OfficialSocialChannel("creator-youtube", "YouTube", "YouTube @itsmefsw", "@itsmefsw", "Tutorial Web3, edukasi blockchain & analisa market.", "https://youtube.com/@itsmefsw"),
    OfficialSocialChannel("creator-tiktok", "TikTok", "TikTok @itsmefsw", "@itsmefsw", "Video singkat edukasi trading & insight peluang crypto.", "https://tiktok.com/@itsmefsw"),
    OfficialSocialChannel("creator-instagram", "Instagram", "Instagram @itsmefsw", "@itsmefsw", "Highlight event komunitas & profil founder CHVerse.", "https://instagram.com/@itsmefsw"),
    OfficialSocialChannel("creator-github", "GitHub", "GitHub @itsmeferry", "github.com/itsmeferry", "Repositori sumber terbuka aplikasi Android & Web3 CHVerse.", "https://github.com/itsmeferry"),
)

val OFFICIAL_EXCHANGE_PARTNERS: List<OfficialExchangePartner> = listOf(
    OfficialExchangePartner("lbank", "LBank Exchange", "Global", "Global Listing Exchange", "Business Development & 35+ Event Kolaborasi", "https://www.lbank.com"),
    OfficialExchangePartner("binance", "Binance", "Global", "Tier-1 Global Exchange", "Binance Live (CHVerse_Official), Feed & AMA Host", "https://www.binance.com"),
    OfficialExchangePartner("bybit", "Bybit", "Global", "Derivatives & Spot Exchange", "Brand Ambassador (2021–2022) & Partner", "https://www.bybit.com"),
    OfficialExchangePartner("bitget", "Bitget", "Global", "Tier-1 Copy & Derivatives", "BD Associate (2019–2020) & CHVerse Partner", "https://www.bitget.com"),
    OfficialExchangePartner("okx", "OKX (ex-OKEx)", "Global", "Tier-1 Global Exchange", "Trading Coach & CHVerse Exchange Partner", "https://www.okx.com"),
    OfficialExchangePartner("tokocrypto", "Tokocrypto", "Indonesia", "Licensed Indonesian Exchange", "Community & Ecosystem Partner (TKO / SAND)", "https://www.tokocrypto.com"),
    OfficialExchangePartner("pintu", "PINTU", "Indonesia", "OJK / CFX Regulated Exchange", "Local Market Partner & Content Creator", "https://pintu.co.id"),
    OfficialExchangePartner("reku", "Reku", "Indonesia", "Licensed Crypto & US Stocks", "Media & Community Roadshow Partner", "https://reku.id"),
    OfficialExchangePartner("bittime", "Bittime", "Indonesia", "Licensed Indonesian Exchange", "Exchange Partner & Content Creator", "https://www.bittime.com"),
    OfficialExchangePartner("tokenomy", "Tokenomy", "SEA", "Token Launchpad & Exchange", "Featured Speaker & Launchpad Partner", "https://www.tokenomy.com"),
    OfficialExchangePartner("bingx", "BingX", "Global", "Social Copy & Derivatives", "Community Builder & Project Partner", "https://bingx.com"),
    OfficialExchangePartner("mexc", "MEXC (ex-MXC)", "Global", "Global Altcoin Exchange", "Project Partner & AMA Market Expansion", "https://www.mexc.com"),
    OfficialExchangePartner("bydfi", "BYDFi (ex-Bityard)", "Global", "Derivatives & Social Trading", "Affiliate Partner & Live Educator", "https://www.bydfi.com"),
    OfficialExchangePartner("zipmex", "Zipmex", "SEA", "Regional Exchange Partner", "Community Builder & Project Partner", "https://zipmex.com"),
    OfficialExchangePartner("bitrue", "Bitrue", "Global", "Global Altcoin & Staking", "Exchange Ecosystem & AMA Partner", "https://www.bitrue.com"),
    OfficialExchangePartner("bkex", "BKEX", "Global", "Global Spot & Altcoin", "CHVerse Exchange AMA Partner", "https://t.me/CHVerse/1778"),
    OfficialExchangePartner("moonxbt", "MoonXBT", "Global", "Social Derivatives Exchange", "Derivatives Community & AMA Partner", "https://t.me/CHVerse/992"),
    OfficialExchangePartner("boboo", "Boboo", "Global", "Global Digital Asset Exchange", "Project Partner & Community Promoter", "https://t.me/CHVerse"),
    OfficialExchangePartner("crex24", "Crex24", "Global", "Altcoin Market Exchange", "Altcoin Trader & Liquidity Partner", "https://t.me/CHVerse"),
    OfficialExchangePartner("aevo", "Aevo", "Global", "Decentralized Options & Perps", "Derivatives DEX Ecosystem Partner", "https://app.aevo.xyz"),
    OfficialExchangePartner("nobi", "NOBI (Honest Mining)", "Indonesia", "Crypto Yield & Portfolio App", "Indonesian Ecosystem & AMA Partner", "https://t.me/CHVerse/1573"),
    OfficialExchangePartner("brcdex", "BRCDEX (BRC-20 DEX)", "Global", "Bitcoin BRC-20 & Ordinals DEX", "Web3 Ecosystem & Launchpad Partner", "https://t.me/CHVerse/2394"),
)

val WEB3_ECOSYSTEM_PARTNERS: List<Web3EcosystemPartner> = listOf(
    Web3EcosystemPartner("chverse-hub", "CHVerse Official Agency", "CHV · ECOSYSTEM", "Web3 Community & Agency", "Mengelola kemitraan resmi dengan 16+ exchange dan 40+ proyek blockchain.", "https://link3.to/chverse"),
    Web3EcosystemPartner("sandbox", "The Sandbox", "SAND · METAVERSE", "Metaverse & Gaming Partner", "Kampanye aktivasi \$SAND bersama Tokocrypto Indonesia & ekosistem Metaverse Web3.", "https://t.me/CHVerse/1302"),
    Web3EcosystemPartner("vcgamers", "VCGamers × Plena Wallet", "VCG · GAMEFI", "Web3 Gaming & Smart Wallet", "AMA Developer membahas adopsi smart wallet & infrastruktur GameFi Indonesia.", "https://t.me/CHVerse/2850"),
    Web3EcosystemPartner("cardano", "Cardano Spot Ecosystem", "ADA · L1 RESEARCH", "Layer-1 Research & Community", "Kolaborasi konten & hub riset ekosistem Cardano untuk komunitas pembangun.", "https://link3.to/chverse"),
    Web3EcosystemPartner("bullets", "Bulletswap Finance", "BLT · DEFI BOUNTY", "DeFi & Liquidity Protocol", "AMA resmi Bulletswap Finance disertai program bounty komunitas senilai \$5,000.", "https://t.me/CHVerse/2248"),
    Web3EcosystemPartner("cfund", "PT. CFUND Asia", "CFUND · ADVISORY", "Digital Asset Research", "AMA resmi membahas prospek pasar aset kripto & strategi manajemen risiko.", "https://t.me/CHVerse"),
    Web3EcosystemPartner("mediakrypto", "Media Kripto Official", "MK · MEDIA", "Crypto Media Partner", "Publikasi independen berita blockchain, edukasi pasar, serta liputan AMA resmi.", "https://link3.to/chverse"),
    Web3EcosystemPartner("web3-foundation", "Solana · Avalanche · Aave · SeaPAD", "L1 · DEFI · LAUNCHPAD", "Global Web3 Partner Network", "Solana, Avalanche, Aave, IoTeX, Archerswap, SeaPAD, NUSA, Laika AI, Taroverse, IDRT & Kommunitas.", "https://link3.to/chverse"),
)

