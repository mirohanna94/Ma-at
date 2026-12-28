"""The children's wall, a calf leaping through papyrus (Met 566620), as it looked when new.

    python calf.py <folder with 566620.jpg> <picture to write>

Every flake is given the colour round it. In the lost corner, papyrus stands again where a leaf or a stalk of it survives, and
the calf's rump is closed between the parts of its outline that are left. If it had a tail, nobody knows where, so it has none.
"""

import sys

from wall import *

calf = load(sys.argv[1], 566620, (0.028, 0.05, 0.972, 0.955))
HIGH, WIDE = calf.shape[:2]
chance = np.random.default_rng(6)
WHITE, RED, BLUE, BLACK = 0, 1, 2, 3
# lightness, red and yellow of the paint that survives, and which colour it is
SEEN = [
    (179, 130, 146, 0),
    (166, 132, 147, 0),
    (155, 132, 148, 0),
    (95, 153, 152, 1),
    (103, 152, 152, 1),
    (90, 147, 148, 1),
    (121, 150, 155, 1),
    (110, 143, 150, 1),
    (117, 123, 125, 2),
    (130, 123, 128, 2),
    (150, 124, 132, 2),
    (60, 131, 133, 3),
    (74, 133, 136, 3),
]
FLAKE = [(102, 137, 145), (115, 138, 148), (131, 136, 150), (90, 136, 147), (142, 136, 150)]
lab = cv2.bilateralFilter(cv2.cvtColor(calf, cv2.COLOR_BGR2LAB), 7, 24, 3).astype(np.float32)
far = np.stack([((lab - np.array(c[:3], np.float32)) ** 2 * (0.35, 1.6, 1.3)).sum(2) for c in SEEN + FLAKE], 2)
nearest = far.argmin(2)
flake = nearest >= len(SEEN)
colour = np.array([c[3] for c in SEEN] + [0] * len(FLAKE))[nearest]


def spread(colour, lost, smooth):
    """Every lost point takes the colour of the paint nearest to it, and ragged edges are rounded."""
    _, place = cv2.distanceTransformWithLabels(lost.astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    lookup = np.zeros(place.max() + 1, int)
    lookup[place[~lost]] = colour[~lost]
    colour = lookup[place]
    votes = np.stack([blur(colour == c, smooth) for c in range(4)], 2)
    return votes.argmax(2)


leaves = shape(
    calf,
    [(455, 800), (540, 760), (640, 800), (900, 800), (1300, 800), (1420, 820), (1570, 940), (1570, 960), (450, 960)],
)
colour[(leaves > 0) & (nearest != 8) & (nearest != 9) & (nearest != 10) & (colour != WHITE)] = RED
flake[(leaves > 0) & (colour == WHITE)] = True
lost = shape(
    calf,
    [
        (0, 0),
        (1270, 0),
        (1262, 100),
        (1235, 190),
        (1170, 205),
        (1100, 140),
        (990, 150),
        (930, 190),
        (880, 235),
        (830, 235),
        (800, 300),
        (690, 390),
        (590, 470),
        (470, 500),
        (430, 480),
        (370, 500),
        (300, 570),
        (230, 610),
        (185, 625),
        (140, 560),
        (100, 500),
        (0, 400),
    ],
)
flake |= cv2.dilate(lost, disc(9)) > 0
colour = spread(colour, flake, 2.2)
colour[cv2.dilate(lost, disc(11)) > 0] = WHITE
corner = shape(calf, [(1600, 915), (1690, 905), (1740, 880), (1800, 880), (1880, 700), (1885, 950), (1575, 950)])
colour[(corner > 0)] = np.where(colour[corner > 0] == BLUE, BLUE, WHITE)
# specks of black are dirt, and the black along the edge belongs to the frame, which is drawn below
edge = shape(calf, [(0, 0), (2000, 0), (2000, 1086), (0, 1086)]) - shape(
    calf, [(150, 150), (1850, 150), (1850, 900), (150, 900)]
)
edge[850:, 200:460] = 0
_, label, stats, _ = cv2.connectedComponentsWithStats((colour == BLACK).astype(np.uint8))
colour[(colour == BLACK) & (edge > 0)] = WHITE
colour = spread(colour, (colour == BLACK) & (stats[:, 4] < 90)[label], 1.6)
colour[920:952, 1150:1540] = RED
INKS = np.array([(196, 222, 232), (40, 52, 158), (158, 128, 72), (38, 36, 42)], np.float32)  # blue, green, red


def paint(colour):
    soft = np.stack([blur(colour == c, 0.9) for c in range(4)], 2)
    return soft @ INKS


picture = paint(colour)

# a whole papyrus head, turned upright, and its place on the wall: foot of the head, and size
head = shape(
    calf,
    [
        (1672, 380),
        (1624, 262),
        (1612, 190),
        (1640, 142),
        (1760, 138),
        (1850, 215),
        (1888, 300),
        (1866, 354),
        (1790, 382),
    ],
)
head &= (colour != WHITE).astype(np.uint8)
fans = cv2.morphologyEx(head, cv2.MORPH_CLOSE, disc(13))
head = blur(fans, 0.8)
picture[(fans > 0) & (colour == WHITE)] = INKS[BLUE]
flat = picture.copy()
new = picture.copy()
SURVIVES = [(180, 614), (300, 566), (395, 480)]  # a leaf or a stalk of these three is still there
AROUND = [
    (250, 262),
    (440, 250),
    (640, 235),
    (820, 240),
    (160, 385),
    (345, 372),
    (545, 350),
    (735, 325),
    (470, 455),
    (900, 215),
]
AROUND += [(1080, 232)]
for x, y in sorted(AROUND + SURVIVES, key=lambda place: place[1]):
    x, y = x + chance.integers(-6, 7), y + chance.integers(-5, 6)
    stem = shape(calf, [(x - 9, y - 4), (x + 9, y - 4), (x + 12, 800), (x - 7, 800)])
    lay(new, INKS[BLUE], blur(stem, 1))
    put(new, flat, head, (1674, 372), (x, y), 0.66 + chance.random() * 0.06, turn=31)
behind = cv2.dilate(lost, disc(17)) & (1 - shape(calf, [(0, 640), (2000, 640), (2000, 1086), (0, 1086)]))
lay(picture, new, blur(behind, 1.2))

# the rump
rump = shape(
    calf,
    [
        (850, 345),
        (800, 330),
        (760, 326),
        (710, 335),
        (655, 358),
        (600, 392),
        (548, 438),
        (505, 480),
        (478, 512),
        (520, 560),
        (640, 560),
        (860, 480),
    ],
)
rump = (blur(rump, 7) > 0.5).astype(np.uint8)
lay(picture, INKS[RED], blur(rump, 0.9))
back = [(845, 352), (800, 331), (760, 326), (710, 335), (655, 358), (600, 392), (548, 438), (505, 480), (474, 520)]
smooth = np.array(back, float)
for _ in range(4):  # rounds the corners
    smooth = np.vstack(
        [
            smooth[:1],
            np.vstack([[a * 0.75 + b * 0.25, a * 0.25 + b * 0.75] for a, b in zip(smooth, smooth[1:])]),
            smooth[-1:],
        ]
    )
lay(picture, INKS[BLACK], blur(lines(calf, 9, smooth), 1))

# the front hooves, after the hind ones
hoof = blur(
    shape(calf, [(256, 868), (298, 872), (294, 905), (288, 948), (272, 946), (256, 910)]) & (colour == BLACK), 0.8
)
for tip, turn in (((1625, 892), 50), ((1700, 876), 50)):
    put(picture, flat, hoof, (276, 872), tip, 1.0, turn=turn)

# brush marks, the frame, and the yellow wall round it
brush = (
    blur(chance.normal(0, 1, (HIGH, WIDE)), 1) * 7
    + cv2.GaussianBlur(chance.normal(0, 1, (HIGH, WIDE)).astype(np.float32), (0, 0), sigmaX=26, sigmaY=2) * 22
)
ground = np.full_like(picture, (70, 150, 212))
inside = shape(calf, [(112, 112), (1886, 112), (1892, 952), (118, 952)])
frame = cv2.dilate(inside, disc(13)) - cv2.erode(inside, disc(5))
lay(picture, ground, 1 - blur(inside, 0.8))
lay(picture, INKS[BLACK], blur(frame, 1.2))
# the strokes that survive show through, as strong as they are on the wall
light = cv2.cvtColor(calf, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32)
stroke = np.clip(light - cv2.GaussianBlur(light, (0, 0), 9), -16, 16) * (
    1 - blur(cv2.dilate((flake | (inside == 0)).astype(np.uint8), disc(5)), 2)
)
wear = cv2.GaussianBlur(chance.normal(0, 1, (HIGH, WIDE)).astype(np.float32), (0, 0), sigmaX=3, sigmaY=11) * 55 * inside
picture += (stroke * 0.9 + wear)[..., None]
picture += (
    brush[..., None]
    + (cv2.GaussianBlur(chance.normal(0, 1, (HIGH, WIDE)).astype(np.float32), (0, 0), 40) * 200)[..., None]
)
save(sys.argv[2], np.clip(picture, 0, 255).astype(np.uint8))
