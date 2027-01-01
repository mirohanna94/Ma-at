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

from cut_paint import figure, high, save, stone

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
    x, y, wide, tall = CUT
    part = cv2.resize(photo[y:y + tall, x:x + wide], None, fx=BIGGER, fy=BIGGER, interpolation=cv2.INTER_CUBIC)
    hue, strong, _ = cv2.split(cv2.cvtColor(cv2.bilateralFilter(part, 9, 30, 7), cv2.COLOR_BGR2HSV))
    return figure(part, AROUND, (hue > 13) & (hue < 27) & (strong > 185))


def baboons(photo):
    """The stone itself, as it is, where nothing has broken off."""
    tall, wide = photo.shape[:2]
    return stone(photo[int(0.155 * tall):int(0.705 * tall), int(0.2 * wide):int(0.8 * wide)], 560)


if __name__ == "__main__":
    folder = sys.argv[1]
    sheet = np.zeros((SHEET, SHEET, 4), np.float32)
    frieze = cv2.imread(os.path.join(ROOT, "src/assets/temple/ptah-temple.webp"), cv2.IMREAD_UNCHANGED)[:256]
    sheet[:256] = frieze.astype(np.float32) / 255
    god = high(thoth(cv2.imread(os.path.join(folder, "stela.jpg"))), 744)
    sheet[270:270 + god.shape[0], 20:20 + god.shape[1]] = god
    apes = baboons(cv2.imread(os.path.join(folder, "baboons.jpg")))
    sheet[280:280 + apes.shape[0], 450:450 + apes.shape[1]] = apes
    save(sheet, os.path.join(ROOT, "src/assets/temple/thoth-temple.webp"))
