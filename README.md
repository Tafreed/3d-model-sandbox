# London Heathrow Airport in 3D (LHR / EGLL)

An interactive 3D model of **London Heathrow**, built in the browser with three.js from real
[OpenStreetMap](https://www.openstreetmap.org/copyright) layout data. Pan, rotate and zoom around the whole airfield,
click any runway, taxiway, stand, gate, building or aircraft for details, and switch to night lighting.

## What's in it

- Runways with painted designators, threshold and touchdown markings, displaced thresholds and stopways
- Named taxiways, numbered stands and gates, all labelled like real airfield signs; click anything for details
- Detailed terminals, control tower, hangars and jet bridges
- Surrounding city buildings, roads and flyovers, rail, water, parks, trees and standing traffic
- Airfield signs, PAPI lights, approach-light structures, apron light masts and ground support vehicles
- Airliners including the A320neo, A321neo, A330, A340, A350, A380, 747, 767, 777 and 787 families and a preserved
  Concorde, in colours modelled on real airlines, plus moving A340-600 and A380 flights to follow
- Search, browse lists, preset views, layer switches, night lighting and a follow-the-flight camera
- Parallel runways 09L/27R and 09R/27L
- Theatre.js director controls: a camera sequence with a timeline bar you can play and scrub, and Theatre.js Studio for editing it

## Run it

Everything runs from this folder, with no build step and no internet connection needed.

- **macOS:** double-click `start.command`. It serves the folder on `127.0.0.1` (port 8790, or the next free one) and
  opens your default browser. Close its Terminal window to stop it.
- **Anywhere:** start any static server in this folder and open `index.html`, for example

  ```bash
  python3 -m http.server 8790 --bind 127.0.0.1
  ```

  then visit http://127.0.0.1:8790/index.html. Opening `index.html` straight from the file system does not work,
  because browsers block module scripts and `data.json` on `file://` pages.

Add `?dev` to the address to reload the detail modules without caching and expose `window.__dev` for debugging.

### Controls

| Action | Mouse / trackpad | Touch |
|---|---|---|
| Move | drag | one finger |
| Tilt and turn | right-drag | two fingers |
| Zoom | scroll | pinch |
| Details | click anything | tap |

Use **Views** for preset camera positions, **Show** to switch layers, **Browse everything** or the search box to fly
to any runway, taxiway, stand, gate, building or parked aircraft, and **Follow the next flight** to ride along.

## How it's built

| Path | What it does |
|---|---|
| `index.html` | The page: renderer, airfield (runways, markings, taxiways, aprons), aircraft, labels, UI |
| `data.json` | Airport and surroundings from OpenStreetMap, in local metres (one record per line) |
| `detail/landmarks.js` | Terminals, control tower, hangars, jet bridges |
| `detail/city.js` | City buildings with roofs, parapets, balconies, shopfronts and rooftop clutter |
| `detail/surroundings.js` | Roads and flyovers, rail, water, green space, parking, tanks, trees, standing traffic |
| `detail/airside.js` | Airfield signs, PAPI, approach-light structures, apron masts, ground support vehicles |
| `detail/CONTRACT.md` | The interface the four detail modules build against |
| `build_data.py` | Turns OpenStreetMap downloads into `data.json` |
| `fetch_osm.sh` | Downloads fresh OpenStreetMap data for this airport and rebuilds `data.json` |
| `vendor/` | three.js and the Barlow fonts, bundled so the model runs offline |

Online (any host that is not `localhost`), the page loads three.js and the fonts from jsDelivr and Google Fonts
instead of `vendor/`. Everything is deterministic: there is no `Math.random`, so the model looks the same on every visit.

### Refresh the map data

```bash
./fetch_osm.sh
```

This downloads the airport (`51.448,-0.508,51.492,-0.410`) and its surroundings (up to `51.430,-0.540,51.507,-0.390`) from the Overpass API
into `osm/` (ignored by git) and rebuilds `data.json`. Areas are south, west, north, east. The map changes over time, so a
rebuilt model can differ from the one committed here.

## Accuracy

- Layout, names and positions come from OpenStreetMap and are only as complete as the map.
- Building heights are estimated where the map gives none; the detail modules add plausible, generic detail.
- Aircraft types are placed for illustration; it is not live traffic. Airline colours belong to their owners, and this is
  an unofficial model.
- Built in a separate session on the same engine. Theatre.js is vendored in `vendor/theatre/`: `@theatre/core` is Apache-2.0 and `@theatre/studio` is AGPL-3.0, so check those terms before reusing Studio.

## Credits and licences

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open
  Database License (ODbL). Keep this attribution if you share the model or its `data.json`.
- [three.js](https://threejs.org) r165, MIT licence (`vendor/three/LICENSE`).
- [Barlow](https://fonts.google.com/specimen/Barlow) fonts, SIL Open Font License (`vendor/fonts/OFL.txt`).
