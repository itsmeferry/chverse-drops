import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const pkgPath = path.join(rootDir, 'package.json');
const gradlePath = path.join(rootDir, 'android/app/build.gradle.kts');
const chverseDataPath = path.join(rootDir, 'src/data/chverseData.ts');

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const version = String(pkg.version ?? '').trim();

const VALID_VERSION = /^\d+\.\d+\.\d+(?:-(alpha|beta|rc))?$/;
if (!VALID_VERSION.test(version)) {
  console.error(
    `[sync-version] Invalid package.json version "${version}". Expected X.Y.Z or X.Y.Z-(alpha|beta|rc).`,
  );
  process.exit(1);
}

const bumpCode = process.argv.includes('--bump-code');

if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  gradle = gradle.replace(/versionName\s*=\s*"[^"]*"/, `versionName = "${version}"`);
  if (bumpCode) {
    gradle = gradle.replace(/versionCode\s*=\s*(\d+)/, (_m, code) => {
      const nextCode = Number(code) + 1;
      return `versionCode = ${nextCode}`;
    });
  }
  fs.writeFileSync(gradlePath, gradle, 'utf8');
}

if (fs.existsSync(chverseDataPath)) {
  let dataTs = fs.readFileSync(chverseDataPath, 'utf8');
  dataTs = dataTs.replace(
    /export const APP_VERSION = '[^']*';/,
    `export const APP_VERSION = '${version}';`,
  );
  fs.writeFileSync(chverseDataPath, dataTs, 'utf8');
}

console.log(`[sync-version] Synchronized version "${version}" from package.json.`);
