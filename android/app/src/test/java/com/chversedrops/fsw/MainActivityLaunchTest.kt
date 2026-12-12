package com.chversedrops.fsw

import android.app.Application
import android.content.Intent
import android.content.pm.ActivityInfo
import android.content.pm.PackageManager
import androidx.test.core.app.ApplicationProvider
import com.getcapacitor.BridgeActivity
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class MainActivityLaunchTest {

    @Test
    fun `application class is ChverseApp and MainActivity manifest and Capacitor assets are valid`() {
        val app = ApplicationProvider.getApplicationContext<Application>()
        assertTrue(
            "Manifest android:name must instantiate ChverseApp",
            app is ChverseApp,
        )
        assertTrue(
            "MainActivity must extend Capacitor BridgeActivity",
            BridgeActivity::class.java.isAssignableFrom(MainActivity::class.java),
        )

        val pm = app.packageManager
        val launchIntent = Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
            setPackage(app.packageName)
        }
        val resolved = pm.queryIntentActivities(launchIntent, PackageManager.MATCH_DEFAULT_ONLY)
        val mainEntry = resolved.firstOrNull {
            it.activityInfo.name == MainActivity::class.java.name
        }
        assertNotNull("LAUNCHER intent must resolve to MainActivity", mainEntry)

        val activityInfo = pm.getActivityInfo(
            android.content.ComponentName(app, MainActivity::class.java),
            0,
        )
        assertTrue("MainActivity must be exported", activityInfo.exported)
        assertEquals(
            "MainActivity must use singleTask launchMode",
            ActivityInfo.LAUNCH_SINGLE_TASK,
            activityInfo.launchMode,
        )

        val capConfigText = app.assets.open("capacitor.config.json").bufferedReader().use { it.readText() }
        val capConfig = JSONObject(capConfigText)
        assertEquals("com.chversedrops.fsw", capConfig.getString("appId"))
        assertEquals("CHVerse Drops", capConfig.getString("appName"))

        val indexHtml = app.assets.open("public/index.html").bufferedReader().use { it.readText() }
        assertTrue("Bundled index.html must contain root mount point", indexHtml.contains("id=\"root\""))
    }
}
