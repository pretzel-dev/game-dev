# Design studies for the ships of the three new powers (corvette, frigate, battleship each), drawn as one picture a power.
# Each power's shape comes from how it lives:
#   League  rides its lasers: a slender bright hull carried by hexagonal light collectors.
#   Union   dives into gas giants: round pressure hulls, a scoop for a mouth, tanks sunk in the flanks.
#   Vigil   hides in the cold: dark faceted hulls, drives deep in a shroud, folded aerials along the back.
# Fittings are the same real size on every class (see concord_ships.py). Nothing here goes into the game yet.
#   python tools/blender/new_powers.py -- league union vigil    (needs bpy)
import os, sys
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


# ---- Deepwell Union ----------------------------------------------------------------
def union(L):
    k = (L / 0.72) ** 0.82
    R0 = 0.088 * k
    big = L > 1.2
    # The pressure hull: a round body in rings, blunt in front, drawn in at the tail.
    prof = [(0.06, 0.55), (0.12, 0.72), (0.2, 0.9), (0.34, 1.0), (0.58, 1.0), (0.72, 0.95), (0.84, 0.84), (0.92, 0.72)]
    rad = lambda z: next((a[1] + (b[1] - a[1]) * (z / L - a[0]) / (b[0] - a[0]) for a, b in zip(prof, prof[1:]) if a[0] <= z / L <= b[0]), 0.7) * R0
    lathe([(L * 0.06, 0)] + [(L * z, R0 * r) for z, r in prof] + [(L * 0.92, R0 * 0.5)], Matrix(), 40, HULL, 0.88)
    n = int(L * 0.72 / 0.052)
    for i in range(n):  # frames between the rings, and plating of slightly different age
        z = L * 0.16 + i * 0.052
        band(z, z + 0.007, rad(z) + 0.003, DARK, 0.75, Matrix(), 40, 0.005)
        for j in range(12):
            if rnd.random() < 0.55:
                a = TAU * (j + 0.5) / 12
                box((0.038, rad(z) * 0.5, 0.004), radial(a, rad(z + 0.028) * 0.985, z + 0.029), HULL, rnd.uniform(0.62, 1.05), 0.0, True)
    # The scoop: a flared mouth on struts ahead of the hull, dark inside.
    m = R0 * 1.02
    lathe([(L * 0.93, R0 * 0.55), (L * 0.955, m * 0.8), (L, m), (L + 0.008, m * 0.97), (L * 0.985, m * 0.86), (L * 0.95, m * 0.6), (L * 0.93, R0 * 0.5)], Matrix(), 40, HULL, 0.8)
    band(L * 0.975, L * 0.99, m * 0.97, PAINT, 1.0, Matrix(), 40, 0.006)
    lathe([(L * 0.94, 0), (L * 0.94, m * 0.62)], Matrix(), 32, DARK, 0.35, 0.0, False)
    for i in range(12):
        a = TAU * i / 12
        strut(pol(a, m * 0.3, L * 0.945), pol(a, m * 0.93, L * 0.99), 0.004)
        strut(pol(a, R0 * 0.72, L * 0.9), pol(a, m * 0.95, L * 0.975), 0.008, HULL, 0.8)
    lathe([(L * 0.94, m * 0.3), (L * 0.965, m * 0.22), (L * 0.995, 0)], Matrix(), 16, HULL, 0.9)
    # Tanks half sunk in the flanks, low down.
    nt = 2 if L < 0.5 else 4 if not big else 8
    for sx in (-1, 1):
        for i in range(nt):
            z = L * 0.27 + i * L * 0.4 / nt
            tank(pol(-0.5 if sx > 0 else math.pi + 0.5, rad(z) + 0.004, z), 0.19 * L / nt, 0.95, True, i == 0)
    # A deck along the back: a long house with the bridge on it, and the guns.
    top = R0
    box((R0 * 0.62, 0.03, L * 0.42), T((0, top + 0.004, L * 0.47)), HULL, 0.96, 0.004)
    box((R0 * 0.4, 0.024, L * 0.2), T((0, top + 0.03, L * 0.4)), HULL, 0.86, 0.003)
    tower(L * 0.36, top + 0.04, 0.7 if L < 0.5 else 1.1)
    for z in ([0.55] if L < 0.5 else [0.53, 0.63] if not big else [0.47, 0.53, 0.59, 0.65]):
        gun((0, top + 0.018, L * z), 0.95)
    if L > 0.5:
        for z in ([0.5] if not big else [0.36, 0.5, 0.64]):
            gun((0, -rad(L * z) + 0.002, L * z), 0.95, -1)
    # Lit ports in three rows, by the ring.
    for a in (0.12, 0.3, math.pi - 0.12, math.pi - 0.3):
        for i in range(int(L * 0.44 / 0.011)):
            z = L * 0.32 + i * 0.011
            if rnd.random() < 0.55:
                box((0.005, 0.003, 0.004), radial(a, rad(z) + 0.0015, z), WINDOW, 1, 0.0, False)
    band(L * 0.79, L * 0.812, rad(L * 0.8) + 0.004, PAINT, 1.0, Matrix(), 40, 0.004)
    band(L * 0.822, L * 0.828, rad(L * 0.825) + 0.004, PAINT, 1.0, Matrix(), 40, 0.004)
    # Drives: a ring of bells round a large one, inside a collar, and four stub fins that shed heat.
    lathe([(0.0, R0 * 0.86), (0.0, R0 * 0.92), (L * 0.1, R0 * 0.86), (L * 0.1, R0 * 0.8), (0.0, R0 * 0.86)], Matrix(), 32, HULL, 0.8)
    torch(0, 0, 0.035, R0 * 0.32)
    for i in range(6):
        a = TAU * i / 6
        torch(math.cos(a) * R0 * 0.56, math.sin(a) * R0 * 0.56, 0.035, R0 * 0.17)
        strut(pol(a, R0 * 0.55, L * 0.08), pol(a, R0 * 0.86, L * 0.05), 0.007)
    for a in (0.75, math.pi - 0.75, -0.75, math.pi + 0.75):
        wedge((L * 0.16, 0.009, R0 * 0.75), radial(a, R0 * 1.12, L * 0.13), 0.5, 1.0, HULL, 0.8, 0.002, -L * 0.03, 0)
        for i in range(5):
            box((0.004, 0.012, R0 * 0.5), radial(a, R0 * 1.08, L * 0.09 + i * L * 0.018), DARK, 0.7, 0.0, False)
    for sx in (-1, 1):
        rcs((sx * (R0 + 0.006), 0, L * 0.7), (sx, 0, 0))
        light((sx * (R0 + 0.004), 0.012, L * 0.6), NAV_G if sx > 0 else NAV_R, 0.005)


# ---- Far Vigil ---------------------------------------------------------------------
def vigil(L):
    k = (L / 0.72) ** 0.8
    w, h = 0.115 * k, 0.12 * k
    big = L > 1.2
    dk = 0.42
    def blade(x, y, s, z0, z1):
        """One faceted hull, a long diamond, near black, with a fine bright edge where the plates meet."""
        l = z1 - z0
        st = [(z0, w * 0.74 * s, h * 0.7 * s, y, 0.8), (z0 + l * 0.2, w * s, h * s, y, 0.8), (z0 + l * 0.52, w * 0.84 * s, h * 0.94 * s, y, 0.85), (z0 + l * 0.8, w * 0.42 * s, h * 0.55 * s, y - h * 0.05 * s, 0.85), (z1, w * 0.05, h * 0.06, y - h * 0.1 * s, 0.8)]
        base = K.base
        K.base = base @ T((x, 0, 0))
        H = Hull(st, HULL, dk, 0.004)
        for i in range(int(l * 0.6 / 0.07)):  # overlapping plates down both upper facets
            z = z0 + l * 0.16 + i * 0.07
            for sx in (-1, 1):
                W, hh = H.hw(z), H.at(z)[1] / 2
                d = H.at(z)[3] * min(W, hh)  # (the chamfer: the facets lie at 45 degrees)
                for sy in (-1, 1):
                    cuts = max(1, round(d * 1.414 / 0.07))
                    for n in range(cuts):
                        f = (n + 0.5) / cuts
                        if rnd.random() < 0.12:
                            continue
                        M = T((sx * (W - d * f + 0.001), H.mid(z) + sy * (hh - d * (1 - f) + 0.001), z)) @ R(sx * H.yaw(z), 4, 'Y') @ R(-sx * sy * math.pi / 4, 4, 'Z')
                        box((d * 1.414 / cuts * 0.94, 0.008, 0.066), M, HULL, dk * rnd.uniform(0.62, 1.5), 0.0015)
        # The drive sits deep in a shroud, so it shows only from dead astern.
        r = min(w, h) * 0.3 * s
        lathe([(z0 - 0.075, r * 1.08), (z0 - 0.075, r * 1.2), (z0 + 0.03, r * 1.3), (z0 + 0.03, r * 0.95), (z0 - 0.075, r * 1.08)], T((0, y, 0)), 8, HULL, dk * 0.8)
        torch(0, y, z0 + 0.0, r * 0.8, r * 1.1)
        K.base = base
        return H
    if big:
        H = blade(0, 0, 1.0, 0.09, L)
        for sx in (-1, 1):
            blade(sx * w * 0.86, -h * 0.12, 0.6, 0.09, L * 0.56)
            for z in (0.16, 0.26, 0.36):
                box((w * 0.5, h * 0.14, 0.05), T((sx * w * 0.5, -h * 0.08, L * z)), DARK, 0.5, 0.004)
    else:
        H = blade(0, 0, 1.0, 0.09, L)
    # Folded aerials: thin dark leaves lying along the back and belly, and radiators set edge-on to the front.
    for sy, z0, z1, hh in ((1, 0.2, 0.62, 0.34), (-1, 0.26, 0.5, 0.22)):
        for off in (-1, 0, 1) if L > 0.5 else (0,):
            zc = L * (z0 + z1) / 2 - abs(off) * L * 0.03
            y = (H.top(zc) if sy > 0 else H.bottom(zc)) + sy * h * hh * 0.42
            wedge((0.0045, h * hh, L * (z1 - z0) * (1 - 0.18 * abs(off))), T((off * w * 0.13, y - sy * abs(off) * h * 0.05, zc)) @ R(-off * sy * 0.22, 4, 'Z'), 1.0, 0.5, DARK, 0.62, 0.001)
            for i in range(int(L * (z1 - z0) / 0.05)):
                box((0.0065, h * hh * 0.7, 0.003), T((off * w * 0.13, y - sy * abs(off) * h * 0.05, L * z0 + 0.03 + i * 0.05)) @ R(-off * sy * 0.22, 4, 'Z'), HULL, 0.6, 0.0, False)
    # The owner's colour: one narrow line down each side, and a mark at the bow.
    for sx in (-1, 1):
        for i in range(int(L * 0.5 / 0.03)):
            z = L * 0.22 + i * 0.03
            H.flank(z, sx, (0.004, 0.005, 0.031), PAINT, 0.9, 0.0, False, 0, 0.003)
        for i in range(int(L * 0.3 / 0.02)):
            if rnd.random() < 0.3:
                H.flank(L * 0.3 + i * 0.02, sx, (0.003, 0.003, 0.005), WINDOW, 1, 0.0, False, 0.011, -0.002)
        H.flank(L * 0.84, sx, (0.004, h * 0.12, 0.03), PAINT, 1, 0.0, False, 0, 0.002)
        for z in ([0.5] if L < 0.5 else [0.42, 0.6] if not big else [0.34, 0.44, 0.54, 0.64]):  # guns lie in the flanks
            hh = H.at(L * z)[1] / 2
            gx, gy = sx * H.hw(L * z) * 0.55, H.mid(L * z) + hh * 0.55
            turret((gx, gy, L * z), (sx * 0.7, 0.7, 0), 0.6 if L < 0.5 else 0.9)
        rcs((sx * (H.hw(L * 0.7) + 0.004), H.mid(L * 0.7), L * 0.7), (sx, 0, 0))
    # Seams across the hull, and grilles low on the flanks where heat is let out away from whoever is watching.
    for i in range(int(L * 0.5 / 0.09)):
        z = L * 0.2 + i * 0.09
        for sx in (-1, 1):
            for n in range(4):
                H.flank(z + n * 0.012, sx, (0.004, h * 0.02 + 0.006, 0.006), DARK, 0.35, 0.0, False, -0.014, -0.004)
    # A long listening mast ahead of the bow.
    m = H.mid(L)
    cyl((0, m, L - 0.01), (0, m, L + 0.2 * k), 0.0028, 6, DARK, 0.9, 0.0, False)
    for i in range(5):
        z = L + 0.03 * k + i * 0.035 * k
        for d in ((1, 0), (0, 1)):
            cyl((-d[0] * 0.02 * k, m - d[1] * 0.02 * k, z), (d[0] * 0.02 * k, m + d[1] * 0.02 * k, z), 0.0012, 4, DARK, 0.9, 0.0, False)


# ---- The picture ---------------------------------------------------------------------
PAINTS = {'league': (0.95, 0.62, 0.12), 'union': (0.06, 0.62, 0.5), 'vigil': (0.42, 0.28, 0.85)}
FNS = {'league': league, 'union': union, 'vigil': vigil}


def picture(key, W=int(os.environ.get("PW", 1500)), H=int(os.environ.get("PW", 1500)) * 5 // 8, samples=int(os.environ.get("PS", 48))):
    fn = FNS[key]
    kit.B.clear()
    K.name = 'new_' + key
    # The battleship lies across the frame, the frigate below and ahead, the corvette nearest.
    lay = ((1.85, V((0, 0, 0)), 0.0), (0.72, V((0.72, -0.42, 0.95)), 0.05), (0.4, V((0.8, -0.33, 0.3)), 0.08))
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
    dim = 0.32 if key == 'vigil' else 0.8
    pal = {HULL: (0.62 * dim, 0.63 * dim, 0.655 * dim), DARK: (0.09, 0.095, 0.105), PAINT: PAINTS[key], WINDOW: (1, 0.72, 0.36), NAV_R: (1, 0.1, 0.05), NAV_G: (0.1, 1, 0.3), STROBE: (1, 1, 1), THROAT: (0.45, 0.65, 1.0), RAD: (0.95, 0.78, 0.5), SOLAR: (0.05, 0.08, 0.2)}
    glow = {WINDOW: 2.5, NAV_R: 6, NAV_G: 6, STROBE: 6, THROAT: 3}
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
    mix.blend_type = 'MULTIPLY'; mix.inputs[0].default_value = 0.7
    nt.links.new(a.outputs['Color'], mix.inputs[1]); nt.links.new(br.outputs['Color'], mix.inputs[2]); nt.links.new(mix.outputs[0], bs.inputs['Base Color'])
    nt.links.new(a.outputs['Color'], bs.inputs['Emission Color']); nt.links.new(b2.outputs['Fac'], mul.inputs[0]); nt.links.new(mul.outputs[0], bs.inputs['Emission Strength'])
    shiny = me.color_attributes.new('Shiny', 'FLOAT_COLOR', 'CORNER')
    shiny.data.foreach_set('color', [v for p in me.polygons for _ in range(p.loop_total) for v in ((1.0 if int(round(kind[p.index])) == RAD else 0.0),) * 3 + (1.0,)])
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
    tgt = V((0.3, -0.13, 1.05)); cam.location = tgt + V((3.2, 0.8, 1.7))
    d = (tgt - cam.location).normalized(); right = d.cross(V((0, 1, 0))).normalized(); up = right.cross(d)
    cam.matrix_world = T(cam.location) @ Matrix((right, up, -d)).transposed().to_4x4()
    sc.collection.objects.link(cam); sc.camera = cam
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    out = os.path.join(kit.ROOT, 'tools', 'blender', 'out'); os.makedirs(out, exist_ok=True)
    sc.render.filepath = os.path.join(out, f'new_{key}.png')
    bpy.ops.render.render(write_still=True)
    print('PICTURE', key, len(me.polygons))


if __name__ == '__main__':
    for k in kit.ARGS or list(FNS):
        picture(k)
