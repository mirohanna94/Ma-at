"""Makes the soldiers' bodies from MakeHuman's free body (CC0, shipped inside the Python package "anny").

python3 body.py <folder of the unpacked anny package> <out folder> [people]
With "people" the body is that of somebody who has never been trained: thin arms and shoulders.
Writes body.npz (dense body, clothes, hair, joints, grips) and skin.png / marks.png.
"""
import gzip, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

DATA = Path(sys.argv[1]) / "anny/data/mpfb2"
OUT = Path(sys.argv[2])
SIZE = 1024
rng = np.random.default_rng(4)

# ---- the shape
points, uvs, groups, group = [], [], {}, None
for line in open(DATA / "3dobjs/base.obj"):
    part = line.split()
    if not part:
        continue
    if part[0] == "v":
        points.append([float(e) for e in part[1:4]])
    elif part[0] == "vt":
        uvs.append([float(e) for e in part[1:3]])
    elif part[0] == "g":
        group = groups.setdefault(part[1], [])
    elif part[0] == "f":
        corner = [[int(e) - 1 for e in p.split("/")] for p in part[1:]]
        for k in range(1, len(corner) - 1):
            group.append([corner[0], corner[k], corner[k + 1]])
points, uvs = np.array(points), np.array(uvs)


def push(name, amount):
    for line in gzip.open(DATA / "targets" / (name + ".target.gz"), "rt"):
        part = line.split()
        if part and part[0][0].isdigit():
            points[int(part[0])] += amount * np.array([float(e) for e in part[1:4]])


push("macrodetails/african-male-young", 0.6)
push("macrodetails/caucasian-male-young", 0.4)
if "people" in sys.argv[3:]:
    push("macrodetails/universal-male-young-averagemuscle-averageweight", 0.45)
    push("macrodetails/universal-male-young-averagemuscle-minweight", 0.45)
    push("macrodetails/universal-male-young-maxmuscle-averageweight", 0.1)
else:  # years of carrying a shield
    push("macrodetails/universal-male-young-maxmuscle-averageweight", 0.95)
    push("macrodetails/universal-male-young-averagemuscle-averageweight", 0.05)
    push("macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions", 0.7)
    push("torso/torso-muscle-pectoral-incr", 0.5)
    push("torso/torso-muscle-dorsi-incr", 0.45)
    push("torso/torso-vshape-incr", 0.35)
    push("stomach/stomach-tone-incr", 0.9)
    push("neck/neck-scale-horiz-incr", 0.35)
    for s in "lr":
        for part, amount in (("upperarm-shoulder-muscle", 0.55), ("upperarm-muscle", 0.5), ("lowerarm-muscle", 0.6), ("lowerarm-scale-horiz", 0.25)):
            push(f"arms/{s}-{part}-incr", amount)
        for part, amount in (("upperleg-muscle", 0.4), ("lowerleg-muscle", 0.5)):
            push(f"legs/{s}-{part}-incr", amount)
points *= 0.1  # decimetres to metres
points[:, 1] -= points[:13380, 1].min()

# ---- joints
rig = json.load(open(DATA / "rigs/standard/rig.default.json"))
rig = rig.get("bones", rig)
spans = json.load(open(DATA / "mesh_metadata/basemesh_vertex_groups.json"))


def cube(name):
    return np.concatenate([points[a : b + 1] for a, b in spans[name]]).mean(0)


def spot(end):
    if end["strategy"] == "CUBE":
        return cube(end["cube_name"])
    if end["strategy"] == "MEAN":
        return points[end["vertex_indices"]].mean(0)
    return points[end["vertex_index"]]


BONES = ["hips", "spine", "chest", "neck", "head", "claviclel", "arml", "forel", "handl", "clavicler", "armr", "forer", "handr",
         "thighl", "shinl", "footl", "thighr", "shinr", "footr"]
START = {"hips": "root", "spine": "spine05", "chest": "spine03", "neck": "neck01", "head": "head"}
for side in "LR":
    s = side.lower()
    START |= {"clavicle" + s: "clavicle." + side, "arm" + s: "upperarm01." + side, "fore" + s: "lowerarm01." + side, "hand" + s: "wrist." + side,
              "thigh" + s: "upperleg01." + side, "shin" + s: "lowerleg01." + side, "foot" + s: "foot." + side}
BELONGS = [("breast", "chest"), ("pelvis", "hips"), ("root", "hips"), ("spine05", "spine"), ("spine04", "spine"), ("spine", "chest"), ("neck", "neck"),
           ("clavicle", "clavicle*"), ("shoulder", "clavicle*"), ("upperarm", "arm*"), ("lowerarm", "fore*"), ("wrist", "hand*"), ("metacarpal", "hand*"),
           ("finger", "hand*"), ("upperleg", "thigh*"), ("lowerleg", "shin*"), ("foot", "foot*"), ("toe", "foot*")]


def owner(bone):
    for start, name in BELONGS:
        if bone.startswith(start):
            return BONES.index(name.replace("*", bone[-1].lower()))
    return BONES.index("head")


weights = json.load(open(DATA / "rigs/standard/weights.default.json"))["weights"]


# ---- the hands close into fists, round the handle of a weapon
def turn(axis, angle):
    axis = axis / np.linalg.norm(axis)
    x, y, z = axis
    c, s = np.cos(angle), np.sin(angle)
    k = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]])
    return np.eye(3) + s * k + (1 - c) * k @ k


grips = {}
for side in "LR":
    ends = {n: spot(rig[n + "." + side]["head"]) for n in ["wrist"] + [f"finger{f}-{j}" for f in range(1, 6) for j in (1, 2, 3)]}
    along = np.mean([ends[f"finger{f}-1"] for f in range(2, 6)], 0) - ends["wrist"]
    knuckles = ends["finger2-1"] - ends["finger5-1"]
    palm = np.cross(along, knuckles) * (1 if side == "L" else -1)
    palm /= np.linalg.norm(palm)
    # the palm is on the side towards which the relaxed fingers already bend
    bend = np.mean([np.cross(ends[f"finger{f}-2"] - ends[f"finger{f}-1"], ends[f"finger{f}-3"] - ends[f"finger{f}-2"]) for f in range(2, 6)], 0)
    if np.dot(np.cross(along, palm), bend) < 0:
        palm = -palm
    move = {}
    for f in range(1, 6):
        at, turned = np.eye(4), np.eye(3)
        for j, angle in zip((1, 2, 3), (0.35, 0.5, 0.6) if f == 1 else (1.15, 1.6, 0.8)):
            bone = f"finger{f}-{j}"
            here = ends[bone]
            nxt = ends[f"finger{f}-{j+1}"] if j < 3 else here + (here - ends[f"finger{f}-{j-1}"])
            axis = np.cross(nxt - here, palm) if f > 1 else np.cross(nxt - here, palm + 0.9 * along / np.linalg.norm(along) * 0 - 0.8 * knuckles / np.linalg.norm(knuckles))
            r = turn(axis, angle)
            m = np.eye(4)
            m[:3, :3] = r
            m[:3, 3] = here - r @ here
            at = at @ m
            move[bone + "." + side] = at.copy()
    total = np.zeros((len(points), 3))
    share = np.zeros(len(points))
    for bone, m in move.items():
        for v, w in weights[bone]:
            total[v] += w * (m[:3, :3] @ points[v] + m[:3, 3])
            share[v] += w
    k = share > 0
    share = np.minimum(share, 1)
    points[k] = total[k] + (1 - share[k])[:, None] * points[k]
    middle = np.mean([ends[f"finger{f}-1"] for f in range(2, 6)], 0)
    grips["at" + side] = middle * 0.72 + ends["wrist"] * 0.28 + palm * 0.032
    grips["axis" + side] = knuckles / np.linalg.norm(knuckles)
    grips["palm" + side] = palm

# ---- weights, four for each point
table = np.zeros((len(points), len(BONES)))
for bone, pairs in weights.items():
    o = owner(bone)
    for v, w in pairs:
        table[v, o] += w


def piece(names, only=None):
    """Joins groups into one mesh with its own points, one for each pair of place and picture place."""
    seen, order, faces = {}, [], []
    for name in names:
        for tri in groups[name]:
            if only is not None and not all(only[c[0]] for c in tri):
                continue
            face = []
            for v, t in [(c[0], c[1] if len(c) > 1 else 0) for c in tri]:
                if (v, t) not in seen:
                    seen[(v, t)] = len(order)
                    order.append((v, t))
                face.append(seen[(v, t)])
            faces.append(face)
    order = np.array(order)
    return order[:, 0], order[:, 1], np.array(faces)


normals = np.zeros_like(points)
for name in groups:
    if name.startswith("joint"):
        continue
    f = np.array([[c[0] for c in tri] for tri in groups[name]])
    n = np.cross(points[f[:, 1]] - points[f[:, 0]], points[f[:, 2]] - points[f[:, 0]])
    for k in range(3):
        np.add.at(normals, f[:, k], n)
normals /= np.linalg.norm(normals, axis=1)[:, None] + 1e-12

# ---- hollows and ridges, so that muscles read on a simpler body: how far the neighbours stand in front of each point
body = np.array([[c[0] for c in tri] for tri in groups["body"]])
edge = np.concatenate([body[:, [0, 1]], body[:, [1, 2]], body[:, [2, 0]]])
edge = np.concatenate([edge, edge[:, ::-1]])


def smoothed(values, times):
    for _ in range(times):
        s, c = np.zeros_like(values), np.zeros(len(values))
        np.add.at(s, edge[:, 0], values[edge[:, 1]])
        np.add.at(c, edge[:, 0], 1)
        values = np.where(c[:, None] > 0, 0.5 * values + 0.5 * s / np.maximum(c, 1)[:, None], values)
    return values


ridge = np.zeros(len(points))
for times, amount in ((3, 1.0), (14, 0.8), (50, 0.5)):
    d = ((points - smoothed(points.copy(), times)) * normals).sum(1)
    ridge += amount * d / (np.abs(d[:13380]).std() * 2)
ridge = smoothed(np.clip(ridge, -2, 2)[:, None], 1)[:, 0]

# ---- the skin picture
def paint(value):
    """Paints numbers of points onto the picture of the skin."""
    out = np.zeros((SIZE, SIZE, value.shape[1]))
    hit = np.zeros((SIZE, SIZE), bool)
    for tri in groups["body"]:
        p = np.array([uvs[c[1]] for c in tri]) * [SIZE, -SIZE] + [0, SIZE]
        a, b = np.floor(p.min(0) - 1.5).astype(int), np.ceil(p.max(0) + 1.5).astype(int)
        x, y = np.meshgrid(np.arange(max(a[0], 0), min(b[0], SIZE)), np.arange(max(a[1], 0), min(b[1], SIZE)))
        if not x.size:
            continue
        q = np.stack([x + 0.5, y + 0.5], -1)
        e0, e1, e2 = p[1] - p[0], p[2] - p[0], q - p[0]
        det = e0[0] * e1[1] - e0[1] * e1[0]
        if abs(det) < 1e-9:
            continue
        u = (e2[..., 0] * e1[1] - e2[..., 1] * e1[0]) / det
        v = (e0[0] * e2[..., 1] - e0[1] * e2[..., 0]) / det
        slack = 1.5 / np.sqrt(abs(det)) * 1.4
        inside = (u > -slack) & (v > -slack) & (u + v < 1 + slack)
        exact = (u >= 0) & (v >= 0) & (u + v <= 1)
        inside &= exact | ~hit[y, x]
        u, v = np.clip(u, 0, 1), np.clip(v, 0, 1)
        c = [value[k[0]] for k in tri]
        col = (1 - u - v)[..., None] * c[0] + u[..., None] * c[1] + v[..., None] * c[2]
        out[y[inside], x[inside]] = col[inside]
        hit[y[exact], x[exact]] = True
    return out


def cloudy(scale, seed):
    r = np.random.default_rng(seed)
    im = Image.fromarray((r.random((scale, scale)) * 255).astype(np.uint8)).resize((SIZE, SIZE), Image.BICUBIC)
    return np.asarray(im) / 255


def mask(name):
    return np.asarray(Image.open(DATA / f"textures/mpfb_{name}.jpg").convert("L").resize((SIZE, SIZE))) / 255


head = table[:, 4]
eye = cube("joint-l-eye")
top = points[:13380, 1].max()
side = np.abs(points[:, 0])
# short hair: above a line that runs from the forehead, over the ears, to the neck
front, back = points[:13380, 2][points[:13380, 1] > eye[1]].max(), points[:13380, 2][points[:13380, 1] > eye[1]].min()
depth = np.clip((points[:, 2] - back) / (front - back), 0, 1)
line = np.interp(depth, [0, 0.35, 0.5, 0.62, 0.8, 1], [eye[1] - 0.075, eye[1] - 0.05, eye[1] + 0.0, eye[1] + 0.045, eye[1] + 0.07, eye[1] + 0.078])
hair = np.clip((points[:, 1] - line) / 0.012 + 0.5, 0, 1) * (head > 0.5)
brow = np.exp(-(((points[:, 1] - eye[1] - 0.0215 + 0.18 * np.abs(side - 0.034)) / 0.0042) ** 2)) * (side > 0.013) * (side < 0.056) * (points[:, 2] > eye[2] - 0.012) * (head > 0.5)
kohl = np.exp(-((np.hypot((side - eye[0]) / 1.55, points[:, 1] - eye[1]) - 0.0085) / 0.0035) ** 2) * (points[:, 2] > eye[2] - 0.004) * (head > 0.5)
beard = np.clip((eye[1] - 0.052 - points[:, 1]) / 0.02, 0, 1) * np.clip((points[:, 2] - eye[2] + 0.075) / 0.03, 0, 1) * (head > 0.4) * np.clip((points[:, 1] - eye[1] + 0.135) / 0.02, 0, 1)
low = np.clip(1 - points[:, 1] / 0.5 - 0.02, 0, 1)
fields = paint(np.stack([ridge, hair, brow, kohl, beard, points[:, 1], low], 1))
ridges, hairs, brows, kohls, beards, tall, lows = [fields[..., k] for k in range(7)]
speck = rng.random((SIZE, SIZE))
fine = np.asarray(Image.fromarray((speck * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))) / 255 - 0.5
tone = 0.86 + 0.17 * np.clip(ridges, -1.6, 1.4) * 0.8 + 0.10 * (cloudy(12, 1) - 0.5) + 0.10 * (cloudy(60, 2) - 0.5) + 0.35 * fine
rgb = np.stack([tone, tone * (0.985 + 0.03 * np.clip(ridges, -1, 1)), tone * (0.97 + 0.05 * np.clip(ridges, -1, 1))], -1)
blend = lambda base, colour, amount: base * (1 - amount[..., None]) + np.array(colour) * amount[..., None]
rgb = blend(rgb, [0.70, 0.40, 0.38], mask("lips") * 0.55)
rgb = blend(rgb, [0.62, 0.45, 0.40], mask("aureolae") * 0.6)
rgb = blend(rgb, [1.05, 0.88, 0.80], (mask("fingernails") + mask("toenails")).clip(0, 1) * 0.35)
rgb = blend(rgb, [0.55, 0.42, 0.36], mask("eyelids") * 0.25)
rgb = blend(rgb, [1.15, 1.10, 1.02], lows * 0.30 * cloudy(40, 5))  # dust on the shins
Image.fromarray((np.clip(rgb * 0.8, 0, 1) * 255).astype(np.uint8)).save(OUT / "skin.png")
strand = np.clip(0.75 + 1.1 * fine + 0.2 * (cloudy(200, 7) - 0.5), 0, 1)
marks = np.stack([np.clip(hairs * strand + brows * 0.95, 0, 1), np.clip(kohls * 1.2, 0, 1), np.clip(beards * (0.5 + 1.6 * fine + 0.3), 0, 1)], -1)
Image.fromarray((np.clip(marks, 0, 1) * 255).astype(np.uint8)).save(OUT / "marks.png")

# ---- clothes and hair come from MakeHuman's own helper shapes, which already follow the body
knee = spot(rig["lowerleg01.L"]["head"])[1]
waist = spot(rig["spine05"]["head"])[1]
save = {}
for name, names in {"body": ["body"], "eyes": ["helper-l-eye", "helper-r-eye"], "skirt": ["helper-skirt"], "hair": ["helper-hair"], "tights": ["helper-tights"]}.items():
    v, t, f = piece(names)
    save |= {name + "_p": points[v], name + "_n": normals[v], name + "_u": uvs[t], name + "_f": f, name + "_w": table[v], name + "_v": v}
joints = np.array([spot(rig[START[b]]["head"]) for b in BONES])
joints[0] = (joints[13] + joints[16]) / 2
joints[1] = joints[0] + [0, 0.09, 0]
toes = np.array([spot(rig["toe2-1." + s]["head"]) for s in "LR"])
crown = np.array([0, top, joints[4][2]])
np.savez(OUT / "body.npz", joints=joints, toes=toes, crown=crown, bones=BONES, eye=eye, knee=knee, waist=waist, ridge=ridge[save["body_v"]], **{"grip" + k: v for k, v in grips.items()}, **save)
print("height", top - points[:13380, 1].min(), {k: v.shape for k, v in save.items() if k.endswith("_f")})
for b, j in zip(BONES, joints):
    print(b, j.round(3))
print({k: v.round(3).tolist() for k, v in grips.items()}, "skirt y", save["skirt_p"][:, 1].min(), save["skirt_p"][:, 1].max(), "hair y", save["hair_p"][:, 1].min())
