# NCKU 3D Campus Map & Tours · 成大 3D 校園地圖

### 👉 [開啟地圖 Open the map: hanamichisakuragiking.github.io/ncku-map](https://hanamichisakuragiking.github.io/ncku-map/)

[English version](https://hanamichisakuragiking.github.io/ncku-map/?lang=en) · [百年校史散步 / A Century of NCKU tour](https://hanamichisakuragiking.github.io/ncku-map/?tour=heritage)

An interactive **3D** campus map with guided tours for **National Cheng Kung University**, in the style of virtual-tour platforms like Circuit/Concept3D (e.g. Colorado Mesa's tour map), built for visiting scholars and guests. Bilingual (English / 繁體中文), static, no API keys, deployable to GitHub Pages.

- **Real 3D campus**: NCKU's own GIS building footprints, extruded by each building's recorded floor count (e.g. CSIE new building 12F, library 5F). Tilt, rotate, tap any building.
- **Places / Tours / Search / Directions / Settings** panel (side panel on desktop, bottom sheet on mobile).
- **Guided tours** that fly the camera stop to stop with narration: *Heritage Walk* (Qing city wall → Japanese-era barracks → post-war campus), *First-Day Visitor*, *Science & Engineering*. Auto-play supported.
- **Shareable camera links** in the same shape as Circuit: `?b=-18&lat=22.9985&long=120.2195&p=58&z=16.4&place=B013` (bearing, pitch, zoom), plus `&tour=heritage`.
- **Visitor parking logic**: every building lists the nearest *pay* entrance usable by visitors first, then permit lots (car / scooter, capacity, walking time).
- **Search** by Chinese/English name, nickname (資工系館, 總圖, 光一舍), department or building code (`B502`).
- **Basemaps**: streets / light (OpenFreeMap vector tiles) and satellite (Esri World Imagery); 3D city context buildings toggle.
- Installable PWA with offline cache.

Stack: [MapLibre GL JS](https://maplibre.org/) 4.7 (open-source fork of Mapbox GL), plain JS/CSS, no build step.

## Disclaimer / 免責聲明

本地圖僅供參考。建築、停車等資訊整理自成大公開地理資訊系統，可能未即時反映最新異動；如有出入，請以成大官方校園地圖 [nckumap.ncku.edu.tw](https://nckumap.ncku.edu.tw/) 為準。本站不提供個別諮詢服務，相關問題請逕洽成大各權責單位。

This map is provided for reference only. Building, parking and other information is compiled from NCKU's public GIS data and may not reflect recent changes. If anything differs, the official NCKU campus map at [nckumap.ncku.edu.tw](https://nckumap.ncku.edu.tw/) prevails. This site does not provide individual support; for questions, please contact the relevant NCKU offices directly.

## Data

`data/places.json` (places), `data/footprints.json` (196 building outlines + floor counts, delta-encoded) and `data/descriptions.json` (building histories, zh + English summaries) are curated snapshots of the university's own public GIS service (`db.nckumap.ncku.edu.tw`: GeoServer WFS layers `gis_building`, `gis_parkingArea`, `gis_campusexit`, `gis_busstop`, `gis_aed`, and others, plus the `buildinfo.htm` search API for zh/en names). It contains 126 visitor-relevant buildings, 40 parking areas, 49 gates, 19 bus stops, 40 AEDs, food, ATMs, landmarks, SOS kiosks, and campus police.

Refresh it:

```bash
node scripts/fetch-nckumap.mjs        # keeps the curated English names; adds new buildings that have a code
node scripts/fetch-nckumap.mjs --all  # include every structure (sheds, substations, …)
node scripts/fetch-gis-geometry.mjs   # 3D footprints + floor counts, campus outline, roads, fields, ponds, green
```

**Automatic refresh every 6 months:** the NCKU GIS server doesn't answer GitHub's cloud runners, so the
refresh runs from a campus Linux machine with a systemd timer (15 Feb / 15 Aug) and opens a pull request
for review. Setup: [`ops/README.md`](ops/README.md). Walking routes (`paths.json`, from OpenStreetMap)
rebuild themselves weekly in GitHub Actions.

Schema (arrays keep the file small):

```
b:    [buildId, code, zh, en, keywords, lat, lng]
p:    [zh, en, carSpaces, scooterSpaces, access(permit|resident|other), lat, lng]
exit/bus/aed/...: [zh, lat, lng] or [zh, en, lat, lng]
```

To add a nickname or department, append it to a building's `keywords`. Search matches it immediately.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
node scripts/build-preview.mjs  # single-file bundle → dist/preview.html
```

## Deploy

1. Push to GitHub.
2. In **Settings → Pages**, set **Source: GitHub Actions**.
3. Every push to `main` deploys through `pages.yml`.

Base maps come from OpenStreetMap and the NLSC Taiwan e-Map / aerial photo (toggle with the layers button).

## License

Code: MIT. Campus data © National Cheng Kung University, from its public GIS. Map tiles © OpenStreetMap contributors / 內政部國土測繪中心.
