#!/usr/bin/env node
// Bundle the app into one self-contained file (dist/preview.html): HTML + CSS + JS + all data inlined.
// If maplibre-gl is installed locally (npm i), its CSS is inlined too (needed for sandboxed previews).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const r = p => readFile(new URL('../' + p, import.meta.url), 'utf8');
const [html, css, js, places, footprints, desc, ground] = await Promise.all(['index.html','css/app.css','js/app.js','data/places.json','data/footprints.json','data/descriptions.json','data/ground.json'].map(r));
let paths = null; try { paths = JSON.parse(await r('data/paths.json')); } catch {}
let mlCss = null; try { mlCss = await r('node_modules/maplibre-gl/dist/maplibre-gl.css'); } catch {}
const data = { places: JSON.parse(places), footprints: JSON.parse(footprints), desc: JSON.parse(desc), ground: JSON.parse(ground), ...(paths ? { paths } : {}) };
let out = html
  .replace('<link rel="manifest" href="manifest.webmanifest">', '')
  .replace('<link rel="icon" href="icons/icon.svg" type="image/svg+xml">', '')
  .replace('<link rel="stylesheet" href="css/app.css?v=dev">', () => `<style>\n${css}</style>`)
  .replace('<script src="js/app.js?v=dev"></script>', () => `<script>window.__NCKU_DATA__=${JSON.stringify(data)};</script>\n<script>\n${js.replace(/<\/script/gi, '<\\/script')}</script>`);
if (mlCss) out = out.replace(/<link rel="stylesheet" href="https:\/\/cdnjs[^>]+maplibre-gl\.min\.css">/, () => `<style>${mlCss}</style>`);
await mkdir(new URL('../dist/', import.meta.url), { recursive: true });
await writeFile(new URL('../dist/preview.html', import.meta.url), out);
console.log('dist/preview.html', out.length, 'bytes', mlCss ? '(maplibre css inlined)' : '');
