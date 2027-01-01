"""Makes the painted carvings for a temple of Thoth: Thoth himself, two baboons who greet the sun, and a frieze. No generative
AI.

    python3 tools/carve-walls/thoth_temple.py <folder to work in>

It needs two photos of the Met's in that folder: `stela.jpg` (96.4.4) and `baboons.jpg` (66.99.73), see CREDITS.md.
Thoth keeps the colours that the ancient painter gave him.
"""
import os
import sys

import cv2
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
SHEET = 1024
# Around him on a cut of the stela, without the sceptre in front of him and the woman whose hand he holds.
CUT = (630, 600, 450, 720)  # x, y, wide, high
BIGGER = 1000 / 450
AROUND = [
    (640, 325), (560, 395), (550, 440), (640, 450), (585, 450), (545, 510), (478, 610), (392, 505), (350, 425), (300, 420),
    (300, 450), (345, 500), (372, 525), (400, 600), (470, 680), (560, 605), (598, 640), (604, 760), (545, 945), (536, 1020),
    (495, 1230), (465, 1375), (335, 1412), (335, 1440), (485, 1440), (570, 1230), (630, 1035), (658, 1030), (685, 1120),
    (715, 1385), (570, 1440), (772, 1447), (772, 1100), (748, 1025), (738, 890), (760, 892), (805, 888), (818, 860), (812, 820),
    (840, 690), (812, 565), (850, 565), (842, 470), (790, 380), (720, 340),
]


def thoth(photo):
    x, y, wide, high = CUT
    part = cv2.resize(photo[y:y + high, x:x + wide], None, fx=BIGGER, fy=BIGGER, interpolation=cv2.INTER_CUBIC)
    near = np.zeros(part.shape[:2], np.uint8)
    cv2.fillPoly(near, [np.array(AROUND)], 1)
    near = cv2.dilate(near, np.ones((9, 9), np.uint8))
    hue, strong, _ = cv2.split(cv2.cvtColor(cv2.bilateralFilter(part, 9, 30, 7), cv2.COLOR_BGR2HSV))
    ground = ((hue > 13) & (hue < 27) & (strong > 185)).astype(np.uint8)
    solid = near * (1 - cv2.morphologyEx(ground, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)))
    solid = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    solid = cv2.morphologyEx(solid, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    _, names, sizes, _ = cv2.connectedComponentsWithStats(solid, connectivity=8)
    solid = (names == 1 + np.argmax(sizes[1:, 4])).astype(np.uint8)
    # Small holes in the paint belong to him.
    many, names, sizes, _ = cv2.connectedComponentsWithStats(1 - solid, connectivity=4)
    solid[np.isin(names, [i for i in range(1, many) if sizes[i, 4] < 900])] = 1
    lit = raised(part.astype(np.float32) / 255, solid)
    # His outline is drawn again where the yellow ground showed through at the edge.
    edge = (solid - cv2.erode(solid, np.ones((7, 7), np.uint8))).astype(np.float32)
    edge = cv2.GaussianBlur(edge, (0, 0), 1.2)[..., None] * 0.85
    lit = lit * (1 - edge) + np.array([0.12, 0.13, 0.16], np.float32) * edge
    piece = np.dstack([lit, cv2.GaussianBlur(solid.astype(np.float32), (0, 0), 1.1)])
    ys, xs = np.nonzero(solid)
    return piece[ys.min() - 3:ys.max() + 4, xs.min() - 3:xs.max() + 4]


def raised(colours, solid):
    """Lit from the upper left, as a low relief whose edges are round. The paint is brighter than it is today."""
    high = np.minimum(cv2.distanceTransform(solid, cv2.DIST_L2, 5), 16)
    high = cv2.GaussianBlur(16 * np.sqrt(1 - (1 - high / 16) ** 2), (0, 0), 2)
    slope = cv2.Sobel(high, cv2.CV_32F, 1, 0, ksize=3) + cv2.Sobel(high, cv2.CV_32F, 0, 1, ksize=3)
    light = np.clip(1 + slope * 0.035, 0.6, 1.35)[..., None]
    return np.clip(np.clip(colours, 0, 1) ** 0.82 * 1.06 * light, 0, 1)


def baboons(photo):
    """The stone itself, as it is, where nothing has broken off."""
    high, wide = photo.shape[:2]
    part = photo[int(0.155 * high):int(0.705 * high), int(0.2 * wide):int(0.8 * wide)].astype(np.float32) / 255
    part = cv2.resize(part, (560, round(560 * part.shape[0] / part.shape[1])), interpolation=cv2.INTER_AREA)
    grey = part.mean(2, keepdims=True)
    strong = np.clip((grey - cv2.GaussianBlur(grey, (0, 0), 60)[..., None]) * 1.5 + 0.82, 0, 1)
    stone = np.array([0.72, 0.87, 0.95], np.float32)
    return np.dstack([np.clip(strong * stone, 0, 1), np.ones(part.shape[:2], np.float32)]).astype(np.float32)


if __name__ == "__main__":
    folder = sys.argv[1]
    sheet = np.zeros((SHEET, SHEET, 4), np.float32)
    frieze = cv2.imread(os.path.join(ROOT, "src/assets/temple/ptah-temple.webp"), cv2.IMREAD_UNCHANGED)[:256]
    sheet[:256] = frieze.astype(np.float32) / 255
    god = thoth(cv2.imread(os.path.join(folder, "stela.jpg")))
    size = 744 / god.shape[0]
    god = cv2.resize(god, None, fx=size, fy=size, interpolation=cv2.INTER_AREA)
    sheet[270:270 + god.shape[0], 20:20 + god.shape[1]] = god
    print("Thoth", 20, 270, god.shape[1], god.shape[0])
    apes = baboons(cv2.imread(os.path.join(folder, "baboons.jpg")))
    sheet[280:280 + apes.shape[0], 450:450 + apes.shape[1]] = apes
    print("baboons", 450, 280, apes.shape[1], apes.shape[0])
    seen = (sheet[..., 3] > 0.02).astype(np.float32)
    spread = cv2.GaussianBlur(sheet[..., :3] * seen[..., None], (0, 0), 6)
    spread /= np.maximum(cv2.GaussianBlur(seen, (0, 0), 6), 1e-3)[..., None]
    sheet[..., :3] = np.where(seen[..., None] > 0, sheet[..., :3], np.where(spread > 0.02, spread, 0.6))
    cv2.imwrite(
        os.path.join(ROOT, "src/assets/temple/thoth-temple.webp"),
        (np.clip(sheet, 0, 1) * 255).astype(np.uint8),
        [cv2.IMWRITE_WEBP_QUALITY, 84],
    )
