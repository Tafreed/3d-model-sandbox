"""Turn OpenStreetMap Overpass dumps of Hartsfield-Jackson Atlanta International Airport
(KATL / ATL) and its Metro South Atlanta surroundings into atlanta-airport-3d/data.json.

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


def parse_m(val, default=0.0):
    if val is None or val == "":
        return default
    s = str(val).strip().lower()
    nums = re.findall(r"[\d.]+", s)
    if not nums:
        return default
    v = float(nums[0])
    if "ft" in s or "'" in s or "feet" in s:
        v *= 0.3048
    return v


ways = [e for e in els if e["type"] == "way"]

# Skip relation 10189710 (Domestic Terminal multipolygon) because its outer member way 264678569 is already a clean way
SKIP_RELS = {10189710}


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

# ---- 5 Parallel KATL Runways: 08L/26R, 08R/26L, 09L/27R, 09R/27L, 10/28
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

# Sort north-to-south: 08L/26R, 08R/26L, 09L/27R, 09R/27L, 10/28
_mains.sort(key=lambda m: -pts(m)[0][1])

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
    _len = round(parse_m(t.get("length"), 0)) or round(pav[1] - pav[0])
    _w = round(parse_m(t.get("width"), 45.72), 1)
    surf = t.get("surface", "") or "grooved concrete"
    if surf in ("concrete", "paved"):
        surf = "grooved Portland cement concrete"
    recs.append(
        {
            "k": "rwy",
            "ref": t["ref"],
            "w": _w,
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

# ---- taxiway & apron taxilane centrelines
twy_pts_all = []
for w in ways:
    t = w.get("tags", {})
    if t.get("aeroway") in ("taxiway", "taxilane") and t.get("area") != "yes":
        qp = pts(w)
        if len(qp) >= 2:
            ref = (t.get("ref") or t.get("name") or "").strip()
            recs.append({"k": "twy", "ref": ref, "p": qp})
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
                    "name": t.get("name") or "Hartsfield-Jackson Atlanta International Airport",
                    "iata": t.get("iata") or "ATL",
                    "icao": t.get("icao") or "KATL",
                    "ele": "313",
                    "op": t.get("operator") or "City of Atlanta Department of Aviation",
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


# Curated KATL Terminal, Concourse, Hangar & Landmark definitions
TERM_BY_ID = {
    264678569: ("Domestic Terminal Atrium", "Central ticketing atrium, security & glowing ETFE curbside canopy", "Domestic Main", 24.0),
    44488347: ("Domestic Terminal North", "Delta Air Lines Sky Priority check-in & North baggage claim", "Terminal North", 19.5),
    44488346: ("Domestic Terminal South", "Domestic carriers check-in & South baggage claim", "Terminal South", 19.5),
    24445333: ("Concourse T", "Attached west pier concourse · Gates T1–T21", "Pier T", 17.5),
    24445165: ("Concourse A", "Midfield domestic hub concourse · Gates A1–A34", "Pier A", 17.5),
    24445168: ("Concourse B", "Midfield domestic hub concourse · Gates B1–B36", "Pier B", 17.5),
    24445167: ("Concourse C", "Midfield domestic concourse · Gates C1–C57", "Pier C", 17.0),
    24445166: ("Concourse D", "Midfield domestic & regional concourse · Gates D1–D46", "Pier D", 17.0),
    24445175: ("Concourse E", "Wide-body international midfield concourse · Gates E1–E37", "International Pier E", 21.5),
    1375871784: ("Concourse E North Wing", "Northern international gate expansion wing", None, 19.0),
    1375871788: ("Concourse E Bridgeway", "Elevated international connector bridgeway", None, 16.5),
    169784353: ("Concourse F", "Maynard H. Jackson Jr. international wide-body pier · Gates F1–F14", "International Pier F", 24.5),
    328278997: ("Maynard H. Jackson Jr. International Terminal", "Sweeping curved glass & metal wave-roof international landside terminal (opened 2012)", "International Terminal", 31.5),
    1282655744: ("Delta Cargo Hub", "North Cargo wide-body & belly-freight logistics terminal", None, 16.5),
    278561239: ("FedEx Express Cargo Hub", "North airfield express air-freight sorting facility", None, 16.5),
    279406194: ("UPS Air Cargo Terminal", "North airfield parcel & freighter ramp facility", None, 16.0),
    449678341: ("South Cargo Building A", "South Cargo Village international freighter terminal", None, 16.0),
    449678340: ("South Cargo Building B", "South Cargo Village air-freight facility", None, 16.0),
    1283062656: ("South Cargo Building C", "South Cargo Village wide-body freighter facility", None, 16.5),
    449678067: ("South Cargo Building D", "South Cargo Village perishables & ULD terminal", None, 16.0),
    1283805800: ("PS ATL Private Terminal", "Private luxury tarmac suite terminal on North airfield", "The Private Suite", 11.5),
    1283063182: ("Signature Flight Support FBO", "General & business aviation executive terminal", None, 11.5),
    437226893: ("Porsche Experience Center Atlanta", "One Porsche Drive North American headquarters & driver development track Complex", "PCNA Headquarters", 22.5),
}

HANGAR_BY_ID = {
    155325656: ("Delta TechOps Hangar TOC-1", 31.0),
    230746231: ("Delta TechOps Wide-Body Complex TOC-2", 34.5),
    155325652: ("Delta TechOps Hangar TOC-3", 31.5),
    277644650: ("Delta North Maintenance Hangar", 27.5),
    449678065: ("Delta South Wide-Body Hangar", 28.0),
    279406847: ("Southwest Airlines Technical Operations Hangar", 25.5),
    278560951: ("Delta Flight Museum (Historic Hangars 1 & 2)", 19.5),
}

seen_polys = set()
for w in ways:
    t = w.get("tags", {})
    wid = w["id"]
    a = t.get("aeroway")
    bt = t.get("building")
    is_tower = wid == 169785102 or a == "tower"
    is_hangar = wid in HANGAR_BY_ID or a == "hangar" or bt == "hangar"
    is_term = wid in TERM_BY_ID or a == "terminal" or bt in ("terminal", "airport_terminal")
    if not (bt or is_tower or is_hangar or is_term):
        continue
    p = pts(w)
    if len(p) < 4:
        continue
    c_key = (round(_cent(p)[0]), round(_cent(p)[1]), round(_area(p), -1))
    if c_key in seen_polys and not is_tower and wid not in TERM_BY_ID:
        continue
    seen_polys.add(c_key)

    lv = t.get("building:levels")
    r = h32(wid)

    if is_tower:
        k, h = "tower", 121.3
        nm = "FAA Atlanta Air Traffic Control Tower"
        desc = "121.3-metre (398 ft) tallest ATC control tower in North America · opened 2006"
        alt = "KATL Control Tower"
    elif is_hangar:
        k = "hangar"
        if wid in HANGAR_BY_ID:
            nm, h = HANGAR_BY_ID[wid]
        else:
            nm = t.get("name") or "Aircraft Maintenance Hangar"
            h = round(20 + r * 7, 1)
        desc, alt = None, None
    elif is_term:
        ar = _area(p)
        raw_nm = t.get("name", "")
        if not raw_nm and wid not in TERM_BY_ID and ar < 2500:
            continue
        k = "term"
        if wid in TERM_BY_ID:
            nm, desc, alt, h = TERM_BY_ID[wid]
        else:
            nm = raw_nm or "Airside Cargo & Support Terminal"
            desc, alt = t.get("description"), t.get("alt_name")
            h = parse_m(t.get("height"), 0) or (22 if ar > 25000 else 16 if ar > 6000 else 11)
    else:
        k = "bld"
        nm, desc, alt = t.get("name"), None, None
        if t.get("height"):
            h = parse_m(t.get("height"), 8.0)
        elif lv:
            try:
                h = float(re.findall(r"[\d.]+", str(lv))[0]) * 3.4
            except Exception:
                h = 7.5
        elif bt == "hotel" or t.get("tourism") == "hotel" or "hotel" in (nm or "").lower():
            h = 24 + r * 22
        elif bt == "parking" or t.get("parking") == "multi-storey":
            h = 15 + r * 7
        elif bt in ("apartments",):
            h = 12 + r * 14
        elif bt in ("warehouse", "industrial", "commercial", "office"):
            h = 10.5 + r * 8.5
        elif bt in ("house", "semidetached_house", "terrace", "residential", "detached"):
            h = 5.6 + r * 2.6
        elif bt in ("shed", "garage", "garages", "roof"):
            h = 3.4 + r * 1.4
        else:
            h = 6.2 + r * 7.8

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

_terms = [r for r in recs if r["k"] == "term"]

# ---- jet bridges from OSM (199 real mapped jetways across Concourses T, A, B, C, D, E & F!)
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
    """Return (dist, closest_point_on_wall, term_rec) across passenger concourses."""
    px, py = pt
    best_d = 1e9
    best_q = None
    best_t = None
    for tr in _terms:
        tnm = tr.get("name", "")
        if any(x in tnm for x in ("Cargo", "FedEx", "UPS", "Porsche")):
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


# ---- stands given as ways: orient nose toward concourse / away from taxiway centreline
stand_recs = []
seen_stand_refs = set()
for w in ways:
    t = w.get("tags", {})
    if t.get("aeroway") == "parking_position":
        p = pts(w)
        if len(p) < 2:
            continue
        d0 = nearest_twy_dist(p[0])
        d1 = nearest_twy_dist(p[-1])
        tw0, _, _ = nearest_term_wall(p[0])
        tw1, _, _ = nearest_term_wall(p[-1])
        if (tw0 + 10 < tw1) or (abs(tw0 - tw1) <= 10 and d0 > d1):
            nose, lead = p[0], p[-1]
        else:
            nose, lead = p[-1], p[0]
        ref = t.get("ref", "").strip()
        st = {"k": "stand", "ref": ref, "p": nose, "d": lead}
        recs.append(st)
        stand_recs.append(st)
        seen_stand_refs.add((ref, round(nose[0] / 8), round(nose[1] / 8)))

# ---- holding positions mapped as ways in KATL OSM (83 ways!)
for w in ways:
    t = w.get("tags", {})
    if t.get("aeroway") == "holding_position":
        p = pts(w)
        if len(p) >= 2:
            mid = [round((p[0][0] + p[-1][0]) / 2, 1), round((p[0][1] + p[-1][1]) / 2, 1)]
            # Holding bar line is perpendicular to taxiway travel direction
            ang = round(math.atan2(p[-1][1] - p[0][1], p[-1][0] - p[0][0]) + math.pi / 2, 3)
            recs.append({"k": "hold", "p": mid, "ang": ang, "rwy": True})

# ---- point features (node stands, gates, windsocks, holding positions)
twy_ways = [w for w in ways if w.get("tags", {}).get("aeroway") in ("taxiway", "taxilane", "runway")]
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
        if any(math.hypot(p[0] - s["p"][0], p[1] - s["p"][1]) < 14 for s in stand_recs):
            continue
        st = {"k": "stand", "ref": ref, "p": p}
        recs.append(st)
        stand_recs.append(st)
    elif a == "gate":
        ref = t.get("ref", "").strip()
        if ref:
            if not re.match(r"^[TABCDEF]", ref, re.I):
                _, _, ntr = nearest_term_wall(p)
                tnm = ntr.get("name", "") if ntr else ""
                m = re.search(r"Concourse ([TABCDEF])", tnm)
                if m:
                    ref = f"{m.group(1)}{ref}"
            label = f"Gate {ref}"
            if label.upper() not in gate_names:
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

# ---- synthesize missing contact jet bridges where OSM mapped a contact stand without a jet_bridge way
for st in stand_recs:
    sp = st["p"]
    d_wall, q_wall, tr = nearest_term_wall(sp)
    if not q_wall or d_wall < 5 or d_wall > 45:
        continue
    if any(any(math.hypot(bp[0] - sp[0], bp[1] - sp[1]) < 26 for bp in b["p"]) for b in bridges):
        continue
    if "d" in st and math.hypot(sp[0] - st["d"][0], sp[1] - st["d"][1]) > 4:
        vx, vy = sp[0] - st["d"][0], sp[1] - st["d"][1]
    else:
        vx, vy = q_wall[0] - sp[0], q_wall[1] - sp[1]
    vl = math.hypot(vx, vy) or 1.0
    ux, uy = vx / vl, vy / vl
    lx, ly = -uy, ux
    door1 = [round(sp[0] - ux * 9.0 + lx * 3.2, 1), round(sp[1] - uy * 9.0 + ly * 3.2, 1)]
    elbow = [
        round(q_wall[0] + (door1[0] - q_wall[0]) * 0.45 + lx * 3.2, 1),
        round(q_wall[1] + (door1[1] - q_wall[1]) * 0.45 + ly * 3.2, 1),
    ]
    b1 = {"k": "bridge", "p": [q_wall, elbow, door1], "ref": st.get("ref", "")}
    recs.append(b1)
    bridges.append(b1)
    tnm = tr.get("name", "")
    if any(x in tnm for x in ("Concourse E", "Concourse F")) and st.get("ref") and not st["ref"][-1:].isalpha():
        door2 = [round(sp[0] - ux * 19.5 + lx * 3.4, 1), round(sp[1] - uy * 19.5 + ly * 3.4, 1)]
        root2 = [round(q_wall[0] - ux * 5.2 + lx * 1.8, 1), round(q_wall[1] - uy * 5.2 + ly * 1.8, 1)]
        recs.append({"k": "bridge", "p": [root2, door2], "ref": st.get("ref", "")})

# ---- surroundings dump: I-85 / I-285 / I-75 Interstates, SkyTrain & MARTA rail, Flint River, Georgia woods, parking, fuel tanks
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
        is_tunnel = t.get("tunnel") in ("yes", "building_passage")
        # Keep the open daylight segment of I-285 between Runway 10/28 and Taxiway V, skip underground tunnels so they don't draw on top of Runway 10/28!
        if base in RC and not is_tunnel:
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
        elif is_tunnel and "285" in t.get("ref", ""):
            # Record I-285 underpass portals beneath 5th Runway 10/28 & Taxiway V for 3D bridge/portal rendering!
            recs.append({"k": "upass", "ref": t.get("ref", "I 285"), "p": q, "ln": int(t.get("lanes", "5") if t.get("lanes", "").isdigit() else 5)})
        elif t.get("railway") in ("rail", "subway", "light_rail", "monorail") and t.get("tunnel") != "yes":
            r = {"k": "rail", "p": q}
            if t.get("bridge") and t.get("bridge") != "no":
                r["br"] = 1
            if t.get("name"):
                r["name"] = t["name"]
            recs.append(r)
        elif t.get("leisure") == "track" and len(q) >= 4:
            # Porsche Experience Center driver handling track!
            recs.append({"k": "road", "c": "v", "p": q})
        elif t.get("waterway") in ("river", "canal", "drain", "stream") and t.get("tunnel") not in ("yes", "culvert"):
            w_map = {"river": 14, "canal": 10, "drain": 4.0, "stream": 5.0}
            recs.append({"k": "wline", "w": w_map[t["waterway"]], "p": q})
        elif t.get("natural") == "tree_row":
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
            if t.get("name"):
                wrec["name"] = t["name"]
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
            elif lu == "orchard":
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
print("Hangars:", [(r.get("name"), r["h"]) for r in recs if r["k"] == "hangar"])
print("Towers:", [(r.get("name"), r["h"]) for r in recs if r["k"] == "tower"])
print("Underpasses:", [(r.get("ref"), r["p"][0], r["p"][-1]) for r in recs if r["k"] == "upass"])
