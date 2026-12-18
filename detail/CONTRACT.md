# Detail module contract — London Heathrow Airport (LHR / EGLL)

`index.html` loads four ES modules in parallel from `detail/` and calls `build(ctx)` on each:

| Module | Called | Builds |
|---|---|---|
| `landmarks.js` | after taxiways, before stands | Terminals T2A/T2B/T3/T4/T5A/T5B/T5C, Cargo Village, Windsor Suite, 87m NATS ATC tower, BA/Virgin/UA hangars, 194 jet bridges |
| `city.js` | same point, before landmarks | West London & Thames Valley buildings (red/London-stock brick houses, terraces, Bath Rd hotels, industrial warehouses) |
| `surroundings.js` | after buildings | King George VI & Wraysbury Reservoirs (raised embankments), M25/M4 motorways & gantries, left-hand UK road traffic, Elizabeth/Piccadilly rail, rivers, parks, hedgerows, fuel farms |
| `airside.js` | after parked aircraft exist | ICAO airfield signs, PAPI, approach-light structures, apron high-mast floodlights, VDGS displays, ERA lines, wide-body GSE fleet |

All randomness is deterministic (`ctx.rng` / `ctx.hash`). Coordinates `[east, north]` are in metres around `(51.47123° N, 0.46136° W)`, mapped to Three.js world `(east, y, -north)`.
