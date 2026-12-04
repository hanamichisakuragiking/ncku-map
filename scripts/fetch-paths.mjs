#!/usr/bin/env node
// Build data/paths.json: a compact walking graph of the NCKU area from OpenStreetMap (via Overpass).
// The app runs A* on it in the browser — no routing server, no API key.
// Usage: node scripts/fetch-paths.mjs        (needs internet; run locally or in GitHub Actions)
import { writeFile } from 'node:fs/promises';

export const BBOX = [22.9855, 120.2075, 23.0075, 120.2305]; // S, W, N, E — same as the app's pan limits
export const ORIGIN = [22.98, 120.21];
const WALKABLE = /^(footway|path|pedestrian|steps|corridor|cycleway|living_street|residential|service|unclassified|tertiary|tertiary_link|secondary|secondary_link|primary|primary_link|track|road)$/;

export function buildGraph(osm) {
  const nodes = new Map();
  for (const e of osm.elements) if (e.type === 'node') nodes.set(e.id, e);
  const ways = osm.elements.filter(e => e.type === 'way' && e.tags && WALKABLE.test(e.tags.highway || '')
    && !/^(no|private_no)$/.test(e.tags.foot || '') && e.tags.access !== 'no' && !e.tags.construction && e.tags.indoor !== 'yes');
  // a node is a graph vertex if it's a way endpoint or shared by 2+ ways
  const use = new Map();
  for (const w of ways) w.nodes.forEach((id, i) => use.set(id, (use.get(id) || 0) + ((i === 0 || i === w.nodes.length - 1) ? 2 : 1)));
  const vid = new Map(), V = [];
  const vtx = id => { if (!vid.has(id)) { vid.set(id, V.length); const n = nodes.get(id); V.push([n.lat, n.lon]); } return vid.get(id); };
  const R = 6371000, rad = x => x * Math.PI / 180;
  const dist = (a, b) => { const h = Math.sin(rad(b[0]-a[0])/2)**2 + Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(rad(b[1]-a[1])/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };
  const E = [];
  for (const w of ways) {
    const ids = w.nodes.filter(id => nodes.has(id));
    let start = 0;
    for (let i = 1; i < ids.length; i++) {
      if (use.get(ids[i]) >= 2 || i === ids.length - 1) {
        const seg = ids.slice(start, i + 1).map(id => [nodes.get(id).lat, nodes.get(id).lon]);
        let len = 0; for (let k = 1; k < seg.length; k++) len += dist(seg[k-1], seg[k]);
        if (len > 0.3) {
          const a = vtx(ids[start]), b = vtx(ids[i]);
          // steps cost a little more; big roads a little more (crossing/traffic) so campus paths are preferred
          const hw = w.tags.highway, f = hw === 'steps' ? 1.3 : /^(primary|secondary|tertiary)/.test(hw) ? 1.15 : 1;
          E.push([a, b, Math.round(len * f * 10), seg.slice(1, -1)]);
        }
        start = i;
      }
    }
  }
  // keep only the largest connected component (drops isolated fragments)
  const adj = V.map(() => []); E.forEach(([a, b], i) => { adj[a].push(i); adj[b].push(i); });
  const comp = new Int32Array(V.length).fill(-1); let best = -1, bestN = 0, c = 0;
  for (let s = 0; s < V.length; s++) if (comp[s] < 0) {
    const st = [s]; comp[s] = c; let n = 0;
    while (st.length) { const u = st.pop(); n++; for (const ei of adj[u]) { const [a, b] = E[ei]; const v = a === u ? b : a; if (comp[v] < 0) { comp[v] = c; st.push(v); } } }
    if (n > bestN) { bestN = n; best = c; } c++;
  }
  const remap = new Int32Array(V.length).fill(-1), V2 = [];
  V.forEach((p, i) => { if (comp[i] === best) { remap[i] = V2.length; V2.push(p); } });
  const E2 = E.filter(([a]) => comp[a] === best).map(([a, b, l, g]) => [remap[a], remap[b], l, g]);
  // encode: ints in 1e-5 deg relative to ORIGIN, delta-coded
  const q = p => [Math.round((p[0] - ORIGIN[0]) * 1e5), Math.round((p[1] - ORIGIN[1]) * 1e5)];
  const v = []; let prev = [0, 0];
  for (const p of V2) { const c2 = q(p); v.push(c2[0] - prev[0], c2[1] - prev[1]); prev = c2; }
  const e = E2.map(([a, b, l, g]) => { const out = [a, b, l]; if (g.length) { let pp = q(V2[a]); const d = []; for (const p of g) { const c2 = q(p); d.push(c2[0] - pp[0], c2[1] - pp[1]); pp = c2; } out.push(d); } return out; });
  return { _source: 'OpenStreetMap contributors (ODbL), walkable ways in the NCKU area. Built by scripts/fetch-paths.mjs', updated: new Date().toISOString().slice(0, 10),
    origin: ORIGIN, bbox: BBOX, v, e, stats: { vertices: V2.length, edges: e.length, droppedComponents: c - 1 } };
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const [s, w, n, e] = BBOX;
  const q = `[out:json][timeout:90];way["highway"](${s},${w},${n},${e});out body;>;out skel qt;`;
  let osm;
  for (const url of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']) {
    try { const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'ncku-map paths build' } }); if (r.ok) { osm = await r.json(); break; } } catch {}
  }
  if (!osm) { console.error('Overpass unavailable'); process.exit(1); }
  const g = buildGraph(osm);
  if (g.stats.vertices < 500) { console.error('Graph suspiciously small', g.stats); process.exit(1); }
  await writeFile(new URL('../data/paths.json', import.meta.url), JSON.stringify(g) + '\n');
  console.log('data/paths.json', g.stats);
}
