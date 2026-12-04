#!/usr/bin/env node
// Refresh data/footprints.json (3D buildings + floor counts) and data/ground.json (campus outline, roads,
// sports fields, ponds, green space) from the public NCKU GIS service.
// Must run from a network that can reach db.nckumap.ncku.edu.tw (GitHub's cloud runners are blocked).
// Usage: node scripts/fetch-gis-geometry.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { buildFootprints, buildGround, countFloors } from './gis-geometry.mjs';

const WFS = 'https://db.nckumap.ncku.edu.tw/geoNckuGis/wfs';
const API = 'https://db.nckumap.ncku.edu.tw/nckugis/public/buildinfo.htm';
const FP = new URL('../data/footprints.json', import.meta.url);
const GR = new URL('../data/ground.json', import.meta.url);
const today = new Date().toISOString().slice(0, 10);

async function json(url) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url, { headers: { 'user-agent': 'nckumap-plus data refresh' }, signal: AbortSignal.timeout(30000) }); if (r.ok) return await r.json(); } catch {}
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
  throw new Error('fetch failed: ' + url);
}
const wfs = t => json(`${WFS}?service=WFS&version=1.0.0&request=GetFeature&typeName=gis:${t}&outputFormat=application/json&srsName=EPSG:4326`);

console.log('fetching ground layers…');
const L = {
  campus: await wfs('gis_campus'), road: await wfs('gis_roaddb'), roadline: await wfs('gis_roadline'),
  sport: await wfs('gis_sport'), water: await wfs('gis_ecosystem'), green: await wfs('gis_greenspace')
};
console.log('fetching building footprints…');
const buildings = await wfs('gis_building');

// Floor counts: one small request per building, 6 at a time. Keep the old value if a request fails.
const oldFp = JSON.parse(await readFile(FP, 'utf8'));
const oldFloors = Object.fromEntries(oldFp.f.map(r => [r[0], r[1]]));
const ids = [...new Set(buildFootprints(buildings, {}, today).f.map(r => r[0]))];
const floors = {};
for (let i = 0; i < ids.length; i += 6) {
  await Promise.all(ids.slice(i, i + 6).map(async id => {
    try { floors[id] = countFloors((await json(`${API}?action=getFloorListOfFloorPlain&buildId=${encodeURIComponent(id)}`)).data) || oldFloors[id] || 0; }
    catch { floors[id] = oldFloors[id] || 0; }
  }));
}

const fp = buildFootprints(buildings, floors, today);
const gr = buildGround(L, today);

// Safety net: a half-broken server response must not wipe the map. Refuse big drops.
const oldGr = JSON.parse(await readFile(GR, 'utf8'));
const checks = [['footprints', fp.f.length, oldFp.f.length], ...['campus', 'road', 'sport'].map(k => [k, gr[k].length, oldGr[k].length])];
for (const [name, now, before] of checks) {
  if (now < before * 0.8) { console.error(`✗ ${name}: ${now} features, was ${before} — looks like a bad response, not writing.`); process.exit(1); }
}

await writeFile(FP, JSON.stringify(fp) + '\n');
await writeFile(GR, JSON.stringify(gr) + '\n');
console.log(`wrote ${fp.f.length} footprints (${Object.values(floors).filter(Boolean).length} with floor counts), ground: ` +
  Object.entries(gr).filter(([, v]) => Array.isArray(v) && v.length > 2).map(([k, v]) => `${k} ${v.length}`).join(', '));
