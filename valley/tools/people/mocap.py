"""Real movement: Carnegie Mellon recordings (free for any use, mocap.cs.cmu.edu), looped and moved onto our skeletons."""
import numpy as np, os
BVH = os.environ.get('CMU', '/home/user/una-dinosauria/cmu-mocap/data/')
BONES = ['Hips', 'LowerBack', 'Spine', 'Spine1', 'Neck', 'Head'] + [s + b for s in ('Left', 'Right') for b in ('Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase')]
PARENT = {'LowerBack': 'Hips', 'Spine': 'LowerBack', 'Spine1': 'Spine', 'Neck': 'Spine1', 'Head': 'Neck'}
for s in ('Left', 'Right'): PARENT.update({s+'Shoulder': 'Spine1', s+'Arm': s+'Shoulder', s+'ForeArm': s+'Arm', s+'Hand': s+'ForeArm', s+'UpLeg': 'Hips', s+'Leg': s+'UpLeg', s+'Foot': s+'Leg', s+'ToeBase': s+'Foot'})
FPS = 30
# name: (take, kind, shortest and longest loop in seconds, how a tool is held, seconds to search within)
CLIPS = {
  'walk':   ('07_01', 'walk', .9, 1.4, 'up'), 'walk2': ('35_01', 'walk', .9, 1.4, 'up'), 'walk3': ('39_01', 'walk', .9, 1.5, 'up'), 'walkf': ('08_01', 'walk', .8, 1.4, 'up'), 'walkf2': ('16_15', 'walk', .9, 1.5, 'up'),
  'idle':   ('77_02', 'stay', 4, 7, 'up'), 'look': ('77_01', 'stay', 5, 8.5, 'up'), 'wait': ('40_11', 'stay', 5, 8, 'up'), 'talk': ('18_08', 'stay', 5, 8, 'up'), 'talk2': ('19_08', 'stay', 5, 8, 'up'), 'drink': ('79_40', 'stay', 2.5, 6, 'up'), 'sit': ('82_05', 'stay', 4, 8, 'up'),
  'chop':   ('79_01', 'stay', 1.4, 4.5, 'two'), 'dig': ('80_05', 'stay', 2, 6, 'two'), 'rake': ('79_87', 'stay', 1.8, 5, 'two'), 'scythe': ('13_23', 'stay', 2, 6, 'two'),
  'hammer': ('62_07', 'stay', .8, 4, 'hand'), 'gather': ('26_09', 'stay', 3, 6, 'up'), 'wash': ('79_90', 'stay', 2, 6, 'up'),
}
def rot(ax, d):
    c, s = np.cos(np.radians(d)), np.sin(np.radians(d)); o, z = np.ones_like(c), np.zeros_like(c)
    return np.stack({'X': [o,z,z,z,c,-s,z,s,c], 'Y': [c,z,s,z,o,z,-s,z,c], 'Z': [c,-s,z,s,c,z,z,z,o]}[ax], -1).reshape(-1, 3, 3)
def bvh(take):
    L = open(f'{BVH}{int(take.split("_")[0]):03d}/{take}.bvh').read().split('\n'); names, par, off, ch, stack = [], [], [], [], []; i = 0
    while 'MOTION' not in L[i]:
        t = L[i].split()
        if t and t[0] in ('ROOT', 'JOINT'): names.append(t[1]); par.append(stack[-1] if stack else -1); ch.append([]); cur = len(names) - 1
        elif t and t[0] == 'End': cur = None
        elif t and t[0] == '{': stack.append(cur if cur is not None else stack[-1])
        elif t and t[0] == '}': stack.pop()
        elif t and t[0] == 'OFFSET' and cur is not None: off.append([float(x) for x in t[1:]])
        elif t and t[0] == 'CHANNELS': ch[cur] = t[2:]
        i += 1
    D = np.array([[float(x) for x in l.split()] for l in L[i+3:] if l.strip()]); D = np.concatenate([D[:1], D[1::4]])  # 120 to 30 a second; frame 0 is the T-pose
    k = 0; G, P = [], []
    for j, n in enumerate(names):
        R = np.broadcast_to(np.eye(3), (len(D), 3, 3)); T = np.broadcast_to(np.array(off[j]), (len(D), 3)).copy()
        for c in ch[j]:
            if c.endswith('position'): T[:, 'XYZ'.index(c[0])] = D[:, k] + (0 if par[j] < 0 else off[j]['XYZ'.index(c[0])] * 0)
            else: R = R @ rot(c[0], D[:, k])
            k += 1
        if par[j] < 0: G.append(R); P.append(T)
        else: G.append(G[par[j]] @ R); P.append(P[par[j]] + np.einsum('nij,nj->ni', G[par[j]], T))
    return names, np.stack(G, 1), np.stack(P, 1)
def ortho(R): U, _, V = np.linalg.svd(R); return U @ V
def align(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v, c = np.cross(a, b), a @ b; K = np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3) + K + K @ K / (1 + c)
def loop(name):
    take, kind, lo, hi, tool = CLIPS[name]; names, G, P = bvh(take); ix = {n: i for i, n in enumerate(names)}; bi = [ix[b] for b in BONES]
    T0 = P[0]; rel = G[1:] @ np.swapaxes(G[0], -1, -2); pos = P[1:]; rel, pos, n = rel[:, bi], pos[:, bi], len(pos)
    root = pos[:, 0].copy(); loc = pos - root[:, None]
    fw = rel[:, 0, :, 2]; yaw = np.unwrap(np.arctan2(fw[:, 0], fw[:, 2])); c, s = np.cos(-yaw), np.sin(-yaw); body = np.stack([loc[..., 0]*c[:, None] + loc[..., 2]*s[:, None], loc[..., 1], -loc[..., 0]*s[:, None] + loc[..., 2]*c[:, None]], -1)
    vel = np.gradient(body, axis=0) * 5; feat = np.concatenate([body, vel], -1).reshape(n, -1); K = 5 if kind == 'walk' else 9; best = (1e18,)
    for L in range(int(lo*FPS), min(int(hi*FPS), n - K - 3)):
        a = np.arange(K + 1, n - L - 1); d = ((feat[a] - feat[a+L])**2).sum(1) + 60*(np.abs(yaw[a] - yaw[a+L]) if kind == 'walk' else np.abs(yaw[a] - yaw[a+L])*3)**2 * 10 + 4*((root[a] - root[a+L])[:, 1])**2
        if kind == 'stay':
            d = d + 3*((root[a] - root[a+L])[:, [0, 2]]**2).sum(1)
            act = np.array([np.abs(vel[x:x+L, [BONES.index('RightHand'), BONES.index('LeftHand')]]).mean() for x in a[::4]]).repeat(4)[:len(a)]; busy = act / (np.percentile(act, 90) + 1e-6); d = d * (1 + 3*np.clip(.85 - busy, 0, 1)) if name not in ('idle', 'look', 'wait', 'sit') else d
            if name.startswith('talk'): up = np.minimum(body[:, BONES.index('RightHand'), 1], body[:, BONES.index('LeftHand'), 1]) - body[:, BONES.index('LeftArm'), 1]; d = d + 200*np.array([max(0, up[x:x+L].max() - 1) for x in a])
        else: d = d + 1e4*(np.hypot(*(root[a+L] - root[a])[:, [0, 2]].T) < 14*L/30)
        k = int(d.argmin())
        if d[k] < best[0]: best = (d[k], a[k], L)
    cost, s0, L = best; w = np.clip((np.arange(L) - (L - K)) / K, 0, 1); w = w*w*(3 - 2*w)
    R = rel[s0:s0+L]*(1 - w)[:, None, None, None] + rel[s0-L+np.arange(L) if s0 >= L else np.maximum(s0 - L + np.arange(L), 0)]*w[:, None, None, None]; R = ortho(R)
    step = (root[s0+L] - root[s0]) / L; drift = np.arange(L)[:, None]*step; r = root[s0:s0+L]; back = root[np.maximum(s0 - L + np.arange(L), 0)] + step*L
    q = r*(1 - w)[:, None] + back*w[:, None] if s0 >= L - K else r; travel = np.hypot(step[0], step[2])*L if kind == 'walk' else 0
    if kind == 'walk': q = q - drift*[1, 0, 1]; h = np.arctan2(step[0], step[2])
    else: q = q - drift; h = yaw[s0:s0+L].mean()
    q = q - [q[:, 0].mean(), 0, q[:, 2].mean()]; Y = rot('Y', np.array([-np.degrees(h)]))[0]
    print(f'{name:8s}{take} frames {s0}+{L} of {n}  cost {cost:.1f}  travel {travel:.1f}')
    return dict(frames=L, R=Y @ R, root=q @ Y.T, travel=travel, tool=tool, T0=T0[bi], Tfull=(ix, T0), kind=kind)
def onto(clip, J):
    """J: rest joint places of our body (metres). Gives the matrices that move the skin, frames x (bones + tool) x 3 x 4."""
    R, root, T0 = clip['R'], clip['root'], clip['T0']; n = len(R); B = {b: i for i, b in enumerate(BONES)}
    leg = (J['LeftUpLeg'] - J['LeftFoot'])[1] / (T0[B['LeftUpLeg']] - T0[B['LeftFoot']])[1]
    C = np.stack([np.eye(3)]*len(BONES))
    for s in ('Left', 'Right'):
        for a, b in (('Arm', 'ForeArm'), ('ForeArm', 'Hand'), ('UpLeg', 'Leg'), ('Leg', 'Foot')): C[B[s+a]] = align(J[s+b] - J[s+a], T0[B[s+b]] - T0[B[s+a]])
        C[B[s+'Hand']] = C[B[s+'ForeArm']]
    A = R @ C; X = np.zeros((n, len(BONES), 3)); hip0 = root[:, 1] * leg
    for i, b in enumerate(BONES):
        if i == 0: X[:, 0] = np.stack([root[:, 0]*leg, hip0, root[:, 2]*leg], -1)
        else: p = PARENT[b]; X[:, i] = X[:, B[p]] + np.einsum('nij,j->ni', A[:, B[p]], J[b] - J[p])
    rest = np.stack([J[b] for b in BONES]); return A, X, rest, clip['travel']*leg
