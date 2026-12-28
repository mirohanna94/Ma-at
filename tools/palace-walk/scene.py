# Builds the palace with its roof off, and draws it from above. Every room has its real painted wall from public/rooms/ and
# nothing else in it. The plan follows the palace of Amenhotep III at Malqata: a long hall with columns in the middle, the
# pharaoh's own rooms behind the throne, and the family's rooms along the side. The kitchens and the garden are placed by guess.
#   python scene.py shape=wide out=wide.png samples=96 size=1     (or shape=tall)
# It also writes where each place is in the picture, as a .json beside it. Needs bpy, numpy and pillow.
import json
import math
import os
import random
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

given = dict(part.split("=") for part in sys.argv[1:])
SHAPE = given.get("shape", "wide")
OUT = os.path.abspath(given["out"])
SAMPLES = int(given.get("samples", 96))
SIZE = float(given.get("size", 1))
ROOMS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/rooms")
random.seed(7)

HIGH = 5  # the walls
THICK = 0.55
LOW = 0.95  # the front of the palace is cut down, so that you can see in

# left, right, front, back
PLANS = {
    "wide": {
        "throne": (-6.4, 6.4, 0, 9.6),
        "yours": (-6.4, 6.4, 9.6, 16.8),
        "hers": (-18.6, -9, 9, 16.8),
        "children": (-18.6, -9, 0, 9),
        "garden": (9, 18.6, 7.4, 16.8),
        "kitchen": (9, 18.6, 0, 7.4),
    },
    "tall": {
        "hers": (-10, 0, 24.6, 31.8),
        "yours": (0, 10, 24.6, 31.8),
        "throne": (-10, 10, 15.6, 24.6),
        "children": (-10, -1.3, 8.2, 15.6),
        "kitchen": (1.3, 10, 8.2, 15.6),
        "garden": (-10, 10, -2, 8.2),
    },
}
# The hallways lead from the court to every other place.
HALLWAYS = {"wide": [(-9, -6.4, 0, 16.8), (6.4, 9, 0, 16.8)], "tall": [(-1.3, 1.3, 8.2, 15.6)]}[SHAPE]
PLAN = PLANS[SHAPE]
PICTURES = {"hers": "wall"}

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def link(node_tree, one, other):
    node_tree.links.new(one, other)


def material(name, colour, rough=0.85, uneven=0.12, scale=0.7, bump=0.15, image=None, metal=0):
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    tree = made.node_tree
    shader = tree.nodes["Principled BSDF"]
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Base Color"].default_value = (*colour, 1)
    if image:
        picture = tree.nodes.new("ShaderNodeTexImage")
        picture.image = bpy.data.images.load(image, check_existing=True)
        link(tree, picture.outputs["Color"], shader.inputs["Base Color"])
    elif uneven:
        place = tree.nodes.new("ShaderNodeNewGeometry")
        noise = tree.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = scale
        noise.inputs["Detail"].default_value = 9
        noise.inputs["Roughness"].default_value = 0.5
        link(tree, place.outputs["Position"], noise.inputs["Vector"])
        mix = tree.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        link(tree, noise.outputs[0], mix.inputs[0])
        mix.inputs[6].default_value = (*[c * (1 - uneven * 2) for c in colour], 1)
        mix.inputs[7].default_value = (*[min(1, c * (1 + uneven)) for c in colour], 1)
        link(tree, mix.outputs[2], shader.inputs["Base Color"])
    if bump:
        place = tree.nodes.new("ShaderNodeNewGeometry")
        noise = tree.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 3.2
        noise.inputs["Detail"].default_value = 8
        link(tree, place.outputs["Position"], noise.inputs["Vector"])
        relief = tree.nodes.new("ShaderNodeBump")
        relief.inputs["Strength"].default_value = bump
        relief.inputs["Distance"].default_value = 0.12
        link(tree, noise.outputs[0], relief.inputs["Height"])
        link(tree, relief.outputs[0], shader.inputs["Normal"])
    return made


SAND = material("sand", (0.60, 0.415, 0.235), uneven=0.09, scale=0.25, bump=0.3)
PLASTER = material("plaster", (0.70, 0.585, 0.43), uneven=0.07, scale=0.9)
BRICK = material("brick", (0.30, 0.165, 0.092), uneven=0.16, scale=2.4, bump=0.5)
FLOOR = material("floor", (0.47, 0.33, 0.20), uneven=0.09, scale=0.6)
RED = material("red", (0.36, 0.062, 0.03), uneven=0.12, scale=2)
BLUE = material("blue", (0.05, 0.17, 0.30), uneven=0.12, scale=2)
GREEN = material("green", (0.10, 0.235, 0.15), uneven=0.12, scale=2)
OCHRE = material("ochre", (0.66, 0.36, 0.08), uneven=0.12, scale=2)
STONE = material("stone", (0.68, 0.58, 0.44), uneven=0.1, scale=1.5)
TILES = material("hallway", (0.36, 0.17, 0.085), uneven=0.14, scale=1.4)
SOIL = material("soil", (0.25, 0.15, 0.085), uneven=0.2, scale=1.2, bump=0.6)
WATER = material("water", (0.012, 0.075, 0.085), rough=0.06, uneven=0, bump=0.03)
TRUNK = material("trunk", (0.24, 0.15, 0.085), uneven=0.25, scale=5, bump=0.6)
PALM = material("palm", (0.10, 0.19, 0.045), uneven=0.25, scale=1.5, bump=0, rough=0.6)
LEAF = material("leaf", (0.065, 0.15, 0.04), uneven=0.3, scale=1.2, bump=0, rough=0.6)
LOTUS = material("lotus", (0.72, 0.76, 0.86), uneven=0, bump=0)


def add(name, points, faces, stuff, uvs=None, smooth=False):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    mesh.materials.append(stuff)
    if uvs:
        layer = mesh.uv_layers.new()
        for corner, uv in zip(layer.data, uvs):
            corner.uv = uv
    if smooth:
        mesh.shade_smooth()
    thing = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(thing)
    return thing


def block(left, right, front, back, low, high, stuff, top=None):
    points = [(x, y, z) for z in (low, high) for x, y in ((left, front), (right, front), (right, back), (left, back))]
    sides = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0)]
    thing = add("block", points, [*sides, (4, 5, 6, 7)], stuff)
    if top:
        thing.data.materials.append(top)
        thing.data.polygons[5].material_index = 1
    soft = thing.modifiers.new("soft", "BEVEL")
    soft.width = 0.035
    soft.segments = 2
    return thing


def wall(one, other, high=HIGH, doors=(), gaps=()):
    """A wall from one point to another, along x or along y. A doorway or a gap is (where, how wide), and a gap has no top."""
    along_x = one[1] == other[1]
    start, end = (one[0], other[0]) if along_x else (one[1], other[1])
    line = one[1] if along_x else one[0]
    half = THICK / 2
    door_high = 2.7

    if not along_x:
        high -= 0.012  # where two walls cross, their tops must not lie in each other
        start, end = start + THICK * 0.9, end - THICK * 0.9

    # The outline of the wall seen from its side, going round the doorways, so that it is all one piece.
    start, end = start - half, end + half
    outline = [(start, 0)]
    whole = []  # stretches between doorways that are cut right through, as in the low front wall
    for middle, wide in sorted([*doors, *gaps]):
        one_side, other_side = middle - wide / 2, middle + wide / 2
        if (middle, wide) not in gaps:
            outline += [(one_side, 0), (one_side, door_high), (other_side, door_high), (other_side, 0)]
        else:
            whole.append([*outline, (one_side, 0), (one_side, high), (outline[0][0], high)])
            outline = [(other_side, 0)]
    whole.append([*outline, (end, 0), (end, high), (outline[0][0], high)])
    for shape in whole:
        count = len(shape)
        points = [
            (at, line + side, z) if along_x else (line + side, at, z) for side in (-half, half) for at, z in shape
        ]
        faces = [tuple(range(count)), tuple(range(2 * count - 1, count - 1, -1))]
        faces += [(i, (i + 1) % count, (i + 1) % count + count, i + count) for i in range(count)]
        thing = add("wall", points, faces, PLASTER)
        thing.data.materials.append(BRICK)
        thing.data.polygons[2 + count - 2].material_index = 1  # the top, where the roof was
        soft = thing.modifiers.new("soft", "BEVEL")
        soft.width = 0.035
        soft.segments = 2


def painted_wall(name, room):
    """The real painting, as a panel on the back wall, between a red and a blue line."""
    left, right, _, back = room
    file = os.path.join(ROOMS, PICTURES.get(name, name) + ".webp")
    image = bpy.data.images.load(file, check_existing=True)
    ratio = image.size[0] / image.size[1]
    face = back - THICK / 2
    low, high = 0.52, HIGH - 0.22
    most = right - left - THICK - 0.5
    wide = min(most, (high - low) * ratio)
    middle = (left + right) / 2
    if (name, SHAPE) == ("garden", "tall"):
        middle = -5.5  # the hallway comes out in the middle
    seen = min(1, (wide / (high - low)) / ratio)  # her wall is longer than the room, so you see a part of it
    stuff = material("painting " + name, (1, 1, 1), image=file, bump=0.05, rough=0.9)
    x0, x1, y = middle - wide / 2, middle + wide / 2, face - 0.03
    add(
        "painting " + name,
        [(x0, y, low), (x1, y, low), (x1, y, high), (x0, y, high)],
        [(0, 1, 2, 3)],
        stuff,
        [(0, 0), (seen, 0), (seen, 1), (0, 1)],
    )
    sides = [(left + THICK / 2, right - THICK / 2)]
    if (name, SHAPE) == ("garden", "tall"):
        sides = [(sides[0][0], -0.95), (0.95, sides[0][1])]
    for bottom, top, colour in ((0.0, 0.3, RED), (0.36, 0.44, BLUE)):
        for inside in sides:
            block(*inside, face - 0.025, face + 0.01, bottom, top, colour)


def lathe(x, y, outline, stuff, turns=36, flutes=0):
    points, faces = [], []
    for step in range(turns):
        angle = 2 * math.pi * step / turns
        for radius, z in outline:
            wave = 1 + (0.035 * abs(math.sin(angle * flutes / 2)) if flutes else 0)
            points.append((x + radius * wave * math.cos(angle), y + radius * wave * math.sin(angle), z))
    size = len(outline)
    for step in range(turns):
        after = (step + 1) % turns
        for index in range(size - 1):
            faces.append((step * size + index, after * size + index, after * size + index + 1, step * size + index + 1))
    faces.append(tuple(step * size + size - 1 for step in range(turns)))
    return add("lathe", points, faces, stuff, smooth=False)


def column(x, y):
    """A wooden column painted as an open papyrus, on a stone base."""
    lathe(x, y, [(0.78, 0), (0.78, 0.16), (0.7, 0.22)], STONE)
    lathe(x, y, [(0.40, 0.2), (0.46, 0.7), (0.40, 3.1)], OCHRE, flutes=16)
    for low, high, colour in ((3.1, 3.2, BLUE), (3.2, 3.3, RED), (3.3, 3.4, BLUE)):
        lathe(x, y, [(0.42, low), (0.42, high)], colour)
    lathe(x, y, [(0.40, 3.4), (0.47, 3.75), (0.68, 4.1), (0.93, 4.3), (0.9, 4.36)], GREEN, flutes=16)
    block(x - 0.42, x + 0.42, y - 0.42, y + 0.42, 4.34, 4.62, PLASTER, BRICK)


def palm(x, y, high, turn):
    lean = 0.35
    rings = 26
    points, faces = [], []
    for ring in range(rings + 1):
        part = ring / rings
        radius = 0.19 - 0.06 * part + (0.025 if ring % 2 else 0)
        for side in range(10):
            angle = side * math.pi / 5
            points.append(
                (
                    x + lean * part**2 * math.cos(turn) + radius * math.cos(angle),
                    y + lean * part**2 * math.sin(turn) + radius * math.sin(angle),
                    high * part,
                )
            )
    for ring in range(rings):
        for side in range(10):
            other = (side + 1) % 10
            faces.append((ring * 10 + side, ring * 10 + other, ring * 10 + 10 + other, ring * 10 + 10 + side))
    add("trunk", points, faces, TRUNK)
    head = Vector((x + lean * math.cos(turn), y + lean * math.sin(turn), high))
    points, faces = [], []
    for frond in range(30):
        angle = frond * 2.39996 + turn
        rise = 1.25 - 1.5 * (frond / 29)
        length = random.uniform(1.35, 1.7)
        out = Vector((math.cos(angle), math.sin(angle), 0))
        across = Vector((-math.sin(angle), math.cos(angle), 0))

        def spine(t):
            return head + out * (length * t * math.cos(rise * (1 - t * 0.4))) + Vector(
                (0, 0, length * (math.sin(rise) * t - 0.72 * t * t))
            )

        for leaflet in range(26):
            t = 0.12 + 0.88 * leaflet / 25
            base, ahead = spine(t), spine(min(1.03, t + 0.035))
            reach = 0.5 * math.sin(math.pi * min(1, 0.16 + t * 0.8)) + 0.06
            for side in (-1, 1):
                tip = base + across * side * reach + out * reach * 0.55 - Vector((0, 0, reach * 0.42))
                start = len(points)
                points.extend([base, ahead, tip])
                faces.append((start, start + 1, start + 2))
    add("fronds", points, faces, PALM)


def tree(x, y, high, wide):
    """A sycamore fig, as in the painted garden: a short trunk and a round crown of single leaves."""
    lathe(x, y, [(0.17, 0), (0.11, high * 0.55)], TRUNK, 10)
    points, faces = [], []
    middle = Vector((x, y, high * 0.66))
    for _ in range(5200):
        way = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized()
        lumps = 1 + 0.16 * math.sin(way.x * 5 + x) * math.sin(way.y * 6 + y) + 0.1 * math.sin(way.z * 9 + x)
        reach = random.uniform(0.72, 1) * lumps
        spot = middle + Vector((way.x * wide * reach, way.y * wide * reach, way.z * high * 0.4 * reach))
        one = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).cross(way).normalized() * 0.09
        two = (way.cross(one).normalized() + way * random.uniform(-0.5, 0.9)).normalized() * 0.15
        start = len(points)
        points.extend([spot - one, spot - two * 0.6, spot + one, spot + two])
        faces.append((start, start + 1, start + 2, start + 3))
    add("leaves", points, faces, LEAF)


def garden(room):
    left, right, front, back = room
    middle, deep = (left + right) / 2, (front + back) / 2 + (1.1 if front > 0 else -0.3)
    long, short = (right - left) * 0.25, (back - front) * 0.19
    block(left, right, front, back, -0.02, 0.03, SOIL)
    # The pool, with a stone edge, and a path of beaten earth around it.
    block(middle - long - 1.15, middle + long + 1.15, deep - short - 1.15, deep + short + 1.15, 0, 0.06, FLOOR)
    for x0, x1, y0, y1 in (
        (-long - 0.4, long + 0.4, -short - 0.4, -short),
        (-long - 0.4, long + 0.4, short, short + 0.4),
        (-long - 0.4, -long, -short, short),
        (long, long + 0.4, -short, short),
    ):
        block(middle + x0, middle + x1, deep + y0, deep + y1, 0, 0.24, STONE)
    add(
        "water",
        [(middle + x * long, deep + y * short, 0.12) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))],
        [(0, 1, 2, 3)],
        WATER,
    )
    for _ in range(30):
        x = middle + random.choice((-1, 1)) * long * random.uniform(0.35, 0.9)
        y = deep + short * random.uniform(-0.82, 0.82)
        size = random.uniform(0.13, 0.24)
        lathe(x, y, [(size, 0.125), (size * 0.9, 0.135)], GREEN, 14)
        if random.random() < 0.4:
            lathe(x, y, [(0.04, 0.15), (0.12, 0.22), (0.19, 0.33)], LOTUS, 24, flutes=8)
    # Date palms and sycamore figs take turns down both sides, which is how the painted garden is planted.
    beds = (left + 1.35, right - 1.35)
    count = 4
    for side, x in enumerate(beds):
        for step in range(count):
            y = front + 1.5 + (back - front - 3.4) * step / (count - 1)
            if (step + side) % 2:
                palm(x, y, random.uniform(2.6, 3.1), random.uniform(0, 6))
            else:
                tree(x, y, random.uniform(2.4, 2.8), 0.85)


# ---- The walls. Each stretch is written once, with its doorways.
add("sand", [(-300, -300, -0.03), (300, -300, -0.03), (300, 300, -0.03), (-300, 300, -0.03)], [(0, 1, 2, 3)], SAND)
edges = {}
left, right = min(r[0] for r in PLAN.values()), max(r[1] for r in PLAN.values())
front, back = min(r[2] for r in PLAN.values()), max(r[3] for r in PLAN.values())
if SHAPE == "wide":
    wall((left, back), (right, back))
    wall((left, front), (left, back))
    wall((right, front), (right, back))
    wall((left, 0), (right, 0), LOW, gaps=[(0, 3)])
    for side in (-1, 1):
        wall((side * 6.4, 0), (side * 6.4, back), gaps=[(3.25, 1.7), (13.6, 1.7)])
    wall((-9, 0), (-9, back), gaps=[(3.25, 1.7), (13.6, 1.7)])
    wall((9, 0), (9, back), gaps=[(3.25, 1.7), (13.6, 1.7)])
    wall((left, 9), (-9, 9))
    wall((-6.4, 9.6), (6.4, 9.6))
    wall((9, 7.4), (right, 7.4))
    columns = [(x, y) for x in (-4.3, 4.3) for y in (1.7, 4.8, 7.5)]
    dais = (-3.5, 3.5, 7.6, 9.4)
else:
    wall((left, back), (right, back))
    wall((left, front), (left, back))
    wall((right, front), (right, back))
    wall((left, front), (right, front), LOW, gaps=[(0, 3)])
    wall((0, 24.6), (0, back))
    wall((left, 24.6), (right, 24.6), gaps=[(-8.4, 1.6), (8.4, 1.6)])
    wall((left, 15.6), (right, 15.6), gaps=[(0, 1.9)])
    for side in (-1, 1):
        wall((side * 1.3, 8.2), (side * 1.3, 15.6), gaps=[(10.6, 1.7)])
    wall((left, 8.2), (right, 8.2), gaps=[(0, 1.9)])
    columns = [(x, y) for x in (-7, -4.9, 4.9, 7) for y in (18.4, 21.8)]
    dais = (-3.6, 3.6, 22.6, 24.4)
for name, room in PLAN.items():
    painted_wall(name, room)
    if name != "garden":
        block(*room, -0.02, 0.05, FLOOR)
for hallway in HALLWAYS:
    block(*hallway, -0.02, 0.05, TILES)
for spot in columns:
    column(*spot)
for step in range(3):
    block(dais[0] + step * 0.35, dais[1] - step * 0.35, dais[2] + step * 0.35, dais[3], 0, 0.16 * (step + 1), STONE)
garden(PLAN["garden"])

# ---- Late afternoon light from the front, low enough to reach the painted walls.
sun = bpy.data.lights.new("sun", "SUN")
sun.energy = 3.5
sun.angle = math.radians(1.2)
sun.color = (1, 0.82, 0.6)
lamp = bpy.data.objects.new("sun", sun)
lamp.rotation_euler = Vector((0.3, 1, -0.98)).to_track_quat("-Z", "Y").to_euler()
scene.collection.objects.link(lamp)
sky = bpy.data.worlds.new("sky")
scene.world = sky
sky.use_nodes = True
sky.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.72, 0.9, 1)
sky.node_tree.nodes["Background"].inputs[1].default_value = 0.5

# ---- The camera, a long way off, so that the rooms at the back don't shrink.
wide, high = (2400, 1400) if SHAPE == "wide" else (1300, 2300)
lens = bpy.data.cameras.new("camera")
lens.sensor_fit = "HORIZONTAL"
lens.angle = math.radians(17 if SHAPE == "wide" else 11)
camera = bpy.data.objects.new("camera", lens)
scene.collection.objects.link(camera)
scene.camera = camera
tilt = math.radians(42 if SHAPE == "wide" else 43)
aim = Vector(((left + right) / 2, (front + back) / 2 + 0.2, HIGH * 0.35))
far = (right - left) / 2 / math.tan(lens.angle / 2) * (1.24 if SHAPE == "wide" else 1.3)
camera.location = aim + Vector((0, -math.cos(tilt), math.sin(tilt))) * far
camera.rotation_euler = (aim - camera.location).to_track_quat("-Z", "Y").to_euler()

scene.render.engine = "CYCLES"
scene.cycles.samples = SAMPLES
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.02
scene.cycles.max_bounces = 5
scene.cycles.use_denoising = True
scene.view_settings.view_transform = "Standard"
scene.view_settings.exposure = float(given.get("light", 0))
scene.render.resolution_x, scene.render.resolution_y = int(wide * SIZE), int(high * SIZE)
scene.render.filepath = OUT
bpy.context.view_layer.update()


# ---- Where each place is in the picture: the floor, and the wall behind it, in parts of a hundred.
def seen_at(x, y, z):
    spot = world_to_camera_view(scene, camera, Vector((x, y, z)))
    return [round(spot.x * 100, 2), round((1 - spot.y) * 100, 2)]


places = {}
for name, (x0, x1, y0, y1) in PLAN.items():
    at_front = y0 == front
    hidden_by = LOW if at_front else HIGH  # what the wall in front of the room covers
    places[name] = [seen_at(x0, y0, hidden_by), seen_at(x1, y0, hidden_by), seen_at(x1, y1, HIGH), seen_at(x0, y1, HIGH)]
corners = [seen_at(x, y, z) for x in (left, right) for y in (front, back) for z in (0, HIGH)]
box = [min(c[0] for c in corners), min(c[1] for c in corners), max(c[0] for c in corners), max(c[1] for c in corners)]
with open(OUT.rsplit(".", 1)[0] + ".json", "w") as file:
    json.dump({"wide": wide, "high": high, "palace": box, "places": places}, file)
bpy.ops.render.render(write_still=True)
