plugins {
    id("com.android.application")
}

android {
    namespace = "com.yoni.pridewearface"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.yoni.pridewearface"
        // Watch Face Format v1 needs Wear OS 4 (API 33) or newer.
        minSdk = 33
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            // Watch Face Format apps contain no code. Minify strips the generated R class,
            // so the bundle has no classes.dex (same as Google's WFF samples).
            isMinifyEnabled = true
            // Keep all resources: the watch face XML references them by name.
            isShrinkResources = false
        }
    }
}
