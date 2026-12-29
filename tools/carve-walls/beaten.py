"""Makes the three pictures for the enemy's stone: the pharaoh face down in front of the man who won. No generative AI.

    pip install numpy scipy opencv-python-headless
    python3 tools/carve-walls/beaten.py <folder with the plate> <folder to write to>

The pharaoh is one of the rulers of Egypt on the victory stela of Piye, king of Kush, from Mariette's drawing of it (1872). Fetch
Stele_Piye_submission_Mariette.jpg from Wikimedia Commons and call it piye-mariette.jpg. The three men who stand over him were
traced by hand over paintings in Theban tombs, from the copies in the Metropolitan Museum. CREDITS.md says which.
"""
import os
import sys

import cv2
import numpy as np

import carve

CW, CH = 4848, 1154
PAPER = (150, 190, 214)
SKIN = (58, 92, 176)
LINEN = (222, 240, 246)
CROWN = (168, 104, 44)
GOLD = (64, 170, 226)
LINE = (40, 48, 70)

# One of the rulers of Egypt on the ground before Piye, traced over Mariette's drawing of him, which is only lines. The places
# are in the drawing made eight times as big.
BODY = [(350, 292), (390, 235), (450, 195), (520, 170), (620, 150), (700, 130), (780, 98), (850, 90), (920, 105), (970, 140),
        (1000, 200), (990, 250), (960, 300), (1000, 290), (1018, 315), (1005, 380), (990, 456), (964, 456), (965, 430),
        (950, 385), (915, 372), (880, 380), (872, 458), (860, 456), (845, 446), (800, 440), (600, 438), (575, 425), (556, 385), (548, 372),
        (470, 400), (395, 432), (380, 456), (272, 452), (290, 400), (310, 345), (320, 340)]
FACE = [(134, 345), (150, 362), (182, 392), (210, 410), (250, 412), (265, 395), (290, 372), (305, 345), (340, 350), (380, 330),
        (355, 285), (300, 300), (240, 290), (200, 255)]
HAT = [(128, 352), (108, 300), (105, 265), (125, 215), (170, 185), (225, 178), (285, 190), (340, 225), (356, 262), (346, 290),
       (310, 304), (250, 306), (238, 285), (222, 262), (202, 262), (188, 290), (152, 322)]
KILT = [(690, 133), (780, 98), (850, 90), (920, 105), (970, 140), (1000, 200), (990, 250), (960, 300), (880, 325), (668, 344),
        (610, 358), (682, 272)]
SNAKE = [(78, 340), (100, 328), (132, 350), (134, 372), (112, 380), (92, 365)]


def fill(picture, places, color):
    cv2.fillPoly(picture, [np.array(places)], color, cv2.LINE_AA)


def pharaoh(plates):
    drawing = cv2.imread(os.path.join(plates, "piye-mariette.jpg"), 0)[312:371, 340:480]
    big = cv2.GaussianBlur(cv2.resize(drawing, None, fx=8, fy=8, interpolation=cv2.INTER_CUBIC), (0, 0), 2.2)
    big[456:] = 255  # the ground he lies on is drawn again under everybody
    picture = np.full((*big.shape, 3), PAPER, np.uint8)
    fill(picture, BODY, SKIN)
    fill(picture, FACE, SKIN)
    fill(picture, HAT, CROWN)
    fill(picture, KILT, LINEN)
    fill(picture, SNAKE, GOLD)
    cv2.line(picture, (690, 134), (683, 266), GOLD, 13, cv2.LINE_AA)
    lines = np.clip((150 - big.astype(np.float32)) / 90, 0, 1)
    # Specks that aren't part of a line.
    count, labels, sizes, _ = cv2.connectedComponentsWithStats((lines > 0.3).astype(np.uint8))
    small = np.isin(labels, [i for i in range(1, count) if sizes[i, cv2.CC_STAT_AREA] < 500])
    lines[cv2.dilate(small.astype(np.uint8), np.ones((9, 9))) > 0] = 0
    snake = np.zeros_like(lines)
    fill(snake, SNAKE, 1.0)
    lines = (lines * (1 - 0.75 * snake))[..., None]
    return (picture * (1 - lines) + np.array(LINE) * lines).astype(np.uint8)


# The men who won. Each piece is a colour and its corners, in the order they're painted, with the ground at 1340.
RED, BLACK, BLUE = (52, 62, 168), (40, 34, 32), (150, 110, 60)

DARK = (48, 42, 44)
KUSH = [
    (GOLD, [(494, 150), (510, 150), (542, 1338), (526, 1338)]),
    (DARK, [(318, 955), (345, 1130), (385, 1250), (388, 1338), (440, 1338), (590, 1338), (540, 1305), (470, 1285), (440, 1262),
            (415, 1160), (402, 1000)]),
    (DARK, [(215, 1000), (130, 1130), (128, 1270), (125, 1338), (200, 1338), (375, 1338), (330, 1318), (230, 1288), (200, 1262),
            (205, 1180), (228, 1050)]),
    (LINEN, [(165, 520), (240, 580), (285, 630), (340, 640), (365, 660), (385, 730), (430, 840), (455, 1040), (400, 1035),
             (322, 950), (325, 1095), (215, 1138), (225, 1010), (125, 1145), (122, 1060), (150, 860), (140, 690)]),
    (DARK, [(245, 280), (235, 295), (130, 295), (80, 330), (68, 380), (66, 450), (60, 560), (58, 640), (68, 720), (66, 770),
            (95, 850), (115, 900), (138, 895), (145, 820), (128, 760), (105, 700), (110, 640), (122, 560), (130, 440), (150, 480),
            (165, 520), (240, 590), (285, 645), (320, 658), (340, 640), (342, 560), (340, 500), (362, 420), (375, 490),
            (385, 560), (430, 680), (460, 740), (500, 800), (530, 850), (545, 890), (570, 890), (572, 830), (540, 780), (500, 750),
            (480, 710), (440, 590), (430, 490), (425, 390), (400, 330), (350, 308), (310, 300), (290, 292)]),
    (DARK, [(240, 185), (232, 285), (290, 298), (345, 282), (358, 262), (350, 243), (365, 234), (348, 200), (330, 175), (300, 160),
            (250, 160)]),
    (LINEN, [(196, 76), (150, 10), (120, -60), (112, -120), (135, -142), (165, -110), (190, -50), (212, 10), (222, 72)]),
    ((58, 132, 184), [(110, 170), (130, 110), (175, 75), (225, 65), (280, 85), (310, 120), (326, 168), (318, 190), (270, 185), (240, 200),
           (238, 280), (190, 282), (150, 268), (115, 230)]),
    (LINEN, [(56, 440), (134, 446), (134, 464), (56, 458)]),
    (LINEN, [(360, 476), (446, 476), (446, 494), (360, 494)]),
    (LINEN, [(64, 706), (110, 712), (108, 728), (64, 722)]),
    (LINEN, [(448, 740), (492, 716), (500, 732), (456, 756)]),
    (LINEN, [(126, 1286), (206, 1276), (206, 1292), (126, 1302)]),
    (LINEN, [(384, 1290), (456, 1276), (456, 1292), (384, 1306)]),
]
KUSH_LINES = [
    *[(RED, 4, [(130 + i * 21, 196 + i * 3), (138 + i * 20, 262 + i * 3)]) for i in range(5)],
    (RED, 5, [(118, 190), (180, 166), (250, 170), (316, 150)]),
    (RED, 7, [(245, 640), (250, 860), (288, 1030), (350, 830), (380, 720), (368, 650)]),
    (RED, 5, [(290, 660), (290, 960)]), (RED, 5, [(262, 650), (268, 860), (288, 990)]), (RED, 5, [(340, 660), (330, 800), (292, 990)]),
    *[(RED, 4, [(238, 640 + i * 46), (146 - i * 2, 700 + i * 52)]) for i in range(8)],
    *[(RED, 4, [(378 - i * 7, 760 + i * 34), (432 + i * 4, 880 + i * 34)]) for i in range(5)],
    (LINEN, 5, [(300, 212), (318, 204), (334, 212), (318, 218), (300, 212)]),
]

BROWN = (92, 128, 186)
LIBYA = [
    (BROWN, [(25, 895), (10, 1060), (0, 1180), (5, 1300), (25, 1338), (190, 1338), (150, 1312), (60, 1282), (55, 1220),
             (85, 1080), (130, 930), (130, 895)]),
    (BROWN, [(170, 895), (205, 1060), (225, 1170), (270, 1270), (272, 1338), (470, 1338), (420, 1312), (330, 1278), (310, 1200),
             (285, 1040), (275, 895)]),
    (RED, [(130, 890), (170, 890), (168, 975), (132, 975)]),
    (BROWN, [(125, 205), (110, 228), (30, 255), (5, 290), (0, 330), (15, 400), (50, 470), (70, 520), (70, 580), (130, 600),
             (230, 660), (238, 560), (240, 480), (280, 385), (300, 480), (330, 580), (400, 700), (425, 755), (460, 770),
             (485, 800), (500, 800), (490, 745), (430, 690), (415, 640), (370, 550), (360, 450), (358, 310), (340, 275),
             (270, 245), (225, 225), (220, 185), (150, 180)]),
    (LINEN, [(66, 575), (125, 585), (230, 680), (250, 740), (268, 900), (30, 898), (40, 780), (50, 650)]),
    (BROWN, [(50, 470), (85, 500), (150, 520), (190, 600), (240, 665), (310, 700), (355, 775), (345, 788), (300, 745), (285, 770),
             (240, 725), (180, 665), (120, 590), (80, 540)]),
    (BROWN, [(170, 100), (235, 92), (262, 98), (268, 125), (290, 152), (273, 163), (277, 185), (262, 205), (225, 205), (160, 205),
             (150, 160)]),
    (BLACK, [(192, 145), (205, 170), (228, 188), (262, 188), (272, 196), (268, 258), (245, 238), (215, 208), (195, 178)]),
    (LINEN, [(140, 44), (112, -20), (100, -80), (112, -135), (135, -145), (158, -110), (168, -50), (166, 40)]),
    (BLACK, [(80, 75), (100, 50), (150, 28), (200, 28), (240, 45), (258, 65), (262, 94), (235, 96), (205, 102), (190, 130),
             (165, 130), (158, 165), (145, 200), (95, 210), (50, 195), (28, 178), (60, 140), (75, 100)]),
    (LINEN, [(86, 70), (84, 86), (150, 90), (215, 77), (254, 60), (242, 45), (200, 64), (150, 73)]),
    # The plaited lock in front of the ear, which is how Egyptians drew a Libyan.
    (BLACK, [(178, 96), (204, 96), (212, 150), (216, 205), (236, 238), (208, 236), (192, 200), (182, 150)]),
]
LIBYA_LINES = [
    (RED, 7, [(34, 880), (264, 882)]), (BLUE, 7, [(33, 866), (262, 868)]), (BLUE, 6, [(66, 592), (124, 602)]),
    (RED, 7, [(180, 690), (160, 760), (120, 820), (96, 850)]), (BLUE, 6, [(160, 762), (250, 766)]),
    (BLACK, 6, [(226, 118), (242, 111), (257, 118), (242, 123), (226, 118)]), (BLACK, 6, [(222, 104), (242, 98), (260, 104)]),
    *[(LINEN, 4, [(184 + i * 5, 118 + i * 24), (206 + i * 4, 112 + i * 24)]) for i in range(5)],
    (GOLD, 9, [(150, 236), (190, 262), (240, 240)]),
]

ROBE = (186, 222, 238)
OLIVE = (52, 84, 98)
COAST = [
    (BROWN, [(70, 1165), (65, 1338), (100, 1338), (250, 1338), (272, 1328), (200, 1300), (140, 1275), (130, 1165)]),
    (BROWN, [(340, 1165), (375, 1290), (380, 1338), (430, 1338), (590, 1338), (605, 1328), (530, 1302), (450, 1272), (410, 1165)]),
    (ROBE, [(240, 232), (130, 250), (98, 290), (130, 350), (170, 420), (190, 500), (165, 590), (135, 780), (95, 1010), (65, 1170),
            (410, 1170), (380, 1000), (340, 800), (310, 670), (325, 580), (350, 510), (480, 400), (475, 300), (440, 265),
            (340, 240), (285, 262)]),
    (BROWN, [(145, 345), (200, 345), (240, 405), (290, 470), (300, 530), (270, 520), (220, 460), (170, 400)]),
    (BROWN, [(285, 530), (290, 480), (400, 420), (480, 365), (510, 310), (560, 250), (625, 222), (640, 240), (600, 275), (585, 300),
             (612, 290), (600, 320), (560, 360), (500, 400), (420, 460), (350, 510)]),
    (BROWN, [(237, 180), (235, 240), (280, 292), (335, 245), (345, 215), (385, 206), (396, 182), (388, 166), (404, 154), (382, 110),
             (355, 88), (320, 90), (270, 100), (260, 140)]),
    (BLACK, [(366, 206), (392, 200), (410, 252), (385, 238), (346, 214)]),
    (OLIVE, [(190, 110), (205, 65), (250, 38), (300, 35), (345, 55), (366, 95), (330, 95), (315, 110), (285, 100), (262, 110),
             (262, 140), (285, 160), (240, 205), (215, 185), (195, 150)]),
]
COAST_LINES = [
    (RED, 13, [(281, 300), (278, 420)]), (RED, 13, [(264, 540), (258, 800), (236, 1160)]),
    (BLUE, 7, [(240, 238), (284, 300), (338, 246)]),
    (RED, 11, [(76, 1150), (400, 1150)]), (BLUE, 7, [(80, 1132), (396, 1132)]),
    (BLUE, 9, [(200, 510), (178, 590), (148, 780), (108, 1010), (80, 1130)]),
    (BLUE, 9, [(338, 520), (314, 590), (300, 670), (330, 800), (368, 1000), (396, 1130)]),
    (BLUE, 7, [(240, 244), (134, 262), (112, 290), (140, 345)]), (BLUE, 7, [(342, 252), (436, 276), (464, 306), (470, 370)]),
    *[(RED, 9, [(x, 1172), (x - 8, 1215)]) for x in (66, 236, 408)],
    (BLACK, 6, [(338, 132), (356, 124), (374, 132), (356, 138), (338, 132)]), (BLACK, 6, [(334, 116), (356, 108), (378, 116)]),
]


def rounded(places, closed=True):
    """Takes the corners off."""
    line = np.array(places, np.float32)
    for _ in range(2):
        after = np.roll(line, -1, 0) if closed else line[1:]
        before = line if closed else line[:-1]
        new = np.stack([before * 0.78 + after * 0.22, before * 0.22 + after * 0.78], 1).reshape(-1, 2)
        line = new if closed else np.concatenate([line[:1], new, line[-1:]])
    return line


def victor(picture, pieces, lines, left, top):
    at = lambda line: (line + (left, top)).round().astype(np.int32)
    for color, places in pieces:
        line = at(rounded(places) if len(places) > 4 else np.array(places, np.float32))
        cv2.fillPoly(picture, [line], color, cv2.LINE_AA)
        cv2.polylines(picture, [line], True, (120, 112, 116) if color in (DARK, BLACK) else LINE, 5, cv2.LINE_AA)
    for color, wide, places in lines:
        cv2.polylines(picture, [at(rounded(places, False))], False, color, wide, cv2.LINE_AA)


def scene(plates, pieces, lines, reach):
    ground, top, edge = 1500, 160, 60
    picture = np.full((ground + 30, 2 * edge + reach + 1080, 3), PAPER, np.uint8)
    victor(picture, pieces, lines, edge, top)
    beaten = pharaoh(plates)[:456]
    high, wide = beaten.shape[:2]
    part = picture[ground - high:ground, edge + reach:edge + reach + wide]
    there = (np.abs(beaten.astype(int) - PAPER).max(2) > 12)[..., None]
    part[:] = np.where(there, beaten, part)
    cv2.line(picture, (edge - 30, ground), (picture.shape[1] - edge + 20, ground), LINE, 9, cv2.LINE_AA)
    return picture


def wall(picture, out):
    size = 994 / picture.shape[0]
    picture = cv2.resize(picture, None, fx=size, fy=size, interpolation=cv2.INTER_AREA)
    high, wide = picture.shape[:2]
    carve.carve(picture, out, tol=17, pad=80, padb=CH - high - 80, padx=(CW - wide) // 2, scale=2.0, line=11, auto=0.42,
                only=["fresh"])
    big = cv2.imread(out + "-fresh.png")
    os.remove(out + "-fresh.png")
    small = cv2.resize(big, (CW // 2, CH // 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(out + "-fresh.webp", small, [cv2.IMWRITE_WEBP_QUALITY, 78])


if __name__ == "__main__":
    plates, target = sys.argv[1:3]
    for name, pieces, lines, reach in (("kush", KUSH, KUSH_LINES, 560), ("libya", LIBYA, LIBYA_LINES, 440),
                                       ("coast", COAST, COAST_LINES, 580)):
        wall(scene(plates, pieces, lines, reach), os.path.join(target, "beaten-by-" + name))
