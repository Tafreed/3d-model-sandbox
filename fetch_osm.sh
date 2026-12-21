#!/bin/bash
# Download the OpenStreetMap data this model is built from, then rebuild data.json.
# Usage: ./fetch_osm.sh
set -e
cd "$(dirname "$0")"
# areas are south,west,north,east: the airport, buildings and parking; roads and rail; landscape and reservoirs
B=51.448,-0.508,51.492,-0.410
W=51.436,-0.528,51.504,-0.395
L=51.430,-0.540,51.507,-0.390
mkdir -p osm
Q1="[out:json][timeout:180];(way[\"aeroway\"]($B);node[\"aeroway\"]($B);relation[\"aeroway\"]($B);way[\"building\"]($B);relation[\"building\"]($B);)->.a;.a out body;.a >->.b;(.b; - .a;);out body qt;"
Q2="[out:json][timeout:180];(way[\"highway\"~\"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link|service|track)$\"]($W);way[\"railway\"~\"^(rail|subway|light_rail|monorail)$\"]($W);way[\"natural\"~\"^(water|wood|scrub|grassland|wetland|tree_row|coastline)$\"]($L);relation[\"natural\"~\"^(water|wood|scrub|grassland|wetland)$\"]($L);way[\"waterway\"~\"^(river|canal|drain|stream)$\"]($L);way[\"landuse\"~\"^(grass|forest|meadow|recreation_ground|cemetery|construction|farmland|orchard|allotments|plantation|village_green|reservoir|basin)$\"]($L);relation[\"landuse\"~\"^(grass|forest|meadow|recreation_ground|cemetery|farmland|orchard|allotments|village_green|reservoir|basin)$\"]($L);way[\"leisure\"~\"^(park|pitch|garden|playground|golf_course|nature_reserve|track)$\"]($L);relation[\"leisure\"~\"^(park|pitch|garden|playground|golf_course|nature_reserve)$\"]($L);way[\"amenity\"=\"parking\"]($B);relation[\"amenity\"=\"parking\"]($B);node[\"natural\"=\"tree\"]($B);way[\"man_made\"]($W);)->.a;.a out body;.a >->.b;(.b; - .a;);out body qt;"
# a busy server answers with an error page, and a timed-out query with partial data and a "remark": retry both
fetch() { for i in 1 2 3 4 5; do
  curl -s -m 240 -A "airport-3d-viewer/1.0" --data-urlencode "data=$1" https://overpass-api.de/api/interpreter -o "$2" || true
  if head -c 1 "$2" | grep -q '{' && ! grep -q '^  "remark"' "$2"; then return 0; fi
  echo "Overpass busy, retrying in 30 s..."; sleep 30; done; echo "Could not download $2" >&2; return 1; }
fetch "$Q1" osm/airport.json
fetch "$Q2" osm/surroundings.json
python3 build_data.py osm/airport.json data.json osm/surroundings.json
echo "data.json rebuilt"
