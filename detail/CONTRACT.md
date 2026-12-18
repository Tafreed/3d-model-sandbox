# Detail module contract

`index.html` loads four ES modules in parallel from this folder and calls `build(ctx)` on each:

| Module | Called | Builds |
|---|---|---|
| `landmarks.js` | after taxiways, before stands | terminals T1/T2/GA, ATC tower, hangars, jet bridges |
| `city.js` | same point, before landmarks | all `bld` city buildings |
| `surroundings.js` | after buildings | roads, flyovers, rail/metro, water, parks, parking lots, storage tanks, trees, road vehicles |
| `airside.js` | after parked aircraft exist | airfield signs, PAPI, approach-light poles, apron light masts, ground support vehicles |

Each module: `export function build(ctx){ ... }`. Import THREE with `import * as THREE from 'three'` or use `ctx.THREE`
(same object). Never edit `index.html`, `data.json` or another module's file. If `build` throws, the page logs the error
and falls back to its old simple model, so a failure never blanks the page.

## Coordinates and heights

- Data points are `[east, north]` in metres around the airfield. `ctx.V(p, y)` → `THREE.Vector3(east, y, -north)`.
  World: x = east, y = up, z = south. Metres everywhere.
- `ctx.ang(d)` gives `rotation.y` that points an object's local **-Z** along data direction `d=[dx,dn]`.
- Ground layers already drawn (y): city ground 0, airfield grass .02–.03, aprons .06, taxiways .08, runways .1,
  markings .15. They use `polygonOffset` via `ctx.lift(material, units)` (grass 1, apron 2, taxiway 3, runway 6,
  markings 8). Flat things you add on the ground: put them at y .03–.05 and give the material a lift of 1–2.
- Light comes from the sun at (-2200, 3200, 1500) with shadows; hemisphere + environment map; Neutral tone mapping,
  so material colours are shown close to true. Use `THREE.MeshStandardMaterial` (or Physical) with real-world colours.

## ctx

- `THREE`, `mergeGeometries`, `scene`, `renderer`, `camera`
- Data: `K(kind)` → array of records (formats below), `recs` (all)
- Maths: `V`, `ang`, `sub(a,b)`, `len(a)`, `nrm(a)`, `cent(poly)`, `area(poly)`, `hash(any)` → [0,1),
  `rng(seed)` → seeded PRNG function. **No `Math.random`, no `Date.now`** — everything must look the same on every visit.
- Geometry: `shapeOf(poly)` → `THREE.Shape`; `flat(poly, y)` flat polygon with world-metre UVs; `wuv(geo)` sets
  uv = (x, -z) metres on a flat geometry; `extr(poly, h, wallColor, roofColor, roofUV)` extruded building with vertex
  colours (walls/roof) and the facade texture UVs (u along wall in metres, v = height).
- Groups: `G(name)` → a `THREE.Group` in the scene. Each name is a user layer toggle:
  `city`, `bldg` (terminals/tower/hangars/bridges), `roads`, `nature`, `airside`, `gse`, `planes`, `rwy`, `twy`.
- Materials and textures already made: `MAT` (`bld` facade w/ night window mask, `hangar` corrugated, `term` glass
  curtain wall, `tower`, `glass`, `bridge`, `apron`, `twy`, `rwy`, `grass`, `city`, `white`, `yellow`), `TX`
  (asphalt/concrete/grass/city textures), `FAC` {wall, lit}, `GLASS` {wall, lit}, `CORR`, `M(hex, opts)` →
  MeshStandardMaterial, `ctex(W, H, draw(ctx2d,W,H), [metresX, metresY])` → repeating CanvasTexture,
  `grain(...)`, `blot(...)` canvas noise helpers, `C3(hex)` → THREE.Color, `WALLS`, `ROOFS` palettes, `pick(arr, key)`.
- Airfield: `RW` runways: `{ref, w, len, L, u, n, P(s,o), ends:[{ref, T(t,o), dir, hdg, disp, stopLen}]}` where
  `T(t, o)` is the data point `t` metres along the landing direction from that threshold and `o` metres to the left of
  the runway's a→b axis (for the end with `d=-1` left/right flip; use `e.dir` to orient). `twyGroups`: Map ref →
  array of taxiway records (each has `.p`); groups also carry `.spots` on their item. `taxiPts`: sampled taxiway points.
- Hooks: `light(kind, dataPoint, y)` adds a night light point (kind `w` white, `g` green, `r` red, `b` taxi green-blue,
  `y` warm sodium/LED floodlight), `onNight(fn(isNight))`, `onFrame(fn(nowMs, dtSec))`.
- Set only for `airside.js` (after aircraft): `PARKED` [{k, T, c:[e,n] centre, dir:[dx,dn] nose direction, st}],
  `TYPES` (aircraft specs: `len, span, H, w` fuselage width, `h`, `hc` fuselage centre height above ground, `eng`
  spanwise engine x list, `wz` wing root LE as fraction of length from nose, `c0` root chord, `doors` fractions from
  nose, `tail`, `nose`), `STANDS`, `nearTerm(p)`, `TERM`.
  Aircraft local frame: nose at local z = -len/2, tail +len/2, right wing +x, wheels at y = 0.

## Return values

- `landmarks.js` returns `{terminals:[{rec, meshes:[...]}], tower:{c:[e,n], meshes:[...], height}}`. Index makes these
  clickable. Add all meshes to `G('bldg')` yourself.
- Others may return anything truthy (or nothing).

## Record formats (`K(kind)`)

- `bld` {p: closed polygon, h: height m}; `hangar` {p, h}; `term` {p, h, name, desc?, alt?}; `tower` {p}
- `bridge` jet bridge {p: polyline, ref}
- `road` {c: m motorway, t trunk, p primary, s secondary, e tertiary, r residential, v service (+`l` suffix = link),
  p: polyline, br?: bridge, ly?: layer, ow?: oneway, ln?: lanes}
- `rail` {p, br?}; `wline` {w: width, p}; `water` {p}; `green` {t: park|wood|pitch, p}; `lot` {p} parking;
  `tank` {p, wt?: water tower}; `tree` {p: point}
- `hold` {p, ang (taxiway direction, radians in data plane), rwy: is a runway holding point}
- `apron` {p}; `stand` {p, ref}; `gate` {p, ref}; `sock` {p}

## Budgets and rules

- Merge geometry or use `InstancedMesh`: at most ~40 draw calls and ~400k triangles per module. Shadows: big things
  cast, small instanced clutter (cars, signs) does not.
- Night look: hook `onNight` to raise emissive intensity of lit windows/signs; add `light()` points for lamps.
- Generic designs only: no real airline, company, transport-operator or brand names, logos or liveries.
- Test: the page is served at http://127.0.0.1:8777/index.html?dev (`?dev` busts the module cache and exposes
  `window.__dev = {THREE, scene, camera, controls, flyTo, V, items, select, renderer}`). Open your own browser tab,
  read console errors, and use `__dev.flyTo(new THREE.Vector3(x,0,z), distance, azimuth, tilt)` to look at your work.
