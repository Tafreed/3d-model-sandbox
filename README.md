# Santiago Bernabéu Stadium in 3D

An interactive 3D model of the **Estadio Santiago Bernabéu** in Madrid, built in the browser with three.js and Theatre.js,
with the streets around it drawn from [OpenStreetMap](https://www.openstreetmap.org/copyright). Close the roof, store the
pitch underground, and look around from inside the bowl.

## What's in it

- **Retractable roof:** open and close it with a button or a slider
- **Underground pitch store:** the pitch splits into six trays that slide away and drop into a storage hall about 30 m down,
  revealing an event floor. **X-Ray Cutaway** shows it from outside
- **The stadium:** louvred steel facade, corner ramp towers, five-tier seating bowl, 360° video board and rooftop walkway
- **Look-around cameras:** centre pitch, underground hall, cable camera, rooftop walkway and presidential box
- **Madrid around it:** Paseo de la Castellana, the AZCA towers (Torre Picasso, Torre Europa and others), Chamartín
  apartment blocks, trees and traffic
- **Night Match** lighting, plus a guided tour on a Theatre.js timeline you can play or scrub

## Run it

Everything runs from this folder, with no build step and no internet connection needed.

- **macOS:** double-click `start.command`. It serves the folder on `127.0.0.1` (port 8798, or the next free one) and
  opens your default browser. Close its Terminal window to stop it.
- **Anywhere:** start any static server in this folder and open `index.html`, for example

  ```bash
  python3 -m http.server 8798 --bind 127.0.0.1
  ```

  then visit http://127.0.0.1:8798/index.html. Opening `index.html` straight from the file system does not work,
  because browsers block module scripts and `data.json` on `file://` pages.

Add `?dev` to the address to reload the detail modules without caching and expose `window.__dev` for debugging.

### Controls

| Action | Mouse / trackpad |
|---|---|
| Orbit | drag |
| Move | right-drag |
| Zoom | scroll |
| Look around (in a 360° camera) | drag; **Exit 360°** returns to the outside view |

The left panel runs the roof, the pitch, the cutaway and night lighting. The right panel has the cameras, preset views,
layer switches and browse lists. The bar at the bottom plays the tour, and **Theatre Studio** opens the timeline editor.

## How it's built

| Path | What it does |
|---|---|
| `index.html` | The page: renderer, cameras, labels, UI and the Theatre.js tour |
| `data.json` | Stadium outline and surroundings in local metres (one record per line) |
| `detail/stadium.js` | Facade, ramp towers, seating bowl, video board, walkway and cable camera |
| `detail/mechanisms.js` | The retractable roof and the underground pitch system |
| `detail/city.js` | Chamartín and AZCA buildings |
| `detail/surroundings.js` | Streets, traffic, trees and street lighting |
| `detail/CONTRACT.md` | What each detail module builds |
| `build_data.py` | Turns the OpenStreetMap download into `data.json` |
| `fetch_osm.sh` | Downloads fresh OpenStreetMap data and rebuilds `data.json` |
| `vendor/` | three.js, Theatre.js and the Barlow fonts, bundled so the model runs offline |

Online, the page loads the libraries and fonts from public CDNs instead of `vendor/`.

### Refresh the map data

```bash
./fetch_osm.sh
```

This downloads the stadium and the streets around it (`40.445,-3.699,40.461,-3.678`) from the
Overpass API into `osm/` (ignored by git) and rebuilds `data.json`. Areas are south, west, north, east. The map changes over time, so a rebuilt model can differ from the one committed here.

## Accuracy

- The stadium outline and the streets come from OpenStreetMap. The stadium itself, including the roof and the pitch
  machinery, is modelled by hand as an illustration, not from engineering drawings.
- Many building heights are estimated.

## Credits and licences

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open
  Database License (ODbL). Keep this attribution if you share the model or its `data.json`.
- [three.js](https://threejs.org) r165, MIT licence (`vendor/three/LICENSE`).
- [Theatre.js](https://www.theatrejs.com) 0.7.2: `@theatre/core` is Apache-2.0 and `@theatre/studio` is AGPL-3.0-only,
  so check those terms before reusing Studio.
- [Barlow](https://fonts.google.com/specimen/Barlow) fonts, SIL Open Font License (`vendor/fonts/OFL.txt`).
- The stadium and club names and the crest belong to Real Madrid C.F. This is an unofficial model, not affiliated with or endorsed by the club.
