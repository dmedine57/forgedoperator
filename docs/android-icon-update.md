# Update the Android app icon

The Android app uses generated launcher images, separately from the website manifest. The icon sources in `resources/android-icons` use the same Forged Operator logo and background as the website shortcut. Both regular and circular/adaptive Android icons are generated; splash screens and website icons are not changed by this command.

1. Download the latest project from your connected GitHub repository. Update your existing local project, keeping its `android` folder.
2. Open PowerShell in the folder containing `package.json`.
3. Run these commands one at a time:

```powershell
npm.cmd install
npm.cmd run icons:android
npx.cmd cap sync android
npx.cmd cap open android
```

If starting from a completely fresh download, run `npx.cmd cap add android` before generating icons. Do not run it when the Android folder already exists.

4. In Android Studio, press Run to reinstall the app on your emulator. The already-installed app does not change when a website is published. If the emulator still shows its cached old icon, uninstall Forged Operator from the emulator, then press Run again. Uninstalling removes local app storage and requires signing in again; it does not delete your Cloud account or saved Cloud records.

No Google Play billing or store submission changes are included in this icon update.