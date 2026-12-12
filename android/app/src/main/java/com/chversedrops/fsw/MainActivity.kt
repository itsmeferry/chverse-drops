package com.chversedrops.fsw

import android.os.Bundle
import androidx.activity.enableEdgeToEdge
import com.chversedrops.fsw.data.update.ChverseUpdaterPlugin
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        registerPlugin(ChverseUpdaterPlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}
