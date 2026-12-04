import { cpSync, existsSync, mkdirSync, rmSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const distDir = resolve(rootDir, 'dist');

const htmlSrc = resolve(distDir, 'portfolio.html');
const htmlDest = resolve(rootDir, 'index.html');

if (!existsSync(htmlSrc)) {
  console.error('Missing build artifact:', htmlSrc);
  process.exit(1);
}

cpSync(htmlSrc, htmlDest);

const faviconSrc = resolve(distDir, 'favicon.svg');
const faviconDest = resolve(rootDir, 'favicon.svg');
if (existsSync(faviconSrc)) {
  cpSync(faviconSrc, faviconDest);
}

for (const folder of ['assets', 'images']) {
  const srcFolder = resolve(distDir, folder);
  const destFolder = resolve(rootDir, folder);
  if (existsSync(srcFolder)) {
    if (existsSync(destFolder)) {
      rmSync(destFolder, { recursive: true, force: true });
    }
    mkdirSync(destFolder, { recursive: true });
    cpSync(srcFolder, destFolder, { recursive: true });
  }
}

console.log('Synced dist build -> index.html, assets/, images/');
