# Automatic data refresh (every 6 months)

The map's GIS data (buildings, parking, gates, 3D footprints, campus ground layers) comes from
`db.nckumap.ncku.edu.tw`. **That server does not answer GitHub's cloud runners** (they time out from
outside Taiwan), so the refresh has to run on a Linux machine that can reach it — any campus server works.

Each run re-fetches everything, refuses to write if a layer suddenly shrinks by more than 20 %
(a broken server response must not wipe the map), and opens a pull request. **Nothing goes live until you
merge the PR**; merging triggers the normal Pages deploy.

Schedule: 15 February and 15 August, 03:17 Taipei (after each semester's building changes).
`Persistent=true` catches up if the machine was off.

## Install (rootless, as a normal user — RHEL / Rocky)

1. Create a fine-grained token at GitHub → Settings → Developer settings → Fine-grained tokens:
   repository access **only `ncku-map`**, permissions **Contents: Read and write**, **Pull requests: Read and write**.
   Set an expiry (e.g. 1 year) and a calendar reminder to renew it.
2. On the server:
   ```bash
   git clone https://github.com/hanamichisakuragiking/ncku-map.git ~/ncku-map
   install -m 600 /dev/null ~/.config/ncku-map-refresh.env
   echo 'GH_TOKEN=github_pat_xxx' > ~/.config/ncku-map-refresh.env      # paste your token
   mkdir -p ~/.config/systemd/user
   cp ~/ncku-map/ops/ncku-map-refresh.{service,timer} ~/.config/systemd/user/
   systemctl --user daemon-reload
   systemctl --user enable --now ncku-map-refresh.timer
   loginctl enable-linger "$USER"        # keep user timers running without a login session
   ```
3. Test once now: `systemctl --user start ncku-map-refresh.service && journalctl --user -u ncku-map-refresh -n 30`

Needs `git` plus Node ≥ 20 **or** Podman (it falls back to a `node:22-alpine` container).

## Run by hand instead

```bash
node scripts/fetch-nckumap.mjs        # places.json  (buildings, parking, gates, bus stops, AED, shops…)
node scripts/fetch-gis-geometry.mjs   # footprints.json + ground.json
```
then commit and push as usual.

Walking routes (`paths.json`, from OpenStreetMap) are separate: GitHub can reach OSM, so that one
already rebuilds itself weekly in Actions.
