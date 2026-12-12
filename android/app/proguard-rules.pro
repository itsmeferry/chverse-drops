# CHVerse Drops (com.chversedrops.fsw) — Release R8 / ProGuard Rules

-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# Keep domain models & Compose navigation state cleanly inspectable
-keep class com.chversedrops.fsw.domain.model.** { *; }
-keep class com.chversedrops.fsw.core.designsystem.theme.** { *; }
-keep class com.chversedrops.fsw.data.local.UserPreferencesState { *; }

# Kotlinx Serialization
-keepattributes *Annotation*, InnerClasses
-dontnote kotlinx.serialization.AnnotationsKt
-keepclassmembers class kotlinx.serialization.json.** {
    *** Companion;
}
-keepclasseswithmembers class kotlinx.serialization.json.** {
    kotlinx.serialization.KSerializer serializer(...);
}
-keep,includedescriptorclasses class com.chversedrops.fsw.**$$serializer { *; }
-keepclassmembers class com.chversedrops.fsw.** {
    *** Companion;
}
-keepclasseswithmembers class com.chversedrops.fsw.** {
    kotlinx.serialization.KSerializer serializer(...);
}

# Kotlin Coroutines
-keepnames class kotlinx.coroutines.internal.MainDispatcherFactory {}
-keepnames class kotlinx.coroutines.CoroutineExceptionHandler {}
-dontwarn kotlinx.coroutines.flow.**

# AndroidX DataStore & Room
-keepclassmembers class * extends androidx.room.RoomDatabase {
    <init>();
}
-dontwarn androidx.datastore.**

# Biometric & Browser Custom Tabs
-keepclassmembers class * extends androidx.biometric.BiometricPrompt$AuthenticationCallback {
    public *;
}

# WorkManager & Update Worker reflection init
-keepclassmembers class * extends androidx.work.ListenableWorker {
    public <init>(android.content.Context, androidx.work.WorkerParameters);
}
-keep class com.chversedrops.fsw.data.update.** { *; }
-keep class com.chversedrops.fsw.data.remote.** { *; }
-keep class com.chversedrops.fsw.core.common.** { *; }
-keep class androidx.core.content.FileProvider { *; }

# Preserve entry points
-keep class com.chversedrops.fsw.ChverseApp { *; }
-keep class com.chversedrops.fsw.MainActivity { *; }
