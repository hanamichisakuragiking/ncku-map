#!/usr/bin/env node
// Bundle index.html + css + js + data into one self-contained file (dist/preview.html) for sharing/offline demo.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const r = p => readFile(new URL('../' + p, import.meta.url), 'utf8');
const [html, css, js, data] = await Promise.all([r('index.html'), r('css/app.css'), r('js/app.js'), r('data/places.json')]);
const out = html
  .replace('<link rel="manifest" href="manifest.webmanifest">', '')
  .replace('<link rel="icon" href="icons/icon.svg" type="image/svg+xml">', '')
  .replace('<link rel="stylesheet" href="css/app.css">', () => `<style>\n${css}</style>`)
  .replace('<script src="js/app.js"></script>', () => `<script>window.__NCKU_DATA__=${JSON.stringify(JSON.parse(data))};</script>\n<script>\n${js.replace(/<\/script/gi, '<\\/script')}</script>`);
await mkdir(new URL('../dist/', import.meta.url), { recursive: true });
await writeFile(new URL('../dist/preview.html', import.meta.url), out);
console.log('dist/preview.html', out.length, 'bytes');
