#!/bin/bash
# Download the OpenStreetMap data this model is built from, then rebuild data.json.
# Usage: ./fetch_osm.sh            (uses this airport's area)
#        ./fetch_osm.sh S,W,N,E    (any other area)
set -e
cd "$(dirname "$0")"
B=${1:-34.370,135.201,34.522,135.421}
mkdir -p osm
Q1="[out:json][timeout:180];(way[\"aeroway\"]($B);node[\"aeroway\"]($B);relation[\"aeroway\"]($B);way[\"building\"]($B);relation[\"building\"]($B););out body;>;out skel qt;"
Q2="[out:json][timeout:180];(way[\"highway\"~\"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|motorway_link|trunk_link|primary_link|secondary_link|tertiary_link|service|track)$\"]($B);way[\"railway\"~\"^(rail|subway|light_rail|monorail)$\"]($B);way[\"natural\"~\"^(water|wood|scrub|grassland|wetland)$\"]($B);relation[\"natural\"~\"^(water|wood|scrub|wetland)$\"]($B);way[\"waterway\"~\"^(river|canal|drain|stream)$\"]($B);way[\"landuse\"~\"^(grass|forest|meadow|recreation_ground|cemetery|construction|farmland|orchard|plantation|village_green)$\"]($B);relation[\"landuse\"~\"^(forest|farmland|orchard|meadow)$\"]($B);way[\"leisure\"~\"^(park|pitch|garden|playground|golf_course)$\"]($B);way[\"amenity\"=\"parking\"]($B);node[\"natural\"=\"tree\"]($B);way[\"man_made\"]($B);way[\"natural\"=\"coastline\"]($B););out body;>;out skel qt;"
fetch() { for i in 1 2 3 4 5; do
  curl -s -m 240 -A "airport-3d-viewer/1.0" --data-urlencode "data=$1" https://overpass-api.de/api/interpreter -o "$2"
  head -c 1 "$2" | grep -q '{' && return 0; echo "Overpass busy, retrying in 30 s..."; sleep 30; done; return 1; }
fetch "$Q1" osm/airport.json
fetch "$Q2" osm/surroundings.json
python3 build_data.py osm/airport.json data.json osm/surroundings.json
echo "data.json rebuilt"
