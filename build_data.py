"""Turn OpenStreetMap Overpass dump of Madrid's Chamartín, Paseo de la Castellana & AZCA
district around Estadio Santiago Bernabéu into real-madrid-stadium-3d/data.json.

Usage: python3 build_data.py bernabeu_madrid.json data.json

Coordinates become local metres around the Santiago Bernabéu pitch centre: x = east, y = north.
"""
import json, math, re, sys, zlib
from collections import Counter

src, out = sys.argv[1], sys.argv[2]
els = json.load(open(src))["elements"]
N = {e["id"]: (e["lat"], e["lon"]) for e in els if e["type"] == "node" and "lat" in e}

stad_ways = [e for e in els if e["type"] == "way" and e.get("tags", {}).get("leisure") == "stadium"]
if stad_ways:
    _ll = [N[n] for n in stad_ways[0]["nodes"] if n in N]
    LAT0 = round((min(a for a, _ in _ll) + max(a for a, _ in _ll)) / 2, 5)
    LON0 = round((min(b for _, b in _ll) + max(b for _, b in _ll)) / 2, 5)
else:
    LAT0, LON0 = 40.45304, -3.68821

KX = 111320 * math.cos(math.radians(LAT0))
KY = 110574


def P(n):
    la, lo = N[n]
    return [round((lo - LON0) * KX, 1), round((la - LAT0) * KY, 1)]


def pts(e):
    return [P(n) for n in e["nodes"] if n in N]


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


ways = [e for e in els if e["type"] == "way"]


def multipolygons(elements, way_list):
    wb = {e["id"]: e for e in way_list}
    out_ways = []
    for rel in [
        e
        for e in elements
        if e["type"] == "relation" and e.get("tags", {}).get("type") in ("multipolygon", "building")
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
recs = [{"k": "meta", "lat0": LAT0, "lon0": LON0, "yaw": 4.2}]

stad_poly = None
for sw in stad_ways:
    sp = pts(sw)
    if len(sp) >= 4:
        stad_poly = sp
        recs.append({"k": "stad", "p": sp, "name": "Estadio Santiago Bernabéu"})
        break

AZCA_TOWERS = {
    "torre picasso": ("Torre Picasso", 157.0, "47-storey AZCA white modernist skyscraper by Minoru Yamasaki (157 m)"),
    "torre europa": ("Torre Europa", 121.0, "32-storey cylindrical structural-steel skyscraper on Plaza de Lima (121 m)"),
    "edificio bbva": ("Castellana 81 (Torre BBVA)", 108.0, "Iconic weathered Corten-steel & glass tower by Sáenz de Oiza (108 m)"),
    "torre titania": ("Torre Titania", 104.0, "AZCA glass commercial high-rise above El Corte Inglés (104 m)"),
    "torre mahou": ("Torre Mahou", 85.0, "29-storey AZCA corporate tower facing Plaza de Lima (85 m)"),
    "cuzco iv": ("Edificio Cuzco IV", 78.0, "20-storey Paseo de la Castellana office tower (78 m)"),
    "palacio de congresos": ("Palacio de Congresos de Madrid", 26.0, "Convention palace across Paseo de la Castellana featuring Joan Miró ceramic mural"),
    "canopy by hilton": ("Canopy by Hilton Madrid Castellana", 50.0, "14-storey AZCA hotel steps west of the Bernabéu"),
}

seen_polys = set()
for w in ways:
    t = w.get("tags", {})
    bt = t.get("building")
    if not bt:
        continue
    p = pts(w)
    if len(p) < 4:
        continue
    c = _cent(p)
    # Exclude any polygon inside the bespoke 3D Santiago Bernabéu footprint
    if (stad_poly and _pip(c, stad_poly)) or (abs(c[0]) < 126 and abs(c[1]) < 120):
        continue
    ar = _area(p)
    c_key = (round(c[0]), round(c[1]), round(ar, -1))
    if c_key in seen_polys:
        continue
    seen_polys.add(c_key)

    raw_nm = t.get("name", "")
    low_nm = raw_nm.lower()
    r = h32(w["id"])
    nm, desc = raw_nm or None, None
    sky = False

    matched = None
    for key, spec in AZCA_TOWERS.items():
        if key in low_nm:
            matched = spec
            break

    if matched:
        nm, h, desc = matched
        sky = h >= 70
    else:
        if t.get("height"):
            try:
                h = float(re.findall(r"[\d.]+", str(t["height"]))[0])
            except Exception:
                h = 22.0
        elif t.get("building:levels"):
            try:
                h = float(re.findall(r"[\d.]+", str(t["building:levels"]))[0]) * 3.45
            except Exception:
                h = 20.0
        elif "corte inglés" in low_nm:
            h = 36.0
        elif bt in ("office", "commercial", "hotel"):
            h = 24 + r * 26
        elif bt in ("apartments", "residential") or ar > 450:
            # Classic Madrid Chamartín 7- to 12-storey apartment blocks!
            h = 22 + r * 18
        else:
            h = 14 + r * 14
        sky = h >= 68

    rec = {"k": "bld", "p": p, "h": round(h, 1)}
    if nm:
        rec["name"] = nm
    if desc:
        rec["desc"] = desc
    if sky:
        rec["sky"] = 1
    if bt:
        rec["bt"] = bt
    recs.append(rec)

RC = {
    "motorway": "m",
    "trunk": "t",
    "primary": "p",
    "secondary": "s",
    "tertiary": "e",
    "residential": "r",
    "unclassified": "r",
    "service": "v",
    "pedestrian": "v",
}

for w in ways:
    t = w.get("tags", {})
    q = pts(w)
    if len(q) < 2:
        continue
    hw = t.get("highway", "")
    base = hw.replace("_link", "")
    if base in RC and t.get("tunnel") not in ("yes", "building_passage"):
        if base == "service" and t.get("service") in ("parking_aisle", "drive-through", "alley", "driveway"):
            continue
        r = {"k": "road", "c": RC[base] + ("l" if hw.endswith("_link") else ""), "p": q}
        if t.get("oneway") in ("yes", "1", "true"):
            r["ow"] = 1
        if t.get("lanes", "").isdigit():
            r["ln"] = int(t["lanes"])
        if t.get("name"):
            r["name"] = t["name"]
        recs.append(r)
    elif t.get("natural") == "tree_row":
        for i in range(len(q) - 1):
            a, b = q[i], q[i + 1]
            d = math.hypot(b[0] - a[0], b[1] - a[1])
            for s in range(0, int(d), 14):
                f = s / (d or 1)
                tp = [round(a[0] + (b[0] - a[0]) * f, 1), round(a[1] + (b[1] - a[1]) * f, 1)]
                if abs(tp[0]) > 132 or abs(tp[1]) > 125:
                    recs.append({"k": "tree", "p": tp})
    elif q[0] == q[-1] and len(q) >= 4:
        if t.get("leisure") in ("park", "garden", "pitch") or t.get("landuse") in ("grass", "recreation_ground") or t.get("natural") == "wood":
            c = _cent(q)
            if abs(c[0]) < 126 and abs(c[1]) < 120:
                continue
            kind = "pitch" if t.get("leisure") == "pitch" else "wood" if t.get("natural") == "wood" else "park"
            recs.append({"k": "green", "t": kind, "p": q})
        elif t.get("natural") == "water":
            recs.append({"k": "water", "p": q})
        elif t.get("amenity") == "parking" and t.get("parking") != "underground":
            c = _cent(q)
            if abs(c[0]) > 130 or abs(c[1]) > 124:
                recs.append({"k": "lot", "p": q})

for e in els:
    if e["type"] == "node" and e["id"] in N and e.get("tags", {}).get("natural") == "tree":
        tp = P(e["id"])
        if abs(tp[0]) > 132 or abs(tp[1]) > 125:
            recs.append({"k": "tree", "p": tp})

with open(out, "w") as f:
    f.write("[\n" + ",\n".join(json.dumps(r, separators=(",", ":"), ensure_ascii=False) for r in recs) + "\n]\n")

print("Origin:", LAT0, LON0)
print(Counter(r["k"] for r in recs))
print("Skyscrapers:", [(r.get("name"), r["h"]) for r in recs if r["k"] == "bld" and r.get("sky")])
