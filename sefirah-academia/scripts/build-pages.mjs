// Copia el HTML final a docs/ (GitHub Pages desde la carpeta /docs) y a dist/ (GitHub Actions).
import { copyFileSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const html = readFileSync('artifact/index.html', 'utf8');
if (!html.startsWith('<!DOCTYPE html>')) throw new Error('artifact/index.html no parece un HTML completo');
for (const dir of ['docs', 'dist']) {
  mkdirSync(dir, { recursive: true });
  copyFileSync('artifact/index.html', `${dir}/index.html`);
  writeFileSync(`${dir}/.nojekyll`, '');
}
console.log(`docs/ y dist/ listos (${(html.length / 1024).toFixed(0)} KB)`);
