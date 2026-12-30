"""Turns recordings of real people (CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu, free to use) into moves for our bodies.

python3 moves.py <cmu_2020_dfe3e9e0.h5> <humanoid_CMU_V2020.xml> <folder with body.npz> <out folder>
Both files are DeepMind's copy of the recordings, from the Python package dm_control.
"""
import json, sys
from pathlib import Path
import xml.etree.ElementTree as ElementTree
import h5py
import numpy as np

RATE = 30
FILE, MODEL, WORK, OUT = h5py.File(sys.argv[1]), sys.argv[2], Path(sys.argv[3]), Path(sys.argv[4])
body = np.load(WORK / "body.npz")
BONES, J = [str(e) for e in body["bones"]], body["joints"]


def matrix(q):
    w, x, y, z = np.moveaxis(q / np.linalg.norm(q, axis=-1, keepdims=True), -1, 0)
    return np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x),
                     2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)], -1).reshape(q.shape[:-1] + (3, 3))


def quaternion(m):
    out = np.zeros(m.shape[:-2] + (4,))
    t = np.stack([m[..., 0, 0] + m[..., 1, 1] + m[..., 2, 2], m[..., 0, 0], m[..., 1, 1], m[..., 2, 2]], -1)
    pick = t.argmax(-1)
    for k in range(4):
        s = pick == k
        a = m[s]
        if k == 0:
            q = np.stack([1 + t[s][:, 0], a[:, 2, 1] - a[:, 1, 2], a[:, 0, 2] - a[:, 2, 0], a[:, 1, 0] - a[:, 0, 1]], -1)
        else:
            i, j, l = k - 1, k % 3, (k + 1) % 3
            q = np.zeros((len(a), 4))
            q[:, 0] = a[:, l, j] - a[:, j, l]
            q[:, 1 + i] = 1 + a[:, i, i] - a[:, j, j] - a[:, l, l]
            q[:, 1 + j] = a[:, j, i] + a[:, i, j]
            q[:, 1 + l] = a[:, l, i] + a[:, i, l]
        out[s] = q / np.linalg.norm(q, axis=1)[:, None]
    return out


names, rest, places, parent = [], [], [], []


def walk(node, above):
    for child in node.findall("body"):
        at = np.array([float(e) for e in (child.get("pos") or "0 0 0").split()])
        q = np.array([float(e) for e in (child.get("quat") or "1 0 0 0").split()])
        k = len(names)
        names.append(child.get("name"))
        parent.append(above)
        rest.append((rest[above] if above >= 0 else np.eye(3)) @ matrix(q))
        places.append((places[above] + rest[above] @ at) if above >= 0 else np.zeros(3))
        walk(child, k)


walk(ElementTree.parse(MODEL).getroot().find("worldbody"), -1)
rest, places = np.array(rest), np.array(places)
at = lambda n: places[names.index(n)]
FROM = {"hips": "root", "spine": "lowerback", "chest": "thorax", "neck": "lowerneck", "head": "head"}
for s in "lr":
    FROM |= {"clavicle" + s: s + "clavicle", "arm" + s: s + "humerus", "fore" + s: s + "radius", "hand" + s: s + "hand", "thigh" + s: s + "femur", "shin" + s: s + "tibia", "foot" + s: s + "foot"}


def between(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    v, c = np.cross(a, b), a @ b
    k = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + k + k @ k / (1 + c)


bone = lambda n: J[BONES.index(n)]
fit = {b: np.eye(3) for b in BONES}
for s in "lr":
    side = s.upper()
    for chain in ((("arm", "fore", "humerus", "radius"), ("fore", "hand", "radius", "wrist"), ("hand", None, "wrist", "fingers")), (("thigh", "shin", "femur", "tibia"), ("shin", "foot", "tibia", "foot"))):
        so_far = np.eye(3)
        for ours, ours_end, theirs, theirs_end in chain:
            end = bone(ours_end + s) if ours_end else body["gripat" + side] - 0.032 * body["grippalm" + side]
            so_far = between(so_far @ (end - bone(ours + s)), at(s + theirs_end) - at(s + theirs)) @ so_far
            fit[ours + s] = so_far
print({k: (places[names.index(k)]).round(2).tolist() for k in ("lradius", "lwrist", "lfingers", "ltibia", "lfoot", "ltoes", "head")})

UP = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float)  # their up is z, ours is y
SCALE = (bone("thighl")[1] - bone("footl")[1]) / (np.linalg.norm(at("lfemur") - at("ltibia")) + np.linalg.norm(at("ltibia") - at("lfoot")))
index = [names.index(FROM[b]) for b in BONES]
back = np.array([rest[i].T @ fit[b] for b, i in zip(BONES, index)])
# the recordings leave out the root, which turns with the first hip, and add the eyes after the head
index = [max(i - 1, 0) if i <= names.index("head") else i for i in index]
ABOVE = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 0, 16, 17]


def read(clip):
    w = FILE["CMU_" + clip + "/walkers/walker_0"]
    dt = float(FILE["CMU_" + clip].attrs.get("dt", 0.03))
    q = w["body_quaternions"][:].T.reshape(-1, 31, 4)
    p = w["body_positions"][:].T.reshape(-1, 31, 3)
    r = np.einsum("ij,tbjk,bkl->tbil", UP, matrix(q[:, index]), back)
    # The recorded knees never come straight, not even when somebody stands at rest, so this takes out what is always there.
    for name, angle in (("thigh", 6), ("shin", -18)):
        a = np.radians(angle)
        less = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
        for s in "lr":
            r[:, BONES.index(name + s)] = r[:, BONES.index(name + s)] @ less
    root = p[:, 0] @ UP.T * SCALE
    # the hips of our body sit lower than theirs, where the thighs begin
    off = r[:, 0] @ (0.5 * (at("lfemur") + at("rfemur")) * 1.0)
    root = root + off * SCALE
    quats, times = quaternion(r), np.arange(len(r)) * dt
    for t in range(1, len(quats)):  # the short way round
        quats[t] *= np.where((quats[t] * quats[t - 1]).sum(-1) < 0, -1, 1)[:, None]
    new = np.arange(0, times[-1], 1 / RATE)
    k = np.clip(np.searchsorted(times, new, "right") - 1, 0, len(times) - 2)
    f = ((new - times[k]) / dt)[:, None, None]
    quats = quats[k] * (1 - f) + quats[k + 1] * f
    return quats / np.linalg.norm(quats, axis=-1, keepdims=True), root[k] * (1 - f[:, 0]) + root[k + 1] * f[:, 0]


def stand(quats, root):
    """Where every joint is."""
    r = matrix(quats)
    out = np.zeros((len(quats), len(BONES), 3))
    out[:, 0] = root
    for b in range(1, len(BONES)):
        out[:, b] = out[:, ABOVE[b]] + r[:, ABOVE[b]] @ (J[b] - J[ABOVE[b]])
    return out, r


def times_(a, b):
    w1, x1, y1, z1 = np.moveaxis(a, -1, 0)
    w2, x2, y2, z2 = np.moveaxis(b, -1, 0)
    return np.stack([w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2, w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2], -1)


def spin(quats, root, angle):
    q = np.array([np.cos(angle / 2), 0, np.sin(angle / 2), 0])
    m = matrix(q)
    return times_(np.broadcast_to(q, quats.shape), quats), root @ m.T


def facing(quats):
    d = matrix(quats[:, 0]) @ np.array([0, 0, 1.0])
    d = d[:, [0, 2]].sum(0)
    return np.arctan2(d[0], d[1])


def mirrored(quats, root):
    swap = [BONES.index(b[:-1] + {"l": "r", "r": "l"}[b[-1]]) if b[:-1] in ("clavicle", "arm", "fore", "hand", "thigh", "shin", "foot") else k for k, b in enumerate(BONES)]
    return quats[:, swap] * [1, 1, -1, -1], root * [-1, 1, 1]


def cut(clip, start, end, loop=False, by="face", mirror=False, turn=0.0, backwards=False, hand=None):
    """One piece of a recording, turned so that it goes forwards. With `hand` ("r" or "l") that is where the blow lands, and the time of the blow comes back too."""
    quats, root = read(clip)
    if mirror:
        quats, root = mirrored(quats, root)
    a, b = int(start * RATE), min(int(end * RATE), len(quats) - 1)
    if loop:  # the pair of moments that look most alike
        place, _ = stand(quats, root)
        pose = place - root[:, None] * [1, 0, 1]
        # turned to face the same way, so that a slow turn doesn't matter
        best = (1e9, a, b)
        shortest = loop if isinstance(loop, float) else 0.6
        for i in range(a, b - int(shortest * RATE)):
            for j in range(i + int(shortest * RATE), min(b, i + int(shortest * 2.2 * RATE) + 2)):
                d = np.abs(pose[i] - pose[j]).mean() + np.abs((pose[min(i + 2, len(pose) - 1)] - pose[i]) - (pose[min(j + 2, len(pose) - 1)] - pose[j])).mean() * 2
                if d < best[0]:
                    best = (d, i, j)
        _, a, b = best
    q, r = quats[a:b + 1].copy(), root[a:b + 1].copy()
    if backwards:
        q, r = q[::-1].copy(), r[::-1].copy()
    if by == "path":
        d = r[-1] - r[0]
        angle = np.arctan2(d[0], d[2])
    elif by == "face":
        angle = facing(q)
    elif by == "end":
        angle = facing(q[-3:])
    else:
        angle = facing(q[:3])
    hit = None
    if hand:
        place, _ = stand(q, r)
        limb, root_of = ("footr", "thighr") if hand == "foot" else ("hand" + hand, "arm" + hand)  # a kick is a blow too
        fist, hips = place[:, BONES.index(limb)], place[:, 0]
        away = np.hypot(*(fist - place[:, BONES.index(root_of)])[:, [0, 2]].T)
        speed = np.linalg.norm(np.gradient(fist - hips, axis=0), axis=1)
        fastest = int(speed.argmax())
        hit = fastest + int(away[fastest:fastest + 7].argmax())
        d = (fist - hips)[max(hit - 1, 0):hit + 2].mean(0)
        angle = np.arctan2(d[0], d[2])
    q, r = spin(q, r, -angle + turn)
    r[:, [0, 2]] -= r[0, [0, 2]] if by != "end" else r[-1, [0, 2]]
    speed = 0.0
    if loop:
        n = len(q)
        blend = np.linspace(0, 1, n)[:, None]
        speed = float(np.hypot(*(r[-1] - r[0])[[0, 2]]) / ((n - 1) / RATE))
        drift = (r[-1] - r[0]) * blend
        drift[:, 1] = (r[-1, 1] - r[0, 1]) * blend[:, 0]
        r = r - drift
        # the last picture becomes the first, bit by bit
        gap = np.where((q[0] * q[-1]).sum(-1, keepdims=True) < 0, -1, 1) * q[0] - q[-1]
        q = q + gap * (blend[:, None] ** 1.0 - 0.5 * 0)
        q /= np.linalg.norm(q, axis=-1, keepdims=True)
        q, r = q[:-1], r[:-1]
    place, m = stand(q, r)
    # the soles touch the ground: the lowest foot over the whole move, taking a middling low one so a glitch doesn't count
    soles = np.minimum.reduce([(place[:, BONES.index("foot" + s)] + m[:, BONES.index("foot" + s)] @ v)[:, 1] for s in "lr" for v in (np.array([0, -0.075, -0.05]), np.array([0.02 if s == "l" else -0.02, -0.075, 0.13]))])
    r[:, 1] -= np.percentile(soles, 12)
    return q, r, speed, hit


LIST = json.load(open(Path(__file__).parent / "moves.json"))
if len(sys.argv) > 5:  # look at raw recordings: name:start:end ...
    LIST = {p.split(":")[0] + "@" + p.split(":")[1]: {"clip": p.split(":")[0], "start": float(p.split(":")[1]), "end": float(p.split(":")[2]), "by": "start"} for p in sys.argv[5:]}
blob, info = bytearray(), {"rate": RATE, "moves": {}}
for name, o in LIST.items():
    q, r, speed, hit = cut(o["clip"], o.get("start", 0), o.get("end", 999), o.get("loop", False), o.get("by", "face"), o.get("mirror", False), o.get("turn", 0), o.get("backwards", False), o.get("hand"))
    info["moves"][name] = {"at": len(blob), "frames": len(q), "loop": bool(o.get("loop")), "speed": round(speed, 3), **({"hit": round(hit / RATE, 3), "hand": o["hand"]} if hit is not None else {}), **{k: v for k, v in o.items() if k in ("tags",)}}
    # numbers for each picture: where the hips are, in half millimetres, then four for each bone
    blob += np.concatenate([np.round(r * 2000), np.round(q.reshape(len(q), -1) * 32767)], 1).astype("<i2").tobytes()
    print(f"{name:12s} {len(q)/RATE:5.2f} s  speed {speed:4.2f}  moved {r[-1].round(2).tolist()} hit {hit and hit / RATE}")
(OUT / "moves.bin").write_bytes(blob)
(OUT / "moves.json").write_text(json.dumps(info, separators=(",", ":")))
print(len(blob) // 1024, "KB")
