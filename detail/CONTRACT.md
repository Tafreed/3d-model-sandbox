# Detail module contract — Hartsfield-Jackson Atlanta International Airport (ATL / KATL)

`index.html` loads four ES modules in parallel from `detail/` and calls `build(ctx)` on each:

| Module | Called | Builds |
|---|---|---|
| `landmarks.js` | after taxiways, before stands | Domestic Terminal (North & South + glowing translucent ETFE barrel-vault canopy), Concourses T, A, B, C, D, E & F / Maynard H. Jackson Jr. International Terminal, Cargo buildings, 121.3m FAA KATL ATC tower (North America's tallest), Delta TechOps & Flight Museum hangars, elevated 5th Runway (`10/28`) & Taxiway `V` bridges over I-285, and glazed passenger boarding bridges |
| `city.js` | same point, before landmarks | Metro South Atlanta architecture (College Park, Hapeville, East Point, Forest Park — Georgia red-brick & clapboard homes, Airport Gateway hotels, Porsche Experience Center, multi-storey parking decks, and logistics warehouses) |
| `surroundings.js` | after buildings | I-85, I-285 & I-75 Interstates with US FHWA green overhead sign gantries, US right-hand road traffic (18-wheeler semis, shuttle buses, SUVs, pickups & sedans), ATL SkyTrain & MARTA rail, Flint River & ponds, Georgia pines/oaks/magnolias, sports fields, and Jet-A fuel farms |
| `airside.js` | after parked aircraft exist | FAA/ICAO airfield signs, PAPI, MALSR/ALSF-2 approach-light structures, Taxiway Victor end-around blast/visual screen, apron high-mast floodlights, SafeGate VDGS displays, ERA lines, and wide-body/domestic hub GSE fleet |

All randomness is deterministic (`ctx.rng` / `ctx.hash`). Coordinates `[east, north]` are in metres around KATL's airfield centre, mapped to Three.js world `(east, y, -north)`.
