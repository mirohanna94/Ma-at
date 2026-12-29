"""Her room's wall, the Green Room at Amarna (Met 548565), as it looked when new.

    python green_room.py <folder with 548565.jpg> <picture to write>

Everything laid over a loss is copied from what survives on the same wall, except the water lines, which are redrawn after the
ones that survive, and the shadow in the openings."""

import sys, cv2, numpy as np

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from fill import fill

full = cv2.imread(sys.argv[1] + "/548565.jpg")[8:970, 292:3790]
W = 3490
w = full[:, :W].copy()  # all of it is used to copy from, and only the better part is kept
H = w.shape[0]
k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))


def ochre(im, sig, least, grow):
    s = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32), (0, 0), sig)
    L, A, B = [s[..., i] for i in range(3)]
    o = ((L > 132) & (L < 185) & (B > 157.5) & (A > 130) & (A < 142.5)).astype(np.uint8)
    o = cv2.morphologyEx(o, cv2.MORPH_OPEN, k(3 + 2 * int(sig)))
    n, l, st, _ = cv2.connectedComponentsWithStats(o)
    big = np.zeros(n, np.uint8)
    big[1:] = st[1:, 4] >= least
    return cv2.dilate(big[l], k(grow))


hole = cv2.morphologyEx(ochre(w, 2.2, 250, 11), cv2.MORPH_CLOSE, k(15)) | ochre(w, 1.0, 60, 7)
hole[:12] = 1
tan = (
    (w[..., 2] > 178)
    & (w[..., 1] > 138)
    & (w[..., 0] > 80)
    & (w[..., 0] < 158)
    & (w[..., 2].astype(int) - w[..., 0] > 52)
).astype(np.uint8)
tan = cv2.dilate(cv2.morphologyEx(tan, cv2.MORPH_OPEN, k(2)), k(7))
tan[:, 1880:] = 0
tan[470:] = 0
for x0, y0, x1, y1 in [(10, 232, 300, 412), (1222, 180, 1462, 382), (1500, 300, 1628, 430)]:
    tan[y0:y1, x0:x1] = 0
hole |= tan
T = 650  # above this row: marsh and red leaves
box = lambda m, x0, y0, x1, y1: m.__setitem__((slice(y0, y1), slice(x0, x1)), 1)
s = 4 / 3
UP = [
    (190, 362, 210),
    (782, 950, 212),
    (1402, 1584, 246),
    (2030, 2212, 224),
    (2636, 2812, 240),
    (3222, 3398, 210),
]  # upper openings: left, right, foot
LOW = [(488, 660, 660), (1078, 1240, 660), (1686, 1846, 660), (2290, 2444, 660), (2888, 3060, 660)]  # lower openings
for x0, x1, y1 in UP:
    box(hole, x0 - 8, 0, x1 + 8, y1 + 4)
for x0, x1, y1 in LOW:
    box(hole, x0 - 8, 404, x1 + 8, y1)
for b in [
    (272, 72, 315, 135),
    (408, 55, 515, 205),
    (855, 34, 985, 108),
    (1238, 75, 1425, 265),
    (1680, 72, 1822, 165),
    (1850, 290, 1905, 325),
    (2130, 125, 2190, 165),
    (2250, 130, 2300, 160),
    (2375, 120, 2450, 160),
    (2500, 195, 2590, 275),
    (2465, 330, 2545, 400),
]:
    box(hole, *[int(v * s) for v in b])
box(hole, 576, 276, 836, 472)  # the second dove, put back below
birds = np.zeros((H, W), np.uint8)
for b in [(5, 170, 228, 310), (920, 135, 1095, 285), (1125, 225, 1220, 320), (1550, 170, 1690, 305)]:
    box(birds, *[int(v * s) for v in b])
birdonly = birds.copy()
for b in [
    (1062, 148, 1152, 240),
    (1922, 203, 2000, 275),
    (2358, 262, 2472, 420),
    (2750, 318, 2845, 405),
    (3015, 220, 3090, 280),
    (3125, 325, 3230, 400),
    (3390, 365, 3480, 430),
]:
    box(birds, *b)
# the first dove, cut out whole
outline = np.array(
    [
        (60, 118),
        (75, 85),
        (105, 68),
        (150, 72),
        (195, 95),
        (222, 128),
        (240, 150),
        (320, 150),
        (430, 165),
        (478, 165),
        (530, 125),
        (590, 106),
        (595, 118),
        (560, 165),
        (600, 140),
        (658, 127),
        (630, 180),
        (585, 225),
        (553, 260),
        (600, 290),
        (690, 290),
        (780, 305),
        (850, 325),
        (882, 350),
        (872, 420),
        (850, 460),
        (830, 500),
        (795, 545),
        (775, 552),
        (680, 500),
        (590, 430),
        (545, 400),
        (500, 395),
        (440, 408),
        (350, 408),
        (275, 360),
        (190, 335),
        (150, 300),
        (125, 240),
        (128, 205),
        (100, 160),
        (75, 130),
    ],
    float,
) / 3 + (0, 220)
a = np.zeros((H, W), np.uint8)
cv2.fillPoly(a, [np.round(outline * 16).astype(np.int32)], 1, cv2.LINE_8, 4)
rng = np.random.default_rng(5)


def seam(canvas, tile, x0, y0, over, left=True, right=True):
    """Lays a tile on the canvas. Inside `over` pixels at each side the join follows the line where both look most alike."""
    h, wt = tile.shape[:2]
    a0 = max(0, -x0)
    b0 = min(wt, canvas.shape[1] - x0)
    m = np.ones((h, wt), np.float32)
    for on, side in ((left and x0 > 0, 0), (right and x0 + wt < canvas.shape[1], 1)):
        if not on:
            continue
        xs = slice(0, over) if side == 0 else slice(wt - over, wt)
        d = (
            (tile[:, xs].astype(float) - canvas[y0 : y0 + h, x0 + (0 if side == 0 else wt - over) :][:, :over]) ** 2
        ).sum(2)
        c = d.copy()
        for y in range(1, h):
            p = np.pad(c[y - 1], 1, constant_values=1e18)
            c[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
        x = int(c[-1].argmin())
        for y in range(h - 1, -1, -1):
            if side == 0:
                m[y, :x] = 0
            else:
                m[y, wt - over + x :] = 0
            if y:
                lo = max(0, x - 1)
                x = lo + int(c[y - 1][lo : x + 2].argmin())
    m = cv2.GaussianBlur(m, (0, 0), 0.8)[..., None]
    t = canvas[y0 : y0 + h, x0 + a0 : x0 + b0]
    t[:] = (tile[:, a0:b0] * m[:, a0:b0] + t * (1 - m[:, a0:b0])).astype(np.uint8)


def lay(canvas, img, mask, x, y):
    h, wd = mask.shape
    X0, Y0 = max(0, -x), max(0, -y)
    X1, Y1 = min(wd, canvas.shape[1] - x), min(h, canvas.shape[0] - y)
    if X1 <= X0 or Y1 <= Y0:
        return
    t = canvas[y + Y0 : y + Y1, x + X0 : x + X1]
    m = mask[Y0:Y1, X0:X1, None]
    t[:] = (img[Y0:Y1, X0:X1] * m + t * (1 - m)).astype(np.uint8)


KEEP = 2640
base = w.copy()
# ---- the pond: whole flowers, buds and pads that survive, laid out again in the order the painter used
P0, P1 = 708, 850


def piece(x0, y0, x1, y1):
    c = w[y0:y1, x0:x1]
    q = cv2.GaussianBlur(cv2.cvtColor(c, cv2.COLOR_BGR2LAB).astype(np.float32), (0, 0), 0.8)
    m = ((q[..., 2] > 124) | (q[..., 0] > 192) | (q[..., 0] < 88)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, k(5))
    n, l, st, _ = cv2.connectedComponentsWithStats(m)
    m = (l == 1 + st[1:, 4].argmax()).astype(np.uint8)
    inv = cv2.copyMakeBorder(1 - m, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1)
    f2 = inv.copy()
    cv2.floodFill(f2, np.zeros((inv.shape[0] + 2, inv.shape[1] + 2), np.uint8), (0, 0), 2)
    m = (f2[1:-1, 1:-1] != 2).astype(np.uint8)
    o_ = cv2.morphologyEx(m, cv2.MORPH_OPEN, k(13))
    n, l, st, _ = cv2.connectedComponentsWithStats(o_)
    m = (m & cv2.dilate((l == 1 + st[1:, 4].argmax()).astype(np.uint8), k(7))).astype(np.float32)
    return c.copy(), cv2.GaussianBlur(m, (0, 0), 0.7), y0


A = piece(1154, 715, 1246, 818)
Bb = piece(1453, 719, 1507, 774)
C = piece(1358, 788, 1420, 838)
D = piece(1446, 775, 1502, 836)
E = piece(1489, 760, 1578, 838)
F_ = piece(1595, 783, 1674, 836)
G = piece(1762, 699, 1847, 783)
Hh = piece(2119, 748, 2191, 837)
I = piece(2353, 715, 2443, 827)
J = piece(2422, 770, 2483, 839)
Kk = piece(2485, 761, 2523, 834)
Lt = piece(2516, 758, 2605, 839)
pond = np.zeros((P1 - P0, KEEP, 3), np.float32)
pond[:] = (196, 158, 118)
noise = cv2.GaussianBlur(rng.normal(0, 1, (P1 - P0, KEEP)).astype(np.float32), (0, 0), 9)
noise /= noise.std()
pond += noise[..., None] * 5
ink = np.zeros((P1 - P0, KEEP), np.uint8)  # the zigzag water lines, spaced as in the part that survives
for x in range(-4, KEEP + 8, 9):
    pts = [(x + (3.2 if q % 2 else -3.2) + rng.normal(0, 0.35), q * 6.5 + rng.normal(0, 0.4)) for q in range(24)]
    cv2.polylines(
        ink, [np.round(np.array(pts) * 8).astype(np.int32)], False, int(rng.integers(150, 215)), 3, cv2.LINE_AA, 3
    )
ink = cv2.GaussianBlur(ink, (0, 0), 0.7).astype(np.float32)[..., None] / 255 * 0.62
pond = np.clip(pond * (1 - ink) + np.array([158, 108, 66]) * ink + rng.normal(0, 2, (P1 - P0, KEEP, 1)), 0, 255).astype(
    np.uint8
)
x = -30
order = [
    (G, 0),
    (C, 30),
    (A, 84),
    (D, 172),
    (Bb, 178),
    (E, 226),
    (F_, 300),
    (I, 318),
    (Hh, 404),
    (Bb, 470),
    (Kk, 478),
    (Lt, 520),
    (J, 604),
    (Bb, 618),
]
for r_ in range(5):
    for (im, m, y0), dx in order:
        lay(
            pond,
            im,
            m,
            x + dx + int(rng.integers(-3, 4)),
            min(max(4, y0 - P0 + int(rng.integers(-2, 5))), P1 - P0 - im.shape[0] - 3),
        )
    x += 672
base[P0:P1, :KEEP] = pond


# ---- plants on black: the stretch that survives, repeated
def plants(x0, x1, y0, flip=False):
    c = w[y0 - 6 : 710, x0 - 10 : x1 + 10].copy()
    q = cv2.cvtColor(c, cv2.COLOR_BGR2LAB).astype(int)
    bad = (((q[..., 2] > 141) & (q[..., 0] > 88)) | (q[..., 1] > 141) | (q[..., 0] > 150)).astype(np.uint8)
    bad = cv2.dilate(cv2.morphologyEx(bad, cv2.MORPH_OPEN, k(2)), k(5))
    c = np.where(bad[..., None] > 0, np.array([28, 25, 25]), c).astype(np.float32)
    m = cv2.GaussianBlur(bad.astype(np.float32), (0, 0), 1.5)[..., None]
    c = (cv2.GaussianBlur(c, (0, 0), 1.5) * np.minimum(1, 2 * m) + c * (1 - np.minimum(1, 2 * m)))[6:-4, 10:-10]
    out_ = np.zeros((56, x1 - x0, 3), np.float32)
    out_[:] = (28, 25, 25)
    h_ = min(56, c.shape[0])
    out_[56 - h_ :] = c[-h_:]
    edge = np.ones(out_.shape[:2], np.float32)
    edge[: 56 - h_ + 3] = 0
    edge[:, :3] = 0
    edge[:, -3:] = 0
    edge = cv2.GaussianBlur(edge, (0, 0), 3, borderType=cv2.BORDER_REPLICATE)[..., None]
    out_ = np.clip((out_ - 26) * 1.35 + 26, 0, 255) * edge + np.array([28, 25, 25]) * (1 - edge)
    return out_[:, ::-1] if flip else out_


TA = lambda f: plants(1338, 1590, 652, f)
TB = lambda f: plants(1052, 1280, 664, f)
TC = lambda f: plants(872, 948, 652, f)
strip = np.hstack([TB(0), TC(0), TA(0), TC(1), TB(1), TA(1)]).astype(np.uint8)
n_ = strip.shape[1]
row_ = np.hstack([strip] * 4)
base[648:708, :KEEP] = (28, 25, 25)
base[652:708, :KEEP] = row_[:, 60 : 60 + KEEP]
big = cv2.resize(row_, None, fx=1.8, fy=112 / 56, interpolation=cv2.INTER_CUBIC)
base[850:962, :KEEP] = big[:, 700 : 700 + KEEP]
sc_ = w[634:656, 684:1006].copy()
sm = (cv2.cvtColor(sc_, cv2.COLOR_BGR2LAB)[..., 0] < 78).astype(np.uint8)
sm[17:] = 1
sm = cv2.morphologyEx(sm, cv2.MORPH_CLOSE, k(5))
sc_[sm > 0] = np.minimum(sc_[sm > 0], 60)
# ---- red leaves: the stretch that survives, repeated
Y0, Y1 = 440, 652
small = hole.copy()
small[:, :] = np.where(cv2.dilate(hole, k(3)) > 0, 1, 0)
leaves = fill(w[Y0:Y1, 655:1050], small[Y0:Y1, 655:1050], None, np.full(Y1 - Y0, 25), levels=3)[:, 28:-30]
lab2 = cv2.GaussianBlur(cv2.cvtColor(leaves, cv2.COLOR_BGR2LAB).astype(np.float32), (0, 0), 1.2)
red = (lab2[..., 1] > 143).astype(np.uint8)
red = cv2.morphologyEx(red, cv2.MORPH_CLOSE, k(9))
red[62:] = 1
# ---- the marsh: small holes are filled, then whole reeds and flowers that survive are laid over the big ones
reach = np.interp(np.arange(T), [0, 120, 300, 430, T], [330, 240, 130, 80, 60])
redness = cv2.GaussianBlur(cv2.cvtColor(w, cv2.COLOR_BGR2LAB).astype(np.float32), (0, 0), 4)[..., 1]
tips = (redness > 141).astype(np.uint8)
tips[:415] = 0
birds[(cv2.dilate(tips, k(15)) > 0)] = 1
hole[425:T][cv2.dilate(tips, k(9))[425:T] > 0] = 1
for x0, y0, x1, y1 in [(5, 170, 228, 310), (920, 135, 1095, 285), (1125, 225, 1220, 320), (1550, 170, 1690, 305)]:
    hole[int(y0 * s) : int(y1 * s), int(x0 * s) : int(x1 * s)] &= (
        1 - tips[int(y0 * s) : int(y1 * s), int(x0 * s) : int(x1 * s)]
    )
top = fill(w[:T], hole[:T], birds[:T], reach)
gone = cv2.GaussianBlur(hole[:T].astype(np.float32), (0, 0), 6)


def cut(pts, im, pad=3):
    p = np.array(pts)
    x0, y0 = p.min(0) - pad
    x1, y1 = p.max(0) + pad
    x0, y0 = max(0, x0), max(0, y0)
    m = np.zeros((y1 - y0, x1 - x0), np.uint8)
    cv2.fillPoly(m, [(p - (x0, y0)).astype(np.int32)], 255, cv2.LINE_AA)
    return im[y0:y1, x0:x1].copy(), cv2.GaussianBlur(m, (0, 0), 0.8).astype(np.float32) / 255


U1 = cut(
    [
        (953, 136),
        (964, 122),
        (985, 111),
        (1010, 106),
        (1035, 107),
        (1058, 112),
        (1078, 125),
        (1088, 136),
        (1070, 150),
        (1062, 172),
        (1048, 205),
        (1040, 225),
        (1033, 238),
        (1018, 240),
        (1002, 238),
        (995, 222),
        (985, 205),
        (972, 175),
    ],
    top,
)
U2 = cut(
    [
        (907, 284),
        (925, 270),
        (950, 261),
        (980, 258),
        (1010, 262),
        (1035, 272),
        (1049, 285),
        (1040, 302),
        (1026, 322),
        (1005, 346),
        (992, 370),
        (978, 374),
        (966, 370),
        (950, 342),
        (932, 315),
        (916, 300),
    ],
    top,
)
LO = cut(
    [
        (2366, 283),
        (2385, 277),
        (2420, 274),
        (2455, 273),
        (2464, 270),
        (2452, 295),
        (2437, 325),
        (2426, 350),
        (2424, 370),
        (2424, 412),
        (2412, 412),
        (2411, 370),
        (2405, 350),
        (2390, 325),
        (2375, 300),
    ],
    top,
)
stem = w[240:262, 1013:1033]


def umbel(canvas, U, x, y, sc, flip, shade):
    im, m = U
    im = cv2.resize(im, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_CUBIC)
    m = cv2.resize(m, (im.shape[1], im.shape[0]))
    if flip:
        im, m = im[:, ::-1], m[:, ::-1]
    im = np.clip(im * np.array(shade), 0, 255)
    lay(canvas, im, m, int(x - im.shape[1] / 2), y)
    return im.shape


def stalk(canvas, x, y0, y1, shade):
    if y1 <= y0:
        return
    s_ = np.clip(cv2.resize(stem, (20, y1 - y0), interpolation=cv2.INTER_LINEAR) * np.array(shade), 0, 255)
    lay(
        canvas,
        s_,
        np.repeat(np.clip((y1 - y0 - np.arange(y1 - y0, dtype=np.float32)) / 45, 0, 1)[:, None], 20, 1),
        int(x - 10),
        y0,
    )


# plain stems behind everything, where there was nothing at all
col = w[92:250, 742:778]
col = np.hstack([col, col[:, ::-1]])
back = np.zeros((330, KEEP + 80, 3), np.uint8)
for x in range(0, KEEP + 80, 72):
    back[:, x : x + 72] = cv2.resize(np.roll(col, rng.integers(0, 72), 1), (72, 330))[:, : back.shape[1] - x]
g = gone[:330, :KEEP, None]
g = np.clip((g - 0.25) * 2.2, 0, 1)
marsh = top[:, :KEEP].copy()
fade = np.interp(np.arange(330), [0, 200, 330], [1, 0.9, 0])[:, None, None]
marsh[:330] = (back[:, :KEEP] * g * fade + marsh[:330] * (1 - g * fade)).astype(np.uint8)


def missing(x, y, hw=60, hh=60):
    if birdonly[max(0, y - 6) : max(1, y + 2 * hh + 20), max(0, x - hw - 8) : max(1, x + hw + 8)].any():
        return 0
    a_ = gone[max(0, y) : max(1, y + 2 * hh), max(0, x - hw) : min(W, x + hw)]
    return a_.mean() if a_.size else 0


def foot(x, y):
    x = min(max(x, 0), KEEP - 1)
    y = max(y, 1)
    while y < 470 and gone[y, x] > 0.35 and not birdonly[y, max(0, x - 14) : x + 14].any():
        y += 1
    return y + 6


def thicket(y, step, off, need, sizes):
    for i, x in enumerate(range(off, KEEP + 80, step)):
        x += int(rng.integers(-16, 17))
        yy = y + int(rng.integers(-16, 17))
        inside = any(x0 - 14 < x < x1 + 14 and yy + 100 < y1 + 8 for x0, x1, y1 in UP)
        if missing(x, yy) < need:
            continue
        sc = rng.uniform(*sizes)
        sh = rng.uniform(0.93, 1.1) * np.array([rng.uniform(0.95, 1.1), 1, rng.uniform(0.93, 1.03)])
        U = (U1, U2)[int(rng.integers(0, 2))]
        hgt = int(U[0].shape[0] * sc)
        inside or stalk(marsh, x + (2 if U is U1 else 0), yy + hgt - 6, foot(x, yy + hgt), sh)
        umbel(marsh, U, x, yy, sc, bool(rng.integers(0, 2)), sh)


thicket(-62, 112, 20, 0.5, (1.0, 1.15))
thicket(8, 124, 75, 0.5, (0.95, 1.1))
thicket(92, 118, 10, 0.52, (0.9, 1.08))
thicket(185, 122, 60, 0.5, (0.9, 1.05))
thicket(285, 118, 20, 0.5, (0.85, 1.0))
for x, y in ((420, 70), (1130, 20), (1890, 60), (2330, 95), (880, 300)):
    im, m = LO
    lay(marsh, im, m, x - im.shape[1] // 2, y)
# leaves over the feet of the reeds
rw = leaves.shape[1]
row = np.zeros((Y1 - Y0, KEEP, 3), np.uint8)
rm = np.zeros((Y1 - Y0, KEEP, 3), np.uint8)
xs = list(range(683 - 3 * (rw - 40), KEEP, rw - 40))
for x in xs:
    if x + rw <= 0:
        continue
    a1 = max(0, -x)
    b1 = min(rw, KEEP - x)
    ov = 40
    t = np.dstack([leaves, red * 255])
    if x <= 0 or not row.any():
        row[:, x + a1 : x + b1] = leaves[:, a1:b1]
        rm[:, x + a1 : x + b1] = red[:, a1:b1, None] * 255
        continue
    both = np.vstack([row, rm])
    new = np.vstack([leaves, np.repeat(red[..., None] * 255, 3, 2)])
    c6 = both.copy()
    seam(c6, new[:, a1:], x + a1, 0, ov, right=False)
    row, rm = c6[: Y1 - Y0], c6[Y1 - Y0 :]
al = cv2.GaussianBlur(rm[..., 0].astype(np.float32) / 255, (0, 0), 0.8)
lay(marsh, row[: T - Y0], al[: T - Y0], 0, Y0)
base[:T, :KEEP] = marsh
for i, x in enumerate(range(-40, KEEP, 318)):
    lay(base[:, :KEEP], sc_, cv2.GaussianBlur(sm.astype(np.float32), (0, 0), 0.6), x, 635)
base[645:652, :KEEP] = np.minimum(base[645:652, :KEEP], np.array([40, 36, 38], np.uint8))


# ---- birds
def bird(x, y, ang, sc, flip):
    ys, xs_ = np.nonzero(a)
    p = 8
    im = w[ys.min() - p : ys.max() + p, xs_.min() - p : xs_.max() + p]
    m = a[ys.min() - p : ys.max() + p, xs_.min() - p : xs_.max() + p].astype(np.float32)
    if flip:
        im, m = im[:, ::-1], m[:, ::-1]
    h, wd = m.shape
    D = int(1.3 * np.hypot(h, wd))
    M = cv2.getRotationMatrix2D((wd / 2, h / 2), ang, sc)
    M[:, 2] += (D / 2 - wd / 2, D / 2 - h / 2)
    im = cv2.warpAffine(im, M, (D, D), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    m = cv2.GaussianBlur(cv2.warpAffine(m, M, (D, D), flags=cv2.INTER_LINEAR), (0, 0), 0.7)
    lay(base, im, m, x - D // 2, y - D // 2)


# the whole dove stands in for the two broken ones
bird(712, 378, -10, 1, False)
bird(1775, 215, 0, 1, True)
# ---- openings: one whole frame, and shadow inside
fr = full[0:205, 3222:3400].copy()
fh, fw = fr.shape[:2]


def shade(x0, y0, x1, y1):
    h_ = y1 - y0
    g_ = np.linspace(0.62, 1.25, h_)[:, None, None] * np.array([22, 34, 56])[None, None]
    base[y0:y1, x0:x1] = np.clip(g_ + rng.normal(0, 1.5, (h_, x1 - x0, 1)), 0, 255)


for x0, x1, foot in UP[:4]:
    wd = x1 - x0
    f = cv2.resize(fr, (wd, fh))
    f[:, : wd // 2] = f[:, ::-1][:, : wd // 2]
    y = foot - fh
    img = np.vstack([np.repeat(f[:1], max(0, y), 0), f]) if y >= 0 else f[-y:]
    base[0:foot, x0:x1] = img
    shade(x0 + 21, 0, x1 - 20, foot - 62)
jamb = full[20:140, 3222:3240].copy()
for x0, x1, foot in LOW[:4]:
    y0 = 412
    hh = 646 - y0
    jj = cv2.resize(jamb, (18, hh))
    base[y0:646, x0:x1] = 0
    base[y0:646, x0 : x0 + 18] = jj
    base[y0:646, x1 - 18 : x1] = jj[:, ::-1]
    base[y0 : y0 + 18, x0:x1] = cv2.rotate(cv2.resize(jamb, (18, x1 - x0)), cv2.ROTATE_90_CLOCKWISE)
    shade(x0 + 19, y0 + 19, x1 - 19, 646)
out = base[:, :KEEP]


def fresh(im, sat=1.22, con=1.1):
    q = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    q[..., 1:] *= sat
    q[..., 0] = np.clip((q[..., 0] - 50) * con + 52, 0, 100)
    return np.clip(cv2.cvtColor(q, cv2.COLOR_LAB2BGR) * 255, 0, 255).astype(np.uint8)


out = fresh(out)
cv2.imwrite(sys.argv[2], out, [cv2.IMWRITE_WEBP_QUALITY, 86])
