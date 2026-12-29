"""Makes the wall, column and ceiling pictures from museum images (credits.md). Usage: make-textures.py <folder of originals> <out folder>"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3:]  # names of the pictures to make, or nothing for all of them
rng = np.random.default_rng(7)

def load(i, box=None, size=None):
    im = Image.open(f"{SRC}/{i}.jpg").convert("RGB")
    if box:
        w, h = im.size
        im = im.crop((int(box[0]*w), int(box[1]*h), int(box[2]*w), int(box[3]*h)))
    if size:
        im = im.resize(size, Image.LANCZOS)
    return np.asarray(im).astype(np.float32) / 255

def noise(n, cells, octaves=5, m=None):
    m = m or n
    out = np.zeros((n, m), np.float32); w = 0
    for o in range(octaves):
        c = cells * 2**o
        if c > n: break
        cm = max(1, c * m // n)
        g = rng.random((c, cm)).astype(np.float32)
        z = nd.zoom(np.pad(g, 2, mode="wrap"), (n / c, m / cm), order=3, mode="grid-wrap", grid_mode=True)
        py, px = int(2*n/c), int(2*m/cm)
        out += z[py:py+n, px:px+m] / 2**o; w += 1 / 2**o
    return out / w

def save(a, name, q=86):
    if ONLY and name not in ONLY: return
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f"{OUT}/{name}.webp", quality=q, method=5)

def normal(h, strength):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    n = np.dstack([-gx, gy, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n * .5 + .5

def blocks(n, rows, seed, joint=2.0):
    """Courses of stone: height (0 in the joints) and a shade for each block."""
    r = np.random.default_rng(seed); h = np.ones((n, n), np.float32); shade = np.zeros((n, n), np.float32)
    edge = np.linspace(0, n, rows + 1).astype(int)
    yy, xx = np.mgrid[0:n, 0:n]
    for k in range(rows):
        cuts = [0]
        while cuts[-1] < n: cuts.append(cuts[-1] + int(r.uniform(1.3, 2.7) * n / rows))
        cuts = np.array(cuts[:-1]) if n - cuts[-2] < n / rows * .8 else np.array(cuts[:-1])
        cuts = np.append(cuts, n); off = int(r.uniform(0, n))
        for a, b in zip(cuts[:-1], cuts[1:]):
            s = r.normal(0, 1)
            xs = (np.arange(a, b) + off) % n
            shade[edge[k]:edge[k+1], xs] = s
            d = np.minimum(np.arange(b - a), b - a - 1 - np.arange(b - a))
            dv = np.minimum(np.arange(edge[k+1]-edge[k]), edge[k+1]-edge[k]-1-np.arange(edge[k+1]-edge[k]))
            h[edge[k]:edge[k+1], xs] = np.minimum(np.clip(d / joint, 0, 1)[None], np.clip(dv / joint, 0, 1)[:, None])
    return h, shade

# --- plain stone, 8 courses
n = 1024
h, sh = blocks(n, 8, 3, 3)
cl, fi = noise(n, 4), noise(n, 48, 4)
pits = np.clip((noise(n, 90, 3) - .62) * 6, 0, 1)
v = .80 + sh * .022 + (cl - .5) * .24 + (fi - .5) * .22 - (1 - h) * .26 - pits * .14
stone = v[..., None] * (np.array([1, .965, .90]) + (cl[..., None] - .5) * np.array([0, -.05, -.12]))
save(stone, "stone"); save(normal(h * .7 + fi * 1.3 + cl * 1.0 - pits * .9, 2.0), "stone-n", 90)

# --- mud brick showing through mud plaster
h2, sh2 = blocks(n, 30, 5, 3)
pl = np.clip((noise(n, 6, 5) - .45) * 9, 0, 1)
fi2, st = noise(n, 60, 4), noise(n, 16, 5)
brick = .80 + sh2 * .03 - (1 - h2) * .12 + (fi2 - .5) * .2
plaster = .90 + (st - .5) * .22 + (fi2 - .5) * .12
streak = nd.gaussian_filter1d(noise(n, 40, 3), 60, axis=0, mode="wrap"); streak = (streak - streak.mean()) / streak.std() * .025
v = brick * (1 - pl) + plaster * pl + streak
mud = v[..., None] * (np.array([1, .95, .87]) * (1 - pl[..., None]) + np.array([1, .975, .93]) * pl[..., None])
save(mud, "mud"); save(normal(h2 * (1 - pl) * .8 + pl * 1.1 + fi2 * .9 + st * 1.4, 2.0), "mud-n", 90)

# --- sand and dust
a, b, c = noise(n, 5, 6), noise(n, 70, 3), noise(n, 220, 2)
g = .82 + (a - .5) * .30 + (b - .5) * .22 + (c - .5) * .25
save(g[..., None] * np.ones(3), "ground", 82)
rip = np.sin((np.mgrid[0:n, 0:n][0] / n * 26 + (a - .5) * 9) * 2 * np.pi) * .5 + .5
save(normal(rip * 1.6 + b * 1.4 + c, 1.6), "ground-n", 88)

# --- paintings taken off their background, so they can sit on our stone
def lift(img, box, size, gain=1.0):
    """Paint only: colour divided by the background nearby, and how strongly each spot is painted."""
    im = load(img, box, size)
    lum = im.mean(2)
    small = nd.zoom(lum, .125, order=1)
    bg = nd.percentile_filter(small, 88, 40)
    bg = nd.gaussian_filter(bg, 14)
    bg = nd.zoom(bg, (lum.shape[0] / bg.shape[0], lum.shape[1] / bg.shape[1]), order=1)[..., None]
    rel = np.clip(im / np.maximum(bg, .25), 0, 1.15)
    sat = im.max(2) - im.min(2)
    dark = np.clip(1 - rel.mean(2), 0, 1)
    paint = np.clip((dark * 2.6 + np.clip(sat - .16, 0, 1) * 2.4 - .16) * gain, 0, 1)
    return rel, nd.gaussian_filter(paint, .6)

def paste(rgb, mask, img, box, x, y, w, hh, gain=1.0):
    r, p = lift(img, box, (w, hh), gain)
    rgb[y:y+hh, x:x+w] = r; mask[y:y+hh, x:x+w] = p

def finish(rgb, mask, name, rows, seed, cut=3.0, white=(.965, .915, .80)):
    H, W = mask.shape
    hb, shb = blocks(max(H, W), rows, seed, 2.5); hb, shb = hb[:H, :W], shb[:H, :W]
    f = noise(max(H, W), 80, 4)[:H, :W]; c = noise(max(H, W), 4, 5)[:H, :W]
    v = 1 + shb * .010 - (1 - hb) * .14 + (f - .5) * .10 + (c - .5) * .12
    wall = v[..., None] * np.array(white)
    flake = np.clip((noise(max(H, W), 24, 5)[:H, :W] - .60) * 10, 0, 1)
    m = (mask * (1 - flake * .55))[..., None]
    pig = np.clip(rgb, 0, 1) ** 1.12
    col = wall * (1 - m) + pig * m * (.93 + (f[..., None] - .5) * .16)
    solid = nd.gaussian_filter(mask, 2.2)
    body = np.clip(nd.gaussian_filter(mask, 9) * 1.5, 0, 1)
    height = hb * .7 + body * cut + solid * cut * .5 + f * .7
    groove = np.clip(solid - nd.gaussian_filter(mask, 6), -1, 1)
    col *= (1 + groove * .10)[..., None]
    save(col, name, 86); save(normal(height, 1.5), name + "-n", 88)
    Image.fromarray((np.clip(mask, 0, 1) * 255).astype(np.uint8)).save(f"/tmp/art/{name}-m.png")

# --- temple walls: two registers, 2048 across
W = 2048
rgb, mask = np.ones((W, W, 3), np.float32), np.zeros((W, W), np.float32)
def band(y, hh, img, box, repeat):
    w = W // repeat
    r, p = lift(img, box, (w, hh), 1.3)
    for k in range(repeat):
        rgb[y:y+hh, k*w:(k+1)*w] = r; mask[y:y+hh, k*w:(k+1)*w] = p
def stripe(y, hh, col):
    rgb[y:y+hh] = col; mask[y:y+hh] = .9
RED, BLUE, GOLD, GREEN = (.62,.20,.12), (.16,.33,.46), (.80,.56,.18), (.24,.42,.33)
band(0, 100, 557794, (.045, .035, .97, .125), 3)
stripe(104, 12, BLUE)
paste(rgb, mask, 548357, (.03, .12, .97, .945), 20, 126, 700, 846)
paste(rgb, mask, 557794, (.04, .175, .96, .955), 740, 126, 512, 846)
paste(rgb, mask, 566408, (.03, .03, .97, .97), 1268, 126, 760, 846)
for y, c in ((976, BLUE), (988, GOLD), (1000, RED)): stripe(y, 10, c)
paste(rgb, mask, 557839, (.03, .05, .97, .95), 40, 1022, 1968, 880, 1.25)
for y, c in ((1908, BLUE), (1922, GOLD), (1936, RED)): stripe(y, 12, c)
stripe(1956, 92, (.36, .27, .21))
finish(rgb, mask, "walls", 16, 11)

# --- columns: one time round is the width
Wc, Hc = 1024, 2048
rgb, mask = np.ones((Hc, Wc, 3), np.float32), np.zeros((Hc, Wc), np.float32)
def cband(y, hh, img, box, repeat):
    w = Wc // repeat
    r, p = lift(img, box, (w, hh), 1.3)
    for k in range(repeat): rgb[y:y+hh, k*w:(k+1)*w] = r; mask[y:y+hh, k*w:(k+1)*w] = p
def cstripe(y, hh, col): rgb[y:y+hh] = col; mask[y:y+hh] = .9
for i, y in enumerate(range(20, 130, 22)): cstripe(y, 16, (BLUE, RED, GOLD, GREEN, RED)[i])
cband(150, 170, 557794, (.045, .035, .97, .125), 1)
cstripe(326, 12, BLUE)
paste(rgb, mask, 557794, (.04, .06, .96, .60), 10, 350, 500, 520)
paste(rgb, mask, 557811, (.05, .03, .95, .58), 520, 350, 494, 520)
for y, c in ((880, GOLD), (896, BLUE), (912, RED)): cstripe(y, 14, c)
paste(rgb, mask, 548357, (.03, .19, .97, .945), 10, 936, 500, 540)
paste(rgb, mask, 566408, (.03, .20, .97, .97), 516, 936, 500, 540)
for y, c in ((1484, RED), (1500, GOLD), (1516, BLUE)): cstripe(y, 14, c)
# the leaves that wrap the foot of a papyrus stem
yy, xx = np.mgrid[0:508, 0:Wc]
for shift, col, top in ((0, (.24,.42,.33), 1.), (.5, (.72,.55,.22), .72), (.25, (.17,.32,.44), .5), (.75, (.60,.22,.14), .5)):
    u = ((xx / Wc * 8 + shift) % 1) - .5
    t = 1 - yy / 508
    half = .46 * np.sqrt(np.clip(1 - t / top, 0, 1))
    leaf = np.abs(u) < half; rim = leaf & (np.abs(u) > half - .045)
    area = rgb[1540:2048]; ma = mask[1540:2048]
    area[leaf] = col; ma[leaf] = .82; area[rim] = (.93, .88, .74); ma[rim] = .5
finish(rgb, mask, "column", 9, 21, 2.4)

# --- a ceiling from a Theban tomb, and capitals from the papyrus pattern
c = load(566615, (.135, .315, .845, .665), (1024, 504)); save(c * .95, "ceiling", 84)
cap = load(548305, (.03, .40, .97, .585), (1024, 300)); save(cap * .95, "capital", 84)
# --- obelisk signs, cut into granite
g = load(544718, (.415, .335, .535, .82), (256, 960))
seam = np.linspace(0, 1, 60)[:, None, None]
g[-60:] = g[-60:] * (1 - seam) + g[:60][::-1] * seam
side = np.abs(np.linspace(-1, 1, 256))[None, :, None]
rough = load(544718, (.72, .60, .80, .80), (256, 960))
g = np.where(side > .93, rough * .6, g)
save(g * np.array([1.12, .96, .90]), "obelisk"); save(normal(nd.gaussian_filter(g.mean(2), 1) * 7, 1.5), "obelisk-n", 88)
