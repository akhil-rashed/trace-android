# Trace — Image to SVG Studio (native Android, Kotlin)

A Kotlin Android app (no Capacitor, no Cordova). `MainActivity.kt` hosts the Trace interface from `app/src/main/assets/www/` and adds native pieces: image picker, clipboard image paste, saving SVG/PNG straight to **Downloads/Trace**, edge-to-edge layout that adapts to any screen, rotation and cutouts, light/dark theme, and an adaptive launcher icon made from `logo.svg`. It works fully offline (no internet permission).

## Get release.apk
1. Create a GitHub repo and push this folder.
2. Either push a tag: `git tag v1.0.0 && git push origin v1.0.0` (the APK is attached to the Release as `release.apk`), or open **Actions → Build Android APK → Run workflow** and download `release-apk` from the run.
3. Install it on your phone (allow “install unknown apps” once). Needs Android 10 or newer.

## Keep updates installable (recommended)
Without secrets each build is signed with a new key, so it can’t update an older install. Create one keystore and keep it safe:

    keytool -genkeypair -keystore release.jks -alias trace -keyalg RSA -keysize 2048 -validity 10000

Add repo secrets: `KEYSTORE_BASE64` (`base64 -w0 release.jks`), `KEYSTORE_PASSWORD` (store and key password, same value), `KEY_ALIAS` (`trace`).

## Change the logo
Replace `app/src/main/assets/www/logo.svg`, the inline logo in `index.html`, and the two vector files in `app/src/main/res/drawable/` (launcher icon).
