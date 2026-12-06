import { cpSync, existsSync, mkdirSync, rmSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const distDir = resolve(rootDir, 'dist');

const htmlSrc = resolve(distDir, 'app.html');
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

const assetsSrc = resolve(distDir, 'assets');
const assetsDest = resolve(rootDir, 'assets');
if (existsSync(assetsSrc)) {
  if (existsSync(assetsDest)) {
    rmSync(assetsDest, { recursive: true, force: true });
  }
  mkdirSync(assetsDest, { recursive: true });
  cpSync(assetsSrc, assetsDest, { recursive: true });
}

console.log('Synced cafe-kissa/dist -> cafe-kissa/index.html + cafe-kissa/assets/');
