package com.chversedrops.fsw.data.local

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.emptyPreferences
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.chversedrops.fsw.core.designsystem.theme.ChverseSeedPalette
import com.chversedrops.fsw.core.designsystem.theme.ThemeMode
import com.chversedrops.fsw.domain.model.DEFAULT_NOTIFICATIONS
import com.chversedrops.fsw.domain.model.NotificationCategory
import com.chversedrops.fsw.domain.model.NotificationItem
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.map
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException

private val Context.chverseDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "chverse_user_prefs",
)

data class UserPreferencesState(
    val onboardingCompleted: Boolean = false,
    val themeMode: ThemeMode = ThemeMode.SYSTEM,
    val useDynamicMaterialYou: Boolean = false,
    val seedPalette: ChverseSeedPalette = ChverseSeedPalette.AQUA_MINT,
    val demoModeEnabled: Boolean = true,
    val biometricLockEnabled: Boolean = true,
    val phishingGuardEnabled: Boolean = true,
    val autoCheckUpdatesEnabled: Boolean = true,
    val notificationsConsent: Boolean = true,
    val notifications: List<NotificationItem> = DEFAULT_NOTIFICATIONS,
    val connectedSocials: Map<String, String> = emptyMap(),
)

class PreferencesStorage(private val context: Context) {

    private object Keys {
        val ONBOARDING_COMPLETED = booleanPreferencesKey("onboarding_completed")
        val THEME_MODE = stringPreferencesKey("theme_mode")
        val USE_DYNAMIC_COLOR = booleanPreferencesKey("use_dynamic_color")
        val SEED_PALETTE = stringPreferencesKey("seed_palette")
        val DEMO_MODE = booleanPreferencesKey("demo_mode")
        val BIOMETRIC_LOCK = booleanPreferencesKey("biometric_lock")
        val PHISHING_GUARD = booleanPreferencesKey("phishing_guard")
        val AUTO_CHECK_UPDATES = booleanPreferencesKey("auto_check_updates")
        val NOTIFICATIONS_CONSENT = booleanPreferencesKey("notifications_consent")
        val NOTIFICATIONS_JSON = stringPreferencesKey("notifications_json")
        val CONNECTED_SOCIALS_JSON = stringPreferencesKey("connected_socials_json")
    }

    val preferencesFlow: Flow<UserPreferencesState> = context.chverseDataStore.data
        .catch { exception ->
            if (exception is IOException) emit(emptyPreferences()) else throw exception
        }
        .map { prefs ->
            val theme = prefs[Keys.THEME_MODE]?.let { name ->
                ThemeMode.entries.firstOrNull { it.name == name }
            } ?: ThemeMode.SYSTEM

            val seed = prefs[Keys.SEED_PALETTE]?.let { name ->
                ChverseSeedPalette.entries.firstOrNull { it.name == name }
            } ?: ChverseSeedPalette.AQUA_MINT

            val savedNotifications = prefs[Keys.NOTIFICATIONS_JSON]?.let(::decodeNotifications)
                ?: DEFAULT_NOTIFICATIONS
            val savedSocials = prefs[Keys.CONNECTED_SOCIALS_JSON]?.let(::decodeSocials)
                ?: emptyMap()

            UserPreferencesState(
                onboardingCompleted = prefs[Keys.ONBOARDING_COMPLETED] ?: false,
                themeMode = theme,
                useDynamicMaterialYou = prefs[Keys.USE_DYNAMIC_COLOR] ?: false,
                seedPalette = seed,
                demoModeEnabled = prefs[Keys.DEMO_MODE] ?: true,
                biometricLockEnabled = prefs[Keys.BIOMETRIC_LOCK] ?: true,
                phishingGuardEnabled = prefs[Keys.PHISHING_GUARD] ?: true,
                autoCheckUpdatesEnabled = prefs[Keys.AUTO_CHECK_UPDATES] ?: true,
                notificationsConsent = prefs[Keys.NOTIFICATIONS_CONSENT] ?: true,
                notifications = savedNotifications,
                connectedSocials = savedSocials,
            )
        }

    suspend fun setOnboardingCompleted(completed: Boolean) {
        context.chverseDataStore.edit { it[Keys.ONBOARDING_COMPLETED] = completed }
    }

    suspend fun setThemeMode(mode: ThemeMode) {
        context.chverseDataStore.edit { it[Keys.THEME_MODE] = mode.name }
    }

    suspend fun setUseDynamicMaterialYou(enabled: Boolean) {
        context.chverseDataStore.edit { it[Keys.USE_DYNAMIC_COLOR] = enabled }
    }

    suspend fun setSeedPalette(palette: ChverseSeedPalette) {
        context.chverseDataStore.edit { it[Keys.SEED_PALETTE] = palette.name }
    }

    suspend fun setDemoMode(enabled: Boolean) {
        context.chverseDataStore.edit { it[Keys.DEMO_MODE] = enabled }
    }

    suspend fun setBiometricLock(enabled: Boolean) {
        context.chverseDataStore.edit { it[Keys.BIOMETRIC_LOCK] = enabled }
    }

    suspend fun setPhishingGuard(enabled: Boolean) {
        context.chverseDataStore.edit { it[Keys.PHISHING_GUARD] = enabled }
    }

    suspend fun setAutoCheckUpdates(enabled: Boolean) {
        context.chverseDataStore.edit { it[Keys.AUTO_CHECK_UPDATES] = enabled }
    }

    suspend fun setNotificationsConsent(consented: Boolean) {
        context.chverseDataStore.edit { it[Keys.NOTIFICATIONS_CONSENT] = consented }
    }

    suspend fun saveNotifications(list: List<NotificationItem>) {
        context.chverseDataStore.edit { it[Keys.NOTIFICATIONS_JSON] = encodeNotifications(list) }
    }

    suspend fun saveSocialHandle(platformId: String, handle: String) {
        context.chverseDataStore.edit { prefs ->
            val current = prefs[Keys.CONNECTED_SOCIALS_JSON]?.let(::decodeSocials)?.toMutableMap()
                ?: mutableMapOf()
            val cleaned = handle.trim()
            if (cleaned.isEmpty()) {
                current.remove(platformId)
            } else {
                current[platformId] = cleaned
            }
            prefs[Keys.CONNECTED_SOCIALS_JSON] = JSONObject(current as Map<*, *>).toString()
        }
    }

    suspend fun clearSocialsAndResetPrefs() {
        context.chverseDataStore.edit { prefs ->
            prefs.remove(Keys.CONNECTED_SOCIALS_JSON)
            prefs[Keys.NOTIFICATIONS_JSON] = encodeNotifications(DEFAULT_NOTIFICATIONS)
        }
    }

    private fun encodeNotifications(list: List<NotificationItem>): String {
        val arr = JSONArray()
        list.forEach { n ->
            arr.put(
                JSONObject().apply {
                    put("id", n.id)
                    put("category", n.category.name)
                    put("title", n.title)
                    put("message", n.message)
                    put("timestampLabel", n.timestampLabel)
                    put("read", n.read)
                    put("archived", n.archived)
                    put("openUpdater", n.openUpdater)
                },
            )
        }
        return arr.toString()
    }

    private fun decodeNotifications(raw: String): List<NotificationItem> = runCatching {
        val arr = JSONArray(raw)
        buildList {
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                val catName = obj.optString("category", NotificationCategory.SYSTEM.name)
                val cat = NotificationCategory.entries.firstOrNull { it.name == catName }
                    ?: NotificationCategory.SYSTEM
                add(
                    NotificationItem(
                        id = obj.optString("id", "notif-$i"),
                        category = cat,
                        title = obj.optString("title", ""),
                        message = obj.optString("message", ""),
                        timestampLabel = obj.optString("timestampLabel", "Just now"),
                        read = obj.optBoolean("read", false),
                        archived = obj.optBoolean("archived", false),
                        openUpdater = obj.optBoolean("openUpdater", false),
                    ),
                )
            }
        }
    }.getOrElse { DEFAULT_NOTIFICATIONS }

    private fun decodeSocials(raw: String): Map<String, String> = runCatching {
        val obj = JSONObject(raw)
        buildMap {
            val keys = obj.keys()
            while (keys.hasNext()) {
                val k = keys.next()
                val v = obj.optString(k, "").trim()
                if (v.isNotEmpty()) put(k, v)
            }
        }
    }.getOrElse { emptyMap() }
}
