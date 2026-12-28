"""The kitchen's wall, bakers preparing dough (Met 544622), as it looked when new.

    python kitchen.py <folder with 544622.jpg> <picture to write>

Cracks and bare plaster are filled from the paint next to them. The second baker's mouth and chin are gone, so they are the
first baker's, turned round."""

import sys

from wall import *

kitchen = load(sys.argv[1], 544622, (0.036, 0.047, 0.972, 0.945))
before = kitchen.copy()
light, red, yellow = np.moveaxis(to_lab(kitchen), 2, 0)

# the first baker's back and kilt come back first, so that the plaster behind them is filled only with wall
torn = shape(
    kitchen,
    [
        (0, 170),
        (18, 180),
        (24, 255),
        (62, 250),
        (70, 285),
        (100, 305),
        (130, 330),
        (112, 400),
        (124, 424),
        (104, 452),
        (112, 480),
        (104, 560),
        (76, 545),
        (55, 525),
        (45, 490),
        (15, 445),
        (0, 435),
    ],
)
worn = shape(
    kitchen,
    [(960, 535), (1040, 535), (1045, 600), (1025, 650), (985, 610)],
    [(445, 140), (560, 140), (600, 190), (470, 215)],
) | lines(kitchen, 20, [(740, 472), (1010, 472)])
worn |= shape(kitchen, [(700, 420), (1000, 418), (1170, 425), (1165, 520), (870, 520), (700, 500)])
worn &= (red < 145).astype(np.uint8)
feet = shape(
    kitchen,
    [(492, 1140), (560, 1140), (640, 1145), (650, 1197), (492, 1197)],
    [(960, 1140), (1024, 1150), (1030, 1197), (970, 1197)],
)
cracks = lines(
    kitchen,
    26,
    [
        (1999, 910),
        (1950, 932),
        (1905, 975),
        (1870, 1005),
        (1800, 1025),
        (1720, 1038),
        (1665, 1035),
        (1610, 1045),
        (1590, 1075),
        (1540, 1110),
        (1490, 1145),
        (1450, 1190),
    ],
    [(1600, 1095), (1680, 1115), (1740, 1155), (1810, 1190)],
)
cracks |= shape(
    kitchen, [(1575, 1040), (1680, 1015), (1685, 1060), (1660, 1115), (1610, 1140), (1540, 1165), (1545, 1130)]
)
cracks &= cv2.dilate((cracks & (cv2.morphologyEx(light, cv2.MORPH_TOPHAT, disc(31)) > 12)).astype(np.uint8), disc(9))
mouth = shape(
    kitchen,
    [
        (1385, 192),
        (1412, 200),
        (1440, 200),
        (1480, 212),
        (1548, 230),
        (1556, 256),
        (1512, 262),
        (1490, 254),
        (1450, 262),
        (1400, 250),
    ],
)
figures = shape(
    kitchen,
    [
        (130, 330),
        (300, 0),
        (470, 0),
        (480, 160),
        (420, 200),
        (500, 330),
        (490, 500),
        (880, 680),
        (700, 720),
        (420, 540),
        (300, 520),
        (310, 770),
        (400, 1197),
        (0, 1197),
        (60, 500),
        (110, 420),
    ],
)
fill_in(kitchen, torn, avoid=figures, box=(0, 0, 420, 620))
fill_in(kitchen, worn, avoid=(red > 145).astype(np.uint8), box=(440, 100, 1260, 700))
feet = cv2.dilate(feet & ((light > 176) & (red < 146)).astype(np.uint8), disc(7))
fill_in(kitchen, feet, avoid=(red > 142).astype(np.uint8), box=(420, 960, 1250, 1197))
SKIN, OUTLINE = (28, 62, 166), (20, 36, 96)
sides = [
    [(1638, 840), (1617, 966), (1610, 1041), (1597, 1100), (1572, 1130), (1512, 1160), (1445, 1186)],
    [(1722, 840), (1711, 914), (1674, 1033), (1641, 1100), (1638, 1153)],
    [(1874, 840), (1884, 914), (1902, 989), (1925, 1078), (1934, 1115), (1917, 1145), (1850, 1164), (1797, 1182)],
    [(1944, 840), (1966, 914), (1976, 1004), (1981, 1115), (1992, 1175)],
]
legs = shape(
    kitchen,
    sides[0] + [(1445, 1197), (1636, 1197)] + sides[1][::-1],
    sides[2] + [(1800, 1190), (1992, 1190)] + sides[3][::-1],
)
not_skin, not_wall = (red < 158).astype(np.uint8), cv2.dilate((red > 143).astype(np.uint8), disc(5))
region = (1380, 850, 2000, 1197)
fill_in(kitchen, cracks & (1 - legs), avoid=not_wall, box=region)
fill_in(kitchen, cracks & legs, avoid=not_skin, box=region)
lay(kitchen, np.full_like(kitchen, OUTLINE), blur(lines(kitchen, 3, *sides) & cv2.dilate(cracks, disc(5)), 0.8) * 0.8)

fill_in(kitchen, mouth, avoid=(red > 142).astype(np.uint8), box=(1250, 60, 1600, 420))
face = shape(
    kitchen,
    [
        (400, 146),
        (440, 143),
        (464, 148),
        (463, 157),
        (456, 163),
        (455, 174),
        (444, 182),
        (436, 192),
        (412, 194),
        (384, 184),
        (366, 204),
        (340, 190),
        (345, 150),
    ],
)
put(kitchen, before, blur(face, 1.2), (462, 153), (1419, 206), 1.08, flip=True, turn=5)

throat = np.median(kitchen[250:300, 1575:1625].reshape(-1, 3), 0).astype(np.uint8)
lay(
    kitchen,
    np.full_like(kitchen, throat),
    blur(shape(kitchen, [(1528, 262), (1540, 246), (1553, 232), (1562, 240), (1558, 264)]), 1),
)

# the kilt's corner, its red outline, and the line of his back
corner = shape(kitchen, [(126, 424), (150, 440), (150, 600), (68, 600), (72, 545), (104, 452)])
cloth = np.full_like(kitchen, np.median(before[620:740, 180:260].reshape(-1, 3), 0).astype(np.uint8))
lay(kitchen, cloth, blur(corner & (torn | cv2.dilate(torn, disc(9))), 1))
line = lines(kitchen, 3, [(124, 424), (104, 452), (88, 500), (74, 548), (66, 580)])
lay(kitchen, np.full_like(kitchen, (52, 74, 158)), blur(line, 0.7))
save(sys.argv[2], fresher(kitchen, 1.2, 1.1))
