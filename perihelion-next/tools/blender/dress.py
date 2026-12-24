# Dresses a finished model: every large bare face of hull gets real armour plates laid on it in an uneven pattern, with
# machinery bays, vents, boxes and pipe runs between. Runs after the bake, so it costs no bake time: what it adds takes
# its shade from the spot on the hull it sits on.
#
# K.dress (kit.py) sets it up per file: dict(size, thick, bare, bays, paint, tone) or None for no dressing.
#   size   how big a plate is, in model units    thick  how far they stand off (a share of size if not given)      bare   share of spots left empty
#   glow   share of machinery bays with a lamp in them
#   bays   share given over to machinery         paint  share in the owner's colour   tone   (darkest, lightest) plate
import bpy, bmesh, math, random
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HULL, DARK, PAINT, WINDOW, THROAT, RAD, COPPER, GLOW = 0, 1, 2, 3, 7, 8, 12, 14
DEFAULT = dict(size=0.05, thick=None, bare=0.24, bays=0.13, glow=0.85, paint=0.02, tone=(0.8, 1.06))


class Patch:
    """One four-sided face as a sheet to lay things on: u and v run 0 to 1 across it."""
    def __init__(s, P, UV, tint, part):
        s.P, s.UV, s.tint, s.part = P, UV, tint, part
        s.lu = ((P[1] - P[0]).length + (P[2] - P[3]).length) / 2
        s.lv = ((P[3] - P[0]).length + (P[2] - P[1]).length) / 2
        s.n = (P[2] - P[0]).cross(P[3] - P[1]).normalized()

    def at(s, u, v, z=0.0):
        P = s.P
        return P[0].lerp(P[1], u).lerp(P[3].lerp(P[2], u), v) + s.n * z

    def uv(s, u, v):
        U = s.UV
        return U[0].lerp(U[1], u).lerp(U[3].lerp(U[2], u), v)


def dress(ob, cfg, skip_parts=(), seed=5, part_div=15):
    cfg = {**DEFAULT, **cfg}
    r = random.Random(seed)
    me = ob.data
    N = len(me.polygons)
    kind, tint, part, bake = ([0.0] * N for _ in range(4))
    for name, a in (('kind', kind), ('tint', tint), ('part', part), ('bake', bake)):
        me.attributes[name].data.foreach_get('value', a)
    verts = [v.co.copy() for v in me.vertices]
    tree = BVHTree.FromPolygons(verts, [tuple(p.vertices) for p in me.polygons], epsilon=0.0)
    lit = [WINDOW <= k <= THROAT or k == PAINT or k >= RAD for k in kind]
    uvs = me.uv_layers['atlas'].data
    S = cfg['size']; TH = cfg['thick'] or S * 0.064
    bm = bmesh.new()
    lk, lt, lp = (bm.faces.layers.float.new(n) for n in ('kind', 'tint', 'part'))
    luv = bm.loops.layers.uv.new('atlas')
    lum = bm.loops.layers.float.new('lum')  # how lit each corner is, on glowing faces
    made = [0, 0, 0, 0, 0]

    def prism(pa, pts, z0, z1, inset, k, t):
        """A plate, box or bar with the outline `pts` (u, v), its upper edge taken off."""
        cu, cv = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
        def ins(p, d):
            a, b = (p[0] - cu) * pa.lu, (p[1] - cv) * pa.lv
            return (cu + math.copysign(max(0, abs(a) - d), a) / pa.lu, cv + math.copysign(max(0, abs(b) - d), b) / pa.lv)
        top = [ins(p, inset) for p in pts]
        rings = [(pts, z0), (pts, z1 - inset), (top, z1)]
        vs = [[(bm.verts.new(pa.at(*p, z)), pa.uv(*p)) for p in ring] for ring, z in rings]
        n = len(pts)
        faces = [(vs[-1], 1.0)]
        for a, b in zip(vs, vs[1:]):
            for i in range(n):
                j = (i + 1) % n
                faces.append(([a[i], a[j], b[j], b[i]], 0.72 if a is vs[0] else 1.05))
        for f, shade in faces:
            try:
                q = bm.faces.new([v for v, _ in f])
            except ValueError:
                continue
            q[lk], q[lt], q[lp] = k, t * shade, pa.part
            for lo, (_, uv) in zip(q.loops, f):
                lo[luv].uv = uv

    def sheet(pa, u0, v0, u1, v1, z, lamp, n=6, wall=0.0):
        """The floor of a lit bay, brightest under its lamp (u, v within the bay), and its walls, fading as they rise."""
        w, h = (u1 - u0) * pa.lu, (v1 - v0) * pa.lv
        reach = max(min(w, h) * 0.8, max(w, h) * 0.4)
        def glow(a, b):
            return 1.0 / (1.0 + (math.hypot((a - lamp[0]) * w, (b - lamp[1]) * h) / reach) ** 2 * 11.0)
        nu, nv = (n, 3) if w > h else (3, n)
        def face(pts):
            q = bm.faces.new([bm.verts.new(pa.at(u0 + (u1 - u0) * a, v0 + (v1 - v0) * b, zz)) for a, b, zz, _ in pts])
            q[lk], q[lt], q[lp] = GLOW, 1.0, pa.part
            for lo, (a, b, _, g) in zip(q.loops, pts):
                lo[luv].uv, lo[lum] = pa.uv(u0 + (u1 - u0) * a, v0 + (v1 - v0) * b), g
        for i in range(nu):
            for j in range(nv):
                c = [(i / nu, j / nv), ((i + 1) / nu, j / nv), ((i + 1) / nu, (j + 1) / nv), (i / nu, (j + 1) / nv)]
                face([(a, b, z, glow(a, b)) for a, b in c])
        if wall:
            e = 0.004
            for (a0, b0, a1, b1), k in (((e, 1 - e, 1 - e, 1 - e), nu), ((1 - e, e, e, e), nu), ((e, e, e, 1 - e), nv), ((1 - e, 1 - e, 1 - e, e), nv)):
                for i in range(k):
                    p, q = [(a0 + (a1 - a0) * t, b0 + (b1 - b0) * t) for t in (i / k, (i + 1) / k)]
                    face([(*p, z, glow(*p)), (*p, wall, glow(*p) * 0.45), (*q, wall, glow(*q) * 0.45), (*q, z, glow(*q))])

    def rect(u0, v0, u1, v1, pa=None, cut=0.0, which=0):
        """A box's outline, or one with two of its corners cut."""
        if cut <= 0:
            return [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
        a, b = cut / pa.lu, cut / pa.lv
        if which == 0:
            return [(u0 + a, v0), (u1, v0), (u1, v1 - b), (u1 - a, v1), (u0, v1), (u0, v0 + b)]
        if which == 1:
            return [(u0, v0), (u1 - a, v0), (u1, v0 + b), (u1, v1), (u0 + a, v1), (u0, v1 - b)]
        return [(u0 + a, v0), (u1 - a, v0), (u1, v0 + b), (u1, v1), (u0, v1), (u0, v0 + b)]

    def free(pa, u0, v0, u1, v1, host):
        """Is there open space over this spot, and nothing lit or painted on it? (Buried faces and ports are left alone.)"""
        w, h = (u1 - u0) * pa.lu, (v1 - v0) * pa.lv
        for (u, v) in ((0.5, 0.5), (0.15, 0.15), (0.85, 0.85), (0.15, 0.85), (0.85, 0.15)):
            p = pa.at(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v, S * 0.018)
            hit = tree.ray_cast(p, pa.n, S * 12)
            if hit[0] is not None and (hit[3] < TH * 5 or hit[1].dot(pa.n) > 0.02):
                return False
        c = pa.at((u0 + u1) / 2, (v0 + v1) / 2)
        for co, _, i, _ in tree.find_nearest_range(c, max(w, h) * 0.62):
            if lit[i]:
                d = co - c
                if abs(d.dot(pa.n)) < TH * 4 + S * 0.08:
                    e = (pa.P[1] - pa.P[0]).normalized(); f = pa.n.cross(e)
                    if abs(d.dot(e)) < w * 0.5 + S * 0.06 and abs(d.dot(f)) < h * 0.5 + S * 0.06:
                        return False
        return True

    def bay(pa, u0, v0, u1, v1, sure=False):
        """An open bay: a raised frame round dark machinery, pipes along it."""
        fu, fv = 0.0035 / pa.lu * S / 0.05, 0.0035 / pa.lv * S / 0.05
        t = pa.tint * r.uniform(0.85, 1.0); z = TH * 1.9
        for q in ((u0, v0, u1, v0 + fv), (u0, v1 - fv, u1, v1), (u0, v0 + fv, u0 + fu, v1 - fv), (u1 - fu, v0 + fv, u1, v1 - fv)):
            prism(pa, rect(*q), -TH, z, TH * 0.25, HULL, t)
        a0, b0, a1, b1 = u0 + fu, v0 + fv, u1 - fu, v1 - fv
        lit_ = sure or r.random() < cfg['glow']
        if not lit_:
            prism(pa, rect(a0, b0, a1, b1), -TH, TH * 0.3, 0, DARK, 0.4)
        else:
            made[3] += 1
            sheet(pa, a0, b0, a1, b1, TH * 0.32, (r.uniform(0.2, 0.8), r.uniform(0.25, 0.75)), 7 if sure else 5, z * 0.96)
        across = (a1 - a0) * pa.lu > (b1 - b0) * pa.lv
        for _ in range(r.randint(3, 7) if not sure else r.randint(20, 32)):
            w, h = (r.uniform(0.1, 0.3), r.uniform(0.18, 0.5)) if not sure else (r.uniform(0.05, 0.2), r.uniform(0.08, 0.34))
            a, b = r.uniform(0.03, 0.97 - w), r.uniform(0.04, 0.96 - h)
            prism(pa, rect(a0 + (a1 - a0) * a, b0 + (b1 - b0) * b, a0 + (a1 - a0) * (a + w), b0 + (b1 - b0) * (b + h)), 0, TH * r.uniform(0.5, 1.6), TH * 0.2, r.choice((DARK, DARK, HULL)), r.uniform(0.7, 1.2))
        for _ in range(r.randint(1, 3)):
            x, k = r.uniform(0.1, 0.86), r.choice((DARK, COPPER, HULL, PAINT))
            q = (a0, b0 + (b1 - b0) * x, a1, b0 + (b1 - b0) * (x + 0.07)) if across else (a0 + (a1 - a0) * x, b0, a0 + (a1 - a0) * (x + 0.07), b1)
            prism(pa, rect(*q), TH * 0.4, TH * 1.3, TH * 0.3, k if k != COPPER or cfg.get('copper') else DARK, 1.15)

    def guts(pa):
        """A bare dark face: machinery bolted over it, and in places a lit hollow between."""
        n = max(1, int(max(pa.lu, pa.lv) / (S * 0.8)))
        across = pa.lu > pa.lv
        for i in range(n):
            if r.random() < 0.3:
                continue
            a, b = (i + 0.06) / n, (i + 0.94) / n
            q = (a, 0.1, b, 0.9) if across else (0.1, a, 0.9, b)
            if not free(pa, *q, None):
                continue
            made[4] += 1
            u0, v0, u1, v1 = q
            if r.random() < cfg['glow'] * 0.7:
                made[3] += 1
                sheet(pa, u0, v0, u1, v1, TH * 0.32, (r.uniform(0.2, 0.8), r.uniform(0.25, 0.75)), 5)
            for _ in range(r.randint(2, 5)):
                w, h = r.uniform(0.1, 0.34), r.uniform(0.2, 0.6)
                x, y = r.uniform(0, 1 - w), r.uniform(0, 1 - h)
                prism(pa, rect(u0 + (u1 - u0) * x, v0 + (v1 - v0) * y, u0 + (u1 - u0) * (x + w), v0 + (v1 - v0) * (y + h)), -TH * 0.2, TH * r.uniform(0.8, 2.0), TH * 0.2, r.choice((DARK, DARK, DARK, HULL)), r.uniform(0.8, 1.4))

    def vent(pa, u0, v0, u1, v1):
        prism(pa, rect(u0, v0, u1, v1), -TH, TH * 0.5, TH * 0.2, DARK, 0.45)
        across = (u1 - u0) * pa.lu > (v1 - v0) * pa.lv
        n = max(3, min(9, int(max((u1 - u0) * pa.lu, (v1 - v0) * pa.lv) / (S * 0.13))))
        for i in range(n):
            a, b = (i + 0.18) / n, (i + 0.62) / n
            q = (u0 + (u1 - u0) * a, v0 + (v1 - v0) * 0.08, u0 + (u1 - u0) * b, v0 + (v1 - v0) * 0.92) if across else (u0 + (u1 - u0) * 0.08, v0 + (v1 - v0) * a, u0 + (u1 - u0) * 0.92, v0 + (v1 - v0) * b)
            prism(pa, rect(*q), 0, TH * 1.4, TH * 0.25, HULL, pa.tint * 0.86)

    def lay(pa, u0, v0, u1, v1, host):
        w, h = (u1 - u0) * pa.lu, (v1 - v0) * pa.lv
        if min(w, h) < S * 0.16:
            return
        g = 0.0011 * S / 0.05
        a0, b0, a1, b1 = u0 + g / pa.lu, v0 + g / pa.lv, u1 - g / pa.lu, v1 - g / pa.lv
        k = r.random() * (1.0 if min(w, h) < S * 0.6 else 1.7)  # (a big spot is seldom left bare)
        if k < cfg['bare'] or not free(pa, a0, b0, a1, b1, host):
            return
        k = r.random()
        if k < cfg['bays'] and min(w, h) > S * 0.34:
            made[1] += 1
            return bay(pa, a0, b0, a1, b1)
        if k < cfg['bays'] + 0.07 and min(w, h) > S * 0.26:
            made[2] += 1
            return vent(pa, a0, b0, a1, b1)
        made[0] += 1
        z = TH * r.choice((0.45, 0.7, 0.7, 1.0, 1.0, 1.5))
        c = min(w, h) * r.choice((0, 0, 0.2, 0.3, 0.42))
        paint = r.random() < cfg['paint'] and w * h < S * S * 1.4
        t = pa.tint * r.uniform(*cfg['tone'])
        prism(pa, rect(a0, b0, a1, b1, pa, c, r.randint(0, 2)), -TH, z, TH * 0.22, PAINT if paint else HULL, 1.0 if paint else t)
        # Something on it now and then: a smaller plate, a hatch, a few boxes, a bar.
        q = r.random()
        if min(w, h) < S * 0.42 or paint:
            return
        U, V = lambda x: a0 + (a1 - a0) * x, lambda x: b0 + (b1 - b0) * x
        if q < 0.2:
            x, y, X, Y = r.uniform(0.1, 0.3), r.uniform(0.1, 0.3), r.uniform(0.6, 0.9), r.uniform(0.6, 0.9)
            prism(pa, rect(U(x), V(y), U(X), V(Y), pa, c * 0.6, r.randint(0, 2)), z * 0.5, z + TH * 0.7, TH * 0.2, HULL, t * r.uniform(0.88, 1.06))
        elif q < 0.42:
            for _ in range(r.randint(2, 5)):
                x, y, X, Y = r.uniform(0.08, 0.8), r.uniform(0.1, 0.75), r.uniform(0.05, 0.16), r.uniform(0.08, 0.2)
                prism(pa, rect(U(x), V(y), U(min(0.94, x + X)), V(min(0.94, y + Y))), z * 0.5, z + TH * r.uniform(0.5, 1.5), TH * 0.2, r.choice((HULL, HULL, DARK)), t * r.uniform(0.7, 1.0))
        elif q < 0.52:
            y = r.uniform(0.2, 0.75)
            prism(pa, rect(U(0.05), V(y), U(0.95), V(y + 0.07)) if w > h else rect(U(y), V(0.05), U(y + 0.07), V(0.95)), z * 0.5, z + TH * 0.6, TH * 0.2, DARK, 1.0)

    def split(pa, u0, v0, u1, v1, host, d=0):
        w, h = (u1 - u0) * pa.lu, (v1 - v0) * pa.lv
        big, small = max(w, h), min(w, h)
        if S * 1.3 < big < S * 2.8 and small > S * 0.55 and r.random() < cfg['bays'] * 0.8 and free(pa, u0, v0, u1, v1, host):
            made[1] += 1  # (now and then a big one, always lit)
            return bay(pa, u0 + 0.05 * (u1 - u0), v0 + 0.08 * (v1 - v0), u1 - 0.05 * (u1 - u0), v1 - 0.08 * (v1 - v0), True)
        if d > 9 or big < S * 0.75 or (big < S * 2.0 and big < small * 2.6 and r.random() < 0.34):
            return lay(pa, u0, v0, u1, v1, host)
        c = r.choice((0.3, 0.38, 0.5, 0.5, 0.62, 0.7))
        if w >= h * r.uniform(0.8, 1.25):
            m = u0 + (u1 - u0) * c
            split(pa, u0, v0, m, v1, host, d + 1); split(pa, m, v0, u1, v1, host, d + 1)
        else:
            m = v0 + (v1 - v0) * c
            split(pa, u0, v0, u1, m, host, d + 1); split(pa, u0, m, u1, v1, host, d + 1)

    for p in me.polygons:
        i = p.index
        if kind[i] not in (HULL, DARK) or bake[i] < 0.5 or p.loop_total != 4 or int(round(part[i])) in skip_parts:
            continue
        P = [verts[v] for v in p.vertices]
        pa = Patch(P, [uvs[li].uv.copy() for li in p.loop_indices], tint[i], part[i])
        if min(pa.lu, pa.lv) < S * (0.5 if kind[i] == HULL else 0.3) or max(pa.lu, pa.lv) < S * 1.1 or pa.n.dot(p.normal) < 0.9:
            continue
        # (a face much narrower at one end is dressed over the part that is wide enough)
        if min((P[1] - P[0]).length, (P[2] - P[3]).length, (P[3] - P[0]).length, (P[2] - P[1]).length) < S * 0.12:
            continue
        if kind[i] == DARK:
            if min(pa.lu, pa.lv) > S * 0.4 and max(pa.lu, pa.lv) > S * 0.8:
                guts(pa)
            continue
        m = 0.0022 * S / 0.05
        split(pa, m / pa.lu, m / pa.lv, 1 - m / pa.lu, 1 - m / pa.lv, i)

    new = bpy.data.meshes.new(ob.name + '_dress')
    bm.faces.ensure_lookup_table()
    tags = [(f[lk], f[lt], f[lp]) for f in bm.faces]
    light = [lo[lum] if f[lk] == GLOW else 1.0 for f in bm.faces for lo in f.loops]
    bm.to_mesh(new); bm.free()
    tris = sum(p.loop_total - 2 for p in new.polygons)
    col = new.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); out = []
    for p in new.polygons:
        k, t, q = tags[p.index]
        for li in p.loop_indices:
            out += [k / 15, min(1.0, t * light[li] / 2), q / part_div, 0.5]  # (half: the game can leave the dressing off)
    col.data.foreach_set('color', out)
    ext = {}
    for p in me.polygons:
        q = int(round(part[p.index])); e = ext.setdefault(q, [1e9, -1e9]); c = p.center
        e[0], e[1] = min(e[0], *c), max(e[1], *c)
    print('SPANS', {q: round(b - a, 2) for q, (a, b) in ext.items()})
    print('DRESS', ob.name, 'plates', made[0], 'bays', made[1], 'lit', made[3], 'vents', made[2], 'guts', made[4], 'tris', tris)
    if not out:
        return
    o2 = bpy.data.objects.new(new.name, new)
    ob.users_collection[0].objects.link(o2)
    bpy.ops.object.select_all(action='DESELECT')
    o2.select_set(True); ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.join()
