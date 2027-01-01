"""Sculpts the stone statues that stand in cities, and packs them for the game.

All six were measured off photographs by the Metropolitan Museum, which it marks as free to use:

    seated     a pharaoh on a throne, limestone, about 1473-1458 BC, Met 29.3.2 (Hatshepsut)
    kneeling   a pharaoh offering two jars, granite, about 1473-1458 BC, Met 29.3.1 (Hatshepsut)
    sphinx     a pharaoh with a lion's body, granite, about 1473-1458 BC, Met 31.3.166 (Hatshepsut)
    lioness    the goddess Sakhmet on a throne, granodiorite, about 1386-1347 BC, Met 15.8.2
    scribe     a man writing on his lap, granodiorite, about 1328-1314 BC, Met 23.10.1 (Haremhab)
    baboon     Thoth's animal, limestone, 4th century BC, Met 1971.51. The mane is that of an older one in faience, about 1400 BC,
               Cleveland 1988.154. It is like the giants that Amenhotep III put up for Thoth at Hermopolis

x is the figure's left, y is up and z is forwards. What has broken off is put back.

    python3 tools/statues/town_statues.py            writes src/assets/town-statues-model.js
    python3 tools/statues/town_statues.py sphinx     makes one again, and keeps the others
"""
import base64
import json
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np

from clay import Clay, cast, ridge, smooth_step
from gods import BOTH, cobra, collar_rings, level_horns, mans_face, slab, wig


# The striped cloth that only a pharaoh wears: tight round the brow, wide beside the neck, with two ends on the chest.
def headcloth(clay, y, z, size=1.0):
    s = size
    clay.ball((0, y + 0.3 * s, z - 0.12 * s), (0.98 * s, 1.0 * s, 1.06 * s), 0.05)
    clay.lathe(
        [
            [y - 1.35 * s, 0, 1.45 * s, z - 0.95 * s, z + 0.1 * s],
            [y - 0.95 * s, 0, 1.8 * s, z - 1.0 * s, z + 0.12 * s],
            [y - 0.2 * s, 0, 1.55 * s, z - 1.08 * s, z + 0.14 * s],
            [y + 0.6 * s, 0, 1.12 * s, z - 1.08 * s, z + 0.3 * s],
            [y + 1.05 * s, 0, 0.8 * s, z - 0.9 * s, z + 0.45 * s],
        ],
        0.08,
        power=2.7,
    )
    # The band across the brow.
    clay.lathe(
        [[y + 0.62 * s, 0, 0.93 * s, z - 0.9 * s, z + 1.02 * s], [y + 0.86 * s, 0, 0.9 * s, z - 0.9 * s, z + 0.98 * s]], 0.02
    )
    for side in BOTH:
        clay.rod(
            [(side * 1.15 * s, y - 0.9 * s, z + 0.1 * s), (side * 1.0 * s, y - 1.6 * s, z + 0.75 * s), (side * 0.92 * s, y - 2.75 * s, z + 0.95 * s)],
            np.array([0.44, 0.52, 0.46]) * s,
            0.1,
            flat=(1, 1, 2.4),
        )
    clay.press(
        (-2 * s, y - 2.9 * s, z - 1.4 * s),
        (2 * s, y + 0.6 * s, z + 1.4 * s),
        lambda x, h, d: -0.045 * s * ridge(np.mod((h + 0.25 * np.abs(x)) / (0.27 * s), 1) - 0.5, 0.17) * smooth_step(0.86 * s, 1.0 * s, np.abs(x)),
    )
    cobra(clay, y + 0.6 * s, z + 0.95 * s, 0.55 * s)


def false_beard(clay, y, z, size=1.0):
    clay.rod([(0, y - 0.95 * size, z + 0.8 * size), (0, y - 2.3 * size, z + 1.05 * size)], np.array([0.24, 0.34]) * size, 0.04, flat=(1, 1, 1.2))


def chest(clay, hips, waist, shoulders, z=0.0, wide=1.0):
    clay.lathe(
        [
            [hips, 0, 1.7 * wide, z - 1.3, z + 1.3],
            [(hips + waist) / 2, 0, 1.55 * wide, z - 1.2, z + 1.1],
            [waist, 0, 1.3 * wide, z - 1.05, z + 0.92],
            [waist * 0.42 + shoulders * 0.58, 0, 1.75 * wide, z - 1.2, z + 1.08],
            [shoulders - 0.6, 0, 2.05 * wide, z - 1.2, z + 0.95],
            [shoulders, 0, 1.6 * wide, z - 1.0, z + 0.6],
            [shoulders + 0.4, 0, 0.7, z - 0.7, z + 0.4],
        ],
        0.1,
        power=2.25,
    )
    clay.rod([(0, shoulders - 0.1, z - 0.1), (0, shoulders + 1.7, z + 0.05)], [0.82, 0.7], 0.4)


def seated_legs(clay, dress):
    for side in BOTH:
        clay.rod([(side * 0.95, 6.0, 0.4), (side * 0.95, 6.0, 3.6)], [1.05, 0.82], 0.3)
        clay.ball((side * 0.95, 5.95, 3.75), (0.72, 0.85, 0.75), 0.25)
        clay.rod([(side * 0.95, 5.6, 3.8), (side * 0.95, 3.6, 3.65), (side * 0.92, 1.5, 3.4)], [0.72, 0.66, 0.42], 0.2, bend=True)
        clay.rod([(side * 0.92, 1.25, 3.3), (side * 0.95, 1.0, 5.1)], [0.5, 0.38], 0.2)
        for toe in range(5):
            across = side * (0.62 + toe * 0.17)
            clay.rod([(across, 0.95, 4.9), (across, 0.85, 5.75 - toe * 0.14)], [0.14, 0.11], 0.04)
    if dress:
        # Close to her legs, down to the ankles.
        slab(clay, (0, 3.9, 3.45), (1.35, 2.2, 0.62), 0.35)
        slab(clay, (0, 6.25, 2.0), (1.55, 0.65, 2.1), 0.35)
    else:
        slab(clay, (0, 6.35, 1.9), (1.5, 0.55, 2.0), 0.3)


def throne(clay, back):
    slab(clay, (0, 0.35, 1.7), (1.95, 0.4, 4.1), 0.05)
    slab(clay, (0, 3.0, 0.0), (1.95, 2.6, 2.1), 0.05)
    slab(clay, (0, (back + 5.2) / 2, -1.7), (1.65, (back - 5.2) / 2, 0.42), 0.05)


def resting_arms(clay):
    for side in BOTH:
        clay.ball((side * 2.1, 10.75, -0.15), (0.6, 0.65, 0.65), 0.45)
        clay.rod([(side * 2.15, 10.7, -0.15), (side * 2.35, 9.0, -0.25), (side * 2.2, 7.6, 0.0), (side * 1.7, 7.2, 1.4), (side * 1.25, 7.2, 2.5)], [0.56, 0.48, 0.44, 0.36, 0.28], 0.2, bend=True)
        clay.rod([(side * 1.15, 7.12, 2.5), (side * 1.05, 7.05, 3.5)], [0.36, 0.3], 0.12, flat=(0.8, 1.6, 1))
        for finger in range(4):
            across = side * 1.05 + (finger - 1.5) * 0.19
            clay.rod([(across, 7.0, 3.3), (across, 6.8, 4.2)], [0.13, 0.1], 0.04)


def seated(clay):
    throne(clay, 7.6)
    chest(clay, 5.4, 7.8, 11.3, wide=0.96)
    resting_arms(clay)
    seated_legs(clay, False)
    clay.press((-1.9, 7.2, -1.4), (1.9, 7.9, 1.6), lambda x, y, z: 0.07 * smooth_step(0.2, 0.15, np.abs(y - 7.55)))
    headcloth(clay, 13.35, 0.0, 1.12)
    mans_face(clay, 13.35, 1.12, 0.0)


def lioness(clay):
    throne(clay, 7.4)
    # The pillar behind her goes all the way up to the sun.
    slab(clay, (0, 9.0, -1.45), (0.75, 7.6, 0.42), 0.05)
    chest(clay, 5.4, 7.8, 11.3, wide=0.84)
    resting_arms(clay)
    for side in BOTH:
        clay.ball((side * 0.75, 9.75, 0.85), (0.55, 0.55, 0.42), 0.3)
    seated_legs(clay, True)
    wig(clay, 15.2, 1.45, -0.1, 9.9, 1.05)
    # A lion's face: a broad flat muzzle, round ears, and a ruff that runs into the wig.
    clay.ball((0, 14.0, 0.75), (1.3, 1.15, 1.0), 0.3)
    clay.rod([(0, 13.0, 0.3), (0, 11.4, 0.0)], [1.0, 0.95], 0.4)
    clay.ball((0, 13.6, 1.55), (0.86, 0.66, 0.62), 0.4)
    clay.rod([(0, 14.55, 1.3), (0, 13.95, 1.95)], [0.4, 0.4], 0.25)
    clay.ball((0, 13.95, 2.2), (0.42, 0.2, 0.16), 0.05)
    clay.ball((0, 13.1, 1.75), (0.45, 0.28, 0.42), 0.15)
    for side in BOTH:
        clay.ball((side * 0.38, 13.52, 1.95), (0.42, 0.34, 0.32), 0.1)
        clay.ball((side * 0.62, 14.3, 1.66), (0.3, 0.18, 0.2), 0.12, carve=True)
        clay.ball((side * 0.62, 14.28, 1.45), (0.24, 0.15, 0.17), 0.03)
        clay.ball((side * 1.12, 15.15, 0.35), (0.42, 0.45, 0.22), 0.08)
        clay.ball((side * 1.12, 15.15, 0.62), (0.26, 0.28, 0.16), 0.05, carve=True)
    clay.press((-1.9, 12.4, 0.1), (1.9, 14.8, 1.3), lambda x, y, z: -0.06 * ridge(np.mod(np.arctan2(y - 13.9, x) * 6, 1) - 0.5, 0.18) * smooth_step(0.95, 1.15, np.abs(x)))
    clay.ball((0, 16.9, -0.6), (1.75, 1.75, 0.45), 0.05)
    cobra(clay, 15.2, 0.75, 0.95)
    clay.press((-1.7, 9.2, 0), (1.7, 11.4, 1.4), lambda x, y, z: collar_rings(y + 0.2 * x * x, 11.2) * 0.4)


def kneeling(clay):
    clay.lathe([[0, 0, 2.15, -3.6, 4.2], [2.1, 0, 2.1, -3.5, 4.1]], power=4)
    # Knees forward, sitting back on the heels, with a slab of stone left behind.
    for side in BOTH:
        clay.rod([(side * 0.95, 5.0, -1.9), (side * 1.0, 3.6, 2.6)], [1.2, 0.98], 0.3)
        clay.ball((side * 1.0, 3.25, 2.95), (0.95, 1.1, 0.9), 0.3)
        clay.rod([(side * 1.0, 2.75, 2.6), (side * 0.95, 2.85, -2.2)], [0.72, 0.55], 0.25)
        clay.rod([(side * 0.95, 2.3, -2.9), (side * 0.95, 3.5, -2.8)], [0.4, 0.42], 0.15)
    clay.ball((0, 5.0, -1.9), (1.95, 1.3, 1.5), 0.5)
    slab(clay, (0, 6.4, -2.9), (0.8, 4.5, 0.35), 0.08)
    chest(clay, 4.8, 7.3, 11.3, z=-1.5, wide=0.95)
    slab(clay, (0, 4.7, 0.5), (1.0, 0.7, 2.0), 0.5)
    for side in BOTH:
        clay.ball((side * 2.05, 10.75, -1.6), (0.6, 0.65, 0.65), 0.45)
        clay.rod([(side * 2.1, 10.7, -1.6), (side * 2.3, 8.9, -1.6), (side * 2.2, 7.4, -1.1), (side * 1.9, 6.6, 0.3), (side * 1.6, 6.3, 1.5)], [0.55, 0.48, 0.46, 0.38, 0.32], 0.2, bend=True)
        # A round jar in each hand.
        clay.ball((side * 1.45, 6.45, 2.25), (0.85, 0.8, 0.85), 0.05)
        clay.rod([(side * 1.45, 7.1, 2.25), (side * 1.45, 7.4, 2.25)], [0.42, 0.55], 0.05)
        for finger in range(4):
            clay.rod([(side * 1.95, 6.0 + finger * 0.24, 1.7), (side * 2.25, 6.05 + finger * 0.24, 2.4), (side * 1.95, 6.1 + finger * 0.24, 2.95)], 0.12, 0.04, bend=True)
    clay.press((-2.3, 3, -2), (2.3, 6.4, 3.4), lambda x, y, z: -0.04 * ridge(np.mod(z * 2.6 + y * 1.2, 1) - 0.5, 0.15))
    clay.press((-1.9, 6.6, -3), (1.9, 7.4, 0.4), lambda x, y, z: 0.07 * smooth_step(0.2, 0.15, np.abs(y - 7.0)))
    headcloth(clay, 13.4, -1.4, 1.14)
    mans_face(clay, 13.4, 1.14, -1.4)
    false_beard(clay, 13.4, -1.4, 1.14)


def sphinx(clay):
    slab(clay, (0, 0.8, 0), (2.5, 0.85, 8.2), 0.06)
    clay.rod([(0, 4.2, 2.6), (0, 3.9, -1.0), (0, 3.7, -4.6)], [2.0, 1.65, 1.85], 0.4, inner=0.8, flat=(1.05, 1, 1))
    clay.ball((0, 4.7, 3.2), (1.75, 2.7, 1.6), 0.7)
    for side in BOTH:
        clay.ball((side * 1.35, 4.0, 2.9), (0.95, 2.0, 1.5), 0.5)
        clay.rod([(side * 1.5, 2.6, 2.6), (side * 1.5, 2.35, 6.4)], [0.95, 0.72], 0.35)
        clay.ball((side * 1.5, 2.3, 7.0), (0.82, 0.65, 0.85), 0.25)
        for toe in range(4):
            across = side * 1.5 + (toe - 1.5) * 0.38
            clay.rod([(across, 2.45, 6.9), (across, 2.0, 7.85)], [0.27, 0.24], 0.06)
        # The haunch, high and round, and the back foot beside it.
        clay.ball((side * 1.4, 3.7, -5.0), (1.15, 2.3, 2.1), 0.4)
        clay.rod([(side * 2.05, 2.05, -5.6), (side * 2.1, 2.0, -2.4)], [0.6, 0.48], 0.2)
    clay.rod([(0.4, 3.2, -6.9), (2.0, 2.1, -7.2), (2.45, 1.95, -5.8), (2.55, 1.95, -4.0)], [0.34, 0.3, 0.28, 0.33], 0.08, bend=True)
    clay.rod([(0, 6.3, 2.9), (0, 7.8, 3.2)], [1.1, 1.0], 0.5)
    headcloth(clay, 8.9, 3.4, 1.55)
    mans_face(clay, 8.9, 1.55, 3.4)
    false_beard(clay, 8.9, 3.4, 1.3)


def scribe(clay):
    clay.lathe([[0, 0, 4.1, -3.3, 3.9], [2.4, 0, 4.0, -3.2, 3.8]], power=5)
    # Legs crossed under a pleated kilt, and an open roll of papyrus across the lap.
    for side in BOTH:
        clay.rod([(side * 1.2, 4.0, -1.4), (side * 3.2, 3.6, 1.9)], [1.4, 1.05], 0.4)
        clay.rod([(side * 3.1, 3.2, 2.2), (-side * 0.9, 2.95, 2.9)], [0.85, 0.6], 0.25)
    clay.ball((0, 4.2, -1.6), (2.4, 1.8, 1.7), 0.6)
    slab(clay, (0, 4.5, 1.6), (2.9, 0.3, 1.5), 0.25)
    slab(clay, (0, 4.95, 1.7), (2.55, 0.1, 1.45), 0.04)
    clay.rod([(2.7, 5.1, 0.7), (2.7, 5.1, 3.1)], [0.3, 0.3], 0.04)
    chest(clay, 4.2, 6.6, 10.6, z=-1.3, wide=1.05)
    clay.ball((0, 6.2, -0.75), (1.4, 0.95, 0.95), 0.5)
    for side in BOTH:
        clay.ball((side * 2.2, 10.0, -1.4), (0.7, 0.75, 0.75), 0.45)
        clay.rod([(side * 2.25, 9.9, -1.4), (side * 2.8, 8.0, -1.3), (side * 2.75, 6.7, -0.7), (side * 2.0, 5.8, 1.0), (side * 1.4, 5.5, 2.0)], [0.6, 0.55, 0.48, 0.4, 0.33], 0.2, bend=True)
        # Wide pleated sleeves.
        clay.rod([(side * 2.25, 9.9, -1.35), (side * 3.0, 7.9, -1.25)], [0.8, 1.15], 0.25, flat=(1, 1, 0.95))
        clay.ball((side * 1.3, 5.45, 2.3), (0.45, 0.32, 0.55), 0.12)
    # The reed he writes with.
    clay.rod([(-1.25, 5.3, 2.5), (-1.0, 6.6, 2.2)], [0.08, 0.1], 0.02)
    clay.press((-4, 7.0, -2.6), (4, 9.4, 0), lambda x, y, z: -0.05 * ridge(np.mod(y * 3.4, 1) - 0.5, 0.16) * smooth_step(1.9, 2.2, np.abs(x)))
    clay.press((-3.6, 2.6, 1.9), (3.6, 4.4, 4), lambda x, y, z: -0.05 * ridge(np.mod(np.abs(x) * 1.6 + y, 1) - 0.5, 0.16))
    wig(clay, 14.6, 1.6, -1.4, 8.7, -0.3)
    mans_face(clay, 12.75, 1.15, -0.5)


def baboon(clay):
    f = 1.5  # the top of the stone he sits on
    slab(clay, (0, 0.75, 0.9), (2.75, 0.75, 3.75), 0.05)
    # A heavy body that leans forward a little, with its weight on the rump.
    clay.lathe(
        [
            [f - 0.2, 0, 2.05, -2.3, 1.6],
            [f + 1.2, 0, 2.15, -2.45, 1.7],
            [f + 2.8, 0, 1.85, -2.35, 1.75],
            [f + 4.4, 0, 1.85, -2.2, 1.75],
            [f + 6.0, 0, 1.9, -1.95, 1.55],
            [f + 7.2, 0, 1.3, -1.5, 1.1],
        ],
        0.2,
        power=2.2,
    )
    for side in BOTH:
        # Folded legs: the haunch, the knee up in front, the shin down to a long foot.
        clay.ball((side * 1.55, f + 1.35, -0.75), (1.05, 1.4, 1.65), 0.5)
        clay.rod([(side * 1.6, f + 1.5, -0.7), (side * 1.72, f + 2.45, 2.55)], [1.0, 0.68], 0.35)
        clay.rod([(side * 1.72, f + 2.4, 2.75), (side * 1.68, f + 1.2, 2.45), (side * 1.62, f + 0.4, 2.1)], [0.62, 0.5, 0.42], 0.25, bend=True)
        clay.rod([(side * 1.62, f + 0.3, 1.9), (side * 1.66, f + 0.26, 3.7)], [0.42, 0.44], 0.2, flat=(0.85, 1.25, 1))
        for toe in range(4):
            across = side * 1.66 + (toe - 1.5) * 0.27
            clay.rod([(across, f + 0.27, 3.6), (across, f + 0.17, 4.35 - 0.1 * abs(toe - 1.5))], [0.17, 0.14], 0.05)
        # The arms come out from under the mane, and the hands hang over the knees.
        clay.rod([(side * 2.05, f + 5.0, -0.1), (side * 2.3, f + 3.9, 0.5), (side * 1.95, f + 3.35, 2.1), (side * 1.76, f + 3.2, 2.9)], [0.75, 0.62, 0.48, 0.38], 0.2, bend=True)
        clay.ball((side * 1.74, f + 3.1, 3.15), (0.5, 0.34, 0.5), 0.15)
        for finger in range(4):
            across = side * 1.74 + (finger - 1.5) * 0.25
            clay.rod([(across, f + 3.12, 3.2), (across, f + 2.8, 3.5), (across, f + 2.15 + 0.1 * abs(finger - 1.5), 3.46)], [0.16, 0.15, 0.12], 0.04, bend=True)
    # The mane is a cape over the shoulders, which ends in a clear edge above the elbows.
    clay.lathe(
        [
            [f + 3.35, 0, 2.72, -2.55, 1.85],
            [f + 3.7, 0, 2.8, -2.65, 2.0],
            [f + 5.2, 0, 2.62, -2.55, 2.05],
            [f + 6.6, 0, 2.15, -2.3, 1.75],
            [f + 7.6, 0, 1.6, -1.95, 1.3],
            [f + 8.4, 0, 1.2, -1.6, 0.9],
        ],
        0.06,
        power=2.15,
    )
    # Tufts of hair, in rows that lie over each other like tiles.
    def tufts(x, y, z):
        row = (f + 9.0 - y) / 0.62
        number = np.floor(row)
        down = row - number
        around = np.arctan2(x, z + 0.3) * 5.2 + number * 0.5
        across = np.mod(around, 1) - 0.5
        tip = 1 - 1.5 * across**2 * 1.6
        return 0.1 * down * smooth_step(0.0, 0.12, tip - down) * smooth_step(f + 3.3, f + 3.7, y) - 0.05 * ridge(np.abs(across) - 0.5, 0.1)

    clay.press((-3.2, f + 3.3, -3), (3.2, f + 7.5, 2.6), tufts)
    # The head: a ruff of hair, which is wide beside the face, and a long muzzle.
    clay.lathe(
        [
            [f + 6.5, 0, 1.75, -1.7, 0.95],
            [f + 7.3, 0, 2.0, -1.85, 0.95],
            [f + 8.4, 0, 1.95, -1.8, 0.95],
            [f + 9.3, 0, 1.55, -1.5, 0.95],
            [f + 10.0, 0, 0.9, -0.9, 0.7],
            [f + 10.2, 0, 0.35, -0.4, 0.3],
        ],
        0.12,
        power=2.2,
    )
    clay.press(
        (-2.3, f + 6.4, -2.2),
        (2.3, f + 10.2, 0.9),
        lambda x, y, z: -0.07 * ridge(np.mod(np.arctan2(y - f - 8.6, np.abs(x) + 0.35 * np.abs(z - 0.9)) * 4.6, 1) - 0.5, 0.16) * smooth_step(1.05, 1.3, np.hypot(x, (y - f - 8.6) * 0.9)),
    )
    clay.ball((0, f + 8.75, 0.75), (1.12, 1.15, 0.75), 0.15)
    clay.rod([(0, f + 8.45, 0.9), (0, f + 7.85, 1.9), (0, f + 7.55, 2.4)], [0.86, 0.72, 0.64], 0.3, flat=(1, 1.02, 1))
    clay.ball((0, f + 7.72, 2.85), (0.54, 0.5, 0.26), 0.2)
    # Nose ridge, nostrils and mouth.
    clay.rod([(0, f + 9.0, 1.45), (0, f + 8.45, 2.15), (0, f + 8.1, 2.8)], [0.2, 0.2, 0.24], 0.2)
    for side in BOTH:
        clay.rod([(side * 0.48, f + 8.6, 1.55), (side * 0.46, f + 8.1, 2.35)], [0.2, 0.17], 0.18)
        clay.ball((side * 0.17, f + 8.05, 3.08), (0.1, 0.1, 0.14), 0.03, carve=True)
        clay.rod([(side * 0.05, f + 9.28, 1.42), (side * 0.95, f + 9.2, 1.2)], [0.26, 0.2], 0.1)
        clay.ball((side * 0.52, f + 8.9, 1.52), (0.34, 0.22, 0.24), 0.06, carve=True)
        clay.ball((side * 0.52, f + 8.9, 1.28), (0.25, 0.18, 0.2), 0.02)
        clay.ball((side * 1.42, f + 9.1, 0.55), (0.28, 0.42, 0.3), 0.06)
        clay.ball((side * 1.55, f + 9.08, 0.78), (0.16, 0.27, 0.16), 0.04, carve=True)
    clay.press((-0.9, f + 7.0, 1.9), (0.9, f + 7.75, 3.6), lambda x, y, z: -0.09 * ridge(y - f - 7.4 - 0.1 * np.abs(x), 0.06))
    # The full moon in the new moon, which Thoth wears.
    clay.rod([(0, f + 10.0, -0.3), (0, f + 10.6, -0.3)], [0.55, 0.4], 0.1)
    clay.ball((0, f + 12.25, -0.3), (1.6, 1.6, 0.32), 0.04)
    bow = [(1.95 * np.sin(t), f + 12.25 - 1.85 * np.cos(t), -0.3) for t in np.linspace(-1.6, 1.6, 13)]
    clay.rod(bow, 0.1 + 0.27 * np.cos(np.linspace(-1.5, 1.5, 13)), 0.05)
    # The tail lies round his side.
    clay.rod([(0.6, f + 0.3, -2.4), (2.2, f + 0.25, -2.1), (2.62, f + 0.22, -0.6), (2.5, f + 0.22, 1.0)], [0.34, 0.3, 0.27, 0.24], 0.08, bend=True)


STATUES = {
    "seated": dict(make=seated, low=(-3.0, -0.1, -2.6), high=(3.0, 15.8, 6.3), size=0.05, middle=1.8),
    "kneeling": dict(make=kneeling, low=(-3.0, -0.1, -3.9), high=(3.0, 16.0, 4.5), size=0.045, middle=0.3),
    "sphinx": dict(make=sphinx, low=(-3.1, -0.1, -8.5), high=(3.1, 11.8, 8.5), size=0.045, middle=0.0),
    "lioness": dict(make=lioness, low=(-3.0, -0.1, -2.6), high=(3.0, 18.8, 6.3), size=0.047, middle=1.8),
    "baboon": dict(make=baboon, low=(-3.1, -0.1, -3.0), high=(3.1, 15.9, 4.8), size=0.05, middle=0.9, triangles=10000),
    "scribe": dict(make=scribe, low=(-4.6, -0.1, -3.7), high=(4.6, 15.2, 4.3), size=0.05, middle=0.3),
}


def make(name):
    statue = STATUES[name]
    low, high = np.array(statue["low"]), np.array(statue["high"])
    figure = Clay(low, high, (high - low).max() / 330)
    statue["make"](figure)
    cut, _, y, _ = figure.part(low, (high[0], 0.3, high[2]))
    figure.d[cut] = np.maximum(figure.d[cut], -y)
    points, normals, shade, faces = cast(figure, statue.get("triangles", 5000))
    least, scale = points.min(0), (points.max(0) - points.min(0)).max() / 65535
    text = lambda array: base64.b64encode(array.tobytes()).decode()
    return name, dict(
        p=text(np.round((points - least) / scale).astype("<u2")),
        n=text(np.round(normals * 127).astype("i1")),
        c=text(np.round(shade * 255).astype("u1")),
        i=text(faces.astype("<u2")),
        lo=[round(float(v), 4) for v in least],
        s=round(float(scale), 8),
        size=statue["size"],
        middle=statue["middle"],
    )


if __name__ == "__main__":
    path = Path(__file__).parents[2] / "src/assets/town-statues-model.js"
    names = sys.argv[1:] or list(STATUES)
    made = {}
    if path.exists():
        made = json.loads(path.read_text().split("export const TOWN_STATUES_MODEL = ", 1)[1].rstrip().rstrip(";"))
    with Pool(3) as pool:
        made.update(pool.imap_unordered(make, names))
    path.write_text(
        "// The stone statues that cities put up, packed as text. Made by tools/statues/town_statues.py, and not meant to be\n"
        "// edited by hand.\n\n"
        "export const TOWN_STATUES_MODEL = " + json.dumps({name: made[name] for name in STATUES if name in made}, indent=1) + ";\n"
    )
    print(f"{', '.join(names)} made. {path.stat().st_size // 1000} KB in all.")
