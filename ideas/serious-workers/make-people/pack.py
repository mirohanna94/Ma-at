"""Makes the bodies, hair and clothes of the people on the map, with simpler copies for further away, and packs everything into
people.bin and people-shapes.json. Bodies, hair and clothes are apart, so that the game can put together many different people
(src/movement/looks.js). Everything is white here: the game gives each person their own colours.

python3 pack.py <folder with man/body.npz, woman/body.npz and child/body.npz> <out folder>
This is ideas/raid-on-thebes/make-men/pack.py with the workers' hair, children, and hands that can open.
"""
import json, sys
from pathlib import Path
import ctypes
import meshoptimizer
import numpy as np
from meshoptimizer._loader import lib
from scipy.interpolate import RegularGridInterpolator
from scipy.ndimage import gaussian_filter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

# the Python package forgets to say what this one takes
numbers, whole, bit = ctypes.POINTER(ctypes.c_float), ctypes.POINTER(ctypes.c_uint), ctypes.c_size_t
lib.meshopt_simplifyWithAttributes.argtypes = [whole, whole, bit, numbers, bit, bit, numbers, bit, numbers, bit, ctypes.POINTER(ctypes.c_ubyte), bit, ctypes.c_float, ctypes.c_uint, numbers]
lib.meshopt_simplifyWithAttributes.restype = bit

WORK, OUT = Path(sys.argv[1]), Path(sys.argv[2])
b = dict(np.load(WORK / "man/body.npz"))
BONES = [str(e) for e in b["bones"]]
J = b["joints"]
ARMS = {"man": 0.5, "woman": 0.28, "child": 0.22}  # how much thicker than MakeHuman's they are
SKIN, CLOTH, FIXED, HAIR, EYE, LEATHER = 0, 1, 2, 3, 4, 5
COLLAR = 6  # rows of beads in several colours


class Mesh:
    def __init__(self):
        self.p, self.n, self.u, self.w, self.c, self.f, self.o, self.count = [], [], [], [], [], [], [], 0

    def add(self, p, n, u, w, f, kind, colour=(1, 1, 1), opened=None):
        k = len(p)
        self.o.append(np.zeros((k, 3)) if opened is None else opened)
        self.p.append(p); self.n.append(n); self.u.append(u); self.w.append(w)
        col = np.broadcast_to(np.asarray(colour, float), (k, 3))
        self.c.append(np.concatenate([col, np.full((k, 1), kind)], 1))
        self.f.append(np.asarray(f) + self.count)
        self.count += k
        return self

    def done(self):
        return [np.concatenate(e) for e in (self.p, self.n, self.u, self.w, self.c, self.o, self.f)]


def stronger_arms(body, much):
    """Thicker shoulders, upper arms and forearms, thickest in the middle of a muscle. Elbows, wrists and hands stay as they were.
    `much` is how much further out the skin of the upper arm lies: 0.5 is half as thick again."""
    joints = body["joints"]
    along = [0, 0.18, 0.5, 0.82, 1], [0, 0.22, 0.6, 1]
    thicker = [0.1, 0.35, 1, 0.5, 0.3], [0.3, 0.85, 0.4, 0]
    p, w = body["body_p"], body["body_w"]
    out = np.zeros_like(p)
    for shoulder in (BONES.index("arml"), BONES.index("armr")):
        for bone, at, how in zip((shoulder, shoulder + 1), along, thicker):
            start, way = joints[bone], joints[bone + 1] - joints[bone]
            t = (p - start) @ way / (way @ way)
            aside = p - start - t[:, None] * way
            out += aside * (np.interp(t, at, how) * w[:, bone])[:, None] * much
    body["body_p"] = p + out
    return body


def only(name, keep, puff=0.0):
    """Part of one of the body's shapes: the triangles whose corners are all kept."""
    p, n, u, w, f = (b[name + "_" + k] for k in "pnuwf")
    good = keep(p)
    f = f[good[f].all(1)]
    used = np.unique(f)
    new = np.zeros(len(p), int)
    new[used] = np.arange(len(used))
    only.opened = b[name + "_o"][used] if name == "body" else None
    return p[used] + n[used] * puff, n[used], u[used], w[used], new[f]


def normals(p, f):
    n = np.zeros_like(p)
    c = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]])
    for k in range(3):
        np.add.at(n, f[:, k], c)
    # corners that share a place share a direction
    key = {}
    for k, q in enumerate(map(tuple, p.round(5))):
        key.setdefault(q, []).append(k)
    for l in key.values():
        n[l] = n[l].sum(0)
    return n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)


UNPLEATED = 0.5034  # a place across the cloth where the game draws no pleat. The same everywhere means no pleats at all.
COLUMNS = 96  # how many points go round a piece of cloth


def outline(y, puff, columns=48):
    """How far the hips and thighs reach at one height, all the way round, as a smooth ring."""
    p = b["body_p"]
    near = p[(np.abs(p[:, 1] - y) < 0.022) & (np.abs(p[:, 0]) < 0.30) & (b["body_w"][:, [7, 8, 11, 12, 6, 10]].sum(1) < 0.2)]
    angles = np.linspace(0, 2 * np.pi, columns + 1)[:-1]
    d = np.stack([np.sin(angles), np.cos(angles)], 1)
    reach = (near[:, [0, 2]] @ d.T).max(0)  # the tightest cloth that goes round everything
    ring = np.zeros((columns, 2))
    best = np.full(columns, 1e9)
    for a, r in zip(d, reach + puff):
        t = d @ a
        ok = t > 0.2
        best[ok] = np.minimum(best[ok], r / t[ok])
    return d * best[:, None], angles


def folds(angles, how_many, seed):
    """Folds of hanging linen, seen from above: round on top and narrow in between, no two alike. From 0 to about 1."""
    dice = np.random.default_rng(seed)
    at = (np.arange(how_many) + dice.uniform(-0.32, 0.32, how_many)) * 2 * np.pi / how_many
    wide = dice.uniform(0.5, 1.1, how_many) * 2 * np.pi / how_many * 0.5
    high = dice.uniform(0.35, 1.0, how_many)
    far = np.abs((angles[:, None] - at + np.pi) % (2 * np.pi) - np.pi) / wide
    return (high * np.exp(-(far ** 1.7))).max(1)


def overlap(angles, t):
    """Where one end of the cloth lies over the other: a step that slants down the front."""
    past = (angles - (6.02 - 0.42 * t)) % (2 * np.pi)
    return np.clip(past / 0.05, 0, 1) * np.clip(1 - (past - 0.4) / 2.4, 0, 1)


def grid(rows, columns):
    F = []
    for r in range(rows - 1):
        for k in range(columns):
            a = r * (columns + 1) + k
            F += [[a, a + columns + 1, a + 1], [a + 1, a + columns + 1, a + columns + 2]]
    return np.array(F)


def kilt(top, bottom, flare=0.02, apron=True, colour=(1, 1, 1), kind=CLOTH, puff=0.012, seed=3):
    """A wrapped kilt, or a loincloth without the `apron` in front."""
    rows = 16
    P, U, W = [], [], []
    for r in range(rows + 1):
        # the last row turns in, so that the cloth has an edge
        t = min(r / (rows - 1), 1)
        inside = r == rows
        y = top + (bottom - top) * t
        ring, angles = outline(max(y, 0.62), puff + flare * t, COLUMNS)
        fold = folds(angles, 23 if apron else 17, seed) * (0.003 + 0.015 * t) + 0.004 * t
        ring = ring * (1 + ((fold + 0.007 * overlap(angles, t) - 0.004 * inside) / 0.17)[:, None])
        front = np.exp(-((((angles + np.pi) % (2 * np.pi) - np.pi)) / 0.42) ** 2)
        ring[:, 1] += front * (0.012 + 0.035 * t) * (1 if apron else 0.2)
        for k in list(range(COLUMNS)) + [0]:
            x, z = ring[k]
            P.append([x, y - 0.03 * front[k] * t * apron + 0.012 * np.cos(angles[k]) * (1 - t) - 0.012 * overlap(angles[k], 1) * t + 0.010 * inside, z])
            U.append([1.0 if len(P) % (COLUMNS + 1) == 0 else k / COLUMNS, t])
            w = np.zeros(len(BONES))
            leg = np.clip((t - 0.12) / 0.7, 0, 1) * 0.78
            left = np.clip(0.5 + x / 0.16, 0, 1)
            w[13], w[16], w[0] = leg * left, leg * (1 - left), 1 - leg
            if y > J[0][1]:
                up = np.clip((y - J[0][1]) / 0.16, 0, 1)
                w *= 1 - up
                w[1] += up
            W.append(w)
    P, U, W, F = np.array(P), np.array(U), np.array(W), grid(rows + 1, COLUMNS)
    return P, normals(P, F), U, W, F, kind, colour


def belt(y, high, puff, colour, kind=LEATHER, bone=0):
    P, W, F, U = [], [], [], []
    for r in range(2):
        ring, angles = outline(y + high * (0.5 - r), puff)
        for k in list(range(48)) + [0]:
            P.append([ring[k][0], y + high * (0.5 - r) + 0.012 * np.cos(angles[k]), ring[k][1]])
            w = np.zeros(len(BONES)); w[bone] = 0.6; w[1] = 0.4
            W.append(w); U.append([k / 48, r])
    for k in range(48):
        F += [[k, k + 49, k + 1], [k + 1, k + 49, k + 50]]
    P, F = np.array(P), np.array(F)
    return P, normals(P, F), np.array(U), np.array(W), F, kind, colour


def rod(points, radii, bone, colour, kind=FIXED, sides=7, flat=1.0):
    """A bent rod through some points, for feathers, braids and beards."""
    points = np.asarray(points, float)
    P, F, U = [], [], []
    for k, q in enumerate(points):
        d = points[min(k + 1, len(points) - 1)] - points[max(k - 1, 0)]
        d /= np.linalg.norm(d)
        a = np.cross(d, [0, 0, 1] if abs(d[2]) < 0.9 else [1, 0, 0]); a /= np.linalg.norm(a)
        c = np.cross(d, a)
        for s in range(sides + 1):
            t = 2 * np.pi * s / sides
            P.append(q + radii[k] * (np.cos(t) * a + flat * np.sin(t) * c)); U.append([s / sides, k / len(points)])
    n = sides + 1
    for k in range(len(points) - 1):
        for s in range(sides):
            i = k * n + s
            F += [[i, i + 1, i + n], [i + 1, i + n + 1, i + n]]
    P, F = np.array(P), np.array(F)
    W = np.zeros((len(P), len(BONES))); W[:, bone] = 1
    return P, normals(P, F), np.array(U), W, F, kind, colour


HEAD, eye, crown = 4, b["eye"], b["crown"]
WIDEST_SKULL = 0.09  # beyond this it's an ear


def wig(longer=0.0, kind=HAIR, thick=0.011, bare=False, flare=0.5):
    """Hair or a cloth over the skull, down to the neck. With `bare` the front of the head has lost its hair."""
    p = b["body_p"]
    skull = p[(b["body_w"][:, HEAD] > 0.6) & (p[:, 1] > eye[1] - 0.01) & (np.abs(p[:, 0]) < WIDEST_SKULL)]
    centre = np.array([0, eye[1] + 0.015, (skull[:, 2].max() + skull[:, 2].min()) / 2])
    size = np.array([np.abs(skull[:, 0]).max(), crown[1] - centre[1], (skull[:, 2].max() - skull[:, 2].min()) / 2]) + thick
    rows, cols = 18, 48
    P, U, W, F = [], [], [], []
    for r in range(rows + 1):
        for k in range(cols + 1):
            a = 2 * np.pi * k / cols
            t = min(r / (rows - 1), 1)
            front = np.cos(a)
            low = 0.52 if front > 0.55 else np.interp(front, [-1, 0.2, 0.55], [1.0 + longer, 0.96 + longer * 0.8, 0.60])
            if t <= 0.55:
                g = t / 0.55 * min(low / 0.52, 1) * np.pi / 2 * (0.86 if front > 0.55 else 1)
                q = centre + size * [np.sin(a) * np.sin(g), np.cos(g), np.cos(a) * np.sin(g)]
            else:
                down = (t - 0.55) / 0.45 * max(low - 0.52, 0) * 0.30
                q = centre + size * [np.sin(a) * (1 + down * flare), 0, np.cos(a) * (1 - down * 0.25 * (front < 0))] - [0, down, 0]
                if front > 0.55:
                    q = centre + size * [np.sin(a) * np.sin(0.86 * np.pi / 2), np.cos(0.86 * np.pi / 2), np.cos(a) * np.sin(0.86 * np.pi / 2)]
            if r == rows:  # the last row turns in, so that hair and cloth have a thickness
                q = q - [np.sin(a) * 0.012, -0.004, np.cos(a) * 0.012]
            P.append(q); U.append([k / cols, t])
            w = np.zeros(len(BONES)); d = np.clip((centre[1] - 0.10 - q[1]) / 0.12, 0, 0.7); w[HEAD] = 1 - d; w[2] = d; W.append(w)
    for r in range(rows):
        for k in range(cols):
            i = r * (cols + 1) + k
            F += [[i, i + cols + 1, i + 1], [i + 1, i + cols + 1, i + cols + 2]]
    P, F = np.array(P), np.array(F)
    if bare:
        F = F[P[F].mean(1)[:, 2] < centre[2] + 0.02]
    return P, normals(P, F), np.array(U), np.array(W), F, kind

DROP = 0.0  # how much lower the clothes sit than on a grown man


# ---- simpler copies
def simpler(mesh, target):
    p, n, u, w, c, o, f = mesh
    if target >= len(f):
        return mesh
    at = np.concatenate([n, u, w, c[:, :3], c[:, 3:] * 1.0], 1).astype(np.float32)
    amount = np.concatenate([np.full(3, 0.5 if target > 3000 else 0.25), np.full(2, 0.15 if target > 3000 else 0.02), np.full(w.shape[1], 0.25), np.full(3, 0.4), [0.5]]).astype(np.float32)
    src = np.ascontiguousarray(f.astype(np.uint32).ravel())
    out = np.zeros_like(src)
    place = np.ascontiguousarray(p.astype(np.float32))
    count = meshoptimizer.simplify_with_attributes(out, src, place, at, amount, target_index_count=int(target * 3), target_error=1.0)
    out = out[:count]
    if count > target * 3 * 1.35:
        out = np.zeros_like(src)
        count = meshoptimizer.simplify_sloppy(out, src, place, target_index_count=int(target * 3), target_error=1.0)
        out = out[:count]
    used = np.unique(out)
    new = np.zeros(len(p), int); new[used] = np.arange(len(used))
    return [e[used] for e in (p, n, u, w, c, o)] + [new[out.reshape(-1, 3)]]


def dress(top, bottom, puff=0.016, wide=0.0, seed=5):
    """Linen that hangs straight, from under the arms or from the waist."""
    P, U, W = [], [], []
    rows, knee, hip = 26, J[14][1], J[0][1]
    rings = np.stack([outline(top + (bottom - top) * r / (rows - 1), puff, COLUMNS)[0] for r in range(rows)])
    angles = np.linspace(0, 2 * np.pi, COLUMNS + 1)[:-1]
    # Linen hangs straight from the hips. It doesn't follow the legs back in.
    size = np.linalg.norm(rings, axis=2)
    widest = min(range(rows), key=lambda r: abs(top + (bottom - top) * r / (rows - 1) - hip + 0.06))
    for r in range(widest + 1, rows):
        size[r] = np.maximum(size[r], size[r - 1] * 0.98)
    for _ in range(4):
        size[1:-1] = np.maximum(size[1:-1], (size[:-2] + 2 * size[1:-1] + size[2:]) / 4)
    fold = folds(angles, 19, seed)
    for r in range(rows + 1):
        inside = r == rows  # the last row turns in, so that the cloth has an edge
        r = min(r, rows - 1)
        t = r / (rows - 1)
        y = top + (bottom - top) * t
        low = np.clip((hip + 0.05 - y) / (hip - bottom), 0, 1)
        high = np.clip((y - hip) / 0.12, 0, 1)
        out = fold * (0.022 * low ** 0.8 + 0.003 * high) - 0.005 * low + wide * low - 0.007 * inside
        for k in list(range(COLUMNS)) + [0]:
            x, z = np.sin(angles[k]) * (size[r][k] + out[k]), np.cos(angles[k]) * (size[r][k] + out[k])
            P.append([x, y + 0.012 * inside, z])
            U.append([1.0 if len(P) % (COLUMNS + 1) == 0 else k / COLUMNS, t * 0.8])
            w = np.zeros(len(BONES))
            leg = np.clip((hip + 0.02 - y) / 0.3, 0, 1) * 0.9
            shin = np.clip((knee + 0.09 - y) / 0.18, 0, 1)
            left = np.clip(0.5 + x / 0.2, 0, 1)
            w[13], w[16] = leg * left * (1 - shin), leg * (1 - left) * (1 - shin)
            w[14], w[17] = leg * left * shin, leg * (1 - left) * shin
            chest = np.clip((y - J[1][1]) / 0.12, 0, 1)
            spine = np.clip((y - hip) / 0.1, 0, 1) * (1 - chest)
            w[0], w[1], w[2] = (1 - leg) * (1 - chest - spine), (1 - leg) * spine, (1 - leg) * chest
            W.append(w)
    P, F = np.array(P), grid(rows + 1, COLUMNS)
    return P, normals(P, F), np.array(U), np.array(W), F, CLOTH


def strap(side, top):
    """Over one shoulder, from the front of the dress to the back."""
    p, n, w = b["body_p"], b["body_n"], b["body_w"]
    near = (np.abs(p[:, 0] - side * 0.075) < 0.03) & (p[:, 1] > top - 0.05) & (w[:, [3, 4]].sum(1) < 0.5)
    q, m = p[near], n[near]
    round_ = np.arctan2(q[:, 1] - (top + 0.05), q[:, 2] - J[2][2] - 0.01)
    P, U, W, F = [], [], [], []
    steps = np.linspace(-0.15, np.pi + 0.15, 15)
    for i, a in enumerate(steps):
        d = np.abs((round_ - a + np.pi) % (2 * np.pi) - np.pi)
        close = np.argsort(d)[:6]
        at, out = q[close].mean(0), m[close].mean(0)
        for x in (0.045, 0.105):
            P.append([side * x, at[1], at[2]] + out / np.linalg.norm(out) * 0.014)
            U.append([0.5 + x, i / 30])
            v = np.zeros(len(BONES)); v[2] = 0.85; v[5 if side > 0 else 9] = 0.15
            W.append(v)
    for i in range(len(steps) - 1):
        a = i * 2
        F += [[a, a + 1, a + 2], [a + 1, a + 3, a + 2]]
    P, F = np.array(P), np.array(F)
    if side < 0:
        F = F[:, ::-1]
    return P, normals(P, F), np.array(U), np.array(W), F, CLOTH


def bare():
    """The whole body with its eyes. The game pulls the skin in where clothes cover it, so that it never shows through."""
    m = Mesh()
    m.add(b["body_p"], b["body_n"], b["body_u"], b["body_w"], b["body_f"], SKIN, opened=b["body_o"])
    # where a point of the eye lies seen from in front, with the pupil in the middle
    off = (b["eyes_p"][:, :2] * np.where(b["eyes_p"][:, :1] < 0, [-1, 1], [1, 1]) - b["eye"][:2]) / 0.04 + 0.5
    m.add(b["eyes_p"], b["eyes_n"], off, b["eyes_w"], b["eyes_f"], EYE)
    return m.done()


def ironed(q, f, times, under, out):
    """Cloth doesn't follow every muscle, and its edge is a clean line. It never sinks below `under`."""
    edges = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    both, seen = np.unique(np.sort(edges, 1), axis=0, return_counts=True)
    rim = both[seen == 1]
    on_rim = np.zeros(len(q), bool); on_rim[rim] = True
    inner = both[~on_rim[both].all(1)]
    for _ in range(times):
        total, many = np.zeros_like(q), np.zeros(len(q))
        for one, two in ((0, 1), (1, 0)):
            np.add.at(total, inner[:, one], q[inner[:, two]] * ~on_rim[inner[:, one]][:, None])
            np.add.at(many, inner[:, one], ~on_rim[inner[:, one]])
            np.add.at(total, rim[:, one], q[rim[:, two]]); np.add.at(many, rim[:, one], 1)
        ok = many > 0
        q = q.copy()
        q[ok] = 0.4 * q[ok] + 0.6 * total[ok] / many[ok][:, None]
        q += out * np.maximum(((under - q) * out).sum(1), 0)[:, None]
    return q


def shell(puff, wanted, squeeze, kind=CLOTH, picture=None, smooth=14):
    """Cloth that lies on the body. `wanted` says of each point how much of it is on the part of the body that is meant, and
    `squeeze` moves points beyond the edge back onto it, so that the edge is straight."""
    p, n, w, f = (b["body_" + k] for k in "pnwf")
    # The body has a seam where its picture meets itself, down the back and round the shoulders. Cloth must not come apart there.
    _, first, same = np.unique(p.round(5), axis=0, return_index=True, return_inverse=True)
    f = first[same.reshape(-1)][f]
    keep = wanted(p, w)
    q = p + n * puff
    moved, inside = squeeze(q)
    # A point that would have to move far is left out, so nothing sticks out over a shoulder.
    keep &= np.linalg.norm(moved - q, axis=1) < 0.03
    f = f[keep[f].all(1) & inside[f].any(1)]
    used = np.unique(f)
    new = np.zeros(len(p), int); new[used] = np.arange(len(used))
    q, f = moved[used], new[f]
    q = ironed(q, f, smooth, p[used] + n[used] * puff * 0.6, n[used])
    u = np.stack([np.arctan2(q[:, 0], q[:, 2]) / (2 * np.pi) + 0.5, np.zeros(len(q))], 1) if picture is None else picture(q)
    return q, normals(q, f), u, w[used], f, kind


TORSO, LEFT_ARM, RIGHT_ARM = [0, 1, 2], [5, 6], [9, 10]
on_torso = lambda p, w: w[:, TORSO + [5, 9]].sum(1) > 0.45


def band(side, wide=0.034, puff=0.012, steps=44, columns=4):
    """A strap pulled tight from one shoulder to the other hip and round the back: the body is cut through slantwise, and the
    strap is the tightest loop round each cut."""
    low, high = np.array([-side * 0.13, J[0][1] + 0.07]), np.array([side * 0.10, J[2][1] + 0.33])
    along = (high - low) / np.linalg.norm(high - low)
    across = np.array([-along[1], along[0]])
    p, w, f = b["body_p"], b["body_w"], b["body_f"]
    on = on_torso(p, w)
    edges = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    edges = edges[on[edges].all(1)]
    middle = p[on][:, 2].mean()
    angles = np.linspace(0, 2 * np.pi, steps, endpoint=False)
    ways = np.stack([np.cos(angles), np.sin(angles)], 1)
    centre = np.linalg.norm(high - low) / 2
    q = []
    for d in np.linspace(-wide, wide, columns):
        far = (p[:, :2] - low) @ across - d
        one, two = edges[far[edges[:, 0]] * far[edges[:, 1]] < 0].T
        share = (far[one] / (far[one] - far[two]))[:, None]
        cut = p[one] + (p[two] - p[one]) * share
        flat = np.stack([(cut[:, :2] - low) @ along - centre, cut[:, 2] - middle], 1)
        # How far the outermost line in each direction lies, and from that the corner between each two lines: a tight loop.
        reach = (flat @ ways.T).max(0) + puff
        after, turn = np.roll(reach, -1), 2 * np.pi / steps
        side_ways = np.stack([-ways[:, 1], ways[:, 0]], 1)
        flat = ways * reach[:, None] + side_ways * ((after - reach * np.cos(turn)) / np.sin(turn))[:, None]
        q.append(np.concatenate([low + along * (flat[:, :1] + centre) + across * d, flat[:, 1:] + middle], 1))
    q = np.concatenate(q)
    faces = []
    for c in range(columns - 1):
        for k in range(steps):
            a, z = c * steps + k, c * steps + (k + 1) % steps
            faces += [[a, z, a + steps], [z, z + steps, a + steps]]
    faces = np.array(faces)
    # What would lie under the kilt is left out, or it shows through when the soldier bends.
    faces = faces[(q[faces][:, :, 1] > 1.0).any(1)]
    n = np.tile(np.concatenate([ways[:, :1] * along, ways[:, 1:]], 1), (columns, 1))
    corners = q[faces]
    facing = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    if (facing * n[faces[:, 0]]).sum() < 0:
        faces = faces[:, ::-1]
    near = np.argsort(np.linalg.norm(p[on][None] - q[:, None], axis=2), 1)[:, :6]
    held = w[on][near].mean(1)
    return q, n, np.zeros((len(q), 2)), held / held.sum(1, keepdims=True), faces, CLOTH


def one_shoulder(side, top, puff=0.014):
    """The top of a wrapped robe: over one shoulder, and under the other arm."""
    end, start = np.array([side * 0.055, top + 0.19]), np.array([-side * 0.17, top - 0.02])

    def squeeze(q):
        edge = start[1] + (q[:, 0] - start[0]) * (end[1] - start[1]) / (end[0] - start[0])
        edge = np.where(side * q[:, 0] > side * end[0], 9, edge)
        out = q.copy()
        out[:, 1] = np.minimum(q[:, 1], edge)
        return out, q[:, 1] < edge

    arm = LEFT_ARM if side > 0 else RIGHT_ARM
    wanted = lambda p, w: (w[:, TORSO + arm].sum(1) > 0.55) & (p[:, 1] > top - 0.05) & (np.abs(p[:, 0]) < 0.235) & (w[:, 3] < 0.4)
    return shell(puff, wanted, squeeze)


def cut(p, f, over):
    """Leaves out the part of a surface where `over` is above zero, and cuts the triangles on the line in two."""
    p, over, cuts, F = [*p], over, {}, []

    def between(k, m):
        pair = (min(k, m), max(k, m))
        if pair not in cuts:
            k, m = pair
            cuts[pair] = len(p)
            p.append(p[k] + (p[m] - p[k]) * over[k] / (over[k] - over[m]))
        return cuts[pair]

    for tri in f:
        out = over[tri] > 0
        if out.all():
            continue
        if not out.any():
            F.append(tri)
            continue
        while out[0] or not out[2]:  # so that the first is in and the last is out
            tri, out = np.roll(tri, 1), np.roll(out, 1)
        k, l, m = tri
        if out[1]:
            F.append([k, between(k, l), between(k, m)])
        else:
            F += [[k, l, between(l, m)], [k, between(l, m), between(k, m)]]
    return np.array(p), np.array(F)


def shirt(top, bottom, long, puff=0.014, cloth=0.02, seed=5):
    """A wide shirt in one piece, with a round hole for the neck and sleeves that are cut square to the arms. It is made as one solid
    from the body, a tube round each upper arm, and what hangs from the chest, which flow into each other. Its skin is the cloth."""
    fine = 0.012
    middle = J[3][[0, 2]] + [0, 0.03]
    down = (J[7] - J[6]) / np.linalg.norm(J[7] - J[6])
    knee, hip = J[14][1], J[0][1]
    mirror = lambda q: q * np.stack([np.where(q[:, 0] < 0, -1, 1), np.ones(len(q)), np.ones(len(q))], 1)
    axes = [np.arange(-0.5, 0.5, fine), np.arange(bottom - 0.05, J[3][1] + 0.1, fine), np.arange(-0.3, 0.36, fine)]
    q = np.stack(np.meshgrid(*axes, indexing="ij"), -1).reshape(-1, 3)

    body, facing, holds = b["body_p"], b["body_n"], b["body_w"]
    away, near = cKDTree(body).query(q)
    of_body = away * np.sign(((q - body[near]) * facing[near]).sum(1)) - puff

    side = mirror(q) - J[6]
    along = side @ down
    of_arm = np.linalg.norm(side - np.maximum(along, 0)[:, None] * down, axis=1) - 0.084 - 0.03 * np.clip(along / long, 0, 1.3)

    # It hangs from the chest and shows no waist.
    heights = np.arange(top, bottom - 0.06, -0.03)
    size = np.stack([np.linalg.norm(outline(y, cloth, COLUMNS)[0], axis=1) for y in heights])
    size = np.maximum.accumulate(size * 0.995 ** np.arange(len(heights))[:, None], 0)
    angles = np.linspace(0, 2 * np.pi, COLUMNS + 1)
    low = np.clip((hip + 0.05 - heights) / (hip - bottom), 0, 1)[:, None]
    size = size + folds(angles[:-1], 19, seed) * 0.022 * low ** 0.8 + 0.007 * low
    size = np.concatenate([size, size[:, :1]], 1)
    reach = RegularGridInterpolator((-heights, angles), size)
    outside = lambda p: np.linalg.norm(p[:, [0, 2]], axis=1) - reach(np.stack([np.clip(-p[:, 1], -heights[0], -heights[-1]), np.arctan2(p[:, 0], p[:, 2]) % (2 * np.pi)], 1))
    of_cloth = np.maximum(outside(q), q[:, 1] - top - 0.01)

    def join(one, other, soft):
        share = np.clip(0.5 + (other - one) / (2 * soft), 0, 1)
        return other * (1 - share) + one * share - soft * share * (1 - share)

    whole = gaussian_filter(join(join(of_body, of_arm, 0.03), of_cloth, 0.05).reshape([len(e) for e in axes]), 1.0)
    p, f, _, _ = marching_cubes(whole, 0)
    p = p * fine + [e[0] for e in axes]

    # The edges are cut clean: the lower one, both sleeves, and a round neck that lies lower in front.
    neck = p[:, [0, 2]] - middle - np.stack([np.zeros(len(p)), 0.1 * (J[3][1] - p[:, 1])], 1)
    p, f = cut(p, f, np.where(p[:, 1] > J[3][1] - 0.14, 0.088 - np.linalg.norm(neck, axis=1), -1))
    p, f = cut(p, f, bottom - p[:, 1])
    p, f = cut(p, f, np.where((outside(p) > 0.012) & (p[:, 1] > top - 0.32), (mirror(p) - J[6]) @ down - long, -1))
    # Only the largest piece is the shirt. The chin is not.
    links = coo_matrix((np.ones(len(f) * 2), (np.concatenate([f[:, 0], f[:, 1]]), np.concatenate([f[:, 1], f[:, 2]]))), shape=(len(p), len(p)))
    piece = connected_components(links, directed=False)[1]
    f = f[piece[f[:, 0]] == np.bincount(piece[f[:, 0]]).argmax()]
    used = np.unique(f)
    new = np.zeros(len(p), int); new[used] = np.arange(len(used))
    p, f = p[used], new[f]
    n = normals(p, f)
    if (n * (p - [0, hip, 0])).sum() < 0:
        f, n = f[:, ::-1], -n

    # The shoulders and sleeves move with the body below them, and the rest hangs from the hips and the chest.
    away, near = cKDTree(body).query(p, 8)
    share = 1 / (away + 0.01)
    from_body = (holds[near] * share[:, :, None]).sum(1) / share.sum(1)[:, None]
    from_body[:, [3, 4, 7, 8, 11, 12, 13, 14, 15, 16, 17, 18]] = 0
    from_body /= from_body.sum(1)[:, None] + 1e-9
    leg = np.clip((hip + 0.02 - p[:, 1]) / 0.3, 0, 1) * 0.9
    shin = np.clip((knee + 0.09 - p[:, 1]) / 0.18, 0, 1)
    left = np.clip(0.5 + p[:, 0] / 0.2, 0, 1)
    chest = np.clip((p[:, 1] - J[1][1]) / 0.12, 0, 1)
    spine = np.clip((p[:, 1] - hip) / 0.1, 0, 1) * (1 - chest)
    hangs = np.zeros((len(p), len(BONES)))
    hangs[:, 13], hangs[:, 16] = leg * left * (1 - shin), leg * (1 - left) * (1 - shin)
    hangs[:, 14], hangs[:, 17] = leg * left * shin, leg * (1 - left) * shin
    hangs[:, 0], hangs[:, 1], hangs[:, 2] = (1 - leg) * (1 - chest - spine), (1 - leg) * spine, (1 - leg) * chest
    upper = np.clip((p[:, 1] - top + 0.06) / 0.08, 0, 1)
    upper = np.maximum(upper, np.clip((outside(p) - 0.012) / 0.03, 0, 1) * (p[:, 1] > top - 0.25))
    w = from_body * upper[:, None] + hangs * (1.001 - upper)[:, None]
    links = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    many = np.bincount(links[:, 0], minlength=len(p))[:, None]
    for _ in range(12):
        round_ = np.zeros_like(w)
        np.add.at(round_, links[:, 0], w[links[:, 1]])
        w = 0.4 * w + 0.6 * round_ / many
    v = np.clip((top - p[:, 1]) / (top - bottom), 0, 1) * 0.8 * (upper < 0.5)
    return p, n, np.stack([np.full(len(p), UNPLEATED), v], 1), w, f, CLOTH


def collar(inner=0.066, outer=0.135, puff=0.024):
    """Rows of beads round the neck, lying on the shoulders."""
    middle = J[3][[0, 2]] + [0, 0.012]

    def squeeze(q):
        d = q[:, [0, 2]] - middle
        far = np.linalg.norm(d, axis=1)
        out = q.copy()
        out[:, [0, 2]] = middle + d * (np.clip(far, inner, outer) / far)[:, None]
        return out, (far < outer) & (far > inner)

    def picture(q):
        d = q[:, [0, 2]] - middle
        return np.stack([np.arctan2(d[:, 0], d[:, 1]) / (2 * np.pi) + 0.5, np.clip((np.linalg.norm(d, axis=1) - inner) / (outer - inner), 0, 1)], 1)

    wanted = lambda p, w: (w[:, [2, 3, 5, 9]].sum(1) > 0.5) & (p[:, 1] > J[2][1] + 0.17) & (p[:, 1] < J[4][1] - 0.02)
    return shell(puff, wanted, squeeze, COLLAR, picture)


def skull_ring(high, puff, tall=0.022):
    """A ribbon round the head."""
    p = b["body_p"]
    skull = p[(b["body_w"][:, HEAD] > 0.6) & (np.abs(p[:, 1] - high) < 0.02) & (np.abs(p[:, 0]) < 0.09)]
    middle = (skull[:, 2].max() + skull[:, 2].min()) / 2
    wide, deep = np.abs(skull[:, 0]).max() + puff, (skull[:, 2].max() - skull[:, 2].min()) / 2 + puff
    P, U, F = [], [], []
    for r in range(2):
        for k in range(25):
            a = 2 * np.pi * k / 24
            P.append([np.sin(a) * wide, high + tall * (r - 0.5) - 0.012 * np.cos(a) * -1, middle + np.cos(a) * deep]); U.append([k / 24, r])
    for k in range(24):
        F += [[k, k + 1, k + 25], [k + 1, k + 26, k + 25]]
    P, F = np.array(P), np.array(F)
    W = np.zeros((len(P), len(BONES))); W[:, HEAD] = 1
    return P, normals(P, F), np.array(U), W, F, CLOTH


def flap(top, bottom, wide=0.075):
    """A stiff piece of leather that hangs down in front of a soldier's kilt."""
    P, U, F, W = [], [], [], []
    for r in range(6):
        t = r / 5
        y = top + (bottom - top) * t
        ring, _ = outline(max(y, 0.62), 0.054 + 0.05 * t)
        for k in range(5):
            x = (k / 4 - 0.5) * 2 * wide * (0.55 + 0.6 * t)
            P.append([x, y, ring[0][1] + 0.012 - abs(k - 2) * 0.006]); U.append([k / 4, t])
            w = np.zeros(len(BONES)); leg = 0.4 * t; w[0], w[13], w[16] = 1 - leg, leg / 2, leg / 2; W.append(w)
    for r in range(5):
        for k in range(4):
            i = r * 5 + k
            F += [[i, i + 5, i + 1], [i + 1, i + 5, i + 6]]
    P, F = np.array(P), np.array(F)
    return P, normals(P, F), np.array(U), np.array(W), F, LEATHER


def lock(side=-0.082):
    """The lock that children wore over one ear."""
    high, back = eye[1] + 0.045, eye[2] - 0.085
    points = [[side * 0.80, high + 0.035, back], [side * 1.12, high - 0.01, back], [side * 1.22, high - 0.08, back + 0.004], [side * 1.16, high - 0.15, back + 0.012], [side * 1.05, high - 0.19, back + 0.03]]
    return rod(points, [0.012, 0.021, 0.021, 0.017, 0.006], HEAD, (1, 1, 1), HAIR, 6)


def behind(points, radii, kind=HAIR, sides=7, flat=1.0):
    """Hair at the back of the head: a knot or a plait. The points are measured from the back of the skull."""
    p = b["body_p"]
    skull = p[(b["body_w"][:, HEAD] > 0.6) & (p[:, 1] > eye[1] - 0.03)]
    at = np.array([0, eye[1], skull[:, 2].min()])
    return rod(at + np.array(points), radii, HEAD, (1, 1, 1), kind, sides, flat)


def feather(side=0.05):
    top = crown + [side, -0.02, -0.03]
    return rod([top, top + [0.012, 0.09, -0.02], top + [0.03, 0.17, -0.06], top + [0.05, 0.22, -0.11]], [0.004, 0.017, 0.019, 0.004], HEAD, (1, 1, 1), CLOTH, 5, 0.2)


def together(*parts):
    m = Mesh()
    for part in parts:
        m.add(*part)
    return m.done()


def softness(p, w, n):
    """How far each point moves out when somebody is stout, and in when they're thin. The belly moves most, hands and face hardly.
    It is below zero on the arms, which clothes on the body never cover."""
    navel = J[1][1] + 0.01
    belly = np.exp(-(((p[:, 1] - navel) / 0.13) ** 2)) * np.clip(0.35 + n[:, 2], 0, 1)
    soft = w[:, TORSO] @ np.array([0.5, 0.45, 0.35]) + belly * w[:, TORSO].sum(1) * 0.6
    soft += w[:, [13, 16]].sum(1) * 0.42 + w[:, [14, 17]].sum(1) * 0.2 + w[:, [6, 10]].sum(1) * 0.32 + w[:, [7, 11]].sum(1) * 0.18 + w[:, 3] * 0.3 + w[:, [5, 9]].sum(1) * 0.3
    arms = w[:, [6, 7, 8, 10, 11, 12]].sum(1) > 0.45
    return np.clip(soft, 0.01, 1) * np.where(arms, -1, 1)


def shade(p, n, f, others):
    """How much of the sky each point sees, from 0 to 1: dark under a chin, in the armpits and deep in a fold."""
    dice = np.random.default_rng(1)
    dots = []
    for q, g in [(p, f)] + others:
        one, two, three = (q[g[:, k]] for k in range(3))
        area = np.linalg.norm(np.cross(two - one, three - one), axis=1)
        which = dice.choice(len(g), int(np.ceil(area.sum() / 2 / 0.004 ** 2)), p=area / area.sum())
        x, y = dice.random((2, len(which), 1))
        turn = x + y > 1
        x, y = np.where(turn, 1 - x, x), np.where(turn, 1 - y, y)
        dots.append(one[which] + (two - one)[which] * x + (three - one)[which] * y)
    dots = np.concatenate(dots)
    k = np.arange(90) + 0.5
    high, round_ = 1 - 2 * k / 90, np.pi * (1 + 5 ** 0.5) * k
    ways = np.stack([np.cos(round_) * np.sqrt(1 - high ** 2), high, np.sin(round_) * np.sqrt(1 - high ** 2)], 1)
    ways = ways[high > -0.35]
    light, most = np.zeros(len(p)), np.zeros(len(p))
    start, cell, wide = p + n * 0.008, 0.009, 400
    for d in ways:
        side = np.cross(d, [0, 0, 1] if abs(d[2]) < 0.9 else [1, 0, 0]); side /= np.linalg.norm(side)
        other = np.cross(d, side)
        at = lambda q: (np.clip((q @ side) / cell + wide / 2, 0, wide - 1).astype(int) * wide + np.clip((q @ other - 0.9 * other[1]) / cell + wide / 2, 0, wide - 1).astype(int))
        front = np.full(wide * wide, -1e9)
        np.maximum.at(front, at(dots), dots @ d)
        much = np.maximum(n @ d, 0) * (0.7 + 0.3 * d[1])
        light += much * (front[at(start)] < start @ d + 0.014)
        most += much
    return np.clip(light / np.maximum(most, 1e-6), 0, 1)


LOW, HIGH, OPEN = np.array([-1.0, -0.1, -1.0]), np.array([1.0, 2.3, 1.0]), 0.16
blob, info = bytearray(), {"low": LOW.tolist(), "high": HIGH.tolist(), "open": OPEN, "bodies": {}, "parts": {}}


def put(a):
    while len(blob) % 4:
        blob.append(0)
    at = len(blob)
    blob.extend(a.tobytes())
    return at


def pack(name, whole, targets, covers=None):
    """`covers` is how low and how high these clothes hide the body."""
    levels = []
    p, n, f = whole[0], whole[1], whole[6]
    others = [] if name in ("man", "woman", "child") else [(b["body_p"], b["body_f"])]
    # Skin, cloth and hair are white, so the shade goes where a colour would.
    light = shade(p, n, f, others)[:, None]
    whole = list(whole)
    whole[4] = np.concatenate([np.where(np.isin(whole[4][:, 3:], [SKIN, CLOTH, HAIR]), light, whole[4][:, :3]), whole[4][:, 3:]], 1)
    for target in targets:
        p, n, u, w, c, o, f = simpler(whole, target)
        soft = softness(p, w, n)
        order = np.argsort(-w, 1)[:, :4]
        big = np.take_along_axis(w, order, 1)
        big = big / big.sum(1)[:, None]
        eight = np.floor(big * 255 + 0.5).astype(int)
        eight[:, 0] += 255 - eight.sum(1)
        assert np.abs(o).max() < OPEN, np.abs(o).max()
        with_last = lambda a, last: np.concatenate([a, last], 1)
        levels.append({"points": len(p), "corners": len(f) * 3, "place": put(np.round((p - LOW) / (HIGH - LOW) * 65535).astype(np.uint16)),
                       "facing": put(with_last(np.round(n * 127), np.zeros((len(p), 1))).astype(np.int8)),
                       "picture": put(np.round(np.clip(u, 0, 1) * 65535).astype(np.uint16)), "bones": put(order.astype(np.uint8)), "holds": put(eight.astype(np.uint8)),
                       "paint": put(with_last(np.round(np.clip(c[:, :3], 0, 1) * 255), c[:, 3:] * 40).astype(np.uint8)),
                       "opened": put(with_last(np.round(o / OPEN * 127), np.round(soft * 127)[:, None]).astype(np.int8)), "order": put(f.astype(np.uint16))})
    info["parts"][name] = {"levels": levels, **({"covers": [round(float(e), 3) for e in covers]} if covers else {})}
    print(name, [(l["points"], l["corners"] // 3) for l in levels])


def measure(name):
    info["bodies"][name] = {"joints": b["joints"].round(5).tolist(), "toes": b["toes"].round(4).tolist(), "eye": b["eye"].round(5).tolist(),
                            "grip": {k: b["grip" + k].round(4).tolist() for k in ("atL", "axisL", "palmL", "atR", "axisR", "palmR")}}


HAIRS, SMALL = (1100, 400, 160, 70), (700, 220, 90, 40)
BELT = (0.70, 0.62, 0.47)

# ---- men
b = stronger_arms(b, ARMS["man"])
measure("man")
under = J[2][1] + 0.285  # under the arms
pack("man", bare(), (6500, 1900, 700, 230))
pack("man.curls", together(wig(-0.30, HAIR, 0.014)), HAIRS)
pack("man.bald", together(wig(-0.18, HAIR, 0.009, True)), HAIRS)
pack("man.bob", together(wig(0.10, HAIR, 0.016)), HAIRS)
pack("man.wig", together(wig(0.42, HAIR, 0.018, False, 0.9)), HAIRS)
pack("man.cap", together(wig(-0.44, CLOTH, 0.010)), HAIRS)
pack("man.headcloth", together(wig(0.10, CLOTH, 0.021)), HAIRS)
pack("man.longcloth", together(wig(0.46, CLOTH, 0.022, False, 0.7)), HAIRS)
pack("man.ribbon", together(skull_ring(eye[1] + 0.066, 0.02)), (48, 48, 48, 24))
pack("man.feather", together(feather()), (60, 40, 40, 16))
pack("man.loincloth", together(kilt(1.03, 0.70, 0.016, False)), (1500, 500, 200, 80), (0.74, 0.99))
pack("man.kilt", together(kilt(1.045, 0.60, 0.030), belt(1.035, 0.042, 0.024, BELT)), (1900, 600, 220, 90), (0.64, 1.0))
pack("man.longkilt", together(dress(1.05, 0.30, 0.018, 0.012), belt(1.035, 0.05, 0.03, BELT)), (2000, 640, 240, 100), (0.40, 1.0))
pack("man.tunic", together(shirt(under, 0.56, 0.21)), (2800, 900, 340, 130), (0.62, 1.47))
pack("man.robe", together(dress(under, 0.22, 0.02, 0.012), one_shoulder(1, under)), (2700, 850, 330, 130), (0.34, under - 0.03))
pack("man.sash", together(band(1)), SMALL)
pack("man.sash2", together(band(-1, puff=0.018)), SMALL)
pack("man.collar", together(collar()), SMALL)
pack("man.flap", together(flap(1.02, 0.64)), (60, 40, 40, 16))
# A child is stretched to the height of a man here, so that one set of clothes and distances does for both.
# So is a woman. The game draws them both smaller.
grown = b["crown"][1]


def stretched(name):
    body = stronger_arms(dict(np.load(WORK / name / "body.npz")), ARMS[name])
    taller = grown / body["crown"][1]
    for k in body:
        if k in ("joints", "toes", "crown", "eye", "gripatL", "gripatR") or k.endswith(("_p", "_o")):
            body[k] = body[k] * taller
    return body


# ---- children
b = stretched("child")
# From far away a child reads as a child by its head, so the head is a little larger than life.
neck = b["joints"][3]
for name in ("body", "eyes"):
    share = np.clip(b[name + "_w"][:, 4:5] + 0.4 * b[name + "_w"][:, 3:4], 0, 1)
    b[name + "_p"] = b[name + "_p"] + (b[name + "_p"] - neck) * 0.2 * share
for k in ("eye", "crown"):
    b[k] = b[k] + (b[k] - neck) * 0.2
J, eye, crown = b["joints"], b["eye"], b["crown"]
WIDEST_SKULL = 0.115
DROP = 0.964 - J[0][1]
under = J[2][1] + 0.25
measure("child")
pack("child", bare(), (4600, 1400, 560, 200))
pack("child.lock", together(lock()), (60, 60, 50, 24))
pack("child.bob", together(wig(0.02, HAIR, 0.013)), HAIRS)
pack("child.plait", together(wig(-0.30, HAIR, 0.011), behind([[0, 0.03, 0.02], [0, 0.0, -0.035], [0, -0.09, -0.04], [0, -0.19, -0.02]], [0.012, 0.024, 0.02, 0.006])), HAIRS)
pack("child.kilt", together(kilt(1.03 - DROP, 0.70 - DROP, 0.02, False)), (1500, 500, 200, 80), (0.74 - DROP, 0.99 - DROP))
pack("child.dress", together(dress(under, 0.42, 0.018, 0.012), strap(-1, under), strap(1, under)), (1900, 600, 220, 90), (0.5, under - 0.04))

# ---- women
b = stretched("woman")
J, eye, crown = b["joints"], b["eye"], b["crown"]
WIDEST_SKULL = 0.09
under = J[2][1] + 0.285
measure("woman")
pack("woman", bare(), (6200, 1800, 680, 230))
pack("woman.long", together(wig(0.45)), HAIRS)
pack("woman.loose", together(wig(0.75)), HAIRS)
pack("woman.bob", together(wig(0.08, HAIR, 0.020, False, 0.9)), HAIRS)
pack("woman.curls", together(wig(-0.24, HAIR, 0.015)), HAIRS)
pack("woman.knot", together(wig(-0.30, HAIR, 0.012), behind([[0, 0.06, 0.02], [0, 0.045, -0.02], [0, 0.02, -0.045], [0, -0.005, -0.03]], [0.01, 0.033, 0.036, 0.012])), HAIRS)
pack("woman.scarf", together(wig(-0.26, CLOTH, 0.022)), HAIRS)
pack("woman.headcloth", together(wig(0.40, CLOTH, 0.021)), HAIRS)
pack("woman.ribbon", together(skull_ring(eye[1] + 0.066, 0.02)), (48, 48, 48, 24))
pack("woman.dress", together(dress(under, 0.13), strap(-1, under), strap(1, under)), (2400, 760, 290, 110), (0.25, under - 0.04))
pack("woman.workdress", together(shirt(under, 0.40, 0.17, cloth=0.018)), (2800, 900, 340, 130), (0.52, 1.45))
pack("woman.robe", together(dress(under, 0.13, 0.022, 0.018), one_shoulder(-1, under)), (2700, 850, 330, 130), (0.25, under - 0.03))
pack("woman.belt", together(belt(J[1][1] + 0.06, 0.05, 0.046, (1, 1, 1), CLOTH, 1)), (96, 96, 60, 40))
pack("woman.collar", together(collar(0.062, 0.128)), SMALL)
OUT.mkdir(exist_ok=True)
(OUT / "people.bin").write_bytes(blob)
(OUT / "people-shapes.json").write_text(json.dumps(info, separators=(",", ":")) + "\n")
print(len(blob) // 1024, "KB")
from PIL import Image
for name in ("skin", "marks"):
    Image.open(WORK / f"man/{name}.png").save(OUT / f"people-{name}.webp", quality=80)
