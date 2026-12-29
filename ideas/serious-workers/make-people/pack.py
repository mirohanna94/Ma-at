"""Dresses the people of the map, makes simpler copies for further away, and packs everything into people.bin and people-shapes.json.

python3 pack.py <folder with man/body.npz, woman/body.npz and child/body.npz> <out folder>
This is ideas/raid-on-thebes/make-men/pack.py with the workers' hair, children, and hands that can open.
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
b = dict(np.load(WORK / "man/body.npz"))
BONES = [str(e) for e in b["bones"]]
J = b["joints"]
SKIN, CLOTH, FIXED, HAIR, EYE, LEATHER = 0, 1, 2, 3, 4, 5
CLOAK = 6  # a cloth with painted bands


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


DROP = 0.0  # how much lower the clothes sit than on a grown man


def man(covered=0.70):
    """The body, without the part of it that the kilt always hides, so that it never shows through."""
    m = Mesh()
    hands = b["body_w"][:, [6, 7, 8, 10, 11, 12]].sum(1) > 0.3
    m.add(*only("body", lambda p: (p[:, 1] < covered - DROP) | (p[:, 1] > 0.985 - DROP) | hands), SKIN)
    m.o[-1] = only.opened
    e = b["eyes_p"]
    m.add(e, b["eyes_n"], b["eyes_u"], b["eyes_w"], b["eyes_f"], EYE)
    return m


# The colours and clothes are those of the people on the game's map (src/art/people-models.js), so that they are the same people.
HAIR_COLOUR = (0.012, 0.009, 0.008)


def egyptian():
    """A bare chest, a white kilt and black hair down to the shoulders."""
    m = man(0.62)
    m.add(*kilt(1.045, 0.60, 0.030))
    m.add(*belt(1.035, 0.042, 0.024, (0.70, 0.62, 0.47)))
    m.add(*wig(0, HAIR_COLOUR, 0.10))
    return m.done()


def cropped():
    m = man(0.60)
    m.add(*kilt(1.04, 0.58, 0.036))
    m.add(*belt(1.03, 0.042, 0.024, (0.70, 0.62, 0.47)))
    m.add(*wig(0, HAIR_COLOUR, -0.30, HAIR, 0.013))
    return m.done()


def officer():
    m = man(0.52)
    m.add(*kilt(1.045, 0.50, 0.05))
    m.add(*belt(1.035, 0.06, 0.02, (0.80, 0.56, 0.20), FIXED))
    m.add(*wig(0, (0.93, 0.86, 0.70), 0.10, CLOTH, 0.021))
    return m.done()


def townsman():
    m = man()
    m.add(*kilt(1.03, 0.68, 0.02, False))
    return m.done()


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


def child():
    """A shaven head with the lock that children wore over one ear, and a short kilt."""
    m = man()
    m.add(*kilt(1.03 - DROP, 0.70 - DROP, 0.02, False))
    side, high, back = -0.082, eye[1] + 0.045, eye[2] - 0.085
    lock = [[side * 0.80, high + 0.035, back], [side * 1.12, high - 0.01, back], [side * 1.22, high - 0.08, back + 0.004], [side * 1.16, high - 0.15, back + 0.012], [side * 1.05, high - 0.19, back + 0.03]]
    m.add(*rod(lock, [0.012, 0.021, 0.021, 0.017, 0.006], HEAD, HAIR_COLOUR, HAIR, 6))
    return m.done()


def dress(top, bottom, colour):
    """A straight linen dress from under the arms to the ankles, on two straps."""
    P, U, W, F = [], [], [], []
    rows, knee, hip = 20, J[14][1], J[0][1]
    rings = np.stack([outline(top + (bottom - top) * r / (rows - 1), 0.016)[0] for r in range(rows)])
    angles = np.linspace(0, 2 * np.pi, 49)[:-1]
    # Linen hangs straight from the hips. It doesn't follow the legs back in.
    size = np.linalg.norm(rings, axis=2)
    widest = min(range(rows), key=lambda r: abs(top + (bottom - top) * r / (rows - 1) - hip + 0.06))
    for r in range(widest + 1, rows):
        size[r] = np.maximum(size[r], size[r - 1] * 0.975)
    for _ in range(3):
        size[1:-1] = np.maximum(size[1:-1], (size[:-2] + 2 * size[1:-1] + size[2:]) / 4)
    for r in range(rows):
        t = r / (rows - 1)
        y = top + (bottom - top) * t
        low = np.clip((hip - y) / (hip - bottom), 0, 1)
        folds = (np.sin(angles * 14) * 0.005 + np.sin(angles * 5 + 1) * 0.006) * low
        for k in list(range(48)) + [0]:
            x, z = np.sin(angles[k]) * (size[r][k] + folds[k]), np.cos(angles[k]) * (size[r][k] + folds[k])
            P.append([x, y, z])
            U.append([1.0 if len(P) % 49 == 0 else k / 48, t * 0.8])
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
    for r in range(rows - 1):
        for k in range(48):
            a = r * 49 + k
            F += [[a, a + 49, a + 1], [a + 1, a + 49, a + 50]]
    P, F = np.array(P), np.array(F)
    return P, normals(P, F), np.array(U), np.array(W), F, CLOTH, colour


def strap(side, top, colour):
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
    return P, normals(P, F), np.array(U), np.array(W), F, CLOTH, colour


def woman(colour, hair):
    """A long dress and long hair. No man on the map wears either."""
    top, bottom = J[2][1] + 0.285, 0.13
    m = Mesh()
    hands = b["body_w"][:, [6, 7, 8, 10, 11, 12]].sum(1) > 0.3
    m.add(*only("body", lambda p: (p[:, 1] < bottom + 0.12) | (p[:, 1] > top - 0.04) | hands), SKIN)
    m.o[-1] = only.opened
    m.add(b["eyes_p"], b["eyes_n"], b["eyes_u"], b["eyes_w"], b["eyes_f"], EYE)
    m.add(*dress(top, bottom, colour))
    for side in (-1, 1):
        m.add(*strap(side, top, colour))
    m.add(*wig(0, HAIR_COLOUR, hair))
    return m.done()


LOW, HIGH, OPEN = np.array([-1.0, -0.1, -1.0]), np.array([1.0, 2.15, 1.0]), 0.16
blob, info = bytearray(), {"low": LOW.tolist(), "high": HIGH.tolist(), "open": OPEN, "bodies": {}, "kinds": {}}


def put(a):
    while len(blob) % 4:
        blob.append(0)
    at = len(blob)
    blob.extend(a.tobytes())
    return at


def pack(name, whole, body, targets):
    levels = []
    for target in targets:
        p, n, u, w, c, o, f = simpler(whole, target)
        order = np.argsort(-w, 1)[:, :4]
        big = np.take_along_axis(w, order, 1)
        big = big / big.sum(1)[:, None]
        eight = np.floor(big * 255 + 0.5).astype(int)
        eight[:, 0] += 255 - eight.sum(1)
        assert np.abs(o).max() < OPEN, np.abs(o).max()
        with_kind = lambda a, last: np.concatenate([a, last], 1)
        levels.append({"points": len(p), "corners": len(f) * 3, "place": put(np.round((p - LOW) / (HIGH - LOW) * 65535).astype(np.uint16)),
                       "facing": put(with_kind(np.round(n * 127), np.zeros((len(p), 1))).astype(np.int8)),
                       "picture": put(np.round(np.clip(u, 0, 1) * 65535).astype(np.uint16)), "bones": put(order.astype(np.uint8)), "holds": put(eight.astype(np.uint8)),
                       "paint": put(with_kind(np.round(np.clip(c[:, :3], 0, 1) * 255), c[:, 3:] * 40).astype(np.uint8)),
                       "opened": put(with_kind(np.round(o / OPEN * 127), np.zeros((len(p), 1))).astype(np.int8)), "order": put(f.astype(np.uint16))})
    info["kinds"][name] = {"body": body, "levels": levels}
    print(name, [(l["points"], l["corners"] // 3) for l in levels])


def measure(name):
    info["bodies"][name] = {"joints": b["joints"].round(5).tolist(), "toes": b["toes"].round(4).tolist(), "eye": b["eye"].round(5).tolist(),
                            "grip": {k: b["grip" + k].round(4).tolist() for k in ("atL", "axisL", "palmL", "atR", "axisR", "palmR")}}


measure("man")
for name, make in {"bobbedHair": egyptian, "shortHair": cropped, "headcloth": officer, "shaven": townsman}.items():
    pack(name, make(), "man", (3600, 1000, 300))
# A child is stretched to the height of a man here, so that one set of clothes and distances does for both.
# So is a woman. The game draws them both smaller.
grown = b["crown"][1]


def stretched(name):
    body = dict(np.load(WORK / name / "body.npz"))
    taller = grown / body["crown"][1]
    for k in body:
        if k in ("joints", "toes", "crown", "eye", "gripatL", "gripatR") or k.endswith(("_p", "_o")):
            body[k] = body[k] * taller
    return body


b = stretched("child")
# From far away a child reads as a child by its head, so the head is a little larger than life.
neck = b["joints"][3]
for name in ("body", "eyes"):
    share = np.clip(b[name + "_w"][:, 4:5] + 0.4 * b[name + "_w"][:, 3:4], 0, 1)
    b[name + "_p"] = b[name + "_p"] + (b[name + "_p"] - neck) * 0.2 * share
for k in ("eye", "crown"):
    b[k] = b[k] + (b[k] - neck) * 0.2
J, eye, crown = b["joints"], b["eye"], b["crown"]
DROP = 0.964 - J[0][1]
measure("child")
pack("sidelock", child(), "child", (1800, 700, 250))
b = stretched("woman")
J, eye, crown = b["joints"], b["eye"], b["crown"]
measure("woman")
pack("longHair", woman((1, 1, 1), 0.45), "woman", (3000, 900, 300))
# People in mourning wore pale blue-grey linen, and left their hair loose.
pack("widow", woman((0.50, 0.57, 0.65), 0.75), "woman", (3000, 900, 300))
OUT.mkdir(exist_ok=True)
(OUT / "people.bin").write_bytes(blob)
(OUT / "people-shapes.json").write_text(json.dumps(info, separators=(",", ":")) + "\n")
print(len(blob) // 1024, "KB")
from PIL import Image
for name in ("skin", "marks"):
    Image.open(WORK / f"man/{name}.png").save(OUT / f"people-{name}.webp", quality=80)
