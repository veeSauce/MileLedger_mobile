# Capacitor / WebView bridge
-keep class com.getcapacitor.** { *; }
-keep class com.mileledger.app.** { *; }
-keep class org.apache.cordova.** { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

-keepattributes JavascriptInterface
-keepattributes *Annotation*
-keepattributes SourceFile,LineNumberTable

-dontwarn com.getcapacitor.**
-dontwarn org.apache.cordova.**
