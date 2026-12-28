/*
 * `npm run surum -- patch` (ya da minor, major, 1.4.0) package.json'daki sürümü artırır, npm de
 * hemen ardından bu dosyayı çalıştırır: app.json aynı sürüme gelir, Android'in versionCode'u bir artar.
 * Değişiklik main'e girince GitHub APK'yı derler ve sürümü kendisi yayınlar.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const text = readFileSync('app.json', 'utf8');
const { expo } = JSON.parse(text);
const next = expo.android.versionCode + 1;
/* Dosyanın geri kalanına dokunmamak için yalnız iki satır değişir. */
const out = text
  .replace(`"version": "${expo.version}"`, `"version": "${version}"`)
  .replace(`"versionCode": ${expo.android.versionCode}`, `"versionCode": ${next}`);
const now = JSON.parse(out).expo;
if (now.version !== version || now.android.versionCode !== next) throw new Error('app.json güncellenemedi');
writeFileSync('app.json', out);
console.log(`Sürüm ${version}, versionCode ${next}`);
