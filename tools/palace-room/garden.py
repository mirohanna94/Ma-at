"""The garden's wall, a man raising water beside a house and a pool (Met 557816), as it looked when new.

    python garden.py <folder with 557816.jpg> <picture to write>

The bare corner gets the yellow ground and more of the same branches, and the cracks are closed."""

import sys

from wall import *

photo = cv2.imread(sys.argv[1] + "/557816.jpg")
corners = np.array([(140, 128), (1737, 138), (1777, 1285), (106, 1285)], np.float32)
WIDE, HIGH = 2000, 1400
straight = cv2.getPerspectiveTransform(corners, np.array([(0, 0), (WIDE, 0), (WIDE, HIGH), (0, HIGH)], np.float32))
garden = cv2.warpPerspective(photo, straight, (WIDE, HIGH), flags=cv2.INTER_CUBIC)
garden = cv2.bilateralFilter(garden, 7, 16, 3)  # the photograph is grainy


def at(*points):
    """Points measured on the museum's photograph."""
    return cv2.perspectiveTransform(np.array([points], np.float32), straight)[0]


bare = shape(
    garden,
    at(
        (1474, 120),
        (1476, 250),
        (1478, 330),
        (1500, 380),
        (1528, 445),
        (1575, 520),
        (1625, 585),
        (1668, 592),
        (1672, 650),
        (1694, 692),
        (1712, 716),
        (1764, 768),
        (1775, 790),
        (1800, 800),
        (1800, 120),
    ),
)
bare = cv2.dilate(bare, disc(23))
before = garden.copy()
light, red, yellow = np.moveaxis(to_lab(garden, 1.2), 2, 0)

# the ground of the corner, from whole ground at its left, and the black line above it
fill_in(
    garden,
    bare,
    avoid=((yellow < 178) | (red < 146) | (red > 162)).astype(np.uint8),
    box=(1300, 30, 2000, 1000),
    levels=5,
)
garden[:13] = (52, 34, 30)
garden[13:30, 1560:] = garden[34:51, 1560:]

# more of the branches that hang there, laid only over the corner
leaves = ((yellow < 152) | (red > 166)).astype(np.uint8) & (1 - bare)
hanging = shape(
    garden, at((1252, 152), (1470, 152), (1470, 330), (1500, 400), (1590, 560), (1500, 560), (1395, 480), (1300, 330))
)
hanging = cv2.morphologyEx(leaves & hanging, cv2.MORPH_OPEN, disc(3))
hanging &= 1 - shape(
    garden,
    at((1236, 130), (1330, 130), (1330, 250), (1240, 230)),
    at((1395, 420), (1500, 380), (1530, 470), (1420, 500)),
)
hanging = cv2.dilate(hanging, disc(3))
room = blur(cv2.erode(bare, disc(5)) & (np.arange(HIGH) > 14)[:, None], 1)
for right, down in ((275, -42), (262, 26), (150, 60), (330, 250), (420, 10), (400, 150), (415, 330), (150, -45)):
    laid = garden.copy()
    put(laid, before, blur(hanging, 0.8), (0, 0), (right, down))
    lay(garden, laid, room)

# the counterweight's hole: its white end, its red edge, the ground, and the bucket
clay = cv2.dilate(
    shape(garden, at((1560, 768), (1597, 778), (1605, 800), (1632, 822), (1640, 850), (1560, 835))), disc(9)
)
fill_in(
    garden,
    clay,
    avoid=((yellow < 178) | (red < 146) | (red > 162)).astype(np.uint8),
    box=(1500, 600, 2000, 1000),
    levels=4,
)
stone = shape(garden, at((1552, 765), (1590, 765), (1596, 800), (1586, 822), (1570, 826), (1548, 812)))
near = cv2.dilate(stone, disc(41)) & (1 - cv2.dilate(stone, disc(9)))
near &= ((garden.min(2) > 175)).astype(np.uint8)
lay(garden, np.full_like(garden, np.median(garden[near > 0], 0).astype(np.uint8)), blur(stone, 1))
RIM = (46, 52, 152)
lay(
    garden,
    np.full_like(garden, RIM),
    blur(lines(garden, 4, at((1545, 812), (1570, 827), (1586, 823), (1598, 802))), 0.8),
)
bucket = shape(garden, at((1602, 797), (1650, 780), (1660, 850), (1640, 838)))
lay(garden, np.roll(before, (-20, -70), (0, 1)), blur(bucket & clay, 1))
lay(garden, np.full_like(garden, (40, 40, 110)), blur(lines(garden, 3, at((1602, 797), (1640, 838))), 0.8))

# the cracks
CRACKS = [
    [(1060, 905), (1000, 893), (985, 868), (950, 880)],
    [(1035, 780), (1060, 800), (1085, 830), (1100, 850)],
    [(1075, 905), (1080, 935), (1100, 955)],
    [(1200, 1010), (1215, 990), (1250, 992), (1290, 990)],
    [(1062, 1205), (1050, 1160), (1028, 1140), (1015, 1125)],
    [(1012, 1100), (1012, 1170), (1000, 1280)],
    [(1680, 1055), (1700, 1100), (1690, 1150), (1660, 1195)],
    [(1300, 1045), (1330, 1050)],
    [(790, 1030), (780, 1060), (800, 1075)],
    [(620, 665), (650, 700), (680, 690), (700, 655)],
    [(1480, 140), (1470, 200), (1477, 330), (1530, 445), (1580, 520), (1665, 592)],
]
crack = lines(garden, 26, *[at(*path) for path in CRACKS])
light = to_lab(garden, 0.8)[..., 0]
crack &= cv2.dilate((cv2.morphologyEx(light, cv2.MORPH_TOPHAT, disc(13)) > 11).astype(np.uint8), disc(5))
for box in ((770, 1110, 2000, 1400), (400, 0, 2000, 1125)):
    fill_in(garden, crack, box=box, reach=70, levels=3)
limbs = shape(
    garden,
    at(
        (985, 1050),
        (1000, 960),
        (1002, 870),
        (1010, 800),
        (1040, 770),
        (1160, 690),
        (1165, 760),
        (1130, 870),
        (1060, 860),
        (1130, 960),
        (1185, 1030),
        (1090, 1040),
        (1030, 890),
        (990, 1050),
    ),
)
light, red, yellow = np.moveaxis(to_lab(garden, 0.8), 2, 0)
split = (cv2.morphologyEx(yellow, cv2.MORPH_TOPHAT, disc(15)) > 7) | (
    cv2.morphologyEx(light, cv2.MORPH_TOPHAT, disc(15)) > 14
)
mend(garden, cv2.dilate(limbs & split.astype(np.uint8), disc(3)), 4)
light, red, yellow = np.moveaxis(to_lab(garden, 1), 2, 0)
seam = lines(garden, 13, [(1872, 622), (1888, 655), (1919, 702), (1955, 748), (2000, 806)])
fill_in(
    garden,
    seam,
    avoid=((yellow < 178) | (red < 146) | (red > 162)).astype(np.uint8),
    box=(1700, 540, 2000, 900),
    levels=3,
)
broken = shape(garden, at((1262, 1036), (1290, 1030), (1304, 1052), (1290, 1080), (1258, 1072)))
fill_in(garden, broken, box=(1300, 1080, 1720, 1180), reach=12, levels=3)
# the bare patches on his thighs
thighs = shape(garden, [(1085, 895), (1200, 890), (1215, 930), (1190, 985), (1155, 975), (1130, 990), (1085, 940)])
light, red, yellow = np.moveaxis(to_lab(garden, 1), 2, 0)
skin = shape(
    garden,
    [(1100, 1000), (1125, 1000), (1120, 1060), (1100, 1060)],
    [(1080, 720), (1150, 700), (1160, 760), (1100, 790)],
)
usual = np.median(yellow[skin > 0])
bared = cv2.dilate(thighs & (yellow > usual + 5).astype(np.uint8), disc(9)) & thighs
lay(garden, np.full_like(garden, np.median(garden[skin > 0], 0).astype(np.uint8)), blur(bared, 2.5))
garden[:13] = (52, 34, 30)
save(sys.argv[2], fresher(garden, 1.08, 1.1))
