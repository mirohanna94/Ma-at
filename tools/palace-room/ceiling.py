"""The pharaoh's own rooms, a ceiling from the palace of Amenhotep III (Met 566618), as it looked when new.

    python ceiling.py <folder with 566618.jpg> <picture to write>

The copyist already worked out the lost parts, and painted them in paler colours. Here every pale colour becomes the full one it
stands for, and the lines round the losses are taken out."""

import sys

from wall import *

ceiling = load(sys.argv[1], 566618, (0.022, 0.032, 0.962, 0.942))

# what each colour is on the paper, and what it stands for (red, green, blue)
RED, BLUE, OCHRE, CREAM, BLACK = (168, 36, 27), (62, 122, 156), (190, 134, 68), (246, 235, 210), (44, 38, 35)
MEANS = [
    ((158, 57, 41), RED),
    ((173, 60, 41), RED),
    ((186, 81, 56), RED),
    ((200, 99, 72), RED),
    ((216, 128, 96), RED),
    ((226, 146, 118), RED),
    ((119, 57, 45), (120, 28, 22)),
    ((93, 128, 137), BLUE),
    ((102, 139, 146), BLUE),
    ((83, 115, 124), BLUE),
    ((129, 154, 152), BLUE),
    ((165, 176, 163), BLUE),
    ((90, 150, 180), (74, 146, 188)),
    ((188, 133, 79), OCHRE),
    ((201, 144, 84), OCHRE),
    ((170, 121, 78), (172, 118, 58)),
    ((216, 180, 129), OCHRE),
    ((228, 193, 139), OCHRE),
    ((144, 104, 73), (120, 80, 44)),
    ((238, 219, 185), CREAM),
    ((223, 205, 172), CREAM),
    ((198, 189, 164), CREAM),
    ((64, 52, 46), BLACK),
    ((86, 76, 65), BLACK),
    ((114, 92, 72), (62, 50, 42)),
    ((139, 122, 101), (84, 72, 62)),
    ((165, 143, 115), (110, 92, 74)),
    ((190, 163, 130), (200, 170, 126)),
]


def in_lab(colours):
    return cv2.cvtColor(np.array([colours], np.uint8), cv2.COLOR_RGB2LAB)[0].astype(np.float32)


now, then = in_lab([a for a, _ in MEANS]), in_lab([b for _, b in MEANS])
lab = cv2.cvtColor(ceiling, cv2.COLOR_BGR2LAB).astype(np.float32)
smooth = cv2.bilateralFilter(lab, 9, 22, 4)
total, change = np.zeros(lab.shape[:2], np.float32), np.zeros_like(lab)
for is_, was in zip(now, then):
    weight = np.exp(-((smooth - is_) ** 2).sum(2) / (2 * 7.0**2)) + 1e-9
    total += weight
    change += weight[..., None] * was
paint = change / total[..., None]
brush = np.clip(lab - cv2.GaussianBlur(lab, (0, 0), 6), -14, 14) * 0.35
lab = np.clip(paint + brush, 0, 255).astype(np.uint8)
ceiling_now = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
source = to_lab(ceiling, 0.8)[..., 0]
dark = cv2.morphologyEx(source, cv2.MORPH_CLOSE, disc(23)) - source


def colour_in(outline, colour, keep_lines=True):
    """Gives a pale part its full colour, and makes the painted lines on it black again."""
    area = blur(shape(ceiling_now, outline), 0.8)
    line = np.clip((dark - 14) / 26, 0, 1)[..., None] * (1 if keep_lines else 0)
    grain = np.clip(source - cv2.GaussianBlur(source, (0, 0), 6), -14, 14)[..., None] * 0.35 * (1 - line)
    lay(
        ceiling_now,
        np.array(colour[::-1], np.float32) * (1 - line) + np.array(BLACK[::-1], np.float32) * line + grain,
        area,
    )


def ring(x, y, outer, inner=0):
    turn = np.linspace(0, 2 * np.pi, 80)
    out = [(x + outer * np.cos(a), y + outer * np.sin(a)) for a in turn]
    return out + [(x + inner * np.cos(a), y + inner * np.sin(a)) for a in turn[::-1]] if inner else out


# spirals and flowers whose colour is only half back
colour_in(
    [
        (1590, 445),
        (1670, 440),
        (1678, 560),
        (1660, 660),
        (1610, 720),
        (1500, 742),
        (1330, 738),
        (1410, 700),
        (1430, 670),
        (1420, 645),
        (1480, 655),
        (1560, 645),
        (1610, 600),
        (1625, 530),
        (1615, 480),
    ],
    OCHRE,
)
colour_in(
    [
        (606, 560),
        (640, 545),
        (672, 590),
        (700, 640),
        (760, 680),
        (840, 650),
        (880, 660),
        (900, 690),
        (840, 745),
        (700, 742),
        (640, 690),
        (612, 620),
    ],
    OCHRE,
)
colour_in(
    [
        (270, 890),
        (320, 900),
        (345, 955),
        (400, 985),
        (470, 975),
        (520, 930),
        (560, 975),
        (520, 1020),
        (440, 1040),
        (350, 1035),
        (290, 980),
    ],
    OCHRE,
)
colour_in([(0, 1040), (120, 1032), (340, 1038), (330, 1056), (290, 1070), (100, 1078), (0, 1095)], OCHRE)
for x, y, outer, inner in ((1480, 1250, 206, 104), (25, 1250, 185, 102)):
    colour_in(ring(x, y, outer, inner), OCHRE)
for x, y, size in ((1518, 547, 61), (1480, 1240, 60), (28, 1235, 55)):
    colour_in(ring(x, y, size), BLUE)
    colour_in(ring(x, y, 12), (150, 100, 52), False)
colour_in([(985, 392), (1040, 366), (1098, 385), (1085, 412), (1000, 415)], BLUE)
# blue ground
for outline in (
    [(425, 375), (640, 372), (560, 410), (470, 425), (425, 392)],
    [(462, 470), (520, 480), (606, 560), (606, 640), (560, 600), (530, 520), (470, 482)],
    [(1165, 1090), (1255, 1085), (1240, 1160), (1240, 1249), (1195, 1249), (1160, 1180), (1168, 1130)],
    [(690, 1249), (700, 1215), (735, 1185), (790, 1195), (805, 1249)],
):
    colour_in(outline, BLUE)
colour_in(
    [
        (1665, 362),
        (1690, 362),
        (1690, 1249),
        (1680, 1249),
        (1680, 700),
        (1672, 600),
        (1680, 500),
        (1640, 400),
        (1560, 364),
    ],
    RED,
)

# three of the black oxen are half gone, so the whole one stands in for them
ox = [
    (958, 455),
    (985, 385),
    (1040, 364),
    (1105, 378),
    (1180, 405),
    (1195, 500),
    (1275, 530),
    (1342, 640),
    (1300, 702),
    (1180, 645),
    (1110, 600),
    (1040, 612),
    (1012, 580),
    (985, 530),
]
clean = ceiling_now.copy()
for outline in (
    [
        (1330, 800),
        (1350, 755),
        (1400, 742),
        (1480, 770),
        (1530, 780),
        (1560, 870),
        (1650, 1000),
        (1620, 1040),
        (1540, 1010),
        (1470, 930),
        (1380, 920),
        (1345, 870),
    ],
    [
        (195, 1140),
        (215, 1090),
        (270, 1074),
        (340, 1090),
        (400, 1110),
        (430, 1200),
        (480, 1249),
        (290, 1249),
        (220, 1200),
    ],
    [
        (0, 725),
        (60, 740),
        (110, 770),
        (150, 760),
        (175, 850),
        (268, 950),
        (245, 1000),
        (180, 985),
        (90, 930),
        (30, 930),
        (40, 880),
        (0, 880),
    ],
):
    colour_in(outline, RED, False)
piece = blur(shape(ceiling_now, ox), 1)
put(ceiling_now, clean, piece, (1042, 458), (1400, 812), 0.79)
put(ceiling_now, clean, piece, (1042, 458), (270, 1146), 0.95)
put(ceiling_now, clean, piece, (1042, 458), (22, 790), 0.72)

# the border is redrawn as straight as the painter had it, in his order: cream, blue, cream, red, cream, blue, cream
plaster = (
    cv2.GaussianBlur(np.random.default_rng(4).normal(0, 1, ceiling_now.shape[:2]).astype(np.float32), (0, 0), 1.2) * 4
)
wave = np.cumsum(cv2.GaussianBlur(np.random.default_rng(5).normal(0, 1, (4, 2000)).astype(np.float32), (0, 0), 30), 1)
rows, places = np.mgrid[0 : ceiling_now.shape[0], 0:2000].astype(np.float32)
across_top = rows
down_side = 1971 - places + 60  # the right side is the top, turned round the corner
hem = np.where(np.arange(2000)[None] > 0, np.minimum(across_top, down_side), 0)
hem += 1.6 * np.sin(places / 97) * (across_top <= down_side) + 1.6 * np.sin(rows / 83) * (across_top > down_side)
edge = np.full_like(ceiling_now, 0).astype(np.float32)
STRIPES = [
    (-900, 12, CREAM),
    (12, 60, OCHRE),
    (60, 104, CREAM),
    (104, 150, BLUE),
    (150, 196, CREAM),
    (196, 237, RED),
    (237, 278, CREAM),
    (278, 321, BLUE),
    (321, 500, CREAM),
]
for start, end, colour in STRIPES:
    inside = np.clip(hem - start + 0.5, 0, 1) * np.clip(end - hem + 0.5, 0, 1)
    edge += inside[..., None] * np.array(colour[::-1], np.float32)
edge += plaster[..., None]
field = shape(ceiling_now, [(0, 368), (1674, 364), (1676, 1249), (0, 1249)])
field = cv2.dilate(field, disc(3))
lay(ceiling_now, edge, 1 - blur(field, 0.8))

# the lines the copyist drew round each loss
light = to_lab(ceiling_now, 0)[..., 0]
hair = (cv2.morphologyEx(light, cv2.MORPH_BLACKHAT, disc(7)) > 9).astype(np.uint8)
where = shape(
    ceiling_now,
    [(790, 480), (840, 470), (870, 520), (840, 610), (760, 610), (745, 520)],
    [(760, 365), (920, 380), (960, 440), (860, 460), (800, 500), (780, 440), (820, 420)],
    [(640, 690), (900, 650), (900, 760), (780, 770), (640, 740)],
)
where |= shape(
    ceiling_now,
    [(420, 365), (560, 372), (600, 540), (540, 520), (430, 470)],
    [(1290, 1000), (1660, 1040), (1500, 1050), (1290, 1080)],
)
long = cv2.morphologyEx(light, cv2.MORPH_BLACKHAT, disc(15)) > 60
hair &= where & (1 - cv2.dilate(long.astype(np.uint8), disc(3)))
mend(ceiling_now, cv2.dilate(hair, disc(3)), 3)
save(sys.argv[2], ceiling_now[:, 14:])
