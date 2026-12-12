# CHVerse Drops (com.chversedrops.fsw) — Release R8 / ProGuard Rules

-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
-keepattributes *Annotation*, InnerClasses

# Capacitor Bridge & Plugins
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.** { *; }
-keepclasseswithmembers class * {
    @com.getcapacitor.PluginMethod <methods>;
}
-keepclasseswithmembers class * {
    @com.getcapacitor.annotation.ActivityCallback <methods>;
}
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }

# Keep domain models & helpers
-keep class com.chversedrops.fsw.domain.model.** { *; }
-keep class com.chversedrops.fsw.data.update.** { *; }
-keep class com.chversedrops.fsw.core.common.** { *; }
-keep class androidx.core.content.FileProvider { *; }

# Kotlin Coroutines
-keepnames class kotlinx.coroutines.internal.MainDispatcherFactory {}
-keepnames class kotlinx.coroutines.CoroutineExceptionHandler {}
-dontwarn kotlinx.coroutines.flow.**

# WorkManager Background Sync Workers (R8 Full Mode safe)
-keep class * extends androidx.work.CoroutineWorker { *; }
-keep class * extends androidx.work.Worker { *; }

# Preserve entry points
-keep class com.chversedrops.fsw.ChverseApp { *; }
-keep class com.chversedrops.fsw.MainActivity { *; }

