# Hull plating for every ship and station, as a map the hull shader reads (gfx/ships.js):
#   red    height (seams and hatches sunk, plates and boxes proud): the shader turns it into relief
#   green  tone (each plate a little lighter or darker, dirt in the seams)
#   blue   wear (1 where an edge is rubbed to bare metal)
# Tiles in both directions. Run from perihelion-next: python tools/textures/plating.py   (needs numpy, pillow, scipy)
import numpy as np, random
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt

S = 1024
r = random.Random(29); nr = np.random.default_rng(29)
H = np.full((S, S), 0.5, np.float32); T = np.full((S, S), 0.8, np.float32)
yy, xx = np.mgrid[0:S, 0:S]


def smooth(px, seed, wrap=True):
    n = np.random.default_rng(seed).normal(size=(S, S)); n = gaussian_filter(n, px, mode='wrap'); return (n - n.mean()) / n.std()


def cham(x, y, w, h, c):
    """A plate with its corners cut: a mask."""
    X, Y = xx[y:y + h, x:x + w] - x, yy[y:y + h, x:x + w] - y
    m = np.ones((h, w), bool)
    a, b = c
    if a: m &= (X + Y >= a) & ((w - 1 - X) + (h - 1 - Y) >= a)
    if b: m &= ((w - 1 - X) + Y >= b) & (X + (h - 1 - Y) >= b)
    return m


def put(x, y, w, h, dz, c=(0, 0), tone=None, set_=False):
    if w < 2 or h < 2: return
    m = cham(x, y, w, h, c); s = np.s_[y:y + h, x:x + w]
    H[s] = np.where(m, dz if set_ else H[s] + dz, H[s])
    if tone is not None: T[s] = np.where(m, T[s] * tone, T[s])


def details(x, y, w, h, z):
    """What a plate carries: nothing much of the time, or a hatch, a grille, ribs, boxes, a row of bolts."""
    k = r.random(); m = min(w, h)
    if m < 26: return
    if k < 0.34:
        return
    if k < 0.46:  # an inset hatch with a raised lid
        a, b = int(w * r.uniform(0.22, 0.42)), int(h * r.uniform(0.25, 0.5)); a, b = max(a, 14), max(b, 12)
        X, Y = x + r.randint(5, max(5, w - a - 5)), y + r.randint(5, max(5, h - b - 5)); c = r.choice((0, 4, 6))
        put(X, Y, a, b, -0.1, (c, c), 0.62); put(X + 3, Y + 3, a - 6, b - 6, 0.1, (c, c), 1.55)
    elif k < 0.6:  # a grille
        a, b = int(w * r.uniform(0.35, 0.7)), int(min(h * 0.5, 46)); X, Y = x + (w - a) // 2, y + r.randint(6, max(6, h - b - 6))
        put(X, Y, a, b, -0.14, (0, 0), 0.5)
        for i in range(3, a - 3, 7): put(X + i, Y + 2, 3, b - 4, 0.13, (0, 0), 1.7)
    elif k < 0.71:  # raised ribs along it
        n = r.randint(2, 4); g = h // (n + 1)
        for i in range(n): put(x + 8, y + g * (i + 1) - 2, w - 16, 5, 0.07, (2, 2), 1.06)
    elif k < 0.84:  # boxes and ducts
        for _ in range(r.randint(2, 6)):
            a, b = r.randint(8, max(9, min(40, w // 3))), r.randint(7, max(8, min(26, h // 3)))
            X, Y = x + r.randint(4, max(4, w - a - 4)), y + r.randint(4, max(4, h - b - 4))
            put(X, Y, a, b, r.choice((0.1, 0.16, 0.22)), (r.choice((0, 3)), 0), r.uniform(0.75, 1.12))
    elif k < 0.93:  # a second plate laid on it
        a, b = int(w * r.uniform(0.5, 0.8)), int(h * r.uniform(0.45, 0.8)); c = int(min(a, b) * r.choice((0, 0.25, 0.4)))
        put(x + r.randint(4, max(4, w - a - 4)), y + r.randint(4, max(4, h - b - 4)), a, b, 0.09, (c, 0) if r.random() < 0.5 else (0, c), r.uniform(0.9, 1.12))
    if r.random() < 0.4:  # bolts down its edges
        for i in range(8, w - 8, 14):
            for Y in (y + 5, y + h - 8): put(x + i, Y, 3, 3, -0.06, (0, 0), 0.72)


def plate(x, y, w, h, d, big):
    stop = 0.12 if d < 2 else 0.3 if big else 0.14
    if min(w, h) < 34 or d > 8 or (max(w, h) < (330 if big else 170) and r.random() < stop):
        z = 0.5 + r.choice((0, 0, 0.03, 0.06, -0.03)); g = r.choice((1, 1, 2)); c = int(min(w, h) * r.choice((0, 0, 0, 0.18, 0.32)))
        cc = (c, 0) if r.random() < 0.5 else (0, c)
        s = np.s_[y:y + h, x:x + w]; H[s] = 0.36; T[s] *= 0.4  # the seam, then the plate in it
        put(x + g, y + g, w - 2 * g, h - 2 * g, z, cc, 2.5 * r.choice((0.86, 0.93, 0.97, 1.0, 1.0, 1.03, 1.07)), True)
        details(x + g, y + g, w - 2 * g, h - 2 * g, z)
        return
    if d == 2: big = r.random() < 0.62
    if w * r.uniform(0.75, 1.3) > h: k = int(w * r.choice((0.25, 0.33, 0.5, 0.5, 0.62, 0.72))); plate(x, y, k, h, d + 1, big); plate(x + k, y, w - k, h, d + 1, big)
    else: k = int(h * r.choice((0.25, 0.33, 0.5, 0.5, 0.62, 0.72))); plate(x, y, w, k, d + 1, big); plate(x, y + k, w, h - k, d + 1, big)


plate(0, 0, S, S, 0, True)
# Where the height drops away an edge is exposed: rubbed bright there, more in some places than others.
ring = lambda a, px: gaussian_filter(a, px, mode='wrap')
proud = np.clip((H - ring(H, 3)) * 14, 0, 1)
patch = np.clip(0.42 + 0.42 * smooth(46, 3) + 0.28 * smooth(5, 4), 0, 1)
wear = np.clip(proud * patch * 1.5, 0, 1)
chips = np.clip((smooth(2.2, 8) - 2.35) * 2.2, 0, 1) * np.clip(patch * 1.6 - 0.5, 0, 1)
wear = np.maximum(wear, chips * 0.8)
# Dirt gathers in what is sunk, and runs from it.
sunk = np.clip((ring(H, 5) - H) * 9, 0, 1)
runs = ring(sunk, (26, 1.6)) * 1.8
T *= 1 - 0.3 * np.clip(ring(sunk, 2.5), 0, 1); T *= 1 - 0.2 * np.clip(runs * (0.6 + 0.4 * smooth(9, 5)), 0, 1)
T *= 1 + 0.035 * smooth(60, 6) + 0.02 * smooth(7, 7)
H = ring(H, 0.7)
out = np.stack([np.clip(H, 0, 1), np.clip(T, 0, 1), wear], -1)
im = Image.fromarray((out * 255 + 0.5).astype(np.uint8))
im.save('src/assets/plating.webp', lossless=False, quality=88, method=6)
print('tone', T.mean(), 'size', __import__('os').path.getsize('src/assets/plating.webp'))
