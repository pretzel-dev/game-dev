# The Mirror League's landmark: a field of mirrors held beside its capital, with the laser that pushes the
# League's ships at its focus. Scenery only (gfx/capitals.js places it).
#
#  0  the frame, the booms, the laser head and the crew's quarters
#  1  the mirrors: flat hexagons, each set a hair off true (drawn with a mirror's own shader, not the hull's)
#  2, 3  the same two, far off
#
# Run like union_station.py. Units are the game's own; +z looks at the light, the focus is at z = FOCUS.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

V = Vector
T = Matrix.Translation
FOCUS = 2.5
SIDE = 0.083           # a facet's half-width across the flats
RINGS = 5              # facets from a petal's middle to its edge
S3 = math.sqrt(3)


def bowl(x, y):
    return V((x, y, (x * x + y * y) / (4 * FOCUS)))


def petals():
    """Seven hexagonal frames: one in the middle, six round it with a seam between."""
    d = SIDE * 2 * (RINGS + 0.5) * S3 * 1.045
    return [(0.0, 0.0)] + [(d * math.cos(math.radians(60 * i)), d * math.sin(math.radians(60 * i))) for i in range(6)]


def facets(far=False):
    b = bucket(0.0)
    faces = []
    if far:
        for cx, cy in petals():
            R = SIDE * 2 * (RINGS + 0.45)
            for i in range(6):
                q = [V((cx, cy, 0))] + [V((cx + R * math.cos(math.radians(60 * k + 30)), cy + R * math.sin(math.radians(60 * k + 30)), 0)) for k in (i, i + 1)]
                faces.append(b.bm.faces.new([b.bm.verts.new(K.base @ bowl(p.x, p.y)) for p in q]))
        b.tag(faces, SOLAR, 1.0, False)
        return
    for n, (cx, cy) in enumerate(petals()):
        lean = (rnd.gauss(0, 0.006), rnd.gauss(0, 0.006))
        for q in range(-RINGS, RINGS + 1):
            for r in range(-RINGS, RINGS + 1):
                if abs(q + r) > RINGS or (n == 0 and abs(q) + abs(r) + abs(q + r) <= 2):  # (the hub is in the middle)
                    continue
                x, y = cx + SIDE * S3 * q, cy + SIDE * 2 * (r + q / 2)
                c = bowl(x, y)
                sx, sy = x / (2 * FOCUS) + lean[0] + rnd.gauss(0, 0.007), y / (2 * FOCUS) + lean[1] + rnd.gauss(0, 0.007)
                R = SIDE * 0.965 * 2 / S3
                vs = []
                for k in range(6):
                    dx, dy = R * math.cos(math.radians(60 * k)), R * math.sin(math.radians(60 * k))
                    vs.append(b.bm.verts.new(K.base @ (c + V((dx, dy, dx * sx + dy * sy + 0.004)))))
                faces.append(b.bm.faces.new(vs))
    b.tag(faces, SOLAR, 1.0, False)


def lattice(p, q, depth, bays, t, far):
    """A flat girder standing off the back of the mirrors: two chords and a zig-zag."""
    down = V((0, 0, -depth))
    beam(p, q, t * 1.6, HULL, 0.85)
    beam(p + down, q + down, t * 1.3, DARK, 0.9)
    if far:
        return
    for i in range(bays):
        a, b = p.lerp(q, i / bays), p.lerp(q, (i + 1) / bays)
        strut(a + down * (i % 2), b + down * ((i + 1) % 2), t * 0.8, DARK, 0.8)


def pane(M, w, h):
    b = bucket(0.0)
    m = K.base @ M
    b.tag([b.bm.faces.new([b.bm.verts.new(m @ V((x * w / 2, y * h / 2, 0))) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))])], WINDOW, 1.0, False)


def ringlit(r, z, n, on=0.6, w=0.007, h=0.008):
    for i in range(n):
        if rnd.random() < on:
            a = TAU * i / n
            pane(radial(a, r + 0.0012, z) @ Matrix.Rotation(0, 4, 'Z'), h, w)


def frame(far=False):
    R = SIDE * 2 * (RINGS + 0.45)
    for n, (cx, cy) in enumerate(petals()):
        P = [bowl(cx + R * math.cos(math.radians(60 * k + 30)), cy + R * math.sin(math.radians(60 * k + 30))) + V((0, 0, -0.02)) for k in range(6)]
        for k in range(6):
            lattice(P[k], P[(k + 1) % 6], 0.1, 8, 0.009, far)
        c = bowl(cx, cy) + V((0, 0, -0.02))
        for k in range(6 if n else 0):
            lattice(c, P[k], 0.14, 8, 0.008, far)
        if not far:
            # Backs of the mirrors, in strips, so the field is not a sheet seen from behind; and the jacks that aim them.
            for q in range(-RINGS, RINGS + 1):
                m = RINGS - abs(q) / 2
                x = cx + SIDE * S3 * q
                a, b = bowl(x, cy - SIDE * 2 * m), bowl(x, cy + SIDE * 2 * m)
                if n == 0 and abs(q) < 2:
                    continue
                strut(a + V((0, 0, -0.02)), b + V((0, 0, -0.02)), 0.006, DARK, 0.9)
            box((0.09, 0.09, 0.07), T(c + V((0, 0, -0.12))), HULL, 0.9, 0.003)
            light(c + V((0, 0, -0.158)), WINDOW, 0.008)
    # Spine behind the field, out to the rim: what carries the load.
    for k in range(6):
        cx, cy = petals()[1 + k]
        lattice(V((0, 0, -0.16)), bowl(cx * 1.0, cy * 1.0) + V((0, 0, -0.12)), 0.2, 10, 0.013, far)

    # The hub: quarters, stores and a dock, through the hole in the middle.
    lathe([(-0.95, 0), (-0.95, 0.07), (-0.9, 0.1), (-0.62, 0.1), (-0.6, 0.15), (-0.3, 0.15), (-0.28, 0.12), (0.1, 0.12), (0.14, 0.08), (0.14, 0)], Matrix(), 28, HULL, 0.92, 0.003)
    band(-0.34, -0.31, 0.15, PAINT, 1.0, Matrix(), 28)
    if not far:
        for z in (-0.57, -0.53, -0.47, -0.43, -0.39):
            ringlit(0.15, z, 40)
        for z in (-0.85, -0.78, -0.7):
            ringlit(0.1, z, 26, 0.45)
        for i in range(8):
            a = TAU * i / 8
            cyl(pol(a, 0.17, -0.26), pol(a, 0.17, -0.02), 0.028, 10, HULL, rnd.uniform(0.8, 1.05), 0.0)
        for i in range(4):
            a = TAU * i / 4 + 0.4
            beam(pol(a, 0.09, -0.8), pol(a, 0.3, -0.8), 0.016, DARK, 0.85)
            M = Matrix.Rotation(a, 4, 'Z') @ T((0.34, 0, -0.8))
            if i != 2:  # League ships alongside, at the size the game draws them
                w = 0.022 if i else 0.03
                L = 0.17 if i else 0.25
                base = K.base
                K.base = base @ M
                Hull([(-L / 2, w * 1.1, w, 0), (-L * 0.2, w * 1.3, w * 1.1, 0), (L * 0.2, w, w * 0.8, 0), (L / 2, w * 0.3, w * 0.3, 0)], HULL, 1.04, 0.0)
                K.base = base

    # Three booms to the focus, and the laser there.
    d = V((0, 0, FOCUS))
    for i in range(3):
        a = math.radians(90 + 120 * i)
        foot = bowl(math.cos(a) * 1.7, math.sin(a) * 1.7)
        axis = (d + pol(a, 0.09, 0)) - foot
        base = K.base
        K.base = base @ at(foot, axis)
        L = axis.length
        if far:
            beam((0, 0, 0), (0, 0, L), 0.028, HULL, 0.8)
        else:
            truss3(0, L, 0.036, 26, 0.007)
        K.base = base
    lathe([(FOCUS - 0.26, 0), (FOCUS - 0.26, 0.05), (FOCUS - 0.24, 0.075), (FOCUS - 0.1, 0.075), (FOCUS - 0.08, 0.11), (FOCUS + 0.16, 0.11), (FOCUS + 0.18, 0.085), (FOCUS + 0.5, 0.085), (FOCUS + 0.52, 0.05), (FOCUS + 0.52, 0)], Matrix(), 28, HULL, 0.95, 0.003)
    lathe([(FOCUS - 0.262, 0), (FOCUS - 0.262, 0.04)], Matrix(), 20, SOLAR, 1.0, 0.0, False)
    band(FOCUS + 0.1, FOCUS + 0.13, 0.11, PAINT, 1.0, Matrix(), 28)
    if not far:
        for z in (-0.04, 0.0, 0.05):
            ringlit(0.11, FOCUS + z, 30)
        for z in (0.25, 0.3, 0.42):
            ringlit(0.085, FOCUS + z, 24, 0.4)
    for i in range(6):  # heat fins: the laser wastes a good deal
        a = TAU * i / 6 + 0.5
        for j in range(5):
            m = Matrix.Rotation(a, 4, 'Z') @ T((0.2, 0, FOCUS + 0.22 + j * 0.055))
            box((0.22, 0.09, 0.004), m, RAD, rnd.uniform(0.65, 0.85), 0.0, False)
        beam(pol(a, 0.3, FOCUS + 0.19), pol(a, 0.3, FOCUS + 0.47), 0.01, DARK, 0.8)


SPACING = 6.0


def build():
    K.part_div = 63
    for i, f in enumerate((lambda: frame(), lambda: facets(), lambda: frame(True), lambda: facets(True))):
        begin(i, (i * SPACING, 0, 0), 0.0, 60 + i % 2)
        if i > 1:
            K.far.add(i)
        f()
    return {'hulls': 4, 'spacing': SPACING, 'part_div': 63}


if __name__ == '__main__':
    K.dress = dict(size=0.08, bays=0.12, paint=0.0)
    run('mirror_field', 'mirror-field', build, views=[(0.9, 0.3, 9, (0, 0, 0.8)), (-0.9, 0.3, 7, (0, 0, 0)), (0.9, 0.3, 8, (6, 0, 0))])
