package com.chversedrops.fsw.core.common

enum class AppReleaseChannel(val stageRank: Int, val label: String) {
    BETA(stageRank = 0, label = "Beta"),
    ALPHA(stageRank = 1, label = "Alpha"),
    RELEASE(stageRank = 2, label = "Release"),
}

data class ParsedAppVersion(
    val normalized: String,
    val major: Int,
    val minor: Int,
    val patch: Int,
    val channel: AppReleaseChannel,
) : Comparable<ParsedAppVersion> {
    override fun compareTo(other: ParsedAppVersion): Int {
        if (channel.stageRank != other.channel.stageRank) {
            return channel.stageRank.compareTo(other.channel.stageRank)
        }
        if (major != other.major) return major.compareTo(other.major)
        if (minor != other.minor) return minor.compareTo(other.minor)
        return patch.compareTo(other.patch)
    }
}

object AppVersionRule {
    private val VERSION_REGEX = Regex("""^[vV]?(\d+)\.(\d+)\.(\d+)(?:-(beta|alpha))?$""")

    fun parse(raw: String): ParsedAppVersion? {
        val trimmed = raw.trim()
        val match = VERSION_REGEX.matchEntire(trimmed) ?: return null
        val major = match.groupValues[1].toIntOrNull() ?: return null
        val minor = match.groupValues[2].toIntOrNull() ?: return null
        val patch = match.groupValues[3].toIntOrNull() ?: return null
        val channel = when (match.groupValues[4].lowercase()) {
            "beta" -> AppReleaseChannel.BETA
            "alpha" -> AppReleaseChannel.ALPHA
            else -> AppReleaseChannel.RELEASE
        }
        val suffix = when (channel) {
            AppReleaseChannel.BETA -> "-beta"
            AppReleaseChannel.ALPHA -> "-alpha"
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
