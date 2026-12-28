/*
 * Tanıtım sayfasını (docs) ve uygulamanın tarayıcıdaki denemesini dist/aliskanliklarim altında birleştirir.
 * `npm run sayfa` bitince sayfayı bilgisayarda açar; GitHub'daki yayın `-- --yalniz-derle` ile kullanır.
 */
import { spawnSync } from 'node:child_process';
import { cpSync, createReadStream, existsSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';

const AD = '/aliskanliklarim';
const KOK = 'dist';
const HEDEF = join(KOK, AD);

rmSync(HEDEF, { recursive: true, force: true });
const { status } = spawnSync(process.execPath, ['node_modules/expo/bin/cli', 'export', '--platform', 'web', '--output-dir', join(HEDEF, 'dene')], {
  stdio: ['ignore', 'inherit', 'inherit'],
  env: { ...process.env, TABAN: `${AD}/dene` },
});
if (status) process.exit(status);
cpSync('docs', HEDEF, { recursive: true });

if (!process.argv.includes('--yalniz-derle')) {
  const TUR = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
    '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon', '.ttf': 'font/ttf',
  };
  createServer((istek, yanit) => {
    const yol = decodeURIComponent(new URL(istek.url, 'http://localhost').pathname);
    let dosya = normalize(join(KOK, yol));
    const git = (adres) => yanit.writeHead(302, { location: adres }).end();
    if (yol === '/') return git(`${AD}/`);
    if (!dosya.startsWith(KOK + sep) || !existsSync(dosya)) return yanit.writeHead(404).end('Yok');
    if (statSync(dosya).isDirectory()) {
      if (!yol.endsWith('/')) return git(`${yol}/`);
      dosya = join(dosya, 'index.html');
      if (!existsSync(dosya)) return yanit.writeHead(404).end('Yok');
    }
    yanit.writeHead(200, { 'content-type': TUR[extname(dosya)] ?? 'application/octet-stream' });
    createReadStream(dosya).pipe(yanit);
  }).listen(8090, '127.0.0.1', () => console.log(`\nSayfa hazır: http://localhost:8090${AD}/  (kapatmak için Ctrl+C)`));
}
