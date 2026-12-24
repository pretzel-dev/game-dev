# Design studies for the ships of the three new powers (corvette, frigate, battleship each), drawn as one picture a power.
# Each power's shape comes from how it lives:
#   League  rides its lasers: a slender bright hull carried by hexagonal light collectors.
#   Union   dives into gas giants: a great scoop slung under a crowded deck, tanks in the open bay behind it.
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
def collector(c, r, fine=True, tilt=0.0):
    """A hexagonal light collector facing aft: six leaves of bright panels on a dark frame, open in the middle."""
    M0 = T(c) @ R(tilt, 4, 'X')
    n = max(2, round(r / 0.055))
    for k in range(6):
        a0 = TAU * k / 6 + TAU / 12
        p, q = V((math.cos(a0), math.sin(a0), 0)), V((math.cos(a0 + TAU / 6), math.sin(a0 + TAU / 6), 0))
        cup = lambda t: 0.16 * r * (1 - t * t)  # (dished: the rim lies further aft)
        for i in range(n):  # rows of panels from the hub outward
            t0, t1 = 0.24 + 0.74 * i / n, 0.24 + 0.74 * (i + 1) / n
            m = i + 2
            for j in range(m):
                u = (j + 0.5) / m
                d = p.lerp(q, u)
                tm = (t0 + t1) / 2
                pos = d * r * tm + V((0, 0, cup(tm)))
                e = (q - p).normalized()
                radial_ = (p.lerp(q, 0.5)).normalized()
                slope = V((0, 0, cup(t1) - cup(t0))) + radial_ * (r * (t1 - t0) * 0.866)
                y = slope.normalized()
                X = Matrix((e, y, e.cross(y))).transposed().to_4x4()
                X.translation = pos
                box((r * tm / m * 0.95, slope.length * 0.93, 0.003), M0 @ X, RAD, rnd.uniform(0.85, 1.0), 0.0, False)
        for t0 in (0.24, 0.62, 0.99):
            strut(M0 @ (p * r * t0 + V((0, 0, cup(t0) + 0.005))), M0 @ (q * r * t0 + V((0, 0, cup(t0) + 0.005))), 0.006 if t0 > 0.9 else 0.004)
        strut(M0 @ (p * r * 0.2 + V((0, 0, cup(0.2) + 0.012))), M0 @ (p * r + V((0, 0, 0.006))), 0.009, HULL, 0.8)
        box((0.012, 0.012, 0.02), M0 @ T(p * r), PAINT, 1.0, 0.001)
        strut(M0 @ (p * r * 0.6 + V((0, 0, cup(0.6) + 0.01))), M0 @ V((0, 0, r * 0.75)), 0.004)  # stays, forward to the hull


def league(L):
    k = (L / 0.72) ** 0.8
    w, h = 0.105 * k, 0.085 * k
    H = Hull([(0.05, w * 0.7, h * 0.8), (L * 0.14, w, h), (L * 0.3, w * 0.72, h * 0.85), (L * 0.46, w * 1.05, h * 1.0), (L * 0.68, w * 0.66, h * 0.7), (L * 0.9, w * 0.3, h * 0.4), (L, w * 0.1, h * 0.16)], HULL, 1.0, 0.004)
    big = L > 1.2
    if big:  # three collectors in a triangle, carried on arms
        for a in (math.pi / 2, math.pi * 7 / 6, math.pi * 11 / 6):
            c = V((math.cos(a) * 0.31, math.sin(a) * 0.31, L * 0.12))
            collector(c, 0.27)
            for z in (0.2, 0.31):
                beam((math.cos(a) * w * 0.3, math.sin(a) * w * 0.3, L * z), (c.x, c.y, L * 0.135), 0.018, HULL, 0.8, 0.002)
            cowl(c.x, c.y, L * 0.1, 0.03, 0.09)
    else:
        collector((0, 0, L * 0.2), 0.27 if L > 0.5 else 0.15)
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


# ---- Deepwell Union: the Jaw. A slice of the dockyard with a scoop slung under its chin ------------------
def loft(rings, kind=HULL, tint=1.0, bevel=0.0, bake=True):
    """Skin a row of outlines with the same number of points."""
    rings = [[K.base @ V(p) for p in r] for r in rings]
    if not kit._keep([p for r in rings for p in r], kind):
        return
    bk = bucket(bevel); bm = bk.bm
    vr = [[bm.verts.new(p) for p in r] for r in rings]
    n = len(rings[0])
    bk.tag([bm.faces.new((a[j], a[(j + 1) % n], c[(j + 1) % n], c[j])) for a, c in zip(vr, vr[1:]) for j in range(n)], kind, tint, bake)


def dee(w, h, top, z, x=0.0, n=18):
    """A D lying on its back: flat above, round below."""
    pts = [(x + w / 2 * 0.86, top, z), (x + w / 2, top - h * 0.12, z)]
    pts += [(x + w / 2 * math.cos(t), top - h * 0.45 - h * 0.55 * math.sin(t), z) for t in (math.pi * i / n for i in range(n + 1))]
    return list(reversed(pts + [(x - w / 2, top - h * 0.12, z), (x - w / 2 * 0.86, top, z)]))


def scoop(z0, z1, w, h, top, x=0.0, back=0.62, vanes=9):
    """A mouth: plated outside, a thick lip in the owner's colour, a scorched throat with deep upright vanes."""
    l = z1 - z0
    D = lambda f, z, dy=0.0: dee(w * f, h * f, top - h * (1 - f) * 0.35 + dy, z, x)
    loft([D(back, z0), D(0.86, z0 + l * 0.38), D(0.96, z0 + l * 0.7), D(1.0, z1 - l * 0.13)], HULL, 0.9)
    loft([D(1.0, z1 - l * 0.13), D(1.05, z1 - l * 0.11), D(1.05, z1 - l * 0.03), D(1.0, z1)], PAINT, 1.0)
    loft([D(1.0, z1), D(0.9, z1 + l * 0.01), D(0.84, z1 - l * 0.1), D(0.6, z0 + l * 0.35)], DARK, 0.42)
    box((w * 0.62, h * 0.6, 0.004), T((x, top - h * 0.45, z0 + l * 0.36)), DARK, 0.2, 0.0, False)
    for i in range(vanes):
        u = (i + 0.5) / vanes * 2 - 1
        hh = h * 0.86 * (0.45 + 0.5 * math.sqrt(max(0, 1 - u * u)))
        box((0.004, hh, l * 0.42), T((x + u * w * 0.44, top - h * 0.08 - hh / 2, z1 - l * 0.32)), DARK, 0.75, 0.0, False)
    beam((x - w * 0.46, top - h * 0.42, z1 - l * 0.16), (x + w * 0.46, top - h * 0.42, z1 - l * 0.16), 0.008, DARK, 0.7)
    for i in range(int(l * 0.5 / 0.05)):  # a few heavy ribs outside, and rows of ports
        z = z0 + l * 0.22 + i * 0.05
        for sx in (-1, 1):
            if rnd.random() < 0.6:
                box((0.006, h * 0.2, 0.03), T((x + sx * w * 0.5 * (0.8 + 0.24 * min(1, (z - z0) / (l * 0.7))), top - h * 0.36, z)), HULL, rnd.uniform(0.6, 0.8), 0.001)


def ball(c, R, stripe=False):
    """A fuel tank in stained ochre, strapped into a dark cradle."""
    lathe([(R * math.sin(t), R * math.cos(t) if abs(t) < 1.57 else 0) for t in (-math.pi / 2 + math.pi * i / 12 for i in range(13))], T(c), 22, RAD, rnd.uniform(0.85, 1.05))
    for z in (-0.45, 0.45):
        q = R * math.sqrt(1 - z * z) + 0.002
        lathe([(z * R - 0.004, q - 0.004), (z * R - 0.004, q + 0.003), (z * R + 0.004, q + 0.003), (z * R + 0.004, q - 0.004)], T(c), 22, DARK, 0.7, 0.0, False)
    box((R * 0.5, R * 0.3, R * 1.2), T(V(c) - V((0, R * 0.95, 0))), DARK, 0.8, 0.002)


def pile(x, z, y, w, l, hs, seed):
    """One great deckhouse: storeys stepping up and in, lit in rows, with odds and ends at its foot."""
    r = random.Random(seed)
    for i, h in enumerate(hs):
        f = 1 - 0.24 * i
        ox, oz = r.uniform(-0.1, 0.1) * w * i, r.uniform(-0.06, 0.1) * l * i
        box((w * f, h, l * f), T((x + ox, y + h / 2, z + oz)), HULL, 0.98 - 0.1 * (i % 2), 0.003)
        for row in range(max(1, int(h / 0.016))):
            for sx in (-1, 1):
                for j in range(int(l * f / 0.011) - 2):
                    if r.random() < 0.55:
                        box((0.002, 0.003, 0.005), T((x + ox + sx * (w * f / 2 + 0.0005), y + 0.009 + row * 0.016, z + oz - l * f / 2 + 0.016 + j * 0.011)), WINDOW, 1, 0.0, False)
        y += h
    for i in range(5):
        a = r.choice((-1, 1))
        box((r.uniform(0.012, 0.03), 0.016, r.uniform(0.02, 0.05)), T((x + a * (w / 2 + 0.012), y - sum(hs) + 0.008, z + r.uniform(-0.4, 0.4) * l)), DARK, r.uniform(0.8, 1.3), 0.0015)
    return y


def house(x, y, z, w, h, l, seed, tone=0.98, rake=0.35):
    """One deck block with a raked front, windows in rows and dark gear on its roof."""
    r_ = random.Random(seed)
    b0 = K.base; K.base = b0 @ T((x, 0, 0))
    Hull([(z - l / 2, w, h, y + h / 2, 0.12), (z + l / 2 - h * rake, w, h, y + h / 2, 0.12), (z + l / 2, w * 0.94, h * 0.55, y + h * 0.275, 0.12)], HULL, tone, 0.003)
    for row in range(max(1, int(h / 0.02))):
        yy = y + 0.011 + row * 0.02
        for sx in (-1, 1):
            a = r_.uniform(0, 0.3); b = r_.uniform(0.6, 0.95)
            for j in range(int((l - h * rake) / 0.011) - 1):
                if a < j * 0.011 / l < b and r_.random() < 0.8:
                    box((0.002, 0.003, 0.005), T((sx * (w / 2 + 0.0005), yy, z - l / 2 + 0.012 + j * 0.011)), WINDOW, 1, 0.0, False)
    for i in range(3):
        box((w * r_.uniform(0.2, 0.4), 0.008, l * r_.uniform(0.1, 0.25)), T((r_.uniform(-0.25, 0.25) * w, y + h + 0.003, z + r_.uniform(-0.35, 0.15) * l)), DARK, r_.uniform(0.9, 1.3), 0.001)
    K.base = b0
    return y + h


def crane(x, y, z, h, reach, turn):
    beam((x, y, z), (x, y + h, z), 0.009, HULL, 0.9)
    d = V((math.sin(turn), 0.1, math.cos(turn)))
    top = V((x, y + h, z))
    truss(top - d * reach * 0.3, top + d * reach, 0.011, 7, 0.0025, (0, 1, 0), DARK, 0.9)
    strut(top + V((0, 0.025, 0)), top + d * reach * 0.8, 0.0018); strut(top + V((0, 0.025, 0)), top - d * reach * 0.28, 0.0018)
    box((0.014, 0.014, 0.016), T(top - d * reach * 0.28), DARK, 0.7, 0.001)


def union(L):
    if L > 1.2:
        # Deck: a slab the length of the ship, let into the top of the mouth.
        yd = 0.095
        DK = Hull([(0.27 * L, 0.25, 0.06, yd, 0.3), (0.62 * L, 0.27, 0.06, yd, 0.3), (0.8 * L, 0.3, 0.06, yd, 0.35), (0.93 * L, 0.24, 0.04, yd + 0.006, 0.5)], HULL, 1.0, 0.005)
        plates(DK, 0.34 * L, 0.72 * L, 0.07)
        y = DK.top(0.6 * L)
        # The bridge: a tall narrow block hung over the deck's edge, a long low one beside it, pipes in the gap between.
        t1 = house(0.108, y - 0.03, 0.325 * L, 0.066, 0.135, 0.1, 5)
        for z in (0.305, 0.345):
            beam((0.137, y - 0.05, z * L), (0.125, y - 0.028, z * L), 0.012, DARK, 1.1)
        b0 = K.base; K.base = b0 @ T((0.108, 0, 0)); tower(0.325 * L, t1 - 0.003, 1.1); K.base = b0
        house(-0.045, y, 0.36 * L, 0.115, 0.055, 0.25, 6, 0.9)
        house(-0.075, y + 0.055, 0.325 * L, 0.05, 0.03, 0.09, 7, 1.0)
        for i in range(3):
            cyl((0.03 + i * 0.015, y + 0.01 + i * 0.006, 0.28 * L), (0.03 + i * 0.015, y + 0.01 + i * 0.006, 0.44 * L), 0.0065, 10, DARK, 1.2)
        house(0.07, y, 0.475 * L, 0.075, 0.034, 0.13, 9, 0.93); house(-0.06, y, 0.495 * L, 0.05, 0.062, 0.05, 10, 1.0, 0.2)
        box((0.24, 0.006, 0.11), T((0, y + 0.002, 0.58 * L)), DARK, 0.75, 0.0, True)  # the open working deck under the crane
        crane(0.075, y, 0.575 * L, 0.115, 0.3, 1.15); crane(-0.09, y, 0.64 * L, 0.07, 0.17, 2.7)
        for x, q in ((-0.03, 0.009), (0.0, 0.007), (0.026, 0.007)):  # round fuel lines, clear of the deck on saddles
            for a, b in (((x, y + 0.02, 0.535 * L), (x, y + 0.02, 0.7 * L)), ((x, y + 0.02, 0.7 * L), (x + 0.012, y + 0.012, 0.735 * L))):
                cyl(a, b, q, 12, RAD, 0.8)
            for z in (0.55, 0.6, 0.65, 0.695):
                box((q * 2.6, 0.02, 0.008), T((x, y + 0.008, z * L)), DARK, 0.9, 0.0, False)
        for z, x in ((0.525, -0.05), (0.69, 0.075), (0.69, -0.075), (0.76, 0.0), (0.9, 0.0)):
            yy = DK.top(z * L)
            box((0.055, 0.012, 0.07), T((x, yy + 0.002, z * L)), DARK, 1.1, 0.002); turret((x, yy + 0.008, z * L), (0, 1, 0), 1.0)
        top = 0.112
        scoop(0.76 * L, L, 0.38, 0.31, top, 0, 0.62, 11)
        for z, g in ((0.815, 0.99), (0.885, 1.045)):  # heavy frames round its shoulders
            F = lambda f, zz: dee(0.38 * f, 0.31 * f + 0.012, top + 0.006 + 0.31 * (f - 1) * 0.2, zz)
            loft([F(g - 0.09, z * L - 0.016), F(g + 0.02, z * L - 0.014), F(g + 0.02, z * L + 0.014), F(g - 0.09, z * L + 0.016)], DARK, 1.25)
        for i in range(9):  # work lights round the inside of the lip
            t = math.pi * (0.08 + 0.84 * i / 8)
            light((0.165 * math.cos(t), top - 0.31 * 0.45 - 0.31 * 0.46 * math.sin(t), 0.975 * L), WINDOW, 0.006)
        # The bay: dark open frames, great tanks bulging out of them, and feed pipes running from mouth to engines.
        z0, z1 = 0.28 * L, 0.8 * L
        KL = Hull([(z0 - 0.06, 0.17, 0.05, -0.172, 0.4), (0.4 * L, 0.11, 0.05, -0.176, 0.4), (0.7 * L, 0.11, 0.05, -0.176, 0.4), (z1 + 0.02, 0.15, 0.05, -0.172, 0.4), (0.885 * L, 0.12, 0.035, -0.196, 0.4)], DARK, 1.15, 0.003)
        cyl((0, -0.05, z0 - 0.05), (0, -0.05, z1 + 0.04), 0.036, 20, DARK, 1.2)
        for sx in (-1, 1):
            for yy in (0.035, -0.125):
                pipe([(sx * 0.05, yy, z0 - 0.04), (sx * 0.05, yy, 0.52 * L), (sx * 0.075, yy, 0.55 * L), (sx * 0.075, yy, z1 + 0.02)], 0.014, RAD, 0.75)
            sp = (z1 - z0) / 5
            for i in (0, 1, 3, 4):
                ball((sx * 0.125, -0.045, z0 + sp * (i + 0.5)), 0.078)
            for i in range(6):
                z = z0 + sp * i
                w = 0.022 if i in (0, 5) else 0.014
                beam((sx * 0.128, 0.068, z), (sx * 0.165, -0.045, z), w, DARK, 1.2, 0.001); beam((sx * 0.165, -0.045, z), (sx * 0.055, -0.16, z), w, DARK, 1.2, 0.001)
                light((sx * 0.125, 0.056, z + 0.02), WINDOW, 0.007)
            for a, b in (((0.128, 0.062), (0.165, -0.045)), ((0.165, -0.045), (0.055, -0.155))):  # one braced span, left open
                strut((sx * a[0], a[1], z0 + 2 * sp), (sx * b[0], b[1], z0 + 3 * sp), 0.006); strut((sx * b[0], b[1], z0 + 2 * sp), (sx * a[0], a[1], z0 + 3 * sp), 0.006)
        for z in (z0, z1):  # end frames that tie the keel to the engine block and the mouth
            box((0.19, 0.03, 0.05), T((0, -0.158, z)), DARK, 1.0, 0.003); box((0.05, 0.22, 0.04), T((0, -0.05, z)), DARK, 0.9, 0.003)
        # Stern: one solid dark block under pale armour, four bells set into it.
        E = Hull([(0.035 * L, 0.24, 0.24, -0.03, 0.35), (0.1 * L, 0.275, 0.27, -0.03, 0.35), (0.23 * L, 0.275, 0.27, -0.03, 0.35), (0.3 * L, 0.2, 0.22, -0.035, 0.35)], DARK, 1.35, 0.006)
        for sx in (-1, 1):
            for z, l, tt in ((0.095, 0.055, 0.95), (0.165, 0.075, 1.0), (0.225, 0.03, 0.9)):
                E.flank(z * L, sx, (0.02, 0.13, l * L), HULL, tt, 0.003, True, 0.02, 0.0)
            pipe([(sx * 0.143, -0.085, 0.06 * L), (sx * 0.143, -0.085, 0.24 * L), (sx * 0.1, -0.1, 0.29 * L)], 0.009, RAD, 0.8)
            for i in range(14):
                if rnd.random() < 0.5:
                    E.flank((0.135 + i * 0.0055) * L, sx, (0.022, 0.003, 0.005), WINDOW, 1, 0.0, False, 0.035, 0.001)
        box((0.2, 0.02, 0.2 * L), T((0, E.top(0.15 * L) + 0.004, 0.15 * L)), HULL, 0.95, 0.004)
        pile(0.02, 0.15 * L, E.top(0.15 * L) + 0.014, 0.11, 0.14, (0.024,), 12)
        for sx in (-1, 1):
            for yy in (0.03, -0.09):
                cowl(sx * 0.06, yy, 0.05, 0.05, 0.1, 0.4)
            for zz in (0.12, 0.72):
                rcs((sx * 0.15, 0.03 if zz < 0.5 else 0.09, zz * L), (sx, 0, 0))
        light((-0.17, 0.06, 0.8 * L), NAV_R, 0.006); light((0.17, 0.06, 0.8 * L), NAV_G, 0.006)
    elif L > 0.5:
        # Frigate: an armoured body that parts into two long ducts, with a braced gap between them.
        H = Hull([(0.05, 0.13, 0.11, 0.0, 0.35), (0.1, 0.17, 0.15, 0.006, 0.35), (0.28, 0.18, 0.15, 0.006, 0.35), (0.4, 0.19, 0.115, -0.006, 0.35), (0.46, 0.15, 0.07, -0.01, 0.35)], HULL, 0.98, 0.004)
        for sx in (-1, 1):
            Hull([(0.36, 0.07, 0.085, -0.004, 0.4), (0.5, 0.068, 0.08, -0.006, 0.4), (0.56, 0.07, 0.085, -0.008, 0.4)], DARK, 1.3, 0.003).st if False else None
            b0 = K.base; K.base = b0 @ T((sx * 0.078, 0, 0))
            Hull([(0.38, 0.075, 0.088, -0.006, 0.4), (0.57, 0.07, 0.084, -0.006, 0.4)], DARK, 1.3, 0.003)
            for z, l in ((0.43, 0.05), (0.5, 0.055)):
                box((0.086, 0.096, l), T((0, -0.006, z)), HULL, 0.95, 0.006)
            K.base = b0
            scoop(0.55, L, 0.1, 0.112, 0.045, sx * 0.078, 0.66, 5)
            cowl(sx * 0.042, 0.0, 0.05, 0.036, 0.085, 0.45)
            box((0.03, 0.062, 0.2), T((sx * 0.081, -0.004, 0.2)), DARK, 0.45, 0.0, True)  # the open flank, and its tanks
            for i in range(3):
                ball((sx * 0.082, -0.004, 0.135 + i * 0.064), 0.03)
            for yy in (0.03, -0.038):
                beam((sx * 0.094, yy, 0.095), (sx * 0.094, yy, 0.305), 0.008, DARK, 1.2)
            for i in range(4):
                beam((sx * 0.094, 0.03, 0.103 + i * 0.064), (sx * 0.094, -0.038, 0.103 + i * 0.064), 0.006, DARK, 1.2)
            H.flank(0.35, sx, (0.004, 0.07, 0.03), PAINT, 1, 0.0, True, 0, 0.003)
            for i in range(20):
                if rnd.random() < 0.6:
                    H.flank(0.1 + i * 0.011, sx, (0.002, 0.004, 0.005), WINDOW, 1, 0.0, False, 0.043, -0.012)
            rcs((sx * 0.124, 0.0, 0.5), (sx, 0, 0))
            turret((sx * 0.078, 0.045, 0.49), (0, 1, 0), 0.95)
        for z in (0.5, 0.56, 0.62):
            beam((-0.05, 0.02, z), (0.05, 0.02, z), 0.012, DARK, 1.1); beam((-0.05, -0.03, z), (0.05, -0.03, z), 0.012, DARK, 1.1)
        strut((-0.045, 0.02, 0.5), (0.045, 0.02, 0.56), 0.005); strut((0.045, 0.02, 0.56), (-0.045, 0.02, 0.62), 0.005)
        t1 = house(0.06, H.top(0.2) - 0.012, 0.2, 0.055, 0.04, 0.12, 4)
        b0 = K.base; K.base = b0 @ T((0.06, 0, 0)); tower(0.185, t1 - 0.003, 0.85); K.base = b0
        for i in range(3):
            cyl((-0.02 - i * 0.017, H.top(0.2) + 0.004, 0.11), (-0.02 - i * 0.017, H.top(0.2) + 0.004, 0.26), 0.0065, 10, RAD, 0.8)
            for z in (0.13, 0.19, 0.24):
                box((0.014, 0.01, 0.006), T((-0.02 - i * 0.017, H.top(0.2), z)), DARK, 0.9, 0.0, False)
        turret((-0.02, H.top(0.32) - 0.001, 0.33), (0, 1, 0), 1.0); turret((0, H.bottom(0.3) + 0.002, 0.3), (0, -1, 0), 0.9)
        light((-0.094, 0.02, 0.4), NAV_R, 0.005); light((0.094, 0.02, 0.4), NAV_G, 0.005)
    else:
        # Corvette: nearly all mouth, one bare tank behind it, two engines set wide.
        scoop(0.2, L, 0.145, 0.125, 0.045, 0, 0.42, 6)
        H = Hull([(0.135, 0.12, 0.05, 0.004, 0.4), (0.17, 0.13, 0.066, 0.004, 0.4), (0.24, 0.085, 0.07, 0.006, 0.4)], DARK, 1.25, 0.003)
        ball((0, 0.006, 0.09), 0.046)
        for z in (0.066, 0.114):
            ring(0.05, z, 0.009, 0.009, 24, DARK, 1.2, T((0, 0.006, 0)))
        box((0.05, 0.02, 0.1), T((0, 0.05, 0.27)), HULL, 0.95, 0.003); turret((0, 0.058, 0.3), (0, 1, 0), 0.8); tower(0.235, 0.058, 0.7)
        for sx in (-1, 1):
            box((0.038, 0.052, 0.13), T((sx * 0.073, 0.004, 0.125)), HULL, 0.95, 0.008); beam((sx * 0.04, 0.0, 0.24), (sx * 0.076, 0.0, 0.17), 0.034, HULL, 0.9, 0.004)
            capsule((sx * 0.082, 0.0, 0.085), (0, 0, 1), 0.027, 0.06, DARK, 1.3, 14); cowl(sx * 0.082, 0.0, 0.035, 0.031, 0.07, 0.6)
            rcs((sx * 0.075, 0.0, 0.3), (sx, 0, 0)); light((sx * 0.073, 0.02, 0.27), NAV_G if sx > 0 else NAV_R, 0.004)


# ---- Far Vigil: the Fork. Two armoured prongs from one heavy stern, and the slot between them is the ear ----
ARM = 0.42  # the armour's one tone
ICE = RAD   # (drawn pale in these pictures)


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


def recess(p, up, s=1.0, w=0.075, l=0.13):
    """A gun lying in a dark well in the armour."""
    p, up = V(p), V(up).normalized()
    side = up.cross(V((0, 0, 1))).normalized()
    M = Matrix((side, up, V((0, 0, 1)))).transposed().to_4x4(); M.translation = p
    box((w, 0.006, l), M, DARK, 0.3, 0.0, False)
    for e in (-1, 1):  # sloped cheeks of armour: the gun sits down between them
        box((0.02, 0.024, l), M @ T((e * (w / 2 + 0.008), 0.004, 0)) @ R(-e * 0.5, 4, 'Z'), HULL, ARM * 1.15, 0.002, True)
    box((w, 0.022, 0.024), M @ T((0, 0.004, -l / 2)) @ R(-0.5, 4, 'X'), HULL, ARM * 1.05, 0.002, True)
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
        # Frigate: one great shallow dish sunk in a broken collar of armour, on a slim neck, with a heavy stern.
        st = [(0.13, 0.09, 0.1, 0, 0.4), (0.2, 0.15, 0.15, 0, 0.38), (0.33, 0.13, 0.13, 0, 0.4), (0.42, 0.08, 0.085, 0, 0.4), (0.56, 0.07, 0.075, 0, 0.4)]
        B = slabs(st, ((0.13, 0.2, 0.6), (0.19, 0.31, 1.0), (0.335, 0.4, 0.65)), 0.012); Hull(st, HULL, ARM * 0.6, 0.002)
        works(B, 0.312, 0.334); works(B, 0.43, 0.5)
        r = 0.158
        # The dish: pale leaves in a shallow bowl, dark ribs behind it, the receiver on three legs.
        bowl = lambda q: 0.6 + 0.055 * (q / r) ** 2
        lathe([(bowl(r) + 0.004, r), (bowl(r * 0.8) + 0.002, r * 0.8), (bowl(r * 0.5), r * 0.5), (0.598, r * 0.2), (0.597, 0)], Matrix(), 40, ICE, 0.62, 0.0, False)
        lathe([(0.57, 0), (0.572, r * 0.45), (0.61, r * 0.92), (bowl(r) + 0.004, r)], Matrix(), 40, DARK, 0.9, 0.0, True)
        for i in range(16):
            a = TAU * i / 16
            strut(pol(a, r * 0.16, bowl(r * 0.16) + 0.001), pol(a, r * 0.99, bowl(r) + 0.004), 0.0016)
            strut(pol(a, 0.04, 0.52), pol(a, r * 0.85, 0.602), 0.004)
        for q in (0.45, 0.75):
            ring(r * q + 0.001, bowl(r * q) + 0.003, 0.002, 0.003, 40, DARK, 0.9)
        for i in range(3):
            strut(pol(TAU * i / 3 + 0.5, r * 0.7, bowl(r * 0.7)), (0, 0, 0.71), 0.004)
        lathe([(0.69, 0), (0.69, 0.012), (0.715, 0.016), (0.725, 0.01), (0.725, 0)], Matrix(), 12, DARK, 1.0)
        for i, (a, da, tone) in enumerate(((0.35, 0.5, 1.0), (1.45, 0.42, 0.85), (2.45, 0.46, 1.1), (3.6, 0.55, 0.9), (4.75, 0.36, 1.0), (5.6, 0.3, 0.85))):  # the collar: six slabs, no two alike
            n = 4
            for j in range(n):
                t = a + da * (2 * (j + 0.5) / n - 1)
                box((0.085 + 0.012 * (i % 3), r * 2 * da / n * 1.12, 0.02), radial(t, r + 0.014, 0.632 - 0.006 * (i % 3)) , HULL, ARM * tone, 0.003)
            beam(pol(a, 0.05, 0.47), pol(a, r + 0.004, 0.6), 0.02, HULL, ARM * 0.95, 0.002)
        HP = Hull([(0.17, 0.045, 0.03, 0.082, 0.4), (0.22, 0.07, 0.05, 0.088, 0.4), (0.29, 0.066, 0.046, 0.086, 0.4), (0.34, 0.04, 0.02, 0.076, 0.4)], HULL, ARM * 1.15, 0.004)
        edges(HP, (1, 2, 3, 4))
        turret((0, 0.11, 0.255), (0, 1, 0), 1.0); turret((0, -0.082, 0.25), (0, -1, 0), 1.0)
        for sx in (-1, 1):
            recess((sx * 0.078, 0.0, 0.25), (sx, 0, 0), 0.85, 0.055, 0.085); rcs((sx * 0.066, -0.03, 0.16), (sx, 0, 0))
        shroud(0.0, 0.16, 0.1, 0.105, 0.125, 0.13, ((-0.021, 0), (0.021, 0)), 0.02)
        for z in (0.24, 0.252, 0.29):
            box((0.003, 0.003, 0.005), T((0.036, 0.09, z)), WINDOW, 1, 0.0, False)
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


# ---- The picture ---------------------------------------------------------------------
PAINTS = {'league': (0.95, 0.62, 0.12), 'union': (0.06, 0.62, 0.5), 'vigil': (0.42, 0.28, 0.85)}
FNS = {'league': league, 'union': union, 'vigil': vigil}


def picture(key, W=int(os.environ.get("PW", 1500)), H=int(os.environ.get("PW", 1500)) * 5 // 8, samples=int(os.environ.get("PS", 48))):
    fn = FNS[key]
    kit.B.clear()
    K.name = 'new_' + key
    # The battleship lies across the frame, the frigate below and ahead, the corvette nearest.
    lay = ((1.85, V((0, 0, 0)), 0.0), (0.72, V((0.72, -0.37, 0.98)), 0.05), (0.4, V((0.8, -0.33, 0.3)), 0.08))
    for i, (L, p, yaw) in enumerate(lay):
        begin(0, (0, 0, 0), 0.0, 20 + i)
        K.base = T(p) @ R(yaw, 4, 'Y')
        fn(L)
    ob = finish()
    sc = bpy.context.scene
    for o in list(sc.collection.objects):
        if o.type in ('LIGHT', 'CAMERA'):
            bpy.data.objects.remove(o, do_unlink=True)
    me = ob.data
    kind, tint = [0.0] * len(me.polygons), [0.0] * len(me.polygons)
    me.attributes['kind'].data.foreach_get('value', kind); me.attributes['tint'].data.foreach_get('value', tint)
    dim = 0.36 if key == 'vigil' else 0.8
    pal = {HULL: (0.62 * dim, 0.63 * dim, 0.655 * dim), DARK: (0.15, 0.15, 0.155) if key == 'union' else (0.09, 0.095, 0.105), PAINT: PAINTS[key], WINDOW: (1, 0.72, 0.36), NAV_R: (1, 0.1, 0.05), NAV_G: (0.1, 1, 0.3), STROBE: (1, 1, 1), THROAT: (0.45, 0.65, 1.0), RAD: (0.95, 0.78, 0.5) if key == 'league' else (0.42, 0.27, 0.13) if key == 'union' else (0.5, 0.56, 0.63), SOLAR: (0.05, 0.08, 0.2)}
    glow = {WINDOW: 2.5, NAV_R: 6, NAV_G: 6, STROBE: 6, THROAT: 3, **({PAINT: 1.2} if key == 'vigil' else {})}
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
    mix.blend_type = 'MULTIPLY'; mix.inputs[0].default_value = 0.25 if key == 'vigil' else 0.45
    nt.links.new(a.outputs['Color'], mix.inputs[1]); nt.links.new(br.outputs['Color'], mix.inputs[2]); nt.links.new(mix.outputs[0], bs.inputs['Base Color'])
    nt.links.new(a.outputs['Color'], bs.inputs['Emission Color']); nt.links.new(b2.outputs['Fac'], mul.inputs[0]); nt.links.new(mul.outputs[0], bs.inputs['Emission Strength'])
    shiny = me.color_attributes.new('Shiny', 'FLOAT_COLOR', 'CORNER')
    shiny.data.foreach_set('color', [v for p in me.polygons for _ in range(p.loop_total) for v in ((1.0 if key == 'league' and int(round(kind[p.index])) == RAD else 0.0),) * 3 + (1.0,)])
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
    tgt = V((0.3, -0.13, 1.05)); cam.location = tgt + V((3.4, 0.85, 1.8))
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
