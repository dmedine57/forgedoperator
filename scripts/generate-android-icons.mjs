import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const androidProject = resolve(root, process.argv[2] ?? 'android');
const res = resolve(androidProject, 'app/src/main/res');

if (!existsSync(resolve(androidProject, 'app/src/main/AndroidManifest.xml'))) {
  console.error('Android project not found. Run npx cap add android first, then npm run icons:android.');
  process.exit(1);
}

const require = createRequire(import.meta.url);
const generator = resolve(dirname(require.resolve('@capacitor/assets/package.json')), 'bin/capacitor-assets');
const result = spawnSync(process.execPath, [
  generator, 'generate', '--android', '--assetPath', 'resources/android-icons',
  '--androidProject', relative(root, androidProject),
], { cwd: root, stdio: 'inherit' });

if (result.error || result.status !== 0) {
  console.error('Android icon generation failed.', result.error?.message ?? '');
  process.exit(1);
}

// The generator can report an error without a failing exit code; verify its outputs.
for (const density of ['ldpi', 'mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']) {
  for (const name of ['ic_launcher', 'ic_launcher_round', 'ic_launcher_foreground', 'ic_launcher_background']) {
    if (!existsSync(resolve(res, `mipmap-${density}/${name}.png`))) {
      console.error(`Missing generated Android icon: ${density}/${name}`);
      process.exit(1);
    }
  }
}
for (const name of ['ic_launcher', 'ic_launcher_round']) {
  const xml = readFileSync(resolve(res, `mipmap-anydpi-v26/${name}.xml`), 'utf8');
  if (!xml.includes('@mipmap/ic_launcher_foreground') || !xml.includes('@mipmap/ic_launcher_background')) {
    console.error('Adaptive Android icon does not reference the generated logo layers.');
    process.exit(1);
  }
}
console.log('Forged Operator Android icons applied. Run npx cap sync android and reinstall from Android Studio.');