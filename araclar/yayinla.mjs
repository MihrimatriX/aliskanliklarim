/*
 * `npm run yayinla` sürümü bu bilgisayardan çıkarır: dener, APK'yı derler ve app.json'daki numarayla
 * GitHub'da Releases altına koyar. .github/workflows/apk.yml ile aynı işi yapar ama Actions dakikası
 * harcamaz; özel depoda ücretsiz dakikalar bitince de çalışır.
 * `-- --yalniz-derle` yayınlamaz, yalnız dist/aliskanliklarim.apk dosyasını üretir.
 */
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const yayin = !process.argv.includes('--yalniz-derle');
const env = { ...process.env, CI: '1', EXPO_NO_TELEMETRY: '1' };
const oku = (komut) => execSync(komut, { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const dur = (neden) => {
  console.error(`\n${neden}`);
  process.exit(1);
};
const calistir = (komut, cwd) => {
  try {
    execSync(komut, { stdio: 'inherit', cwd, env });
  } catch {
    dur(`Burada durdu: ${komut}`);
  }
};

const surum = JSON.parse(readFileSync('app.json', 'utf8')).expo.version;
const etiket = `v${surum}`;
if (yayin) {
  oku('git fetch origin main');
  if (oku('git status --porcelain')) dur('Kaydedilmemiş değişiklik var. Önce commit et.');
  if (oku('git rev-parse HEAD') !== oku('git rev-parse origin/main')) dur("Yayın main'in son halinden çıkar: git switch main && git pull");
  const cikanlar = JSON.parse(oku('gh release list --limit 1000 --json tagName')).map((x) => x.tagName);
  if (cikanlar.includes(etiket)) dur(`${etiket} zaten yayında. Önce sürümü artır: npm run surum -- patch`);
}

calistir('npm ci');
calistir('npm run check');
calistir('npm test');
/* prebuild, package.json'daki android ve ios komutlarını da değiştirir; dosya olduğu gibi kalsın. */
const paket = readFileSync('package.json');
calistir('npx expo prebuild --platform android --no-install --clean');
writeFileSync('package.json', paket);
calistir(
  `${process.platform === 'win32' ? '.\\gradlew.bat' : './gradlew'} :app:assembleRelease --no-daemon -PreactNativeArchitectures=arm64-v8a,armeabi-v7a -Pexpo.useLegacyPackaging=true`,
  'android',
);

const apk = 'dist/aliskanliklarim.apk';
mkdirSync('dist', { recursive: true });
copyFileSync('android/app/build/outputs/apk/release/app-release.apk', apk);
writeFileSync(`${apk}.sha256`, `${createHash('sha256').update(readFileSync(apk)).digest('hex')}  aliskanliklarim.apk\n`);
console.log(`\nAPK hazır: ${apk}`);
if (yayin) calistir(`gh release create ${etiket} ${apk} ${apk}.sha256 --target ${oku('git rev-parse HEAD')} --title "Alışkanlıklarım ${surum}" --generate-notes`);
