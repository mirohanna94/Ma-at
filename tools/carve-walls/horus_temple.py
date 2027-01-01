"""Makes the painted carvings for a temple of Horus: the pharaoh strikes an enemy in front of him, under a frieze, and a wing for
the sun over the door. No generative AI.

    python3 tools/carve-walls/horus_temple.py <folder to work in>

It needs two pictures of the Met's in that folder: `horus.jpg` (23.2.86) and `wing.jpg` (26.7.991), see CREDITS.md.
"""
import os
import sys

import cv2
import numpy as np

from cut_paint import far_from, figure, high, save

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
# On the copy of the wall, which is 2331 wide: without the pharaoh whose hand he holds, his staff and the writing.
AROUND = [
    (1545, 800), (1570, 760), (1690, 860), (1800, 740), (1850, 690), (1940, 730), (2110, 760), (2130, 800), (2010, 1380),
    (2140, 1560), (2200, 1800), (2190, 1960), (2160, 2100), (2200, 2640), (2200, 2780), (2170, 3030), (2060, 3040), (2050, 2960),
    (2085, 3080), (2130, 3700), (2050, 3726), (1130, 3726), (1130, 3680), (1390, 3580), (1440, 3300), (1490, 3060), (1495, 2960),
    (1500, 2700), (1560, 2350), (1540, 2150), (1420, 2380), (1230, 2700), (1130, 2700), (1100, 2620), (1370, 2250), (1390, 1880),
    (1520, 1700), (1620, 1560), (1590, 1480), (1620, 1350), (1680, 1320), (1640, 1100),
]


def horus(photo):
    part = photo[650:3800, 1050:2270]
    # His crown is nearly as pale as the wall, so more of the wall is taken away only under his kilt.
    wall = part[40:200, 20:60].reshape(-1, 3).mean(0)
    ground = far_from(part, wall, 9)
    ground[2330:] = far_from(part, wall, 12)[2330:]
    return figure(part, [(x - 1050, y - 650) for x, y in AROUND], ground, outline=1, holes=9000)


def wing(photo):
    """The one that he holds straight out. The other side of the sun gets it turned round."""
    part = photo[680:1560, 1350:3640]
    part = cv2.resize(part, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
    around = [(130, 260), (560, 200), (1140, 50), (1144, 90), (1000, 290), (500, 400), (60, 395), (20, 330)]
    return figure(part, around, far_from(part, part[10:60, 400:900].reshape(-1, 3).mean(0), 7), outline=0.5)


if __name__ == "__main__":
    folder = sys.argv[1]
    sheet = cv2.imread(os.path.join(ROOT, "src/assets/temple/ptah-temple.webp"), cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
    # Ptah goes, and the line that they stand on stays. The enemy's knee comes before him a little.
    sheet[256:996, :362] = 0
    sheet[900:960, 340:366] = 0
    god = high(horus(cv2.imread(os.path.join(folder, "horus.jpg"))), 744)[:, ::-1]
    # The watercolour is paler than the plates that the others come from.
    grey = god[..., :3].mean(2, keepdims=True)
    god[..., :3] = np.clip(grey + (god[..., :3] - grey) * 1.45, 0, 1) ** 1.5
    x = 350 - god.shape[1]
    sheet[256:1000, x:350] = god
    save(sheet, os.path.join(ROOT, "src/assets/temple/horus-temple.webp"))
    feathers = cv2.resize(wing(cv2.imread(os.path.join(folder, "wing.jpg"))), (512, 200), interpolation=cv2.INTER_AREA)
    # The blue has gone grey in the ground, and the painters had it bright.
    grey = feathers[..., :3].mean(2, keepdims=True)
    feathers[..., :3] = np.clip((grey + (feathers[..., :3] - grey) * 2) * 1.1, 0, 1)
    save(feathers, os.path.join(ROOT, "src/assets/temple/wing.webp"))
