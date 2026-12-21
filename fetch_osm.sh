#!/bin/bash
# Download the OpenStreetMap data this model is built from, then rebuild data.json.
# Usage: ./fetch_osm.sh
set -e
cd "$(dirname "$0")"
# south,west,north,east. Keep other stadiums out of this area: build_data.py centres on the first one it finds
B=40.445,-3.699,40.461,-3.678
mkdir -p osm
Q="[out:json][timeout:180];(way[\"leisure\"=\"stadium\"]($B);way[\"building\"]($B);relation[\"building\"]($B);way[\"highway\"~\"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link|service|pedestrian)$\"]($B);way[\"natural\"~\"^(water|wood|tree_row)$\"]($B);way[\"landuse\"~\"^(grass|recreation_ground)$\"]($B);way[\"leisure\"~\"^(park|garden|pitch)$\"]($B);way[\"amenity\"=\"parking\"]($B);node[\"natural\"=\"tree\"]($B););out body;>;out skel qt;"
# a busy server answers with an error page, and a timed-out query with partial data and a "remark": retry both
for i in 1 2 3 4 5; do
  curl -s -m 240 -A "stadium-3d-viewer/1.0" --data-urlencode "data=$Q" https://overpass-api.de/api/interpreter -o osm/bernabeu_madrid.json || true
  if head -c 1 osm/bernabeu_madrid.json | grep -q '{' && ! grep -q '^  "remark"' osm/bernabeu_madrid.json; then ok=1; break; fi
  echo "Overpass busy, retrying in 30 s..."; sleep 30; done
[ "$ok" = 1 ] || { echo "Could not download the map data" >&2; exit 1; }
python3 build_data.py osm/bernabeu_madrid.json data.json
echo "data.json rebuilt"
