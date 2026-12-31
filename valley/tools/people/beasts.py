"""Horse, ox, sheep and dog: smooth shapes grown over a skeleton, with walks worked out hoof by hoof. python3 beasts.py <folder>"""
import sys, os, json, numpy as np; from skimage.measure import marching_cubes
LEG = ['arm', 'fore', 'cannon', 'foot']; BONES = ['body', 'neck1', 'neck2', 'head', 'tail'] + [l + p for l in ('LF', 'RF', 'LH', 'RH') for p in LEG]; IX = {b: i for i, b in enumerate(BONES)}
COAT, DARK, PALE, HAIR, EYE = 1, 2, 3, 5, 7
# joints in metres: x is across, y up, z forward. Legs are given for one side: shoulder, elbow, knee, fetlock, hoof; hip, stifle, hock, fetlock, hoof
KIND = {
 'horse': dict(neck=[(0,1.24,.55),(0,1.52,.80),(0,1.84,1.0)], muzzle=(0,1.50,1.38), f=[(.13,1.18,.46),(.16,.92,.40),(.15,.52,.45),(.15,.16,.43),(.15,.0,.50)], h=[(.12,1.22,-.50),(.16,.88,-.38),(.14,.55,-.70),(.14,.17,-.66),(.14,.0,-.60)], tail=[(0,1.33,-.80),(0,.62,-.92)], stride=1.75, lift=.12, graze=1.0, vox=.02, slot=DARK),
 'ox':    dict(neck=[(0,1.14,.62),(0,1.20,.90),(0,1.26,1.14)], muzzle=(0,.96,1.46), f=[(.17,1.02,.52),(.20,.76,.46),(.18,.42,.50),(.18,.13,.48),(.18,.0,.53)], h=[(.16,1.12,-.58),(.21,.80,-.46),(.18,.48,-.76),(.18,.14,-.72),(.18,.0,-.67)], tail=[(0,1.24,-.86),(0,.55,-.93)], stride=1.35, lift=.09, graze=1.0, vox=.022, slot=COAT),
 'sheep': dict(neck=[(0,.62,.28),(0,.72,.40),(0,.82,.50)], muzzle=(0,.70,.68), f=[(.08,.52,.24),(.09,.38,.22),(.085,.20,.24),(.085,.06,.23),(.085,.0,.25)], h=[(.08,.54,-.26),(.10,.39,-.20),(.09,.23,-.32),(.09,.065,-.30),(.09,.0,-.28)], tail=[(0,.58,-.42),(0,.36,-.45)], stride=.72, lift=.05, graze=1.0, vox=.011, slot=DARK),
 'dog':   dict(neck=[(0,.50,.22),(0,.59,.30),(0,.68,.36)], muzzle=(0,.61,.56), f=[(.06,.46,.19),(.075,.34,.15),(.07,.17,.18),(.07,.045,.17),(.07,.0,.20)], h=[(.06,.46,-.22),(.08,.33,-.15),(.07,.17,-.30),(.07,.045,-.27),(.07,.0,-.24)], tail=[(0,.49,-.30),(0,.55,-.55)], stride=.95, lift=.06, graze=.0, vox=.009, slot=COAT)}
def shape(k, K):
    P = []; A = lambda *a: np.array(a, float); add = lambda bone, a, b, ra, rb, slot=COAT, k_=None, sx=1: P.append((bone, np.array(a, float), np.array(b, float), ra, rb, slot, k_, sx)); n0, n1, n2 = map(np.array, K['neck']); mz = np.array(K['muzzle']); s = {'horse': 1, 'ox': 1.12, 'sheep': .47, 'dog': .36}[k]; d = lambda a, b, t: np.array(a)*(1 - t) + np.array(b)*t
    if k == 'horse': add('body', (0,1.17,.40), (0,1.13,-.30), .265, .285, sx=.92); add('body', (0,1.13,.56), (0,1.2,.40), .20, .22); add('body', (0,1.22,-.42), (0,1.20,-.60), .27, .225, sx=.95); add('body', (0,1.40,.36), (0,1.36,-.35), .085, .10); add('neck1', n0 + A(0,-.03,-.04), n1, .215, .15, sx=.72); add('neck2', n1, n2 + A(0,-.04,0), .15, .105, sx=.75); add('neck1', A(0,1.42,.46), n1 + A(0,.10,-.06), .09, .07, sx=.6); add('neck2', n1 + A(0,.10,-.06), n2 + A(0,.02,-.06), .07, .06, sx=.6)
    if k == 'ox': add('body', (0,1.05,.45), (0,.98,-.30), .335, .37, sx=.9); add('body', (0,1.0,.60), (0,.9,.5), .24, .26); add('body', (0,1.12,-.45), (0,1.10,-.66), .31, .24, sx=.98); add('body', (0,1.38,.42), (0,1.30,-.6), .11, .10); add('neck1', n0, n1, .25, .20, sx=.68); add('neck2', n1, n2, .20, .15, sx=.72); add('neck1', n0 + A(0,-.24,.02), n1 + A(0,-.20,.02), .06, .05, sx=.5); add('neck2', n1 + A(0,-.20,.02), n2 + A(0,-.16,.02), .05, .03, sx=.5)
    if k == 'sheep': add('body', (0,.62,.20), (0,.60,-.22), .205, .225, sx=.95); add('body', (0,.62,-.22), (0,.60,-.30), .21, .17); add('neck1', n0, n1, .13, .11); add('neck2', n1, n2, .11, .085)
    if k == 'dog': add('body', (0,.46,.16), (0,.47,.0), .115, .10, sx=.82); add('body', (0,.47,.0), (0,.49,-.18), .095, .075, sx=.85); add('body', (0,.48,-.18), (0,.47,-.24), .08, .07); add('neck1', n0, n1, .085, .065); add('neck2', n1, n2, .065, .06)
    # head: brow, long face, jaw, muzzle, ears, eyes
    hd = PALE if False else (DARK if k == 'sheep' else COAT); L = np.linalg.norm(mz - n2); w = {'horse': (.105, .075, .058), 'ox': (.135, .10, .085), 'sheep': (.072, .055, .042), 'dog': (.066, .042, .028)}[k]; f = (mz - n2)/L; up = np.array([0, f[2], -f[1]])
    add('head', n2, d(n2, mz, .55), w[0], w[1], hd, sx=.78); add('head', d(n2, mz, .55), mz, w[1], w[2], hd, sx=.85); add('head', n2 - up*w[0]*.5 + f*L*.08, d(n2, mz, .6) - up*w[1]*.35, w[0]*.85, w[1]*.7, hd, sx=.6); add('head', mz - f*(.005 if k in ('horse', 'dog') else .03)*s, mz + f*.012*s, w[2]*(.9 if k in ('horse', 'dog') else 1.02), w[2]*.98, DARK if k != 'ox' else PALE, sx=.95)
    for q in (1, -1):
        e = n2 + up*w[0]*(.7 if k in ('horse', 'dog') else .45) - f*L*.05; o = {'horse': A(.075,.0,0), 'ox': A(.23,0,0), 'sheep': A(.13,0,0), 'dog': A(.055,.0,0)}[k]*A(q,1,1); g = up*{'horse': .13, 'ox': -.03, 'sheep': -.02, 'dog': .075}[k]; add('head', e + o*.55, e + o + g, .034*s + .006, .012*s + .003, hd, .006)
        add('head', d(n2, mz, .27) + A(q*w[0]*.70, 0, 0) + up*w[0]*.35, d(n2, mz, .27) + A(q*w[0]*.70, 0, 0) + up*w[0]*.35, .021*s + .005, .021*s + .005, EYE, .001)
        if k == 'ox': t = n2 + up*.10; add('head', t + A(q*.10,0,0), t + A(q*.27,.05,.06), .036, .027, PALE, .004); add('head', t + A(q*.27,.05,.06), t + A(q*.33,.20,.10), .027, .008, PALE, .004)
        r = {'horse': ((.15,.10,.066,.043,.036), (.21,.15,.066,.042,.037)), 'ox': ((.19,.12,.075,.052,.045), (.25,.18,.08,.05,.045)), 'sheep': ((.08,.055,.032,.02,.018), (.10,.07,.034,.021,.018)), 'dog': ((.07,.042,.026,.018,.017), (.08,.055,.028,.017,.017))}[k]
        for j, (side, js, rr) in enumerate((('F', K['f'], r[0]), ('H', K['h'], r[1]))):
            J = [np.array(p)*A(q,1,1) for p in js]; l = ('L' if q > 0 else 'R') + side; lo = K['slot']; flat = .72 if j == 0 else .7
            add(l+'arm', J[0], J[1], rr[0], rr[1], COAT, sx=flat); add(l+'fore', J[1], J[2], rr[1]*.92, rr[2]*.82, COAT if k != 'sheep' else DARK, sx=.85); add(l+'fore', J[2] + A(0,.012*s,0), J[2] - A(0,.012*s,0), rr[2]*.88, rr[2]*.86, lo); add(l+'cannon', J[2], J[3], rr[3]*.9, rr[3]*.8, lo); add(l+'cannon', J[3], J[3], rr[4], rr[4], lo); hoof = {'horse': .062, 'ox': .066, 'sheep': .027, 'dog': .026}[k]; add(l+'foot', J[3], J[4] + A(0,hoof*.9,-.01*s), rr[4]*.9, hoof*.8, lo); add(l+'foot', J[4] + A(0,hoof*.45,-.01*s), J[4] + A(0,hoof*.3,.012*s), hoof*.95, hoof, DARK, .01)
    t0, t1 = map(np.array, K['tail'])
    if k == 'horse':
        add('tail', t0 + A(0,.02,.05), d(t0, t1, .3), .035, .05, HAIR, .012, .7); add('tail', d(t0, t1, .3), t1, .06, .03, HAIR, .02, .7)
        for i in range(9): a = d(A(0,1.50,.50), n1 + A(0,.17,-.10), i/4) if i < 5 else d(n1 + A(0,.17,-.10), n2 + A(0,.10,-.08), (i - 4)/4); add('neck1' if i < 4 else 'neck2', a, a + A(.075,-.13,-.02), .034, .022, HAIR, .02)
        add('head', n2 + up*.09, d(n2, mz, .22) + up*.10, .03, .012, HAIR, .01)
    elif k == 'ox': add('tail', t0, d(t0, t1, .75), .035, .014, COAT, .02); add('tail', d(t0, t1, .75), t1, .02, .034, DARK, .01)
    elif k == 'sheep': add('tail', t0, t1, .045, .035, COAT, .02)
    else: add('tail', t0, d(t0, t1, .5), .022, .024, COAT, .02); add('tail', d(t0, t1, .5), t1 + A(0,.1,0), .024, .01, COAT, .02)
    return P, s
def field(P, X, s, wool=0):
    D, base = np.full(len(X), 9.), .045*s; each = []
    for bone, a, b, ra, rb, slot, kk, sx in P:
        q = X.copy(); mid = (a[0] + b[0])/2; q[:, 0] = mid + (q[:, 0] - mid)/sx; v = b - a; l = v @ v; t = np.clip((q - a) @ v/l, 0, 1) if l > 1e-9 else np.zeros(len(q)); d = (np.linalg.norm(q - a - t[:, None]*v, axis=1) - (ra + (rb - ra)*t))*(.5 + .5*sx); each.append(d); k = kk or base; h = np.clip(.5 + .5*(D - d)/k, 0, 1); D = D*(1 - h) + d*h - k*h*(1 - h)
    if wool: n = sum(np.sin(X @ f + p) for f, p in zip(np.random.default_rng(2).normal(size=(9, 3))*75, range(9)))/9; coat = np.min([d for d, p in zip(each, P) if p[5] == COAT], 0); D = D - wool*np.clip(1.2 - np.abs(coat)/.03, 0, 1)*(.6 + 1.6*n)
    return D, np.array(each)
def mesh(k, K, extra=None):
    P, s = extra or shape(k, K); pts = np.concatenate([[p[1] for p in P], [p[2] for p in P]]); pad = .12 if k == 'dog' else .42*max(s, .55); lo, hi = pts.min(0) - pad, pts.max(0) + pad; vx = K['vox']; ax = [np.arange(l, h, vx) for l, h in zip(lo, hi)]; X = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); wool = .016 if k == 'sheep' and not extra else 0; D = np.concatenate([field(P, X[i:i+200000], s, wool)[0] for i in range(0, len(X), 200000)])
    V, F, _, _ = marching_cubes(D.reshape([len(a) for a in ax]), 0, spacing=(vx,)*3); V += lo; F = F[:, ::-1]; e = .3*vx
    for _ in range(2):
        g = np.stack([field(P, V + np.eye(3)[i]*e, s, wool)[0] - field(P, V - np.eye(3)[i]*e, s, wool)[0] for i in range(3)], 1)/(2*e); d0, each = field(P, V, s, wool); V = V - (d0/np.maximum((g**2).sum(1), .2))[:, None]*g
    N = g/np.linalg.norm(g, axis=1, keepdims=True); a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
    if (np.einsum('ij,ij->i', np.cross(b - a, c - a), N[F[:, 0]])).mean() < 0: F = F[:, ::-1]
    W = np.zeros((len(V), len(BONES))); soft = np.exp(-np.maximum(each - each.min(0), 0)/(.028*s))
    for i, p in enumerate(P): W[:, IX[p[0]]] = np.maximum(W[:, IX[p[0]]], soft[i])
    W /= W.sum(1, keepdims=True); slot = np.array([p[5] for p in P])[each.argmin(0)]; ao = np.clip(field(P, V + N*.09*s, s)[0]/(.09*s), 0, 1)*.5 + np.clip(field(P, V + N*.25*s, s)[0]/(.25*s), 0, 1)*.5; ao = np.clip(ao*1.15, .25, 1)*np.clip(.72 + .28*(N[:, 1] + 1), 0, 1); return V, F, N, W, slot, ao
def chain(K, side): return [np.array(p)[1:] for p in K[side]]
def solve(J, target, bias):
    """Bend shoulder, elbow and knee so the fetlock lands on target, staying close to the way the leg stands (plus bias)."""
    seg = [J[i+1] - J[i] for i in range(3)]; th = np.array(bias, float); want = th.copy()
    R = lambda t, v: np.array([v[0]*np.cos(t) - v[1]*np.sin(t), v[0]*np.sin(t) + v[1]*np.cos(t)])
    for _ in range(60):
        c = np.cumsum(th); p = [J[0]];
        for i in range(3): p.append(p[-1] + R(c[i], seg[i]))
        e = target - p[3]; Jm = np.stack([[-(p[3] - p[i])[1], (p[3] - p[i])[0]] for i in range(3)], 1); th = th + Jm.T @ np.linalg.solve(Jm @ Jm.T + 1e-4*np.eye(2)*np.abs(J[0][0]), e)*.7 + .04*(want - th)*(np.linalg.norm(e) < .02)
    return np.cumsum(th), p
def rx(t): c, s = np.cos(t), np.sin(t); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def moves(k, K):
    """Every bone of every frame: 'walk', 'stand' and 'graze'. Angles turn about x, in the (y, z) plane."""
    out, clips, row = [], {}, 0; n0, n1, n2 = map(np.array, K['neck']); s = K['f'][0][1]/1.18; H = K['stride']
    beat = {'LH': 0, 'LF': .25, 'RH': .5, 'RF': .75} if k != 'dog' else {'LH': 0, 'RF': .04, 'RH': .5, 'LF': .54}
    for name, n, sec in (('walk', 28, 0), ('stand', 60, 6), ('graze', 72, 7.2)):
        for f in range(n):
            t = f/n; w = 2*np.pi*t; G = {}; walk = name == 'walk'; dy = -.012*s*np.cos(2*w + .6) - .012*s if walk else -.004*s; tilt = .012*np.sin(2*w) if walk else 0; B0 = np.array([0, K['h'][0][1], 0]); Rb = rx(tilt); body = lambda p: Rb @ (np.array(p) - B0) + B0 + [0, dy, 0]; G['body'] = (Rb, body([0, 0, 0]))
            if walk: a = [.10 + .05*np.cos(2*w + .9), .06 + .04*np.cos(2*w + .5), -.05 - .04*np.cos(2*w + .2)]
            elif name == 'stand': a = [.04*np.sin(w), .05*np.sin(w + 1), .06*np.sin(2*w)]
            else:
                j = np.array(K['muzzle']); best = None; goal = .035*s
                for q in np.linspace(.2, 2.6, 60):
                    P = [n1 - n0, n2 - n1, j - n2]; A_ = [q*.84, q, q*.88]; y = n0[1] + sum((rx(x) @ v)[1] for x, v in zip(A_, P))
                    if best is None or abs(y - goal) < best[0]: best = (abs(y - goal), A_)
                a = [best[1][0] + .03*np.sin(w), best[1][1] - best[1][0] + .03*np.sin(w + .7), best[1][2] - best[1][1] + .035*np.sin(6*w)]
            c = np.cumsum(a) + tilt; p = body(n0); yaw = (.10*np.sin(w) if name == 'graze' else .22*np.sin(w)*(1 if name == 'stand' else 0)); 
            for b, q0, q1, ang, y in (('neck1', n0, n1, c[0], .3), ('neck2', n1, n2, c[1], .65), ('head', n2, n2, c[2], 1)): cy, sy = np.cos(yaw*y), np.sin(yaw*y); R = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ rx(ang); G[b] = (R, p - R @ q0); p = p + R @ (q1 - q0)
            sw = (.10*np.sin(w) if walk else .22*np.sin(3*w)*(.5 + .5*np.sin(w))) if k != 'dog' else .4*np.sin(4*w); Rt = np.array([[np.cos(sw), -np.sin(sw), 0], [np.sin(sw), np.cos(sw), 0], [0, 0, 1]]) @ rx(-.04 + .04*np.sin(w)); t0 = np.array(K['tail'][0]); G['tail'] = (Rt, body(t0) - Rt @ t0)
            for l, off in beat.items():
                side = 'f' if l[1] == 'F' else 'h'; J = chain(K, side); x = K[side]; sg = 1 if l[0] == 'L' else -1; duty = .64 if k != 'dog' else .52; u = (t + off) % 1; pitch, lift, dz, bias = 0, 0, 0, [0, 0, 0]
                if walk:
                    if u < duty: dz = H*duty*(.5 - u/duty); r = max(0, (u/duty - .8)/.2); pitch = .55*r*r; lift = 0
                    else: v = (u - duty)/(1 - duty); e = v*v*(3 - 2*v); dz = H*duty*(-.5 + e); lift = K['lift']*np.sin(np.pi*v)**1.0*(1.15 - .3*v); pitch = .55*(1 - v)**1.5 + .75*np.sin(np.pi*min(1, v*1.15)) - .12*v; q = np.sin(np.pi*v); bias = [-.25*q, .0*q, .75*q] if side == 'f' else [-.35*q, .45*q, -.1*q]
                elif l == 'RH' and k in ('horse', 'ox') and name == 'stand': pitch = .25
                hoof = np.array([0, x[4][2]]) + [lift, dz]; rel = J[3] - J[4]; toe = np.array([0, .035*s]); r2 = lambda a_, v: np.array([v[0]*np.cos(a_) - v[1]*np.sin(a_), v[0]*np.sin(a_) + v[1]*np.cos(a_)]); fet = hoof + toe + r2(pitch, rel - toe); top = body(x[0])[1:]; J2 = [top] + [top + (q - J[0]) for q in J[1:4]]; ang, pts = solve(J2, fet, bias); xs = x[0][0]*sg
                for i, part in enumerate(LEG[:3]): R = rx(ang[i]); piv = np.array([0, *J[i]]); G[l+part] = (R, np.array([0, *pts[i]]) - R @ piv)
                R = rx(pitch); G[l+'foot'] = (R, np.array([0, *pts[3]]) - R @ np.array([0, *J[3]]))
            out.append([np.concatenate([G[b][0], G[b][1][:, None]], 1) for b in BONES])
        clips[name] = dict(row=row, n=n, sec=sec, travel=H if walk else 0); row += n
    return np.array(out), clips
def packs():
    P = []; A = lambda *a: np.array(a, float)
    for q in (1, -1): P += [('body', A(q*.40,1.22,.18), A(q*.40,1.18,-.28), .17, .18, 6, .05, .8), ('body', A(q*.44,1.02,.10), A(q*.44,1.0,-.22), .13, .13, 6, .06, .8)] + [('body', A(q*.05,1.475,z), A(q*.36,1.37,z), .018, .018, 4, .006, 1) for z in (.12, -.22)] + [('body', A(q*.365 + q*.19*np.sin(a), 1.13 + .27*np.cos(a), z), A(q*.365 + q*.19*np.sin(a + .5), 1.13 + .27*np.cos(a + .5), z), .017, .017, 4, .004, 1) for z in (.12, -.22) for a in np.arange(0, 3.0, .5)]
    P += [('body', A(0,1.53,.16), A(0,1.52,-.30), .12, .13, 3, .04, 1), ('body', A(-.16,1.50,-.06), A(.16,1.50,-.06), .12, .12, 3, .06, 1), ('body', A(-.22,1.40,.22), A(.22,1.40,.22), .05, .05, 4, .05, 1)]; return P, 1
def write(out, name, m, box=None):
    V, F, N, W, slot, ao = m; j = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, j, 1); w /= w.sum(1, keepdims=True); wi = np.round(w*255); wi[:, 0] += 255 - wi.sum(1); z = np.zeros((len(V), 3)); np.concatenate([V, N, z, j, wi, slot[:, None], (slot == EYE)[:, None], z[:, :1], ao[:, None]], 1).astype('<f4').tofile(f'{out}/{name}.v'); F.astype('<u4').tofile(f'{out}/{name}.i'); print(name, len(V), 'points', V.min(0).round(2), V.max(0).round(2))
if __name__ == '__main__':
    from multiprocessing import Pool; out = sys.argv[1]
    with Pool(4) as p: M_ = p.starmap(mesh, [(k, K) for k, K in KIND.items()] + [('horse', KIND['horse'], packs())]); A_ = p.starmap(moves, KIND.items())
    info = {}; blob = []; row = 0
    for (k, K), m in zip(KIND.items(), M_): write(out, k, m)
    write(out, 'packs', M_[4])
    for k, (a, c) in zip(KIND, A_): info[k] = dict(clips=c, at=row); row += len(a); blob.append(np.round(a.transpose(0, 1, 2, 3)*8000).astype('<i2').reshape(len(a), -1))
    np.concatenate(blob).tofile(f'{out}/beasts.bin'); json.dump(dict(bones=BONES, kinds=info, rows=row), open(f'{out}/beasts.json', 'w'))
