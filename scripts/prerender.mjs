import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const marker = '<!--app-html-->';

const ssrEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;
const { render } = await import(ssrEntryUrl);

const templatePath = path.join(distDir, 'index.html');
const template = await fs.readFile(templatePath, 'utf8');

if (!template.includes(marker)) {
  console.error(`Error: no se encontró el marcador ${marker} en dist/index.html`);
  process.exit(1);
}

const appHtml = render();
const finalHtml = template.replace(marker, appHtml);
await fs.writeFile(templatePath, finalHtml, 'utf8');
await fs.rm(ssrDir, { recursive: true, force: true });

console.log('OK: prerender completado en dist/index.html');
