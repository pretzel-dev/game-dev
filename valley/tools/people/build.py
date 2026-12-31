"""Writes the valley's people: python3 build.py <folder>, then node pack.mjs <folder>. See README.md."""
import sys, os, json, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bodies as B, mocap as M
from mathutils.bvhtree import BVHTree
from mathutils import Vector
out = sys.argv[1]; os.makedirs(out, exist_ok=True); rng = np.random.default_rng(3); RAYS = rng.normal(size=(40, 3)); RAYS /= np.linalg.norm(RAYS, axis=1)[:, None]
def quat(R):
    q = np.stack([1 + R[..., 0, 0] + R[..., 1, 1] + R[..., 2, 2], 1 + R[..., 0, 0] - R[..., 1, 1] - R[..., 2, 2], 1 - R[..., 0, 0] + R[..., 1, 1] - R[..., 2, 2], 1 - R[..., 0, 0] - R[..., 1, 1] + R[..., 2, 2]], -1); k = q.argmax(-1); a, b, c = R[..., 2, 1] - R[..., 1, 2], R[..., 0, 2] - R[..., 2, 0], R[..., 1, 0] - R[..., 0, 1]; d, e, f = R[..., 1, 0] + R[..., 0, 1], R[..., 0, 2] + R[..., 2, 0], R[..., 2, 1] + R[..., 1, 2]
    C = np.stack([np.stack([a, b, c, q[..., 0]], -1), np.stack([q[..., 1], d, e, a], -1), np.stack([d, q[..., 2], f, b], -1), np.stack([e, f, q[..., 3], c], -1)], -2); Q = np.take_along_axis(C, k[..., None, None].repeat(4, -1), -2)[..., 0, :]; return Q / np.linalg.norm(Q, axis=-1, keepdims=True)
def write(name, m, block=None):
    P, F = m['P'], m['F']; N = B.normals(P, F); T = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    vs, ts = [tuple(p) for p in P], [tuple(t) for t in T.tolist()]
    if block: k = len(vs); vs = vs + [tuple(p) for p in block['P']]; ts = ts + [tuple(k + i for i in f[:3]) for f in block['F'].tolist()] + [tuple(k + i for i in (f[0], f[2], f[3])) for f in block['F'].tolist() if f[2] != f[3]]
    tree = BVHTree.FromPolygons(vs, ts); ao = np.zeros(len(P))
    for i in range(len(P)):
        n = N[i]; o = Vector(P[i] + n*.004); d = RAYS*np.sign(RAYS @ n)[:, None]; w = d @ n; hit = [tree.ray_cast(o, Vector(q), .35)[3] for q in d]; ao[i] = sum(a*(1 if h is None else min(1, (h/.35)**.5*.6)) for a, h in zip(w, hit)) / w.sum()
    j = np.argsort(-m['W'], 1)[:, :4]; w = np.take_along_axis(m['W'], j, 1); w /= w.sum(1, keepdims=True); wi = np.round(w*255).astype(int); wi[:, 0] += 255 - wi.sum(1)
    np.concatenate([P, N, m['S'], j, wi, m['slot'][:, None], m['red'][:, None], m['beard'][:, None], ao[:, None]], 1).astype('<f4').tofile(f'{out}/{name}.v'); T.astype('<u4').tofile(f'{out}/{name}.i'); print(name, len(P), len(T), 'shade', ao.mean().round(2))
def body(kind):
    sex, kid = {'man': ('male', 0), 'gown': ('male', 0), 'woman': ('female', 0), 'boy': ('male', .8), 'girl': ('female', .8)}[kind]; b = B.make(sex, kid); s = B.head(b)
    hem = {'man': b['J']['LeftLeg'][1] + .02, 'boy': b['J']['LeftLeg'][1], 'gown': .09, 'woman': .05, 'girl': .12}[kind]
    c = B.tunic(b, hem) if kind in ('man', 'boy') else B.tunic(b, hem, wide=.05, flare=.03, amp=.02) if kind == 'gown' else B.tunic(b, hem, loose=.013, flare=.05*(1 - kid*.4), amp=.022, apron=kind == 'woman')
    return b, B.join(*s, *c, *B.legs(b, hem + .12))
HATS = {'man': ['hair', 'hood', 'straw', 'coif'], 'woman': ['veil', 'coif', 'straw', 'long'], 'boy': ['hair', 'straw'], 'girl': ['long', 'coif']}
if len(sys.argv) > 2:
    k = sys.argv[2]; b, m = body(k); write(k, m); h = B.hats(b) if k in HATS else {}
    for n in HATS.get(k, []): write(f'{k}-{n}', h[n], m)
else:
    clips, data = {}, []; row = 0; skel = {}
    for n in M.CLIPS:
        c = M.loop(n); st = 1 if c['kind'] == 'walk' else 2; q = quat(c['R'][::st]); data.append(np.concatenate([np.round(q*32767).reshape(len(q), -1), np.round(c['root'][::st]*500)], 1).astype('<i2')); clips[n] = dict(row=row, n=len(q), sec=round(c['frames']/M.FPS, 3), travel=round(float(c['travel']), 3), tool=c['tool']); row += len(q)
    T0 = c['T0']
    for k in ('man', 'woman', 'boy', 'girl'):
        b = B.make(*{'man': ('male', 0), 'woman': ('female', 0), 'boy': ('male', .8), 'girl': ('female', .8)}[k]); f = B.face(b); eye = dict(R=np.eye(3)[None, None].repeat(len(M.BONES), 1), root=np.zeros((1, 3)), T0=T0, travel=1); A, _, rest, leg = M.onto(eye, b['J']); skel[k] = dict(rest=rest.round(4).tolist(), fix=quat(A[0]).round(5).tolist(), leg=round(float(leg), 5), tall=round(float(f['top']), 3))
    np.concatenate(data).tofile(f'{out}/moves.bin'); json.dump(dict(bones=M.BONES, parent=[-1 if n == 'Hips' else M.BONES.index(M.PARENT[n]) for n in M.BONES], rows=row, clips=clips, skel=skel, hats=HATS), open(f'{out}/people.json', 'w')); print(row, 'frames', {k: v['tall'] for k, v in skel.items()})
