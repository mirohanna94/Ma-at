"""The children's wall, the great cat killing the serpent under a tree (Met 548564), as it looked when new.

    python cat.py <folder with 548564.jpg> <picture to write>

The bare plaster gets the yellow ground, more of the same branches, and the parts of the snake that join the pieces of it that
survive: its dark back is on the outside of each bend, which shows how the pieces belong together."""

import sys
from itertools import pairwise

from wall import *

SIZE = 1.2  # everything below is measured on the picture at 2000 wide
whole = cv2.imread(sys.argv[1] + "/548564.jpg")
cat = cv2.resize(whole, (int(2000 * SIZE), round(whole.shape[0] * 2000 * SIZE / whole.shape[1])), interpolation=cv2.INTER_AREA)
before = cat.copy()
HIGH, WIDE = cat.shape[:2]


def at(*points):
    return [(x * SIZE, y * SIZE) for x, y in points]


def box(*sides):
    return tuple(int(side * SIZE) for side in sides)


def area(*points):
    return shape(cat, at(*points))


light, red, yellow = np.moveaxis(to_lab(cat, 1), 2, 0)
colour = np.hypot(red - 128, yellow - 128)

# the bare plaster is one flat greyish brown, with a pale rim
bare = ((light > 135) & (light < 190) & (red > 127) & (yellow > 141) & (yellow < 161)).astype(np.uint8)
bare = cv2.morphologyEx(bare, cv2.MORPH_OPEN, disc(7))
bare = cv2.morphologyEx(bare, cv2.MORPH_CLOSE, disc(15))
_, label, stats, _ = cv2.connectedComponentsWithStats(bare)
bare = ((stats[:, 4] > 500)[label] & (label > 0)).astype(np.uint8)
bare &= 1 - area((985, 430), (1060, 430), (1100, 560), (1115, 800), (1040, 810), (1060, 640), (980, 500))  # the cat's white chest
bare[:, int(1950 * SIZE) :] = 0
PLACES = [
    [
        (315, 45),
        (400, 45),
        (500, 70),
        (420, 130),
        (400, 200),
        (520, 200),
        (520, 130),
        (700, 90),
        (1000, 110),
        (1100, 200),
        (1160, 110),
        (1560, 90),
        (1700, 110),
        (1700, 20),
        (1950, 20),
        (1950, 460),
        (1780, 460),
        (1500, 560),
        (1420, 560),
        (1330, 480),
        (1330, 230),
        (1100, 290),
        (700, 300),
        (420, 280),
    ],
    [(590, 580), (690, 580), (690, 760), (670, 880), (690, 1040), (770, 1060), (770, 1125), (590, 1125), (590, 740)],
    [(515, 695), (605, 680), (600, 750), (520, 750)],
    [(1255, 740), (1300, 750), (1420, 770), (1410, 960), (1350, 980), (1290, 920), (1260, 830)],
]
bare &= shape(cat, *[at(*place) for place in PLACES])
bare |= lines(cat, int(16 * SIZE), np.array(at((508, 135), (512, 165), (508, 196))), np.array(at((314, 82), (328, 104))))
CRACKS = [
    [(440, 260), (462, 300), (460, 350), (485, 420), (488, 460), (468, 500), (470, 530)],
    [(470, 530), (500, 570), (503, 620), (480, 680), (485, 705), (515, 725)],
    [(690, 265), (680, 310), (640, 335), (635, 420), (632, 440), (645, 490), (635, 540), (630, 600)],
    [(900, 285), (900, 330), (890, 350), (940, 385), (1000, 405)],
    [(1088, 425), (1150, 430), (1207, 435), (1288, 440)],
    [(650, 590), (675, 615), (675, 700), (670, 750), (640, 755), (610, 780), (612, 830), (605, 880), (620, 905)],
    [(1042, 805), (1003, 850), (1010, 908), (951, 931), (929, 940), (925, 1035), (906, 1050), (905, 1090)],
    [(1400, 560), (1410, 600), (1430, 650), (1435, 700), (1415, 740)],
    [(1480, 510), (1475, 550), (1465, 580)],
    [(1490, 450), (1490, 510), (1520, 545), (1520, 575)],
    [(1350, 900), (1362, 960), (1355, 1010), (1358, 1115)],
    [(1145, 45), (1140, 100), (1152, 125)],
    [(1490, 440), (1518, 540), (1528, 580)],
    [(1262, 750), (1275, 790), (1290, 805)],
]
crack = lines(cat, int(12 * SIZE), *[np.array(at(*path)) for path in CRACKS])
lost = cv2.dilate(bare, disc(17)) | crack

# first the yellow ground
plain = ((colour > 44) & (yellow > 172) & (light > 160)).astype(np.uint8)
plain = cv2.erode(plain, disc(3))
fill_in(cat, cv2.dilate(bare, disc(17)), avoid=1 - plain, reach=int(260 * SIZE), levels=5)
# in the tree and on the cat, a crack takes the paint beside it
for part in (
    (430, 250, 720, 920),
    (860, 270, 1330, 470),
    (890, 790, 1060, 1125),
    (1340, 480, 1540, 760),
    (1330, 880, 1380, 1125),
    (1250, 740, 1300, 815),
    (1125, 79, 1175, 135),
):
    fill_in(cat, crack, box=box(*part), levels=3)


def curve(points, count):
    """An even, smooth line through the points."""
    line = np.array(at(*points), float)
    for _ in range(4):
        line = np.vstack([line[:1], np.vstack([[a * 0.75 + b * 0.25, a * 0.25 + b * 0.75] for a, b in pairwise(line)]), line[-1:]])
    along = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(line, axis=0).T))])
    places = np.linspace(0, along[-1], count)
    return np.stack([np.interp(places, along, line[:, 0]), np.interp(places, along, line[:, 1])], 1), along[-1]


def flat(back, belly, ends=(-0.02, 1.03)):
    """A stretch between two edges laid out straight, there and back so that it can be repeated."""
    a, length = curve(back, 1400)
    b, _ = curve(belly, 1400)
    share = np.linspace(*ends, 260)[None, :, None]
    places = (a[:, None] * (1 - share) + b[:, None] * share).astype(np.float32)
    skin = cv2.remap(before, places[..., 0], places[..., 1], cv2.INTER_LINEAR).astype(np.float32)
    return np.vstack([skin, skin[::-1]]), length, share


def bend(kind, back, belly, start=0):
    """The skin of a whole stretch, bent between two new edges."""
    skin, length, share = kind
    a, far = curve(back, 2600)
    b, _ = curve(belly, 2600)
    rows = (start + np.linspace(0, far / length * 1400, 2600)).astype(int) % len(skin)
    points = a[:, None] * (1 - share) + b[:, None] * share
    x, y = np.round(points[..., 0]).astype(int), np.round(points[..., 1]).astype(int)
    inside = (x >= 0) & (y >= 0) & (x < WIDE) & (y < HIGH)
    total, count = np.zeros((HIGH, WIDE, 3)), np.zeros((HIGH, WIDE))
    np.add.at(total, (y[inside], x[inside]), skin[rows][inside])
    np.add.at(count, (y[inside], x[inside]), 1)
    body = np.where(count[..., None] > 0, total / np.maximum(count, 1)[..., None], cat)
    return body.astype(np.float32), (count > 0).astype(np.uint8)


SNAKE = flat(
    [(1608, 480), (1622, 560), (1645, 680), (1656, 760), (1660, 840), (1656, 900)],
    [(1684, 480), (1692, 540), (1714, 620), (1736, 720), (1745, 820), (1742, 900)],
)


# ---- the tree: whole branches, laid where the lost ones went from the twigs above to the branches below
green = ((colour < 34) | (light < 120)).astype(np.uint8) & (1 - lost)
green = cv2.morphologyEx(green, cv2.MORPH_CLOSE, disc(5))


def parts(mask, keep):
    """The separate leaves and branches of a mask for which keep(size, outline) is true."""
    count, label, stats, _ = cv2.connectedComponentsWithStats(mask)
    kept = np.array([False] + [bool(keep(stats[n, 4], label == n)) for n in range(1, count)])
    return kept[label].astype(np.uint8)


# half leaves along the loss make way for whole ones
rim = cv2.dilate(bare, disc(23)) > 0
high = (np.arange(HIGH) < 330 * SIZE)[:, None] & (np.arange(WIDE) < 1090 * SIZE)[None]
halves = parts(green * high.astype(np.uint8), lambda size, leaf: size < 900 and (leaf & rim).any())
fill_in(cat, cv2.dilate(halves, disc(9)), avoid=1 - plain, reach=int(260 * SIZE), levels=3)
standing = green & (1 - halves)
taken = cv2.dilate(standing, disc(7))

STRAIGHT = area((480, 235), (560, 232), (600, 260), (600, 330), (590, 400), (560, 470), (500, 470), (490, 400), (482, 320))
TWIG = area((400, 100), (490, 100), (500, 200), (470, 262), (430, 262), (395, 200))
LEANING = area((790, 330), (880, 262), (930, 262), (900, 330), (850, 400), (800, 440), (780, 400))
for piece, foot, to, scale, turn, flip in (
    (LEANING, (800, 435), (672, 290), 1.05, 0, False),
    (LEANING, (800, 435), (893, 292), 1.0, 0, False),
    (STRAIGHT, (512, 465), (552, 262), 0.95, 0, False),
    (LEANING, (800, 435), (985, 287), 0.8, -8, False),
    (TWIG, (452, 260), (800, 300), 1.1, 0, True),
    (STRAIGHT, (512, 465), (757, 318), 0.8, 0, True),
    (TWIG, (452, 260), (640, 235), 1.0, 14, False),
):
    ink = piece & green
    edge = cv2.dilate(1 - piece, disc(5)) > 0
    ink = parts(ink, lambda size, leaf, edge=edge: size > 60 and (size > 2200 or not (leaf & edge).any()))
    laid = np.zeros_like(cat)
    put(laid, np.full_like(cat, 255), blur(ink, 0.8), at(foot)[0], at(to)[0], scale, flip=flip, turn=turn)
    fresh = (laid[..., 0] > 90).astype(np.uint8)
    # a leaf that would land on another is left out, and a branch goes behind
    fresh = parts(fresh, lambda size, leaf, taken=taken: size > 2200 or not (leaf & (taken > 0)).any()) & (1 - standing)
    tree = cat.copy()
    put(tree, before, blur(ink, 0.8), at(foot)[0], at(to)[0], scale, flip=flip, turn=turn)
    lay(cat, tree, blur(cv2.dilate(fresh, disc(3)) & (1 - standing), 0.8) * high)
    taken |= cv2.dilate(fresh, disc(5))
BRANCH = flat([(345, 170), (356, 226), (359, 282), (356, 339), (352, 373)], [(356, 170), (370, 226), (379, 282), (377, 339), (373, 373)])
for left, right in (([(440, 225), (446, 250), (462, 290), (466, 310)], [(452, 225), (458, 247), (474, 285), (480, 305)]),):
    stem, mask = bend(BRANCH, left, right)
    lay(cat, stem, blur(mask & (1 - standing), 0.7))
TAIL = flat([(546, 630), (560, 652), (578, 680)], [(562, 620), (578, 645), (596, 668)], (0, 1))
for left, right in (
    ([(576, 676), (606, 692), (640, 700)], [(592, 664), (616, 675), (648, 685)]),
    ([(656, 716), (670, 730), (690, 752)], [(668, 706), (682, 718), (704, 736)]),
):
    stretch, mask = bend(TAIL, left, right)
    lay(cat, stretch, blur(mask & cv2.dilate(lost, disc(7)), 0.7))

# ---- the snake
ARCHES = [
    ([(1614, 460), (1606, 520), (1592, 600)], [(1537, 460), (1522, 525), (1510, 600)]),
    (
        [(1622, 345), (1618, 290), (1585, 240), (1530, 208), (1465, 205), (1400, 235), (1345, 305), (1312, 385), (1302, 450)],
        [(1520, 530), (1535, 460), (1546, 410), (1546, 365), (1520, 322), (1475, 305), (1430, 325), (1398, 385), (1386, 470), (1392, 580)],
    ),
    (
        [(1618, 345), (1620, 290), (1645, 220), (1700, 170), (1765, 165), (1825, 200), (1868, 280), (1886, 370), (1880, 450), (1874, 495)],
        [(1697, 345), (1700, 300), (1716, 262), (1745, 246), (1778, 262), (1802, 312), (1817, 370), (1824, 425), (1821, 485)],
    ),
    ([(1320, 690), (1335, 760), (1338, 820), (1328, 875), (1303, 920)], [(1398, 670), (1413, 760), (1412, 820), (1403, 880), (1390, 930), (1368, 985)]),
]
room = blur(cv2.dilate(bare, disc(21)) | cv2.dilate(crack, disc(5)), 1.2)
for back_, belly_ in ARCHES:
    body, mask = bend(SNAKE, back_, belly_, 300)
    lay(cat, body, blur(mask, 0.7) * room)

# the knife, where it crosses the snake
knife = area((1254, 772), (1272, 758), (1300, 748), (1368, 755), (1358, 779), (1310, 800), (1272, 818), (1262, 818)) & cv2.dilate(bare | crack, disc(21))
lay(
    cat,
    np.full_like(
        cat, np.median(before[box(0, 755, 0, 0)[1] : box(0, 765, 0, 0)[1], box(1325, 0, 0, 0)[0] : box(1345, 0, 0, 0)[0]].reshape(-1, 3), 0).astype(np.uint8)
    ),
    blur(knife, 1),
)
INK = (42, 46, 50)
edge = lines(
    cat, int(8 * SIZE), np.array(at((1265, 816), (1290, 806), (1330, 790), (1362, 773))), np.array(at((1246, 772), (1260, 762), (1276, 751)))
) & cv2.dilate(bare | crack, disc(21))
lay(cat, np.full_like(cat, INK), blur(edge, 1))

# the bottom of the cat's haunch, and its outline
haunch = area((684, 1020), (694, 1050), (712, 1075), (735, 1090), (775, 1090), (775, 1035), (720, 1030)) & cv2.dilate(bare, disc(19))
fur = cat.copy()
fur[:] = np.roll(before, (int(110 * SIZE), 0), (0, 1))
lay(cat, fur, blur(haunch, 1.2))
outline = lines(cat, int(9 * SIZE), np.array(at((670, 880), (672, 940), (676, 1000), (685, 1030), (697, 1055), (715, 1077), (735, 1090)))) & cv2.dilate(
    bare, disc(19)
)
lay(cat, np.full_like(cat, INK), blur(outline, 1))

# ---- the ground, faded in patches, evened out
light, red, yellow = np.moveaxis(to_lab(cat, 1), 2, 0)
ground = ((light > 135) & (yellow > 158) & (red > 126) & (red < 146)).astype(np.float32)
ground *= 1 - area(
    (672, 1100),
    (668, 880),
    (690, 760),
    (760, 700),
    (890, 640),
    (930, 560),
    (1000, 440),
    (1010, 390),
    (1140, 440),
    (1160, 520),
    (1130, 590),
    (1090, 700),
    (1170, 740),
    (1290, 810),
    (1060, 840),
    (1090, 1100),
)
near = cv2.GaussianBlur(ground, (0, 0), 14 * SIZE) + 1e-3
picture = cat.astype(np.float32)
local = cv2.GaussianBlur(picture * ground[..., None], (0, 0), 14 * SIZE) / near[..., None]
middle = np.median(picture[ground > 0], 0)
cat[:] = np.clip(picture + (middle - local) * 0.8 * blur(ground, 1.5)[..., None], 0, 255).astype(np.uint8)


# ---- the black frame, from its own whole stretches
def strip(source, target, upright=False):
    """Repeats a whole stretch of the frame, turned round each time so that the ends meet."""
    left, top, right, bottom = box(*source)
    piece = before[top:bottom, left:right]
    left, top, right, bottom = box(*target)
    axis = 0 if upright else 1
    size = (bottom - top) if upright else (right - left)
    turned = np.concatenate([piece, np.flip(piece, axis)] * 6, axis)
    if upright:
        cat[top:bottom, left:right] = cv2.resize(turned[:size], (right - left, bottom - top))
    else:
        cat[top:bottom, left:right] = cv2.resize(turned[:, :size], (right - left, bottom - top))


strip((1420, 1090, 1690, 1108), (312, 1086, 1950, 1114))
strip((430, 63, 680, 66), (312, 56, 1950, 76))
strip((1924, 800, 1930, 1075), (1914, 56, 1942, 1114), upright=True)
cat = cat[int(57 * SIZE) : int(1111 * SIZE), int(314 * SIZE) : int(1940 * SIZE)]
save(sys.argv[2], fresher(cat, 1.12, 1.12, 1))
