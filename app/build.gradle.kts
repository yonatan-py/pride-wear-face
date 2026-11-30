plugins {
    id("com.android.application")
}

android {
    namespace = "com.yonatan.pridewearface"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.yonatan.pridewearface"
        // Watch Face Format v1 needs Wear OS 4 (API 33) or newer.
        minSdk = 33
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            // Watch Face Format apps contain no code.
            isMinifyEnabled = false
        }
    }
}
