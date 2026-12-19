# Build an installable local APK with the Expo template's development signing key.
param([switch]$Demo)
$ErrorActionPreference = 'Stop'
$previousDemo = $env:UMTENNIS_DEMO
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    $env:UMTENNIS_DEMO = if ($Demo) { '1' } else { '0' }
    if (-not $env:ANDROID_HOME) { $env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk" }
    if (-not $env:JAVA_HOME -and (Test-Path 'C:\Program Files\Android\Android Studio\jbr')) {
        $env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
    }
    $env:EXPO_NO_TELEMETRY = '1'
    if (-not (Test-Path 'android\gradlew.bat')) {
        node node_modules/expo/bin/cli prebuild -p android --no-install
        if ($LASTEXITCODE) { throw 'Android prebuild failed' }
    }
    $env:NODE_ENV = 'production'
    $env:CMAKE_BUILD_PARALLEL_LEVEL = '2'
    Push-Location android
    try {
        .\gradlew.bat -I ../scripts/windows.gradle :app:assembleRelease `
            '-PreactNativeArchitectures=arm64-v8a,x86_64' `
            '-Pandroid.enableMinifyInReleaseBuilds=false' `
            '-Pandroid.enablePngCrunchInReleaseBuilds=false' `
            --max-workers=3 --console=plain -x lintVitalRelease -x test
        if ($LASTEXITCODE) { throw 'Android build failed' }
    } finally { Pop-Location }
    New-Item -ItemType Directory -Force artifacts | Out-Null
    $apk = if ($Demo) { 'artifacts/UMTennis-demo.apk' } else { 'artifacts/UMTennis-test.apk' }
    Copy-Item android/app/build/outputs/apk/release/app-release.apk $apk
    Get-FileHash $apk -Algorithm SHA256
} finally {
    $env:UMTENNIS_DEMO = $previousDemo
    Pop-Location
}

