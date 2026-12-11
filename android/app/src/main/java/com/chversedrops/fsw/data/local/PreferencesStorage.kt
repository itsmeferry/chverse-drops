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
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.map
import java.io.IOException

private val Context.chverseDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "chverse_user_prefs",
)

data class UserPreferencesState(
    val onboardingCompleted: Boolean = false,
    val themeMode: ThemeMode = ThemeMode.SYSTEM,
    val useDynamicMaterialYou: Boolean = true,
    val seedPalette: ChverseSeedPalette = ChverseSeedPalette.AQUA_MINT,
    val demoModeEnabled: Boolean = true,
    val biometricLockEnabled: Boolean = true,
    val notificationsConsent: Boolean = false,
)

class PreferencesStorage(private val context: Context) {

    private object Keys {
        val ONBOARDING_COMPLETED = booleanPreferencesKey("onboarding_completed")
        val THEME_MODE = stringPreferencesKey("theme_mode")
        val USE_DYNAMIC_COLOR = booleanPreferencesKey("use_dynamic_color")
        val SEED_PALETTE = stringPreferencesKey("seed_palette")
        val DEMO_MODE = booleanPreferencesKey("demo_mode")
        val BIOMETRIC_LOCK = booleanPreferencesKey("biometric_lock")
        val NOTIFICATIONS_CONSENT = booleanPreferencesKey("notifications_consent")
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

        UserPreferencesState(
            onboardingCompleted = prefs[Keys.ONBOARDING_COMPLETED] ?: false,
            themeMode = theme,
            useDynamicMaterialYou = prefs[Keys.USE_DYNAMIC_COLOR] ?: true,
            seedPalette = seed,
            demoModeEnabled = prefs[Keys.DEMO_MODE] ?: true,
            biometricLockEnabled = prefs[Keys.BIOMETRIC_LOCK] ?: true,
            notificationsConsent = prefs[Keys.NOTIFICATIONS_CONSENT] ?: false,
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

    suspend fun setNotificationsConsent(consented: Boolean) {
        context.chverseDataStore.edit { it[Keys.NOTIFICATIONS_CONSENT] = consented }
    }
}
