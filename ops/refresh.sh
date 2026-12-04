#!/usr/bin/env bash
# Twice-yearly NCKU GIS refresh. Runs on a machine INSIDE Taiwan / the NCKU network
# (db.nckumap.ncku.edu.tw does not answer GitHub's cloud runners).
#
# What it does: pull main → re-fetch places/footprints/ground → if anything changed, push branch
# `data-refresh` and open (or update) a pull request. Nothing reaches the live site until you merge.
#
# Needs: git, and either node ≥ 20 or podman (falls back to a node:22 container).
# Env:   GH_TOKEN  fine-grained token for this one repo: Contents RW + Pull requests RW
#        REPO_DIR  checkout location (default ~/ncku-map)
set -euo pipefail
REPO=hanamichisakuragiking/ncku-map
REPO_DIR=${REPO_DIR:-$HOME/ncku-map}
: "${GH_TOKEN:?set GH_TOKEN (see ops/README.md)}"
URL="https://x-access-token:${GH_TOKEN}@github.com/${REPO}.git"

[ -d "$REPO_DIR/.git" ] || git clone -q "$URL" "$REPO_DIR"
cd "$REPO_DIR"
git config user.name  hanamichisakuragiking
git config user.email 175994918+hanamichisakuragiking@users.noreply.github.com
git fetch -q "$URL" main && git checkout -q -B data-refresh FETCH_HEAD

run() {
  if command -v node >/dev/null && node -e 'process.exit(+process.versions.node.split(".")[0]<20)'; then node "$@"
  else podman run --rm -v "$PWD:/w:Z" -w /w docker.io/library/node:22-alpine node "$@"; fi
}
run scripts/fetch-nckumap.mjs
run scripts/fetch-gis-geometry.mjs

if git diff --quiet -- data/; then echo "no changes"; exit 0; fi
git add data/ && git commit -qm "data: twice-yearly refresh from NCKU GIS ($(date +%F))"
git push -qf "$URL" data-refresh

body="Automated refresh of places, 3D footprints and ground layers from db.nckumap.ncku.edu.tw.\n\n$(git diff --stat HEAD~1 -- data/ | tail -1)\n\nCheck the preview, then merge to publish."
open=$(curl -fsS -H "Authorization: Bearer $GH_TOKEN" "https://api.github.com/repos/$REPO/pulls?head=${REPO%%/*}:data-refresh&state=open" | grep -c '"number"' || true)
if [ "$open" = 0 ]; then
  curl -fsS -X POST -H "Authorization: Bearer $GH_TOKEN" "https://api.github.com/repos/$REPO/pulls" \
    -d "{\"title\":\"data: refresh from NCKU GIS ($(date +%F))\",\"head\":\"data-refresh\",\"base\":\"main\",\"body\":\"$body\"}" >/dev/null
  echo "pull request opened"
else echo "existing pull request updated"; fi
