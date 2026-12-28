"""Makes the pictures in public/scroll/ from the Metropolitan Museum's photographs of Nauny's Book of the Dead.

Object 30.3.31, about 1050 BC, public domain: https://www.metmuseum.org/art/collection/search/548344

    python3 make_scroll.py <folder with the photographs> <public/scroll>

It needs opencv-python-headless and numpy. The photographs are the files DT11631 to DT11634, DT551 and LC_EG_213978 to
LC_EG_213991 that the museum's own list gives for the object. Fourteen grey ones cover the whole scroll and five colour
ones cover about half. The steps: join the grey ones, give them the colours of the papyrus and ink in the colour ones, lay
the colour ones over them, straighten the border, carry its brown line across the grey stretches, and cut it all up.
Nothing is drawn or invented, but green and red paint can't be seen in the stretches that only exist in grey.
"""

import os, sys
import cv2, numpy as np

SOURCE, OUT = sys.argv[1] + "/", sys.argv[2] + "/"
D = SOURCE
order = ["LC_EG_213978", "LC_EG_213979-1", "LC_EG_213980-1"] + [
    "LC_EG_2139%d" % i for i in (81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91)
]


def load(n):
    g = cv2.imread(D + n + ".jpg", 0)
    s = 0.5
    return cv2.resize(g, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)


sift = cv2.SIFT_create(6000)


def match(a, b):
    ka, da = a
    kb, db = b
    m = cv2.BFMatcher().knnMatch(da, db, k=2)
    g = [x for x, y in m if x.distance < 0.75 * y.distance]
    if len(g) < 8:
        return None, len(g)
    P = np.float32([ka[x.queryIdx].pt for x in g])
    Q = np.float32([kb[x.trainIdx].pt for x in g])
    M, i = cv2.estimateAffinePartial2D(P, Q, ransacReprojThreshold=4)
    return M, int(i.sum())


cols = ["DT11631", "DT11632", "DT11633", "DT11634", "DT551"]
img = {n: load(n) for n in order + cols}
f = {n: sift.detectAndCompute(img[n], None) for n in order + cols}
h3 = lambda M: np.vstack([M, [0, 0, 1]])
T = {order[0]: np.eye(3)}
for a, b in zip(order, order[1:]):
    T[b] = T[a] @ h3(match(f[b], f[a])[0])
best = {
    "DT11631": "LC_EG_213990",
    "DT11632": "LC_EG_213978",
    "DT11633": "LC_EG_213984",
    "DT11634": "LC_EG_213987",
    "DT551": "LC_EG_213991",
}
xs = [(T[n] @ [0, 0, 1])[0] for n in order]
left = min(xs)
off = np.array([[1, 0, -left + 20], [0, 1, 150], [0, 0, 1.0]])
W = int(-left + img[order[0]].shape[1] + 60)
HH = 1500


def feather(shape):
    h, w = shape
    m = np.zeros((h, w), np.float32)
    r = np.minimum(np.arange(w), np.arange(w)[::-1]).astype(np.float32)
    m[:] = np.clip(r / 120, 0, 1) + 1e-3
    m[:6] = 0
    m[-6:] = 0
    return m


num = np.zeros((HH, W), np.float32)
den = np.zeros_like(num)
for n in order:
    M = (off @ T[n])[:2]
    g = img[n].astype(np.float32)
    bg = np.percentile(g, 70)
    g = np.clip(g * (205 / bg), 0, 255)
    num += cv2.warpAffine(g * feather(g.shape), M, (W, HH))
    den += cv2.warpAffine(feather(g.shape), M, (W, HH))
gray = np.where(den > 0, num / np.maximum(den, 1e-3), 255).astype(np.uint8)
# colour
cnum = np.zeros((HH, W, 3), np.float32)
cden = np.zeros((HH, W), np.float32)
ref = np.array([150, 192, 225], np.float32)  # papyrus, BGR
pairs = []
for n in cols:
    c = cv2.resize(cv2.imread(D + n + ".jpg"), None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA).astype(
        np.float32
    )
    M2, cnt = match(f[n], f[best[n]])
    h, w = c.shape[:2]
    mid = c[h // 6 : h * 3 // 4, w // 20 : -w // 5].reshape(-1, 3)
    bg = np.percentile(mid, 72, axis=0)
    c = np.clip(c * (ref / bg), 0, 255)
    M = (off @ T[best[n]] @ h3(M2))[:2]
    fe = feather((h, w))
    cnum += cv2.warpAffine(c * fe[..., None], M, (W, HH))
    cden += cv2.warpAffine(fe, M, (W, HH))
col = cnum / np.maximum(cden, 1e-3)[..., None]
ok = cden > 0.99
lut = np.zeros((256, 3), np.float32)
gs = gray
# the papers and inks of the colour photographs, spread the same way over the grey ones
gv = np.sort(gs[ok].ravel())[::50].astype(np.float32)
q = np.linspace(0, 1, 512)
gq = np.quantile(gv, q)
for ch in range(3):
    cq = np.quantile(col[ok][::50, ch], q)
    u, i = np.unique(gq, return_index=True)
    lut[:, ch] = np.interp(np.arange(256), u, cq[i])
top = int(np.quantile(gs[ok], 0.97))
lut[top:] = lut[top]

base = lut[gray]
a = np.clip(cden, 0, 1)[..., None]
out = base * (1 - a) + col * a
out[(den <= 0) & (cden <= 0)] = 255

im = out.astype(np.uint8)
H, W = im.shape[:2]
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
# rough centre lines of the outer border read off the view (display px *3)
S = 3.0
rough_top = [
    (0, 205),
    (400, 190),
    (860, 175),
    (1279, 163),
    (1279 + 0, 663),
    (1279 + 430, 655),
    (1279 + 900, 662),
    (1279 + 1279, 652),
    (2558, 1157),
    (2558 + 240, 1158),
    (2558 + 680, 1152),
    (2558 + 1200, 1135),
    (3837, 1608),
    (3837 + 300, 1606),
    (3837 + 700, 1604),
    (3837 + 1140, 1598),
]
rough_bot = [
    (0, 480),
    (400, 462),
    (860, 445),
    (1279, 435),
    (1279, 932),
    (1279 + 430, 918),
    (1279 + 900, 915),
    (1279 + 1279, 930),
    (2558, 1417),
    (2558 + 240, 1415),
    (2558 + 680, 1407),
    (2558 + 1200, 1385),
    (3837, 1875),
    (3837 + 300, 1875),
    (3837 + 700, 1876),
    (3837 + 1140, 1876),
]


def loc(p):
    X, Y = [], []
    for x, y in p:
        row = min(int(x // 1279.5), 3) if False else None
        X.append(x * S)
        # which row: from y
        r = int(y // 500)
        Y.append((y - 500 * r) * S)
    return np.array(X), np.array(Y)


def dedupe(X, Y):
    i = np.argsort(X, kind="stable")
    X, Y = X[i], Y[i]
    k = np.r_[True, np.diff(X) > 0]
    return X[k], Y[k]


def track(p, up):
    X, Y = dedupe(*loc(p))
    xs = np.arange(30, W - 30, 30)
    ys = []
    for x in xs:
        y0 = np.interp(x, X, Y)
        a = int(max(0, y0 - 45))
        prof = g[a : a + 90, x - 30 : x + 30].mean(1)
        prof = cv2.GaussianBlur(prof.reshape(-1, 1), (1, 9), 0).ravel()
        ys.append(a + int(np.argmin(prof)))
    ys = np.array(ys, float)
    for k in range(3):  # outliers
        med = np.array([np.median(ys[max(0, i - 9) : i + 10]) for i in range(len(ys))])
        ys = np.where(abs(ys - med) > 8, med, ys)
    return xs, cv2.GaussianBlur(ys.reshape(1, -1).astype(np.float32), (15, 1), 0).ravel()


xs, t = track(rough_top, 1)
_, b = track(rough_bot, 0)
print(np.round(t[::40]), np.round(b[::40]), np.round((b - t)[::20]))
fx = np.arange(W)
T = np.interp(fx, xs, t)
B = np.interp(fx, xs, b)
top, bot, OH = 95, 905, 1000  # border lands here
yy = np.arange(OH)[:, None]
my = (T + (yy - top) / (bot - top) * (B - T)).astype(np.float32)
mx = np.repeat((fx[None]).astype(np.float32), OH, 0)
o = cv2.remap(im, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
# red line of the border, where only grey photographs exist: it is one line, red at both ends of the scroll
o = o.astype(np.float32)
c = (cden > 0.5).any(0)
H, W = o.shape[:2]
m = (~c).astype(np.float32)
m = cv2.GaussianBlur(m.reshape(1, -1), (121, 1), 0).ravel()[None]
g = o.mean(2)
for lo, hi in ((70, 112), (898, 926)):
    band = np.zeros((H, 1), np.float32)
    band[lo:hi] = 1
    band = cv2.GaussianBlur(band, (1, 5), 0)
    # long horizontal strokes only
    blur = cv2.blur(g, (61, 1))
    dark = np.clip((178 - blur) / 30, 0, 1) * np.clip((blur - 60) / 20, 0, 1) * band * m
    red = np.stack([g * 0.42, g * 0.74, g * 1.22], 2)
    o = o * (1 - dark[..., None]) + np.clip(red, 0, 255) * dark[..., None]
o = o.clip(0, 255)
# past the torn edges: more of the same papyrus
bad = (o.min(2) > 228).astype(np.uint8)
bad[:, 400:14700] = 0
bad = cv2.dilate(bad, np.ones((25, 25)))
o[bad > 0] = (168, 203, 226)
o = o[:, 45:15190].astype(np.uint8)
W = o.shape[1]
H, W = o.shape[:2]
P = OUT
os.makedirs(P, exist_ok=True)
n = 14
e = [round(i * W / n) for i in range(n + 1)]
tot = 0


def save(name, im, q=74):
    global tot
    cv2.imwrite(P + name + ".webp", im, [cv2.IMWRITE_WEBP_QUALITY, q])
    s = os.path.getsize(P + name + ".webp")
    tot += s
    print(name, im.shape[1], end=" ")


for i in range(n):
    save("nauny-%02d" % (i + 1), o[:, e[i] : e[i + 1]])
# pieces for the pharaoh's own scroll, without the lady it was made for: x from, x to, y from
panels = {
    "judges": (12345, 13480, 95),
    "scales": (8705, 9640, 328),
    "crocodile": (10560, 11195, 95),
    "ram": (7600, 8240, 95),
    "mummy": (5180, 5990, 95),
    "birds": (4310, 5030, 95),
    "fire": (3400, 3842, 328),
    "snakes": (560, 1415, 95),
    "field": (2600, 3355, 95),
}
for k, (a, b, t) in panels.items():
    c = o[t + 8 : 898, a:b]
    s = 700 / c.shape[0]
    save(
        "part-" + k,
        cv2.resize(c, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC),
        76,
    )
