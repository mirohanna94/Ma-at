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

# the Python package forgets to say what this one takes
numbers, whole, bit = ctypes.POINTER(ctypes.c_float), ctypes.POINTER(ctypes.c_uint), ctypes.c_size_t
lib.meshopt_simplifyWithAttributes.argtypes = [whole, whole, bit, numbers, bit, bit, numbers, bit, numbers, bit, ctypes.POINTER(ctypes.c_ubyte), bit, ctypes.c_float, ctypes.c_uint, numbers]
lib.meshopt_simplifyWithAttributes.restype = bit

WORK, OUT = Path(sys.argv[1]), Path(sys.argv[2])
b = dict(np.load(WORK / "man/body.npz"))
BONES = [str(e) for e in b["bones"]]
J = b["joints"]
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
WIDEST_SKULL = 0.09  # beyond this it's an ear


def wig(longer=0.0, kind=HAIR, thick=0.011, bare=False, flare=0.5):
    """Hair or a cloth over the skull, down to the neck. With `bare` the front of the head has lost its hair."""
    p = b["body_p"]
    skull = p[(b["body_w"][:, HEAD] > 0.6) & (p[:, 1] > eye[1] - 0.01) & (np.abs(p[:, 0]) < WIDEST_SKULL)]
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
                q = centre + size * [np.sin(a) * (1 + down * flare), 0, np.cos(a) * (1 - down * 0.25 * (front < 0))] - [0, down, 0]
                if front > 0.55:
                    q = centre + size * [np.sin(a) * np.sin(0.86 * np.pi / 2), np.cos(0.86 * np.pi / 2), np.cos(a) * np.sin(0.86 * np.pi / 2)]
            P.append(q); U.append([k / cols, t])
            w = np.zeros(len(BONES)); d = np.clip((centre[1] - 0.10 - q[1]) / 0.12, 0, 0.7); w[HEAD] = 1 - d; w[2] = d; W.append(w)
    for r in range(rows - 1):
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


def dress(top, bottom, puff=0.016, wide=0.0):
    """Linen that hangs straight, from under the arms or from the waist."""
    P, U, W, F = [], [], [], []
    rows, knee, hip = 20, J[14][1], J[0][1]
    rings = np.stack([outline(top + (bottom - top) * r / (rows - 1), puff)[0] for r in range(rows)])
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
        folds = (np.sin(angles * 14) * 0.005 + np.sin(angles * 5 + 1) * 0.006) * low + wide * low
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
    return P, normals(P, F), np.array(U), np.array(W), F, CLOTH


def bare():
    """The whole body with its eyes. The game pulls the skin in where clothes cover it, so that it never shows through."""
    m = Mesh()
    m.add(b["body_p"], b["body_n"], b["body_u"], b["body_w"], b["body_f"], SKIN, opened=b["body_o"])
    m.add(b["eyes_p"], b["eyes_n"], b["eyes_u"], b["eyes_w"], b["eyes_f"], EYE)
    return m.done()


def shell(puff, wanted, squeeze, kind=CLOTH, picture=None):
    """Cloth that lies on the body. `wanted` says of each point how much of it is on the part of the body that is meant, and
    `squeeze` moves points beyond the edge back onto it, so that the edge is straight."""
    p, n, w, f = (b["body_" + k] for k in "pnwf")
    keep = wanted(p, w)
    q = p + n * puff
    moved, inside = squeeze(q)
    # A point that would have to move far is left out, so nothing sticks out over a shoulder.
    keep &= np.linalg.norm(moved - q, axis=1) < 0.03
    f = f[keep[f].all(1) & inside[f].any(1)]
    used = np.unique(f)
    new = np.zeros(len(p), int); new[used] = np.arange(len(used))
    q, f = moved[used], new[f]
    u = np.stack([np.arctan2(q[:, 0], q[:, 2]) / (2 * np.pi) + 0.5, np.zeros(len(q))], 1) if picture is None else picture(q)
    return q, n[used], u, w[used], f, kind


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


def sleeves(top, long, puff=0.013):
    """The shoulders and short sleeves of a tunic, with a round hole for the neck."""

    middle = J[3][[0, 2]] + [0, 0.012]

    def squeeze(q):
        d = q[:, [0, 2]] - middle
        far = np.linalg.norm(d, axis=1)
        high = q[:, 1] > J[2][1] + 0.2
        out = q.copy()
        out[:, [0, 2]] = np.where(high[:, None], middle + d * (np.maximum(far, 0.085) / far)[:, None], out[:, [0, 2]])
        out[:, 0] = np.clip(out[:, 0], -long, long)
        return out, (np.abs(q[:, 0]) < long) & ((far > 0.085) | ~high)

    wanted = lambda p, w: (w[:, TORSO + LEFT_ARM + RIGHT_ARM].sum(1) > 0.5) & (np.abs(p[:, 0]) < long + 0.03) & (p[:, 1] > top - 0.05) & (w[:, 3] < 0.35)
    return shell(puff, wanted, squeeze)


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
        ring, _ = outline(max(y, 0.62), 0.05 + 0.035 * t)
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


HAIRS, SMALL = (600, 240, 80), (400, 140, 44)
BELT = (0.70, 0.62, 0.47)

# ---- men
measure("man")
under = J[2][1] + 0.285  # under the arms
pack("man", bare(), (3300, 900, 260))
pack("man.curls", together(wig(-0.30, HAIR, 0.014)), HAIRS)
pack("man.bald", together(wig(-0.18, HAIR, 0.009, True)), HAIRS)
pack("man.bob", together(wig(0.10, HAIR, 0.016)), HAIRS)
pack("man.wig", together(wig(0.42, HAIR, 0.018, False, 0.9)), HAIRS)
pack("man.cap", together(wig(-0.34, CLOTH, 0.016)), HAIRS)
pack("man.headcloth", together(wig(0.10, CLOTH, 0.021)), HAIRS)
pack("man.longcloth", together(wig(0.46, CLOTH, 0.022, False, 0.7)), HAIRS)
pack("man.ribbon", together(skull_ring(eye[1] + 0.066, 0.02)), (48, 48, 24))
pack("man.feather", together(feather()), (40, 40, 16))
pack("man.loincloth", together(kilt(1.03, 0.70, 0.016, False)), (700, 260, 90), (0.74, 0.99))
pack("man.kilt", together(kilt(1.045, 0.60, 0.030), belt(1.035, 0.042, 0.024, BELT)), (900, 300, 100), (0.64, 1.0))
pack("man.longkilt", together(dress(1.05, 0.30, 0.018, 0.012), belt(1.035, 0.05, 0.03, BELT)), (1000, 320, 110), (0.40, 1.0))
pack("man.tunic", together(dress(under, 0.56, 0.02, 0.012), sleeves(under, 0.29)), (1500, 480, 150), (0.62, 1.47))
pack("man.robe", together(dress(under, 0.22, 0.02, 0.012), one_shoulder(1, under)), (1400, 450, 150), (0.34, under - 0.03))
pack("man.sash", together(band(1)), SMALL)
pack("man.sash2", together(band(-1, puff=0.018)), SMALL)
pack("man.collar", together(collar()), SMALL)
pack("man.flap", together(flap(1.02, 0.64)), (40, 40, 16))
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
pack("child", bare(), (1700, 620, 210))
pack("child.lock", together(lock()), (60, 50, 24))
pack("child.bob", together(wig(0.02, HAIR, 0.013)), HAIRS)
pack("child.plait", together(wig(-0.30, HAIR, 0.011), behind([[0, 0.03, 0.02], [0, 0.0, -0.035], [0, -0.09, -0.04], [0, -0.19, -0.02]], [0.012, 0.024, 0.02, 0.006])), HAIRS)
pack("child.kilt", together(kilt(1.03 - DROP, 0.70 - DROP, 0.02, False)), (700, 260, 90), (0.74 - DROP, 0.99 - DROP))
pack("child.dress", together(dress(under, 0.42, 0.018, 0.012), strap(-1, under), strap(1, under)), (900, 300, 100), (0.5, under - 0.04))

# ---- women
b = stretched("woman")
J, eye, crown = b["joints"], b["eye"], b["crown"]
WIDEST_SKULL = 0.09
under = J[2][1] + 0.285
measure("woman")
pack("woman", bare(), (2800, 820, 250))
pack("woman.long", together(wig(0.45)), HAIRS)
pack("woman.loose", together(wig(0.75)), HAIRS)
pack("woman.bob", together(wig(0.08, HAIR, 0.020, False, 0.9)), HAIRS)
pack("woman.curls", together(wig(-0.24, HAIR, 0.015)), HAIRS)
pack("woman.knot", together(wig(-0.30, HAIR, 0.012), behind([[0, 0.06, 0.02], [0, 0.045, -0.02], [0, 0.02, -0.045], [0, -0.005, -0.03]], [0.01, 0.033, 0.036, 0.012])), HAIRS)
pack("woman.scarf", together(wig(-0.26, CLOTH, 0.022)), HAIRS)
pack("woman.headcloth", together(wig(0.40, CLOTH, 0.021)), HAIRS)
pack("woman.ribbon", together(skull_ring(eye[1] + 0.066, 0.02)), (48, 48, 24))
pack("woman.dress", together(dress(under, 0.13), strap(-1, under), strap(1, under)), (1200, 360, 120), (0.25, under - 0.04))
pack("woman.workdress", together(dress(under, 0.40, 0.018, 0.012), sleeves(under, 0.27)), (1500, 480, 150), (0.52, 1.45))
pack("woman.robe", together(dress(under, 0.13, 0.022, 0.018), one_shoulder(-1, under)), (1400, 450, 150), (0.25, under - 0.03))
pack("woman.belt", together(belt(J[1][1] + 0.06, 0.05, 0.046, (1, 1, 1), CLOTH, 1)), (96, 96, 40))
pack("woman.collar", together(collar(0.062, 0.128)), SMALL)
OUT.mkdir(exist_ok=True)
(OUT / "people.bin").write_bytes(blob)
(OUT / "people-shapes.json").write_text(json.dumps(info, separators=(",", ":")) + "\n")
print(len(blob) // 1024, "KB")
from PIL import Image
for name in ("skin", "marks"):
    Image.open(WORK / f"man/{name}.png").save(OUT / f"people-{name}.webp", quality=80)
