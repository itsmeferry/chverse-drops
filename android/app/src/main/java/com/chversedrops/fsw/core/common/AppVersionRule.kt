package com.chversedrops.fsw.core.common

enum class AppReleaseChannel(val stageRank: Int, val label: String) {
    ALPHA(stageRank = 0, label = "Alpha"),
    BETA(stageRank = 1, label = "Beta"),
    RC(stageRank = 2, label = "RC"),
    RELEASE(stageRank = 3, label = "Stable"),
}

data class ParsedAppVersion(
    val normalized: String,
    val major: Int,
    val minor: Int,
    val patch: Int,
    val channel: AppReleaseChannel,
) : Comparable<ParsedAppVersion> {
    override fun compareTo(other: ParsedAppVersion): Int {
        if (major != other.major) return major.compareTo(other.major)
        if (minor != other.minor) return minor.compareTo(other.minor)
        if (patch != other.patch) return patch.compareTo(other.patch)
        return channel.stageRank.compareTo(other.channel.stageRank)
    }
}

object AppVersionRule {
    private val VERSION_REGEX = Regex("""^[vV]?(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc))?$""", RegexOption.IGNORE_CASE)

    fun parse(raw: String): ParsedAppVersion? {
        val trimmed = raw.trim()
        val match = VERSION_REGEX.matchEntire(trimmed) ?: return null
        val major = match.groupValues[1].toIntOrNull() ?: return null
        val minor = match.groupValues[2].toIntOrNull() ?: return null
        val patch = match.groupValues[3].toIntOrNull() ?: return null
        val channel = when (match.groupValues[4].lowercase()) {
            "alpha" -> AppReleaseChannel.ALPHA
            "beta" -> AppReleaseChannel.BETA
            "rc" -> AppReleaseChannel.RC
            else -> AppReleaseChannel.RELEASE
        }
        val suffix = when (channel) {
            AppReleaseChannel.ALPHA -> "-alpha"
            AppReleaseChannel.BETA -> "-beta"
            AppReleaseChannel.RC -> "-rc"
            AppReleaseChannel.RELEASE -> ""
        }
        return ParsedAppVersion(
            normalized = "$major.$minor.$patch$suffix",
            major = major,
            minor = minor,
            patch = patch,
            channel = channel,
        )
    }

    fun isNewer(candidateRaw: String, currentRaw: String): Boolean {
        val candidate = parse(candidateRaw) ?: return false
        val current = parse(currentRaw) ?: return false
        return candidate > current
    }
}
