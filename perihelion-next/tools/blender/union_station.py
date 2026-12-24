# The Deepwell Union's home: a dockyard the size of a city, in orbit of its gas giant.
#
#  0  the yard: two long hulls held apart by ribs, a drum of decks amidships, berths, stores, tanks
#  1  the habitat: a broad band of decks that turns round the drum (its own model, so it can turn)
#  2, 3  the same two, far off
#
# Run from perihelion-next/ (Blender 5.x), or with Blender's Python module:
#   blender -b --factory-startup --python tools/blender/union_station.py
#   python tools/blender/union_station.py -- build bake export preview
# Writes src/assets/union-station.glb and its shade map. Units are the game's own (a frigate is 0.17 long, a
# battleship 0.43); z is the axis. What a player builds here goes on the axis, out from the drum's ends (z 0.6 and
# -1.06, `stationSlot` in gfx/structures.js), so the middle of the yard is kept open to a radius of 0.42. Ships park
# from 3.7 out; a megaproject's ring runs at 2.5, so nothing reaches past 2.35.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

V = Vector
T = Matrix.Translation
PI = math.pi
Z0, Z1 = -1.0, 0.56      # the drum amidships
BAND_Z, BAND_R = -0.22, 1.42


def pane(M, w, h, kind=WINDOW):
    """A lit window: one face, looking along the frame's z."""
    b = bucket(0.0)
    m = K.base @ M
    f = b.bm.faces.new([b.bm.verts.new(m @ V((x * w / 2, y * h / 2, 0))) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    b.tag([f], kind, 1.0, False)


def face(p, n, along=(0, 0, 1)):
    """A frame on a flat wall at p facing n: x runs along the wall."""
    n, x = V(n).normalized(), V(along).normalized()
    m = Matrix((x, n.cross(x), n)).transposed().to_4x4()
    m.translation = V(p)
    return m


def lit(p, n, length, rows, pitch=0.022, row=0.026, on=0.6, w=0.009, h=0.006, along=(0, 0, 1)):
    """Rows of windows on a flat wall, centred on p. Lit in runs, as rooms are, not sprinkled."""
    M = face(p, n, along)
    k = int(length / pitch)
    for r in range(rows):
        run, state = 0, True
        for i in range(k):
            if run <= 0:
                run, state = rnd.randint(2, 7), rnd.random() < on
            run -= 1
            if state:
                pane(M @ T(((i - (k - 1) / 2) * pitch, (r - (rows - 1) / 2) * row, 0.0012)), w, h)


def ringlit(r, z, n, on=0.6, w=0.006, h=0.009, inward=False):
    run, state = 0, True
    for i in range(n):
        if run <= 0:
            run, state = rnd.randint(2, 8), rnd.random() < on
        run -= 1
        if state:
            a = TAU * i / n
            d = V((math.cos(a), math.sin(a), 0)) * (-1 if inward else 1)
            pane(face(pol(a, r + (-0.0012 if inward else 0.0012), z), d), h, w)


def works(cx, z0, z1, y, side, wide, keep, far):
    """The built-up face of a hull: blocks of plant in rows along a grid of streets, a few of them tall."""
    n = V((0, side, 0))
    z = z0
    while z < z1:
        L = rnd.choice((0.07, 0.1, 0.1, 0.15, 0.2))
        x = -wide / 2
        while x < wide / 2 - 0.02:
            w = rnd.choice((0.05, 0.075, 0.1, 0.13))
            w = min(w, wide / 2 - x)
            c = z + L / 2
            if not (keep[0] < c < keep[1]) and rnd.random() < 0.86:
                h = rnd.choice((0.012, 0.018, 0.025, 0.035, 0.05)) * (1.9 if rnd.random() < 0.06 else 1)
                k = rnd.random()
                p = V((cx + x + w / 2, y + side * h / 2, c))
                box((w - 0.012, h, L - 0.014), T(p), PAINT if k < 0.035 else DARK if k < 0.3 else HULL, rnd.uniform(0.62, 1.0), 0.0)
                if h > 0.03 and not far:
                    for s in (-1, 1):
                        lit(p + V((s * (w / 2 - 0.006), 0, 0)), (s, 0, 0), L - 0.02, max(1, int(h / 0.022)), 0.016, 0.018, 0.5, 0.007, 0.005)
                elif not far and rnd.random() < 0.5:
                    for i in range(rnd.randint(2, 5)):  # vents and lockers on the roof
                        box((0.008, 0.006, 0.012), T(p + V((rnd.uniform(-0.3, 0.3) * w, side * (h / 2 + 0.002), rnd.uniform(-0.35, 0.35) * L))), DARK, 0.7, 0.0, False)
            x += w
        z += L


def ship(p, L, done=1.0, side=1):
    """A hull at its berth, at the size the game draws ships."""
    x, y, z = p
    w = L * 0.17
    H = Hull([(z - L * 0.5, w * 0.8, w * 0.7, y), (z - L * 0.42, w, w * 0.85, y), (z - L * 0.05, w * 0.8, w * 0.7, y), (z + L * 0.12, w * 0.95, w * 0.8, y), (z + L * 0.36, w * 0.7, w * 0.6, y), (z + L * 0.5, w * 0.25, w * 0.25, y)], HULL, 1.02, 0.0, False, False)
    st = H.st if done >= 1 else [s for s in H.st if s[0] < z - L * 0.5 + L * done]
    base = K.base
    K.base = base @ T((x, 0, 0))
    Hull(st, HULL, 1.02, 0.0, False)
    if done < 1:  # bare frames where the plating has not got to
        for i in range(7):
            zz = z - L * 0.5 + L * (done + (1 - done) * i / 7)
            ww, hh, yy, _ = H.at(zz)
            for s in (-1, 1):
                strut((s * ww / 2, yy - hh / 2, zz), (s * ww / 2, yy + hh / 2, zz), 0.003)
            strut((-ww / 2, yy + hh / 2, zz), (ww / 2, yy + hh / 2, zz), 0.003)
            strut((-ww / 2, yy - hh / 2, zz), (ww / 2, yy - hh / 2, zz), 0.003)
    box((w * 1.02, w * 0.12, L * 0.14), T((0, y + w * 0.3, z - L * 0.22)), PAINT, 1.0, 0.0, False)
    lathe([(z - L * 0.54, w * 0.3), (z - L * 0.5, w * 0.2)], T((0, y, 0)), 10, DARK, 0.6, 0.0, False)
    K.base = base


def yard(far=False):
    # The upper hull: the longest thing here. Flat sides, a street of plant along its back.
    TOP = Hull([(-2.3, 0.62, 0.16, 0.6, 0.3), (-2.2, 0.8, 0.22, 0.6, 0.3), (-1.3, 0.8, 0.22, 0.6, 0.3), (-1.24, 0.98, 0.25, 0.61, 0.25), (1.5, 0.98, 0.25, 0.61, 0.25), (1.56, 0.8, 0.2, 0.6, 0.3), (2.12, 0.66, 0.18, 0.6, 0.3), (2.2, 0.4, 0.1, 0.6, 0.3)], HULL, 0.9, 0.006)
    # The keel: narrower, set further forward.
    LOW = Hull([(-1.95, 0.4, 0.12, -0.6, 0.3), (-1.86, 0.56, 0.18, -0.6, 0.3), (2.2, 0.56, 0.18, -0.6, 0.3), (2.33, 0.3, 0.1, -0.6, 0.3)], HULL, 0.8, 0.006)
    # Plating in long strakes, and expansion joints across.
    for z in (-1.9, -1.55, -0.98, -0.62, 0.2, 0.62, 1.05, 1.3, 1.85):
        w, h, y, _ = TOP.at(z)
        for s in (-1, 1):
            box((0.008, h * 0.7, 0.016), T((s * w / 2, y, z)), DARK, 0.7, 0.0, False)
    for s in (-1, 1):
        box((0.006, 0.05, 2.6), T((s * 0.491, 0.545, 0.13)), DARK, 0.75, 0.0)
        box((0.007, 0.03, 0.55), T((s * 0.491, 0.665, 1.12)), PAINT, 1.0, 0.0, False)
        box((0.007, 0.03, 0.5), T((s * 0.401, 0.62, -1.75)), PAINT, 1.0, 0.0, False)
        box((0.007, 0.024, 0.9), T((s * 0.281, -0.57, 1.5)), PAINT, 1.0, 0.0, False)
        if not far:
            lit((s * 0.4915, 0.61, 0.85), (s, 0, 0), 1.2, 2, on=0.62)
            lit((s * 0.4915, 0.61, -0.95), (s, 0, 0), 0.5, 3, on=0.5)
            lit((s * 0.4015, 0.585, -1.75), (s, 0, 0), 0.8, 2, on=0.35)
            lit((s * 0.4015, 0.6, 1.83), (s, 0, 0), 0.4, 2, on=0.7)
            lit((s * 0.2815, -0.61, 1.0), (s, 0, 0), 2.2, 2, on=0.42)
            lit((s * 0.2815, -0.61, -1.4), (s, 0, 0), 0.8, 1, on=0.35)
    keep = (-0.44, 0.0)  # (where the habitat's bearing runs)
    works(0, -1.22, 1.48, 0.733, 1, 0.8, keep, far)
    works(0, -2.15, -1.3, 0.708, 1, 0.62, keep, far)
    works(0, 1.6, 2.05, 0.695, 1, 0.5, keep, far)
    if not far:
        works(0, -1.2, -0.5, 0.487, -1, 0.3, (-1.1, 0.6), far)

    # The control tower, forward on the upper hull.
    for (w, h, L, y, z) in ((0.2, 0.1, 0.26, 0.78, 1.28), (0.14, 0.12, 0.17, 0.88, 1.27), (0.19, 0.045, 0.12, 0.955, 1.28), (0.05, 0.05, 0.05, 1.0, 1.25)):
        box((w, h, L), T((0, y, z)), HULL, 0.97, 0.003)
        if not far:
            for s in (-1, 1):
                lit((s * w / 2, y, z), (s, 0, 0), L - 0.03, 2 if h > 0.06 else 1, 0.014, 0.03, 0.85, 0.009, 0.008)
            lit((0, y, z + L / 2), (0, 0, 1), w - 0.02, 2 if h > 0.06 else 1, 0.014, 0.03, 0.85, 0.009, 0.008, (1, 0, 0))
    strut((0, 1.02, 1.25), (0, 1.2, 1.25), 0.005)
    strut((0.03, 1.02, 1.25), (0.03, 1.12, 1.25), 0.003)
    light((0, 1.2, 1.25), STROBE, 0.007)

    # Amidships: the drum everything hangs from. Decks in steps, dark joints between.
    R = 0.52
    prof = [(Z0, 0), (Z0, 0.2), (Z0 + 0.03, 0.24), (Z0 + 0.03, 0.4), (Z0 + 0.08, 0.46)]
    for a, b in ((-0.92, -0.72), (-0.7, -0.46), (-0.44, 0.0), (0.02, 0.24), (0.26, 0.46)):
        prof += [(a, R - 0.012), (a + 0.004, R), (b - 0.004, R), (b, R - 0.012)]
    prof += [(0.48, 0.46), (0.53, 0.4), (0.53, 0.24), (Z1, 0.2), (Z1, 0)]
    lathe(prof, Matrix(), 56, HULL, 0.86, 0.003)
    for z in (-0.71, -0.45, 0.01, 0.25):
        band(z - 0.008, z + 0.008, R - 0.012, DARK, 0.7, Matrix(), 56, 0.004)
    band(0.12, 0.15, R, PAINT, 1.0, Matrix(), 56)
    if not far:
        for z in (-0.86, -0.82, -0.78, -0.64, -0.6, -0.55, -0.51, 0.05, 0.09, 0.19, 0.3, 0.34, 0.39):
            ringlit(R, z, 150, 0.5)
        for s, z in ((1, 0.5312), (-1, Z0 + 0.0288)):  # the drum's ends: rings of windows round where new works join
            for r in (0.27, 0.31, 0.35):
                for i in range(64):
                    if rnd.random() < 0.55:
                        a = TAU * i / 64
                        pane(face(pol(a, r, z), (0, 0, s), (-math.sin(a), math.cos(a), 0)), 0.009, 0.007)
    for z in (Z1, Z0):  # the face new works bolt to
        lathe(drum(z - 0.012, z + 0.012, 0.085), Matrix(), 20, DARK, 0.75, 0.0, False)

    # The bearing the habitat runs on: a hoop round both hulls, on struts.
    lathe([(BAND_Z - 0.07, 0.94), (BAND_Z - 0.07, 0.99), (BAND_Z - 0.05, 1.0), (BAND_Z + 0.05, 1.0), (BAND_Z + 0.07, 0.99), (BAND_Z + 0.07, 0.94), (BAND_Z - 0.07, 0.94)], Matrix(), 72, DARK, 0.85, 0.0)
    for i in range(16):
        a = TAU * (i + 0.5) / 16
        for s in (-1, 1):
            beam(pol(a, R - 0.01, BAND_Z + s * 0.16), pol(a, 0.95, BAND_Z + s * 0.05), 0.02, HULL, 0.75)

    # Ribs: the frames that hold the hulls apart, open to the sky on both sides. The bays between are the docks.
    step = 0.24 if far else 0.12
    zs = [0.72 + step * i for i in range(7 if far else 13)] + [-1.2 - step * i for i in range(3 if far else 6)]
    for j, z in enumerate(zs):
        tw, th, ty, _ = TOP.at(z)
        for s in (-1, 1):
            a, m1, m2, b = V((s * (tw / 2 - 0.05), ty - th / 2 + 0.01, z)), V((s * 0.56, 0.28, z)), V((s * 0.56, -0.26, z)), V((s * 0.25, -0.53, z))
            for p, q in ((a, m1), (m1, m2), (m2, b)):
                if far:
                    beam(p, q, 0.03, HULL, 0.72)
                else:
                    t = 0.026 if j % 4 == 0 else 0.015
                    beam(p, q, t, HULL, 0.8, 0.0)
                    if j % 4 == 0:
                        o = V((s * 0.035, 0, 0))
                        strut(p + o, q + o, 0.008)
            if not far:
                for y in (0.26, 0.13, 0.0, -0.13, -0.24):
                    strut((s * 0.56, y, z), (s * 0.595, y - 0.06, z), 0.006)
                if j % 2 == 0:
                    pane(face((s * 0.55, 0.0, z), (-s, 0, 0)), 0.008, 0.3)  # work lights, facing in
                if j % 4 == 0:
                    light((s * 0.6, -0.26, z), NAV_G if s > 0 else NAV_R, 0.007)
    for s in (-1, 1):  # stringers along the ribs
        for y in (0.28, 0.02, -0.26):
            for z0, z1 in ((0.5, 2.24), (-1.86, -0.9)):
                beam((s * 0.56, y, z0), (s * 0.56, y, z1), 0.014 if y else 0.01, DARK, 0.8)
        if not far:  # a cable car's rail, crews' galleries
            for z0, z1 in ((0.5, 2.24), (-1.86, -0.9)):
                box((0.05, 0.006, z1 - z0), T((s * 0.59, 0.275, (z0 + z1) / 2)), DARK, 0.7, 0.0, False)

    # Berths under the keel: gantries at ship size, some with ships in.
    LK = -0.69
    big = [(1.95, 1.0), (1.4, 0.55), (0.85, 1.0)]
    for i, (z, done) in enumerate(big):  # three slips for the heaviest hulls
        for dz in (-0.2, -0.07, 0.07, 0.2):
            for s in (-1, 1):
                beam((s * 0.09, LK + 0.01, z + dz), (s * 0.09, LK - 0.2, z + dz), 0.011, DARK, 0.85)
                strut((s * 0.09, LK - 0.1, z + dz), (s * 0.04, LK - 0.13, z + dz), 0.006)
            beam((-0.09, LK - 0.2, z + dz), (0.09, LK - 0.2, z + dz), 0.009, DARK, 0.85)
        for s in (-1, 1):
            beam((s * 0.09, LK - 0.03, z - 0.24), (s * 0.09, LK - 0.03, z + 0.24), 0.01, HULL, 0.8)
            if not far:
                pane(face((s * 0.083, LK - 0.045, z), (-s, -0.3, 0)), 0.4, 0.006)
        ship((0, LK - 0.12, z), 0.43, done)
    for i in range(7):  # and seven for frigates, along both edges
        z = 0.42 - i * 0.3
        for s in (-1, 1):
            if (i + (s > 0)) % 2 and i > 4:
                continue
            x = s * 0.17
            for dz in (-0.07, 0.07):
                beam((x, LK + 0.01, z + dz), (x, LK - 0.055, z + dz), 0.008, DARK, 0.85)
            box((0.03, 0.01, 0.17), T((x, LK - 0.055, z)), HULL, 0.85, 0.0, False)
            if (i * 2 + (s > 0)) % 3 != 1:
                ship((x, LK - 0.082, z), 0.17)
            if not far:
                light((x + s * 0.02, LK - 0.05, z + 0.09), NAV_G if s > 0 else NAV_R, 0.005)

    # Stores: gas from the giant, in rows of small tanks along both sides of the keel.
    for s in (-1, 1):
        for z0, L in ((0.6, 1.56), (-1.82, 0.84)):
            r0, step = (0.045, 0.1) if far else (0.026, 0.0585)
            n = int(L / step) + 1
            for i in range(n):
                z = z0 + i * step
                for row in range(1 if far else 3):
                    p = V((s * (0.33 if far else 0.316 + row * 0.058), -0.6 - (0 if far else (row % 2) * 0.012), z))
                    sphere(p, r0, HULL, rnd.uniform(0.72, 1.05), 8 if far else 10, 5 if far else 6)
                if i % 5 == 0 and not far:
                    strut((s * 0.28, -0.6, z + step / 2), (s * 0.465, -0.6, z + step / 2), 0.008)
            z1 = z0 + L
            for y in (-0.566, -0.634):
                for x in (0.3, 0.462):
                    beam((s * x, y, z0 - 0.04), (s * x, y, z1 + 0.03), 0.006, DARK, 0.8)
            if not far:
                pipe([V((s * 0.283, -0.54, z0 - 0.04)), V((s * 0.29, -0.54, z1))], 0.006, HULL, 0.85)

    # Power: a block of reactors aft on the upper hull, and heat fins in a long row down each side.
    for i in range(4):
        x = -0.225 + i * 0.15
        lathe([(-2.34, 0), (-2.34, 0.045), (-2.31, 0.06), (-2.18, 0.06), (-2.16, 0.05), (-2.16, 0)], T((x, 0.6, 0)), 18, DARK, 0.9, 0.0)
    for s in (-1, 1):
        for i in range(17):
            z = -2.12 + i * 0.052
            box((0.17, 0.11, 0.004), T((s * 0.49, 0.6, z)), RAD, rnd.uniform(0.6, 0.8), 0.0, False)
        beam((s * 0.578, 0.6, -2.16), (s * 0.578, 0.6, -1.26), 0.012, DARK, 0.8)

    # Freight: containers stacked in rows on racks under the upper hull's edges, forward.
    if not far:
        for s in (-1, 1):
            for i in range(30):
                for r in range(2):
                    if rnd.random() < 0.2:
                        continue
                    k = rnd.random()
                    box((0.024, 0.024, 0.04), T((s * (0.51 + 0.028 * r), 0.515, 0.62 + i * 0.045)), PAINT if k < 0.16 else DARK if k < 0.45 else HULL, rnd.uniform(0.5, 1.0), 0.0, False)
            box((0.075, 0.006, 1.38), T((s * 0.52, 0.498, 1.28)), DARK, 0.7, 0.0, False)
        for z in (0.9, 1.65):  # cranes over the slips' side, reaching down
            j0, j1, j2 = V((0.6, 0.28, z)), V((0.86, 0.12, z + 0.05)), V((0.8, -0.14, z + 0.12))
            beam(j0, j1, 0.014, HULL, 0.9)
            beam(j1, j2, 0.01, HULL, 0.9)
            box((0.03, 0.03, 0.03), T(j1), DARK, 0.7, 0.0, False)
    for p in ((0, 0.6, 2.21), (0, -0.6, 2.34), (0, 0.6, -2.35)):
        light(p, STROBE, 0.007)


def habitat(far=False):
    """The band: three decks deep, wide enough for streets, on eight spokes."""
    R, W = BAND_R, 0.23
    seg = 96 if not far else 40
    # Stepped at the edges, a groove down the middle of the outer face.
    prof = [(-W, R - 0.12), (-W, R - 0.05), (-W + 0.035, R - 0.05), (-W + 0.035, R - 0.012), (-W + 0.05, R), (-0.022, R), (-0.022, R - 0.014), (0.022, R - 0.014), (0.022, R), (W - 0.05, R), (W - 0.035, R - 0.012), (W - 0.035, R - 0.05), (W, R - 0.05), (W, R - 0.12), (-W, R - 0.12)]
    # (lathe halves its segments in a far-off version, so ask for twice)
    lathe(prof, Matrix(), seg * (2 if far else 1), HULL, 0.93, 0.0)
    for z in (-W + 0.012, W - 0.022):
        band(z, z + 0.01, R - 0.05, PAINT, 1.0, Matrix(), seg * (2 if far else 1), 0.003)
    if not far:
        for z in (-0.15, -0.115, -0.06, 0.06, 0.1, 0.15):
            ringlit(R, z, 330, 0.55, 0.008, 0.007)
        for s in (-1, 1):  # the side walls, and the inner face over the streets
            for r in (R - 0.105, R - 0.085, R - 0.066):
                for i in range(300):
                    if rnd.random() < 0.42:
                        a = TAU * i / 300
                        pane(face(pol(a, r, s * (W + 0.0012)), (0, 0, s), (-math.sin(a), math.cos(a), 0)), 0.009, 0.006)
        for z in (-0.16, -0.08, 0.08, 0.16):
            ringlit(R - 0.12, z, 260, 0.35, 0.007, 0.007, True)
        for i in range(48):  # plating joints and hatches
            a = TAU * i / 48
            box((0.15, 0.006, 0.006), radial(a, R, -0.1), DARK, 0.75, 0.0, False)
            box((0.15, 0.006, 0.006), radial(a, R, 0.1), DARK, 0.75, 0.0, False)
            if rnd.random() < 0.6:
                box((rnd.uniform(0.03, 0.08), rnd.uniform(0.03, 0.1), 0.014), radial(a + 0.06, R + 0.004, rnd.choice((-0.09, 0.09))), DARK if rnd.random() < 0.5 else HULL, rnd.uniform(0.6, 1.0), 0.0, False)
    for i in range(36 if not far else 12):  # blocks on the inner face
        a = TAU * i / (36 if not far else 12)
        h = rnd.choice((0.02, 0.03, 0.045))
        box((rnd.uniform(0.1, 0.3), 0.14, h), radial(a, R - 0.12 - h / 2, rnd.uniform(-0.05, 0.05)), HULL, rnd.uniform(0.7, 1.0), 0.0, not far)
    for i in range(8):  # spokes, each a pair of lift shafts, and stays
        a = TAU * i / 8
        for s in (-1, 1):
            cyl(pol(a, 1.0, s * 0.03), pol(a, R - 0.12, s * 0.06), 0.018, 10, HULL, 0.82, 0.0, not far)
        box((0.16, 0.07, 0.035), radial(a, 1.02, 0), DARK, 0.85, 0.0, False)
        if not far:
            for da in (-0.16, 0.16):
                strut(pol(a, 1.0, 0), pol(a + da, R - 0.12, 0), 0.006)
    lathe([(-0.06, 1.0), (-0.06, 1.02), (0.06, 1.02), (0.06, 1.0), (-0.06, 1.0)], Matrix(), 72, DARK, 0.8, 0.0)


SPACING = 6.0


def build():
    fns = (lambda: yard(), lambda: habitat(), lambda: yard(True), lambda: habitat(True))
    K.part_div = 63
    for i, f in enumerate(fns):
        begin(i, (i * SPACING, 0, 0), 0.0, 40 + i % 2)
        if i > 1:
            K.far.add(i)
        f()
    return {'hulls': 4, 'spacing': SPACING, 'part_div': 63}


if __name__ == '__main__':
    K.dress = dict(size=0.2, bays=0.18, copper=True)
    run('union_station', 'union-station', build, views=[(0.7, 0.35, 8.5, (0, 0, 0)), (0.5, -0.3, 4.5, (0, -0.3, 1.2)), (0.4, 0.4, 7, (6, 0, 0)), (0.7, 0.35, 9, (12, 0, 0))])
