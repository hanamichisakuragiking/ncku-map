#!/usr/bin/env node
// Refresh data/places.json from the public NCKU GIS service (GeoServer WFS + buildinfo API).
// Keeps hand-curated English names/keywords; adds new coded buildings automatically.
// Usage: node scripts/fetch-nckumap.mjs [--all]   (--all = include every building, even sheds/substations)
import { readFile, writeFile } from 'node:fs/promises';

const WFS = 'https://db.nckumap.ncku.edu.tw/geoNckuGis/wfs';
const API = 'https://db.nckumap.ncku.edu.tw/nckugis/public/';
const OUT = new URL('../data/places.json', import.meta.url);
const ALL = process.argv.includes('--all');
const r5 = x => Math.round(x * 1e5) / 1e5;
const strip = s => String(s ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

async function json(url) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url, { headers: { 'user-agent': 'nckumap-plus data refresh' } }); if (r.ok) return await r.json(); } catch {}
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
  throw new Error('fetch failed: ' + url);
}
const wfs = t => json(`${WFS}?service=WFS&version=1.0.0&request=GetFeature&typeName=gis:${t}&outputFormat=application/json&srsName=EPSG:4326`);
const point = f => {
  let c = f.geometry?.coordinates;
  if (!c) { const p = f.properties; return [p.Y ?? p.y, p.X ?? p.x].map(v => v == null ? null : r5(v)); }
  while (Array.isArray(c[0])) c = c[0];
  return [r5(c[1]), r5(c[0])];
};
const centroid = f => { const ring = f.geometry.coordinates[0][0]; let x = 0, y = 0; ring.forEach(c => { x += c[0]; y += c[1]; }); return [r5(y / ring.length), r5(x / ring.length)]; };

// buildinfo search requires a non-empty query; sweep A–Z / 0–9 and union by id.
async function buildInfo(locale) {
  const out = {};
  for (const q of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
    for (let page = 1; page < 10; page++) {
      const p = new URLSearchParams({ action: 'search', locale, q, exactlyMatch: 'false', start: (page - 1) * 100, page, limit: 100 });
      const j = await json(API + 'buildinfo.htm?' + p).catch(() => ({}));
      if (!j.data?.length) break;
      for (const d of j.data) out[d.id] = d;
      if (j.data.length < 100) break;
    }
  }
  return out;
}
const split = s => { const m = String(s || '').match(/^([A-Z]\d{3})\s*(.*)$/); return m ? [m[1], m[2].trim()] : ['', String(s || '').trim()]; };
const NOISE = /倉庫|變電|機房|幫浦|垃圾|回收|水箱|電氣室|壓縮|工友|鋼構區|儲存室|看台|防空洞|水槽|水池|堆砂|職務宿舍|_\d+號|招待所_|學人宿舍_/;

const old = JSON.parse(await readFile(OUT, 'utf8'));
const oldB = new Map(old.b.map(b => [b[0], b]));
const oldP = new Map(old.p.map(p => [p[0], p]));
const oldEn = new Map();
for (const k of ['shop', 'food', 'sight', 'police']) for (const r of old[k] || []) if (r.length === 4) oldEn.set(k + r[0], r[1]);

console.log('fetching buildings…');
const [geo, zh, en] = [await wfs('gis_building'), await buildInfo('zh-tw'), await buildInfo('en')];
const b = [];
for (const f of geo.features) {
  const id = f.properties.BuildID; if (!id) continue;
  const [code, nameZh] = split(zh[id]?.name || f.properties.BuildName);
  const [, nameEn] = split(en[id]?.name);
  const prev = oldB.get(id);
  if (!prev && (!nameZh || (!ALL && (!code || NOISE.test(nameZh))))) continue;
  const ll = centroid(f);
  b.push(prev ? [id, code || prev[1], prev[2], prev[3] || nameEn, prev[4], ll[0], ll[1]]
              : [id, code, nameZh, nameEn, zh[id]?.keyword || '', ll[0], ll[1]]);
}
b.sort((x, y) => x[0].localeCompare(y[0]));

console.log('fetching parking…');
const access = fee => /停車證/.test(fee) ? 'permit' : /僅供/.test(fee) ? 'resident' : 'other';
const p = (await wfs('gis_parkingArea')).features.map(f => {
  const q = f.properties, prev = oldP.get(q.name_ch), ll = point(f);
  return [q.name_ch, prev?.[1] || q.name_en || '', q.CarTotal || 0, q.MotoTotal || 0, prev?.[4] || access(q.ChargeFee || ''), ll[0], ll[1]];
}).sort((x, y) => (y[2] - x[2]) || (y[3] - x[3]));

console.log('fetching points…');
const pts = async (layer, key, clean = s => s) => (await wfs(layer)).features
  .map(f => { const n = clean(strip(f.properties.name_ch)), ll = point(f); const e = oldEn.get(key + n); return e ? [n, e, ...ll] : [n, ...ll]; })
  .filter(r => r[0] && r.at(-1) != null);
const tidy = s => s.replace(/^校本部(周邊)?-/, '').replace(/^[^-]+校區-/, '');

const data = {
  ...old,
  updated: new Date().toISOString().slice(0, 10),
  b, p,
  exit: await pts('gis_campusexit', 'exit'),
  bus: await pts('gis_busstop', 'bus'),
  aed: await pts('gis_aed', 'aed'),
  shop: await pts('gis_convenienceshop', 'shop', tidy),
  food: await pts('gis_restaurant', 'food', tidy),
  atm: [...await pts('gis_atm', 'atm', tidy), ...await pts('gis_bank', 'atm', tidy)],
  sight: await pts('naig_attractions', 'sight'),
  sos: await pts('niag_sos', 'sos'),
  police: await pts('gis_police', 'police')
};
// Safety net: never let a half-broken server response wipe the map.
for (const k of ['b', 'p', 'exit']) if (data[k].length < old[k].length * 0.8) { console.error(`✗ ${k}: ${data[k].length}, was ${old[k].length} — looks like a bad response, not writing.`); process.exit(1); }
await writeFile(OUT, JSON.stringify(data, null, 1) + '\n');
console.log(`wrote ${b.length} buildings, ${p.length} parking, ${data.exit.length} gates → data/places.json`);
