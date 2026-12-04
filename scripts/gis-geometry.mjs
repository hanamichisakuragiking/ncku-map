// Pure helpers that turn NCKU GIS GeoJSON into the compact data/footprints.json and data/ground.json formats.
// No I/O here, so the same code can be tested anywhere (Node, a browser console).
export const ORIGIN = [22.98, 120.21];
// Tainan core campuses (成功/光復/勝利/自強/敬業/成杏/力行/東寧…). Anything whose centre falls outside is dropped.
export const CORE = [22.9895, 120.2105, 23.0055, 120.2275]; // S, W, N, E — same as the app's VIEW box

const q = v => Math.round(v * 1e5);
// Douglas–Peucker on [lat,lng] integer points (tolerance in 1e-5 deg ≈ 1.1 m).
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(); let best = -1, idx = -1;
    const [ay, ax] = pts[a], [by, bx] = pts[b], dy = by - ay, dx = bx - ax, L = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * (pts[i][1] - ax) - dx * (pts[i][0] - ay)) / L; if (d > best) { best = d; idx = i; } }
    if (best > tol) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
// Closed rings: split at the farthest point so DP has two real end points (a ring's ends coincide).
function simplifyRing(pts, tol) {
  if (pts.length > 1 && pts[0][0] === pts.at(-1)[0] && pts[0][1] === pts.at(-1)[1]) pts = pts.slice(0, -1);
  if (pts.length < 4) return pts;
  let far = 0, fd = -1;
  pts.forEach((p, i) => { const d = (p[0] - pts[0][0]) ** 2 + (p[1] - pts[0][1]) ** 2; if (d > fd) { fd = d; far = i; } });
  const a = dp(pts.slice(0, far + 1), tol), b = dp([...pts.slice(far), pts[0]], tol);
  return [...a, ...b.slice(1, -1)];
}
function delta(pts) {
  const o = [q(ORIGIN[0]), q(ORIGIN[1])], out = []; let py = o[0], px = o[1];
  for (const [y, x] of pts) { out.push(y - py, x - px); py = y; px = x; }
  return out;
}
const toInt = ring => ring.map(([lng, lat]) => [q(lat), q(lng)]);
const outerRings = g => !g ? [] : g.type === 'Polygon' ? [g.coordinates[0]] : g.type === 'MultiPolygon' ? g.coordinates.map(p => p[0]) : [];
const lines = g => !g ? [] : g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
const centre = ring => { let y = 0, x = 0; ring.forEach(c => { x += c[0]; y += c[1]; }); return [y / ring.length, x / ring.length]; };
const inCore = ([y, x]) => y >= CORE[0] && y <= CORE[2] && x >= CORE[1] && x <= CORE[3];
// Shoelace area in m² (rough, fine for filtering slivers).
const areaM2 = ring => { let s = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) s += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]); return Math.abs(s / 2) * 111320 * 110570 * Math.cos(23 * Math.PI / 180); };

function polys(fc, { tol = 1, minArea = 0, wrap = d => d } = {}) {
  const out = [], seen = new Set();
  for (const f of fc.features) for (const r of outerRings(f.geometry)) {
    if (r.length < 4 || !inCore(centre(r)) || areaM2(r) < minArea) continue;
    const s = simplifyRing(toInt(r), tol);
    const d = delta(s), key = d.join(',');
    if (s.length >= 3 && !seen.has(key)) { seen.add(key); out.push(wrap(d, f)); } // GIS has duplicated road slabs
  }
  return out;
}

// floorsById: { A012: 2, ... } (0 / missing = unknown)
export function buildFootprints(buildingFC, floorsById, date) {
  const f = polys(buildingFC, { tol: 1, wrap: (d, ft) => [ft.properties.BuildID || '', floorsById[ft.properties.BuildID] || 0, d] })
    .filter(r => r[0]).sort((a, b) => a[0].localeCompare(b[0]));
  return { _source: `NCKU GIS gis_building footprints (Tainan main campuses) + above-ground floor counts from buildinfo getFloorListOfFloorPlain, ${date}. Each row: [buildId, floors(0=unknown), deltaRing]. deltaRing = delta-encoded [dLat,dLng,...] in 1e-5 deg from origin.`, origin: ORIGIN, f };
}
// Counts above-ground floors from getFloorListOfFloorPlain's [{floor:'2F'},{floor:'B1'},...]
export const countFloors = data => (data || []).filter(d => /^\d+F$/i.test(String(d.floor).trim())).length;

export function buildGround(L, date) {
  const roadline = [];
  for (const f of L.roadline.features) for (const ln of lines(f.geometry)) {
    const pts = toInt(ln); if (!pts.some(p => inCore([p[0] / 1e5, p[1] / 1e5]))) continue;
    roadline.push([f.properties.ROADNAME || '', delta(dp(pts, 2))]);
  }
  return {
    _source: `NCKU GIS ground layers (gis_campus, gis_roaddb, gis_roadline, gis_sport, gis_ecosystem, gis_greenspace), Tainan core bbox, simplified, ${date}. Same delta encoding as footprints.json.`,
    origin: ORIGIN,
    campus: polys(L.campus, { tol: 2, wrap: (d, f) => [f.properties.ID || '', d] }),
    road: polys(L.road, { tol: 1 }),
    roadline,
    sport: polys(L.sport, { tol: 1 }),
    water: polys(L.water, { tol: 1, minArea: 30 }),
    green: polys(L.green, { tol: 1, minArea: 150 }) // skip planter-sized slivers
  };
}
