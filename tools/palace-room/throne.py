"""The throne hall's wall, Amenhotep III and his mother in a kiosk (Met 557768), as it looked when new.

    python throne.py <folder with 557768.jpg> <picture to write>

This one is almost whole. The cracks are closed and the worn black of her wig is filled in."""

import sys

from wall import *

LEFT, TOP, RIGHT, BOTTOM = 62, 985, 2632, 2420
throne = cv2.imread(sys.argv[1] + "/557768.jpg")[TOP - 40 : BOTTOM + 40, LEFT - 40 : RIGHT + 40]


def at(*points):
    """Points measured on the museum's photograph."""
    return [(x - LEFT + 40, y - TOP + 40) for x, y in points]


lab = to_lab(throne, 0.7)
light, red, yellow = np.moveaxis(lab, 2, 0)
wig = shape(
    throne, at((715, 1350), (740, 1500), (800, 1600), (838, 1650), (838, 1696), (620, 1690), (630, 1560), (690, 1400))
)
worn = cv2.dilate((wig & (light > 105)).astype(np.uint8), disc(3)) & wig
fill_in(throne, worn, avoid=1 - wig, box=(560, 340, 860, 780), levels=3)

# a crack is a thin pale line. Pale lines that belong to the painting are left alone.
KEEP = [
    at((1150, 1060), (1480, 1060), (1480, 1400), (1200, 1400), (1050, 1200)),  # his crown
    at(
        (1050, 1530),
        (1130, 1530),
        (1200, 1605),
        (1340, 1605),
        (1390, 1530),
        (1500, 1520),
        (1520, 1660),
        (1400, 1760),
        (1200, 1770),
        (1070, 1680),
    ),  # his collar
    at((830, 1510), (1010, 1530), (1000, 1660), (820, 1700)),  # hers
    at((1500, 1060), (2070, 1060), (2070, 1370), (1500, 1370)),  # the names
    at((620, 1070), (1060, 1070), (1060, 1200), (620, 1200)),
    at((680, 1270), (960, 1270), (960, 1520), (830, 1560), (700, 1500)),  # her face and headdress
    at((1580, 1370), (1720, 1340), (2060, 1600), (2060, 1700), (1880, 1770), (1580, 1480)),  # the fans
    at((1720, 1580), (1880, 2100), (1780, 2130), (1690, 1700)),  # the flail
    at((1540, 2100), (1740, 2090), (1740, 2460), (1540, 2460)),  # the lion's head
]
kept = shape(throne, *KEEP)
patterned = np.zeros_like(kept)
for left, right in [(62, 215), (2520, 2640)]:
    patterned[:, left - LEFT + 40 : right - LEFT + 40] = 1
patterned |= shape(
    throne, at((0, 900), (2700, 900), (2700, 1075), (0, 1062)), at((950, 2310), (1660, 2310), (1660, 2500), (950, 2500))
)

# On plain paint, a crack is whatever differs from the paint all round it. Edges and patterns are left as they are.
plain = cv2.cvtColor(cv2.medianBlur(throne, 35), cv2.COLOR_BGR2LAB).astype(np.float32)
differs = np.abs(lab - plain)
edge = cv2.morphologyEx(plain, cv2.MORPH_GRADIENT, disc(9)).sum(2) > 26
even = (cv2.dilate(edge.astype(np.uint8), disc(7)) == 0) & ((kept | patterned) == 0)
pale = (lab[..., 0] - plain[..., 0] > 6) & (
    np.hypot(red - 128, yellow - 128) < np.hypot(plain[..., 1] - 128, plain[..., 2] - 128) - 3
)
bright = lab[..., 0] - plain[..., 0] > 17
on_white = (plain[..., 0] > 205) & ((yellow - plain[..., 2] > 3) | (plain[..., 0] - light > 9)) & (red < 150)
crack = (pale | bright | on_white) & even
count, label, stats, _ = cv2.connectedComponentsWithStats(
    cv2.morphologyEx(crack.astype(np.uint8), cv2.MORPH_CLOSE, disc(3))
)
crack = (np.maximum(stats[:, 2], stats[:, 3]) > 9)[label] & (label > 0)
mend(throne, cv2.dilate(crack.astype(np.uint8), disc(5)), 4)
if len(sys.argv) > 3:
    throne[crack] = (255, 0, 255)
throne = throne[40:-40, 40:-40]
throne = cv2.resize(throne, (2200, round(2200 * throne.shape[0] / throne.shape[1])), interpolation=cv2.INTER_AREA)
save(sys.argv[2], fresher(throne, 1.08, 1.06, -2))
