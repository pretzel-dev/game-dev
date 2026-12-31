"""Bodies from MakeHuman (CC0), dressed in clothes cut from its own helper surfaces. Metres, y up, facing +z."""
import numpy as np, json, gzip, os
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from mocap import BONES
D = os.environ.get('MPFB', '/home/user/makehumancommunity/mpfb2/src/mpfb/data/')
SKIN, CLOTH, HOSE, HEAD, LEATHER, HAIR, LINEN, EYE = range(8)
def base():
    V, F, G, cur = [], [], [], None
    for l in open(D + '3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): cur = l.split()[1]
        elif l.startswith('f '): F.append([int(t.split('/')[0]) - 1 for t in l.split()[1:]]); G.append(cur)
    return np.array(V), np.array([f if len(f) == 4 else f + [f[-1]] for f in F]), np.array(G)
def target(name):
    T = np.zeros((19158, 3))
    for l in gzip.open(D + f'targets/macrodetails/{name}.target.gz', 'rt'):
        a = l.split()
        if len(a) == 4 and a[0].isdigit(): T[int(a[0])] = [float(x) for x in a[1:]]
    return T
V0, F0, G0 = base(); OF = {g: np.unique(F0[G0 == g]) for g in np.unique(G0)}
RIG = json.load(open(D + 'rigs/standard/rig.cmu_mb.json')); WT = json.load(open(D + 'rigs/standard/weights.cmu_mb.json'))['weights']
INTO = {'LHipJoint': 'Hips', 'RHipJoint': 'Hips', 'Neck1': 'Neck', **{s + b: l + 'Hand' for s, l in (('L', 'Left'), ('R', 'Right')) for b in ('Thumb',)}, **{l + b: l + 'Hand' for l in ('Left', 'Right') for b in ('FingerBase', 'HandFinger1')}}
W0 = np.zeros((19158, len(BONES))); WF = {}
for b, l in WT.items():
    a = np.array(l); W0[a[:, 0].astype(int), BONES.index(INTO.get(b, b))] += a[:, 1]
    if 'Finger' in b or 'Thumb' in b: w = np.zeros(19158); w[a[:, 0].astype(int)] = a[:, 1]; WF[b] = w
W0 /= W0.sum(1, keepdims=True)
def axis(a, d): a = a / np.linalg.norm(a); K = np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]); return np.eye(3) + np.sin(d)*K + (1 - np.cos(d))*K @ K
def make(sex, kid=0, muscle=.35):
    def mix(age, m='average', w='average'): return target(f'universal-{sex}-{age}-{m}muscle-{w}weight')
    def at(age): return target(f'caucasian-{sex}-{age}') + (1 - muscle)*mix(age) + muscle*mix(age, 'max')
    full = at('young'); V = V0 + (full if not kid else kid*at('child') + (1 - kid)*full)
    stout = mix('young', 'average', 'max') - mix('young'); old = at('old') - full
    J = {b: V[OF[r['head']['cube_name']]].mean(0) if r['head'].get('cube_name') else V0[:1].mean(0) for b, r in RIG.items()}
    # let the hands hang half closed, not splayed
    for s, l, k in (('L', 'Left', 1), ('R', 'Right', -1)):
        ax = np.cross(J[l+'HandFinger1'] - J[l+'Hand'], np.array([0, 0, 1.])); kn = J[l+'FingerBase']; out = J[l+'Hand'] - J[l+'ForeArm']; side = np.cross(out, [0, 0, 1.])
        for b, d in ((l+'FingerBase', .28), (l+'HandFinger1', .75)):
            w = WF[b][:, None] + (WF[l+'HandFinger1'][:, None] if b.endswith('Base') else 0); V = V + w*((V - J[b]) @ axis(np.array([0, 0, 1.])*k*-1, d).T + J[b] - V)
    low = V[OF['body'], 1].min(); m = lambda P: (P - [0, low, 0])*.1
    return dict(V=m(V), J={b: m(p) for b, p in J.items()}, stout=stout*.1, old=old*.1, sex=sex, kid=kid)
def normals(V, F):
    N = np.zeros_like(V); n = np.cross(V[F[:, 2]] - V[F[:, 0]], V[F[:, 3]] - V[F[:, 1]])
    for k in range(4): np.add.at(N, F[:, k], n)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
def pick(b, group, keep, slot, off=0, relax=0):
    """Part of one MakeHuman surface: where keep(x, y, z) is above 0, cut cleanly along 0, pushed out along the normal."""
    V = b['V']; F = F0[G0 == group] if isinstance(group, str) else F0[np.isin(G0, group)]; N = normals(V, F); d = keep(V[:, 0], V[:, 1], V[:, 2]); F = F[(d[F] > -.03).any(1)]; u, i = np.unique(F, return_inverse=True); F = i.reshape(-1, 4); P = V[u].copy()
    for _ in range(relax): P = smooth(P, F)
    o = off(P) if callable(off) else np.full(len(P), off); P = P + N[u]*o[:, None]
    return cut(dict(P=P, F=F, W=W0[u], S=b['stout'][u], O=b['old'][u], slot=np.full(len(u), slot), red=np.zeros(len(u)), beard=np.zeros(len(u))), d[u])
def cut(m, d):
    T = np.concatenate([m['F'][:, [0, 1, 2]], m['F'][:, [0, 2, 3]]]); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; keys = ('P', 'W', 'S', 'O', 'slot', 'red', 'beard'); new = {k: [] for k in keys}; mid = {}; n = len(d); F = []
    def e(a, b):
        k = (min(a, b), max(a, b))
        if k not in mid:
            a, b = k; t = d[a]/(d[a] - d[b]); mid[k] = n + len(mid)
            for q in keys: new[q].append(m[q][a]*(1 - t) + m[q][b]*t if q != 'slot' else m[q][a])
        return mid[k]
    for t in T.tolist():
        i = [d[v] > 0 for v in t]; c = sum(i)
        if c == 3: F.append(t)
        elif c == 1: k = i.index(True); a, b, c_ = t[k], t[(k+1) % 3], t[(k+2) % 3]; F.append([a, e(a, b), e(a, c_)])
        elif c == 2: k = i.index(False); a, b, c_ = t[k], t[(k+1) % 3], t[(k+2) % 3]; x, y = e(a, b), e(a, c_); F += [[x, b, c_], [x, c_, y]]
    o = {k: np.concatenate([m[k], np.array(new[k])]) if mid else m[k] for k in keys}; F = np.array(F); u, i = np.unique(F, return_inverse=True); F = i.reshape(-1, 3); o = {k: v[u] for k, v in o.items()}; o['F'] = np.concatenate([F, F[:, 2:]], 1); return o
mn = lambda *a: np.minimum.reduce(a)
def smooth(P, F, k=.5):
    A = np.zeros_like(P); n = np.zeros(len(P))
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 0)): np.add.at(A, F[:, a], P[F[:, b]]); np.add.at(A, F[:, b], P[F[:, a]]); np.add.at(n, F[:, a], 1); np.add.at(n, F[:, b], 1)
    e = {};
    return P + k*(A / np.maximum(n, 1)[:, None] - P)
def near(b, P, slot, group=('body',), stiff=None):
    """Bone weights and body-shape changes for a made shape, taken from the closest skin."""
    F = F0[np.isin(G0, group)]; T = BVHTree.FromPolygons([tuple(v) for v in b['V']], [tuple(f) if f[2] != f[3] else tuple(f[:3]) for f in F.tolist()]); W, S, O = [], [], []
    for p in P:
        q, _, i, _ = T.find_nearest(Vector(p)); f = F[i]; w = 1/(np.linalg.norm(b['V'][f] - np.array(q), axis=1) + 1e-4); w /= w.sum(); W.append(w @ W0[f]); S.append(w @ b['stout'][f]); O.append(w @ b['old'][f])
    W = np.array(W)
    if stiff is not None: W[:] = 0; W[:, BONES.index(stiff)] = 1
    n = len(P); return dict(P=np.array(P), W=W, S=np.array(S), O=np.array(O)*0, slot=np.full(n, slot), red=np.zeros(n), beard=np.zeros(n))
def grid(rows, cols, wrap=False): return np.array([[r*cols + c, (r + 1)*cols + c, (r + 1)*cols + (c + 1) % cols, r*cols + (c + 1) % cols] for r in range(rows - 1) for c in range(cols if wrap else cols - 1)])
def face(b):
    V = b['V']; e = V[OF['helper-l-eye']].mean(0); H = V[OF['body']]; top = H[:, 1].max(); s = H[(np.abs(H[:, 1] - e[1]) < .01) & (np.abs(H[:, 0]) < .03)]; back = s[:, 2].min(); return dict(eye=e, top=top, c=np.array([0, e[1] + .03, (back + e[2])/2]), back=back)
def shell(b, slot, thick, open_at, last, rows=13, cols=30, drape=None, ears=True):
    """A cap over the skull, found by looking in at the head from all round. open_at(v): half-angle left free for the face; last: how far down it goes."""
    f = face(b); c = f['c']; T = BVHTree.FromPolygons([tuple(v) for v in b['V']], [tuple(q) for q in F0[G0 == 'body'].tolist()]); az = np.linspace(0, 2*np.pi, 73)[:-1]; pol = np.concatenate([np.linspace(0, .98, 6), np.linspace(1.02, 1.5, 15), np.linspace(1.6, last, 6)]); rows = len(pol); Rr = np.zeros((rows, 72))
    for i, p in enumerate(pol):
        for j, a in enumerate(az):
            d = np.array([np.sin(p)*np.sin(a), np.cos(p), np.sin(p)*np.cos(a)]); h = T.ray_cast(Vector(c + d*.4), Vector(-d)); Rr[i, j] = np.linalg.norm(np.array(h[0]) - c) if h[0] else .1
    q = Rr.copy()
    if not ears: q = np.minimum(q, np.median(np.stack([np.roll(q, k, 1) for k in range(-7, 8)]), 0) + .002)
    for _ in range(3): q = (np.roll(q, 1, 1) + np.roll(q, -1, 1) + 2*q)/4; q[1:-1] = (q[:-2] + q[2:] + 2*q[1:-1])/4
    P = []
    for i, p in enumerate(pol):
        o = open_at(p); a = np.linspace(o, 2*np.pi - o, cols); r = np.interp(a, np.append(az, 2*np.pi), np.append(q[i], q[i, 0])) + (thick(p, a) if callable(thick) else thick); P += [c + r0*np.array([np.sin(p)*np.sin(t), np.cos(p), np.sin(p)*np.cos(t)]) for r0, t in zip(r, a)]
    P = np.array(P); g = grid(rows, cols); m = near(b, P, slot, stiff='Head'); m['S'] *= 0; m['F'] = g[:, ::-1].copy() if False else g; return m
def lathe(b, prof, slot, bone, at, n=20, squash=1.0, tilt=0):
    P = np.array([[r*np.sin(t), y, r*np.cos(t)*squash] for r, y in prof for t in np.linspace(0, 2*np.pi, n + 1)[:-1]]) @ axis(np.array([1., 0, 0]), tilt).T + at; m = near(b, P, slot, stiff=bone); m['S'] *= 0; m['F'] = grid(len(prof), n, True); return m
def join(*parts):
    o = {}; k = 0; F = []
    for p in parts: F.append(p['F'] + k); k += len(p['P'])
    for a in ('P', 'W', 'S', 'O', 'slot', 'red', 'beard'): o[a] = np.concatenate([p[a] for p in parts])
    o['F'] = np.concatenate(F); return o
# --- the skin that shows ---------------------------------------------------------------------------------
def head(b):
    J, V = b['J'], b['V']; collar = J['Neck'][1] - .035; f = face(b); hx = abs(J['LeftHand'][0]); wrist = lambda x, y: np.abs(x) - hx + .035
    m = pick(b, 'body', lambda x, y, z: mn(y - collar, .14 - np.abs(x)), SKIN); P = m['P']; e = f['eye']; k = (f['top'] - e[1])/.12
    x, y, z = np.abs(P[:, 0]), (P[:, 1] - e[1])/k, P[:, 2]; front = z > f['c'][2] + .03
    m['red'] = np.where(front, .9*np.exp(-((x/.02)**2 + ((y + .069)/.007)**2)) + .4*np.exp(-(((x - .04)/.02)**2 + ((y + .035)/.02)**2)) + .35*np.exp(-((x/.012)**2 + ((y + .035)/.016)**2)), 0) + .3*(x > .066)*(np.abs(y + .01) < .035)
    brow = front & (np.abs(y - .021 + .1*np.maximum(x - .035, 0)) < .0052) & (x > .012) & (x < .052); m['slot'][brow] = HAIR
    if b['sex'] == 'male' and not b['kid']: jaw = np.clip((-.040 - y)/.018, 0, 1)*np.clip((y + .15)/.03, 0, 1)*(z > f['c'][2] - .012) + np.clip((x - .052)/.008, 0, 1)*(np.abs(y + .03) < .035)*(z > f['c'][2] - .0)*(z < f['c'][2] + .05); lip = np.exp(-((x/.024)**2 + ((y + .069)/.0085)**2)*1.2); m['beard'] = np.clip(jaw*(1 - 1.4*lip), 0, 1)
    eyes = pick(b, ['helper-l-eye', 'helper-r-eye'], lambda x, y, z: z + 9, EYE); ex = np.abs(eyes['P'][:, 0]) - e[0]; eyes['red'] = np.clip(2.6 - np.hypot(ex, eyes['P'][:, 1] - e[1])/.0036, 0, 1)*(eyes['P'][:, 2] > e[2])
    hands = pick(b, 'body', lambda x, y, z: wrist(x, y), SKIN); hands['red'] += .12
    return m, eyes, hands
def legs(b, top, slot=HOSE):
    J = b['J']; h = J['LeftUpLeg'][1]; hose = pick(b, 'helper-tights', lambda x, y, z: mn(top - y, y - .075, h*.4 - np.abs(x)), slot, .004); an = J['LeftFoot'][1]
    shoe = pick(b, 'helper-tights', lambda x, y, z: mn(an + .055 - y, .4 - np.abs(x)), LEATHER, lambda P: .007 + .006*(P[:, 1] > an + .02) + .004*(P[:, 1] < .02), relax=1); return hose, shoe
def folds(P, b, top, bottom, n, amp, seed=0):
    t = np.clip((top - P[:, 1])/(top - bottom), 0, 1); c = P[:, [0, 2]].mean(0); d = P[:, [0, 2]] - c; r = np.linalg.norm(d, axis=1, keepdims=True); a = np.arctan2(d[:, 0], d[:, 1]); w = amp*t**1.1*(np.sin(n*a + seed + 1.5*np.sin(2*a + seed)) + .5*np.sin((n*2 - 3)*a + 2 + seed)); P = P.copy(); P[:, [0, 2]] += d/r*(w[:, None]); return P
def tunic(b, hem, loose=.017, sleeve=1.0, slot=CLOTH, n=9, amp=.012, flare=0, wide=0, belt=True, apron=False):
    J = b['J']; waist = J['LowerBack'][1] + .035; hip = J['LeftUpLeg'][1]; hx, sx = abs(J['LeftHand'][0]), abs(J['LeftArm'][0]); ends = sx + (hx - sx)*sleeve - .012; neck = J['Neck'][1] + .012
    def off(P): x = np.abs(P[:, 0]); s = np.clip((x - sx)/(hx - sx), 0, 1); return np.where(x < sx, loose*(.35 + .65*np.clip((P[:, 1] - waist - .01)/.09, 0, 1)), loose*.35 + .003) + .004*np.sin(s*17 + P[:, 2]*40)*(x > sx) + wide*np.clip((s - .45)/.55, 0, 1)**1.5 - 0
    up = pick(b, 'helper-tights', lambda x, y, z: mn(np.maximum(y - waist + .03, np.abs(x) - sx - .06), neck - .03*np.clip(z*8, -.3, 1) - y, ends - np.abs(x)), slot, off, relax=6)
    sk = pick(b, 'helper-skirt', lambda x, y, z: mn(y - hem, waist + .035 - y), slot, lambda P: -.008 + (loose + .008)*np.clip((waist + .02 - P[:, 1])/.14, 0, 1) + flare*np.clip((waist - P[:, 1])/(waist - hem), 0, 1)); sk['P'] = folds(sk['P'], b, waist, hem, n, amp); out = [up, sk]
    if belt: be = pick(b, 'helper-skirt', lambda x, y, z: mn(y - waist + .02, waist + .02 - y), LEATHER, .009); out.append(be)
    if apron:
        ap = pick(b, 'helper-skirt', lambda x, y, z: mn(y - hem - .14, waist + .012 - y, z, .15 - np.abs(x)), LINEN, lambda P: .017 + loose*np.clip((waist + .02 - P[:, 1])/.14, 0, 1) + flare*np.clip((waist - P[:, 1])/(waist - hem), 0, 1)); ap['P'] = folds(ap['P'], b, waist, hem, n, amp*.6); out.append(ap)
    return out
# --- what goes on the head ---------------------------------------------------------------------------------
def hats(b):
    f = face(b); fem = b['sex'] == 'female'; J = b['J']; o = {}; s = (f['top'] - f['eye'][1])/.12; ramp = lambda p, pts: float(np.interp(p, *zip(*pts))); arc = lambda a, w, o: [(0, 0), (a, 0.001)] + [(a + w*(1 - np.cos(t)), o*np.sin(t)) for t in np.linspace(.25, 1.57, 7)]; HL = arc(1.13, .24, .84)
    o['hair'] = join(shell(b, HAIR, lambda p, a: .007 + .004*np.sin(a*9 + 3*np.sin(p*5)) + .008*np.clip(p - 1.5, 0, 1), lambda p: ramp(p, HL + [(1.5, 1.12), (2.1, 1.75), (2.3, 2.0)]), 2.2, rows=20, ears=False))
    coif = shell(b, HEAD, .010, lambda p: ramp(p, arc(1.09, .3, .97) + [(1.7, 1.02), (2.3, 1.0)]), 2.15, rows=20); o['coif'] = coif
    def cape(x, y, z): return mn(y - J['Spine1'][1] - .08 + .25*np.maximum(np.abs(x) - .1, 0), abs(J['LeftArm'][0]) + .05 - np.abs(x), J['Neck'][1] + .05 - y)
    shoulders = pick(b, 'helper-tights', cape, HEAD, lambda P: .026 + .012*np.clip((J['Neck'][1] - P[:, 1])/.12, 0, 1), relax=2); neck = lathe(b, [(.105, -.03), (.088, .0), (.082, .035), (.088, .07)], HEAD, None, J['Neck'] + [0, .012, .012], 18)
    hood = shell(b, HEAD, lambda p, a: .016 + .012*np.exp(-((a - np.pi)/.9)**2)*np.clip(p - .8, 0, 1), lambda p: ramp(p, arc(1.02, .4, .86) + [(1.8, .92), (2.4, .62), (2.6, .3)]), 2.5, rows=22); o['hood'] = join(hood, neck, shoulders)
    straw = lathe(b, [(.235*1, -.035), (.17, -.012), (.115, .0), (.108, .03), (.098, .068), (.06, .088), (.001, .093)], HEAD, 'Head', f['c'] + [0, .045*s, 0], 24, 1.12, -.08); under = shell(b, HAIR, .006, lambda p: ramp(p, HL + [(1.5, 1.12), (2.3, 1.9)]), 2.1, rows=18, ears=False); straw2 = lathe(b, [(.115, -.003), (.17, -.015), (.235, -.038)], HEAD, 'Head', f['c'] + [0, .045*s, 0], 24, 1.12, -.08); o['straw'] = join(under, straw, straw2)
    veil = shell(b, HEAD, lambda p, a: .013 + .03*np.clip(p - 1.4, 0, 1)*(1 + .25*np.sin(a*8)), lambda p: ramp(p, arc(1.07, .33, 1.0) + [(1.8, 1.05), (2.4, .95)]), 2.0, rows=18); cols = 30; last = veil['P'][-cols:]; fall = []
    for k in range(1, 6): t = k/5; q = last.copy(); d = q[:, [0, 2]] - f['c'][[0, 2]]; r = np.linalg.norm(d, axis=1, keepdims=True); q[:, [0, 2]] += d/r*(.03*t + .012*t*np.sin(np.arange(cols)*1.35)[:, None]) + [0, -.028*t]; q[:, 1] -= .20*t*s; fall.append(q)
    fp = np.concatenate([last] + fall); fm = near(b, fp, HEAD); h = np.repeat(np.linspace(1, .15, 6), cols)[:, None]; hw = np.zeros_like(fm['W']); hw[:, BONES.index('Head')] = 1; fm['W'] = h*hw + (1 - h)*fm['W']; fm['S'] *= 0; fm['F'] = grid(6, cols); o['veil'] = join(veil, fm)
    long = pick(b, 'helper-hair', lambda x, y, z: mn(y - J['Spine1'][1] - .02, np.maximum(f['c'][2] + .03 - z, y - f['eye'][1] - .05)), HAIR, .004); o['long'] = join(shell(b, HAIR, .009, lambda p: ramp(p, HL + [(1.7, 1.3), (2.3, 1.6)]), 2.2, rows=20, ears=True), long)
    return o
