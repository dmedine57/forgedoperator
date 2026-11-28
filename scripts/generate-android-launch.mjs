import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const android = resolve(root, process.argv[2] ?? 'android');
const res = resolve(android, 'app/src/main/res');
const stylesPath = resolve(res, 'values/styles.xml');
if (!existsSync(stylesPath)) {
  console.error('Android project not found. Run npx cap add android first.');
  process.exit(1);
}
const styles = readFileSync(stylesPath, 'utf8');
const launchStyle = /<style\b[^>]*\bname="AppTheme\.NoActionBarLaunch"[^>]*>[\s\S]*?<\/style>/;
if (!launchStyle.test(styles)) {
  console.error('Standard Android launch theme not found; no files were changed.');
  process.exit(1);
}

// Android 12 uses the system splash API; its icon must fit the central safe zone.
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [density, scale] of Object.entries(densities)) {
  const folder = resolve(res, `drawable-${density}`);
  mkdirSync(folder, { recursive: true });
  const size = 288 * scale;
  const mark = await sharp(resolve(root, 'resources/icon.png'))
    .resize(Math.round(180 * scale), Math.round(180 * scale), { fit: 'inside' }).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: '#00000000' } })
    .composite([{ input: mark, gravity: 'centre' }]).png()
    .toFile(resolve(folder, 'fo_launch_logo.png'));
}
mkdirSync(resolve(res, 'drawable'), { recursive: true });
writeFileSync(resolve(res, 'values/fo_launch_colors.xml'), `<?xml version="1.0" encoding="utf-8"?>
<resources><color name="fo_launch_background">#1a1a2e</color></resources>
`);
writeFileSync(resolve(res, 'drawable/fo_launch_background.xml'), `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@color/fo_launch_background" />
    <item><bitmap android:src="@drawable/fo_launch_logo" android:gravity="center" /></item>
</layer-list>
`);
const brandedStyle = `<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/fo_launch_background</item>
        <item name="windowSplashScreenBackground">@color/fo_launch_background</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/fo_launch_logo</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
        <item name="android:statusBarColor">@color/fo_launch_background</item>
        <item name="android:navigationBarColor">@color/fo_launch_background</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>`;
writeFileSync(stylesPath, styles.replace(launchStyle, brandedStyle));
console.log('Forged Operator launch screen applied. Run npx cap sync android, then reinstall from Android Studio.');