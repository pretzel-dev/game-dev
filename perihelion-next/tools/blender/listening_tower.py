# The Far Vigil's landmark: a listening tower beside its capital. A dark mast with two great curtains of
# aerials, black against the stars, with a handful of windows lit. Scenery only (gfx/capitals.js places it).
#
#  0  the tower; 1  the same, far off
#
# Run like union_station.py. Units are the game's own; it stands along +z from 0 to about 5.4.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

V = Vector
T = Matrix.Translation
FOLD = math.radians(14)          # each curtain is swept back this far
MASTS = [(0.62, 4.25), (1.24, 3.6), (1.86, 2.95), (2.48, 2.3)]  # out along a curtain, and how high
FOOT = 0.55
ROW = 0.155


def pane(p, n, w=0.009, h=0.007):
    n = V(n).normalized()
    x = V((0, 0, 1))
    m = Matrix((x, n.cross(x), n)).transposed().to_4x4()
    m.translation = V(p) + n * 0.0015
    b = bucket(0.0)
    m = K.base @ m
    b.tag([b.bm.faces.new([b.bm.verts.new(m @ V((x * w / 2, y * h / 2, 0))) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))])], WINDOW, 1.0, False)


def high(u):
    """How tall the curtain is at u along it: steps down mast by mast."""
    for i, (x, h) in enumerate(MASTS):
        if u <= x:
            return h
    return 0


def tower(far=False):
    # The mast: a slab-sided keel standing on end, in stages.
    Hull([(0.0, 0.26, 0.3, 0), (0.06, 0.42, 0.46, 0), (0.75, 0.42, 0.46, 0), (0.82, 0.32, 0.36, 0), (2.4, 0.28, 0.32, 0), (2.46, 0.2, 0.24, 0), (3.8, 0.17, 0.2, 0), (3.85, 0.11, 0.14, 0), (4.8, 0.08, 0.1, 0)], DARK, 0.62, 0.005)
    strut((0, 0, 4.8), (0, 0, 5.45), 0.012, DARK, 0.6)
    for z, w, h in ((0.3, 0.46, 0.5), (0.95, 0.38, 0.42), (1.6, 0.34, 0.38), (2.2, 0.32, 0.36), (2.9, 0.23, 0.27), (3.5, 0.2, 0.24), (4.2, 0.13, 0.15)):
        box((w, h, 0.05), T((0, 0, z)), HULL, 0.42, 0.003)
    if not far:
        for i in range(90):  # plant on the mast's faces
            z = rnd.uniform(0.1, 3.7)
            w = 0.42 if z < 0.75 else 0.29 if z < 2.4 else 0.17
            s = rnd.choice((-1, 1))
            L = rnd.uniform(0.04, 0.16)
            box((rnd.uniform(0.04, w * 0.6), 0.02, L), T((rnd.uniform(-0.15, 0.15) * w, s * (w / 2 + 0.026), z)), DARK if rnd.random() < 0.7 else HULL, rnd.uniform(0.35, 0.6), 0.0, False)
        for s in (-1, 1):  # a lift's rail up each face
            beam((s * 0.06, 0.24, 0.8), (s * 0.05, 0.13, 3.8), 0.01, DARK, 0.7)
        # The few who live here: a short row of windows near the foot, one room higher up.
        for i, on in enumerate((1, 1, 0, 1, 1, 1, 0, 0, 1)):
            if on:
                pane((-0.211, -0.09 + i * 0.022, 0.52), (-1, 0, 0))
                pane((0.211, 0.09 - i * 0.022, 0.47), (1, 0, 0))
        for z in (0.6, 1.3, 1.32, 2.7, 3.72):
            pane((0.03, 0.232 if z < 0.75 else 0.172 if z < 2.4 else 0.113, z), (0, 1, 0))
            pane((-0.03, -0.232 if z < 0.75 else -0.172 if z < 2.4 else -0.113, z), (0, -1, 0))
        band_z = 0.68
        for s in (-1, 1):
            box((0.004, 0.3, 0.025), T((s * 0.211, 0, band_z)), PAINT, 0.7, 0.0, False)

    # The curtains.
    for s in (-1, 1):
        d = V((s * math.cos(FOLD), -math.sin(FOLD), 0))
        n = V((s * math.sin(FOLD), math.cos(FOLD), 0))
        turn = Matrix((d, n, V((0, 0, 1)))).transposed().to_4x4()
        for u, h in MASTS:
            base = K.base
            K.base = base @ T(d * u)
            if far:
                beam((0, 0, FOOT - 0.2), (0, 0, h + 0.12), 0.05, DARK, 0.6)
            else:
                truss3(FOOT - 0.2, h + 0.12, 0.036, int((h - FOOT) / 0.13), 0.008, 0.0, DARK, 0.6)
            K.base = base
            strut(d * u + V((0, 0, h + 0.12)), d * u + V((0, 0, h + 0.4)), 0.004, DARK, 0.6)
            light(d * u + V((0, 0, h + 0.12)), WINDOW, 0.006) if u in (1.24, 2.48) and not far else None
            strut(d * u + V((0, 0, h)), V((0, 0, min(h + 0.75, 4.75))), 0.005, DARK, 0.6)  # stays
            strut(d * u + V((0, 0, FOOT)), V((0, 0, 0.12)), 0.009, DARK, 0.6)
        # Back screen, in panels with some missing, and in front of it the aerials: rows of small cages.
        back, front = n * -0.05, n * 0.06
        z = FOOT
        row = 0
        while z < MASTS[0][1]:
            end = max([u for u, h in MASTS if h >= z + ROW * 0.9] or [0])
            if end:
                strut(d * 0.12 + V((0, 0, z)) + back, d * end + V((0, 0, z)) + back, 0.007, DARK, 0.6)
                if not far:
                    strut(d * 0.12 + V((0, 0, z + ROW / 2)) + front, d * end + V((0, 0, z + ROW / 2)) + front, 0.004, DARK, 0.6)
                if far:
                    m = turn.copy()
                    m.translation = d * (0.12 + end) / 2 + V((0, 0, z + ROW / 2)) + back
                    box((end - 0.12, 0.004, ROW * 0.8), m, DARK, 0.5, 0.0, False)
                else:
                    u = 0.2
                    while u < end - 0.02:
                        m = turn.copy()
                        m.translation = d * (u + 0.0) + V((0, 0, z + ROW / 2)) + back
                        if rnd.random() < 0.95:
                            box((0.094, 0.005, ROW * 0.86), m, DARK, rnd.choice((0.42, 0.5, 0.5, 0.6)), 0.0, False)
                        m = turn.copy()
                        m.translation = d * (u + 0.0) + V((0, 0, z + ROW / 2)) + front
                        box((0.068, 0.02, 0.02), m, HULL, 0.5, 0.0, False)
                        u += 0.104
            z += ROW
            row += 1
    # A dock at the foot, with one frigate in.
    beam((0, 0.2, 0.2), (0, 0.5, 0.2), 0.03, DARK, 0.7)
    base = K.base
    K.base = base @ T((0, 0.54, 0.22))
    Hull([(-0.085, 0.034, 0.03, 0), (-0.03, 0.036, 0.034, 0), (0.05, 0.024, 0.024, 0), (0.085, 0.02, 0.018, 0)], HULL, 0.7, 0.0)
    K.base = base


SPACING = 7.0


def build():
    K.part_div = 63
    for i in range(2):
        begin(i, (i * SPACING, 0, 0), 0.0, 80)
        if i > 0:
            K.far.add(i)
        tower(i == 1)
    return {'hulls': 2, 'spacing': SPACING, 'part_div': 63}


if __name__ == '__main__':
    K.dress = dict(size=0.16, bays=0.14, paint=0.0)
    run('listening_tower', 'listening-tower', build, views=[(1.2, 0.2, 10, (0, 0, 2.5)), (2.0, 0.1, 5, (0, 0, 1)), (1.2, 0.2, 10, (7, 0, 2.5))])
