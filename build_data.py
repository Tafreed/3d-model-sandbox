"""Turn OpenStreetMap Overpass dumps of London Heathrow Airport (EGLL / LHR) and its
Thames Valley / West London surroundings into heathrow-airport-3d/data.json.

Usage: python3 build_data.py airport.json data.json [surroundings.json]

Coordinates become local metres around the airfield centre: x = east, y = north.
data.json is one JSON array with one record per line.
"""
import json, math, re, sys, zlib
from collections import Counter

src, out = sys.argv[1], sys.argv[2]
els = json.load(open(src))["elements"]
N = {e["id"]: (e["lat"], e["lon"]) for e in els if e["type"] == "node" and "lat" in e}

_ll = [
    N[n]
    for e in els
    if e["type"] == "way"
    and e.get("tags", {}).get("aeroway") == "runway"
    and e.get("tags", {}).get("ref")
    for n in e["nodes"]
    if n in N
]
LAT0 = round((min(a for a, _ in _ll) + max(a for a, _ in _ll)) / 2, 5)
LON0 = round((min(b for _, b in _ll) + max(b for _, b in _ll)) / 2, 5)
KX = 111320 * math.cos(math.radians(LAT0))
KY = 110574


def P(n):
    la, lo = N[n]
    return [round((lo - LON0) * KX, 1), round((la - LAT0) * KY, 1)]


def pts(e):
    return [P(n) for n in e["nodes"] if n in N]


ways = [e for e in els if e["type"] == "way"]

# Grouping relations at Heathrow whose outer members are already standalone tagged terminal/car-park ways
SKIP_RELS = {334919, 8469252}


def multipolygons(elements, way_list):
    wb = {e["id"]: e for e in way_list}
    out_ways = []
    for rel in [
        e
        for e in elements
        if e["type"] == "relation"
        and e["id"] not in SKIP_RELS
        and e.get("tags", {}).get("type") in ("multipolygon", "building")
    ]:
        segs = [
            list(wb[m["ref"]]["nodes"])
            for m in rel["members"]
            if m["type"] == "way" and m.get("role") in ("outer", "") and m["ref"] in wb
        ]
        while segs:
            ring = segs.pop(0)
            grown = True
            while ring[0] != ring[-1] and grown:
                grown = False
                for i, sg in enumerate(segs):
                    if sg[0] == ring[-1]:
                        ring += sg[1:]
                    elif sg[-1] == ring[-1]:
                        ring += sg[::-1][1:]
                    elif sg[-1] == ring[0]:
                        ring = sg[:-1] + ring
                    elif sg[0] == ring[0]:
                        ring = sg[::-1][:-1] + ring
                    else:
                        continue
                    segs.pop(i)
                    grown = True
                    break
            if ring[0] == ring[-1] and len(ring) > 3:
                out_ways.append(
                    {
                        "type": "way",
                        "id": rel["id"] * 1000 + len(out_ways),
                        "rel_id": rel["id"],
                        "nodes": ring,
                        "tags": dict(rel["tags"]),
                    }
                )
    return out_ways


ways += multipolygons(els, ways)
nodes = [e for e in els if e["type"] == "node" and e.get("tags")]
recs = [{"k": "meta", "lat0": LAT0, "lon0": LON0}]

# ---- runways: thresholds from the main way, pavement + stopway from collinear segments
rw = [
    w
    for w in ways
    if w.get("tags", {}).get("aeroway") in ("runway", "stopway")
    and w["tags"].get("area") != "yes"
    and w["nodes"][0] != w["nodes"][-1]
]
_byref = {}
for w in rw:
    if (
        w["tags"].get("aeroway") == "runway"
        and "runway" not in w["tags"]
        and w["tags"].get("ref")
        and w["tags"].get("area") != "yes"
        and w["nodes"][0] != w["nodes"][-1]
    ):
        _byref.setdefault(w["tags"]["ref"], []).append(w)

_mains = []
for ref, ws in _byref.items():
    segs = [list(w["nodes"]) for w in ws]
    line = max(segs, key=len)
    segs.remove(line)
    grown = True
    while segs and grown:
        grown = False
        for i, sg in enumerate(segs):
            if sg[0] == line[-1]:
                line += sg[1:]
            elif sg[-1] == line[-1]:
                line += sg[::-1][1:]
            elif sg[-1] == line[0]:
                line = sg[:-1] + line
            elif sg[0] == line[0]:
                line = sg[::-1][:-1] + line
            else:
                continue
            segs.pop(i)
            grown = True
            break
    tags = dict(ws[0]["tags"])
    for w in ws:
        for k in ("width", "length", "surface"):
            if w["tags"].get(k) and not tags.get(k):
                tags[k] = w["tags"][k]
    _mains.append(
        {"type": "way", "id": ws[0]["id"], "nodes": line, "tags": tags, "_parts": set(id(w) for w in ws)}
    )

for main in _mains:
    t = main["tags"]
    p = pts(main)
    a, b = p[0], p[-1]
    L = math.dist(a, b)
    ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
    nx, ny = -uy, ux
    pav = [0.0, L]
    stop = [0.0, L]
    for w in rw:
        if id(w) in main["_parts"]:
            continue
        q = pts(w)
        off = [abs((x - a[0]) * nx + (y - a[1]) * ny) for x, y in q]
        if max(off) > 18:
            continue
        s = [(x - a[0]) * ux + (y - a[1]) * uy for x, y in q]
        if w["tags"].get("aeroway") == "stopway":
            stop = [min(stop[0], *s), max(stop[1], *s)]
        else:
            pav = [min(pav[0], *s), max(pav[1], *s)]
    stop = [min(stop[0], pav[0]), max(stop[1], pav[1])]
    ends = t["ref"].split("/")
    brg = math.degrees(math.atan2(ux, uy)) % 360
    d0, d1 = int(re.sub(r"\D", "", ends[0])), int(re.sub(r"\D", "", ends[1]))
    diff = lambda h: abs((h - brg + 180) % 360 - 180)
    ra, rb = (ends[0], ends[1]) if diff(d0 * 10) < diff(d1 * 10) else (ends[1], ends[0])
    _len = float(t.get("length", 0) or 0) or round(pav[1] - pav[0])
    surf = t.get("surface", "")
    if surf == "paved":
        surf = "grooved asphalt"
    recs.append(
        {
            "k": "rwy",
            "ref": t["ref"],
            "w": float(str(t.get("width", 50)).split()[0]),
            "len": _len,
            "a": a,
            "b": b,
            "ra": ra,
            "rb": rb,
            "pav": [round(v, 1) for v in pav],
            "stop": [round(v, 1) for v in stop],
            "brg": round(brg, 1),
            "surf": surf,
        }
    )

# ---- taxiway centrelines
twy_pts_all = []
for w in ways:
    t = w.get("tags", {})
    if t.get("aeroway") == "taxiway" and t.get("area") != "yes":
        qp = pts(w)
        if len(qp) >= 2:
            recs.append({"k": "twy", "ref": t.get("ref") or t.get("name") or "", "p": qp})
            for i in range(len(qp) - 1):
                a, b = qp[i], qp[i + 1]
                d = math.hypot(b[0] - a[0], b[1] - a[1])
                steps = max(1, int(d // 18))
                for s in range(steps + 1):
                    f = s / steps
                    twy_pts_all.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))

# ---- areas (aprons & aerodrome perimeter)
for w in ways:
    t = w.get("tags", {})
    a = t.get("aeroway")
    if a == "apron":
        qp = pts(w)
        if len(qp) >= 4:
            recs.append({"k": "apron", "p": qp})
    elif a == "aerodrome":
        qp = pts(w)
        if len(qp) >= 4:
            recs.append(
                {
                    "k": "field",
                    "p": qp,
                    "name": t.get("name") or "London Heathrow Airport",
                    "iata": t.get("iata") or "LHR",
                    "icao": t.get("icao") or "EGLL",
                    "ele": t.get("ele") or "25",
                    "op": t.get("operator") or "Heathrow Airport Holdings",
                }
            )


def h32(i):
    return zlib.crc32(str(i).encode()) % 1000 / 1000


def _area(p):
    return abs(sum(p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1] for i in range(len(p) - 1)) / 2)


def _cent(p):
    n = max(1, len(p) - 1)
    return [sum(q[0] for q in p[:n]) / n, sum(q[1] for q in p[:n]) / n]


def _pip(q, poly):
    x, y = q
    c = False
    for i in range(len(poly) - 1):
        (x1, y1), (x2, y2) = poly[i], poly[i + 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1 + 1e-12) + x1:
            c = not c
    return c


# Known Heathrow special ways / relations in OSM:
# - way 1392144236: 87m NATS Air Traffic Control Tower mast/cab footprint
# - rel 7313329 (TBA), rel 2618062 (TBC), way 194525988 (TBJ), way 151643380 (TBK),
#   way 194620419 (TBE), way 194620418 (TBD), way 37936719 (East Hangar North), way 106552015 (Twin-Bay Widebody Hangar)
# - Cargo Village main airside cargo terminals: 151628007, 105498713, 713095409, 105499842
HANGAR_WAYS = {37936719, 106552015, 151643380, 194525988, 194620419, 194620418}
HANGAR_RELS = {7313329, 2618062}
CARGO_TERMS = {
    151628007: ("World Cargo Centre West", "Shoreham Road airside freight handling terminal"),
    105498713: ("World Cargo Centre Central", "Horseshoe airside cargo & ULD freight terminal"),
    713095409: ("World Cargo Centre East", "Wide-body freighter & belly-hold cargo facility"),
}
TERM_NAMES = {
    "Heathrow Terminal 5": ("Terminal 5A", "Main T5 terminal building (40 m wave roof)", "T5 Main"),
    "Heathrow Terminal 5B": ("Terminal 5B", "First T5 airside wide-body satellite pier", "T5B Satellite"),
    "Heathrow Terminal 5C": ("Terminal 5C", "Outer T5 superjumbo & wide-body satellite pier", "T5C Satellite"),
    "Terminal 2A": ("Terminal 2A", "The Queen's Terminal main building", "The Queen's Terminal"),
    "Terminal 2B": ("Terminal 2B", "Eastern wide-body & A380 satellite pier for Terminal 2", "T2B Satellite"),
    "Terminal 3": ("Terminal 3", "Long-haul central terminal complex & piers 5–7", "T3 Long-Haul"),
    "Terminal 3, Pier 6": ("Terminal 3 Pier 6", "Dedicated wide-body & A380 boarding pier", None),
    "Terminal 4": ("Terminal 4", "Southern Runway long-haul terminal", "T4 South"),
    "Royal Suite": ("Windsor VIP Suite", "Royal & diplomatic reception suite", "The Royal Suite"),
    "T3IB": ("Terminal 3 Baggage Hall", "Integrated baggage handling facility", None),
}

seen_polys = set()
for w in ways:
    t = w.get("tags", {})
    wid = w["id"]
    rel_id = w.get("rel_id")
    # Skip legacy demolished Terminal 1 multipolygon (54608) so T2 apron stands aren't buried inside an old polygon
    if rel_id == 54608:
        continue
    a = t.get("aeroway")
    bt = t.get("building")
    is_tower = wid == 1392144236 or a == "tower"
    is_hangar = (
        a == "hangar"
        or bt == "hangar"
        or wid in HANGAR_WAYS
        or rel_id in HANGAR_RELS
        or "technical block" in (t.get("addr:housename", "")).lower()
    )
    is_term = (
        a == "terminal"
        or bt in ("terminal", "airport_terminal")
        or wid in CARGO_TERMS
    )
    if not (bt or is_tower or is_hangar or is_term):
        continue
    p = pts(w)
    if len(p) < 4:
        continue
    c_key = (round(_cent(p)[0]), round(_cent(p)[1]), round(_area(p), -1))
    if c_key in seen_polys and not is_tower:
        continue
    seen_polys.add(c_key)

    lv = t.get("building:levels")
    r = h32(wid)

    if is_tower:
        k, h = "tower", 87.0
        nm, desc, alt = "Heathrow Air Traffic Control Tower", "87-metre cable-braced steel mast & panoramic cab", "NATS Control Tower"
    elif is_hangar:
        k = "hangar"
        if rel_id == 7313329:
            h, nm = 33.0, "Engineering Hangar TBA (Superjumbo Bay)"
        elif rel_id == 2618062:
            h, nm = 28.0, "Engineering Hangar TBC"
        elif wid == 106552015:
            h, nm = 27.5, "Wide-Body Twin-Bay Hangar West"
        elif wid == 37936719:
            h, nm = 25.0, "Maintenance Hangar North-East"
        else:
            h, nm = round(20 + r * 7, 1), "Aircraft Maintenance Hangar"
        desc, alt = None, None
    elif is_term:
        # Drop tiny unnamed T3 roof fragments
        ar = _area(p)
        raw_nm = t.get("name", "")
        if not raw_nm and wid not in CARGO_TERMS and ar < 3500:
            continue
        k = "term"
        if wid in CARGO_TERMS:
            nm, desc = CARGO_TERMS[wid]
            alt = None
            h = 16.5
        elif raw_nm in TERM_NAMES:
            nm, desc, alt = TERM_NAMES[raw_nm]
            if nm in ("Terminal 5A", "Terminal 2A"):
                h = 39.5
            elif nm in ("Terminal 5B", "Terminal 5C"):
                h = 25.0
            elif nm == "Terminal 2B":
                h = 23.5
            elif nm == "Terminal 4":
                h = 24.0
            elif nm == "Terminal 3":
                h = 23.0
            elif nm == "Terminal 3 Pier 6":
                h = 18.5
            elif nm == "Windsor VIP Suite":
                h = 10.5
            else:
                h = 16.0
        else:
            nm, desc, alt = raw_nm or "Terminal Building", t.get("description"), t.get("alt_name")
            h = float(str(t["height"]).split()[0]) if t.get("height") else (26 if ar > 30000 else 18 if ar > 8000 else 11)
    else:
        k = "bld"
        nm, desc, alt = None, None, None
        if t.get("height"):
            try:
                h = float(re.findall(r"[\d.]+", str(t["height"]))[0])
            except Exception:
                h = 8.0
        elif lv:
            try:
                h = float(re.findall(r"[\d.]+", str(lv))[0]) * 3.3
            except Exception:
                h = 7.5
        elif bt == "hotel" or t.get("tourism") == "hotel":
            h = 18 + r * 20
        elif bt == "parking" or t.get("parking") == "multi-storey":
            h = 14 + r * 8
        elif bt in ("apartments",):
            h = 13 + r * 16
        elif bt in ("warehouse", "industrial", "commercial", "office", "data_center"):
            h = 10 + r * 9
        elif bt in ("house", "semidetached_house", "terrace", "residential", "detached"):
            h = 6.2 + r * 2.6
        elif bt in ("shed", "garage", "garages", "roof", "air_shaft"):
            h = 3.4 + r * 1.4
        else:
            h = 6.5 + r * 8.5

    rec = {"k": k, "p": p, "h": round(h, 1)}
    if nm:
        rec["name"] = nm
    if desc:
        rec["desc"] = desc
    if alt:
        rec["alt"] = alt
    if bt:
        rec["bt"] = bt
    recs.append(rec)

# ---- drop terminal outlines whose centroid sits inside a bigger terminal outline (except T3 Pier 6 if outside)
_terms = [r for r in recs if r["k"] == "term"]
_drop = [
    r
    for r in _terms
    if any(
        o is not r and _area(o["p"]) > _area(r["p"]) * 1.5 and _pip(_cent(r["p"]), o["p"])
        for o in _terms
    )
]
recs = [r for r in recs if not any(r is d for d in _drop)]
_terms = [r for r in recs if r["k"] == "term"]

# ---- jet bridges from OSM
bridges = []
for w in ways:
    t = w.get("tags", {})
    if t.get("aeroway") == "jet_bridge":
        qp = pts(w)
        if len(qp) >= 2:
            b = {"k": "bridge", "p": qp, "ref": t.get("ref", "")}
            recs.append(b)
            bridges.append(b)


def nearest_twy_dist(pt):
    px, py = pt
    best = 1e9
    for tx, ty in twy_pts_all:
        if abs(tx - px) > 350 or abs(ty - py) > 350:
            continue
        d = (tx - px) ** 2 + (ty - py) ** 2
        if d < best:
            best = d
    return math.sqrt(best)


def nearest_term_wall(pt):
    """Return (dist, closest_point_on_wall, term_rec) across all passenger terminals."""
    px, py = pt
    best_d = 1e9
    best_q = None
    best_t = None
    for tr in _terms:
        if "Cargo" in tr.get("name", ""):
            continue
        poly = tr["p"]
        for i in range(len(poly) - 1):
            ax, ay = poly[i]
            bx, by = poly[i + 1]
            dx, dy = bx - ax, by - ay
            l2 = dx * dx + dy * dy or 1e-9
            u = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / l2))
            qx, qy = ax + u * dx, ay + u * dy
            d = math.hypot(px - qx, py - qy)
            if d < best_d:
                best_d = d
                best_q = [round(qx, 1), round(qy, 1)]
                best_t = tr
    return best_d, best_q, best_t


# ---- stands given as ways: orient nose toward terminal / away from taxiway centreline
stand_recs = []
seen_stand_refs = set()
for w in ways:
    t = w.get("tags", {})
    if t.get("aeroway") == "parking_position":
        p = pts(w)
        if len(p) < 2:
            continue
        # Endpoint closer to taxiway centreline is the lead-in; the other is the nose stop-bar
        d0 = nearest_twy_dist(p[0])
        d1 = nearest_twy_dist(p[-1])
        tw0, _, _ = nearest_term_wall(p[0])
        tw1, _, _ = nearest_term_wall(p[-1])
        if (tw0 + 12 < tw1) or (abs(tw0 - tw1) <= 12 and d0 > d1):
            nose, lead = p[0], p[-1]
        else:
            nose, lead = p[-1], p[0]
        ref = t.get("ref", "").strip()
        # Skip sub-centreline duplicates (e.g. keep main stand if L/R suffix shares exact spot, or keep named ones)
        st = {"k": "stand", "ref": ref, "p": nose, "d": lead}
        recs.append(st)
        stand_recs.append(st)
        if ref:
            seen_stand_refs.add((ref, round(nose[0], -1), round(nose[1], -1)))

# ---- point features (node stands, gates, windsocks, holding positions)
twy_ways = [w for w in ways if w.get("tags", {}).get("aeroway") in ("taxiway", "runway")]
node_way = {}
for w in twy_ways:
    for i, n in enumerate(w["nodes"]):
        node_way.setdefault(n, (w, i))

gate_pts = []
gate_names = set()
for e in nodes:
    t = e["tags"]
    a = t.get("aeroway")
    if e["id"] not in N:
        continue
    p = P(e["id"])
    if a == "parking_position":
        ref = t.get("ref", "").strip()
        key = (ref, round(p[0], -1), round(p[1], -1))
        if key not in seen_stand_refs:
            st = {"k": "stand", "ref": ref, "p": p}
            recs.append(st)
            stand_recs.append(st)
    elif a == "gate":
        ref = t.get("ref", "").strip()
        term_tag = t.get("terminal", "").strip()
        if ref:
            if not term_tag:
                _, _, ntr = nearest_term_wall(p)
                tnm = ntr.get("name", "") if ntr else ""
                if "5" in tnm:
                    term_tag = "5"
                elif "2" in tnm:
                    term_tag = "2"
                elif "4" in tnm:
                    term_tag = "4"
                elif "3" in tnm:
                    term_tag = "3"
            # Strip leading '40' on T4 stand-numbered gates (e.g. 401 -> T4-1) only if desired, or keep exact ref with T-prefix
            label = f"Gate T{term_tag}-{ref}" if term_tag and not ref.upper().startswith("T") else f"Gate {ref}"
            recs.append({"k": "gate", "ref": label, "p": p})
            gate_pts.append(p)
            gate_names.add(label.upper())
    elif a == "windsock":
        recs.append({"k": "sock", "p": p})
    elif a == "holding_position":
        ang = 0
        if e["id"] in node_way:
            w, i = node_way[e["id"]]
            ns = w["nodes"]
            q0 = P(ns[max(i - 1, 0)])
            q1 = P(ns[min(i + 1, len(ns) - 1)])
            ang = round(math.atan2(q1[1] - q0[1], q1[0] - q0[0]), 3)
        recs.append({"k": "hold", "p": p, "ang": ang, "rwy": t.get("holding_position:type") == "runway"})

# ---- synthesize missing contact jet bridges & terminal gate markers where OSM only mapped stand lines
# At Heathrow, stands 501-527 (T5A), 531-548 (T5B), 552-566 (T5C), 216-226 (T2A), 231-249 (T2B),
# 301-357 (T3), 401-432 (T4) sit right against the terminal piers with dual/single jetways.
for st in stand_recs:
    sp = st["p"]
    d_wall, q_wall, tr = nearest_term_wall(sp)
    if not q_wall or d_wall < 6 or d_wall > 48:
        continue
    # Skip if an OSM jet_bridge already exists within 28 m
    if any(any(math.hypot(bp[0] - sp[0], bp[1] - sp[1]) < 28 for bp in b["p"]) for b in bridges):
        continue
    # Stand nose direction: from lead-in toward nose (or away from wall->nose inverted)
    if "d" in st and math.hypot(sp[0] - st["d"][0], sp[1] - st["d"][1]) > 4:
        vx, vy = sp[0] - st["d"][0], sp[1] - st["d"][1]
    else:
        vx, vy = q_wall[0] - sp[0], q_wall[1] - sp[1]
    vl = math.hypot(vx, vy) or 1.0
    ux, uy = vx / vl, vy / vl  # nose direction
    lx, ly = -uy, ux  # aircraft port (left) side where L1 / L2 boarding doors sit!
    # Forward L1/L2 door target ~10 m behind nose and ~3.2 m to port side
    door1 = [round(sp[0] - ux * 9.5 + lx * 3.3, 1), round(sp[1] - uy * 9.5 + ly * 3.3, 1)]
    elbow = [
        round(q_wall[0] + (door1[0] - q_wall[0]) * 0.45 + lx * 3.5, 1),
        round(q_wall[1] + (door1[1] - q_wall[1]) * 0.45 + ly * 3.5, 1),
    ]
    b1 = {"k": "bridge", "p": [q_wall, elbow, door1], "ref": st.get("ref", "")}
    recs.append(b1)
    bridges.append(b1)
    # Dual jet bridge on wide-body satellite piers (T5B, T5C, T2B, T3 Pier 6, T4)
    tnm = tr.get("name", "")
    if any(x in tnm for x in ("5B", "5C", "2B", "Pier 6", "Terminal 4")) and st.get("ref") and not st["ref"][-1:].isalpha():
        door2 = [round(sp[0] - ux * 20.5 + lx * 3.5, 1), round(sp[1] - uy * 20.5 + ly * 3.5, 1)]
        root2 = [round(q_wall[0] - ux * 5.5 + lx * 2.0, 1), round(q_wall[1] - uy * 5.5 + ly * 2.0, 1)]
        recs.append({"k": "bridge", "p": [root2, door2], "ref": st.get("ref", "")})

    # If this contact stand has a number and there is no OSM gate node within 42 m, add its matching boarding gate on the pier wall!
    ref = st.get("ref", "")
    if ref and not ref[-1:].isalpha() and all(math.hypot(gp[0] - q_wall[0], gp[1] - q_wall[1]) > 42 for gp in gate_pts):
        digits = re.sub(r"\D", "", ref)
        glabel = None
        if "5A" in tnm and digits.startswith("5"):
            glabel = f"Gate T5-A{int(digits[1:] or 1)}"
        elif "5B" in tnm and digits.startswith("5"):
            glabel = f"Gate T5-B{int(digits[1:] or 32)}"
        elif "5C" in tnm and digits.startswith("5"):
            glabel = f"Gate T5-C{int(digits[1:] or 52)}"
        elif "2A" in tnm and digits.startswith("2"):
            glabel = f"Gate T2-A{int(digits[1:] or 1)}"
        elif "2B" in tnm and digits.startswith("2"):
            glabel = f"Gate T2-B{int(digits[1:] or 31)}"
        elif "Terminal 4" in tnm and digits.startswith("4"):
            glabel = f"Gate T4-{int(digits[1:] or 1)}"
        elif "Terminal 3" in tnm and digits.startswith("3"):
            glabel = f"Gate T3-{int(digits[1:] or 1)}"
        if glabel and glabel.upper() not in gate_names and all(math.hypot(gp[0] - q_wall[0], gp[1] - q_wall[1]) > 65 for gp in gate_pts):
            recs.append({"k": "gate", "ref": glabel, "p": q_wall})
            gate_pts.append(q_wall)
            gate_names.add(glabel.upper())

# ---- surroundings dump: M25/M4/A4 roads, rail, Thames Valley reservoirs & rivers, parks, woods, parking, fuel tanks, trees
if len(sys.argv) > 3:
    cx = json.load(open(sys.argv[3]))["elements"]
    for e in cx:
        if e["type"] == "node" and "lat" in e:
            N[e["id"]] = (e["lat"], e["lon"])
    RC = {
        "motorway": "m",
        "trunk": "t",
        "primary": "p",
        "secondary": "s",
        "tertiary": "e",
        "residential": "r",
        "unclassified": "r",
        "service": "v",
    }
    _cw = [e for e in cx if e["type"] == "way"]
    cx = cx + multipolygons(cx, _cw)
    seen_water = set()
    for e in cx:
        t = e.get("tags", {})
        if e["type"] == "node":
            if t.get("natural") == "tree":
                recs.append({"k": "tree", "p": P(e["id"])})
            continue
        if e["type"] != "way":
            continue
        q = pts(e)
        if len(q) < 2:
            continue
        hw = t.get("highway", "")
        base = hw.replace("_link", "")
        if base in RC and t.get("tunnel") not in ("yes", "building_passage"):
            if base == "service" and t.get("service") in ("parking_aisle", "drive-through", "alley", "driveway"):
                continue
            r = {"k": "road", "c": RC[base] + ("l" if hw.endswith("_link") else ""), "p": q}
            if t.get("bridge") and t.get("bridge") != "no":
                r["br"] = 1
            try:
                ly = int(t.get("layer", "0"))
            except ValueError:
                ly = 0
            if ly:
                r["ly"] = ly
            if t.get("oneway") in ("yes", "1", "true"):
                r["ow"] = 1
            if t.get("lanes", "").isdigit():
                r["ln"] = int(t["lanes"])
            if t.get("ref"):
                r["ref"] = t["ref"]
            recs.append(r)
        elif t.get("railway") in ("rail", "subway", "light_rail", "monorail") and t.get("tunnel") != "yes":
            r = {"k": "rail", "p": q}
            if t.get("bridge") and t.get("bridge") != "no":
                r["br"] = 1
            recs.append(r)
        elif t.get("waterway") in ("river", "canal", "drain", "stream") and t.get("tunnel") not in ("yes", "culvert"):
            w_map = {"river": 18, "canal": 12, "drain": 4.5, "stream": 5.5}
            recs.append({"k": "wline", "w": w_map[t["waterway"]], "p": q})
        elif t.get("natural") == "tree_row":
            # Sample hedgerow / English tree rows into tree points every ~16 m
            for i in range(len(q) - 1):
                a, b = q[i], q[i + 1]
                d = math.hypot(b[0] - a[0], b[1] - a[1])
                for s in range(0, int(d), 16):
                    f = s / (d or 1)
                    recs.append({"k": "tree", "p": [round(a[0] + (b[0] - a[0]) * f, 1), round(a[1] + (b[1] - a[1]) * f, 1)]})
        elif (t.get("natural") in ("water", "wetland") or t.get("landuse") in ("reservoir", "basin")) and q[0] == q[-1] and len(q) >= 4:
            wk = (round(_cent(q)[0]), round(_cent(q)[1]), round(_area(q), -1))
            if wk in seen_water:
                continue
            seen_water.add(wk)
            wrec = {"k": "water", "p": q}
            nm = t.get("name", "")
            if nm:
                wrec["name"] = nm
            if "reservoir" in nm.lower() or t.get("landuse") == "reservoir" or t.get("water") == "reservoir":
                wrec["res"] = 1
            recs.append(wrec)
        elif q[0] == q[-1] and len(q) >= 4 and (
            t.get("landuse")
            in (
                "grass",
                "meadow",
                "recreation_ground",
                "cemetery",
                "forest",
                "farmland",
                "orchard",
                "allotments",
                "village_green",
            )
            or t.get("leisure") in ("park", "garden", "pitch", "playground", "golf_course", "nature_reserve")
            or t.get("natural") in ("wood", "scrub", "grassland")
        ):
            lu = t.get("landuse", "")
            le = t.get("leisure", "")
            na = t.get("natural", "")
            if na == "wood" or lu == "forest":
                kind = "wood"
            elif le == "pitch":
                kind = "pitch"
            elif le == "golf_course":
                kind = "golf"
            elif lu == "farmland":
                kind = "farm"
            elif lu in ("orchard", "allotments"):
                kind = "orchard"
            elif lu == "meadow" or na == "grassland" or le == "nature_reserve":
                kind = "meadow"
            elif na == "scrub":
                kind = "scrub"
            else:
                kind = "park"
            recs.append({"k": "green", "t": kind, "p": q})
        elif t.get("amenity") == "parking" and q[0] == q[-1] and len(q) >= 4:
            recs.append({"k": "lot", "p": q})
        elif t.get("man_made") in ("storage_tank", "water_tower") and q[0] == q[-1] and len(q) >= 4:
            recs.append({"k": "tank", "p": q, "wt": t.get("man_made") == "water_tower"})

with open(out, "w") as f:
    f.write("[\n" + ",\n".join(json.dumps(r, separators=(",", ":"), ensure_ascii=False) for r in recs) + "\n]\n")

print("Origin:", LAT0, LON0)
print(Counter(r["k"] for r in recs))
print("Runways:", [(r["ref"], r["len"], r["w"], r["ra"], r["rb"], r["pav"], r["stop"]) for r in recs if r["k"] == "rwy"])
print("Terminals:", [(r.get("name"), r["h"]) for r in recs if r["k"] == "term"])
print("Towers:", [(r.get("name"), r["h"]) for r in recs if r["k"] == "tower"])
print("Reservoirs:", [r.get("name") for r in recs if r["k"] == "water" and r.get("res")])
