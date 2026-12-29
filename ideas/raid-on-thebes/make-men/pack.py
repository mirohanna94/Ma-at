"""Dresses the bodies, makes simpler copies for men further away, and packs it all into men.bin and men.json.

python3 pack.py <folder with the soldiers' body.npz> <out folder> <folder with the body.npz of ordinary people>
"""
import json, sys
from pathlib import Path
import ctypes
import meshoptimizer
import numpy as np
from meshoptimizer._loader import lib

# the Python package forgets to say what this one takes
numbers, whole, bit = ctypes.POINTER(ctypes.c_float), ctypes.POINTER(ctypes.c_uint), ctypes.c_size_t
lib.meshopt_simplifyWithAttributes.argtypes = [whole, whole, bit, numbers, bit, bit, numbers, bit, numbers, bit, ctypes.POINTER(ctypes.c_ubyte), bit, ctypes.c_float, ctypes.c_uint, numbers]
lib.meshopt_simplifyWithAttributes.restype = bit

WORK, OUT = Path(sys.argv[1]), Path(sys.argv[2])
b = dict(np.load(WORK / "body.npz"))
BONES = [str(e) for e in b["bones"]]
J = b["joints"]
SKIN, CLOTH, FIXED, HAIR, EYE, LEATHER = 0, 1, 2, 3, 4, 5
CLOAK = 6  # a cloth with painted bands


class Mesh:
    def __init__(self):
        self.p, self.n, self.u, self.w, self.c, self.f, self.count = [], [], [], [], [], [], 0

    def add(self, p, n, u, w, f, kind, colour=(1, 1, 1)):
        k = len(p)
        self.p.append(p); self.n.append(n); self.u.append(u); self.w.append(w)
        col = np.broadcast_to(np.asarray(colour, float), (k, 3))
        self.c.append(np.concatenate([col, np.full((k, 1), kind)], 1))
        self.f.append(np.asarray(f) + self.count)
        self.count += k
        return self

    def done(self):
        return [np.concatenate(e) for e in (self.p, self.n, self.u, self.w, self.c, self.f)]


def only(name, keep, puff=0.0):
    """Part of one of the body's shapes: the triangles whose corners are all kept."""
    p, n, u, w, f = (b[name + "_" + k] for k in "pnuwf")
    good = keep(p)
    f = f[good[f].all(1)]
    used = np.unique(f)
    new = np.zeros(len(p), int)
    new[used] = np.arange(len(used))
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


def outline(y, puff):
    """How far the hips and thighs reach at one height, all the way round, as a smooth ring."""
    p = b["body_p"]
    near = p[(np.abs(p[:, 1] - y) < 0.022) & (np.abs(p[:, 0]) < 0.30) & (b["body_w"][:, [7, 8, 11, 12, 6, 10]].sum(1) < 0.2)]
    angles = np.linspace(0, 2 * np.pi, 49)[:-1]
    d = np.stack([np.sin(angles), np.cos(angles)], 1)
    reach = (near[:, [0, 2]] @ d.T).max(0)  # the tightest cloth that goes round everything
    ring = np.zeros((48, 2))
    best = np.full(48, 1e9)
    for a, r in zip(d, reach + puff):
        t = d @ a
        ok = t > 0.2
        best[ok] = np.minimum(best[ok], r / t[ok])
    return d * best[:, None], angles


def kilt(top, bottom, flare=0.02, apron=True, colour=(1, 1, 1), kind=CLOTH, puff=0.012, gap=None):
    """A wrapped kilt. `gap` leaves it open at one side."""
    rows = 9
    P, U, W = [], [], []
    fold = np.random.default_rng(3).random(48)
    for r in range(rows):
        t = r / (rows - 1)
        y = top + (bottom - top) * t
        ring, angles = outline(max(y, 0.62), puff + flare * t)
        wave = (np.sin(angles * 16) * 0.004 + np.sin(angles * 7 + 1) * 0.006) * t
        ring = ring * (1 + (wave / 0.17)[:, None])
        front = np.exp(-((((angles + np.pi) % (2 * np.pi) - np.pi)) / 0.42) ** 2)
        ring[:, 1] += front * (0.012 + 0.035 * t) * (1 if apron else 0.2)
        for k in list(range(48)) + [0]:
            x, z = ring[k]
            P.append([x, y - 0.03 * front[k] * t * apron + 0.012 * np.cos(angles[k]) * (1 - t), z - 0.0])
            U.append([k / 48 if len(P) % 49 else 1.0, t])
            w = np.zeros(len(BONES))
            leg = np.clip((t - 0.12) / 0.7, 0, 1) * 0.78
            left = np.clip(0.5 + x / 0.16, 0, 1)
            w[13], w[16], w[0] = leg * left, leg * (1 - left), 1 - leg
            if y > J[0][1]:
                up = np.clip((y - J[0][1]) / 0.16, 0, 1)
                w *= 1 - up
                w[1] += up
            W.append(w)
    P, U, W = np.array(P), np.array(U), np.array(W)
    F = []
    for r in range(rows - 1):
        for k in range(48):
            a = r * 49 + k
            F += [[a, a + 49, a + 1], [a + 1, a + 49, a + 50]]
    F = np.array(F)
    if gap:
        mid = U[F][:, :, 0].mean(1)
        F = F[(mid < gap[0]) | (mid > gap[1])]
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


def wig(lines, colour, longer=0.0, kind=HAIR, thick=0.011):
    """Hair or a cloth over the skull, down to the neck."""
    p = b["body_p"]
    skull = p[(b["body_w"][:, HEAD] > 0.6) & (p[:, 1] > eye[1] - 0.01) & (np.abs(p[:, 0]) < 0.09)]
    centre = np.array([0, eye[1] + 0.015, (skull[:, 2].max() + skull[:, 2].min()) / 2])
    size = np.array([np.abs(skull[:, 0]).max(), crown[1] - centre[1], (skull[:, 2].max() - skull[:, 2].min()) / 2]) + thick
    rows, cols = 12, 30
    P, U, W, F = [], [], [], []
    for r in range(rows):
        for k in range(cols + 1):
            a = 2 * np.pi * k / cols
            t = r / (rows - 1)
            front = np.cos(a)
            low = 0.52 if front > 0.55 else np.interp(front, [-1, 0.2, 0.55], [1.0 + longer, 0.96 + longer * 0.8, 0.60])
            if t <= 0.55:
                g = t / 0.55 * min(low / 0.52, 1) * np.pi / 2 * (0.86 if front > 0.55 else 1)
                q = centre + size * [np.sin(a) * np.sin(g), np.cos(g), np.cos(a) * np.sin(g)]
            else:
                down = (t - 0.55) / 0.45 * max(low - 0.52, 0) * 0.30
                q = centre + size * [np.sin(a) * (1 + down * 0.5), 0, np.cos(a) * (1 - down * 0.25 * (front < 0))] - [0, down, 0]
                if front > 0.55:
                    q = centre + size * [np.sin(a) * np.sin(0.86 * np.pi / 2), np.cos(0.86 * np.pi / 2), np.cos(a) * np.sin(0.86 * np.pi / 2)]
            P.append(q); U.append([k / cols, t])
            w = np.zeros(len(BONES)); d = np.clip((centre[1] - 0.10 - q[1]) / 0.12, 0, 0.7); w[HEAD] = 1 - d; w[2] = d; W.append(w)
    for r in range(rows - 1):
        for k in range(cols):
            i = r * (cols + 1) + k
            F += [[i, i + cols + 1, i + 1], [i + 1, i + cols + 1, i + cols + 2]]
    P, F = np.array(P), np.array(F)
    return P, normals(P, F), np.array(U), np.array(W), F, kind, colour


def cloak(colour, kind=CLOTH):
    """The long open cloak of the Libyans, tied on one shoulder and hanging down the back."""
    cols, rows = 26, 16
    P, U, W, F = [], [], [], []
    body = b["body_p"][b["body_w"][:, [6, 7, 8, 10, 11, 12]].sum(1) < 0.55]
    for r in range(rows):
        t = r / (rows - 1)
        y = 1.47 - t * 1.02
        near = body[np.abs(body[:, 1] - max(y, 0.86)) < 0.03]
        for k in range(cols):
            # from the front of the right hip, round the back, to the front of the left side
            a = np.interp(k, [0, cols - 1], [np.pi * 0.42, np.pi * 1.78])
            d = np.array([np.sin(a), np.cos(a)])
            reach = (near[:, [0, 2]] @ d).max() + 0.014 + 0.05 * t
            reach *= 1 + 0.05 * np.sin(k * 1.9) * t + 0.03 * np.sin(k * 0.8 + 2) * t
            q = np.array([d[0] * reach, y, d[1] * reach])
            over = np.clip(1 - t / 0.16, 0, 1)
            q[1] += 0.03 * over * (1 if d[0] < 0.1 else -2.4 * d[0])
            P.append(q); U.append([k / (cols - 1) * 3, t * 2])
            w = np.zeros(len(BONES))
            c = np.clip(1.15 - t * 2.4, 0, 1); h = np.clip(1 - abs(t - 0.45) * 2.6, 0, 1); leg = np.clip((t - 0.42) * 1.5, 0, 0.62)
            left = np.clip(0.5 + q[0] / 0.3, 0, 1)
            w[2], w[0], w[13], w[16] = c, h + 0.12, leg * left, leg * (1 - left)
            W.append(w / w.sum())
    for r in range(rows - 1):
        for k in range(cols - 1):
            i = r * cols + k
            F += [[i, i + cols, i + 1], [i + 1, i + cols, i + cols + 1]]
    P, F = np.array(P), np.array(F)
    return P, normals(P, F), np.array(U), np.array(W), F, kind, colour


def man(covered=0.745):
    """The body, without the part of it that the kilt always hides, so that it never shows through."""
    m = Mesh()
    hands = b["body_w"][:, [6, 7, 8, 10, 11, 12]].sum(1) > 0.3
    m.add(*only("body", lambda p: (p[:, 1] < covered) | (p[:, 1] > 0.985) | hands), SKIN)
    e = b["eyes_p"]
    m.add(e, b["eyes_n"], b["eyes_u"], b["eyes_w"], b["eyes_f"], EYE)
    return m


# The colours and clothes are those of the people on the game's map (src/art/people-models.js), so that they are the same people.
HAIR_COLOUR = (0.012, 0.009, 0.008)


def egyptian():
    """A bare chest, a white kilt and black hair down to the shoulders."""
    m = man(0.665)
    m.add(*kilt(1.045, 0.60, 0.030))
    m.add(*belt(1.035, 0.042, 0.024, (0.70, 0.62, 0.47)))
    m.add(*wig(0, HAIR_COLOUR, 0.10))
    return m.done()


def cropped():
    m = man(0.645)
    m.add(*kilt(1.04, 0.58, 0.036))
    m.add(*belt(1.03, 0.042, 0.024, (0.70, 0.62, 0.47)))
    m.add(*wig(0, HAIR_COLOUR, -0.36, HAIR, 0.0075))
    return m.done()


def officer():
    m = man(0.565)
    m.add(*kilt(1.045, 0.50, 0.05))
    m.add(*belt(1.035, 0.06, 0.02, (0.80, 0.56, 0.20), FIXED))
    m.add(*wig(0, (0.93, 0.86, 0.70), 0.10, CLOTH))
    return m.done()


def libyan():
    m = man(0.815)
    m.add(*kilt(1.03, 0.76, 0.01, False, (0.55, 0.36, 0.22), LEATHER))
    m.add(*cloak((1, 1, 1), CLOAK))
    c = b["crown"]
    dark = (0.045, 0.024, 0.015)
    m.add(*wig(0, dark, -0.12))
    m.add(*rod([[0.083, eye[1] + 0.04, eye[2] - 0.075], [0.098, eye[1] - 0.02, eye[2] - 0.07], [0.10, eye[1] - 0.09, eye[2] - 0.062], [0.095, eye[1] - 0.15, eye[2] - 0.045], [0.09, eye[1] - 0.185, eye[2] - 0.02]], [0.016, 0.018, 0.016, 0.012, 0.004], HEAD, dark, HAIR))
    m.add(*rod([[0, eye[1] - 0.105, eye[2] - 0.002], [0, eye[1] - 0.135, eye[2] + 0.012], [0, eye[1] - 0.172, eye[2] + 0.018]], [0.026, 0.018, 0.003], HEAD, dark, HAIR))
    for s, lean in ((1, 0.035), (-1, -0.05)):
        m.add(*rod([[s * 0.02, c[1] - 0.01, c[2] - 0.05], [s * 0.028 + lean * 0.4, c[1] + 0.09, c[2] - 0.075], [s * 0.03 + lean, c[1] + 0.19, c[2] - 0.13], [s * 0.03 + lean * 1.4, c[1] + 0.24, c[2] - 0.19]], [0.004, 0.018, 0.02, 0.005], HEAD, (0.90, 0.85, 0.74), FIXED, 5, 0.18))
    return m.done()


def townsman():
    m = man()
    m.add(*kilt(1.03, 0.68, 0.02, False))
    return m.done()


# ---- simpler copies
def simpler(mesh, target):
    p, n, u, w, c, f = mesh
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
    return [e[used] for e in (p, n, u, w, c)] + [new[out.reshape(-1, 3)]]


blob, info = bytearray(), {"bones": BONES, "joints": J.round(5).tolist(), "toes": b["toes"].round(4).tolist(), "crown": b["crown"].round(4).tolist(),
                           "eye": b["eye"].round(5).tolist(), "low": [-1.0, -0.1, -1.0], "high": [1.0, 2.15, 1.0], "grip": {k: b["grip" + k].round(4).tolist() for k in ("atL", "axisL", "palmL", "atR", "axisR", "palmR")}, "kinds": {}}
LOW, HIGH = np.array([-1.0, -0.1, -1.0]), np.array([1.0, 2.15, 1.0])


def put(a):
    while len(blob) % 4:
        blob.append(0)
    at = len(blob)
    blob.extend(a.tobytes())
    return at


people = dict(np.load(Path(sys.argv[3]) / "body.npz"))
for name, make in {"egyptian": egyptian, "cropped": cropped, "officer": officer, "libyan": libyan, "townsman": townsman}.items():
    if name == "townsman":  # another body on the same bones: every part is moved to where the soldiers have theirs
        shift = J - people["joints"]
        for part in ("body", "eyes", "skirt", "hair", "tights"):
            people[part + "_p"] = people[part + "_p"] + people[part + "_w"] / np.maximum(people[part + "_w"].sum(1, keepdims=True), 1e-9) @ shift
        b.update(people)
    whole, levels = make(), []
    for target in (15000, 4200, 1100, 330):
        p, n, u, w, c, f = simpler(whole, target)
        order = np.argsort(-w, 1)[:, :4]
        big = np.take_along_axis(w, order, 1)
        big = big / big.sum(1)[:, None]
        eight = np.floor(big * 255 + 0.5).astype(int)
        eight[:, 0] += 255 - eight.sum(1)
        levels.append({"points": len(p), "corners": len(f) * 3, "p": put(np.round((p - LOW) / (HIGH - LOW) * 65535).astype(np.uint16)), "n": put(np.round(n * 127).astype(np.int8)),
                       "u": put(np.round(np.clip(u / 3, 0, 1) * 65535).astype(np.uint16)), "b": put(order.astype(np.uint8)), "w": put(eight.astype(np.uint8)),
                       "c": put(np.concatenate([np.round(np.clip(c[:, :3], 0, 1) * 255), c[:, 3:] * 40], 1).astype(np.uint8)), "i": put(f.astype(np.uint16))})
    info["kinds"][name] = levels
    print(name, [(l["points"], l["corners"] // 3) for l in levels])
OUT.mkdir(exist_ok=True)
(OUT / "men.bin").write_bytes(blob)
(OUT / "men.json").write_text(json.dumps(info, separators=(",", ":")))
print(len(blob) // 1024, "KB")
from PIL import Image
for name in ("skin", "marks"):
    Image.open(WORK / f"{name}.png").save(OUT / f"{name}.webp", quality=88)
