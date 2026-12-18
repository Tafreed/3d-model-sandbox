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
_ad = next(e for e in els if e["type"] == "way" and e.get("tags", {}).get("aeroway") == "aerodrome")
_ll = [N[n] for n in _ad["nodes"] if n in N]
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

# multipolygon relations (e.g. a terminal or apron drawn in several pieces): join their outer member ways into rings
# and treat each ring like a closed way carrying the relation's tags. Inner rings (courtyards) are not cut out.
_wb = {e["id"]: e for e in ways}
for rel in [e for e in els if e["type"] == "relation" and e.get("tags", {}).get("type") == "multipolygon"]:
    segs = [list(_wb[m["ref"]]["nodes"]) for m in rel["members"] if m["type"] == "way" and m.get("role") in ("outer", "") and m["ref"] in _wb]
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
            ways.append({"type": "way", "id": rel["id"] * 1000 + len(ways), "nodes": ring, "tags": rel["tags"]})
nodes = [e for e in els if e["type"] == "node" and e.get("tags")]
recs = [{"k": "meta", "lat0": LAT0, "lon0": LON0}]

# ---- runways: thresholds from the main way, pavement + stopway from the pieces in line with it
rw = [w for w in ways if w.get("tags", {}).get("aeroway") in ("runway", "stopway")]
for main in [w for w in rw if w["tags"].get("aeroway") == "runway" and "runway" not in w["tags"]]:
    t = main["tags"]
    p = pts(main)
    a, b = p[0], p[-1]
    L = math.dist(a, b)
    ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
    nx, ny = -uy, ux
    pav = [0.0, L]
    stop = [0.0, L]
    for w in rw:
        if w is main:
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
    recs.append({"k": "rwy", "ref": t["ref"], "w": float(t.get("width", 45)), "len": float(t.get("length", 0)),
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
        nm = t.get("name", "")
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
        rec["name"] = t["name"]
    if t.get("description"):
        rec["desc"] = t["description"]
    if t.get("alt_name"):
        rec["alt"] = t["alt_name"]
    recs.append(rec)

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
          "unclassified": "r", "service": "v"}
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
        elif q[0] == q[-1] and (t.get("landuse") in ("grass", "meadow", "recreation_ground", "cemetery", "forest") or t.get("leisure") in ("park", "garden", "pitch", "playground") or t.get("natural") in ("wood", "scrub")):
            kind = "wood" if t.get("natural") == "wood" or t.get("landuse") == "forest" else "pitch" if t.get("leisure") == "pitch" else "park"
            recs.append({"k": "green", "t": kind, "p": q})
        elif t.get("amenity") == "parking" and q[0] == q[-1]:
            recs.append({"k": "lot", "p": q})
        elif t.get("man_made") in ("storage_tank", "water_tower") and q[0] == q[-1]:
            recs.append({"k": "tank", "p": q, "wt": t.get("man_made") == "water_tower"})

with open(out, "w") as f:
    f.write("[\n" + ",\n".join(json.dumps(r, separators=(",", ":"), ensure_ascii=False) for r in recs) + "\n]\n")

from collections import Counter
print(Counter(r["k"] for r in recs))
