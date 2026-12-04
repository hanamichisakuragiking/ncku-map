/* NCKU 3D Campus Map & Tours.
 * MapLibre GL + NCKU's own building footprints (extruded by real floor counts) + guided tours.
 * Data: public NCKU GIS (db.nckumap.ncku.edu.tw) snapshots in /data. */
{
'use strict';
// Cache-busting: deploy stamps ?v=<commit> on the script tag; reuse it for data files
const VER = ((document.currentScript && document.currentScript.src) || '').match(/[?&]v=([^&]+)/)?.[1] || '';

/* ---------------- i18n ---------------- */
const T = {
  en: {
    brand:'NCKU Campus', brandSub:'3D Map & Tours', tPlaces:'Places', tTours:'Tours', tSearch:'Search', tDirections:'Directions', tSettings:'Settings',
    explore:'Explore NCKU', buildings:'Buildings', allCampuses:'Tainan campuses', otherCampuses:'Other campuses', parking:'Parking', carPark:'Car parking', motoPark:'Scooter parking',
    payEntrance:'Pay-parking entrances', gates:'Gates', bus:'Bus stops', food:'Food & shops', sights:'Landmarks', safety:'Safety (AED · SOS · police)', atm:'ATM & banks',
    items:n=>`${n} places`, copyLoc:'Copy location', getDir:'Get directions', copied:'Copied', walk:'Walk', drive:'Drive', transit:'Transit',
    nearPark:'Nearest parking', nearGate:'Closest gates', nearBus:'Bus stops nearby', nearBldg:'Buildings nearby', car:'Car', moto:'Scooter',
    spaces:n=>`${n} spaces`, min:m=>`${m} min walk`, permit:'NCKU permit required', resident:'Residents only', other:'Restricted', payE:'Pay entrance · visitors OK',
    floors:n=>`${n} floors`, code:'Building', visitorNote:'Most on-campus lots are for NCKU permit holders. Visitors driving in should use a pay entrance (P$) or the hospital car park.',
    searchPh:'Building, department, code (B502)…', noResults:'No matches. Try a department, nickname or building code.', recent:'Popular',
    tourIntro:'Guided tours fly you around campus stop by stop. Tap a numbered stop or use Next.', start:'Start tour', stops:n=>`${n} stops`, km:k=>`≈ ${k} km walk`,
    next:'Next', prev:'Back', auto:'Auto-play', stopOf:(a,b)=>`Stop ${a} of ${b}`, endTour:'End tour', finished:'Tour complete — thanks for visiting!',
    from:'From', to:'To', myLoc:'My location', station:'Tainan Railway Station (rear exit)', hotel:'Academy Hotel (on campus)', choose:'Choose a place…',
    straight:'straight-line distance', openGM:'Open in Google Maps', dirNote:'Times are estimates along a straight line ×1.3. Use Google Maps for turn-by-turn.',
    parkFor:'Where to park for this place', language:'Language', basemap:'Base map', streets:'Streets', light:'Light', satellite:'Satellite',
    b3d:'3D NCKU buildings', city3d:'3D city buildings', labels:'Building labels', layers:'Points on map', guide:'Visitor guide', openGuide:'Open visitor guide',
    data:d=>`Data: NCKU GIS snapshot ${d}. Building heights from NCKU floor records.`, locErr:'Could not get your location.', theme:'Appearance', auto:'System', themeLight:'Light', themeDark:'Dark', sysLangIs:l=>`Your device language: ${l}`, readAloud:'Read aloud', swap:'Swap', routing:'Finding a walking route…', noRoute:'Sorry — no walking route found between these two places.', minWalk:m=>`${m} min walk`, routeNote:'Walking route along campus paths and sidewalks (OpenStreetMap). Times assume an average walking pace; some gates may close at night.', disclaimerT:'Disclaimer', disclaimer:'This map is provided for reference only. Building, parking and other information is compiled from NCKU’s public GIS data and may not reflect recent changes. If anything differs, the official NCKU campus map at nckumap.ncku.edu.tw prevails. This site does not provide individual support; for questions, please contact the relevant NCKU offices directly.', official:'Official NCKU campus map', clearIcons:n=>`Clear icons from the map (${n} layer${n>1?'s':''})`, pin:'Keep these icons on the map', unpin:'Remove these icons from the map', tempNote:'Icons show on the map while you browse this list and disappear when you go back.', pinnedNote:'These icons stay on the map. Tap the button above to remove them.', outside:'You are outside the NCKU area shown on this map.', remote:'This campus is outside the area of this map.', openRemote:'Open in Google Maps', pedOnly:'Pedestrians only',
    k_b:'Building', k_p:'Parking', k_exit:'Gate', k_bus:'Bus stop', k_food:'Food', k_shop:'Shop', k_aed:'AED', k_sight:'Landmark', k_atm:'ATM / Bank', k_sos:'Emergency kiosk', k_police:'Campus police',
    noGL:'Your browser cannot display the 3D map (WebGL is unavailable).', home:'Campus overview', tilt3d:'3D', tilt2d:'2D'
  },
  zh: {
    brand:'成大校園', brandSub:'3D 地圖與導覽', tPlaces:'地點', tTours:'導覽', tSearch:'搜尋', tDirections:'路線', tSettings:'設定',
    explore:'探索成大', buildings:'建築', allCampuses:'臺南校區', otherCampuses:'其他校區', parking:'停車', carPark:'汽車停車', motoPark:'機車停車',
    payEntrance:'收費停車場入口', gates:'校門', bus:'公車站', food:'餐飲商店', sights:'景點', safety:'安全（AED・求救亭・駐警）', atm:'ATM／銀行',
    items:n=>`${n} 個地點`, copyLoc:'複製位置', getDir:'規劃路線', copied:'已複製', walk:'步行', drive:'開車', transit:'大眾運輸',
    nearPark:'最近停車場', nearGate:'最近校門', nearBus:'附近公車站', nearBldg:'附近建築', car:'汽車', moto:'機車',
    spaces:n=>`${n} 格`, min:m=>`步行 ${m} 分鐘`, permit:'需本校停車證', resident:'僅限住宿生', other:'管制', payE:'收費入口・訪客可停',
    floors:n=>`${n} 層樓`, code:'建築代碼', visitorNote:'校內多數停車場僅供持本校停車證者使用。開車來訪請使用收費停車場入口（P$）或成大醫院停車場。',
    searchPh:'建築、系所、代碼（如 B502）…', noResults:'找不到符合項目，可試試系所、簡稱或建築代碼。', recent:'熱門',
    tourIntro:'導覽會帶你逐站飛越校園，點選編號或按「下一站」。', start:'開始導覽', stops:n=>`${n} 站`, km:k=>`步行約 ${k} 公里`,
    next:'下一站', prev:'上一站', auto:'自動播放', stopOf:(a,b)=>`第 ${a} / ${b} 站`, endTour:'結束導覽', finished:'導覽結束，歡迎再來！',
    from:'起點', to:'終點', myLoc:'我的位置', station:'臺南火車站（後站）', hotel:'太子文旅（校內）', choose:'選擇地點…',
    straight:'直線距離', openGM:'以 Google 地圖開啟', dirNote:'時間以直線距離 ×1.3 估算，詳細路線請用 Google 地圖。',
    parkFor:'到此地點的停車建議', language:'語言', basemap:'底圖', streets:'街道', light:'淺色', satellite:'衛星',
    b3d:'成大 3D 建築', city3d:'市區 3D 建築', labels:'建築名稱', layers:'地圖上的點位', guide:'訪客指南', openGuide:'開啟訪客指南',
    data:d=>`資料：成大地理資訊系統 ${d} 快照；建築高度依校方樓層資料。`, locErr:'無法取得你的位置。', theme:'外觀', auto:'跟隨系統', themeLight:'淺色', themeDark:'深色', sysLangIs:l=>`裝置語言：${l}`, readAloud:'語音導覽', swap:'對調', routing:'正在規劃步行路線…', noRoute:'抱歉，找不到這兩地之間的步行路線。', minWalk:m=>`步行約 ${m} 分鐘`, routeNote:'沿校園步道與人行道規劃之步行路線（OpenStreetMap 資料），時間以一般步行速度估算；部分校門夜間可能關閉。', disclaimerT:'免責聲明', disclaimer:'本地圖僅供參考。建築、停車等資訊整理自成大公開地理資訊系統，可能未即時反映最新異動；如有出入，請以成大官方校園地圖 nckumap.ncku.edu.tw 為準。本站不提供個別諮詢服務，相關問題請逕洽成大各權責單位。', official:'成大官方校園地圖', clearIcons:n=>`清除地圖上的圖示（${n} 類）`, pin:'固定在地圖上顯示', unpin:'從地圖移除這些圖示', tempNote:'瀏覽此清單時圖示會顯示在地圖上，返回後自動隱藏。', pinnedNote:'這些圖示會一直顯示在地圖上，按上方按鈕即可移除。', outside:'你目前不在本地圖的成大範圍內。', remote:'此校區不在本地圖範圍內。', openRemote:'以 Google 地圖開啟', pedOnly:'僅供行人',
    k_b:'建築', k_p:'停車場', k_exit:'校門', k_bus:'公車站', k_food:'餐飲', k_shop:'商店', k_aed:'AED', k_sight:'景點', k_atm:'ATM／銀行', k_sos:'緊急求救亭', k_police:'駐警隊',
    noGL:'你的瀏覽器無法顯示 3D 地圖（不支援 WebGL）。', home:'校園總覽', tilt3d:'3D', tilt2d:'2D'
  }
};
const store = { get(k){ try { return localStorage.getItem(k); } catch { return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch {} } };
const QS = (() => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(); } })();
// Language: ?lang= in the link > the user's choice in Settings > the device/browser language (navigator.languages[0])
const sysLang = () => /^zh/i.test((navigator.languages && navigator.languages[0]) || navigator.language || '') ? 'zh' : 'en';
let langPref = store.get('lang') || 'auto';          // 'auto' | 'zh' | 'en'
let lang = QS.get('lang') || (langPref === 'auto' ? sysLang() : langPref);
// Theme: 'auto' follows the system; 'light'/'dark' override it
let themePref = store.get('theme') || 'auto';
const applyTheme = () => { if (themePref === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = themePref; };
applyTheme();
addEventListener('languagechange', () => { if (langPref === 'auto' && !QS.get('lang')) { lang = sysLang(); applyLang(); if (tab === 'settings') viewSettings(); } });
const t = (k, ...a) => { const v = T[lang][k]; return typeof v === 'function' ? v(...a) : (v ?? k); };
const nm = it => lang === 'en' ? (it.en || it.zh) : (it.zh || it.en);
const alt = it => lang === 'en' ? (it.en ? it.zh : '') : (it.en || '');

const DICT = [['-',' · '],['、',', '],['光復校區','Kuang-Fu'],['成功校區','Cheng-Kung'],['成杏校區','Cheng-Hsing'],['自強校區','Tzu-Chiang'],['力行校區','Li-Hsing'],
  ['敬業校區','Ching-Yeh'],['勝利校區','Sheng-Li'],['東寧校區','Dong-Ning'],['東豐路','Dongfeng Rd.'],['勝利路','Shengli Rd.'],['小東路','Xiaodong Rd.'],['長榮路','Changrong Rd.'],
  ['大學路','Daxue Rd.'],['林森路','Linsen Rd.'],['前鋒路','Qianfeng Rd.'],['東寧路','Dongning Rd.'],['汽機車收費停車場出入門口','car & scooter pay-parking entrance'],
  ['汽車收費停車場出入門口','car pay-parking entrance'],['機車收費停車場出入門口','scooter pay-parking entrance'],['汽機車出入門口','car & scooter entrance'],
  ['機踏車停車場出入門口','scooter/bike parking entrance'],['汽車停車場出入門口','car park entrance'],['機車停車場出入門口','scooter parking entrance'],['機車出入門口','scooter entrance'],
  ['腳踏車出入門口','bicycle entrance'],['醫院大門口','hospital main gate'],['大門口','main gate'],['校門口','gate'],['(僅供人進出入)',' (pedestrians only)'],['小門口','side gate'],
  ['號公車站牌',' bus stop'],['公車站牌',' bus stop'],['台江線',' Taijiang Line']];
const toEn = s => { let o = s; for (const [a,b] of DICT) o = o.split(a).join(b); return o.replace(/\s+/g,' ').trim(); };

/* ---------------- helpers ---------------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rad = x => x * Math.PI / 180;
const dist = (a, b) => { const h = Math.sin(rad(b[0]-a[0])/2)**2 + Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(rad(b[1]-a[1])/2)**2; return 12742000*Math.asin(Math.sqrt(h)); };
const fmtD = m => m < 1000 ? `${Math.round(m/10)*10} m` : `${(m/1000).toFixed(1)} km`;
const walkMin = m => Math.max(1, Math.round(m * 1.3 / 75));
const norm = s => String(s||'').toLowerCase().normalize('NFKC').replace(/臺/g,'台').replace(/[\s.\-_,·|｜()（）]/g,'');
const toast = msg => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.append(d); setTimeout(() => d.remove(), 1700); };
const isMobile = () => innerWidth <= 760;
const KIND = { b:['#7a1f2b',''], pcar:['#1f6feb','P'], pmoto:['#0e9f6e','M'], pay:['#b45309','P$'], exit:['#6b4fbb','G'], bus:['#d97706','B'], food:['#c2410c','F'],
  shop:['#c2410c','S'], aed:['#dc2626','+'], sight:['#0f766e','★'], atm:['#475569','$'], sos:['#be123c','!'], police:['#1e3a8a','P'] };
const LL = it => [it.ll[1], it.ll[0]]; // [lng,lat] for MapLibre

/* ---------------- data ---------------- */
let D, FP, DESC, GR, ITEMS = [], BY_ID = new Map(), CAMPUS = {};
async function loadData() {
  if (window.__NCKU_DATA__) return window.__NCKU_DATA__;
  const g = p => fetch(VER ? `${p}?v=${VER}` : p).then(r => r.json());
  const [places, footprints, desc, ground] = await Promise.all([g('data/places.json'), g('data/footprints.json'), g('data/descriptions.json'), g('data/ground.json').catch(() => null)]);
  return { places, footprints, desc, ground };
}
function buildItems() {
  D.campus.forEach(c => CAMPUS[c[0]] = { zh: c[1], en: c[2] });
  const add = it => { if (it.ll && it.ll[0] != null) { ITEMS.push(it); BY_ID.set(it.id, it); } };
  D.b.forEach(([id, code, zh, en, kw, la, lo]) => add({ kind:'b', id, code, zh, en, kw, ll:[la,lo], campus: id[0] }));
  D.p.forEach(([zh, en, car, moto, access, la, lo], i) => add({ kind:'p', id:'P'+i, zh, en, car, moto, access, ll:[la,lo], _k: car ? 'pcar' : 'pmoto' }));
  D.exit.forEach(([zh, la, lo], i) => { const pay = /收費/.test(zh); add({ kind:'exit', id:'X'+i, zh, en: toEn(zh), ll:[la,lo], pay, ped: /僅供人/.test(zh), car: /汽/.test(zh), _k: pay ? 'pay' : 'exit' }); });
  for (const k of ['bus','aed','shop','food','atm','sight','sos','police'])
    (D[k]||[]).forEach((r, i) => { const four = r.length === 4; add({ kind:k, id:k+i, zh:r[0], en: four ? r[1] : (k==='bus' ? toEn(r[0]) : ''), ll: four ? [r[2],r[3]] : [r[1],r[2]], _k:k }); });
  ITEMS.forEach(it => { it._k = it._k || it.kind; it._s = norm([it.zh, it.en, it.code, it.id, it.kw].join(' ')); });
  // floors from footprints
  const fl = {}; FP.f.forEach(([id, f]) => { if (f) fl[id] = Math.max(fl[id]||0, f); });
  ITEMS.forEach(it => { if (it.kind === 'b' && fl[it.id]) it.floors = fl[it.id]; });
}
function footprintGeoJSON() {
  const [oLat, oLng] = FP.origin, feats = [];
  FP.f.forEach(([id, floors, d], i) => {
    let la = 0, lo = 0; const ring = [];
    for (let k = 0; k < d.length; k += 2) { la += d[k]; lo += d[k+1]; ring.push([oLng + lo/1e5, oLat + la/1e5]); }
    ring.push(ring[0]);
    const it = BY_ID.get(id);
    feats.push({ type:'Feature', id: i, properties: { bid: id, h: floors ? floors * 3.8 : 5, named: it ? 1 : 0 }, geometry: { type:'Polygon', coordinates: [ring] } });
  });
  return { type:'FeatureCollection', features: feats };
}
const FID = new Map(); // bid -> [feature ids]
function decode(d, origin, close) {
  let la = 0, lo = 0; const out = [];
  for (let k = 0; k < d.length; k += 2) { la += d[k]; lo += d[k+1]; out.push([origin[1] + lo/1e5, origin[0] + la/1e5]); }
  if (close) out.push(out[0]); return out;
}
// NCKU's own ground layers: always available, so the campus still reads as a map when basemap tiles can't load
function groundGeoJSON() {
  if (!GR) return { type:'FeatureCollection', features:[] };
  const o = GR.origin, F = [], poly = (cls, d, props = {}) => F.push({ type:'Feature', properties:{ cls, ...props }, geometry:{ type:'Polygon', coordinates:[decode(d, o, true)] } });
  GR.campus.forEach(([id, d]) => poly('campus', d, { id }));
  GR.green.forEach(d => poly('green', d)); GR.sport.forEach(d => poly('sport', d)); GR.water.forEach(d => poly('water', d)); GR.road.forEach(d => poly('road', d));
  GR.roadline.forEach(([name, d]) => F.push({ type:'Feature', properties:{ cls:'roadline', name }, geometry:{ type:'LineString', coordinates: decode(d, o, false) } }));
  return { type:'FeatureCollection', features: F };
}
let baseOk = true;

/* ---------------- map ---------------- */
const STYLE_URL = { streets:'https://tiles.openfreemap.org/styles/liberty', light:'https://tiles.openfreemap.org/styles/positron' };
const GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
const SAT = { version:8, glyphs: GLYPHS, sources:{ sat:{ type:'raster', tileSize:256, maxzoom:19, attribution:'Imagery © Esri, Maxar, Earthstar Geographics',
  tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'] } }, layers:[{ id:'sat', type:'raster', source:'sat' }] };
const FALLBACK = { version:8, glyphs: GLYPHS, sources:{}, layers:[{ id:'bg', type:'background', paint:{ 'background-color':'#e4e1da' } }] };
// Layers shown only while a category is being browsed (not saved)
let tempLayers = [];
const pinnedCount = () => Object.values(settings.layers).filter(Boolean).length;
const layerOn = k => !!settings.layers[k] || tempLayers.includes(k);
function setTemp(keys) { const a = keys.slice().sort().join(), b = tempLayers.slice().sort().join(); tempLayers = keys; if (a !== b && map) refreshMarkers(); }
let map, settings = Object.assign({ base:'streets', b3d:true, city3d:false, labels:true, layers:{ pay:true } }, (() => { try { return JSON.parse(store.get('settings3d_v3')) || {}; } catch { return {}; } })());
const saveSettings = () => store.set('settings3d_v3', JSON.stringify(settings));
const HOME = { center:[120.2195, 22.9985], zoom:16.4, pitch:58, bearing:-18 };
// Visitors stay in the NCKU neighbourhood (Tainan campuses + surrounding streets, incl. Tainan Station)
const BOUNDS = [[120.2095, 22.9880], [120.2285, 23.0065]], MIN_ZOOM = 15.2;
// Area shown clearly; everything outside is faded by a mask so the horizon doesn't reveal the rest of the city
const VIEW = [[120.2105, 22.9895], [120.2275, 23.0055]];
const inArea = ll => ll[1] >= BOUNDS[0][0] && ll[1] <= BOUNDS[1][0] && ll[0] >= BOUNDS[0][1] && ll[0] <= BOUNDS[1][1];

async function styleFor(base) {
  if (base === 'satellite') { baseOk = true; return SAT; }
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(STYLE_URL[base], { signal: ctl.signal }); clearTimeout(tm);
    if (!r.ok) throw 0; baseOk = true; return await r.json();
  } catch { baseOk = false; return FALLBACK; }
}

function addOverlays() {
  const st = map.getStyle();
  // Only NCKU buildings are 3D: hide the basemap's own (OSM) 3D buildings, which overlapped ours
  for (const l of st.layers) if (l.type === 'fill-extrusion' && !l.id.startsWith('ncku')) map.setLayoutProperty(l.id, 'visibility', settings.city3d ? 'visible' : 'none');
  // NCKU ground layers go *under* the basemap's text labels so street/place names stay readable
  const before = st.layers.find(l => l.type === 'symbol')?.id;
  const add = (layer, under = true) => map.addLayer(layer, under ? before : undefined);
  map.addSource('ground', { type:'geojson', data: groundGeoJSON() });
  const sat = settings.base === 'satellite', is = c => ['==',['get','cls'],c];
  // Opaque campus ground hides basemap building outlines inside campus (no ghost/offset duplicates)
  add({ id:'g-campus', type:'fill', source:'ground', filter: is('campus'), paint:{ 'fill-color':'#f4eee6', 'fill-opacity': sat ? 0 : 1 } });
  if (!sat) {
    add({ id:'g-green', type:'fill', source:'ground', filter: is('green'), paint:{ 'fill-color':'#cfe3b8' } });
    add({ id:'g-sport', type:'fill', source:'ground', filter: is('sport'), paint:{ 'fill-color':'#b9d99a', 'fill-outline-color':'#8fb873' } });
    add({ id:'g-water', type:'fill', source:'ground', filter: is('water'), paint:{ 'fill-color':'#9ccbe8' } });
    if (!baseOk) add({ id:'g-roadline', type:'line', source:'ground', filter: is('roadline'), layout:{ 'line-cap':'round', 'line-join':'round' }, paint:{ 'line-color':'#ffffff', 'line-width':['interpolate',['exponential',2],['zoom'],14,6,18,48] } });
    add({ id:'g-road', type:'fill', source:'ground', filter: is('road'), paint:{ 'fill-color':'#ffffff' } });
  }
  // Solid campus boundary frame
  add({ id:'g-campus-casing', type:'line', source:'ground', filter: is('campus'), layout:{ 'line-join':'round' }, paint:{ 'line-color':'#ffffff', 'line-width':['interpolate',['linear'],['zoom'],14,3,18,7], 'line-opacity': sat ? .9 : .7 } });
  add({ id:'g-campus-line', type:'line', source:'ground', filter: is('campus'), layout:{ 'line-join':'round' }, paint:{ 'line-color':'#7a1f2b', 'line-width':['interpolate',['linear'],['zoom'],14,1.5,18,3.5], 'line-opacity':.95 } });
  const [[w, so], [e, n]] = VIEW;
  map.addSource('mask', { type:'geojson', data:{ type:'Feature', properties:{}, geometry:{ type:'Polygon', coordinates:[
    [[-180,-85],[180,-85],[180,85],[-180,85],[-180,-85]], [[w,so],[w,n],[e,n],[e,so],[w,so]] ] } } });
  map.addLayer({ id:'outside-mask', type:'fill', source:'mask', paint:{ 'fill-color': sat ? '#1c1c1f' : '#ebe7e1', 'fill-opacity': .96 } });
  map.addLayer({ id:'outside-edge', type:'line', source:'mask', paint:{ 'line-color':'#ffffff', 'line-width':10, 'line-blur':8, 'line-opacity':.9 } });
  if (!map.getSource('ncku')) map.addSource('ncku', { type:'geojson', data: footprintGeoJSON() });
  map.addLayer({ id:'ncku-3d', type:'fill-extrusion', source:'ncku', layout:{ visibility: settings.b3d ? 'visible' : 'none' }, paint:{
    'fill-extrusion-color':['case',['boolean',['feature-state','sel'],false],'#7a1f2b',['boolean',['feature-state','hover'],false],'#d98f7e',['==',['get','named'],1],'#ecd9c6','#e3dbd2'],
    'fill-extrusion-height':['interpolate',['linear'],['zoom'],14,0,15.5,['get','h']],
    'fill-extrusion-base':0, 'fill-extrusion-opacity':.95, 'fill-extrusion-vertical-gradient':true } });
  map.addLayer({ id:'ncku-flat', type:'fill', source:'ncku', layout:{ visibility: settings.b3d ? 'none' : 'visible' }, paint:{
    'fill-color':['case',['boolean',['feature-state','sel'],false],'#7a1f2b','#e2c4ad'], 'fill-outline-color':'#9a6b5b', 'fill-opacity':.9 } });
  map.addSource('route', { type:'geojson', data:{ type:'FeatureCollection', features:[] } });
  map.addLayer({ id:'route-casing', type:'line', source:'route', paint:{ 'line-color':'#fff', 'line-width':['interpolate',['linear'],['zoom'],15,6,19,12], 'line-opacity':.95 }, layout:{ 'line-cap':'round', 'line-join':'round' } });
  map.addLayer({ id:'route', type:'line', source:'route', paint:{ 'line-color':'#1f6feb', 'line-width':['interpolate',['linear'],['zoom'],15,3,19,7] }, layout:{ 'line-cap':'round', 'line-join':'round' } });
  FID.clear(); footprintGeoJSON().features.forEach(f => { const a = FID.get(f.properties.bid) || []; a.push(f.id); FID.set(f.properties.bid, a); });
  if (selected && selected.kind === 'b') setSel(selected.id, true);
  if (tour) drawTourRoute();
}

let hoverB = null, selB = null;
function setState(bid, key, on) { (FID.get(bid) || []).forEach(id => map.setFeatureState({ source:'ncku', id }, { [key]: on })); }
function setSel(bid, on) { if (map.getSource('ncku')) setState(bid, 'sel', on); }

async function initMap() {
  const cam = readCamera();
  map = new maplibregl.Map({ container:'map', style: await styleFor(settings.base), center: cam.center, zoom: cam.zoom, pitch: cam.pitch, bearing: cam.bearing,
    maxPitch: 75, maxBounds: boundsFor(), minZoom: MIN_ZOOM, renderWorldCopies: false, attributionControl:{ compact:true }, hash:false, localIdeographFontFamily:"'Noto Sans TC','PingFang TC','Microsoft JhengHei',sans-serif" });
  map.on('style.load', addOverlays);
  map.setPadding(pad());
  if (!QS.get('lat')) map.jumpTo({ center: HOME.center }); // re-centre with panel-aware padding
  map.on('load', () => { $('#loading').classList.add('done'); refreshMarkers(); });
  addEventListener('resize', () => applyViewport(false));
  setTimeout(() => $('#loading').classList.add('done'), 8000);
  map.on('mousemove', 'ncku-3d', e => { const b = e.features[0]?.properties.bid; if (b !== hoverB) { if (hoverB) setState(hoverB,'hover',false); hoverB = b; if (b) setState(b,'hover',true); } map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'ncku-3d', () => { if (hoverB) setState(hoverB,'hover',false); hoverB = null; map.getCanvas().style.cursor = ''; });
  const clickB = e => { const b = e.features[0]?.properties.bid; const it = BY_ID.get(b); if (it) { openPlace(it); } else if (b) toast(b); };
  map.on('click', 'ncku-3d', clickB); map.on('click', 'ncku-flat', clickB);
  map.on('moveend', writeCamera);
  map.on('moveend', refreshLabels);
  map.on('rotate', () => { $('#needle').style.transform = `rotate(${-map.getBearing()}deg)`; });
  map.on('pitchend', () => { $('#tiltLbl').textContent = map.getPitch() > 10 ? t('tilt2d') : t('tilt3d'); });
  $('#zin').onclick = () => map.zoomIn(); $('#zout').onclick = () => map.zoomOut();
  $('#north').onclick = () => map.easeTo({ bearing:0 });
  $('#tilt').onclick = () => map.easeTo({ pitch: map.getPitch() > 10 ? 0 : 60, duration: 700 });
  $('#loc').onclick = locate;
  $('#home').onclick = e => { e.preventDefault(); map.flyTo({ ...HOME, padding: pad() }); };
}
const collapsed = () => document.body.classList.contains('pcollapsed');
const pad = () => isMobile() ? { bottom: innerHeight * .44, top: 60, left: 0, right: 0 } : { right: collapsed() ? 40 : 410, left: 60, top: 40, bottom: 40 };
// Let the camera centre slide far enough that campus edges can be panned out from under the panel / bottom sheet
function boundsFor() {
  const [[w, so], [e, n]] = BOUNDS;
  if (isMobile()) return [[w, so - 0.008], [e, n]];
  return collapsed() ? BOUNDS : [[w, so], [e + 0.014, n]];
}
// Persistent padding = the visible map area, so "centre" means centre of what the user can actually see
function applyViewport(recentre) {
  if (!map) return;
  map.setMaxBounds(boundsFor()); map.setPadding(pad());
  if (recentre) map.jumpTo({ center: map.getCenter() });
}

/* camera <-> URL (b, lat, long, p, z — same shape as Circuit/Concept3D links) */
function readCamera() {
  const n = k => { const v = parseFloat(QS.get(k)); return isFinite(v) ? v : null; };
  const lat = n('lat'), lng = n('long');
  const ok = lat != null && lng != null && inArea([lat, lng]); // links pointing outside the NCKU area fall back to the campus overview
  return { center: ok ? [lng, lat] : HOME.center, zoom: ok ? Math.max(n('z') ?? HOME.zoom, MIN_ZOOM) : HOME.zoom, pitch: n('p') ?? HOME.pitch, bearing: n('b') ?? HOME.bearing };
}
function writeCamera() {
  const c = map.getCenter(), q = new URLSearchParams(location.search);
  q.set('b', map.getBearing().toFixed(2)); q.set('lat', c.lat.toFixed(6)); q.set('long', c.lng.toFixed(6)); q.set('p', map.getPitch().toFixed(2)); q.set('z', map.getZoom().toFixed(2));
  selected ? q.set('place', selected.id) : q.delete('place');
  tour ? q.set('tour', tour.id) : q.delete('tour');
  try { history.replaceState(null, '', '?' + q.toString()); } catch {}
}
const shareURL = () => { const base = /^https?:/.test(location.href) ? location.href.split('?')[0].split('#')[0] : 'https://hanamichisakuragiking.github.io/ncku-map/'; return base + location.search; };

/* ---------------- HTML markers (POIs, labels, selection) ---------------- */
const MK = { labels: [] }; let selMarker, meMarker, meLL = null;
function markerEl(k, text, title) { const el = document.createElement('div'); el.className = 'stop'; el.style.cssText = `background:${KIND[k][0]};border-radius:9px;width:24px;height:24px;font-size:${text.length > 1 ? 9.5 : 12}px`; el.textContent = text; el.title = title; return el; }
function refreshMarkers() {
  for (const k in MK) if (k !== 'labels' && k !== 'roads') { MK[k].forEach(m => m.remove()); delete MK[k]; }
  const groups = { pay:[], pcar:[], pmoto:[], exit:[], bus:[], food:[], sight:[], aed:[], atm:[], sos:[], police:[] };
  for (const it of ITEMS) {
    if (it.kind === 'b') continue;
    if (it.kind === 'p') { if (it.car) groups.pcar.push(it); if (it.moto) groups.pmoto.push(it); continue; }
    if (it.kind === 'exit') { (it.pay ? groups.pay : groups.exit).push(it); continue; }
    (groups[it.kind === 'shop' ? 'food' : it.kind] || []).push(it);
  }
  for (const k in groups) {
    if (!layerOn(k)) continue;
    MK[k] = groups[k].map(it => { const kk = k === 'pmoto' ? 'pmoto' : it._k; const el = markerEl(kk, KIND[kk][1], nm(it)); el.onclick = ev => { ev.stopPropagation(); openPlace(it); }; return new maplibregl.Marker({ element: el }).setLngLat(LL(it)).addTo(map); });
  }
  refreshLabels(); roadLabels();
}
function roadLabels() {
  (MK.roads || []).forEach(m => m.remove()); MK.roads = [];
  if (baseOk || !GR) return;
  const en = { '東豐路':'Dongfeng Rd.', '林森路二段':'Linsen Rd. Sec. 2', '長榮路三段':'Changrong Rd. Sec. 3', '勝利路':'Shengli Rd.', '前鋒路':'Qianfeng Rd.', '小東路':'Xiaodong Rd.', '大學路':'Daxue Rd.' };
  GR.roadline.forEach(([name, d]) => { const c = decode(d, GR.origin, false), m = c[Math.floor(c.length / 2)], a = c[Math.max(0, Math.floor(c.length / 2) - 1)];
    const p = c.length === 2 ? [(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2] : m;
    const el = document.createElement('div'); el.textContent = lang === 'en' ? en[name] || name : name;
    el.style.cssText = 'font:600 12px/1 system-ui,"Noto Sans TC",sans-serif;color:#6b5a52;background:rgba(255,255,255,.85);padding:3px 7px;border-radius:999px;pointer-events:none;white-space:nowrap';
    MK.roads.push(new maplibregl.Marker({ element: el }).setLngLat(p).addTo(map)); });
}
function refreshLabels() {
  MK.labels.forEach(m => m.remove()); MK.labels = [];
  if (!map || !settings.labels || map.getZoom() < 17) return;
  const bounds = map.getBounds(), placed = [];
  // taller buildings get first claim on label space; skip labels that would overlap one already placed
  const cand = ITEMS.filter(it => it.kind === 'b' && it.code && bounds.contains(LL(it))).sort((a, b) => (b.floors||0) - (a.floors||0));
  for (const it of cand) {
    const p = map.project(LL(it)), w = Math.min(160, nm(it).length * (lang === 'zh' ? 12 : 6.8)); p.y -= (it.floors || 2) * 2;
    if (placed.some(q => Math.abs(q.x - p.x) < (q.w + w) / 2 + 6 && Math.abs(q.y - p.y) < 18)) continue;
    placed.push({ x: p.x, y: p.y, w });
    const el = document.createElement('div');
    el.style.cssText = 'font:700 11.5px/1.15 system-ui,"Noto Sans TC",sans-serif;color:#3a0d13;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 4px #fff;white-space:nowrap;pointer-events:auto;cursor:pointer;max-width:160px;overflow:hidden;text-overflow:ellipsis';
    el.textContent = nm(it).split('｜')[0].split(' | ')[0]; el.onclick = ev => { ev.stopPropagation(); openPlace(it); };
    MK.labels.push(new maplibregl.Marker({ element: el, anchor:'bottom', offset:[0, -(it.floors||2) * 2] }).setLngLat(LL(it)).addTo(map));
  }
}

/* ---------------- panel navigation ---------------- */
let tab = 'places', stack = [], selected = null, vehicle = store.get('vehicle') || 'car';
const view = $('#view');
function setTab(name, render = true) {
  if (render && name !== 'places') setTemp([]);
  tab = name; document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === name));
  if (render) { stack = []; ({ places: viewPlaces, tours: viewTours, search: viewSearch, directions: () => viewDirections(), settings: viewSettings })[name](); }
  if (isMobile() && $('#panel').classList.contains('mini')) panelSize('');
}
function push(fn) { stack.push(fn); fn(); }
function back() { stack.pop(); (stack[stack.length-1] || viewPlaces)(); if (!stack.length) clearSelection(); }
const header = (title, opts = {}) => `<div class="hd">${opts.back ? `<button class="back" data-act="back" aria-label="Back">‹</button>` : ''}<h2>${esc(title)}</h2>${opts.count != null ? `<span class="count">${opts.count}</span>` : ''}</div>`;
function bind() {
  view.querySelectorAll('[data-act=back]').forEach(b => b.onclick = back);
  view.querySelectorAll('[data-id]').forEach(li => li.onclick = () => openPlace(BY_ID.get(li.dataset.id)));
}
function row(it, d, extra) {
  const k = it._k, sub = [extra ?? [it.code, alt(it)].filter(Boolean).join(' · '), d != null ? `${fmtD(d)} · ${t('min', walkMin(d))}` : ''].filter(Boolean).join(' · ');
  const icon = it.kind === 'b' ? (it.code ? it.code[0] : '◆') : KIND[k][1];
  return `<li data-id="${esc(it.id)}"><span class="ic" style="background:${KIND[k][0]}">${esc(icon)}</span><span class="nm"><div class="t">${esc(nm(it))}</div>${sub ? `<div class="s">${esc(sub)}</div>` : ''}</span></li>`;
}

const CAT_LAYERS = { pay:['pay'], pcar:['pcar'], pmoto:['pmoto'], exit:['exit'], bus:['bus'], food:['food'], sight:['sight'], safety:['aed','sos','police'], atm:['atm'] };
const CATS = () => [
  ['bldg', t('buildings'), '#7a1f2b', 'B', () => ITEMS.filter(i => i.kind === 'b')],
  ['pay', t('payEntrance'), KIND.pay[0], 'P$', () => ITEMS.filter(i => i.kind === 'exit' && i.pay)],
  ['pcar', t('carPark'), KIND.pcar[0], 'P', () => ITEMS.filter(i => i.kind === 'p' && i.car)],
  ['pmoto', t('motoPark'), KIND.pmoto[0], 'M', () => ITEMS.filter(i => i.kind === 'p' && i.moto)],
  ['exit', t('gates'), KIND.exit[0], 'G', () => ITEMS.filter(i => i.kind === 'exit' && !i.pay)],
  ['bus', t('bus'), KIND.bus[0], 'B', () => ITEMS.filter(i => i.kind === 'bus')],
  ['food', t('food'), KIND.food[0], 'F', () => ITEMS.filter(i => i.kind === 'food' || i.kind === 'shop')],
  ['sight', t('sights'), KIND.sight[0], '★', () => ITEMS.filter(i => i.kind === 'sight')],
  ['safety', t('safety'), KIND.aed[0], '+', () => ITEMS.filter(i => ['aed','sos','police'].includes(i.kind))],
  ['atm', t('atm'), KIND.atm[0], '$', () => ITEMS.filter(i => i.kind === 'atm')]
];
function viewPlaces() {
  setTemp([]);
  view.innerHTML = header(t('explore')) + `<div class="pad"><div class="cats">${CATS().map(([id, label, c, ic, f]) =>
    `<button class="cat" data-cat="${id}"><i style="background:${c}">${esc(ic)}</i><b>${esc(label)}</b><small>${esc(t('items', f().length))}</small></button>`).join('')}</div>
    ${pinnedCount() ? `<button class="btn" id="clr" style="width:100%;margin-top:14px">✕ ${esc(t('clearIcons', pinnedCount()))}</button>` : ''}
    <p class="note" style="margin-top:14px">${esc(t('visitorNote'))}</p><button class="btn" id="og" style="width:100%">${esc(t('openGuide'))}</button>${disclaimerHTML()}</div>`;
  view.querySelectorAll('.cat').forEach(b => b.onclick = () => push(() => viewCategory(b.dataset.cat)));
  if ($('#clr')) $('#clr').onclick = () => { for (const k in settings.layers) settings.layers[k] = false; saveSettings(); refreshMarkers(); viewPlaces(); };
  $('#og').onclick = openGuide; bind();
}
function viewCategory(id) {
  const [, label, , , f] = CATS().find(c => c[0] === id);
  let items = f(), html = '';
  if (id === 'bldg') {
    const main = 'ABCDEFGL'.split(''), byC = {};
    items.forEach(i => (byC[i.campus] = byC[i.campus] || []).push(i));
    const sortB = a => a.sort((x, y) => (x.code || 'Z').localeCompare(y.code || 'Z'));
    for (const c of [...main, ...Object.keys(byC).filter(c => !main.includes(c))]) if (byC[c])
      html += `<div class="grp">${esc(c)} · ${esc(lang === 'en' ? CAMPUS[c]?.en : CAMPUS[c]?.zh)}</div><ul class="list">${sortB(byC[c]).map(i => row(i)).join('')}</ul>`;
  } else {
    const ref = meLL || HOME.center.slice().reverse();
    items = items.map(i => [dist(ref, i.ll), i]).sort((a, b) => a[0] - b[0]);
    const extra = i => i.kind === 'p' ? `${t('spaces', id === 'pmoto' ? i.moto : i.car)} · ${t(i.access)}` : i.kind === 'exit' && i.ped ? t('pedOnly') : alt(i);
    html = `<ul class="list">${items.map(([d, i]) => row(i, meLL ? d : null, extra(i))).join('')}</ul>`;
    // show this layer on the map while browsing it
  }
  // show this category's icons on the map only while browsing it
  const keys = CAT_LAYERS[id] || [];
  setTemp(keys);
  if (keys.length) {
    const pinned = keys.every(k => settings.layers[k]);
    html = `<button class="btn" id="pin" aria-pressed="${pinned}" style="width:100%;margin-bottom:10px">${pinned ? '📍 ' + esc(t('unpin')) : '📌 ' + esc(t('pin'))}</button><p class="note" style="margin-top:0">${esc(t(pinned ? 'pinnedNote' : 'tempNote'))}</p>` + html;
  }
  view.innerHTML = header(label, { back: true, count: items.length }) + `<div class="pad">${html}</div>`; bind(); view.scrollTop = 0;
  const pin = $('#pin');
  if (pin) pin.onclick = () => { const on = !keys.every(k => settings.layers[k]); keys.forEach(k => settings.layers[k] = on); saveSettings(); refreshMarkers(); viewCategory(id); };
}

/* ---------------- place view ---------------- */
function nearest(ll, pred, n) { return ITEMS.filter(pred).map(i => [dist(ll, i.ll), i]).sort((a, b) => a[0] - b[0]).slice(0, n); }
function openPlace(it, { fly = true } = {}) {
  if (!it) return;
  if (tab !== 'places') setTab('places', false);
  if (!stack.length) stack.push(viewPlaces);
  if (stack.length && stack[stack.length-1]._place) stack.pop();
  const fn = () => viewPlace(it); fn._place = true; stack.push(fn); fn();
  select(it, fly);
}
function select(it, fly) {
  if (selected?.kind === 'b') setSel(selected.id, false);
  selMarker?.remove(); selMarker = null; selected = it;
  if (!inArea(it.ll)) { writeCamera(); return; }
  if (it.kind === 'b') setSel(it.id, true);
  else { const el = document.createElement('div'); el.className = 'pinm'; el.innerHTML = `<span>${esc(KIND[it._k][1] || '●')}</span>`; el.style.background = KIND[it._k][0]; selMarker = new maplibregl.Marker({ element: el, anchor:'bottom' }).setLngLat(LL(it)).addTo(map); }
  if (fly) map.flyTo({ center: LL(it), zoom: Math.max(map.getZoom(), it.kind === 'b' ? 17.6 : 18), pitch: Math.max(map.getPitch(), 55), bearing: map.getBearing(), padding: pad(), duration: 1400, essential: true });
  else writeCamera();
}
function clearSelection() { if (selected?.kind === 'b') setSel(selected.id, false); selMarker?.remove(); selMarker = null; selected = null; writeCamera(); }
function viewPlace(it) {
  const desc = it.kind === 'b' && DESC.d[it.id] ? (lang === 'en' ? DESC.d[it.id][1] || DESC.d[it.id][0] : DESC.d[it.id][0] || DESC.d[it.id][1]) : '';
  const campus = CAMPUS[it.campus] ? (lang === 'en' ? CAMPUS[it.campus].en : CAMPUS[it.campus].zh) : '';
  const crumb = [`<a data-act="back">${esc(t('explore'))}</a>`, esc(t('k_' + it.kind))].concat(campus ? [esc(campus)] : []).join(' › ');
  const tags = [];
  if (it.kind === 'p') { if (it.car) tags.push(`${t('car')} · ${t('spaces', it.car)}`); if (it.moto) tags.push(`${t('moto')} · ${t('spaces', it.moto)}`); }
  if (meLL) tags.push(`${fmtD(dist(meLL, it.ll))}`);
  const warn = it.kind === 'p' ? t(it.access) : it.ped ? t('pedOnly') : it.pay ? t('payE') : '';
  let html = header(nm(it), { back: true }) + `<div class="pad place">`;
  if (it.kind === 'b') html += `<div class="hero"><svg viewBox="0 0 120 100" aria-hidden="true">${Array.from({ length: Math.min(it.floors || 3, 14) }, (_, i) => `<rect x="20" y="${92 - (i+1)*6}" width="70" height="5" fill="#fff"/>`).join('')}</svg>
     <div class="code">${esc(it.code || it.id)}</div><div class="meta">${esc([it.floors ? t('floors', it.floors) : '', campus].filter(Boolean).join(' · '))}</div></div>`;
  html += `<p class="crumb">${crumb}</p><h1>${esc(nm(it))}</h1>${alt(it) ? `<p class="alt">${esc(alt(it))}</p>` : ''}
    <div class="tags">${tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}${warn ? `<span class="tag warn">${esc(warn)}</span>` : ''}</div>
    <div class="btns"><button class="btn" id="cp">⧉ ${esc(t('copyLoc'))}</button><button class="btn solid" id="gd">➜ ${esc(t('getDir'))}</button></div>
    ${desc ? `<p class="desc">${esc(desc)}</p>` : ''}`;
  if (!inArea(it.ll)) {
    html += `<p class="note">${esc(t('remote'))}</p><a class="btn solid" style="width:100%" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${it.ll[0]},${it.ll[1]}">${esc(t('openRemote'))}</a>`;
  } else if (it.kind === 'b' || it.kind === 'sight') {
    const pk = vehicle === 'car' ? [...nearest(it.ll, x => x.kind === 'exit' && x.pay && x.car, 1), ...nearest(it.ll, x => x.kind === 'p' && x.car, 3)] : nearest(it.ll, x => x.kind === 'p' && x.moto, 4);
    html += `<div class="sec">${esc(t('nearPark'))}<span class="seg"><button data-v="car" aria-pressed="${vehicle==='car'}">${esc(t('car'))}</button><button data-v="moto" aria-pressed="${vehicle==='moto'}">${esc(t('moto'))}</button></span></div>
      <ul class="list">${pk.map(([d, p]) => row(p, d, p.kind === 'exit' ? t('payE') : `${t('spaces', vehicle === 'car' ? p.car : p.moto)} · ${t(p.access)}`)).join('')}</ul>`;
    html += `<div class="sec">${esc(t('nearGate'))}</div><ul class="list">${nearest(it.ll, x => x.kind === 'exit' && !x.pay, 2).map(([d, x]) => row(x, d, x.ped ? t('pedOnly') : '')).join('')}</ul>`;
    html += `<div class="sec">${esc(t('nearBus'))}</div><ul class="list">${nearest(it.ll, x => x.kind === 'bus', 2).map(([d, x]) => row(x, d, '')).join('')}</ul>`;
  } else {
    html += `<div class="sec">${esc(t('nearBldg'))}</div><ul class="list">${nearest(it.ll, x => x.kind === 'b' && !!x.code, 4).map(([d, x]) => row(x, d)).join('')}</ul>`;
    if (it.kind === 'p' && it.access === 'permit') html += `<p class="note">${esc(t('visitorNote'))}</p>`;
  }
  html += `<p class="note" style="font-size:11.5px">${esc(t('data', D.updated))}</p></div>`;
  view.innerHTML = html; bind(); view.scrollTop = 0;
  view.querySelectorAll('.crumb [data-act=back]').forEach(a => a.onclick = () => { stack = []; clearSelection(); viewPlaces(); });
  view.querySelectorAll('.seg button').forEach(b => b.onclick = () => { vehicle = b.dataset.v; store.set('vehicle', vehicle); viewPlace(it); });
  $('#cp').onclick = async () => { const s = `${nm(it)} — ${it.ll[0].toFixed(6)}, ${it.ll[1].toFixed(6)}\n${shareURL()}`; try { await navigator.clipboard.writeText(s); toast(t('copied')); } catch { toast(`${it.ll[0].toFixed(6)}, ${it.ll[1].toFixed(6)}`); } };
  $('#gd').onclick = () => { setTab('directions', false); viewDirections(it); };
}

/* ---------------- search ---------------- */
function search(q) {
  const n = norm(q); if (!n) return [];
  const toks = q.toLowerCase().split(/\s+/).filter(Boolean).map(norm), out = [];
  for (const it of ITEMS) {
    const code = norm(it.code), z = norm(it.zh), e = norm(it.en); let s = 0;
    if (code && code === n) s = 100; else if (z === n || e === n) s = 90; else if (z.startsWith(n) || e.startsWith(n)) s = 70;
    else if (it._s.includes(n)) s = 50; else if (toks.length > 1 && toks.every(k => it._s.includes(k))) s = 40;
    if (!s) continue; s += it.kind === 'b' ? 8 : (it.kind === 'p' || it.kind === 'sight') ? 4 : 0; out.push([s, it]);
  }
  const seen = new Set();
  return out.sort((a, b) => b[0] - a[0]).map(x => x[1]).filter(i => { const k = i.kind + i.zh; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 30);
}
let lastQ = '';
function viewSearch() {
  view.innerHTML = header(t('tSearch')) + `<div class="pad"><label class="field"><svg viewBox="0 0 24 24"><path d="M10 2a8 8 0 0 1 6.32 12.9l5.39 5.4-1.41 1.4-5.4-5.39A8 8 0 1 1 10 2Zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z"/></svg>
    <input id="q" type="search" autocomplete="off" placeholder="${esc(t('searchPh'))}" value="${esc(lastQ)}"></label><div id="res"></div></div>`;
  const q = $('#q'), res = $('#res');
  const POP = ['B013','A028','A029','C009','G210','B102','D202','A012','E048','B018'];
  const draw = () => {
    lastQ = q.value; const r = search(q.value);
    res.innerHTML = q.value.trim() ? (r.length ? `<ul class="list">${r.map(i => row(i, null, [i.code, alt(i), t('k_' + i.kind)].filter(Boolean).join(' · '))).join('')}</ul>` : `<p class="note">${esc(t('noResults'))}</p>`)
      : `<div class="grp">${esc(t('recent'))}</div><ul class="list">${POP.map(id => BY_ID.get(id)).filter(Boolean).map(i => row(i)).join('')}</ul>`;
    res.querySelectorAll('[data-id]').forEach(li => li.onclick = () => openPlace(BY_ID.get(li.dataset.id)));
  };
  q.oninput = draw; q.onkeydown = e => { if (e.key === 'Enter') { const r = search(q.value); if (r[0]) openPlace(r[0]); } };
  draw(); if (!isMobile()) q.focus();
}

/* ---------------- directions: in-app walking routes ---------------- */
// Walking graph from OpenStreetMap (data/paths.json), routed with A* in the browser. No server, no API key.
let PG = null, PGP = null;
function loadPaths() {
  if (PG) return Promise.resolve(PG);
  if (window.__NCKU_DATA__?.paths) PGP = Promise.resolve(window.__NCKU_DATA__.paths);
  PGP = PGP || fetch(VER ? `data/paths.json?v=${VER}` : 'data/paths.json').then(r => r.json());
  return PGP.then(raw => (PG = indexPaths(raw)));
}
function indexPaths(raw) {
  const n = raw.v.length / 2, lat = new Float64Array(n), lng = new Float64Array(n), [oLa, oLo] = raw.origin;
  let a = 0, b = 0;
  for (let i = 0; i < n; i++) { a += raw.v[2*i]; b += raw.v[2*i+1]; lat[i] = oLa + a / 1e5; lng[i] = oLo + b / 1e5; }
  const adj = Array.from({ length: n }, () => []), geom = [];
  raw.e.forEach(([u, v, len, d], i) => {
    const pts = [];
    if (d) { let x = Math.round((lat[u] - oLa) * 1e5), y = Math.round((lng[u] - oLo) * 1e5); for (let k = 0; k < d.length; k += 2) { x += d[k]; y += d[k+1]; pts.push([oLa + x / 1e5, oLo + y / 1e5]); } }
    geom.push(pts); adj[u].push([v, len / 10, i, false]); adj[v].push([u, len / 10, i, true]);
  });
  // grid index for snapping a point to the nearest walkable vertex
  const G = 0.0005, grid = new Map(), key = (la, lo) => `${Math.floor(la / G)},${Math.floor(lo / G)}`;
  for (let i = 0; i < n; i++) { const k = key(lat[i], lng[i]); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  const snap = ll => {
    let best = -1, bd = Infinity;
    for (let r = 0; r <= 3 && best < 0; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
      for (const i of grid.get(`${Math.floor(ll[0] / G) + dx},${Math.floor(ll[1] / G) + dy}`) || []) { const d = dist(ll, [lat[i], lng[i]]); if (d < bd) { bd = d; best = i; } }
    }
    return [best, bd];
  };
  return { n, lat, lng, adj, geom, snap };
}
function astar(P, s, t2) {
  const n = P.n, g = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), via = new Array(n), done = new Uint8Array(n);
  const H = i => dist([P.lat[i], P.lng[i]], [P.lat[t2], P.lng[t2]]);
  const heap = [[H(s), s]]; g[s] = 0;
  const push = x => { heap.push(x); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2*i+1, r = l+1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  while (heap.length) {
    const [, u] = pop(); if (done[u]) continue; done[u] = 1; if (u === t2) break;
    for (const [v, w, ei, rev] of P.adj[u]) { const nd = g[u] + w; if (nd < g[v]) { g[v] = nd; prev[v] = u; via[v] = [ei, rev]; push([nd + H(v), v]); } }
  }
  if (!isFinite(g[t2])) return null;
  const pts = []; let v = t2;
  while (v !== s) { const u = prev[v], [ei, rev] = via[v], mid = P.geom[ei]; pts.push([P.lat[v], P.lng[v]], ...(rev ? mid : mid.slice().reverse())); v = u; }
  pts.push([P.lat[s], P.lng[s]]); return pts.reverse();
}
function walkRoute(P, a, b) {
  const [sa, da] = P.snap(a), [sb, db] = P.snap(b);
  if (sa < 0 || sb < 0) return null;
  const core = sa === sb ? [[P.lat[sa], P.lng[sa]]] : astar(P, sa, sb);
  if (!core) return null;
  const pts = [a, ...core, b]; let m = 0; for (let i = 1; i < pts.length; i++) m += dist(pts[i-1], pts[i]);
  return { pts, meters: m, snapGap: Math.max(da, db) };
}

const STATION = { id:'_station', kind:'b', zh:'臺南火車站（後站）', en:'Tainan Station (rear exit)', ll:[22.99716, 120.21310], _k:'b' };
let dirFrom = null, dirTo = null;
const placeOpts = () => {
  const byName = (a, b) => nm(a).localeCompare(nm(b), lang === 'zh' ? 'zh-Hant' : 'en');
  return [
    [t('buildings'), ITEMS.filter(i => i.kind === 'b' && i.code && inArea(i.ll)).sort(byName)],
    [t('sights'), ITEMS.filter(i => i.kind === 'sight').sort(byName)],
    [t('payEntrance'), ITEMS.filter(i => i.kind === 'exit' && i.pay)],
    [t('parking'), ITEMS.filter(i => i.kind === 'p' && inArea(i.ll)).sort(byName)],
    [t('gates'), ITEMS.filter(i => i.kind === 'exit' && !i.pay).sort(byName)]
  ];
};
const optHTML = (groups, sel, extra = []) => extra.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(l)}</option>`).join('') +
  groups.map(([g, items]) => `<optgroup label="${esc(g)}">${items.map(i => `<option value="${esc(i.id)}" ${i.id === sel ? 'selected' : ''}>${esc(nm(i))}</option>`).join('')}</optgroup>`).join('');
async function viewDirections(to) {
  if (to) dirTo = to; to = dirTo;
  if (!dirFrom) dirFrom = meLL && inArea(meLL) ? 'me' : '_station';
  const groups = placeOpts();
  let html = header(t('tDirections')) + `<div class="pad">
    <span class="lbl">${esc(t('from'))}</span><label class="field"><select id="df">${optHTML(groups, dirFrom, [['me', t('myLoc')], ['_station', t('station')], ['G210', t('hotel')]])}</select></label>
    <div style="text-align:center;margin:-4px 0 6px"><button class="btn" id="swap" style="min-height:34px;padding:4px 14px;border-width:1px">⇅ ${esc(t('swap'))}</button></div>
    <span class="lbl">${esc(t('to'))}</span><label class="field"><select id="dt"><option value="">${esc(t('choose'))}</option>${optHTML(groups, to?.id)}</select></label><div id="dres"></div></div>`;
  view.innerHTML = html; bind();
  $('#df').onchange = e => { dirFrom = e.target.value; viewDirections(); };
  $('#dt').onchange = e => { dirTo = BY_ID.get(e.target.value) || null; viewDirections(); };
  $('#swap').onclick = () => { const f = dirFrom; if (dirTo) { dirFrom = dirTo.id; dirTo = f === '_station' ? STATION : f === 'me' ? null : BY_ID.get(f) || null; } viewDirections(); };
  const res = $('#dres');
  const from = dirFrom === 'me' ? (meLL ? { ll: meLL } : null) : dirFrom === '_station' ? STATION : BY_ID.get(dirFrom);
  if (dirFrom === 'me' && !meLL) { res.innerHTML = `<button class="btn" id="getLoc" style="width:100%">◎ ${esc(t('myLoc'))}</button>`; $('#getLoc').onclick = () => locate(() => viewDirections()); setRoute([]); return; }
  if (dirFrom === 'me' && !inArea(meLL)) { res.innerHTML = `<p class="note">${esc(t('outside'))}</p>`; setRoute([]); return; }
  if (!to || !from) { setRoute([]); return; }
  res.innerHTML = `<p class="note">${esc(t('routing'))}</p>`;
  let P; try { P = await loadPaths(); } catch { res.innerHTML = `<p class="note">${esc(t('noRoute'))}</p>`; return; }
  const r = walkRoute(P, from.ll, to.ll);
  if (!r) { res.innerHTML = `<p class="note">${esc(t('noRoute'))}</p>`; setRoute([]); return; }
  const mins = Math.max(1, Math.round(r.meters / 75));
  res.innerHTML = `<div class="big">${esc(t('minWalk', mins))}</div><p class="alt" style="margin:0 0 12px">${esc(fmtD(r.meters))} · ${esc(nm(from.id ? from : { zh: t('myLoc'), en: t('myLoc') }))} → ${esc(nm(to))}</p>
    ${to.kind === 'b' ? `<div class="sec">${esc(t('nearPark'))}</div><ul class="list">${nearest(to.ll, x => x.kind === 'exit' && x.pay && x.car, 1).map(([d, x]) => row(x, d, t('payE'))).join('')}</ul>` : ''}
    <p class="note">${esc(t('routeNote'))}</p>`;
  bind();
  setRoute(r.pts);
  const bb = new maplibregl.LngLatBounds(); r.pts.forEach(p => bb.extend([p[1], p[0]]));
  // map already has panel-aware padding (applyViewport); fitBounds padding is extra margin on top of it
  map.fitBounds(bb, { padding: 70, maxZoom: 18.2, pitch: 40, bearing: map.getBearing(), duration: 1000 });
}
function setRoute(pts) { const s = map.getSource('route'); if (s) s.setData({ type:'FeatureCollection', features: pts.length > 1 ? [{ type:'Feature', properties:{}, geometry:{ type:'LineString', coordinates: pts.map(p => [p[1], p[0]]) } }] : [] }); }

/* ---------------- tours ---------------- */
const TOURS = [
  { id:'heritage', c1:'#7a1f2b', c2:'#c2543f', icon:'史',
    t:{ en:'A Century of NCKU', zh:'百年校史散步' },
    d:{ en:'A walk through time: from the Qing city wall (1725) and Japanese-era barracks to a technical school founded in 1931 and today’s university.', zh:'沿著時間走一趟成大：從清代府城城垣（1725）、日治兵營，到1931年創立的工業學校與今日的綜合大學。' },
    stops:['b:A026','b:A027','b:A012','s:榕園','b:B018','b:B017','b:G070','b:G001','b:A019','b:A028'],
    story:[
      { y:'1725', era:{ zh:'清代府城', en:'Qing-dynasty Tainan' },
        zh:'旅程從校園裡最古老的遺跡開始。臺灣府城小東門一帶的城垣，1725年初建時只是木柵，1788年改築為三合土城牆，城基遺址至今仍保存在光復與成功校區之間。旁邊那座城門其實是「小西門」：它原本立在今西門路與府前路口，1969至1970年間因道路拓寬拆遷到成大保存，是府城僅存的四座城門之一。',
        en:'We begin with the oldest remains on campus. The Tainan city wall near the Minor East Gate began in 1725 as a timber stockade and was rebuilt in rammed earth in 1788; its footings survive between Kuang-Fu and Cheng-Kung campuses. The gate tower beside it is actually the Minor West Gate. It stood near today’s Ximen and Fuqian roads until road widening in 1969–70 moved it here, and it is one of only four Tainan city gates still standing.' },
      { y:'1912', era:{ zh:'日治軍營', en:'Japanese-era barracks' },
        zh:'日本陸軍自1902年起在這一帶興建兵營。這棟1912年落成的建築是「臺灣步兵第二聯隊」的本部，也是光復校區三棟日治營舍古蹟之一。戰後這裡成為國軍營區，1966年成大購得後先作為文學院使用，如今是歷史系館。',
        en:'The Japanese army began building barracks here in 1902. Completed in 1912, this was the headquarters of the Taiwan 2nd Infantry Regiment, one of three regimental buildings that survive on Kuang-Fu campus. After the war it became an army camp; NCKU acquired it in 1966, first for the College of Liberal Arts, and today it houses the History Department.' },
      { y:'1912', era:{ zh:'日治軍營', en:'Japanese-era barracks' },
        zh:'大成館同樣是步兵第二聯隊的兵舍，由日本陸軍的營繕單位設計，屬明治末、大正初期的作品。附近的禮賢樓則是當年的將校集會所。軍營的建築在戰後被一一轉為教室與系館，大成館今天是工業設計系館。',
        en:'Ta-Cheng Hall was another of the regiment’s barracks, designed by the army’s own building office in the late Meiji–early Taishō era. Nearby Li-Hsien Hall served as the officers’ club. After the war the barracks were turned into classrooms and departments; Ta-Cheng Hall is now home to Industrial Design.' },
      { y:'1923', era:{ zh:'日治軍營', en:'Japanese-era barracks' },
        zh:'1923年4月21日，日本皇太子裕仁（後來的昭和天皇）到此校閱部隊，之後親手種下一棵榕樹——就是榕園中央最大的那棵老榕，也是這裡最早種下的榕樹。1925、1926年，兩位親王又在它西側各種了一棵。老榕在1994年曾經生病，此後靠捐款持續照護，如今已超過百歲，是許多臺南人心中的成大地標。',
        en:'On 21 April 1923, Crown Prince Hirohito (later Emperor Shōwa) reviewed the troops here and then planted a banyan—the great tree at the centre of the garden, and the first one planted here. Two princes each added another to its west in 1925 and 1926. The old tree fell ill in 1994 and has been cared for with donated funds ever since. Now more than a century old, it is the landmark many Tainan residents think of first.' },
      { y:'1931', era:{ zh:'臺南高等工業學校', en:'Tainan Higher Technical School' },
        zh:'成大真正的起點在這裡。1931年，臺灣總督府在臺南創立「臺南高等工業學校」，最初只有機械、電氣、應用化學三科。這棟1933年完工的本館是當年學校的行政中心，戰後曾作為辦公大樓與數學系館，如今是成大博物館。',
        en:'This is where NCKU itself begins. In 1931 the colonial government founded the Tainan Higher Technical School, with just three departments: mechanical, electrical and applied chemistry. This main building, completed in 1933, was the school’s administrative centre; after the war it served as offices and the Mathematics building, and today it is the NCKU Museum.' },
      { y:'1934', era:{ zh:'臺南高等工業學校', en:'Tainan Higher Technical School' },
        zh:'這棟建築1934年落成時就叫「講堂」，是全校集會的場所。注意外牆紅褐色、表面凹凸的「十三溝面磚」，是當年講究的做法。1973年改名「格致堂」，呼應校訓「窮理致知」。',
        en:'Opened in 1934 simply as “the Auditorium”, this was where the whole school gathered. Look for the ridged red-brown “thirteen-groove” tiles, a refined touch of the period. It was renamed Ge-Chi Hall in 1973, echoing the university motto, “Exhaust reason to reach knowledge”.' },
      { y:'1956', era:{ zh:'省立成功大學', en:'Provincial Cheng Kung University' },
        zh:'戰後學校幾度改名：1946年成為「臺灣省立工學院」，1950年增購勝利校區。1956年8月升格為「臺灣省立成功大學」；為了慶祝，校方請建築系賀陳詞教授設計這座紀念校門，於同年9月19日落成。它不屬於任何一個校區，就立在大學路與勝利路口。',
        en:'After 1945 the school changed names several times, becoming the Taiwan Provincial College of Engineering in 1946, and bought the Sheng-Li campus in 1950. In August 1956 it became Provincial Cheng Kung University. To celebrate, an architecture professor, Ho-Chen Tzu, designed this memorial gate, completed on 19 September 1956. It belongs to no campus at all—it stands on the corner of Daxue and Shengli roads.' },
      { y:'1959', era:{ zh:'美援時期', en:'The US-aid era' },
        zh:'1952年起，成大在美援支持下與美國普渡大學合作，校園陸續興建新建築。1959年落成的總圖書館由成大建築系師生與普渡顧問傅立爾（W. I. Freel）共同設計，是臺灣美援時期現代主義建築的代表作。2016年登錄為歷史建築，今為「成大未來館」。',
        en:'From 1952, US aid funded a partnership with Purdue University, and new buildings rose across campus. The main library of 1959, designed by NCKU architecture faculty with Purdue adviser W. I. Freel, is a landmark of Taiwan’s US-aid modernism. Listed as a historic building in 2016, it is now NCKU Future Hall.' },
      { y:'1966', era:{ zh:'跨過勝利路', en:'Across Shengli Road' },
        zh:'1966年，成大購得原陸軍光復營區，校園跨過勝利路向西擴展——你剛才走過的城垣、兵營與榕園，就是這樣成為成大的一部分。這部BK24蒸汽機關車1954年來到成大，作為交通管理的教具，後來隨系所從成功校區搬到光復校區；它約在1904年製造，是臺灣現存第三古老的蒸汽機關車。',
        en:'In 1966 NCKU bought the army’s Kuang-Fu camp and expanded west across Shengli Road—which is how the city wall, the barracks and the banyan garden you passed became part of the university. This BK24 steam locomotive arrived in 1954 as a teaching aid for transportation management and later moved with its department to Kuang-Fu campus. Built around 1904, it is the third-oldest surviving steam locomotive in Taiwan.' },
      { y:'1971', era:{ zh:'國立成功大學', en:'National Cheng Kung University' },
        zh:'1971年，學校改制為「國立成功大學」。1991年完成的雲平大樓成為新的行政中心。從一所只有三個科的工業學校，到今天擁有九大學院的綜合大學——這就是成大走過的近百年。謝謝你一起走完這段路！',
        en:'In 1971 the school became National Cheng Kung University, and the Yun-Ping Building, completed in 1991, became its administrative heart. From a technical school with three departments to a university of nine colleges—that is NCKU’s near-century in one walk. Thank you for walking it with us!' }
    ] },
  { id:'firstday', c1:'#0f766e', c2:'#3aa58f', icon:'訪',
    t:{ en:'First-Day Visitor', zh:'訪客第一天' },
    d:{ en:'The places a visiting scholar needs on day one: the front gate, administration and international office, library, hotel and hospital.', zh:'訪問學者第一天會用到的地方：校門、行政與國際處、圖書館、住宿與醫院。' },
    stops:['b:A034','b:A028','b:A029','b:B013','b:B006','b:G210','b:C009','b:L078'] },
  { id:'engineering', c1:'#1e3a8a', c2:'#3b6fd8', icon:'工',
    t:{ en:'Science & Engineering', zh:'理工巡禮' },
    d:{ en:'NCKU’s engineering heartland: science, civil, computer science, electrical, chemical, mechanical and aerospace.', zh:'成大理工重鎮：理學院、土木、資工、電機、化工、機械與航太。' },
    stops:['b:B104','b:B010','b:B026','b:B102','b:D202','b:D001','b:D003','b:D006','b:B067'] }
];
const TOUR_NOTES = { // extra narration for stops without an NCKU description
  A034:{ en:'Coming from Tainan Station’s rear exit, walk east along Daxue Rd. and you arrive here at Kuang-Fu campus’s front gate.', zh:'從臺南火車站後站沿大學路往東走，就會抵達光復校區前門。' },
  G210:{ en:'Academy Hotel (太子文旅) on Sheng-Li campus is the on-campus hotel, a short walk from most departments.', zh:'位於勝利校區的太子文旅是校內住宿，步行即可到達多數系館。' },
  L078:{ en:'Apartments for visiting faculty on Dongning Rd. Lane 93, in the quiet Dong-Ning campus.', zh:'東寧路93巷學人宿舍，位於安靜的東寧校區。' },
  D202:{ en:'The Chi-Mei Building houses Electrical Engineering and the College of EECS.', zh:'奇美大樓為電機系及電資學院所在。' },
  D001:{ en:'Chemical Engineering Building.', zh:'化學工程學系館。' }, D003:{ en:'Mechanical Engineering Building.', zh:'機械工程學系館。' },
  D006:{ en:'Department of Aeronautics and Astronautics, founded 1976.', zh:'航空太空工程學系，創立於1976年。' },
  B102:{ en:'The 12-storey new Computer Science & Information Engineering building.', zh:'12層樓的資訊工程系新館。' }
};
const resolve = ref => { const [k, v] = ref.split(':'); return k === 'b' ? BY_ID.get(v) : ITEMS.find(i => i.kind === 'sight' && i.zh === v); };
const tourLen = tr => { const s = tr.stops.map(resolve).filter(Boolean); let m = 0; for (let i = 1; i < s.length; i++) m += dist(s[i-1].ll, s[i].ll); return (m * 1.3 / 1000).toFixed(1); };
function viewTours() {
  view.innerHTML = header(t('tTours'), { count: TOURS.length }) + `<div class="pad"><p class="note" style="margin-top:0">${esc(t('tourIntro'))}</p>${TOURS.map(tr => `
    <div class="tour" style="--c1:${tr.c1};--c2:${tr.c2}"><div class="art">${esc(tr.icon)}</div><div class="body"><h3>${esc(tr.t[lang])}</h3><p>${esc(tr.d[lang])}</p>
    <div class="meta">${esc(t('stops', tr.stops.length))} · ${esc(t('km', tourLen(tr)))}</div><button class="btn solid" data-tour="${tr.id}">▶ ${esc(t('start'))}</button></div></div>`).join('')}</div>`;
  view.querySelectorAll('[data-tour]').forEach(b => b.onclick = () => startTour(b.dataset.tour));
}
let tour = null, tourMarkers = [], autoTimer = null;
function startTour(id, at = 0) {
  const tr = TOURS.find(x => x.id === id); if (!tr) return;
  endTour(true);
  tour = { ...tr, stopsR: tr.stops.map(resolve).filter(Boolean), i: at, auto: false };
  document.body.classList.add('touring'); $('#tourbar').hidden = false;
  drawTourRoute(); goStop(at);
}
function drawTourRoute() {
  tourMarkers.forEach(m => m.remove()); tourMarkers = [];
  if (!tour) return;
  setRoute(tour.stopsR.map(s => s.ll));
  // follow real walkways between stops once the path graph is loaded
  const tid = tour.id;
  loadPaths().then(P => { if (!tour || tour.id !== tid) return; const pts = []; for (let i = 1; i < tour.stopsR.length; i++) { const r = walkRoute(P, tour.stopsR[i-1].ll, tour.stopsR[i].ll); (r ? r.pts : [tour.stopsR[i-1].ll, tour.stopsR[i].ll]).forEach(p => pts.push(p)); } setRoute(pts); }).catch(() => {});
  tour.stopsR.forEach((s, i) => { const el = document.createElement('div'); el.className = 'stop' + (i === tour.i ? ' on' : ''); el.textContent = i + 1; el.title = (tour.story?.[i] ? tour.story[i].y + ' · ' : '') + nm(s); el.onclick = ev => { ev.stopPropagation(); goStop(i); }; tourMarkers.push(new maplibregl.Marker({ element: el }).setLngLat(LL(s)).addTo(map)); });
}
function goStop(i) {
  if (!tour) return; tour.i = Math.max(0, Math.min(tour.stopsR.length - 1, i));
  const s = tour.stopsR[tour.i];
  tourMarkers.forEach((m, k) => m.getElement().classList.toggle('on', k === tour.i));
  if (selected?.kind === 'b') setSel(selected.id, false);
  selected = s; if (s.kind === 'b') setSel(s.id, true);
  const bearing = -30 + tour.i * 38;
  const padding = isMobile() ? { bottom: 230, top: 40, left: 0, right: 0 } : { right: 410, bottom: 200, left: 40, top: 40 };
  map.flyTo({ center: LL(s), zoom: 18.2, pitch: 62, bearing, padding, duration: 2600, essential: true });
  const dd = s.kind === 'b' && DESC.d[s.id] ? (lang === 'en' ? DESC.d[s.id][1] || DESC.d[s.id][0] : DESC.d[s.id][0] || DESC.d[s.id][1]) : '';
  const st = tour.story?.[tour.i];
  const note = st ? st[lang] : (TOUR_NOTES[s.id]?.[lang] || dd || alt(s));
  const n = tour.stopsR.length, last = tour.i === n - 1;
  const timeline = tour.story ? `<div class="tl" role="list">${tour.story.map((x, k) => `<button role="listitem" data-k="${k}" class="${k === tour.i ? 'on' : ''}${k < tour.i ? ' past' : ''}" title="${esc(x.era[lang])}">${esc(x.y)}</button>`).join('')}</div>` : `<div class="prog"><i style="width:${(tour.i + 1) / n * 100}%"></i></div>`;
  $('#tourbar').innerHTML = `<div class="top">${st ? `<span class="yr">${esc(st.y)}</span>` : `<span class="num">${tour.i + 1}</span>`}<h3>${esc(nm(s))}</h3>
    ${'speechSynthesis' in window ? `<button class="x" id="tsp" aria-pressed="${!!tour.speak}" aria-label="${esc(t('readAloud'))}" title="${esc(t('readAloud'))}">${tour.speak ? '🔊' : '🔈'}</button>` : ''}<button class="x" id="tx" aria-label="${esc(t('endTour'))}">✕</button></div>
    <div style="font-size:12px;color:var(--muted)">${st ? `<b style="color:var(--brand)">${esc(st.era[lang])}</b> · ` : ''}${esc(tour.t[lang])} · ${esc(t('stopOf', tour.i + 1, n))}</div>
    ${timeline}<p>${esc(note)}</p>
    <div class="ctl"><button class="btn" id="tp" ${tour.i === 0 ? 'disabled style="opacity:.4"' : ''}>‹ ${esc(t('prev'))}</button>
    <button class="btn" id="ta" aria-pressed="${tour.auto}">${tour.auto ? '❚❚' : '▶'} ${esc(t('auto'))}</button>
    <button class="btn solid" id="tn">${last ? esc(t('endTour')) : esc(t('next')) + ' ›'}</button></div>`;
  $('#tx').onclick = () => endTour(); $('#tp').onclick = () => goStop(tour.i - 1);
  $('#tn').onclick = () => last ? (toast(t('finished')), endTour()) : goStop(tour.i + 1);
  $('#ta').onclick = () => { tour.auto = !tour.auto; schedule(); goStop(tour.i); };
  document.querySelectorAll('#tourbar .tl button').forEach(b => b.onclick = () => goStop(+b.dataset.k));
  if ($('#tsp')) $('#tsp').onclick = () => { tour.speak = !tour.speak; if (!tour.speak) speechSynthesis.cancel(); goStop(tour.i); };
  speak(tour.speak ? note : '');
  schedule(); writeCamera();
}
const advance = () => { if (!tour) return; tour.i < tour.stopsR.length - 1 ? goStop(tour.i + 1) : (toast(t('finished')), endTour()); };
function schedule() { clearTimeout(autoTimer); if (tour?.auto && !tour.speak) autoTimer = setTimeout(advance, 14000); }
// Read-aloud narration (browser speech synthesis); with auto-play on, the tour advances when the narration ends
function speak(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); if (!text) return;
  const u = new SpeechSynthesisUtterance(text); u.lang = lang === 'zh' ? 'zh-TW' : 'en-US'; u.rate = lang === 'zh' ? 1 : .95;
  const v = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith(u.lang)); if (v) u.voice = v;
  const myTour = tour, myStop = tour?.i;
  u.onend = () => { if (tour && tour === myTour && tour.i === myStop && tour.auto && tour.speak) autoTimer = setTimeout(advance, 1500); };
  speechSynthesis.speak(u);
}
function endTour(silent) {
  clearTimeout(autoTimer); try { speechSynthesis.cancel(); } catch {} tourMarkers.forEach(m => m.remove()); tourMarkers = [];
  if (!tour) return; tour = null; setRoute([]); $('#tourbar').hidden = true; document.body.classList.remove('touring');
  if (selected?.kind === 'b') setSel(selected.id, false); selected = null;
  if (!silent) { map.flyTo({ ...HOME, padding: pad(), duration: 1600 }); writeCamera(); }
}

/* ---------------- settings ---------------- */
const LAYER_KEYS = [['pay','payEntrance'],['pcar','carPark'],['pmoto','motoPark'],['exit','gates'],['bus','bus'],['food','food'],['sight','sights'],['aed','k_aed'],['sos','k_sos'],['police','k_police'],['atm','atm']];
function viewSettings() {
  const sw = (id, on, label) => `<label class="row"><span>${esc(label)}</span><input type="checkbox" class="switch" id="${id}" ${on ? 'checked' : ''}></label>`;
  view.innerHTML = header(t('tSettings')) + `<div class="pad">
    <div class="row"><span>${esc(t('language'))}</span><span class="seg"><button data-lang="auto" aria-pressed="${langPref==='auto'}" title="${esc(t('sysLangIs', sysLang() === 'zh' ? '中文' : 'English'))}">${esc(t('auto'))}</button><button data-lang="zh" aria-pressed="${langPref==='zh'}">中文</button><button data-lang="en" aria-pressed="${langPref==='en'}">English</button></span></div>
    <div class="row"><span>${esc(t('theme'))}</span><span class="seg">${['auto','light','dark'].map(v => `<button data-theme-v="${v}" aria-pressed="${themePref===v}">${esc(t(v === 'auto' ? 'auto' : v === 'light' ? 'themeLight' : 'themeDark'))}</button>`).join('')}</span></div>
    <div class="row"><span>${esc(t('basemap'))}</span><span class="seg">${['streets','light','satellite'].map(b => `<button data-base="${b}" aria-pressed="${settings.base===b}">${esc(t(b))}</button>`).join('')}</span></div>
    ${sw('s3d', settings.b3d, t('b3d'))}${sw('scity', settings.city3d, t('city3d'))}${sw('slab', settings.labels, t('labels'))}
    <div class="sec">${esc(t('layers'))}</div>${LAYER_KEYS.map(([k, l]) => sw('L_' + k, !!settings.layers[k], t(l))).join('')}
    <button class="btn" id="og" style="width:100%;margin-top:16px">${esc(t('openGuide'))}</button>
    <p class="note">${esc(t('data', D.updated))}</p>${disclaimerHTML()}</div>`;
  view.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { langPref = b.dataset.lang; store.set('lang', langPref); lang = langPref === 'auto' ? sysLang() : langPref; applyLang(); viewSettings(); });
  view.querySelectorAll('[data-theme-v]').forEach(b => b.onclick = () => { themePref = b.dataset.themeV; store.set('theme', themePref); applyTheme(); viewSettings(); });
  view.querySelectorAll('[data-base]').forEach(b => b.onclick = async () => { settings.base = b.dataset.base; saveSettings(); viewSettings(); map.setStyle(await styleFor(settings.base), { diff:false }); });
  $('#s3d').onchange = e => { settings.b3d = e.target.checked; saveSettings(); map.setLayoutProperty('ncku-3d', 'visibility', settings.b3d ? 'visible' : 'none'); map.setLayoutProperty('ncku-flat', 'visibility', settings.b3d ? 'none' : 'visible'); };
  $('#scity').onchange = e => { settings.city3d = e.target.checked; saveSettings(); map.getStyle().layers.filter(l => l.type === 'fill-extrusion' && !l.id.startsWith('ncku')).forEach(l => map.setLayoutProperty(l.id, 'visibility', settings.city3d ? 'visible' : 'none')); };
  $('#slab').onchange = e => { settings.labels = e.target.checked; saveSettings(); refreshLabels(); };
  LAYER_KEYS.forEach(([k]) => $('#L_' + k).onchange = e => { settings.layers[k] = e.target.checked; saveSettings(); refreshMarkers(); });
  $('#og').onclick = openGuide;
}

/* ---------------- misc ---------------- */
function locate(cb) {
  if (!navigator.geolocation) return toast(t('locErr'));
  $('#loc').classList.add('on');
  navigator.geolocation.getCurrentPosition(p => {
    meLL = [p.coords.latitude, p.coords.longitude];
    if (!meMarker) { const el = document.createElement('div'); el.className = 'me'; meMarker = new maplibregl.Marker({ element: el }).setLngLat([meLL[1], meLL[0]]).addTo(map); } else meMarker.setLngLat([meLL[1], meLL[0]]);
    if (typeof cb === 'function') cb(); else if (inArea(meLL)) map.flyTo({ center:[meLL[1], meLL[0]], zoom: Math.max(map.getZoom(), 17), padding: pad() }); else toast(t('outside'));
  }, () => { $('#loc').classList.remove('on'); toast(t('locErr')); }, { enableHighAccuracy: true, timeout: 10000 });
}
const disclaimerHTML = () => `<div class="note disc"><b>${esc(t('disclaimerT'))}</b><br>${esc(t('disclaimer'))}<br><a href="${OFFICIAL}" target="_blank" rel="noopener">↗ ${esc(t('official'))}（nckumap.ncku.edu.tw）</a></div>`;
const OFFICIAL = 'https://nckumap.ncku.edu.tw/';
const GUIDE = {
  en: `<h2>Visiting NCKU</h2><p>National Cheng Kung University's main campuses sit directly behind <b>Tainan Railway Station</b>. Tap any 3D building for details, parking and gates. Drag with two fingers (or right-drag) to tilt and rotate.</p>
  <h3>Getting here</h3><ul><li><b>Train:</b> take Tainan Station's rear (east) exit and walk along Daxue Rd. to Kuang-Fu campus, about 5 minutes.</li>
  <li><b>High Speed Rail:</b> from THSR Tainan, take the TRA Shalun Line to Tainan Station.</li>
  <li><b>Car:</b> most campus lots need an NCKU permit. Use a <b>P$</b> pay entrance (Dongfeng Rd. / Xiaodong Rd.) or the hospital car park.</li></ul>
  <h3>Building codes</h3><p>Rooms are written like <b>B502-12</b>: the letter is the campus, the number the building. Search the code to jump there.</p>
  <h3>Tours</h3><p>Open <b>Tours</b> for guided fly-throughs: Heritage Walk, First-Day Visitor, Science &amp; Engineering.</p>`,
  zh: `<h2>成大訪客指南</h2><p>成功大學主要校區就在<b>臺南火車站</b>後站旁。點任一棟 3D 建築可查看資訊、停車與校門。雙指拖曳（或右鍵拖曳）可傾斜與旋轉地圖。</p>
  <h3>交通</h3><ul><li><b>火車：</b>臺南火車站後站出口沿大學路步行約 5 分鐘即達光復校區。</li><li><b>高鐵：</b>高鐵臺南站轉乘臺鐵沙崙線至臺南站。</li>
  <li><b>開車：</b>校內多數停車場需本校停車證，請使用 <b>P$</b> 收費入口（東豐路、小東路）或成大醫院停車場。</li></ul>
  <h3>建築代碼</h3><p>教室寫作 <b>B502-12</b>：字母為校區、數字為建築，搜尋代碼即可定位。</p><h3>導覽</h3><p>「導覽」分頁提供校史散步、訪客第一天、理工巡禮三條飛行導覽。</p>`
};
function openGuide() { const d = $('#guide'); d.innerHTML = `<div class="gin"><button class="x" aria-label="Close">✕</button>${GUIDE[lang]}<h3>${esc(t('disclaimerT'))}</h3>${disclaimerHTML()}</div>`; d.querySelector('.x').onclick = () => d.close(); try { d.showModal(); } catch { d.setAttribute('open', ''); } }
function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
  $('#tiltLbl').textContent = map && map.getPitch() > 10 ? t('tilt2d') : t('tilt3d');
  refreshLabels(); if (map) refreshMarkers();
  if (tour) goStop(tour.i);
}
function panelSize(s) { const p = $('#panel'); p.classList.remove('full', 'mini'); if (s) p.classList.add(s); document.body.classList.toggle('pfull', s === 'full'); document.body.classList.toggle('pmini', s === 'mini'); }

function loadScript(srcs) { return new Promise((res, rej) => { const tryN = i => { if (i >= srcs.length) return rej(); const s = document.createElement('script'); s.src = srcs[i]; s.onload = res; s.onerror = () => { s.remove(); tryN(i + 1); }; document.head.append(s); }; tryN(0); }); }

async function boot() {
  try { if (!window.maplibregl) await loadScript(['https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.min.js', 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js']); }
  catch { $('#loading').innerHTML = '<span>Map library failed to load.</span>'; return; }
  const all = await loadData(); D = all.places; FP = all.footprints; DESC = all.desc; GR = all.ground;
  buildItems();
  try { await initMap(); } catch (e) { $('#loading').innerHTML = `<span>${esc(t('noGL'))}</span>`; console.error(e); return; }
  applyLang();
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab));
  $('#pcol').onclick = () => {
    const c = document.body.classList.toggle('pcollapsed');
    $('#pcol').textContent = c ? '‹' : '›'; $('#pcol').setAttribute('aria-label', c ? 'Show panel' : 'Hide panel');
    setTimeout(() => { applyViewport(false); map.easeTo({ padding: pad(), duration: 400 }); }, 260);
  };
  $('#grab').onclick = () => { const p = $('#panel'); panelSize(p.classList.contains('full') ? 'mini' : p.classList.contains('mini') ? '' : 'full'); };
  document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); setTab('search'); } if (e.key === 'Escape' && tour) endTour(); });
  setTab('places');
  const place = QS.get('place'), tr = QS.get('tour');
  if (tr) startTour(tr); else if (place && BY_ID.get(place)) openPlace(BY_ID.get(place), { fly: !QS.get('lat') });
  if (!store.get('seenGuide3d') && !place && !tr) { store.set('seenGuide3d', 1); openGuide(); }
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.__NCKU_DATA__) navigator.serviceWorker.register('sw.js').catch(() => {});
}
boot();
}
