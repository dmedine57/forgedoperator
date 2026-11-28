# Forged Operator Android launch screen

The native launch screen displays the olive Forged Operator shield on deep charcoal. Android 12 and later use their system launch screen with a safely centered logo; older Android versions use the compatible splash theme. The screen automatically dismisses, with no extra sign-in or website loading screen.

Update your local project from the connected GitHub repository first, keeping the existing `android` folder. Open PowerShell in your project folder and run:

```powershell
npm.cmd install
npm.cmd run launch:android
npx.cmd cap sync android
npx.cmd cap open android
```

Press Run in Android Studio to reinstall. Close the app and launch it by tapping its icon in the emulator to test a cold start. Android 12/12L can skip the system splash when launched directly from Android Studio; launch from the app icon instead.

If there is no Android folder yet, run `npx.cmd cap add android` before the launch command. Publishing the website alone does not update an installed Android app. The launch command does not alter launcher icons, the website manifest, or iOS files.

Read [Lovable's native-app guidance](https://docs.lovable.dev/features/publish#can-i-publish-my-project-as-a-native-ios-or-android-app-to-the-app-store-or-play-store) for the store preparation workflow.