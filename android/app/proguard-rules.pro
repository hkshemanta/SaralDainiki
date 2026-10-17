# =====================================================
# Saral Dainiki — R8 / ProGuard rules
# Keep everything the Capacitor bridge, Firebase, and our
# native plugins reach reflectively; strip the rest.
# =====================================================

# ---- Capacitor core & bridge (reflection-heavy) ----
-keep class com.getcapacitor.** { *; }
-keep interface com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keepclassmembers class * {
    @com.getcapacitor.PluginMethod <methods>;
}
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# ---- Our native plugin surface ----
-keep class com.saraldainiki.** { *; }

# ---- Firebase / Google Services ----
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }
-dontwarn com.google.firebase.**
-dontwarn com.google.android.gms.**

# ---- Google Play Integrity ----
-keep class com.google.android.play.core.integrity.** { *; }
-keep class com.google.android.play.core.common.** { *; }

# ---- Gson / reflection-based serialization ----
-keep class com.google.gson.** { *; }
-keepattributes Signature
-keepattributes *Annotation*
-keepattributes InnerClasses,EnclosingMethod

# ---- Crash reports readability ----
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# ---- Cordova plugins bridged through Capacitor ----
-keep class org.apache.cordova.** { *; }
-dontwarn org.apache.cordova.**

# ---- Silence common R8 noise ----
-dontwarn javax.annotation.**
-dontwarn org.conscrypt.**
-dontwarn org.bouncycastle.**
-dontwarn org.openjsse.**
