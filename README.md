# NCKU Map+ · 成大校園地圖

A fast, bilingual (English / 繁體中文) campus map for **National Cheng Kung University**, built for visiting scholars and guests who need to find a building, a department, a gate, or somewhere to park.

It's a static site: no server and no build step. It deploys to GitHub Pages and works offline once you've opened it.

## Compared with nckumap.ncku.edu.tw

| | nckumap.ncku.edu.tw | NCKU Map+ |
|---|---|---|
| Search | Building name only | Name (zh/en), nickname (資工系館, 總圖, 光一舍), department, building code (`B502`) |
| English | Partial | Full UI and building names, plus gate and bus-stop names translated automatically |
| Parking | Separate page, permit lots only | Per building: nearest **pay entrance** for visitors, then permit lots, with car/scooter toggle, capacity, and walking time |
| Directions | — | One tap opens Google Maps for walking or driving. **Drive** goes to the nearest pay-parking entrance, not a permit-only basement. |
| Mobile | Desktop layout | Mobile-first bottom sheet, installable PWA, offline cache |
| Sharing | — | Deep links: `…/#B013` (library) or `…/#A605` (building code) |
| Visitor guide | — | Train, HSR, bus, and car instructions, campus letters, and how room codes work |

## Data

`data/places.json` is a curated snapshot of the university's own public GIS service (`db.nckumap.ncku.edu.tw`: GeoServer WFS layers `gis_building`, `gis_parkingArea`, `gis_campusexit`, `gis_busstop`, `gis_aed`, and others, plus the `buildinfo.htm` search API for zh/en names). It contains 126 visitor-relevant buildings, 40 parking areas, 49 gates, 19 bus stops, 40 AEDs, food, ATMs, landmarks, SOS kiosks, and campus police.

Refresh it:

```bash
node scripts/fetch-nckumap.mjs        # keeps the curated English names; adds new buildings that have a code
node scripts/fetch-nckumap.mjs --all  # include every structure (sheds, substations, …)
```

A weekly GitHub Action (`refresh-data.yml`) runs the script and opens a PR when anything changes.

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
