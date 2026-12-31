"""Makes the painted carving for the temple of Ptah at Memphis: the pharaoh strikes an enemy in front of Ptah, under a
frieze. No generative AI.

    python3 tools/carve-walls/ptah_temple.py <folder to work in>

The scene is put together as on a relief of a temple of Ptah in the Met (64.285). Ptah is traced from an ancient artist's
sketch of him (Met 14.6.213). The points below are places on a cut of that photo, x 600 to 2150 and y 650 to 3350. The
colours are the ones he was given in temples and tombs. The pharaoh and the frieze come from walls that are carved already.
"""
import os
import sys

import cv2
import numpy as np

import carve

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
PAPER, BLUE, GREEN, WHITE, GOLD, RED, INK = [
    (196, 218, 232), (150, 92, 32), (104, 140, 62), (226, 240, 246), (52, 160, 222), (40, 52, 176), (28, 26, 34)]
SIZE = 0.44
LEFT, TOP, WIDE, HIGH = 200, 150, 980, 2430


def curve(points, closed=True, steps=12):
    """A smooth line through the points."""
    at = np.array(points, np.float64)
    before = np.roll(at, 1, 0) if closed else np.vstack([at[:1], at[:-1]])
    after = np.roll(at, -1, 0) if closed else np.vstack([at[1:], at[-1:]])
    later = np.roll(at, -2, 0) if closed else np.vstack([at[2:], at[-1:], at[-1:]])
    line = []
    for a, b, c, d in list(zip(before, at, after, later))[: None if closed else -1]:
        for t in np.linspace(0, 1, steps, endpoint=False):
            line.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    return np.array(line if closed else line + [at[-1]])


def ptah():
    picture = np.empty((int(HIGH * SIZE) + 40, int(WIDE * SIZE) + 40, 3), np.uint8)
    picture[:] = PAPER
    place = lambda line: np.round(((np.array(line, np.float64) - (LEFT, TOP)) * SIZE + 20) * 16).astype(np.int32)

    def shape(points, colour, smooth=True, edge=5):
        line = place(curve(points) if smooth else points)
        cv2.fillPoly(picture, [line], colour, cv2.LINE_AA, 4)
        if edge:
            cv2.polylines(picture, [line], True, INK, edge, cv2.LINE_AA, 4)

    def stroke(points, colour=INK, width=4, smooth=True):
        line = place(curve(points, False) if smooth else points)
        cv2.polylines(picture, [line], False, colour, width, cv2.LINE_AA, 4)

    # The weight of his necklace, behind his back.
    shape([(300, 590), (268, 640), (272, 780), (262, 940), (380, 930), (352, 780), (340, 640)], BLUE, False)
    stroke([(270, 850), (366, 850)], GOLD, 9, False)
    # The sceptre: an animal's head on a long staff that ends in a fork.
    stroke([(995, 490), (1005, 1500), (1008, 2400)], INK, 20, False)
    stroke([(995, 490), (1005, 1500), (1008, 2400)], GOLD, 12, False)
    shape([(950, 312), (1010, 335), (1062, 362), (1086, 396), (1030, 402), (1022, 440), (1012, 500), (978, 500), (962, 450),
           (946, 410), (985, 372)], GOLD)
    stroke([(985, 2490), (1008, 2395), (1034, 2490)], INK, 12, False)
    # His wrapped body, one long shape.
    shape([(515, 560), (430, 562), (375, 600), (398, 740), (416, 890), (410, 1000), (386, 1190), (392, 1270), (425, 1350),
           (460, 1570), (480, 1730), (468, 1950), (475, 2100), (500, 2300), (508, 2480), (700, 2488), (905, 2488), (900, 2455),
           (800, 2425), (700, 2390), (676, 2300), (682, 2000), (674, 1830), (696, 1750), (688, 1660), (752, 1500), (812, 1250),
           (850, 1090), (905, 1020), (832, 930), (772, 780), (716, 610), (660, 600)], WHITE)
    # The two bands crossed over him, and the edges of the cloth.
    for band in ([(440, 960), (560, 1080), (795, 1270)], [(640, 1010), (560, 1150), (475, 1330)]):
        stroke(band, INK, 15)
        stroke(band, RED, 9)
    stroke([(425, 905), (520, 925), (640, 915), (760, 870)])
    for y, x0, x1 in ((1500, 452, 748), (1800, 480, 674), (2100, 482, 676)):
        stroke([(x0, y), ((x0 + x1) / 2, y + 26), (x1, y)], (170, 190, 200), 3)
    # Two hands hold the staff.
    for lift in (0, 150):
        shape([(832, 930 + lift), (915, 908 + lift), (985, 862 + lift), (1040, 852 + lift), (1052, 905 + lift),
               (1034, 962 + lift), (950, 966 + lift), (862, 972 + lift)], GREEN)
        for y in (880, 908, 936):
            stroke([(985, y + lift), (1044, y + lift)], INK, 2, False)
    # Neck, collar, face, cap.
    shape([(528, 490), (515, 560), (545, 612), (610, 630), (672, 600), (705, 520), (640, 440)], GREEN)
    shape([(512, 556), (430, 566), (420, 640), (520, 725), (640, 735), (742, 690), (700, 560), (668, 600), (605, 628), (545, 610)],
          GOLD)
    stroke([(462, 606), (530, 672), (630, 688), (714, 640)], BLUE, 12)
    stroke([(436, 640), (520, 706), (640, 716), (730, 678)], RED, 5)
    shape([(640, 330), (700, 312), (758, 316), (778, 360), (800, 400), (818, 436), (790, 446), (796, 466), (786, 484), (790, 508),
           (740, 520), (690, 508), (648, 460), (630, 390)], GREEN)
    shape([(758, 316), (735, 262), (660, 218), (590, 208), (480, 232), (425, 290), (425, 370), (470, 420), (528, 495), (600, 500),
           (690, 510), (650, 460), (632, 390), (644, 332), (700, 310)], BLUE)
    shape([(560, 400), (548, 350), (580, 334), (606, 360), (608, 420), (596, 462), (580, 440)], GREEN)
    shape([(760, 520), (792, 516), (842, 722), (800, 736), (776, 640)], INK, False)
    shape([(690, 398), (735, 380), (776, 398), (735, 410)], (240, 246, 250), True, 3)
    cv2.circle(picture, tuple(int(v) for v in place([(742, 396)])[0]), 4 * 16, INK, -1, cv2.LINE_AA, 4)
    stroke([(655, 402), (690, 399)], INK, 3)
    stroke([(680, 360), (730, 344), (770, 356)], INK, 5)
    stroke([(748, 478), (788, 474)], INK, 3, False)
    return picture


def cut_out(wall, box):
    """Takes a carving off its wall. What isn't bare stone stays, with the shadows in its grooves."""
    x0, y0, x1, y1 = box
    part = wall[y0:y1, x0:x1].astype(np.float32) / 255
    lab = cv2.cvtColor(part, cv2.COLOR_BGR2LAB)
    stone = np.median(cv2.cvtColor(wall[60:560, 100:700].astype(np.float32) / 255, cv2.COLOR_BGR2LAB).reshape(-1, 3), 0)
    far = np.sqrt((((lab - stone) * (0.8, 1.3, 1.3)) ** 2).sum(2))
    solid = (cv2.GaussianBlur(far, (0, 0), 1.2) > 15).astype(np.uint8)
    many, names, sizes, _ = cv2.connectedComponentsWithStats(solid, connectivity=8)
    solid[np.isin(names, [i for i in range(1, many) if sizes[i, 4] < 260])] = 0
    solid = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    # Small gaps inside a figure are part of it.
    many, names, sizes, _ = cv2.connectedComponentsWithStats(1 - solid, connectivity=4)
    solid[np.isin(names, [i for i in range(1, many) if sizes[i, 4] < 420])] = 1
    alpha = cv2.GaussianBlur(solid.astype(np.float32), (0, 0), 0.9)
    return np.dstack([part, alpha])


def only_him(piece):
    """Leaves out the joints between the wall's stones, and the empty edges."""
    _, names, sizes, _ = cv2.connectedComponentsWithStats((piece[..., 3] > 0.3).astype(np.uint8), connectivity=8)
    big = 1 + np.argsort(sizes[1:, 4])[::-1][:2]
    # A narrow opening takes off thin lines that touch him, but his outline and staff are thicker.
    kept = np.isin(names, [i for i in big if sizes[i, 4] > 1500]).astype(np.uint8)
    kept = cv2.dilate(cv2.morphologyEx(kept, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)), np.ones((5, 5), np.uint8))
    piece[..., 3] *= cv2.GaussianBlur(kept.astype(np.float32), (0, 0), 0.8)
    ys, xs = np.nonzero(piece[..., 3] > 0.3)
    return piece[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def lay(sheet, piece, x, y):
    high, wide = piece.shape[:2]
    under = sheet[y:y + high, x:x + wide]
    alpha = piece[..., 3:]
    over = alpha + under[..., 3:] * (1 - alpha)
    under[..., :3] = (piece[..., :3] * alpha + under[..., :3] * under[..., 3:] * (1 - alpha)) / np.maximum(over, 1e-4)
    under[..., 3:] = over


def resized(piece, size):
    return np.clip(cv2.resize(piece, None, fx=size, fy=size, interpolation=cv2.INTER_AREA), 0, 1)


if __name__ == "__main__":
    folder = sys.argv[1]
    scene = ptah()
    out = os.path.join(folder, "ptah")
    carve.carve(scene, out, tol=9, pad=60, padx=760, scale=2.0, line=9, auto=0.3, only=["fresh"])
    wall = cv2.imread(out + "-fresh.png")
    god = only_him(cut_out(wall, (740, 40, wall.shape[1] - 740, wall.shape[0] - 40)))
    walls = os.path.join(ROOT, "public/walls")
    kush = cv2.imread(os.path.join(walls, "smiting-kush-fresh.webp"))
    pharaoh = cut_out(kush, (950, 20, 1470, 545))
    # His kilt is nearly the colour of the wall.
    kilt = np.zeros(pharaoh.shape[:2], np.uint8)
    cv2.fillPoly(kilt, [np.array([(330, 284), (352, 277), (402, 351), (352, 354), (340, 346), (284, 366), (298, 322)])], 255)
    pharaoh[..., 3] = np.maximum(pharaoh[..., 3], cv2.GaussianBlur(kilt.astype(np.float32) / 255, (0, 0), 1))
    horus = cv2.imread(os.path.join(walls, "horus-fresh.webp"))
    frieze = cut_out(horus, (938, 34, 1488, 176))
    sheet = np.zeros((1024, 1024, 4), np.float32)
    lay(sheet, resized(frieze, 940 / frieze.shape[1]), 42, 6)
    pharaoh = resized(pharaoh, 1.36)
    god = resized(god, 690 / god.shape[0])
    cv2.line(sheet, (24, 1001), (1000, 1001), (0.14, 0.2, 0.3, 0.8), 3, cv2.LINE_AA)
    lay(sheet, god, 60, 1000 - god.shape[0])
    lay(sheet, pharaoh, 1016 - pharaoh.shape[1], 1016 - pharaoh.shape[0])
    # Colour runs on under the clear parts, so that no dark rim shows from far away.
    seen = (sheet[..., 3] > 0.02).astype(np.float32)
    spread = cv2.GaussianBlur(sheet[..., :3] * seen[..., None], (0, 0), 6) / np.maximum(cv2.GaussianBlur(seen, (0, 0), 6), 1e-3)[..., None]
    sheet[..., :3] = np.where(seen[..., None] > 0, sheet[..., :3], np.where(spread > 0.02, spread, 0.6))
    cv2.imwrite(os.path.join(folder, "ptah-temple.webp"), (np.clip(sheet, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84])
