# Design studies for the ships of the three new powers (corvette, frigate, battleship each), drawn as one picture a power.
# Each power's shape comes from how it lives:
#   League  rides its lasers: a slender bright hull in a great ring, gold inside, that catches their light.
#   Union   lives by its shipyards: a dock is cut right through the hull, with a smaller warship inside.
#   Vigil   listens in the cold: two armoured prongs with the aerials in the slot between them, drives deep in a box.
# Fittings are the same real size on every class (see concord_ships.py). Nothing here goes into the game yet.
#   python tools/blender/new_powers.py -- league union vigil    (needs bpy)
import os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit

HERE = os.path.dirname(os.path.abspath(__file__))
V, T, R = Vector, Matrix.Translation, Matrix.Rotation
g = {'__file__': os.path.join(HERE, 'concord_ships.py')}
exec(compile(open(os.path.join(HERE, 'concord_ships.py')).read().split('\nHULLS = ')[0], 'concord_ships.py', 'exec'), g)
plates, bow_ports, tower, decks, keel, louvres, running, gun = (g[k] for k in ('plates', 'bow_ports', 'tower', 'decks', 'keel', 'louvres', 'running', 'gun'))


# ---- Mirror League -----------------------------------------------------------------
def drive_ring(z, r, d, t, hub, arms=4, turn=TAU / 8, guns=0, paint=4, strut_=0.02):
    """The ring that catches the light from home: heavy armour outside, gold inside, on struts from the hull.
    z: its middle, r: radius, d: depth fore and aft, t: thickness, hub: how far out the struts start."""
    n = 16; ln = 2 * r * math.tan(math.pi / n); o = r + t / 2; i = r - t / 2
    # Lamps along the after rim light the gold beside them: a tint above 1 is how strongly (see kind 11 in gfx/ships.js).
    lamp = lambda k, u, j: 0.95 * math.exp(-2.6 * j) * (1.0 if k % 2 == 0 else math.exp(-2.6 * min(u, 1 - u)) * 0.75)
    v = 1 / math.cos(math.pi / n)  # (a lathe's corners lie further out than its flats)
    lathe([(z - d * 0.47, (r - t * 0.2) * v), (z - d * 0.47, (o - t * 0.2) * v), (z + d * 0.47, (o - t * 0.2) * v), (z + d * 0.47, (r - t * 0.2) * v)], Matrix(), n, DARK, 0.7)
    lathe([(z + d * 0.47, (i - 0.0008) * v), (z - d * 0.47, (i - 0.0008) * v)], Matrix(), n, GOLD, 0.55, 0.0, False)
    for k in range(n):
        a = TAU * (k + 0.5) / n; M = T((0, 0, z)) @ R(a, 4, 'Z')
        box((t, ln, d), M @ T((r, 0, 0)), HULL, rnd.uniform(0.86, 1.02), 0.003)
        box((t * 0.4, ln * 0.9, d * 0.42), M @ T((r + t * 0.55, 0, d * 0.2)), HULL, rnd.uniform(0.75, 1.0), 0.002)
        if k % paint == 0:
            box((t * 0.3, ln * 0.92, d * 0.2), M @ T((r + t * 0.5, 0, -d * 0.3)), PAINT, 1, 0.001)
        else:  # pipes and boxes between the plates
            box((t * 0.3, ln * rnd.uniform(0.3, 0.7), d * 0.1), M @ T((r + t * 0.5, 0, -d * 0.24)), DARK, 0.9, 0.0, False)
        for e in (-1, 1):
            box((t * 0.5, ln * 0.12, d * 0.5), M @ T((r + t * 0.4, ln * 0.5, e * d * 0.16)), DARK, 0.8, 0.0, False)
        m, q = max(4, round(d / 0.018)), max(3, round(ln / 0.03))
        for j in range(m):  # the light catchers
            for u in range(q):
                box((0.003, ln * 0.9 / q * 0.94, d / m * 0.93), M @ T((i - 0.003, ln * 0.9 * ((u + 0.5) / q - 0.5), d * ((j + 0.5) / m - 0.5))), GOLD, rnd.uniform(0.85, 1) + lamp(k, (u + 0.5) / q, (j + 0.5) / m), 0.0, False)
        if k % 2 == 0:
            box((0.004, ln * 0.6, 0.0035), M @ T((i - 0.005, 0, -d * 0.42)), GLOW, 0.8, 0.0, False)
        if k % 2:
            box((0.003, 0.004, 0.003), M @ T((o + 0.001, 0, d * 0.46)), WINDOW, 1, 0.0, False)
    for k in range(arms):
        a = TAU * k / arms + turn; c, q = math.cos(a), math.sin(a)
        beam((c * hub, q * hub, z + d * 0.55), (c * i, q * i, z + d * 0.05), strut_, HULL, 0.8, 0.002)
        beam((c * hub, q * hub, z - d * 0.15), (c * i, q * i, z - d * 0.05), strut_ * 0.55, DARK, 0.9, 0.001)
        box((t * 0.7, strut_ * 2.2, d * 0.5), T((0, 0, z)) @ R(a, 4, 'Z') @ T((i - t * 0.3, 0, 0)), HULL, 0.78, 0.002)
        pipe([(c * (hub + (i - hub) * f) + q * strut_ * 0.7, q * (hub + (i - hub) * f) - c * strut_ * 0.7, z + d * (0.55 - 0.5 * f)) for f in (0.0, 0.5, 1.0)], 0.0022)
    for k in range(guns):
        a = TAU * k / guns + TAU / 4
        pdc((math.cos(a) * (o + t * 0.2), math.sin(a) * (o + t * 0.2), z), (math.cos(a), math.sin(a), 0))


def league(L):
    k = (L / 0.72) ** 0.8
    w, h = 0.105 * k, 0.085 * k
    H = Hull([(0.05, w * 0.7, h * 0.8), (L * 0.14, w, h), (L * 0.3, w * 0.72, h * 0.85), (L * 0.46, w * 1.05, h * 1.0), (L * 0.68, w * 0.66, h * 0.7), (L * 0.9, w * 0.3, h * 0.4), (L, w * 0.1, h * 0.16)], HULL, 1.0, 0.004)
    big = L > 1.2
    drive_ring(L * 0.17, 0.33 if big else 0.185 if L > 0.5 else 0.12, 0.2 if big else 0.11 if L > 0.5 else 0.075, 0.034 if big else 0.024 if L > 0.5 else 0.018, w * 0.3, 4 if L > 0.5 else 3, TAU / 8 if L > 0.5 else TAU / 4, 8 if big else 0, 4, 0.03 if big else 0.02 if L > 0.5 else 0.014)
    for i in range(3 if L < 0.5 else 4 if not big else 6):
        a = TAU * i / (3 if L < 0.5 else 4 if not big else 6) + 0.5
        cowl(math.cos(a) * w * 0.3, math.sin(a) * w * 0.3, 0.04, w * 0.17, w * 0.7)
    louvres(H, 0.07, L * 0.12)
    plates(H, L * 0.34, L * 0.6)
    bow_ports(H, L * 0.64, L * 0.86)
    for sx in (-1, 1):  # a band of the owner's colour, wrapped round the shoulder
        for n in (0, 1):
            H.flank(L * 0.5 + n * 0.03, sx, (0.003, H.at(L * 0.5)[1] * 0.62, 0.022 if n == 0 else 0.007), PAINT, 1, 0.0, True, 0, 0.011)
    D = decks(H, [[(L * 0.33, w * 0.4, h * 0.2), (L * 0.48, w * 0.55, h * 0.24), (L * 0.7, w * 0.24, h * 0.12)]] + ([[(L * 0.36, w * 0.3, h * 0.2), (L * 0.44, w * 0.32, h * 0.2), (L * 0.56, w * 0.14, h * 0.1)]] if L > 0.5 else []))
    tower(L * 0.39, D.top(L * 0.39), 0.7 if L < 0.5 else 1.0)
    for z in ([0.5] if L < 0.5 else [0.52, 0.64] if not big else [0.5, 0.57, 0.64, 0.71]):
        gun((0, (D.top(L * z) if L * z < D.st[-1][0] else H.top(L * z)) - 0.002, L * z), 0.85)
        if L > 0.5:
            gun((0, H.bottom(L * z) + 0.002, L * z), 0.85, -1)
    for sx in (-1, 1):
        for z in ([0.45] if not big else [0.4, 0.48, 0.56]):
            pdc((sx * H.hw(L * z) * 0.7, H.top(L * z) - 0.004, L * z), (sx * 0.6, 1, 0))
        rcs((sx * (H.hw(L * 0.62) + 0.006), 0.01, L * 0.62), (sx, 0, 0))
    # The waist: tanks in cradles and glowing radiators set along it, open to space.
    nt = 1 if L < 0.5 else 2 if not big else 5
    for sx in (-1, 1):
        for i in range(nt):
            z = L * 0.165 + (i + 0.5) * L * 0.15 / nt
            if big:
                capsule((sx * (H.hw(z) + 0.008), -h * 0.12, z - 0.02), (0, 0, 1), 0.026, 0.045, HULL, 0.86, 14)
                band(z - 0.004, z + 0.004, 0.027, DARK, 0.8, T((sx * (H.hw(z) + 0.008), -h * 0.12, 0)), 14)
        for i in range(int(L * 0.13 / 0.016)):
            z = L * 0.17 + i * 0.016
            H.flank(z, sx, (0.02, 0.003, 0.012), DARK, 0.8, 0.0, False, h * 0.24, 0.008)
    # Belt plates carried on toward the bow, thinner.
    for sx in (-1, 1):
        for i in range(int(L * 0.24 / 0.06)):
            H.flank(L * 0.63 + i * 0.06, sx, (0.006, H.at(L * 0.63 + i * 0.06)[1] * 0.3, 0.054), HULL, rnd.uniform(0.72, 0.95), 0.0015, True, -H.at(L * 0.63 + i * 0.06)[1] * 0.26, 0.001)
    cyl((0, 0, L), (0, 0, L + 0.07), 0.0018, 4, DARK, 0.9, 0.0, False)
    running(H, L * 0.46)


# ---- Deepwell Union: the ship that carries a shipyard. A dock is cut right through it, with a warship inside ------
# Family marks: great yard frames standing outside the hull, hard flat-sided wedges, dark armour in broken blocks,
# copper inside. What to keep out: openings at the bow (a mouth), a dark belly with a straight edge, round noses,
# towers and even rows of posts or ports (a boat or a bus).
def loft(rings, kind=HULL, tint=1.0, bevel=0.0, bake=True):
    """Skin a row of outlines with the same number of points."""
    rings = [[K.base @ V(p) for p in r] for r in rings]
    if not kit._keep([p for r in rings for p in r], kind):
        return
    bk = bucket(bevel); bm = bk.bm
    vr = [[bm.verts.new(p) for p in r] for r in rings]
    n = len(rings[0])
    bk.tag([bm.faces.new((a[j], a[(j + 1) % n], c[(j + 1) % n], c[j])) for a, c in zip(vr, vr[1:]) for j in range(n)], kind, tint, bake)


def shells(st, cuts, thick=0.014, base=0.55):
    """Pale armour in overlapping collars of unequal length over a dark core: (from, to, tint, how proud)."""
    H = Hull(st, DARK, base, 0.0)
    for a, b, tint, g in cuts:
        S_ = lambda z, k: (z, H.at(z)[0] + 2 * thick * g * k, H.at(z)[1] + 2 * thick * g * k, H.at(z)[2], H.at(z)[3])
        mids = [z for z, *_ in st if a + 0.02 < z < b - 0.02]
        end = [S_(b - 0.012, 1.0), (b + (0.003 if b >= st[-1][0] else 0),) + S_(b, 0.6)[1:]]
        Hull([S_(a, 0.55), S_(a + 0.012, 1.0)] + [S_(z, 1.0) for z in mids] + end, HULL, tint, 0.002)
    return H


def frame(z, x, top, bottom, w=0.03, d=0.03, tint=1.1, paint=False, cut=0.045, x0=0.0):
    """A yard frame: a square arch right round the hull, standing clear of it, with its corners cut."""
    pts = [(x, bottom + cut), (x, top - cut), (x - cut, top), (-x + cut, top), (-x, top - cut), (-x, bottom + cut), (-x + cut, bottom), (x - cut, bottom), (x, bottom + cut)]
    for k, ((ax, ay), (bx, by)) in enumerate(zip(pts, pts[1:])):
        a, b = V((ax + x0, ay, z)), V((bx + x0, by, z))
        e = (b - a).normalized(); nn = V((0, 0, 1)); f = e.cross(nn)
        M = Matrix((f, e, nn)).transposed().to_4x4(); M.translation = (a + b) / 2
        side = k in (0, 4)
        box((d, (b - a).length + d * 0.35, w), M, PAINT if paint and side else DARK, 1.0 if paint and side else tint, 0.002)
        if (b - a).length > 0.08:  # a rib down the middle of each long member, and lamps along the inside
            box((d * 1.25, (b - a).length * 0.86, w * 0.3), M, DARK, tint * 0.7, 0.0, False)


def trench(H, z0, z1, dy, h=0.026, g=0.016, sides=(-1, 1)):
    """A long dark cut in the flank, with pipes along it and tiny lights deep inside."""
    n = max(2, int((z1 - z0) / 0.03))
    for sx in sides:
        for i in range(n):
            z = z0 + (z1 - z0) * (i + 0.5) / n
            H.flank(z, sx, (0.004, h, (z1 - z0) / n * 1.02), DARK, 0.3, 0.0, False, dy, g)
            H.flank(z, sx, (0.007, h * 0.16, (z1 - z0) / n * 1.02), DARK, 1.2, 0.0, False, dy - h * 0.25, g)
            if i % 3 == 1:
                H.flank(z, sx, (0.009, h, 0.005), DARK, 1.0, 0.0, False, dy, g)
            for k in range(2):
                if rnd.random() < 0.6:
                    H.flank(z + (k - 0.5) * 0.013, sx, (0.006, 0.0028, 0.0045), WINDOW, 1, 0.0, False, dy + h * 0.18, g)
        for e in (-1, 1):
            for i in range(n):
                H.flank(z0 + (z1 - z0) * (i + 0.5) / n, sx, (0.012, 0.004, (z1 - z0) / n * 1.02), HULL, 0.75, 0.0, False, dy + e * h * 0.56, g)


def blocks(H, items, g):
    """Dark armour laid on in broken blocks: (z, height on the flank, length, how tall, tint)."""
    for z, dy, l, h, t in items:
        for sx in (-1, 1):
            H.flank(z, sx, (0.014, h, l), HULL, t if t > 0.6 else 0.4, 0.002, True, dy, g)


def plating(H, z0, z1, g, n, sides=(-1, 1)):
    """Thin plates of many sizes on the flank, for scale: each a little lighter or darker than its neighbour."""
    for _ in range(n):
        z, l = rnd.uniform(z0, z1), rnd.choice((0.018, 0.026, 0.04))
        z = min(max(z, z0 + l / 2), z1 - l / 2)
        w, h, y, c = H.at(z); flat = (h - c * min(w, h)) * 0.48
        hh = rnd.choice((0.014, 0.022, 0.034)); dy = rnd.uniform(-1, 1) * max(0.0, flat - hh / 2)
        for sx in sides:
            H.flank(z, sx, (0.006, hh, l), HULL, rnd.uniform(0.62, 1.08), 0.0, True, dy, g)


def ports(H, z0, z1, dy, g, sides=(-1, 1)):
    """Lit ports in short uneven clusters, never a long row."""
    z = z0
    while z < z1:
        n = rnd.choice((2, 3, 5)); up = rnd.choice((0, 0, 0.012))
        for sx in sides:
            for i in range(n):
                q = z + i * 0.0095
                w, h, _, c = H.at(q); flat = max(0.0, (h - c * min(w, h)) / 2 - 0.003)  # keep them on the flank where it is thin
                if q < z1:
                    H.flank(q, sx, (0.003, 0.003, 0.0045), WINDOW, 1, 0.0, False, max(-flat, min(flat, dy + up)), g)
        z += n * 0.0095 + rnd.uniform(0.03, 0.09)


def union_corvette():
    """A flat-sided wedge and an oversized engine block, joined by a square spine with a tank to each side of it.
    Its torpedoes ride outside, two in a rack on each flank, and one long gun is slung under the nose."""
    B = shells([(0.215, 0.09, 0.082, 0, 0.28), (0.29, 0.086, 0.076, 0, 0.28), (0.45, 0.044, 0.018, -0.006, 0.25)], ((0.215, 0.27, 0.95, 1.0), (0.276, 0.34, 0.42, 0.5), (0.345, 0.45, 1.0, 0.35)), 0.007)
    truss((0, 0, 0.115), (0, 0, 0.23), 0.036, 4, 0.0045, (0, 1, 0), DARK, 1.4)
    box((0.02, 0.02, 0.11), T((0, 0, 0.17)), DARK, 0.9, 0.0, True)
    for sx in (-1, 1):
        capsule((sx * 0.037, -0.004, 0.17), (0, 0, 1), 0.0185, 0.07, COPPER, 1.0, 16)
        for y in (0.026, -0.03):
            beam((sx * 0.034, y, 0.118), (sx * 0.034, y, 0.222), 0.0075, HULL, 0.8, 0.001)
    frame(0.17, 0.088, 0.055, -0.055, 0.012, 0.011, 1.2, True, 0.022)
    for sx in (-1, 1):
        for y, z0 in ((0.021, 0.112), (-0.021, 0.098)):
            cyl((sx * 0.07, y, z0), (sx * 0.07, y, z0 + 0.128), 0.0125, 14, HULL, 0.92)
            lathe([(0.0, 0.0125), (0.012, 0.0095), (0.02, 0.004), (0.0215, 0.0)], T((sx * 0.07, y, z0 + 0.128)), 14, DARK, 1.1, 0.0, False)
            lathe(drum(-0.004, 0.004, 0.0134), T((sx * 0.07, y, z0 + 0.1)), 14, COPPER, 0.9)
            for z in (0.14, 0.2):
                beam((sx * 0.03, y * 0.6, z), (sx * 0.06, y, z), 0.007, DARK, 1.2)
    box((0.02, 0.018, 0.085), T((0.012, -0.045, 0.32)), DARK, 1.2, 0.002); cyl((0.012, -0.045, 0.36), (0.012, -0.045, 0.47), 0.0042, 10, DARK, 1.4)
    E = shells([(0.035, 0.1, 0.088, 0, 0.28), (0.06, 0.112, 0.1, 0, 0.28), (0.125, 0.104, 0.092, 0, 0.28)], ((0.035, 0.075, 0.42, 0.4), (0.08, 0.125, 0.96, 1.0)), 0.007)
    trench(E, 0.082, 0.12, 0.0, 0.014, 0.0065); trench(B, 0.223, 0.265, 0.004, 0.014, 0.0065)
    for sx in (-1, 1):
        cowl(sx * 0.027, 0, 0.03, 0.023, 0.05, 0.4)
        rcs((sx * 0.049, 0.0, 0.3), (sx, 0, 0))
    ports(B, 0.35, 0.4, 0.0, 0.003)
    Hull([(0.225, 0.04, 0.016, 0.05, 0.25), (0.258, 0.04, 0.016, 0.05, 0.25), (0.274, 0.034, 0.004, 0.044, 0.25)], HULL, 0.9, 0.0015)
    for i in range(4):
        box((0.004, 0.003, 0.002), T((-0.011 + i * 0.0075, 0.052, 0.266)), WINDOW, 1, 0.0, False)
    turret((0, 0.04, 0.305), (0, 1, 0), 0.8); turret((0, 0.054, 0.1), (0, 1, 0), 0.8); pdc((0, -0.046, 0.25), (0, -1, 0))


def union(L):
    if L > 1.2:
        z0, z1 = 0.54, 1.33  # the dock
        # The roof of the dock: a slab of plates of unequal length and age, guns sunk into it.
        for a, b, tint, g in ((z0 - 0.02, 0.655, 0.95, 0.014), (0.665, 0.79, 0.42, 0.004), (0.8, 0.985, 1.0, 0.016), (0.995, 1.065, 0.8, 0.006), (1.075, 1.21, 0.95, 0.014), (1.22, z1 + 0.02, 0.4, 0.006)):
            q = lambda z, k: (z, 0.25 + 2 * g * k, 0.09 + 2 * g * k, 0.12, 0.3)
            Hull([q(a, 0.5), q(a + 0.012, 1), q(b - 0.012, 1), q(b, 0.5)], HULL, tint, 0.002)
        Hull([(z0 - 0.04, 0.24, 0.08, 0.12, 0.3), (z1 + 0.04, 0.24, 0.08, 0.12, 0.3)], DARK, 0.5, 0.0)
        # The keel is open steelwork: two box girders with a lattice between, and the slipway on top.
        for sx in (-1, 1):
            beam((sx * 0.095, -0.15, z0 - 0.05), (sx * 0.095, -0.15, z1 + 0.05), 0.032, DARK, 1.15, 0.003)
            for i in range(12):
                a, b = z0 + (z1 - z0) * i / 12, z0 + (z1 - z0) * (i + 1) / 12
                strut((sx * 0.095, -0.15, a), (-sx * 0.095, -0.15, b), 0.007, DARK, 1.0)
                strut((sx * 0.095, -0.164, a if i % 2 else b), (sx * 0.03, -0.185, b if i % 2 else a), 0.006, DARK, 1.0)
            beam((sx * 0.03, -0.187, z0 - 0.02), (sx * 0.03, -0.187, z1 + 0.02), 0.012, DARK, 1.2, 0.001)
            for i in range(20):
                box((0.007, 0.003, 0.02), T((sx * 0.075, -0.133, z0 + 0.03 + i * 0.0385)), WINDOW, 1, 0.0, False)
            for i in range(22):
                box((0.012, 0.003, 0.02), T((sx * 0.08, 0.074, z0 + 0.03 + i * 0.035)), WINDOW, 1, 0.0, False)
            cyl((sx * 0.106, 0.06, z0 - 0.02), (sx * 0.106, 0.06, z1 + 0.02), 0.011, 12, COPPER, 0.95)
            cyl((sx * 0.11, -0.122, z0 - 0.02), (sx * 0.11, -0.122, z1 + 0.02), 0.009, 12, COPPER, 0.85)
        for z in (z0 + 0.002, z1 - 0.002):  # end walls: closed doors
            box((0.2, 0.2, 0.012), T((0, -0.03, z)), DARK, 0.7, 0.0, False)
            for x in (-0.05, 0.05):
                box((0.003, 0.13, 0.016), T((x, -0.03, z)), DARK, 1.3, 0.0, False)
        # Two yard frames right round the ship, far enough apart for the corvette to leave between them; rails run between them above and below.
        FR = (0.6, 1.275)
        for i, z in enumerate(FR):
            frame(z, 0.182, 0.222, -0.222, 0.044, 0.034, 1.1, i == 1)
            for sx in (-1, 1):
                for yy in (0.11, -0.15):  # brackets to the hull
                    box((0.05, 0.018, 0.022), T((sx * 0.155, yy, z)), DARK, 0.9, 0.0, False)
        for x, y in ((0.125, 0.226), (-0.125, 0.226), (0.125, -0.226), (-0.125, -0.226)):
            truss((x, y, FR[0] - 0.09), (x, y, FR[1] + 0.09), 0.017, 26, 0.0032, (0, 1, 0), DARK, 1.2)
        zt = 1.185  # the travelling arm: on the upper rails, down the side and into the dock
        box((0.285, 0.018, 0.045), T((0, 0.246, zt)), HULL, 0.75, 0.002); box((0.05, 0.03, 0.05), T((0.09, 0.262, zt)), DARK, 1.2, 0.002)
        beam((0.155, 0.244, zt), (0.2, 0.236, zt), 0.018, HULL, 0.75, 0.002); beam((0.2, 0.24, zt), (0.2, -0.01, zt), 0.016, HULL, 0.8, 0.002)
        beam((0.2, -0.005, zt), (0.075, -0.03, zt - 0.02), 0.014, DARK, 1.3, 0.001); box((0.03, 0.03, 0.03), T((0.07, -0.03, zt - 0.022)), DARK, 1.1, 0.002)
        # The corvette in the dock, held above and below by four clamps.
        keep = list(K.engines), list(K.jets); b0 = K.base; K.base = b0 @ T((0.022, -0.045, 0.72))
        union_corvette()
        K.base = b0; K.engines[:], K.jets[:] = keep
        for z in (0.815, 0.965):
            for sx in (-1, 1):
                X = 0.022 + sx * 0.047
                beam((X, 0.08, z), (X, 0.025, z), 0.022, DARK, 1.4, 0.002); box((0.022, 0.026, 0.05), T((X - sx * 0.006, 0.013, z)), HULL, 0.7, 0.002)
                beam((X, -0.15, z), (X, -0.105, z), 0.022, DARK, 1.4, 0.002); box((0.022, 0.02, 0.05), T((X - sx * 0.006, -0.1, z)), HULL, 0.7, 0.002)
        # Bow: a long flat-sided wedge, stepped, coming down to a narrow blunt edge.
        B = shells([(z1 - 0.01, 0.26, 0.33, 0.0, 0.28), (1.44, 0.27, 0.335, 0.0, 0.28), (1.72, 0.215, 0.2, 0.012, 0.28), (2.04, 0.12, 0.036, 0.025, 0.25)],
                   ((z1, 1.42, 0.97, 1.2), (1.432, 1.475, 0.42, 0.3), (1.485, 1.74, 1.0, 0.95), (1.75, 2.04, 0.9, 0.25)), 0.015)
        blocks(B, ((1.375, -0.075, 0.07, 0.11, 0.3), (1.53, -0.05, 0.07, 0.09, 0.3)), 0.014)
        plating(B, 1.49, 1.735, 0.013, 26); plating(B, 1.76, 2.0, 0.003, 14); plating(B, 1.34, 1.415, 0.017, 6)
        # An off-centre sensor boom under the nose, longer than the bow.
        box((0.03, 0.026, 0.12), T((0.05, B.bottom(1.8) - 0.006, 1.8)), DARK, 1.2, 0.002); truss((0.05, B.bottom(1.8) - 0.01, 1.85), (0.05, B.bottom(1.8) - 0.01, 2.13), 0.012, 14, 0.0024, (0, 1, 0), DARK, 1.2)
        box((0.018, 0.018, 0.02), T((0.05, B.bottom(1.8) - 0.01, 2.135)), DARK, 1.3, 0.001)
        trench(B, 1.345, 1.415, 0.04, 0.03, 0.0185); trench(B, 1.57, 1.73, 0.012, 0.024, 0.0155); trench(B, 1.77, 1.86, 0.0, 0.014, 0.0045)
        ports(B, 1.5, 1.7, 0.05, 0.0175); ports(B, 1.5, 1.72, -0.035, 0.0175); ports(B, 1.88, 1.97, 0.0, 0.0075)
        # Stern: broader, in collars, with a bulkhead that carries six drives.
        E = shells([(0.1, 0.3, 0.33, 0, 0.28), (0.18, 0.325, 0.36, 0, 0.28), (0.36, 0.315, 0.355, 0, 0.28), (z0 + 0.01, 0.26, 0.33, 0, 0.28)], ((0.1, 0.165, 0.42, 0.5), (0.175, 0.325, 0.98, 1.2), (0.335, 0.415, 0.85, 0.6), (0.425, z0, 0.97, 1.05)), 0.015)
        blocks(E, ((0.21, -0.1, 0.06, 0.09, 0.3), (0.285, -0.11, 0.07, 0.07, 0.3), (0.46, 0.075, 0.05, 0.08, 0.3), (0.5, -0.07, 0.06, 0.12, 0.8)), 0.017)
        trench(E, 0.185, 0.315, 0.03, 0.036, 0.0185); trench(E, 0.435, 0.53, 0.0, 0.026, 0.016)
        plating(E, 0.185, 0.32, 0.017, 20); plating(E, 0.43, 0.535, 0.0145, 16); plating(E, 0.34, 0.41, 0.0085, 8); ports(E, 0.18, 0.32, -0.02, 0.0215); ports(E, 0.18, 0.32, -0.05, 0.0215); ports(E, 0.43, 0.535, 0.05, 0.019); ports(E, 0.34, 0.41, 0.07, 0.013); ports(E, 0.19, 0.31, 0.09, 0.0215)
        box((0.27, 0.3, 0.014), T((0, 0, 0.096)), DARK, 1.1, 0.0, True)
        for x in (-0.096, 0.0, 0.096):
            for y in (-0.077, 0.077):
                lathe([(0.03, 0.047), (0.03, 0.055), (0.13, 0.06), (0.13, 0.047), (0.03, 0.047)], T((x, y, 0)), 8, HULL, 0.8, 0.001)
                cowl(x, y, 0.07, 0.043, 0.11, 0.5)
                for q in range(4):
                    aa = math.pi / 4 + q * math.pi / 2
                    strut((x + math.cos(aa) * 0.055, y + math.sin(aa) * 0.055, 0.05), (x + math.cos(aa) * 0.066, y + math.sin(aa) * 0.066, 0.1), 0.007)
        for sx in (-1, 1):
            rcs((sx * 0.178, -0.03, 0.17), (sx, 0, 0)); rcs((sx * 0.13, 0.0, 1.66), (sx, 0, 0))
        # The command block: low and wedge-fronted, sunk between the plates.
        Hull([(0.25, 0.13, 0.036, 0.196, 0.25), (0.39, 0.13, 0.036, 0.196, 0.25), (0.46, 0.11, 0.008, 0.182, 0.25)], HULL, 0.9, 0.002)
        Hull([(0.27, 0.075, 0.022, 0.222, 0.25), (0.35, 0.075, 0.022, 0.222, 0.25), (0.385, 0.065, 0.005, 0.214, 0.25)], HULL, 1.0, 0.002)
        for i in range(9):
            box((0.007, 0.003, 0.002), T((-0.04 + i * 0.01, 0.202, 0.4155)) @ R(0.4, 4, 'X'), WINDOW, 1, 0.0, False)
        for sx in (-1, 1):
            for z in (0.86, ):
                recess((sx * 0.066, 0.181, z), (0, 1, 0), 1.0, 0.065, 0.1, 0.85)
            pdc((sx * 0.1, 0.175, 0.72)); pdc((sx * 0.09, B.top(1.66) + 0.01, 1.66))
        recess((0, B.top(1.56) + 0.013, 1.56), (0, 1, 0), 1.0, 0.075, 0.09, 0.85); recess((0, B.top(1.39) + 0.018, 1.385), (0, 1, 0), 1.0, 0.075, 0.09, 0.85)
        turret((0, -0.196, 0.25), (0, -1, 0), 1.05); turret((0, B.bottom(1.42) - 0.016, 1.4), (0, -1, 0), 1.05); recess((0, 0.193, 0.5), (0, 1, 0), 1.0, 0.075, 0.08, 0.85)
    elif L > 0.5:
        # Frigate: one long prow, then two slim hulls with daylight between them, drawn in at the waist; in the gap a hull
        # section still being built, on one long tank.
        for sx in (1, -1):
            b0 = K.base; K.base = b0 @ T((sx * 0.066, 0, 0))
            st = [(0.13, 0.052, 0.1, 0, 0.28), (0.225, 0.048, 0.085, 0, 0.28), (0.26, 0.04, 0.044, -0.012, 0.28), (0.44, 0.04, 0.044, -0.012, 0.28), (0.475, 0.048, 0.085, 0, 0.28), (0.56, 0.05, 0.09, 0, 0.28)]
            S_ = shells(st, ((0.13, 0.225, 0.97, 1.0), (0.262, 0.345, 0.9, 0.7), (0.352, 0.438, 0.42, 0.45), (0.475, 0.56, 0.95, 1.0)), 0.006)
            trench(S_, 0.268, 0.34, 0.0, 0.014, 0.0045, (sx,)); ports(S_, 0.14, 0.215, 0.016, 0.0065, (sx,)); ports(S_, 0.14, 0.215, -0.012, 0.0065, (sx,)); ports(S_, 0.48, 0.555, 0.012, 0.0065, (sx,))
            plating(S_, 0.135, 0.22, 0.0055, 9, (sx,)); plating(S_, 0.48, 0.555, 0.0055, 7, (sx,))
            turret((0, 0.052, 0.18), (0, 1, 0), 0.95)
            K.base = b0
            rcs((sx * 0.098, 0.0, 0.53), (sx, 0, 0)); cowl(sx * 0.055, 0, 0.05, 0.034, 0.085, 0.45)
            strut((sx * 0.066, 0.045, 0.225), (sx * 0.066, 0.012, 0.26), 0.008); cyl((sx * 0.066, 0.03, 0.22), (sx * 0.066, 0.03, 0.48), 0.006, 10, COPPER, 0.9)
        B = shells([(0.52, 0.17, 0.1, 0, 0.28), (0.6, 0.165, 0.095, 0, 0.28), (0.74, 0.11, 0.06, 0.004, 0.28), (0.89, 0.052, 0.018, 0.01, 0.25)], ((0.52, 0.59, 0.97, 1.1), (0.597, 0.622, 0.42, 0.3), (0.628, 0.755, 1.0, 0.8), (0.762, 0.89, 0.9, 0.25)), 0.008)
        trench(B, 0.64, 0.745, 0.004, 0.016, 0.0075); ports(B, 0.53, 0.585, 0.016, 0.0115); ports(B, 0.77, 0.82, 0.0, 0.0045); ports(B, 0.64, 0.74, -0.014, 0.0095)
        plating(B, 0.63, 0.75, 0.0055, 12); plating(B, 0.53, 0.585, 0.008, 6)
        recess((0, B.top(0.565) + 0.006, 0.565), (0, 1, 0), 0.95, 0.06, 0.08, 0.85); turret((0.0, B.top(0.68) + 0.003, 0.68), (0, 1, 0), 0.95); turret((0, B.bottom(0.66) - 0.004, 0.66), (0, -1, 0), 0.95)
        E = shells([(0.07, 0.17, 0.09, 0, 0.28), (0.1, 0.19, 0.115, 0, 0.28), (0.18, 0.185, 0.11, 0, 0.28)], ((0.07, 0.112, 0.42, 0.5), (0.118, 0.18, 0.95, 1.0)), 0.008)
        trench(E, 0.122, 0.175, 0.0, 0.018, 0.0085)
        capsule((0, -0.014, 0.345), (0, 0, 1), 0.024, 0.29, COPPER, 0.9, 18)
        for i in range(6):
            band(0.215 + i * 0.05, 0.225 + i * 0.05, 0.0255, DARK, 0.9, T((0, -0.014, 0)), 18, 0.003)
        for i in range(6):  # ribs of the new hull, and the first plates on it
            frame(0.29 + i * 0.026, 0.034, 0.034, -0.046, 0.005, 0.005, 1.4, False, 0.014)
        box((0.034, 0.003, 0.05), T((0.0, 0.036, 0.303)), HULL, 1.0, 0.0, False); box((0.003, 0.03, 0.05), T((0.036, -0.006, 0.355)), HULL, 0.95, 0.0, False)
        frame(0.215, 0.11, 0.076, -0.076, 0.02, 0.016, 1.1, False, 0.024); frame(0.49, 0.11, 0.076, -0.076, 0.02, 0.016, 1.1, True, 0.024)
        for y in (0.079, -0.079):
            for x in (-0.066, 0.066):
                truss((x, y, 0.19), (x, y, 0.515), 0.009, 22, 0.002, (0, 1, 0), DARK, 1.2)
        for z in (0.27, 0.42):
            box((0.09, 0.008, 0.014), T((0, -0.036, z)), DARK, 1.2, 0.001)
        Hull([(0.095, 0.08, 0.022, 0.066, 0.25), (0.14, 0.08, 0.022, 0.066, 0.25), (0.175, 0.07, 0.004, 0.057, 0.25)], HULL, 0.9, 0.002)
        for i in range(6):
            box((0.006, 0.003, 0.002), T((-0.025 + i * 0.01, 0.07, 0.156)) @ R(0.4, 4, 'X'), WINDOW, 1, 0.0, False)
        turret((0, -0.064, 0.14), (0, -1, 0), 0.95)
    else:
        union_corvette()


# ---- Far Vigil: the Fork. Two armoured prongs from one heavy stern, and the slot between them is the ear ----
ARM = 0.42  # the armour's one tone


def edges(H, which=(0, 1, 2, 3, 4, 5, 6, 7), t=0.0016):
    """Frost on the lips that face up: short broken runs, never a whole outline."""
    def ring_(st):
        z, w, h, y, c = st; a, b = w / 2, h / 2; d = c * min(a, b)
        return [V(p) for p in ((a, y - b + d, z), (a, y + b - d, z), (a - d, y + b, z), (-a + d, y + b, z), (-a, y + b - d, z), (-a, y - b + d, z), (-a + d, y - b, z), (a - d, y - b, z))]
    def broken(a, b):
        n = max(1, int((b - a).length / 0.05))
        for i in range(n):
            if rnd.random() < 0.38:
                f = (i + rnd.uniform(0, 0.3)) / n; g_ = f + rnd.uniform(0.3, 0.7) / n
                strut(a.lerp(b, f), a.lerp(b, g_), t, ICE, 0.75)
    rr = [ring_(st) for st in H.st]
    for A, B_ in zip(rr, rr[1:]):
        for j in which:
            broken(A[j], B_[j])
    if not which:
        for j in range(8):
            broken(rr[-1][j], rr[-1][(j + 1) % 8])


def slabs(st, cuts, thick=0.014):
    """Armour in big overlapping shells of unequal length and slightly different age, each standing proud of the next."""
    base = Hull(st, HULL, ARM * 0.6, 0.0, True, False)
    sec = lambda z, g: (z, base.at(z)[0] + 2 * g, base.at(z)[1] + 2 * g, base.at(z)[2], base.at(z)[3])
    for a, b, tone in cuts:
        Hull([sec(a, thick * 0.3), sec(b - 0.014, thick), sec(b, thick * 0.72)], HULL, ARM * tone, 0.003)
        edges(Hull([sec(b - 0.0142, thick), sec(b - 0.014, thick)], HULL, 1, 0, False, False), ())
    return base


def works(H, a, b, sides=(-1, 1), dy=0.0):
    """A dark gap in the armour with pipes and frames showing, and one or two dim ports."""
    n = max(3, int((b - a) / 0.012))
    for sx in sides:
        H.flank((a + b) / 2, sx, (0.004, H.at(a)[1] * 0.5, b - a), DARK, 0.35, 0.0, False, dy, 0.001)
        for i in range(n):
            if i % 3 != 2:
                H.flank(a + (i + 0.5) * (b - a) / n, sx, (0.008, H.at(a)[1] * rnd.uniform(0.25, 0.46), 0.004), DARK, rnd.uniform(0.8, 1.3), 0.0, False, dy, 0.002)
        for e in (-0.012, 0.014):
            H.flank((a + b) / 2, sx, (0.012, 0.006, b - a), DARK, 1.1, 0.0, False, dy + e, 0.003)
        H.flank(a + (b - a) * 0.7, sx, (0.014, 0.003, 0.005), WINDOW, 1, 0.0, False, dy + 0.004, 0.004)


def recess(p, up, s=1.0, w=0.075, l=0.13, tone=None):
    """A gun lying in a dark well in the armour."""
    p, up = V(p), V(up).normalized()
    tone = tone or ARM
    side = up.cross(V((0, 0, 1))).normalized()
    M = Matrix((side, up, V((0, 0, 1)))).transposed().to_4x4(); M.translation = p
    box((w, 0.006, l), M, DARK, 0.3, 0.0, False)
    for e in (-1, 1):  # sloped cheeks of armour: the gun sits down between them
        box((0.02, 0.024, l), M @ T((e * (w / 2 + 0.008), 0.004, 0)) @ R(-e * 0.5, 4, 'Z'), HULL, tone * 1.15, 0.002, True)
    box((w, 0.022, 0.024), M @ T((0, 0.004, -l / 2)) @ R(-0.5, 4, 'X'), HULL, tone * 1.05, 0.002, True)
    turret(p, up, s)


def listeners(x, y, sy, z0, z1, w, pitch=0.045):
    """Pale aerial tiles stepped along the inner face of a prong, with a dim violet light behind them."""
    n = int((z1 - z0) / pitch)
    for i in range(n):
        z = z0 + (i + 0.5) * pitch
        st = 0.006 + 0.012 * ((i // 3) % 3)
        for j in range(3):
            box((w / 3 * 0.88, 0.006, pitch * 0.84), T((x + (j - 1) * w / 3, y + sy * st, z)), ICE, rnd.uniform(0.55, 0.75), 0.0, False)
        if i % 3 == 2:
            box((w * 0.94, 0.002, 0.004), T((x, y + sy * 0.004, z + pitch * 0.5)), PAINT, 1.0, 0.0, False)


def shroud(z0, z1, w, h, w1, h1, bells=((0, 0),), r=0.04):
    """The drive, sunk deep in a faceted shroud of overlapping plates, slotted along its sides."""
    def oc(z, w, h, c=0.42):
        a, b = w / 2, h / 2; d = c * min(a, b)
        return [(a, -b + d, z), (a, b - d, z), (a - d, b, z), (-a + d, b, z), (-a, b - d, z), (-a, -b + d, z), (-a + d, -b, z), (a - d, -b, z)]
    l = z1 - z0
    loft([oc(z1 - 0.01, w * 0.6, h * 0.6), oc(z0 + l * 0.25, w * 0.78, h * 0.78), oc(z0, w * 0.86, h * 0.86)], DARK, 0.45)
    box((w * 0.6, h * 0.6, 0.006), T((0, 0, z1 - 0.012)), DARK, 0.3, 0.0, False)
    m = lambda f: (w + (w1 - w) * f, h + (h1 - h) * f)
    for a, b, g_, tone in ((0.0, 0.4, 0.0, 0.8), (0.32, 0.74, 0.012, 0.6), (0.66, 1.05, 0.024, 0.95)):
        (wa, ha), (wb, hb) = m(a), m(b)
        rows = [oc(z0 + l * a, wa * 0.86, ha * 0.86), oc(z0 + l * a, wa + g_, ha + g_), oc(z0 + l * b, wb + g_, hb + g_)]
        loft(rows, HULL, ARM * tone, 0.002)
        for sx in (-1, 1):
            for i in range(3):
                zz = z0 + l * (a + (b - a) * (0.2 + 0.18 * i))
                box((0.004, h * 0.34, l * 0.03), T((sx * ((m((zz - z0) / l)[0] + g_) / 2 + 0.0005), 0, zz)), DARK, 0.3, 0.0, False)
    for bx, by in bells:
        torch(bx, by, z0 + l * (0.34 if w > 0.15 else 0.62), r, r * 1.7)


def lattice(p, q, w, n, tint=1.1):
    truss(p, q, w, n, 0.0022, (0, 1, 0), DARK, tint)


def vigil_frigate():
    """Frigate: a long knife, tall and narrow, in three raked shells. Flat listening panels lie in the gaps, two long rails along the flanks."""
    st = [(0.12, 0.075, 0.105, 0, 0.35), (0.2, 0.1, 0.16, 0, 0.32), (0.34, 0.1, 0.186, 0, 0.32), (0.5, 0.078, 0.158, -0.006, 0.34), (0.66, 0.044, 0.094, -0.018, 0.4), (0.8, 0.01, 0.022, -0.036, 0.5)]
    b0, rake = K.base, Matrix(((1, 0, 0, 0), (0, 1, 0, 0), (0, -0.55, 1, 0), (0, 0, 0, 1)))  # the seams lean back toward the top
    K.base = b0 @ rake
    C = Hull([(z, w * 0.84, h * 0.9, y, c) for z, w, h, y, c in st], DARK, 0.4, 0.0)
    base = Hull(st, HULL, 1, 0, False, False)
    sec = lambda z, g: (z, base.at(z)[0] + 2 * g, base.at(z)[1] + 2 * g, base.at(z)[2], base.at(z)[3])
    for a, b, g, tone in ((0.15, 0.262, 0.01, 0.66), (0.318, 0.43, 0.017, 1.0), (0.422, 0.5, 0.008, 0.74), (0.556, 0.8, 0.007, 0.9)):
        end = b > 0.7
        rows = [sec(a, g * 0.2), sec(a + 0.012, g)] + [sec(z, g) for z in (0.2, 0.34, 0.66) if a + 0.02 < z < b - 0.03] + ([sec(b - 0.03, 0.004), sec(b, 0)] if end else [sec(b - 0.014, g), sec(b, g * 0.4)])
        Hull(rows, HULL, ARM * tone, 0.003)
        if not end:
            edges(Hull([rows[-2], (rows[-2][0] + 0.0002,) + rows[-2][1:]], HULL, 1, 0, False, False), ())
    works(C, 0.266, 0.314); works(C, 0.5, 0.556)
    for sx in (-1, 1):  # the listening panels: dark slats, two unequal banks, a thin violet line at the foot of each
        for a, b, y0, y1 in ((0.504, 0.553, -0.052, 0.046), (0.27, 0.311, 0.012, 0.066)):
            n = int((y1 - y0) / 0.0085)
            for q in range(n):
                C.flank((a + b) / 2, sx, (0.007, 0.0062, b - a), DARK, rnd.uniform(1.0, 1.7), 0.0, False, y0 + (q + 0.5) * (y1 - y0) / n, 0.002)
            C.flank((a + b) / 2, sx, (0.004, 0.0022, (b - a) * 0.9), PAINT, 1.0, 0.0, False, y0 - 0.005, 0.003)
    for z0, z1 in ((0.25, 0.33), (0.49, 0.57)):  # spine and keel tie the shells together
        for sy in (-1, 1):
            Hull([(z0, 0.05, 0.026, base.mid(z0) + sy * base.at(z0)[1] / 2, 0.5), (z1, 0.042, 0.026, base.mid(z1) + sy * base.at(z1)[1] / 2, 0.5)], HULL, ARM * (1.1 if sy > 0 else 0.7), 0.003)
    Hull([(0.3, 0.03, 0.03, -0.104, 0.4), (0.36, 0.044, 0.05, -0.112, 0.4), (0.5, 0.036, 0.044, -0.1, 0.4), (0.6, 0.016, 0.016, -0.076, 0.4)], HULL, ARM * 0.8, 0.003)
    K.base = b0
    for sx in (-1, 1):  # the rails: housed in the big shell, sleeved, ending short of the bow (past it they looked like mandibles)
        X, Y = 0.06, -0.036
        K.base = b0 @ T((sx * X, Y, 0))
        Hull([(0.31, 0.03, 0.036, 0, 0.4), (0.34, 0.04, 0.05, 0, 0.4), (0.45, 0.036, 0.044, 0, 0.4), (0.475, 0.026, 0.03, 0, 0.4)], HULL, ARM * 1.12, 0.003)
        for e in (-1, 1):
            beam((0, e * 0.0072, 0.46), (0, e * 0.0072, 0.715), 0.0098, DARK, 1.15, 0.001)
        for z in (0.55, 0.63):
            box((0.017, 0.031, 0.022), T((0, 0, z)), HULL, ARM * 1.15, 0.002)
        box((0.0125, 0.027, 0.016), T((0, 0, 0.7)), DARK, 0.9, 0.003)
        K.base = b0
        for z in (0.55, 0.63):
            beam((sx * X, Y, z), (sx * base.hw(z) * 0.8, Y, z), 0.011, HULL, ARM * 0.9, 0.001)
        recess((sx * 0.062, 0.02, 0.2), (sx, 0, 0), 0.8, 0.05, 0.075); rcs((sx * 0.052, -0.05, 0.15), (sx, 0, 0)); rcs((sx * 0.032, 0.0, 0.64), (sx, 0, 0))
    turret((0, base.top(0.38) + 0.017, 0.345), (0, 1, 0), 1.1); turret((0, base.top(0.46) + 0.008, 0.425), (0, 1, 0), 0.9)
    pdc((0, base.top(0.6) + 0.006, 0.575)); pdc((0, -0.087, 0.22), (0, -1, 0))
    HP = Hull([(0.13, 0.03, 0.03, 0.07, 0.4), (0.155, 0.042, 0.06, 0.09, 0.4), (0.2, 0.038, 0.05, 0.094, 0.4), (0.235, 0.022, 0.02, 0.084, 0.4)], HULL, ARM * 1.15, 0.003); edges(HP, (1, 2, 3, 4))
    lattice((0.004, 0.114, 0.165), (0.004, 0.146, 0.161), 0.006, 5)
    shroud(0.0, 0.16, 0.1, 0.105, 0.125, 0.14, ((-0.021, 0), (0.021, 0)), 0.02)
    for z in (0.172, 0.183, 0.2):
        box((0.003, 0.003, 0.005), T((0.0205, 0.1, z)), WINDOW, 1, 0.0, False)
    for z in (0.37, 0.378, 0.41):
        box((0.003, 0.003, 0.005), T((base.hw(z) + 0.017, 0.045, z)), WINDOW, 1, 0.0, False)


def vigil(L):
    base = K.base
    if L > 1.2:
        K.base = base @ R(math.radians(36), 4, 'Z')  # canted, so the slot shows from beside and above
        for sy, z1, w in ((1, L, 0.17), (-1, 0.89 * L, 0.165)):
            P = [(0.36 * L, w, 0.115, sy * 0.124, 0.4), (0.6 * L, w * 0.95, 0.11, sy * 0.124, 0.4), (z1 - 0.2, w * 0.86, 0.1, sy * 0.122, 0.45), (z1 - 0.05, w * 0.62, 0.066, sy * 0.112, 0.5), (z1, w * 0.36, 0.036, sy * 0.1, 0.5)]
            K.base = base @ R(math.radians(36), 4, 'Z') @ T((-sy * 0.045, 0, 0))  # set apart sideways too, so that the fork shows from above
            H = Hull(P, HULL, ARM * 0.8, 0.004)
            grow = lambda z, g: (z, H.at(z)[0] + 2 * g, H.at(z)[1] + g, H.at(z)[2] + sy * g * 0.5, 0.4)
            for a, b, th, tone in (((0.455, 0.6, 0.02, 1.0), (0.635, 0.7, 0.014, 0.6), (0.715, 0.86, 0.022, 0.9)) if sy > 0 else ((0.455, 0.53, 0.016, 1.2), (0.565, 0.75, 0.022, 0.66))):
                Hull([grow(a * L, th * 0.55), grow(a * L + 0.02, th), grow(b * L - 0.03, th), grow(b * L, th * 0.35)], HULL, ARM * tone, 0.004)
                edges(Hull([grow(b * L - 0.031, th), grow(b * L - 0.03, th)], HULL, 1, 0, False, False), ())
            for a, b in (((0.602, 0.633), (0.875, 0.905)) if sy > 0 else ((0.532, 0.563), (0.765, 0.79))):
                works(H, a * L, b * L)
            listeners(0, sy * 0.064, -sy, 0.46 * L, z1 - 0.16, w * 0.62)
            for z in ((0.53, 0.79) if sy > 0 else (0.66,)):
                recess((0, sy * (0.124 + 0.074), z * L), (0, sy, 0), 1.1)
            for sx in (-1, 1):
                pdc((sx * w * 0.32, H.mid(0.67 * L) + sy * 0.066, 0.68 * L), (sx * 0.4, sy, 0))
        K.base = base @ R(math.radians(36), 4, 'Z')
        for z in (0.5, 0.58, 0.67, 0.75, 0.83):  # ties across the slot
            for sx in (-1, 1):
                beam((sx * 0.055, -0.065, z * L), (sx * 0.055, 0.065, z * L), 0.011, HULL, ARM * 1.5, 0.001)
        cyl((0, 0, 0.44 * L), (0, 0, 0.95 * L), 0.0085, 10, ICE, 0.85, 0.0, False)
        for i in range(9):
            lathe(drum(-0.004, 0.004, 0.017), T((0, 0, (0.5 + i * 0.05) * L)), 10, DARK, 0.9, 0.0, False)
        lathe(drum(-0.02, 0.02, 0.02), T((0, 0, 0.95 * L)), 12, ICE, 0.95, 0.0, False)
        st = [(0.13 * L, 0.2, 0.24, 0, 0.4), (0.22 * L, 0.28, 0.36, 0, 0.38), (0.36 * L, 0.27, 0.36, 0, 0.35), (0.45 * L, 0.19, 0.345, 0, 0.35)]
        B = slabs(st, ((0.13 * L, 0.2 * L, 0.85), (0.19 * L, 0.325 * L, 1.0), (0.345 * L, 0.385 * L, 0.62), (0.405 * L, 0.45 * L, 0.95)), 0.02)
        Hull(B.st, HULL, ARM * 0.5, 0.0)
        works(B, 0.327 * L, 0.344 * L); works(B, 0.387 * L, 0.404 * L)
        box((0.15, 0.1, 0.03), T((0, 0, 0.447 * L)), DARK, 0.25, 0.0, False)
        for sx in (-1, 1):
            recess((sx * (B.hw(0.265 * L) + 0.018), 0.05, 0.265 * L), (sx, 0, 0), 1.1)
            for z, yy in ((0.225, -0.08), (0.23, -0.08), (0.3, -0.08), (0.4, 0.07), (0.405, 0.07), (0.415, 0.07)):
                box((0.003, 0.003, 0.005), T((sx * (B.hw(z * L) + 0.021), yy, z * L)), WINDOW, 1, 0.0, False)
            rcs((sx * 0.15, -0.1, 0.2 * L), (sx, 0, 0))
        shroud(0.0, 0.17 * L, 0.2, 0.22, 0.24, 0.29, ((-0.042, 0.048), (0.042, 0.048), (-0.042, -0.048), (0.042, -0.048)), 0.036)
        cyl((0.03, 0.18, 0.4 * L), (0.03, 0.3, 0.4 * L), 0.002, 4, DARK)
    elif L > 0.5:
        vigil_frigate()
    else:
        # Corvette: a stout faceted drop with one long boom carried from a shoulder.
        st = [(0.055, 0.06, 0.06, 0, 0.45), (0.12, 0.1, 0.09, 0, 0.45), (0.17, 0.105, 0.092, 0, 0.45), (0.25, 0.066, 0.056, -0.004, 0.5), (0.285, 0.03, 0.028, -0.006, 0.5)]
        H = Hull(st, HULL, ARM, 0.004); edges(H, (1, 2, 3, 4, 0, 5), 0.0022)
        x, y = 0.03, 0.034
        box((0.03, 0.02, 0.17), T((x, y - 0.004, 0.185)) @ R(0.0, 4, 'X'), DARK, 0.4, 0.0, False)  # the slot the boom lies in
        for e in (-1, 1):
            box((0.012, 0.034, 0.15), T((x + e * 0.02, y + 0.004, 0.165)), HULL, ARM * (1.1 if e > 0 else 0.9), 0.004)
        lattice((x, y + 0.008, 0.1), (x, y + 0.008, 0.62), 0.0085, 26)
        for i, z in enumerate((0.33, 0.4, 0.47, 0.54)):
            box((0.026 - i * 0.003, 0.004, 0.012), T((x, y + 0.008, z)), ICE, 0.75, 0.0, False); box((0.004, 0.026 - i * 0.003, 0.012), T((x, y + 0.008, z)), ICE, 0.7, 0.0, False)
        lathe([(-0.012, 0), (-0.012, 0.007), (0.008, 0.011), (0.012, 0)], T((x, y + 0.008, 0.62)), 10, ICE, 0.85, 0.0, False)
        works(H, 0.125, 0.155, (-1,)); works(H, 0.125, 0.155, (1,), -0.008)
        turret((-0.022, H.top(0.16) - 0.002, 0.16), (0, 1, 0), 0.75); pdc((0, H.bottom(0.16), 0.16), (0, -1, 0))
        shroud(0.0, 0.075, 0.058, 0.058, 0.068, 0.066, ((0, 0),), 0.017)
        rcs((-0.055, 0, 0.14), (-1, 0, 0)); rcs((0.055, -0.02, 0.14), (1, 0, 0))
        box((0.003, 0.003, 0.005), T((-0.045, 0.02, 0.2)), WINDOW, 1, 0.0, False)
    K.base = base


# ---- The other classes ---------------------------------------------------------------
# Escorts show their guns, tenders their tanks, freighters their cargo; no two classes of a power share an outline.
def crates(x, y, z0, z1, nx, ny, sx, sy, tones, colour=None):
    """Cargo boxes in ranks, strapped, a few missing."""
    l = 0.074
    for k in range(int((z1 - z0) / (l + 0.006))):
        for i in range(nx):
            for j in range(ny):
                if rnd.random() < 0.07:
                    continue
                c = V((x + (i - (nx - 1) / 2) * sx, y + (j - (ny - 1) / 2) * sy, z0 + l / 2 + k * (l + 0.006)))
                kd = colour if colour is not None and rnd.random() < 0.22 else HULL
                box((sx * 0.94, sy * 0.92, l), T(c), kd, rnd.choice(tones) if kd == HULL else 0.85, 0.002)
                for e in (-1, 1):
                    box((sx * 0.96, sy * 0.95, 0.003), T(c + V((0, 0, e * 0.024))), DARK, 0.8, 0.0, False)


def league_escort():
    """Guns all round it: a short hull inside a wide thin ring amidships, with turrets on the ring."""
    L = 0.6; w, h = 0.11, 0.085
    H = Hull([(0.05, w * 0.7, h * 0.8), (0.12, w, h), (0.3, w * 1.12, h), (0.42, w, h * 0.9), (L, w * 0.34, h * 0.3)], HULL, 1.0, 0.004)
    for sx in (-1, 1):
        cowl(sx * 0.033, 0, 0.045, 0.026, 0.07)
        for z in (0.2, 0.32, 0.41):
            (turret((sx * H.hw(z) * 0.72, H.top(z) - 0.008, z), (sx * 0.9, 1, 0), 1.0) if z < 0.4 else None); pdc((sx * H.hw(z) * 0.7, H.bottom(z) + 0.006, z), (sx * 0.6, -1, 0))
        for a in (0.0, TAU / 8, -TAU / 8):
            turret((sx * math.cos(a) * 0.224, math.sin(a) * 0.224, 0.24), (sx * math.cos(a), math.sin(a), 0), 1.0)
        for n in (0, 1):
            H.flank(0.3 + n * 0.03, sx, (0.003, h * 0.6, 0.022 if n == 0 else 0.007), PAINT, 1, 0.0, True, 0, 0.011)
        rcs((sx * (H.hw(0.38) + 0.006), 0.01, 0.38), (sx, 0, 0))
    drive_ring(0.24, 0.205, 0.07, 0.022, w * 0.4, 4, 0.0, 0, 2, 0.016)
    plates(H, 0.15, 0.4); bow_ports(H, 0.43, 0.55); louvres(H, 0.07, 0.11)
    D = decks(H, [[(0.14, w * 0.36, h * 0.2), (0.3, w * 0.4, h * 0.22), (0.42, w * 0.24, h * 0.1)]])
    tower(0.2, D.top(0.2), 0.8)
    for z, k, sy in ((0.27, 1.6, 1), (0.41, 1.6, 1), (0.42, 1.6, -1)):
        # each big gun on its own raised ring
        y = H.top(z) if sy > 0 else H.bottom(z)
        y = max(y, D.top(z)) if sy > 0 and z < 0.4 else y
        lathe(drum(-0.012, 0.012, 0.027), at((0, y + sy * 0.004, z), (0, sy, 0)), 16, DARK, 1.1); turret((0, y + sy * 0.014, z), (0, sy, 0), k)
    tubes((0, H.bottom(0.36) - 0.012, 0.36), 4, 1)


def league_tender():
    """A string of white and gold tanks down an open spine, a small ring astern, a small crewed bow."""
    drive_ring(0.13, 0.135, 0.09, 0.02, 0.026, 3, TAU / 4, 0, 4, 0.015)
    H = Hull([(0.05, 0.06, 0.055), (0.14, 0.085, 0.075), (0.24, 0.06, 0.055)], HULL, 1.0, 0.004); louvres(H, 0.07, 0.12)
    for sx in (-1, 1):
        cowl(sx * 0.026, 0, 0.045, 0.024, 0.07)
    truss((0, 0, 0.22), (0, 0, 0.8), 0.036, 12, 0.004)
    for i, z in enumerate((0.34, 0.47, 0.6, 0.73)):
        for k in range(3):
            a = math.pi / 2 + k * TAU / 3 + (i % 2) * TAU / 6
            tank((math.cos(a) * 0.066, math.sin(a) * 0.066, z), 0.054, 1.0, True, k == 0 and i % 2 == 0)
            lathe([(-0.005, 0.0545), (-0.005, 0.0562), (0.005, 0.0562), (0.005, 0.0545), (-0.005, 0.0545)], T((math.cos(a) * 0.066, math.sin(a) * 0.066, z + 0.018)), 20, GOLD, 0.9, 0.0, False)
        ring(0.03, z - 0.065, 0.008, 0.01, 12, DARK, 1.0)
    B = Hull([(0.78, 0.05, 0.05), (0.82, 0.09, 0.075), (0.9, 0.085, 0.07), (1.02, 0.03, 0.026)], HULL, 1.0, 0.004)
    plates(B, 0.83, 0.92); bow_ports(B, 0.9, 0.98); tower(0.86, B.top(0.86), 0.8); pdc((0, B.bottom(0.86), 0.86), (0, -1, 0)); pdc((0, H.top(0.13), 0.12))
    for sx in (-1, 1):
        B.flank(0.88, sx, (0.003, 0.045, 0.02), PAINT, 1, 0.0, True, 0, 0.011)
        rcs((sx * 0.052, 0.0, 0.84), (sx, 0, 0)); rcs((sx * 0.048, 0, 0.14), (sx, 0, 0))
        beam((sx * 0.02, 0.0, 0.79), (sx * 0.1, 0.0, 0.8), 0.007, DARK, 0.9); lathe(drum(-0.008, 0.008, 0.012), at((sx * 0.105, 0, 0.8), (sx, 0, 0)), 10, DARK, 1.0)  # fuelling arms


def league_freighter():
    """Cargo in ranks under a long keel, towed behind a ring at the front third of the ship."""
    H = Hull([(0.05, 0.07, 0.06), (0.13, 0.095, 0.08), (0.22, 0.06, 0.055)], HULL, 1.0, 0.004); louvres(H, 0.07, 0.12)
    for sx in (-1, 1):
        cowl(sx * 0.028, 0, 0.045, 0.026, 0.07)
    box((0.04, 0.05, 0.62), T((0, 0.02, 0.48)), DARK, 0.9, 0.003); box((0.046, 0.006, 0.6), T((0, 0.048, 0.48)), HULL, 0.9, 0.002)
    crates(0, -0.034, 0.225, 0.66, 3, 1, 0.066, 0.056, (0.7, 0.85, 1.0), PAINT); crates(-0.054, 0.024, 0.225, 0.66, 1, 1, 0.062, 0.05, (0.7, 0.9), PAINT); crates(0.054, 0.024, 0.225, 0.66, 1, 1, 0.062, 0.05, (0.7, 0.9), PAINT)
    drive_ring(0.74, 0.185, 0.09, 0.024, 0.028, 4, TAU / 8, 0, 4, 0.018)
    B = Hull([(0.72, 0.06, 0.06), (0.8, 0.095, 0.08), (0.92, 0.085, 0.066), (1.05, 0.034, 0.026)], HULL, 1.0, 0.004)
    plates(B, 0.8, 0.94); bow_ports(B, 0.92, 1.01); tower(0.85, B.top(0.85), 0.8); pdc((0, B.bottom(0.86), 0.86), (0, -1, 0))
    for sx in (-1, 1):
        B.flank(0.88, sx, (0.003, 0.045, 0.02), PAINT, 1, 0.0, True, 0, 0.011); rcs((sx * 0.053, 0, 0.82), (sx, 0, 0)); rcs((sx * 0.053, 0, 0.13), (sx, 0, 0))


def union_escort():
    """A stout hull inside one great frame that carries its guns: four on the corners, two on the flanks."""
    B = shells([(0.3, 0.12, 0.11, 0, 0.28), (0.4, 0.115, 0.1, 0, 0.28), (0.5, 0.08, 0.06, 0.002, 0.28), (0.6, 0.045, 0.016, 0.004, 0.25)], ((0.3, 0.375, 0.97, 1.0), (0.382, 0.402, 0.42, 0.3), (0.408, 0.5, 1.0, 0.8), (0.506, 0.6, 0.9, 0.25)), 0.008)
    E = shells([(0.05, 0.13, 0.11, 0, 0.28), (0.1, 0.15, 0.13, 0, 0.28), (0.19, 0.13, 0.115, 0, 0.28)], ((0.05, 0.095, 0.42, 0.5), (0.102, 0.19, 0.96, 1.0)), 0.009)
    M_ = shells([(0.185, 0.09, 0.085, 0, 0.28), (0.305, 0.09, 0.085, 0, 0.28)], ((0.2, 0.225, 0.8, 0.6), (0.27, 0.295, 0.8, 0.6)), 0.007)
    x, y, z = 0.155, 0.118, 0.247
    frame(z, x, y, -y, 0.034, 0.026, 1.1, True, 0.05)
    for sx in (-1, 1):
        for sy in (-1, 1):
            up = V((sx, sy, 0)).normalized()
            q = V((sx * (x - 0.02), sy * (y - 0.02), z))
            box((0.05, 0.02, 0.06), at(q, up) @ R(math.pi / 2, 4, 'X'), HULL, 0.9, 0.002)
            turret(q + up * 0.012, up, 1.35)
            beam((sx * 0.04, sy * 0.035, z), (sx * (x - 0.03), sy * (y - 0.03), z), 0.014, DARK, 1.2, 0.001)
        pdc((sx * (x + 0.013), 0.02, z), (sx, 0, 0), 1.1); pdc((sx * (x + 0.013), -0.025, z), (sx, 0, 0), 1.1)
        cyl((sx * 0.052, 0.0, 0.18), (sx * 0.052, 0.0, 0.31), 0.012, 12, COPPER, 0.95)
        cowl(sx * 0.036, 0, 0.045, 0.031, 0.075, 0.45); rcs((sx * 0.06, 0, 0.42), (sx, 0, 0))
    trench(B, 0.415, 0.49, 0.0, 0.016, 0.0075); ports(B, 0.31, 0.37, 0.014, 0.009); ports(E, 0.11, 0.18, 0.02, 0.01); ports(B, 0.51, 0.58, 0.0, 0.003)
    plating(B, 0.41, 0.5, 0.0055, 8); plating(E, 0.105, 0.185, 0.008, 8)
    Hull([(0.31, 0.06, 0.02, 0.066, 0.25), (0.355, 0.06, 0.02, 0.066, 0.25), (0.385, 0.05, 0.004, 0.058, 0.25)], HULL, 0.9, 0.002)
    for i in range(5):
        box((0.006, 0.003, 0.002), T((-0.02 + i * 0.01, 0.07, 0.371)) @ R(0.4, 4, 'X'), WINDOW, 1, 0.0, False)
    pdc((0, B.top(0.45) + 0.006, 0.45)); pdc((0, B.bottom(0.45) - 0.006, 0.45), (0, -1, 0)); tubes((0, B.bottom(0.35) - 0.014, 0.35), 3, 1)


def union_bow(z, L):
    B = shells([(z, 0.12, 0.105, 0, 0.28), (z + 0.08, 0.115, 0.1, 0, 0.28), (L, 0.05, 0.018, 0.004, 0.25)], ((z, z + 0.07, 0.97, 1.0), (z + 0.077, z + 0.098, 0.42, 0.3), (z + 0.104, L, 0.95, 0.4)), 0.008)
    trench(B, z + 0.008, z + 0.064, 0.0, 0.018, 0.009); ports(B, z + 0.11, L - 0.03, 0.002, 0.004); ports(B, z + 0.01, z + 0.065, 0.024, 0.009); plating(B, z + 0.105, L - 0.05, 0.0025, 7)
    Hull([(z + 0.01, 0.06, 0.02, 0.063, 0.25), (z + 0.05, 0.06, 0.02, 0.063, 0.25), (z + 0.08, 0.05, 0.004, 0.056, 0.25)], HULL, 0.9, 0.002)
    for i in range(5):
        box((0.006, 0.003, 0.002), T((-0.02 + i * 0.01, 0.067, z + 0.066)) @ R(0.4, 4, 'X'), WINDOW, 1, 0.0, False)
    pdc((0, B.top(z + 0.14) + 0.003, z + 0.14)); pdc((0, B.bottom(z + 0.05) - 0.008, z + 0.05), (0, -1, 0))
    for sx in (-1, 1):
        rcs((sx * 0.066, 0, z + 0.05), (sx, 0, 0))


def union_stern(z1):
    E = shells([(0.05, 0.14, 0.115, 0, 0.28), (0.09, 0.16, 0.135, 0, 0.28), (z1, 0.14, 0.12, 0, 0.28)], ((0.05, 0.088, 0.42, 0.5), (0.094, z1, 0.96, 1.0)), 0.009)
    trench(E, 0.1, z1 - 0.012, 0.0, 0.02, 0.0095); plating(E, 0.1, z1 - 0.005, 0.008, 7)
    for sx in (-1, 1):
        cowl(sx * 0.039, 0, 0.045, 0.034, 0.08, 0.45); rcs((sx * 0.086, 0, 0.12), (sx, 0, 0))


def union_tender():
    """Three great copper tanks, one behind the other, each held in its own yard frame."""
    union_stern(0.19); union_bow(0.8, 1.04)
    R0 = 0.088
    for i, z in enumerate((0.295, 0.495, 0.695)):
        lathe([(R0 * 1.02 * math.sin(t), R0 * math.cos(t) if abs(t) < 1.57 else 0) for t in (-math.pi / 2 + math.pi * q / 14 for q in range(15))], T((0, 0, z)), 28, COPPER, (1.0, 0.86, 0.95)[i])
        for a in (-0.5, 0.5):
            q = R0 * math.sqrt(1 - a * a)
            lathe([(a * R0 - 0.004, q - 0.002), (a * R0 - 0.004, q + 0.004), (a * R0 + 0.004, q + 0.004), (a * R0 + 0.004, q - 0.002)], T((0, 0, z)), 28, DARK, 0.8, 0.0, False)
        frame(z, 0.122, 0.112, -0.112, 0.024, 0.018, 1.1, i == 2, 0.04)
        for k in range(4):
            a = math.pi / 4 + k * math.pi / 2
            beam((math.cos(a) * R0 * 0.98, math.sin(a) * R0 * 0.98, z), (math.cos(a) * 0.138, math.sin(a) * 0.13, z), 0.014, DARK, 1.2, 0.001)
    for sx in (-1, 1):
        for y in (0.098, -0.098):
            truss((sx * 0.06, y * 1.12, 0.17), (sx * 0.06, y * 1.12, 0.82), 0.013, 20, 0.0026, (0, 1, 0), DARK, 1.2)
        beam((sx * 0.116, 0.0, 0.2), (sx * 0.116, 0.0, 0.79), 0.012, DARK, 1.2, 0.001); cyl((sx * 0.106, 0.03, 0.2), (sx * 0.106, 0.03, 0.79), 0.005, 8, COPPER, 0.8)
        for z, w in ((0.2, 0.05), (0.79, 0.05)):
            box((0.075, 0.056, 0.016), T((sx * 0.088, 0.014, z)), DARK, 1.2, 0.002)
        beam((sx * 0.05, 0.0, 0.83), (sx * 0.125, 0.0, 0.86), 0.012, HULL, 0.8, 0.001); lathe(drum(-0.012, 0.012, 0.016), at((sx * 0.13, 0, 0.862), (sx, 0, 0)), 12, DARK, 1.0)


def union_freighter():
    """A long open keel with cargo racked above and below it, and a hoist that runs the length of the ship."""
    union_stern(0.17); union_bow(0.82, 1.06)
    box((0.05, 0.03, 0.68), T((0, 0, 0.495)), DARK, 1.1, 0.003)
    for sx in (-1, 1):
        beam((sx * 0.085, 0, 0.15), (sx * 0.085, 0, 0.84), 0.016, DARK, 1.2, 0.002)
    crates(0, 0.052, 0.2, 0.58, 3, 1, 0.06, 0.062, (0.42, 0.75, 0.9, 1.0), COPPER); crates(0, -0.052, 0.2, 0.8, 3, 1, 0.06, 0.062, (0.42, 0.75, 0.9, 1.0), COPPER)
    for z in (0.19, 0.6, 0.81):
        frame(z, 0.115, 0.115, -0.105, 0.018, 0.016, 1.1, z == 0.6, 0.03)
    for sx in (-1, 1):
        truss((sx * 0.09, 0.122, 0.17), (sx * 0.09, 0.122, 0.83), 0.013, 20, 0.0026, (0, 1, 0), DARK, 1.2)
    box((0.21, 0.014, 0.03), T((0, 0.134, 0.7)), HULL, 0.8, 0.002); box((0.05, 0.03, 0.045), T((0, 0.118, 0.7)), DARK, 1.2, 0.002)
    box((0.056, 0.056, 0.074), T((0, 0.064, 0.7)), COPPER, 0.85, 0.002); strut((0.02, 0.105, 0.7), (0.02, 0.09, 0.7), 0.006); strut((-0.02, 0.105, 0.7), (-0.02, 0.09, 0.7), 0.006)


def vigil_escort():
    """A low hull under two great curved shields, like wing cases, with guns looking out from beneath them."""
    st = [(0.1, 0.075, 0.08, 0, 0.4), (0.18, 0.11, 0.1, 0, 0.4), (0.36, 0.1, 0.09, 0, 0.4), (0.5, 0.056, 0.05, 0, 0.45), (0.57, 0.026, 0.024, 0, 0.45)]
    B = slabs(st, ((0.1, 0.17, 0.62), (0.375, 0.47, 1.0), (0.476, 0.57, 0.66)), 0.007); Hull(st, HULL, ARM * 0.7, 0.002)
    works(B, 0.2, 0.34)
    for sx in (-1, 1):
        # each shield: three overlapping leaves, arched over the flank
        for i, (a, b, tone) in enumerate(((0.1, 0.25, 0.9), (0.225, 0.37, 0.66), (0.345, 0.47, 1.0))):
            g = 0.006 * (i + 1); k = 1 - 0.16 * i
            sec = lambda z, m: [(sx * 0.03, 0.082 * m + g, z), (sx * 0.095 * m, 0.072 * m + g, z), (sx * (0.142 * m + g), 0.026 * m, z), (sx * (0.142 * m + g), -0.03 * m, z), (sx * (0.1 * m + g), -0.062 * m, z),
                                (sx * 0.09 * m, -0.05 * m, z), (sx * (0.128 * m), -0.026 * m, z), (sx * (0.128 * m), 0.02 * m, z), (sx * 0.088 * m, 0.058 * m, z), (sx * 0.03, 0.068 * m, z)]
            rows = [sec(a, k * 0.95), sec(a + 0.02, k), sec(b - 0.03, k * 0.97), sec(b, k * 0.86)]
            if sx > 0:
                rows = [list(reversed(q)) for q in rows]
            loft(rows, HULL, ARM * tone, 0.002)
            q0, q1 = V(sec(b - 0.03, k * 0.97)[1]), V(sec(b - 0.03, k * 0.97)[2]); strut(q0.lerp(q1, 0.2), q0.lerp(q1, 0.7), 0.0016, ICE, 0.8)
            box((0.03, 0.012, 0.03), T((sx * 0.07, 0.04, (a + b) / 2)) @ R(-sx * 0.5, 4, 'Z'), DARK, 0.9, 0.001); beam((sx * 0.04, 0, (a + b) / 2), (sx * 0.125, 0, (a + b) / 2), 0.012, DARK, 1.0, 0.001)
        for z, k in ((0.15, 0.8), (0.3, 1.15), (0.4, 0.8)):
            turret((sx * (0.137 - 0.045 * (z - 0.17)), -0.008, z), (sx, 0, 0), k)
        for z in (0.17, 0.29, 0.41):
            pdc((sx * 0.055, -0.052, z), (sx * 0.3, -1, 0))
        rcs((sx * 0.05, 0.0, 0.48), (sx, 0, 0))
    turret((0, 0.052, 0.3), (0, 1, 0), 0.9); turret((0, 0.046, 0.42), (0, 1, 0), 0.9)
    # The main guns: two short sleeved barrels out of an armoured block under the bow.
    Hull([(0.44, 0.06, 0.03, -0.034, 0.4), (0.5, 0.062, 0.036, -0.032, 0.4), (0.555, 0.05, 0.026, -0.026, 0.4)], HULL, ARM * 1.15, 0.003)
    for sx in (-1, 1):
        for z0, z1, q in ((0.545, 0.575, 0.0115), (0.575, 0.61, 0.0088), (0.61, 0.645, 0.0066), (0.638, 0.65, 0.0085)):
            cyl((sx * 0.013, -0.027, z0), (sx * 0.013, -0.027, z1), q, 12, DARK, 1.25)
    shroud(0.0, 0.125, 0.09, 0.09, 0.105, 0.105, ((-0.02, 0), (0.02, 0)), 0.018)
    for z in (0.39, 0.402, 0.44):
        box((0.003, 0.003, 0.005), T((0.053, 0.012, z)), WINDOW, 1, 0.0, False)


def vigil_head(z, L):
    st = [(z, 0.1, 0.095, 0, 0.4), (z + 0.09, 0.11, 0.1, 0, 0.4), (L - 0.04, 0.05, 0.045, 0, 0.45), (L, 0.03, 0.026, 0, 0.45)]
    B = slabs(st, ((z, z + 0.05, 0.64), (z + 0.056, z + 0.14, 1.0), (z + 0.146, L, 0.8)), 0.008); Hull(st, HULL, ARM * 0.6, 0.0)
    works(B, z + 0.012, z + 0.04)
    pdc((0, B.top(z + 0.1) + 0.006, z + 0.1)); pdc((0, B.bottom(z + 0.1) - 0.006, z + 0.1), (0, -1, 0))
    for sx in (-1, 1):
        rcs((sx * 0.06, 0, z + 0.07), (sx, 0, 0))
    for a in (0.075, 0.087, 0.12):
        box((0.003, 0.003, 0.005), T((B.hw(z + a) + 0.0085, 0.012, z + a)), WINDOW, 1, 0.0, False)
    return B


def vigil_tender():
    """Four pale tanks in a row, sheathed above and below by heavy armour, open along the sides."""
    vigil_head(0.78, 1.02)
    for z in (0.29, 0.42, 0.55, 0.68):
        lathe([(0.066 * math.sin(t), 0.062 * math.cos(t) if abs(t) < 1.57 else 0) for t in (-math.pi / 2 + math.pi * q / 12 for q in range(13))], T((0, 0, z)), 24, ICE, rnd.uniform(0.62, 0.78))
        for a in (-0.03, 0.03):
            lathe([(a - 0.003, 0.05), (a - 0.003, 0.059), (a + 0.003, 0.059), (a + 0.003, 0.05)], T((0, 0, z)), 24, DARK, 0.8, 0.0, False)
    for sy in (-1, 1):
        for i, (a, b, tone, g) in enumerate(((0.17, 0.36, 1.0, 0.01), (0.345, 0.5, 0.64, 0.004), (0.485, 0.7, 0.9, 0.012), (0.69, 0.8, 0.66, 0.005)) if sy > 0 else ((0.17, 0.42, 0.8, 0.011), (0.405, 0.6, 1.0, 0.005), (0.585, 0.8, 0.66, 0.011))):
            Hull([(a, 0.125 + g, 0.032 + g, sy * 0.076, 0.6), (a + 0.012, 0.14 + 2 * g, 0.036 + g, sy * 0.076, 0.6), (b - 0.016, 0.14 + 2 * g, 0.036 + g, sy * 0.076, 0.6), (b, 0.125 + g, 0.03 + g, sy * 0.076, 0.6)], HULL, ARM * tone, 0.003)
    for sx in (-1, 1):
        for z in (0.225, 0.355, 0.485, 0.615, 0.745):
            beam((sx * 0.052, 0.066, z), (sx * 0.052, -0.066, z), 0.014, HULL, ARM * 1.3, 0.002)
        cyl((sx * 0.06, -0.046, 0.18), (sx * 0.06, -0.046, 0.8), 0.006, 8, DARK, 1.2)
        for i in range(9):
            if i % 3 != 1:
                box((0.002, 0.003, 0.012), T((sx * 0.05, 0.054, 0.23 + i * 0.062)), PAINT, 1, 0.0, False)
    recess((0, 0.1, 0.59), (0, 1, 0), 0.85, 0.055, 0.09); shroud(0.0, 0.19, 0.11, 0.11, 0.145, 0.15, ((-0.025, 0), (0.025, 0)), 0.022)
    beam((0.05, 0.02, 0.82), (0.115, 0.03, 0.85), 0.012, DARK, 1.1, 0.001); lathe(drum(-0.01, 0.01, 0.013), at((0.12, 0.031, 0.852), (1, 0, 0)), 12, DARK, 1.0)
    for sx in (-1, 1):
        for i in range(4):  # one bay has its shutters half down
            box((0.008, 0.021, 0.11), T((sx * (0.064 - 0.0012 * i), 0.052 - i * 0.022, 0.42 if sx < 0 else 0.55)), HULL, ARM * (0.9, 0.7, 1.0, 0.8)[i], 0.002)


def vigil_freighter():
    """Sealed cargo cells hung in echelon down both sides of a dark spine, each under its own armoured lid."""
    vigil_head(0.82, 1.06)
    st = [(0.15, 0.07, 0.1, 0, 0.35), (0.84, 0.06, 0.09, 0, 0.35)]
    B = Hull(st, HULL, ARM * 0.75, 0.003); works(B, 0.3, 0.34); works(B, 0.52, 0.56)
    # An uneven load: long cells, short ones, one hung low, one bay empty with its clamps open.
    load = ((-1, 0.29, 0.232, 0.0, 1.0), (-1, 0.47, 0.104, -0.022, 0.66), (-1, 0.595, 0.104, 0.0, 1.1), (-1, 0.745, 0.15, 0.004, 0.8),
            (1, 0.24, 0.12, 0.0, 0.72), (1, 0.375, 0.12, 0.014, 1.05), (1, 0.69, 0.25, 0.0, 0.9))
    for sx, z, l, dy, tone in load:
        k = l / 2; b0 = K.base; K.base = b0 @ T((sx * 0.082, dy, 0)) @ R(-sx * 0.22, 4, 'Z')
        Hull([(z - k + 0.004, 0.082, 0.092, 0, 0.35), (z + k - 0.004, 0.082, 0.092, 0, 0.35)], HULL, ARM * 0.5, 0.003)
        n = 2 if l > 0.2 else 1
        for q in range(n):
            a, b = z - k + q * l / n + 0.002, z - k + (q + 1) * l / n - 0.002
            Hull([(a, 0.094, 0.05, 0.034, 0.5), (b - 0.014, 0.096, 0.056, 0.036, 0.5), (b, 0.08, 0.036, 0.03, 0.5)], HULL, ARM * tone * (1.0 if q == 0 else 0.7), 0.004)
        box((0.05, 0.004, l * 0.55), T((0, -0.047, z)), DARK, 0.9, 0.0, False)
        if tone < 0.85:
            box((0.002, 0.004, 0.02), T((sx * 0.0425, -0.012, z)), PAINT, 1, 0.0, False)
        strut((sx * 0.02, 0.0625, z + k * 0.7), (-sx * 0.012, 0.0625, z + k * 0.7), 0.0016, ICE, 0.8)
        K.base = b0
        for e in ((-0.3, 0.3) if l > 0.2 else (0,)):
            beam((sx * 0.02, 0.02, z + e * l), (sx * 0.06, 0.014, z + e * l), 0.016, DARK, 1.0, 0.001)
    for z in (0.455, 0.54):
        beam((0.025, 0.02, z), (0.1, 0.034, z), 0.012, DARK, 1.2, 0.001); beam((0.1, 0.034, z), (0.112, -0.01, z), 0.009, HULL, ARM * 1.4, 0.001); beam((0.025, -0.03, z), (0.075, -0.044, z), 0.01, DARK, 1.2, 0.001)
    cyl((0.034, 0.0, 0.44), (0.034, 0.0, 0.555), 0.005, 8, ICE, 0.7)
    recess((0, 0.052, 0.7), (0, 1, 0), 0.85, 0.05, 0.08); shroud(0.0, 0.165, 0.1, 0.11, 0.12, 0.135, ((-0.023, 0), (0.023, 0)), 0.02)


FLEETS = {
    'league': (lambda: league(0.4), lambda: league(0.72), league_escort, lambda: league(1.85), league_tender, league_freighter),
    'union': (lambda: union(0.4), lambda: union(0.72), union_escort, lambda: union(1.85), union_tender, union_freighter),
    'vigil': (lambda: vigil(0.4), lambda: vigil(0.72), vigil_escort, lambda: vigil(1.85), vigil_tender, vigil_freighter),
}
LOD = [0.02, 0.028, 0.025, 0.04, 0.032, 0.032]


# ---- The picture ---------------------------------------------------------------------
PAINTS = {'league': (0.95, 0.62, 0.12), 'union': (0.03, 0.5, 0.42), 'vigil': (0.42, 0.28, 0.85)}
FNS = {'league': league, 'union': union, 'vigil': vigil, **{k + '_2': (lambda i, k=k: FLEETS[k][i]()) for k in FLEETS}}  # ..._2: escort, tender, freighter
LAYS = {**{k + '_2': ((4, V((0, 0.12, -0.12)), 0.0, 0.0), (5, V((0.35, -0.3, 0.1)), 0.03, -0.15), (2, V((0.3, -0.12, -0.72)), 0.1, -0.12)) for k in FLEETS},
        'union': ((1.85, V((0, 0, 0)), 0.0, 0.0), (0.72, V((0.72, -0.4, 0.86)), 0.05, -0.4), (0.4, V((0.98, -0.3, 0.17)), 0.08, -0.15))}  # another arrangement of ships for a picture: ((length, place, yaw, roll), ...)


def picture(key, W=int(os.environ.get("PW", 1500)), H=int(os.environ.get("PW", 1500)) * 5 // 8, samples=int(os.environ.get("PS", 48))):
    fn = FNS[key]
    kit.B.clear()
    K.name = 'new_' + key
    # The battleship lies across the frame, the frigate below and ahead, the corvette nearest.
    lay = ((1.85, V((0, 0, 0)), 0.0), (0.72, V((0.72, -0.37, 0.98)), 0.05), (0.4, V((0.8, -0.33, 0.3)), 0.08))
    for i, (L, p, yaw, *roll) in enumerate(LAYS.get(key, lay)):
        begin(0, (0, 0, 0), 0.0, 20 + i)
        K.base = T(p) @ R(yaw, 4, 'Y') @ R(roll[0] if roll else 0.0, 4, 'Z')
        fn(L)
    ob = finish()
    sc = bpy.context.scene
    for o in list(sc.collection.objects):
        if o.type in ('LIGHT', 'CAMERA'):
            bpy.data.objects.remove(o, do_unlink=True)
    me = ob.data
    kind, tint = [0.0] * len(me.polygons), [0.0] * len(me.polygons)
    me.attributes['kind'].data.foreach_get('value', kind); me.attributes['tint'].data.foreach_get('value', tint)
    dim = 0.36 if key.startswith('vigil') else 0.8
    pal = {HULL: (0.56, 0.55, 0.525) if key.startswith('union') else (0.62 * dim, 0.63 * dim, 0.655 * dim), DARK: (0.13, 0.128, 0.126) if key.startswith('union') else (0.09, 0.095, 0.105), PAINT: PAINTS[key.split('_')[0]], WINDOW: (1, 0.72, 0.36), GLOW: (1, 0.42, 0.12), TANK: (0.5, 0.5, 0.52), NAV_R: (1, 0.1, 0.05), NAV_G: (0.1, 1, 0.3), STROBE: (1, 1, 1), THROAT: (0.45, 0.65, 1.0), RAD: (0.6, 0.58, 0.55), GOLD: (0.95, 0.78, 0.5), COPPER: (0.5, 0.21, 0.08), ICE: (0.5, 0.56, 0.63), SOLAR: (0.05, 0.08, 0.2)}
    glow = {WINDOW: 2.5, GLOW: 1.6, NAV_R: 6, NAV_G: 6, STROBE: 6, THROAT: 3, **({PAINT: 1.2} if key.startswith('vigil') else {})}
    cols, em = [], []
    for p in me.polygons:
        k = int(round(kind[p.index])); c = pal.get(k, (0.5, 0.5, 0.5)); t = tint[p.index] if k in (HULL, DARK) else 1
        cols += [min(1, c[0] * t), min(1, c[1] * t), min(1, c[2] * t), 1.0] * p.loop_total
        em += [glow.get(k, 0.0) / 10] * 3 * p.loop_total if False else [v for _ in range(p.loop_total) for v in (glow.get(k, 0) / 10,) * 3 + (1.0,)]
    for name, data in (('Pre', cols), ('Glow', em)):
        me.color_attributes.new(name, 'FLOAT_COLOR', 'CORNER').data.foreach_set('color', data)
    mat = bpy.data.materials.new(key); mat.use_nodes = True
    nt = mat.node_tree; bs = nt.nodes['Principled BSDF']
    a, b2, mul = nt.nodes.new('ShaderNodeAttribute'), nt.nodes.new('ShaderNodeAttribute'), nt.nodes.new('ShaderNodeMath')
    a.attribute_name, b2.attribute_name = 'Pre', 'Glow'
    mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 10
    # Fine plating in the colour, so that hulls read as built and not moulded.
    br, mix, co = nt.nodes.new('ShaderNodeTexBrick'), nt.nodes.new('ShaderNodeMixRGB'), nt.nodes.new('ShaderNodeTexCoord')
    br.inputs['Scale'].default_value = 26; br.inputs['Color1'].default_value = (1, 1, 1, 1); br.inputs['Color2'].default_value = (0.78, 0.78, 0.8, 1); br.inputs['Mortar'].default_value = (0.5, 0.5, 0.52, 1); br.inputs['Mortar Size'].default_value = 0.012
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, math.pi / 2, 0)
    nt.links.new(co.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], br.inputs['Vector'])
    mix.blend_type = 'MULTIPLY'; mix.inputs[0].default_value = 0.25 if key.startswith('vigil') else 0.45
    nt.links.new(a.outputs['Color'], mix.inputs[1]); nt.links.new(br.outputs['Color'], mix.inputs[2]); nt.links.new(mix.outputs[0], bs.inputs['Base Color'])
    nt.links.new(a.outputs['Color'], bs.inputs['Emission Color']); nt.links.new(b2.outputs['Fac'], mul.inputs[0]); nt.links.new(mul.outputs[0], bs.inputs['Emission Strength'])
    shiny = me.color_attributes.new('Shiny', 'FLOAT_COLOR', 'CORNER')
    shiny.data.foreach_set('color', [v for p in me.polygons for _ in range(p.loop_total) for v in ((1.0 if int(round(kind[p.index])) == GOLD else 0.0),) * 3 + (1.0,)])
    sh = nt.nodes.new('ShaderNodeAttribute'); sh.attribute_name = 'Shiny'
    for socket, lo, hi in (('Metallic', 0.3, 1.0), ('Roughness', 0.45, 0.32)):
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value, mr.inputs[4].default_value = lo, hi
        nt.links.new(sh.outputs['Fac'], mr.inputs[0]); nt.links.new(mr.outputs[0], bs.inputs[socket])
    me.materials.clear(); me.materials.append(mat)
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
    sun.data.energy, sun.data.angle = 4.2, 0.009
    sun.rotation_euler = V((-0.8, -0.6, -0.15)).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(sun)
    fill = bpy.data.objects.new('fill', bpy.data.lights.new('fill', 'SUN'))  # light thrown back by a world below
    fill.data.energy, fill.data.color = 0.5, (0.6, 0.75, 1.0)
    fill.rotation_euler = V((-0.4, 1, 0.1)).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(fill)
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True
    sc.world.node_tree.nodes['Background'].inputs[0].default_value = (0.0015, 0.0017, 0.0025, 1)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cam.data.lens = 62
    tgt = V((0.15, -0.1, 0.22)) if key.endswith('_2') else V((0.3, -0.13, 1.05)); cam.location = tgt + V((3.4, 0.85, 1.8)) * (0.96 if key.endswith('_2') else 1.09 if key == 'union' else 1)
    d = (tgt - cam.location).normalized(); right = d.cross(V((0, 1, 0))).normalized(); up = right.cross(d)
    cam.matrix_world = T(cam.location) @ Matrix((right, up, -d)).transposed().to_4x4()
    sc.collection.objects.link(cam); sc.camera = cam
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    out = os.path.join(kit.ROOT, 'tools', 'blender', 'out'); os.makedirs(out, exist_ok=True)
    sc.render.filepath = os.path.join(out, f'new_{key}.png')
    bpy.ops.render.render(write_still=True)
    cam.location = V((1.7, 0.9, -2.2)); d = (V((0.3, -0.12, 0.45)) - cam.location).normalized(); right = d.cross(V((0, 1, 0))).normalized(); up = right.cross(d)  # from astern
    cam.matrix_world = T(cam.location) @ Matrix((right, up, -d)).transposed().to_4x4()
    sun.rotation_euler = V((-0.7, -0.6, 0.5)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = 800, 500; sc.cycles.samples = 12
    sc.render.filepath = os.path.join(out, f'new_{key}_astern.png'); bpy.ops.render.render(write_still=True)
    cam.data.type = 'ORTHO'; sc.render.film_transparent = True; sc.cycles.samples = 4; sc.cycles.use_denoising = False
    cam.data.ortho_scale = 2.4; sc.render.resolution_x, sc.render.resolution_y = 780, 620
    for view, look, u in (('side', V((-1, 0, 0)), V((0, 1, 0))), ('top', V((0, -1, 0)), V((-1, 0, 0)))):
        rt = look.cross(u).normalized(); cam.matrix_world = T(V((0.3, -0.2, 0.95)) - look * 6) @ Matrix((rt, u, -look)).transposed().to_4x4()
        sc.render.filepath = os.path.join(out, f'new_{key}_{view}.png'); bpy.ops.render.render(write_still=True)
    print('PICTURE', key, len(me.polygons))


if __name__ == '__main__':
    for k in kit.ARGS or list(FNS):
        picture(k)
