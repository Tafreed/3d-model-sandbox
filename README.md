# Atlanta Airport in 3D (ATL / KATL)

An interactive 3D model of **Hartsfield-Jackson Atlanta International Airport**, built in the browser with three.js and
Theatre.js from [OpenStreetMap](https://www.openstreetmap.org/copyright) layout data. Pan, rotate and zoom around the
airfield, click things for details, and switch to night lighting.

## What's in it

- All five parallel runways: 08L/26R, 08R/26L, 09L/27R, 09R/27L and 10/28, with 10/28 crossing Interstate 285 on a bridge
- 102 named taxiways, 364 stands and 201 gates
- Concourses T, A, B, C, D, E and F, the Domestic Terminal with its translucent kerbside canopies, and the
  Maynard H. Jackson Jr. International Terminal
- The 121.3 m air traffic control tower, cargo terminals, the Delta Flight Museum 747-400 and the Porsche test track
- Airfield signs, PAPI and approach-light structures, the Taxiway Victor blast screen and ground support vehicles
- South Atlanta around it: homes, hotels and parking decks, I-85, I-285 and I-75, the ATL SkyTrain and MARTA rail,
  woods and ponds
- Airliners including the A220, A321neo, A330, A340, A350, A380, 737-900ER, 747, 757, 767, 777 and 787 families
- Three moving flights to follow, plus a guided tour on a Theatre.js timeline you can play or scrub

## Run it

Everything runs from this folder, with no build step and no internet connection needed.

- **macOS:** double-click `start.command`. It serves the folder on `127.0.0.1` (port 8795, or the next free one) and
  opens your default browser. Close its Terminal window to stop it.
- **Anywhere:** start any static server in this folder and open `index.html`, for example

  ```bash
  python3 -m http.server 8795 --bind 127.0.0.1
  ```

  then visit http://127.0.0.1:8795/index.html. Opening `index.html` straight from the file system does not work,
  because browsers block module scripts and `data.json` on `file://` pages.

Add `?dev` to the address to reload the detail modules without caching and expose `window.__dev` for debugging.

### Controls

| Action | Mouse / trackpad | Touch |
|---|---|---|
| Move | drag | one finger |
| Tilt and turn | right-drag | two fingers |
| Zoom | scroll | pinch |
| Details | click | tap |

The side panel has preset views, layer switches and browse lists. The bar at the bottom plays the tour, and
**Theatre.js Studio** opens the timeline editor.

## How it's built

| Path | What it does |
|---|---|
| `index.html` | The page: renderer, airfield, aircraft, labels, UI and the Theatre.js tour |
| `data.json` | Airport and surroundings in local metres (one record per line) |
| `detail/landmarks.js` | Terminals, concourses, control tower and the I-285 bridge portals |
| `detail/city.js` | Homes, hotels and parking decks around the airport |
| `detail/surroundings.js` | Interstates, traffic, rail, water, woods and fuel tanks |
| `detail/airside.js` | Airfield signs, approach lighting, apron masts and ground support vehicles |
| `detail/CONTRACT.md` | The interface the detail modules build against |
| `build_data.py` | Turns the OpenStreetMap downloads into `data.json` |
| `fetch_osm.sh` | Downloads fresh OpenStreetMap data and rebuilds `data.json` |
| `vendor/` | three.js, Theatre.js and the Barlow fonts, bundled so the model runs offline |

Online, the page loads the libraries and fonts from public CDNs instead of `vendor/`.

### Refresh the map data

```bash
./fetch_osm.sh
```

This downloads the airport (`33.605,-84.472,33.668,-84.385`) and its wider surroundings (`33.595,-84.485,33.678,-84.372`) from the
Overpass API into `osm/` (ignored by git) and rebuilds `data.json`. Areas are south, west, north, east. The map changes over time, so a rebuilt model can differ from the one committed here.

## Accuracy

- Layout and names come from OpenStreetMap and are only as complete as the map. Some jet bridges are generated from the
  mapped stands and terminals.
- Many building heights are estimated, and the detail modules add plausible detail that is not surveyed.
- Aircraft are placed for illustration; this is not live traffic.

## Credits and licences

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open
  Database License (ODbL). Keep this attribution if you share the model or its `data.json`.
- [three.js](https://threejs.org) r165, MIT licence (`vendor/three/LICENSE`).
- [Theatre.js](https://www.theatrejs.com) 0.7.2: `@theatre/core` is Apache-2.0 and `@theatre/studio` is AGPL-3.0-only,
  so check those terms before reusing Studio.
- [Barlow](https://fonts.google.com/specimen/Barlow) fonts, SIL Open Font License (`vendor/fonts/OFL.txt`).
- Aircraft colours are modelled on real airlines' schemes, and airline and company names belong to their owners. This is an unofficial model, not affiliated with the airport or any airline.
