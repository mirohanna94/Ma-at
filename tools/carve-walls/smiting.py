"""Makes the three pictures for the victory stela: the pharaoh holding an enemy by the hair. No generative AI.

    pip install numpy scipy opencv-python-headless
    python3 tools/carve-walls/smiting.py <folder with the plates> <folder to write to>

The plates are from Rosellini, I monumenti dell'Egitto e della Nubia, 1832, scanned by the New York Public Library. Fetch the
1920 pixel versions from Wikimedia Commons, slowly, and name them by their numbers: 425673.jpg (plate 64), 425672.jpg (plate
63) and 425632.jpg (plate 79). The writing on them names Ramesses II, so it's left off.
"""
import os
import sys

import cv2
import numpy as np

import carve

CW, CH, PAD = 4848, 1154, 80


def median(picture, box):
    x0, y0, x1, y1 = box
    return np.median(picture[y0:y1, x0:x1].reshape(-1, 3), 0)


def blank(picture, boxes, paper):
    for x0, y0, x1, y1 in boxes:
        picture[y0:y1, x0:x1] = paper


def kush(plates):
    """Plate 64, from the temple of Beit el-Wali."""
    plate = cv2.imread(os.path.join(plates, "425673.jpg"))
    paper = median(plate, (460, 700, 600, 1000))
    blank(plate, [(452, 146, 592, 1080), (592, 146, 765, 445), (765, 225, 812, 365), (865, 225, 945, 303),
                  (1128, 232, 1222, 303), (1400, 146, 1506, 700)], paper)
    alone = plate.copy()
    # The engraver's dots on his skin aren't carving. His eye and mouth are kept.
    smooth = cv2.medianBlur(cv2.morphologyEx(plate, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), 7)
    lab = cv2.cvtColor(cv2.GaussianBlur(plate, (0, 0), 3), cv2.COLOR_BGR2LAB).astype(int)
    dark = (lab[..., 0] < 115) & (abs(lab[..., 1] - 128) < 9) & (abs(lab[..., 2] - 128) < 14)
    dark = cv2.morphologyEx(dark.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    dark[:640] = dark[:, :620] = dark[:, 980:] = 0
    dark[670:735, 735:800] = 0
    mix = cv2.GaussianBlur(dark.astype(np.float32), (0, 0), 1.5)[..., None]
    plate = (plate * (1 - mix) + smooth * mix).astype(np.uint8)
    return plate[146:1096, 560:1500], alone, paper


def libya(plates):
    """Plate 63 shows only the man, and the hand in his hair, from the other side of the same doorway. The rest of the
    pharaoh is the one on plate 64, turned round. The two hands are at the same height, so nothing had to be moved."""
    _, plate, paper = kush(plates)
    blank(plate, [(560, 300, 856, 1084), (840, 640, 990, 870), (850, 860, 905, 1084)], paper)
    king = plate[146:1096, 560:1500][:, ::-1].astype(np.float32)
    other = cv2.imread(os.path.join(plates, "425672.jpg"))
    x0, y0, x1, y1 = 613, 1478, 1213, 2304
    man = other[y0:y1, x0:x1].astype(np.float32) * (paper / median(other, (418, 1673, 613, 2091)))
    size = 0.653
    man = cv2.resize(np.clip(man, 0, 255), None, fx=size, fy=size, interpolation=cv2.INTER_AREA)
    high, wide = man.shape[:2]
    left, top = 496, 939 - high
    scene = np.empty((king.shape[0], max(king.shape[1], left + wide + 20), 3), np.float32)
    scene[:] = paper
    scene[:, :king.shape[1]] = king
    there = np.clip((np.abs(man - paper).max(2) - 10) / 14, 0, 1)
    # His arm runs into the pharaoh's own over a few pixels, and the pharaoh's toes stay in front.
    arm = np.zeros_like(there)
    arm[:75, :158] = 1
    fade = np.clip((np.arange(wide) - 128) / 22, 0, 1)
    there = np.where(arm > 0, there * fade[None], there)
    part = scene[top:top + high, left:left + wide]
    toes = np.zeros_like(there)
    toes[-32:, :58] = np.clip((np.abs(part[-32:, :58] - paper).max(2) - 12) / 14, 0, 1)
    there = (there * (1 - toes))[..., None]
    part[:] = part * (1 - there) + man * there
    return scene.astype(np.uint8)


def coast(plates):
    """Plate 79, from Abu Simbel: a whole handful of enemies, and Amun holding out a sword."""
    plate = cv2.imread(os.path.join(plates, "425632.jpg"))
    paper = median(plate, (1530, 1000, 1560, 1180))
    cv2.fillPoly(plate, [np.array([(330, 84), (333, 118), (352, 138), (430, 395), (842, 395), (850, 355), (862, 355),
                                   (862, 84)])], tuple(float(v) for v in paper))
    blank(plate, [(462, 395, 548, 430), (530, 395, 594, 416), (1365, 336, 1370, 390), (613, 393, 776, 712), (598, 440, 606, 712), (586, 478, 601, 588),
                  (585, 636, 602, 680), (776, 395, 842, 422), (860, 82, 992, 244), (1022, 163, 1098, 232),
                  (1369, 330, 1436, 750), (1352, 415, 1372, 745), (1277, 500, 1360, 700), (1283, 470, 1360, 500), (1522, 82, 1684, 1200), (1436, 385, 1684, 945),
                  (1465, 940, 1484, 987)], paper)
    return plate[90:1204, 232:1522]


def wall(scene, out):
    size = (CH - 2 * PAD) / scene.shape[0]
    scene = cv2.resize(scene, None, fx=size, fy=size, interpolation=cv2.INTER_CUBIC if size > 1 else cv2.INTER_AREA)
    high, wide = scene.shape[:2]
    carve.carve(scene, out, tol=17, pad=PAD, padb=CH - high - PAD, padx=(CW - wide) // 2, scale=2.0, line=11,
                auto=0.42, only=["fresh"])
    big = cv2.imread(out + "-fresh.png")
    os.remove(out + "-fresh.png")
    small = cv2.resize(big, (CW // 2, CH // 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(out + "-fresh.webp", small, [cv2.IMWRITE_WEBP_QUALITY, 78])


if __name__ == "__main__":
    plates, target = sys.argv[1:3]
    wall(kush(plates)[0], os.path.join(target, "smiting-kush"))
    wall(libya(plates), os.path.join(target, "smiting-libya"))
    wall(coast(plates), os.path.join(target, "smiting-coast"))
