"""Turn an OpenStreetMap Overpass dump of Mumbai airport (VABB/BOM) into data.json.

Usage: python3 build_data.py airport.json data.json [surroundings.json]

The origin is the centre of the aerodrome outline; data.json starts with a meta record holding it.

Coordinates become local metres around the airfield: x = east, y = north.
data.json is one array with one record per line.
"""
import json, math, re, sys, zlib

src, out = sys.argv[1], sys.argv[2]
els = json.load(open(src))["elements"]
N = {e["id"]: (e["lat"], e["lon"]) for e in els if e["type"] == "node" and "lat" in e}
_ll = [N[n] for e in els if e["type"] == "way" and e.get("tags", {}).get("aeroway") == "runway" and e.get("tags", {}).get("ref") for n in e["nodes"] if n in N]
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

# multipolygon relations (e.g. a terminal, apron or tea estate drawn in several pieces): join their outer member ways
# into rings and treat each ring like a closed way carrying the relation's tags. Inner rings are not cut out.
def multipolygons(elements, way_list):
    wb = {e["id"]: e for e in way_list}
    out = []
    for rel in [e for e in elements if e["type"] == "relation" and e.get("tags", {}).get("type") == "multipolygon"]:
        segs = [list(wb[m["ref"]]["nodes"]) for m in rel["members"] if m["type"] == "way" and m.get("role") in ("outer", "") and m["ref"] in wb]
        while segs:
            ring = segs.pop(0)
            grown = True
            while ring[0] != ring[-1] and grown:
                grown = False
                for i, sg in enumerate(segs):
                    if sg[0] == ring[-1]: ring += sg[1:]
                    elif sg[-1] == ring[-1]: ring += sg[::-1][1:]
                    elif sg[-1] == ring[0]: ring = sg[:-1] + ring
                    elif sg[0] == ring[0]: ring = sg[::-1][:-1] + ring
                    else: continue
                    segs.pop(i); grown = True; break
            if ring[0] == ring[-1] and len(ring) > 3:
                out.append({"type": "way", "id": rel["id"] * 1000 + len(out), "nodes": ring, "tags": rel["tags"]})
    return out


ways += multipolygons(els, ways)
nodes = [e for e in els if e["type"] == "node" and e.get("tags")]
recs = [{"k": "meta", "lat0": LAT0, "lon0": LON0}]

# ---- runways: thresholds from the main way, pavement + stopway from the pieces in line with it
rw = [w for w in ways if w.get("tags", {}).get("aeroway") in ("runway", "stopway") and w["tags"].get("area") != "yes" and w["nodes"][0] != w["nodes"][-1]]
_byref = {}
for w in rw:
    if w["tags"].get("aeroway") == "runway" and "runway" not in w["tags"] and w["tags"].get("ref") and w["tags"].get("area") != "yes" and w["nodes"][0] != w["nodes"][-1]:
        _byref.setdefault(w["tags"]["ref"], []).append(w)
_mains = []
for ref, ws in _byref.items():
    segs = [list(w["nodes"]) for w in ws]
    line = max(segs, key=len); segs.remove(line)
    grown = True
    while segs and grown:
        grown = False
        for i, sg in enumerate(segs):
            if sg[0] == line[-1]: line += sg[1:]
            elif sg[-1] == line[-1]: line += sg[::-1][1:]
            elif sg[-1] == line[0]: line = sg[:-1] + line
            elif sg[0] == line[0]: line = sg[::-1][:-1] + line
            else: continue
            segs.pop(i); grown = True; break
    tags = dict(ws[0]["tags"])
    for w in ws:
        for k in ("width", "length", "surface"):
            if w["tags"].get(k) and not tags.get(k): tags[k] = w["tags"][k]
    _mains.append({"type": "way", "id": ws[0]["id"], "nodes": line, "tags": tags, "_parts": set(id(w) for w in ws)})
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
        if max(off) > 15:
            continue
        s = [(x - a[0]) * ux + (y - a[1]) * uy for x, y in q]
        if w["tags"].get("aeroway") == "stopway":
            stop = [min(stop[0], *s), max(stop[1], *s)]
        else:
            pav = [min(pav[0], *s), max(pav[1], *s)]
    stop = [min(stop[0], pav[0]), max(stop[1], pav[1])]
    ends = t["ref"].split("/")
    # which designator sits at point a? a runway numbered NN is landed on heading NN*10,
    # so its threshold is at the end you start from when moving along that heading
    brg = math.degrees(math.atan2(ux, uy)) % 360  # a -> b
    d0, d1 = int(re.sub(r"\D", "", ends[0])), int(re.sub(r"\D", "", ends[1]))
    diff = lambda h: abs((h - brg + 180) % 360 - 180)
    ra, rb = (ends[0], ends[1]) if diff(d0 * 10) < diff(d1 * 10) else (ends[1], ends[0])
    _len = float(t.get("length", 0) or 0) or round(pav[1] - pav[0])
    recs.append({"k": "rwy", "ref": t["ref"], "w": float(str(t.get("width", 45)).split()[0]), "len": _len,
                 "a": a, "b": b, "ra": ra, "rb": rb, "pav": [round(v, 1) for v in pav],
                 "stop": [round(v, 1) for v in stop], "brg": round(brg, 1), "surf": t.get("surface", "")})

# ---- taxiway centrelines
for w in ways:
    t = w.get("tags", {})
    if t.get("aeroway") == "taxiway":
        recs.append({"k": "twy", "ref": t.get("ref") or t.get("name") or "", "p": pts(w)})

# ---- areas
for w in ways:
    t = w.get("tags", {})
    a = t.get("aeroway")
    if a == "apron":
        recs.append({"k": "apron", "p": pts(w)})
    elif a == "aerodrome":
        recs.append({"k": "field", "p": pts(w), "name": t.get("name"), "iata": t.get("iata"),
                     "icao": t.get("icao"), "ele": t.get("ele"), "op": t.get("operator")})

# ---- buildings (terminal, tower, hangar, everything else)
def h32(i):
    return zlib.crc32(str(i).encode()) % 1000 / 1000

for w in ways:
    t = w.get("tags", {})
    a = t.get("aeroway")
    if "building" not in t and a not in ("terminal", "hangar", "tower"):
        continue
    p = pts(w)
    if len(p) < 4:
        continue
    lv = t.get("building:levels")
    bt = t.get("building")
    r = h32(w["id"])
    if a == "tower":
        k, h = "tower", float(str(t.get("height", "84")).split()[0])
    elif a == "terminal":
        k = "term"
        nm = t.get("name:en") or t.get("name", "") or "Terminal"
        ar = abs(sum(p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1] for i in range(len(p) - 1)) / 2)
        if t.get("height"):
            h = float(str(t["height"]).split()[0])
        elif "cargo" in nm.lower() or "freight" in nm.lower():
            h = 14
        elif t.get("building:levels") and ar > 20000:
            h = float(t["building:levels"]) * 6.5
        else:
            h = 28 if ar > 50000 else 18 if ar > 10000 else 10
    elif a == "hangar":
        k, h = "hangar", 18 + r * 8
    else:
        k = "bld"
        if t.get("height"):
            h = float(str(t["height"]).split()[0])
        elif lv:
            h = float(lv) * 3.3
        elif bt in ("apartments", "residential"):
            h = 16 + r * 30
        elif bt == "house":
            h = 5 + r * 4
        elif bt == "hotel":
            h = 35 + r * 30
        elif bt in ("roof", "construction", "no", "collapsed"):
            h = 4
        else:
            h = 6 + r * 14
    rec = {"k": k, "p": p, "h": round(h, 1)}
    if t.get("name"):
        rec["name"] = (t.get("name:en") or t["name"]).replace("\u3000", " ")
    elif k == "term":
        rec["name"] = "Terminal"
    if t.get("description"):
        rec["desc"] = t["description"]
    if t.get("alt_name"):
        rec["alt"] = t["alt_name"]
    recs.append(rec)

# ---- drop terminal outlines that sit inside a bigger terminal outline (piers or wings mapped twice)
def _pip(q, poly):
    x, y = q; c = False
    for i in range(len(poly) - 1):
        (x1, y1), (x2, y2) = poly[i], poly[i + 1]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
def _area(p): return abs(sum(p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1] for i in range(len(p) - 1)) / 2)
def _cent(p): n = len(p) - 1; return [sum(q[0] for q in p[:n]) / n, sum(q[1] for q in p[:n]) / n]
_terms = [r for r in recs if r["k"] == "term"]
_drop = [r for r in _terms if any(o is not r and _area(o["p"]) > _area(r["p"]) and _pip(_cent(r["p"]), o["p"]) for o in _terms)]
recs = [r for r in recs if not any(r is d for d in _drop)]

# ---- jet bridges
for w in ways:
    t = w.get("tags", {})
    if t.get("aeroway") == "jet_bridge":
        recs.append({"k": "bridge", "p": pts(w), "ref": t.get("ref", "")})

# ---- stands given as ways: use their first node as the stand point, last as the lead-in
for w in ways:
    t = w.get("tags", {})
    if t.get("aeroway") == "parking_position":
        p = pts(w)
        recs.append({"k": "stand", "ref": t.get("ref", ""), "p": p[-1], "d": p[0]})

# ---- point features
twy_ways = [w for w in ways if w.get("tags", {}).get("aeroway") in ("taxiway", "runway")]
node_way = {}
for w in twy_ways:
    for i, n in enumerate(w["nodes"]):
        node_way.setdefault(n, (w, i))

for e in nodes:
    t = e["tags"]
    a = t.get("aeroway")
    p = P(e["id"])
    if a == "parking_position":
        recs.append({"k": "stand", "ref": t.get("ref", ""), "p": p})
    elif a == "gate":
        recs.append({"k": "gate", "ref": t.get("ref", ""), "p": p})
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

# ---- optional surroundings dump: roads, rail, water, green space, parking, trees, tanks
if len(sys.argv) > 3:
    cx = json.load(open(sys.argv[3]))["elements"]
    for e in cx:
        if e["type"] == "node" and "lat" in e:
            N[e["id"]] = (e["lat"], e["lon"])
    RC = {"motorway": "m", "trunk": "t", "primary": "p", "secondary": "s", "tertiary": "e", "residential": "r",
          "unclassified": "r", "service": "v", "track": "v"}
    _cw = [e for e in cx if e["type"] == "way"]
    cx = cx + multipolygons(cx, _cw)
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
            if base == "service" and t.get("service") in ("parking_aisle", "drive-through"):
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
            recs.append(r)
        elif t.get("railway") in ("rail", "subway", "light_rail", "monorail") and t.get("tunnel") != "yes":
            r = {"k": "rail", "p": q}
            if t.get("bridge") and t.get("bridge") != "no":
                r["br"] = 1
            recs.append(r)
        elif t.get("waterway") in ("river", "canal", "drain", "stream") and t.get("tunnel") not in ("yes", "culvert"):
            recs.append({"k": "wline", "w": {"river": 30, "canal": 12, "drain": 5, "stream": 5}[t["waterway"]], "p": q})
        elif t.get("natural") in ("water", "wetland") and q[0] == q[-1]:
            recs.append({"k": "water", "p": q})
        elif q[0] == q[-1] and (t.get("landuse") in ("grass", "meadow", "recreation_ground", "cemetery", "forest", "farmland", "orchard", "plantation", "village_green") or t.get("leisure") in ("park", "garden", "pitch", "playground", "golf_course") or t.get("natural") in ("wood", "scrub", "grassland")):
            lu, crop = t.get("landuse", ""), (t.get("crop", "") + ";" + t.get("produce", "") + ";" + t.get("name", "")).lower()
            if t.get("natural") == "wood" or lu == "forest": kind = "wood"
            elif t.get("leisure") == "pitch": kind = "pitch"
            elif "tea" in crop.split(";") or " tea " in " " + crop + " ": kind = "tea"
            elif lu == "farmland": kind = "paddy" if ("rice" in crop or "paddy" in crop) else "farm"
            elif lu in ("orchard", "plantation"): kind = "orchard"
            elif lu == "meadow" or t.get("natural") == "grassland": kind = "meadow"
            elif t.get("natural") == "scrub": kind = "scrub"
            else: kind = "park"
            recs.append({"k": "green", "t": kind, "p": q})
        elif t.get("amenity") == "parking" and q[0] == q[-1]:
            recs.append({"k": "lot", "p": q})
        elif t.get("man_made") in ("storage_tank", "water_tower") and q[0] == q[-1]:
            recs.append({"k": "tank", "p": q, "wt": t.get("man_made") == "water_tower"})

    # ---- land from the coastline (OSM draws coastline with land on the left). Closed loops are islands; open stretches
    #      are clamped to the map area and closed anticlockwise along its edge, which keeps the land inside.
    coast = [list(e["nodes"]) for e in cx if e["type"] == "way" and e.get("tags", {}).get("natural") == "coastline"]
    if coast:
        allp = [P(n) for e in cx if e["type"] == "way" for n in e["nodes"] if n in N]
        X0, X1 = min(q[0] for q in allp), max(q[0] for q in allp)
        Y0, Y1 = min(q[1] for q in allp), max(q[1] for q in allp)
        chains = []
        while coast:
            ch = coast.pop(0)
            grown = True
            while ch[0] != ch[-1] and grown:
                grown = False
                for i, sg in enumerate(coast):
                    if sg[0] == ch[-1]: ch += sg[1:]
                    elif sg[-1] == ch[0]: ch = sg[:-1] + ch
                    else: continue
                    coast.pop(i); grown = True; break
            chains.append(ch)
        W, H = X1 - X0, Y1 - Y0
        def per(q):  # position along the map edge, anticlockwise from the bottom-left corner
            x, y = q
            d = [abs(y - Y0), abs(x - X1), abs(y - Y1), abs(x - X0)]
            k = d.index(min(d))
            return [(x - X0) / W, 1 + (y - Y0) / H, 2 + (X1 - x) / W, 3 + (Y1 - y) / H][k]
        def at(t):
            t %= 4
            if t < 1: return [X0 + t * W, Y0]
            if t < 2: return [X1, Y0 + (t - 1) * H]
            if t < 3: return [X1 - (t - 2) * W, Y1]
            return [X0, Y1 - (t - 3) * H]
        for ch in chains:
            q = [P(n) for n in ch if n in N]
            if len(q) < 3: continue
            if ch[0] == ch[-1]:
                recs.append({"k": "land", "p": q}); continue
            q = [[min(max(x, X0), X1), min(max(y, Y0), Y1)] for x, y in q]
            te, ts = per(q[-1]), per(q[0])
            q[-1], q[0] = at(te), at(ts)
            if ts <= te: ts += 4
            ring = q + [at(c) for c in range(int(te) + 1, int(ts) + 1) if c < ts] + [q[0]]
            recs.append({"k": "land", "p": [[round(x, 1), round(y, 1)] for x, y in ring]})

with open(out, "w") as f:
    f.write("[\n" + ",\n".join(json.dumps(r, separators=(",", ":"), ensure_ascii=False) for r in recs) + "\n]\n")

from collections import Counter
print(Counter(r["k"] for r in recs))
