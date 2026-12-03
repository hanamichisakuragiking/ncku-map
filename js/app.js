/* NCKU Map+ — a visitor-friendly campus map for National Cheng Kung University.
 * Data: public NCKU GIS (db.nckumap.ncku.edu.tw), snapshot in data/places.json. */
(() => {
'use strict';

/* ---------- i18n ---------- */
const T = {
  en: {
    searchPh: 'Search building, department, code (e.g. A605)…', guide: 'Visitor guide', locate: 'My location', basemap: 'Base map',
    buildings: 'Buildings', carPark: 'Car parking', motoPark: 'Scooter parking', gates: 'Gates', bus: 'Bus stops', food: 'Food & shops',
    aed: 'AED', sights: 'Landmarks', atm: 'ATM / Bank', sos: 'Emergency kiosk', police: 'Campus police',
    walk: 'Walk', drive: 'Drive', share: 'Share', copied: 'Link copied', noResults: 'No matches. Try a department name, a nickname, or a building code.',
    nearPark: 'Nearest parking', nearGate: 'Closest gates', nearBus: 'Nearby bus stops', car: 'Car', moto: 'Scooter',
    spaces: n => `${n} spaces`, min: m => `${m} min walk`, permit: 'NCKU permit required', resident: 'Residents only', other: 'Restricted / ask guard',
    payEntrance: 'Pay-parking entrance', parkHere: 'Navigate to this lot', campus: 'Campus', code: 'Bldg. code',
    visitorNote: 'Most on-campus lots are for NCKU permit holders. Visitors driving in should use a pay-parking entrance (marked P$), the hospital car park, or street parking, then walk.',
    fromYou: d => `${d} from you`, locErr: 'Could not get your location.', pedOnly: 'pedestrians only', kind_b: 'Building',
    kind_p: 'Parking', kind_exit: 'Gate', kind_bus: 'Bus stop', kind_food: 'Food', kind_shop: 'Shop', kind_aed: 'AED', kind_sight: 'Landmark',
    kind_atm: 'ATM / Bank', kind_sos: 'Emergency kiosk', kind_police: 'Campus police', osm: 'Street map', emap: 'Taiwan e-Map', photo: 'Aerial photo',
    dataNote: d => `Data: NCKU GIS snapshot ${d}`
  },
  zh: {
    searchPh: '搜尋建築、系所、代碼（如 A605）…', guide: '訪客指南', locate: '我的位置', basemap: '底圖',
    buildings: '建築', carPark: '汽車停車', motoPark: '機車停車', gates: '校門', bus: '公車站', food: '餐飲商店',
    aed: 'AED', sights: '景點', atm: 'ATM／銀行', sos: '緊急求救亭', police: '駐警隊',
    walk: '步行', drive: '開車', share: '分享', copied: '已複製連結', noResults: '找不到符合項目，可試試系所名稱、簡稱或建築代碼。',
    nearPark: '最近停車場', nearGate: '最近校門', nearBus: '附近公車站', car: '汽車', moto: '機車',
    spaces: n => `${n} 格`, min: m => `步行 ${m} 分鐘`, permit: '需本校停車證', resident: '僅限住宿生', other: '管制／請洽警衛',
    payEntrance: '收費停車場入口', parkHere: '導航到此停車場', campus: '校區', code: '建築代碼',
    visitorNote: '校內多數停車場僅供持本校停車證者使用。開車來訪請使用收費停車場入口（標示 P$）、成大醫院停車場或路邊停車，再步行前往。',
    fromYou: d => `距你 ${d}`, locErr: '無法取得你的位置。', pedOnly: '僅供行人', kind_b: '建築',
    kind_p: '停車場', kind_exit: '校門', kind_bus: '公車站', kind_food: '餐飲', kind_shop: '商店', kind_aed: 'AED', kind_sight: '景點',
    kind_atm: 'ATM／銀行', kind_sos: '緊急求救亭', kind_police: '駐警隊', osm: '街道圖', emap: '臺灣通用電子地圖', photo: '正射影像',
    dataNote: d => `資料：成大地理資訊系統 ${d} 快照`
  }
};
const store = { get(k){ try { return localStorage.getItem(k); } catch { return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch {} } };
let lang = store.get('lang') || ((navigator.language||'').startsWith('zh') ? 'zh' : 'en');
const t = (k, ...a) => { const v = T[lang][k]; return typeof v === 'function' ? v(...a) : v; };
const nm = it => (lang === 'en' ? (it.en || it.zh) : (it.zh || it.en));
const alt = it => (lang === 'en' ? (it.en ? it.zh : '') : (it.en || ''));

/* ---------- gate / bus translation (zh → en) ---------- */
const DICT = [
  ['-',' · '],['、',', '],
  ['光復校區','Kuang-Fu'],['成功校區','Cheng-Kung'],['成杏校區','Cheng-Hsing'],['自強校區','Tzu-Chiang'],['力行校區','Li-Hsing'],
  ['敬業校區','Ching-Yeh'],['勝利校區','Sheng-Li'],['東寧校區','Dong-Ning'],['東豐路','Dongfeng Rd.'],['勝利路','Shengli Rd.'],
  ['小東路','Xiaodong Rd.'],['長榮路','Changrong Rd.'],['大學路','Daxue Rd.'],['林森路','Linsen Rd.'],['前鋒路','Qianfeng Rd.'],
  ['東寧路','Dongning Rd.'],['汽機車收費停車場出入門口','car & scooter pay-parking entrance'],['汽車收費停車場出入門口','car pay-parking entrance'],
  ['機車收費停車場出入門口','scooter pay-parking entrance'],['汽機車出入門口','car & scooter entrance'],['機踏車停車場出入門口','scooter/bike parking entrance'],
  ['汽車停車場出入門口','car park entrance'],['機車停車場出入門口','scooter parking entrance'],['機車出入門口','scooter entrance'],
  ['腳踏車出入門口','bicycle entrance'],['醫院大門口','hospital main gate'],['大門口','main gate'],['校門口','gate'],
  ['(僅供人進出入)',' (pedestrians only)'],['小門口','side gate'],['號公車站牌',' bus stop'],['公車站牌',' bus stop'],['台江線',' Taijiang Line']
];
const toEn = s => { let o = s; for (const [a,b] of DICT) o = o.split(a).join(b); return o.replace(/\s+/g,' ').trim(); };

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R = 6371000, rad = x => x * Math.PI / 180;
const dist = (a, b) => { const dLa = rad(b[0]-a[0]), dLo = rad(b[1]-a[1]); const h = Math.sin(dLa/2)**2 + Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };
const fmtD = m => m < 1000 ? `${Math.round(m/10)*10} m` : `${(m/1000).toFixed(m < 10000 ? 1 : 0)} km`;
const walkMin = m => Math.max(1, Math.round(m * 1.3 / 75)); // 1.3 detour factor, 75 m/min
const norm = s => String(s||'').toLowerCase().normalize('NFKC').replace(/[臺]/g,'台').replace(/[\s.\-_,·|｜()（）]/g,'');
// history.replaceState throws in sandboxed/srcdoc frames (e.g. file previews); URL sync is a nicety, never fatal.
const setHash = h => { try { history.replaceState(null, '', h ? '#' + encodeURIComponent(h) : location.pathname + location.search); } catch {} };
const toast = msg => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.append(d); setTimeout(() => d.remove(), 1800); };

const KIND = {
  b:     { color: 'var(--bldg)',  icon: '' ,  hex:'#7a1f2b' },
  pcar:  { color: 'var(--car)',   icon: 'P',  hex:'#1f6feb' },
  pmoto: { color: 'var(--moto)',  icon: 'M',  hex:'#0e9f6e' },
  pay:   { color: 'var(--pay)',   icon: 'P$', hex:'#b45309' },
  exit:  { color: 'var(--gate)',  icon: '🚪', hex:'#6b4fbb' },
  bus:   { color: 'var(--bus)',   icon: '🚌', hex:'#d97706' },
  food:  { color: 'var(--food)',  icon: '🍴', hex:'#c2410c' },
  shop:  { color: 'var(--food)',  icon: '🛒', hex:'#c2410c' },
  aed:   { color: 'var(--aed)',   icon: '♥',  hex:'#dc2626' },
  sight: { color: 'var(--sight)', icon: '★',  hex:'#0f766e' },
  atm:   { color: '#475569',      icon: '$',  hex:'#475569' },
  sos:   { color: '#be123c',      icon: 'SOS',hex:'#be123c' },
  police:{ color: '#1e3a8a',      icon: '👮', hex:'#1e3a8a' }
};

/* ---------- state ---------- */
let D, ITEMS = [], BY_ID = new Map(), map, layers = {}, hlMarker, meMarker, myLL = null, vehicle = store.get('vehicle') || 'car', current = null;

async function loadData() {
  if (window.__NCKU_DATA__) return window.__NCKU_DATA__;
  const r = await fetch('data/places.json', { cache: 'no-cache' });
  return r.json();
}

function buildItems() {
  const campus = Object.fromEntries(D.campus.map(c => [c[0], { zh: c[1], en: c[2] }]));
  D.b.forEach(([id, code, zh, en, kw, la, lo]) => add({ kind:'b', id, code, zh, en, kw, ll:[la,lo], campus: campus[id[0]] }));
  D.p.forEach(([zh, en, car, moto, access, la, lo], i) => add({ kind:'p', id:'P'+i, zh, en, car, moto, access, ll:[la,lo] }));
  D.exit.forEach(([zh, la, lo], i) => add({ kind:'exit', id:'X'+i, zh, en: toEn(zh), ll:[la,lo], pay: /收費/.test(zh), ped: /僅供人/.test(zh), car: /汽/.test(zh) }));
  for (const k of ['bus','aed','shop','food','atm','sight','sos','police']) {
    (D[k]||[]).forEach((r, i) => { const has = r.length === 4; add({ kind:k, id:k+i, zh:r[0], en: has ? r[1] : (k==='bus'||k==='exit' ? toEn(r[0]) : ''), ll: has ? [r[2],r[3]] : [r[1],r[2]] }); });
  }
  ITEMS.forEach(it => { it._s = norm([it.zh, it.en, it.code, it.id, it.kw].join(' ')); });
}
function add(it){ if (!it.ll || it.ll[0] == null) return; ITEMS.push(it); BY_ID.set(it.id, it); }

/* ---------- map ---------- */
function initMap() {
  map = L.map('map', { zoomControl: false, attributionControl: true, minZoom: 6, maxZoom: 20 }).setView([22.9985, 120.2190], 16);
  const base = {
    osm:  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 20, maxNativeZoom: 19, attribution: '© OpenStreetMap contributors' }),
    emap: L.tileLayer('https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}', { maxZoom: 20, maxNativeZoom: 19, attribution: '© 內政部國土測繪中心 NLSC' }),
    photo:L.tileLayer('https://wmts.nlsc.gov.tw/wmts/PHOTO2/default/GoogleMapsCompatible/{z}/{y}/{x}', { maxZoom: 20, maxNativeZoom: 19, attribution: '© 內政部國土測繪中心 NLSC' })
  };
  let cur = store.get('base') || 'osm'; base[cur].addTo(map);
  $('#layerBtn').onclick = () => {
    const keys = Object.keys(base); map.removeLayer(base[cur]); cur = keys[(keys.indexOf(cur)+1) % keys.length];
    base[cur].addTo(map); store.set('base', cur); toast(t(cur));
  };
  L.control.zoom({ position: 'bottomleft' }).addTo(map);
  map.attributionControl.addAttribution(`<a href="https://nckumap.ncku.edu.tw/" target="_blank" rel="noopener">NCKU GIS</a>`);

  const mk = (it, cls, html) => {
    const icon = L.divIcon({ className: '', html: `<div class="${cls}" style="background:${KIND[cls==='bdot'?'b':it._k].hex}">${html||''}</div>`, iconSize: cls==='bdot'?[12,12]:[22,22], iconAnchor: cls==='bdot'?[6,6]:[11,11] });
    const m = L.marker(it.ll, { icon, title: nm(it), keyboard: true, riseOnHover: true }).on('click', () => select(it));
    m._it = it; return m;
  };
  const g = () => L.layerGroup();
  layers = { b:g(), pcar:g(), pmoto:g(), pay:g(), exit:g(), bus:g(), food:g(), aed:g(), sight:g(), atm:g(), sos:g(), police:g(), labels:g() };
  for (const it of ITEMS) {
    if (it.kind === 'b') {
      layers.b.addLayer(mk(it, 'bdot'));
      if (it.code || /館|大樓|堂/.test(it.zh)) { const tt = L.tooltip({ permanent: true, direction: 'right', className: 'lbl', offset: [6,0], interactive: false }).setLatLng(it.ll); tt._it = it; layers.labels.addLayer(tt); }
    } else if (it.kind === 'p') {
      it._k = it.car ? 'pcar' : 'pmoto';
      if (it.car) layers.pcar.addLayer(mk(it, 'mk', 'P'));
      if (it.moto) layers.pmoto.addLayer(mk({ ...it, _k: 'pmoto' }, 'mk', 'M'));
    } else if (it.kind === 'exit') {
      if (it.pay) { it._k = 'pay'; layers.pay.addLayer(mk(it, 'mk', 'P$')); }
      it._k = it._k || 'exit'; layers.exit.addLayer(mk({ ...it, _k: 'exit' }, 'mk', '🚪'));
    } else {
      const k = it.kind === 'shop' ? 'food' : it.kind; it._k = it.kind;
      layers[k].addLayer(mk(it, 'mk', KIND[it.kind].icon));
    }
  }
  map.on('zoomend', refreshLabels);
}

/* building labels: only at high zoom, rendered in current language */
function refreshLabels() {
  const z = map.getZoom(), show = z >= 18 && map.hasLayer(layers.b);
  if (!show) { map.removeLayer(layers.labels); return; }
  layers.labels.eachLayer(tt => tt.setContent(esc(nm(tt._it))));
  layers.labels.addTo(map);
}

/* ---------- chips (layer toggles) ---------- */
const CHIPS = [
  ['b','buildings',true],['pay','payEntrance',true],['pcar','carPark',false],['pmoto','motoPark',false],['exit','gates',false],
  ['bus','bus',false],['food','food',false],['sight','sights',false],['aed','aed',false],['atm','atm',false],['sos','sos',false],['police','police',false]
];
let chipState = (() => { try { return JSON.parse(store.get('chips')) || {}; } catch { return {}; } })();
function renderChips() {
  const el = $('#chips'); el.innerHTML = '';
  for (const [k, label, def] of CHIPS) {
    const on = chipState[k] ?? def;
    const b = document.createElement('button'); b.className = 'chip'; b.setAttribute('aria-pressed', on);
    b.innerHTML = `<i style="background:${KIND[k].hex}"></i>${esc(t(label))}`;
    b.onclick = () => { chipState[k] = !(chipState[k] ?? def); store.set('chips', JSON.stringify(chipState)); applyChips(); renderChips(); };
    el.append(b);
  }
  applyChips();
}
function applyChips() {
  for (const [k,,def] of CHIPS) { const on = chipState[k] ?? def; on ? layers[k].addTo(map) : map.removeLayer(layers[k]); }
  refreshLabels();
}

/* ---------- search ---------- */
let resIdx = -1, resList = [];
function search(q) {
  const n = norm(q); if (!n) return [];
  const out = [];
  for (const it of ITEMS) {
    let s = 0;
    const code = norm(it.code), name = norm(it.zh), en = norm(it.en);
    if (code && code === n) s = 100;
    else if (name === n || en === n) s = 90;
    else if (name.startsWith(n) || en.startsWith(n)) s = 70;
    else if (it._s.includes(n)) s = 50;
    else {
      // all tokens present (e.g. "civil eng")
      const toks = q.toLowerCase().split(/\s+/).filter(Boolean).map(norm);
      if (toks.length > 1 && toks.every(tk => it._s.includes(tk))) s = 40;
    }
    if (!s) continue;
    if (it.kind === 'b') s += 8; else if (it.kind === 'p' || it.kind === 'sight') s += 4;
    if (myLL) s -= Math.min(6, dist(myLL, it.ll) / 1000);
    out.push([s, it]);
  }
  // collapse duplicate names (e.g. many "7-11 bus stop")
  const seen = new Set();
  return out.sort((a,b) => b[0]-a[0]).map(x => x[1]).filter(it => { const k = it.kind + it.zh; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 12);
}
function renderResults(q) {
  const ul = $('#results'); resList = search(q); resIdx = -1;
  if (!q.trim()) { ul.hidden = true; return; }
  ul.innerHTML = resList.length ? resList.map((it, i) => {
    const k = it._k || it.kind, sub = [it.code, alt(it), t('kind_' + (it.kind === 'p' ? 'p' : it.kind))].filter(Boolean).join(' · ');
    return `<li role="option" data-i="${i}"><span class="dot" style="background:${KIND[k].hex}">${it.kind==='b' ? (it.code ? it.code[0] : '◆') : KIND[k].icon}</span><span><div class="t">${esc(nm(it))}</div><div class="s">${esc(sub)}</div></span></li>`;
  }).join('') : `<li class="empty">${esc(t('noResults'))}</li>`;
  ul.hidden = false;
  ul.querySelectorAll('li[data-i]').forEach(li => li.onclick = () => pick(+li.dataset.i));
}
function pick(i) { const it = resList[i]; if (!it) return; $('#results').hidden = true; $('#q').blur(); select(it); }

/* ---------- selection & detail sheet ---------- */
function nearest(ll, pred, n) { return ITEMS.filter(pred).map(it => [dist(ll, it.ll), it]).sort((a,b) => a[0]-b[0]).slice(0, n); }
const gmaps = (ll, mode) => `https://www.google.com/maps/dir/?api=1&destination=${ll[0]},${ll[1]}&travelmode=${mode}`;

function select(it, { fly = true, push = true } = {}) {
  current = it;
  if (hlMarker) map.removeLayer(hlMarker);
  const k = it._k || it.kind;
  hlMarker = L.marker(it.ll, { icon: L.divIcon({ className: '', html: `<div class="pin hl" style="background:${KIND[k].hex}"><span>${it.kind==='b' ? '●' : esc(KIND[k].icon)}</span></div>`, iconSize: [30,30], iconAnchor: [15,30] }), zIndexOffset: 1000 }).addTo(map);
  if (fly) {
    const z = Math.max(map.getZoom(), 18);
    const px = map.project(it.ll, z); if (innerWidth < 860) px.y += innerHeight * 0.2;
    map.flyTo(map.unproject(px, z), z, { duration: .6 });
  }
  if (push) setHash(it.id);
  renderSheet();
}

function renderSheet() {
  const it = current; if (!it) return;
  const k = it._k || it.kind, el = $('#sheetBody');
  const tags = [];
  if (it.code) tags.push(`${t('code')} ${it.code}`);
  if (it.campus) tags.push(lang === 'en' ? it.campus.en : it.campus.zh);
  if (it.kind === 'p') {
    if (it.car) tags.push(`${t('car')} · ${t('spaces', it.car)}`);
    if (it.moto) tags.push(`${t('moto')} · ${t('spaces', it.moto)}`);
  }
  if (myLL) tags.push(t('fromYou', fmtD(dist(myLL, it.ll))));
  const warn = it.kind === 'p' ? `<span class="tag warn">${esc(t(it.access))}</span>` : it.ped ? `<span class="tag warn">${esc(t('pedOnly'))}</span>` : it.pay ? `<span class="tag warn">${esc(t('payEntrance'))}</span>` : '';

  let html = `<h2>${esc(nm(it))}</h2>${alt(it) ? `<p class="sub">${esc(alt(it))}</p>` : ''}
    <div class="tags">${tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}${warn}</div>
    <div class="actions">
      <a class="act primary" href="${gmaps(it.ll,'walking')}" target="_blank" rel="noopener"><b>🚶</b>${esc(t('walk'))}</a>
      <a class="act" href="${gmaps(it.kind==='b' ? bestCarTarget(it).ll : it.ll,'driving')}" target="_blank" rel="noopener"><b>🚗</b>${esc(t('drive'))}</a>
      <button class="act" id="shareBtn"><b>↗</b>${esc(t('share'))}</button>
    </div>`;

  if (it.kind === 'b' || it.kind === 'sight') {
    // Cars: always lead with the nearest pay entrance (usable by visitors), then the closest permit lots.
    const pk = vehicle === 'car'
      ? [...nearest(it.ll, x => x.kind === 'exit' && x.pay && x.car, 1), ...nearest(it.ll, x => x.kind === 'p' && x.car, 3)]
      : nearest(it.ll, x => x.kind === 'p' && x.moto, 4);
    html += `<h3 style="display:flex;justify-content:space-between;align-items:center">${esc(t('nearPark'))}
      <span class="seg"><button data-v="car" aria-pressed="${vehicle==='car'}">${esc(t('car'))}</button><button data-v="moto" aria-pressed="${vehicle==='moto'}">${esc(t('moto'))}</button></span></h3>
      <ul class="near">${pk.map(([d, p]) => row(p, d, p.kind === 'exit' ? t('payEntrance') : `${t('spaces', vehicle==='car' ? p.car : p.moto)} · ${t(p.access)}`)).join('')}</ul>`;
    if (vehicle === 'car') html += `<div class="note">${esc(t('visitorNote'))}</div>`;
    const gates = nearest(it.ll, x => x.kind === 'exit' && !x.pay, 2);
    html += `<h3>${esc(t('nearGate'))}</h3><ul class="near">${gates.map(([d,x]) => row(x, d)).join('')}</ul>`;
    const bus = nearest(it.ll, x => x.kind === 'bus', 2);
    html += `<h3>${esc(t('nearBus'))}</h3><ul class="near">${bus.map(([d,x]) => row(x, d)).join('')}</ul>`;
  } else if (it.kind === 'p' || it.kind === 'exit') {
    const bl = nearest(it.ll, x => x.kind === 'b' && !!x.code, 4);
    html += `<h3>${esc(t('buildings'))}</h3><ul class="near">${bl.map(([d,x]) => row(x, d)).join('')}</ul>`;
    if (it.kind === 'p' && it.access === 'permit') html += `<div class="note">${esc(t('visitorNote'))}</div>`;
  }
  html += `<p class="sub" style="margin-top:14px;font-size:11.5px">${esc(t('dataNote', D.updated))}</p>`;
  el.innerHTML = html;

  el.querySelectorAll('.near li').forEach(li => li.onclick = () => select(BY_ID.get(li.dataset.id)));
  el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { vehicle = b.dataset.v; store.set('vehicle', vehicle); renderSheet(); });
  $('#shareBtn').onclick = share;
  $('#sheet').hidden = false; document.body.classList.add('sheet-open');
}
function row(x, d, extra) {
  const k = x._k || x.kind, sub = [extra, `${fmtD(d)} · ${t('min', walkMin(d))}`].filter(Boolean).join(' · ');
  return `<li data-id="${esc(x.id)}"><span class="ic" style="background:${KIND[k].hex}">${x.kind==='b' ? '◆' : esc(KIND[k].icon)}</span><span class="nm"><div>${esc(nm(x))}</div><div>${esc(sub)}</div></span></li>`;
}
// For "Drive" on a building: send visitors to the nearest pay-parking entrance, not the (permit-only) building itself.
function bestCarTarget(b) { const n = nearest(b.ll, x => x.kind === 'exit' && x.pay && x.car, 1)[0]; return n && n[0] < 900 ? n[1] : b; }

async function share() {
  const base = /^https?:/.test(location.href) ? location.href.split('#')[0] : 'https://hanamichisakuragiking.github.io/ncku-map/';
  const url = base + '#' + encodeURIComponent(current.id);
  const title = nm(current);
  try { if (navigator.share) { await navigator.share({ title, url }); return; } } catch { return; }
  try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch { prompt('URL', url); }
}
function closeSheet() { $('#sheet').hidden = true; document.body.classList.remove('sheet-open'); if (hlMarker) map.removeLayer(hlMarker); current = null; setHash(''); }

/* ---------- location ---------- */
function locate() {
  if (!navigator.geolocation) return toast(t('locErr'));
  $('#locBtn').classList.add('on');
  navigator.geolocation.getCurrentPosition(p => {
    myLL = [p.coords.latitude, p.coords.longitude];
    if (meMarker) meMarker.setLatLng(myLL); else meMarker = L.marker(myLL, { icon: L.divIcon({ className: '', html: '<div class="me"></div>', iconSize: [16,16], iconAnchor: [8,8] }), interactive: false }).addTo(map);
    map.flyTo(myLL, Math.max(map.getZoom(), 17), { duration: .6 });
    if (current) renderSheet();
  }, () => { $('#locBtn').classList.remove('on'); toast(t('locErr')); }, { enableHighAccuracy: true, timeout: 10000 });
}

/* ---------- visitor guide ---------- */
const GUIDE = {
  en: `<h2>Visiting NCKU</h2><p>National Cheng Kung University's main campuses sit right behind <b>Tainan Railway Station</b> in East District, Tainan. Search any building, department or code above — each place shows the nearest parking, gate and bus stop.</p>
  <h3>Getting here</h3><ul>
  <li><b>By train:</b> Leave Tainan Station by the rear (east) exit — Daxue Rd. leads straight to the Kuang-Fu campus gate, about 5 minutes on foot.</li>
  <li><b>By High Speed Rail:</b> From THSR Tainan, take the TRA Shalun Line to Tainan Station, then walk as above.</li>
  <li><b>By bus:</b> City bus stops ring the campus on Shengli, Xiaodong, Changrong and Linsen Rd. Tap the "Bus stops" layer.</li>
  <li><b>By car:</b> Most on-campus lots need an NCKU permit. Use a <b>P$ pay-parking entrance</b> (Li-Hsing / Dongfeng Rd., Cheng-Hsing / Xiaodong Rd.) or the hospital car park. "Drive" on a building routes you to the nearest pay entrance.</li></ul>
  <h3>Campuses</h3><p>Kuang-Fu (A, admin & liberal arts) · Cheng-Kung (B, science & engineering, main library) · Cheng-Hsing (C, medicine) · Tzu-Chiang (D, EE/ME/aero) · Li-Hsing (E, hospital, social sciences) · Ching-Yeh (F) · Sheng-Li (G, dorms, Academy Hotel) · Dong-Ning (L, guest houses).</p>
  <h3>Building codes</h3><p>Rooms are often written like <b>B502-12</b>: the letter is the campus and the number the building. Type the code (e.g. <i>B502</i>) to jump there.</p>
  <h3>Help</h3><p>Campus police (駐警隊) are marked on the map. Emergency kiosks (SOS) connect you to them directly.</p>`,
  zh: `<h2>成大訪客指南</h2><p>成功大學主要校區位於<b>臺南火車站</b>後站旁（臺南市東區）。在上方輸入建築、系所或代碼，每個地點都會顯示最近的停車場、校門與公車站。</p>
  <h3>交通方式</h3><ul>
  <li><b>火車：</b>臺南火車站後站出口沿大學路直行，約 5 分鐘即達光復校區校門。</li>
  <li><b>高鐵：</b>高鐵臺南站轉乘臺鐵沙崙線至臺南站，再步行前往。</li>
  <li><b>公車：</b>勝利路、小東路、長榮路、林森路皆有公車站，可開啟「公車站」圖層。</li>
  <li><b>開車：</b>校內多數停車場需本校停車證。請使用 <b>P$ 收費停車場入口</b>（力行校區東豐路、成杏校區小東路）或成大醫院停車場。點建築的「開車」會導航至最近的收費入口。</li></ul>
  <h3>校區</h3><p>光復（A，行政／文學院）· 成功（B，理工、總圖）· 成杏（C，醫學院）· 自強（D，電機／機械／航太）· 力行（E，醫院、社科院）· 敬業（F）· 勝利（G，宿舍、太子文旅）· 東寧（L，招待所）。</p>
  <h3>建築代碼</h3><p>教室常寫作 <b>B502-12</b>：字母為校區、數字為建築。直接輸入代碼（如 <i>B502</i>）即可定位。</p>
  <h3>求助</h3><p>地圖上標示駐警隊位置；緊急求救亭（SOS）可直接連線駐警隊。</p>`
};
function openGuide() { const d = $('#guide'); d.innerHTML = `<div class="gin"><button class="icon-btn x" aria-label="Close">✕</button>${GUIDE[lang]}</div>`; d.querySelector('.x').onclick = () => d.close(); d.showModal(); }

/* ---------- language ---------- */
function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  $('#lang').textContent = lang === 'zh' ? 'EN' : '中文';
  document.querySelectorAll('[data-i18n-ph]').forEach(e => e.placeholder = t(e.dataset.i18nPh));
  document.querySelectorAll('[data-i18n-title]').forEach(e => { e.title = t(e.dataset.i18nTitle); e.setAttribute('aria-label', e.title); });
  renderChips(); refreshLabels(); if (current) renderSheet();
  if ($('#q').value) renderResults($('#q').value);
}

/* ---------- boot ---------- */
async function boot() {
  D = await loadData(); buildItems(); initMap(); applyLang();
  const q = $('#q');
  q.addEventListener('input', () => { $('#clearQ').hidden = !q.value; renderResults(q.value); });
  q.addEventListener('keydown', e => {
    const lis = [...document.querySelectorAll('#results li[data-i]')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); resIdx = Math.max(0, Math.min(lis.length-1, resIdx + (e.key === 'ArrowDown' ? 1 : -1))); lis.forEach((l,i) => l.setAttribute('aria-selected', i === resIdx)); }
    else if (e.key === 'Enter') pick(resIdx < 0 ? 0 : resIdx);
    else if (e.key === 'Escape') { $('#results').hidden = true; q.blur(); }
  });
  q.addEventListener('focus', () => q.value && renderResults(q.value));
  $('#clearQ').onclick = () => { q.value = ''; $('#clearQ').hidden = true; $('#results').hidden = true; q.focus(); };
  $('#lang').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; store.set('lang', lang); applyLang(); };
  $('#closeSheet').onclick = closeSheet;
  $('#locBtn').onclick = locate;
  $('#guideBtn').onclick = openGuide;
  document.querySelector('.grab').onclick = () => $('#sheet').classList.toggle('expanded');
  map.on('click', () => { $('#results').hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); } });

  const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)).trim(); if (!id) return; const it = BY_ID.get(id) || ITEMS.find(i => i.code === id.toUpperCase()); if (it) select(it, { push: false }); };
  addEventListener('hashchange', fromHash); fromHash();
  if (!store.get('seenGuide') && !location.hash) { store.set('seenGuide', 1); openGuide(); }

  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.__NCKU_DATA__) navigator.serviceWorker.register('sw.js').catch(() => {});
}
boot();
})();
