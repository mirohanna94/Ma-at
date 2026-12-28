"""Sculpts the other eight golden gods after real ones, and packs them for the game.

The first six were measured off a museum's photographs, which it marks as free to use:

    Bastet of Bubastis        a bronze cat, 332-30 BC, Met 56.16.1
    Ptah of Memphis           a lapis lazuli Ptah, about 945-600 BC, Met 2007.24
    Osiris of Abydos          a wooden Osiris, 945-721 BC, Met 2025.679
    Thoth of Hermopolis       a faience Thoth, 332-30 BC, Met 26.7.860
    Horus of Edfu             a bronze falcon, 664-30 BC, Met 04.2.456
    Khnum of Elephantine      a seated ram god, 664-525 BC, Met 30.8.256

Two were not measured, and follow how the god is usually shown:

    Neith of Sais             to be checked against a bronze Neith, 305-30 BC, Cleveland 1942.775, which is free to use
    Heryshef of Herakleopolis Amun's body, the head of the Khnum and the crown of the Osiris. A gold Heryshef was found in
                              his own temple (740-725 BC, Boston 06.2408), but no free photograph of it was found

x is the god's left, y is up and z is forwards. Each god is about 20 units tall. What has broken off is put back.

    python3 tools/statues/gods.py                 writes src/assets/gods-model.js
    python3 tools/statues/gods.py bub             makes one god again, and keeps the others
"""
import base64
import json
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np

from amun import body as mans_body
from amun import head as mans_head
from amun import kilt, legs
from clay import Clay, broken_last, cast, from_line, ridge, smooth_step, together

BOTH = (-1, 1)


def slab(clay, centre, half, blend=0.03):
    c, h = np.array(centre, float), np.array(half, float)
    clay.add(
        c - h,
        c + h,
        lambda x, y, z: np.maximum(np.maximum(np.abs(x - c[0]) - h[0], np.abs(y - c[1]) - h[1]), np.abs(z - c[2]) - h[2]),
        blend,
    )


# ---- Bastet, as a cat ----


def bastet(clay):
    # The body leans back from the shoulders to the rump. Each ball is a place on the bronze.
    clay.rod(
        [(0, 11.2, 2.2), (0, 9.6, 0.2), (0, 7.2, -2.6), (0, 4.6, -4.6), (0, 2.9, -5.4)],
        [2.35, 2.75, 3.0, 3.05, 2.8],
        0.5,
        inner=1.0,
        flat=(1.12, 1, 1),
    )
    clay.ball((0, 10.9, 3.0), (2.05, 2.5, 1.9), 0.9)
    clay.rod([(0, 11.8, 2.3), (0, 14.2, 2.9), (0, 16.0, 3.9)], [2.2, 1.75, 1.6], 0.9, inner=0.8)
    for side in BOTH:
        # Shoulder blades, front legs and paws.
        clay.ball((side * 1.45, 11.6, 1.3), (0.95, 2.1, 1.9), 0.7)
        clay.rod([(side * 1.25, 10.0, 2.9), (side * 1.1, 6.2, 2.75), (side * 1.0, 3.0, 2.5), (side * 1.0, 0.9, 2.5)], [1.35, 0.92, 0.72, 0.66], 0.6, bend=True)
        clay.rod([(side * 1.0, 0.55, 2.4), (side * 1.02, 0.42, 3.9)], [0.62, 0.55], 0.25, flat=(0.92, 1.1, 1))
        for toe in range(4):
            across = (toe - 1.5) * 0.3
            clay.rod([(side * 1.02 + across, 0.4, 3.7), (side * 1.02 + across * 1.12, 0.28, 4.45 - abs(across) * 0.5)], [0.24, 0.2], 0.05)
        # Thighs and back feet.
        clay.ball((side * 2.15, 3.7, -4.5), (1.45, 2.9, 3.0), 0.7)
        clay.rod([(side * 2.5, 0.65, -6.0), (side * 2.6, 0.5, -1.4)], [0.75, 0.6], 0.35)
        for toe in range(4):
            across = (toe - 1.5) * 0.27
            clay.rod([(side * 2.6 + across, 0.4, -1.6), (side * 2.6 + across * 1.1, 0.26, -0.75 - abs(across) * 0.4)], [0.22, 0.18], 0.05)
    # The tail comes round his right side to the front paws.
    clay.rod(
        [(0.3, 1.3, -7.9), (-1.6, 0.7, -8.3), (-3.3, 0.5, -6.8), (-3.75, 0.48, -4.0), (-3.3, 0.46, -0.6), (-2.6, 0.42, 1.9), (-1.95, 0.4, 3.2)],
        [0.75, 0.66, 0.56, 0.52, 0.5, 0.46, 0.36],
        0.12,
        bend=True,
    )
    clay.press((-0.6, 4, -9), (0.6, 13, -1), lambda x, y, z: 0.1 * ridge(x, 0.3) * smooth_step(4.5, 6, y) * smooth_step(12.8, 11.5, y))
    # Head: broad across the cheeks, with a short straight muzzle.
    clay.ball((0, 16.95, 4.15), (2.05, 1.75, 2.0), 0.4)
    clay.ball((0, 17.35, 4.5), (1.5, 1.1, 1.6), 0.5)
    clay.rod([(0, 17.2, 5.4), (0, 16.3, 6.5)], [0.72, 0.62], 0.55)
    for side in BOTH:
        clay.ball((side * 1.25, 16.2, 4.6), (0.8, 0.75, 1.1), 0.6)
        clay.ball((side * 0.36, 15.88, 6.55), (0.52, 0.42, 0.6), 0.25)
        clay.ball((side * 1.0, 16.85, 6.0), (0.62, 0.42, 0.6), 0.25, carve=True)
        clay.ball((side * 1.02, 16.85, 5.42), (0.5, 0.36, 0.42), 0.06)
        clay.rod([(side * 0.5, 16.55, 5.98), (side * 1.0, 17.22, 5.75), (side * 1.6, 17.02, 5.2)], [0.1, 0.12, 0.09], 0.08, bend=True)
        ear(clay, side)
    clay.ball((0, 15.5, 6.2), (0.55, 0.3, 0.6), 0.3)
    clay.ball((0, 16.38, 7.02), (0.3, 0.2, 0.2), 0.08)
    clay.press(
        (-0.7, 15.4, 6.2),
        (0.7, 16.3, 7.6),
        lambda x, y, z: -0.1 * ridge(from_line(np.abs(x), y, [(0, 16.25), (0, 15.85), (0.3, 15.68), (0.62, 15.78)]), 0.05),
    )
    # Her collar with the eye of Horus, which is scratched on the breast of the real one, and gold rings for her ears.
    clay.press((-2.6, 10.5, 1.5), (2.6, 14.6, 6), lambda x, y, z: collar_rings(y + 0.36 * (z - 3) - 0.02 * x * x, 13.4))


def collar_rings(height, top):
    return sum(0.09 * ridge(height - top + 0.42 * i, 0.09) for i in range(4))


def ear(clay, side):
    base, tip = np.array([side * 1.35, 17.7, 3.9]), np.array([side * 2.5, 20.4, 3.7])
    clay.rod([base, (base + tip) / 2 + [side * 0.1, 0.1, 0], tip], [0.95, 0.75, 0.28], 0.35, flat=(1, 1, 1.9), bend=True)
    clay.rod([base + [side * 0.08, 0.5, 0.62], (base + tip) / 2 + [side * 0.14, 0.2, 0.5], tip + [-side * 0.05, -0.35, 0.18]], [0.55, 0.45, 0.1], 0.1, flat=(1, 1, 1.5))
    # Hollow in front.
    carve_rod(clay, [base + [side * 0.12, 0.6, 1.05], (base + tip) / 2 + [side * 0.16, 0.2, 0.85], tip + [-side * 0.05, -0.4, 0.4]], [0.5, 0.45, 0.12], 0.12)


def carve_rod(clay, points, radii, blend):
    pts, rad = np.array(points, float), np.array(radii, float)

    def distance(x, y, z):
        best = None
        for a, b, ra, rb in zip(pts[:-1], pts[1:], rad[:-1], rad[1:]):
            ab = b - a
            t = np.clip(((x - a[0]) * ab[0] + (y - a[1]) * ab[1] + (z - a[2]) * ab[2]) / (ab @ ab), 0, 1)
            d = np.sqrt((x - a[0] - t * ab[0]) ** 2 + (y - a[1] - t * ab[1]) ** 2 + (z - a[2] - t * ab[2]) ** 2)
            d = d - (ra + (rb - ra) * t)
            best = d if best is None else np.minimum(best, d)
        return best

    clay.carve(pts.min(0) - rad.max(), pts.max(0) + rad.max(), distance, blend)


# ---- Horus, as a falcon in the double crown ----


def horus(clay):
    clay.rod([(0, 11.0, 1.1), (0, 8.6, -0.2), (0, 6.0, -2.4), (0, 3.6, -4.8)], [1.75, 2.25, 1.75, 1.05], 0.3, inner=1.0, flat=(0.98, 1, 1))
    clay.ball((0, 9.0, 0.8), (1.9, 2.3, 1.6), 0.8)
    # Tail, down to the ground behind him.
    clay.rod([(0, 5.0, -3.7), (0, 2.4, -6.2), (0, 0.45, -8.0)], [1.2, 1.0, 0.75], 0.5, flat=(0.85, 1, 1.5))
    for side in BOTH:
        # Folded wings, whose tips cross over the tail.
        clay.rod(
            [(side * 1.55, 10.6, 0.5), (side * 2.0, 8.2, -1.0), (side * 1.5, 5.2, -3.6), (side * 0.75, 2.9, -6.0)],
            [0.8, 1.05, 0.8, 0.35],
            0.25,
            flat=(1.5, 1, 1),
            bend=True,
        )
        # Leggings of feathers, then shins and claws.
        clay.rod([(side * 0.95, 6.2, -0.6), (side * 1.0, 3.6, -0.5)], [1.15, 0.72], 0.5)
        clay.rod([(side * 1.0, 3.8, -0.5), (side * 1.05, 0.7, -0.2)], [0.5, 0.42], 0.12)
        for turn in (-0.38, 0.0, 0.38):
            end = (side * 1.05 + turn * 2.3, 0.3, 2.5 - abs(turn) * 0.8)
            clay.rod([(side * 1.05, 0.55, -0.1), (side * 1.05 + turn * 1.3, 0.62, 1.2), end], [0.42, 0.36, 0.2], 0.12, bend=True)
        clay.rod([(side * 1.05, 0.5, -0.2), (side * 1.05, 0.3, -1.7)], [0.38, 0.2], 0.1)

    def feathers(x, y, z):
        # Rows of small feathers at the shoulder, then long straight ones along the wing.
        along = (11.0 - y) * 0.72 + (0.8 - z) * 0.69
        across = (y - 8.0) * 0.69 - (z + 0.8) * 0.72
        small = ridge(np.mod(along + 0.18 * np.cos(across * 9), 0.62) - 0.31, 0.06) * smooth_step(3.9, 3.4, along) * smooth_step(0.6, 1.0, along)
        long = ridge(np.mod(across, 0.44) - 0.22, 0.05) * smooth_step(3.7, 4.2, along)
        return -0.075 * (small + long) * smooth_step(0.9, 1.3, np.abs(x))

    clay.press((-3.3, 2.6, -7.5), (3.3, 11.4, 1.6), feathers)
    clay.press((-1.2, 0.2, -9), (1.2, 4.2, -4.6), lambda x, y, z: -0.06 * ridge(np.mod(x + 0.2, 0.4) - 0.2, 0.05))
    # Head, with the hooked beak and the mark under the eye.
    clay.ball((0, 12.4, 1.75), (1.35, 1.35, 1.6), 0.6)
    clay.rod([(0, 12.55, 3.0), (0, 12.3, 3.65), (0, 11.65, 3.8)], [0.52, 0.36, 0.12], 0.2, flat=(1.25, 1, 1), bend=True)
    for side in BOTH:
        clay.ball((side * 1.02, 12.7, 2.35), (0.3, 0.42, 0.46), 0.1, carve=True)
        clay.ball((side * 0.98, 12.7, 2.3), 0.33, 0.03)
        clay.rod([(side * 1.12, 13.12, 1.7), (side * 1.02, 13.12, 2.5), (side * 0.6, 12.95, 3.05)], [0.08, 0.13, 0.1], 0.06)
        clay.rod([(side * 1.12, 12.3, 2.3), (side * 1.13, 11.5, 2.05), (side * 1.2, 11.2, 1.6)], [0.12, 0.13, 0.06], 0.05)
    # The red crown, flaring up to its tall back, with the white one inside it, and the cobra in front.
    clay.lathe([[13.1, 0, 1.12, 0.45, 2.85], [14.5, 0, 1.22, 0.2, 3.0], [15.9, 0, 1.45, -0.15, 3.25]], 0.05, keep=None)
    clay.rod([(0, 15.4, 0.1), (0, 18.0, -0.6), (0, 20.0, -0.95)], [0.42, 0.34, 0.26], 0.15, flat=(0.8, 1, 1))
    clay.lathe([[15.0, 0, 1.15, 0.2, 2.8], [16.6, 0, 1.12, -0.05, 2.35], [17.9, 0, 0.8, -0.1, 1.55], [18.7, 0, 0.46, -0.1, 0.8]], 0.05)
    clay.ball((0, 19.1, 0.3), (0.52, 0.62, 0.52), 0.2)
    clay.rod([(0, 13.3, 2.9), (0, 13.9, 3.45), (0, 14.6, 3.3), (0, 14.95, 3.6)], [0.16, 0.26, 0.22, 0.17], 0.06, bend=True)


# ---- Ptah and Osiris, wrapped from neck to feet ----


def wrapped_feet(clay, z):
    for side in BOTH:
        clay.rod([(side * 0.55, 0.7, z), (side * 0.55, 0.45, z + 1.9)], [0.62, 0.42], 0.35)


def mans_face(clay, y, size, forward=0.0):
    """Amun's face again, at another size, on another neck."""
    grown = Clay((clay.low - [0, y, forward]) / size + [0, 15.6, 0], (clay.high - [0, y, forward]) / size + [0, 15.6, 0], clay.step / size)
    mans_head(grown)
    side = np.minimum(clay.d.shape, grown.d.shape)
    part = tuple(slice(0, n) for n in side)
    clay.d[part] = np.minimum(clay.d[part], grown.d[part] * size)


def ptah(clay):
    clay.lathe(
        [
            [0.0, 0, 1.2, -1.2, 0.85],
            [1.2, 0, 1.2, -1.15, 0.72],
            [3.0, 0, 1.42, -1.2, 0.88],
            [5.0, 0, 1.58, -1.2, 1.05],
            [6.5, 0, 1.85, -1.2, 1.08],
            [8.5, 0, 2.2, -1.2, 1.05],
            [10.5, 0, 2.55, -1.2, 1.15],
            [12.2, 0, 2.75, -1.2, 1.3],
            [14.0, 0, 2.4, -1.15, 1.2],
            [15.2, 0, 1.5, -0.95, 0.75],
            [15.8, 0, 0.75, -0.75, 0.6],
        ],
        power=2.3,
    )
    wrapped_feet(clay, 0.2)
    clay.rod([(0, 15.0, -0.1), (0, 16.8, 0.05)], [0.85, 0.74], 0.35)
    for side in BOTH:
        clay.ball((side * 2.05, 14.5, -0.1), (0.75, 0.75, 0.85), 0.5)
        clay.rod([(side * 2.35, 14.3, -0.1), (side * 3.0, 12.3, 0.0), (side * 2.4, 11.7, 0.85), (side * 0.5, 12.1 - side * 0.35, 1.5)], [0.72, 0.62, 0.55, 0.36], 0.3, bend=True)
    # The back pillar.
    slab(clay, (0, 7.4, -1.55), (0.85, 7.4, 0.75), 0.05)
    # Two fists, one above the other, round a staff with the head of a beast and a forked foot.
    for y in (12.55, 11.45):
        clay.ball((0, y, 1.62), (0.52, 0.44, 0.42), 0.12)
        for finger in range(4):
            level = y + 0.3 - finger * 0.2
            clay.rod([(-0.38, level, 1.75), (0, level, 2.06), (0.38, level, 1.75)], 0.11, 0.03)
    clay.rod([(0, 13.6, 1.9), (0, 0.7, 1.72)], 0.13, 0.04)
    clay.rod([(0, 13.5, 1.9), (0, 14.15, 2.05), (0, 14.3, 2.6)], [0.15, 0.24, 0.1], 0.05)
    for side in BOTH:
        clay.rod([(side * 0.1, 14.2, 1.95), (side * 0.16, 14.75, 1.7)], [0.1, 0.05], 0.03)
        clay.rod([(0, 1.0, 1.72), (side * 0.18, 0.25, 1.72)], [0.12, 0.09], 0.03)
    clay.press((-3, 13.2, -0.4), (3, 15.9, 2.0), lambda x, y, z: collar_rings(y + 0.16 * x * x, 15.0) * 0.9 * smooth_step(-0.2, 0.2, z))
    mans_face(clay, 17.95, 1.2, 0.05)
    # His close blue cap, and a straight beard.
    clay.ball((0, 18.45, -0.15), (1.16, 1.5, 1.42), 0.05)
    clay.rod([(0, 16.75, 1.15), (0, 14.95, 1.45)], [0.24, 0.32], 0.05, flat=(1, 1, 1))


def white_crown(clay, bottom, half, back, front, height, lean):
    rows = []
    for t, wide in ((0, 1.0), (0.18, 1.12), (0.4, 1.08), (0.62, 0.82), (0.8, 0.52), (0.9, 0.36), (0.955, 0.42), (1.0, 0.2)):
        middle = (back + front) / 2 - lean * t
        rows.append([bottom + height * t, 0, half * wide, middle - (front - back) / 2 * wide, middle + (front - back) / 2 * wide])
    clay.lathe(rows, 0.05)


# The two ostrich plumes that stand on either side of the white crown.
def side_plumes(clay, half, bottom, height, z, lean):
    for side in BOTH:

        def distance(x, y, z0, side=side):
            up = (y - bottom) / height
            wide = 0.62 * np.sqrt(np.clip(np.sin(np.clip(up, 0.02, 0.99) * np.pi) ** 0.7, 0.02, 1)) + 0.1
            middle = half + 0.42 - 0.5 * np.clip(up, 0, 1) ** 2
            depth = z - lean * up
            curl = np.maximum(0, up - 0.85) * 2.2
            edge = np.abs(side * x - middle - curl) - wide
            barbs = 0.04 * ridge(np.mod(y - 0.5 * np.abs(side * x - middle), 0.34) - 0.17, 0.06)
            return np.maximum(np.maximum(edge * 0.8, np.abs(z0 - depth) - 0.17 + barbs), np.maximum(bottom - y, y - bottom - height))

        clay.add((min(side * 0.2, side * (half + 1.7)), bottom, z - 0.4 - max(lean, 0)), (max(side * 0.2, side * (half + 1.7)), bottom + height, z + 0.4), distance, 0.03)


def cobra(clay, y, z, size=1.0):
    clay.rod([(0, y, z), (0, y + 0.5 * size, z + 0.42 * size), (0, y + 1.1 * size, z + 0.2 * size), (0, y + 1.4 * size, z + 0.5 * size)], np.array([0.14, 0.24, 0.2, 0.15]) * size, 0.05, bend=True)


def osiris(clay):
    clay.lathe(
        [
            [0.0, 0, 1.05, -0.95, 0.95],
            [1.2, 0, 1.0, -0.95, 0.8],
            [3.4, 0, 1.2, -1.2, 0.95],
            [5.0, 0, 1.28, -1.05, 1.05],
            [7.2, 0, 1.58, -1.15, 1.2],
            [8.6, 0, 1.66, -1.4, 1.2],
            [10.4, 0, 1.55, -1.0, 1.15],
            [12.4, 0, 1.75, -1.15, 1.2],
            [14.0, 0, 2.0, -1.25, 1.1],
            [14.9, 0, 1.75, -1.05, 0.8],
            [15.5, 0, 0.7, -0.7, 0.45],
        ],
        power=2.2,
    )
    wrapped_feet(clay, 0.3)
    clay.rod([(0, 14.8, -0.15), (0, 16.4, 0.05)], [0.8, 0.7], 0.4)
    for side in BOTH:
        clay.ball((side * 2.0, 14.35, -0.2), (0.7, 0.75, 0.8), 0.5)
        clay.rod([(side * 2.15, 14.3, -0.2), (side * 3.05, 12.4, 0.05), (side * 2.7, 11.75, 0.5), (side * 0.75, 12.65, 1.65)], [0.66, 0.6, 0.55, 0.34], 0.22, bend=True)
        clay.ball((side * 0.55, 12.75, 1.75), (0.42, 0.52, 0.4), 0.15)
        for finger in range(4):
            level = 13.1 - finger * 0.22
            clay.rod([(side * 0.85, level, 1.95), (side * 0.5, level, 2.18), (side * 0.2, level, 1.95)], 0.12, 0.03)
    # The crook in his left hand and the flail in his right.
    clay.rod([(0.42, 11.9, 1.95), (0.75, 13.4, 1.9), (1.35, 15.1, 1.45), (1.65, 15.75, 1.1), (2.1, 15.7, 0.95), (2.25, 15.1, 1.05)], 0.17, 0.05, bend=True)
    clay.rod([(-0.42, 11.9, 1.95), (-0.75, 13.4, 1.9), (-1.7, 15.5, 1.15)], 0.17, 0.05, bend=True)
    for strand in range(3):
        out = strand * 0.3
        clay.rod([(-1.7, 15.5, 1.15), (-2.25 - out * 0.7, 14.6, 1.1 - out * 0.7), (-2.75 - out * 0.9, 12.7, 1.05 - out)], [0.12, 0.15, 0.22], 0.04, bend=True)
    clay.press((-3.4, 12.6, 0), (-1.8, 15.2, 2), lambda x, y, z: -0.05 * ridge(np.mod(y, 0.55) - 0.27, 0.05))
    mans_face(clay, 17.25, 1.06, 0.05)
    white_crown(clay, 17.55, 1.06, -1.3, 1.12, 5.4, 1.0)
    side_plumes(clay, 1.0, 17.9, 4.4, -0.3, 0.8)
    cobra(clay, 18.0, 0.95, 0.95)
    clay.rod([(0, 16.3, 1.0), (0, 15.4, 1.3), (0, 14.6, 1.75), (0, 14.4, 2.0)], [0.2, 0.19, 0.15, 0.1], 0.05, bend=True)
    clay.press((-0.3, 14.5, 0.9), (0.3, 16.2, 2.2), lambda x, y, z: 0.03 * np.cos((y - np.abs(x) * 1.1) / 0.2 * 2 * np.pi))


# ---- The striding gods, who share Amun's body ----


def straight_arms(clay, sides=BOTH):
    for side in sides:
        clay.ball((side * 1.86, 13.12, -0.3), (0.46, 0.5, 0.52), 0.45)
        clay.rod(
            [(side * 1.88, 13.1, -0.32), (side * 2.0, 12.0, -0.2), (side * 1.98, 10.6, 0.0), (side * 2.0, 9.9, 0.12), (side * 1.94, 8.1, 0.42)],
            [0.42, 0.38, 0.32, 0.34, 0.23],
            0.22,
            bend=True,
        )
        clay.rod([(side * 1.94, 8.0, 0.44), (side * 1.95, 7.3, 0.52)], [0.28, 0.32], 0.15, flat=(1.2, 1, 0.8))
        for finger in range(4):
            z = 0.2 + finger * 0.21
            clay.rod([(side * 2.14, 7.4, z), (side * 2.1, 7.02, z), (side * 1.84, 7.0, z)], 0.125, 0.04)
        clay.rod([(side * 1.76, 7.7, 0.82), (side * 1.72, 7.15, 0.86)], [0.12, 0.12], 0.06)


# The heavy wig that beast-headed gods wear, with two ends lying on the chest.
def wig(clay, top, half, z, down, front):
    clay.ball((0, top - half * 0.95, z), (half, half * 0.98, half * 1.02), 0.05)
    clay.lathe(
        [
            [down, 0, half * 0.92, z - half * 0.95, z - half * 0.25],
            [(top + down) / 2, 0, half * 1.02, z - half * 1.05, z + half * 0.1],
            [top - half * 0.9, 0, half, z - half * 1.02, z + half * 0.7],
        ],
        0.12,
        power=2.6,
    )
    for side in BOTH:
        clay.rod([(side * half * 0.72, top - half * 1.2, z + half * 0.5), (side * half * 0.62, down + 1.0, front - 0.05), (side * half * 0.58, down + 0.15, front)], [half * 0.36, half * 0.33, half * 0.34], 0.12, flat=(1, 1, 1.35))

    def hair(x, y, z0):
        around = np.arctan2(x, z0 - z + 0.4)
        return -0.045 * ridge(np.mod(around * 9, 1) - 0.5, 0.14) * smooth_step(top - 0.1, top - 0.6, y)

    clay.press((-half * 1.15, down, z - half * 1.3), (half * 1.15, top, front + 0.6), hair)


def thoth(clay):
    legs(clay)
    mans_body(clay)
    kilt(clay)
    straight_arms(clay)
    wig(clay, 17.6, 1.62, 0.15, 12.55, 1.0)
    # The ibis: a small face, and a long heavy beak that bends down.
    clay.ball((0, 16.1, 1.35), (0.98, 0.95, 1.0), 0.2)
    clay.rod([(0, 16.25, 1.8), (0, 16.15, 2.9), (0, 15.55, 4.1), (0, 14.7, 4.95)], [0.68, 0.5, 0.36, 0.2], 0.25, flat=(1.3, 1, 1), bend=True)
    for side in BOTH:
        clay.ball((side * 0.8, 16.4, 1.75), (0.24, 0.26, 0.3), 0.08, carve=True)
        clay.ball((side * 0.74, 16.4, 1.72), 0.22, 0.03)
        clay.rod([(side * 0.45, 16.6, 2.3), (side * 0.85, 16.72, 1.8), (side * 1.0, 16.5, 1.2)], [0.05, 0.08, 0.05], 0.04)

    def mouth(x, y, z):
        return -0.06 * ridge(y - np.interp(z, [2.0, 2.9, 4.1, 4.95], [15.95, 15.95, 15.4, 14.65]), 0.05) * smooth_step(1.9, 2.3, z)

    clay.press((-1, 14.4, 1.8), (1, 16.6, 5.3), mouth)


def ram_head(clay, y, z, size):
    at = lambda x, up, along: (x * size, y + up * size, z + along * size)
    r = lambda *radii: np.array(radii) * size
    clay.ball(at(0, 0, 0.35), r(0.95, 1.0, 1.05), 0.2)
    clay.rod([at(0, 0.15, 0.9), at(0, -0.18, 1.7), at(0, -0.5, 2.3)], r(0.88, 0.7, 0.56), 0.3 * size, flat=(1.1, 1, 1), bend=True)
    clay.rod([at(0, 0.72, 0.8), at(0, 0.46, 1.7), at(0, -0.12, 2.5)], r(0.5, 0.42, 0.32), 0.3 * size, bend=True)
    for side in BOTH:
        clay.ball(at(side * 0.25, -0.45, 2.62), r(0.24, 0.24, 0.28), 0.1)
        clay.ball(at(side * 0.22, -0.32, 2.9), r(0.08, 0.07, 0.12), 0.03, carve=True)
        clay.ball(at(side * 0.74, 0.22, 1.3), r(0.2, 0.24, 0.32), 0.08, carve=True)
        clay.ball(at(side * 0.68, 0.22, 1.26), r(0.2, 0.2, 0.26), 0.03)
        clay.rod([at(side * 0.45, 0.42, 1.8), at(side * 0.82, 0.55, 1.25), at(side * 0.9, 0.3, 0.7)], r(0.07, 0.1, 0.07), 0.04, bend=True)
        clay.rod([at(side * 0.95, 0.05, 0.2), at(side * 1.45, -0.1, 0.05), at(side * 1.85, -0.35, 0.0)], r(0.24, 0.3, 0.1), 0.08, flat=(1, 1, 1.4))
        # A horn that curls round the ear.
        curl = [at(side * (0.72 + 0.12 * t), 0.35 - 0.62 * np.cos(t * 1.5 + 2.6), 0.35 - 0.62 * np.sin(t * 1.5 + 2.6)) for t in np.linspace(0, 3, 12)]
        clay.rod(curl, np.linspace(0.27, 0.1, 12) * size, 0.05, inner=0.03)
    clay.press(at(-0.8, -1.2, 1.7), at(0.8, 0.2, 3.2), lambda X, Y, Z: -0.06 * size * ridge((Y - y) / size + 0.72 + 0.12 * np.abs(X / size), 0.045))
    clay.rod([at(0, -1.0, 2.2), at(0, -1.7, 1.9)], r(0.24, 0.18), 0.1)


# Long horns that lie flat and twist, as the oldest kind of Egyptian sheep had.
def level_horns(clay, y, z, reach):
    for side in BOTH:
        points = [(side * reach * t, y + 0.2 * np.sin(t * 9), z + 0.2 * np.cos(t * 9) - 0.2) for t in np.linspace(0.02, 1, 14)]
        clay.rod(points, np.linspace(0.32, 0.1, 14), 0.06, inner=0.04)


def heryshef(clay):
    legs(clay)
    mans_body(clay)
    kilt(clay)
    straight_arms(clay)
    wig(clay, 17.1, 1.5, 0.05, 12.7, 0.95)
    ram_head(clay, 15.9, 0.35, 0.92)
    level_horns(clay, 17.25, 0.1, 2.5)
    white_crown(clay, 17.0, 0.8, -0.85, 0.85, 4.3, 0.35)
    side_plumes(clay, 0.72, 17.3, 3.7, 0.0, 0.3)
    clay.ball((0, 21.45, -0.35), 0.42, 0.1)


def khnum(clay):
    # Seated on a plain block with a low back.
    slab(clay, (0, 0.35, 1.6), (1.85, 0.35, 3.9), 0.05)
    slab(clay, (0, 3.0, 0.1), (1.85, 2.6, 1.95), 0.05)
    slab(clay, (0, 6.7, -1.55), (1.55, 1.4, 0.35), 0.05)
    clay.lathe(
        [
            [5.2, 0, 1.75, -1.35, 1.4],
            [6.6, 0, 1.6, -1.25, 1.2],
            [7.8, 0, 1.35, -1.1, 1.0],
            [9.4, 0, 1.75, -1.25, 1.15],
            [10.6, 0, 2.05, -1.25, 1.05],
            [11.3, 0, 1.7, -1.05, 0.7],
            [11.7, 0, 0.7, -0.7, 0.4],
        ],
        0.1,
        power=2.25,
    )
    clay.rod([(0, 11.2, -0.1), (0, 13.0, 0.1)], [0.85, 0.75], 0.4)
    for side in BOTH:
        clay.ball((side * 0.85, 9.9, 0.75), (0.85, 0.6, 0.5), 0.4)
        # Arms, down to hands that lie flat on his knees.
        clay.ball((side * 2.2, 10.75, -0.15), (0.6, 0.65, 0.65), 0.45)
        clay.rod([(side * 2.25, 10.7, -0.15), (side * 2.5, 9.0, -0.25), (side * 2.3, 7.5, 0.0), (side * 1.75, 7.15, 1.4), (side * 1.25, 7.2, 2.5)], [0.58, 0.5, 0.46, 0.38, 0.28], 0.2, bend=True)
        clay.rod([(side * 1.15, 7.15, 2.5), (side * 1.05, 7.1, 3.5)], [0.36, 0.3], 0.12, flat=(0.8, 1.6, 1))
        for finger in range(4):
            across = side * 1.05 + (finger - 1.5) * 0.19
            clay.rod([(across, 7.05, 3.3), (across, 6.85, 4.2)], [0.13, 0.1], 0.04)
        # Thighs, knees, shins and feet.
        clay.rod([(side * 0.95, 6.0, 0.4), (side * 0.95, 6.0, 3.6)], [1.05, 0.82], 0.3)
        clay.ball((side * 0.95, 5.95, 3.75), (0.72, 0.85, 0.75), 0.25)
        clay.rod([(side * 0.95, 5.6, 3.8), (side * 0.95, 3.6, 3.65), (side * 0.92, 1.5, 3.4)], [0.72, 0.66, 0.42], 0.2, bend=True)
        clay.rod([(side * 0.92, 1.25, 3.3), (side * 0.95, 1.0, 5.1)], [0.5, 0.38], 0.2)
        for toe in range(5):
            across = side * (0.62 + toe * 0.17)
            clay.rod([(across, 0.95, 4.9), (across, 0.85, 5.75 - toe * 0.14)], [0.14, 0.11], 0.04)

    def pleats(x, y, z):
        return -0.045 * ridge(np.mod(x * 3.3, 1) - 0.5, 0.12) * smooth_step(1.0, 1.4, z) * smooth_step(5.9, 6.2, y)

    clay.press((-1.8, 5.8, 1.0), (1.8, 7.6, 3.9), pleats)
    clay.press((-1.9, 7.3, -1.4), (1.9, 8.0, 1.6), lambda x, y, z: 0.07 * smooth_step(0.2, 0.15, np.abs(y - 7.65)))
    wig(clay, 15.3, 1.72, 0.0, 9.6, 1.15)
    ram_head(clay, 13.9, 0.35, 1.05)
    level_horns(clay, 15.45, 0.1, 2.9)
    # The sun, thin from front to back.
    clay.ball((0, 17.9, 0.05), (2.25, 2.25, 0.5), 0.05)
    cobra(clay, 15.9, 0.35, 1.15)


# ---- Neith ----


def neith(clay):
    # A long, close dress down to the ankles, with her left foot forward.
    clay.lathe(
        [
            [1.1, 0.0, 0.95, -1.0, 1.5],
            [2.4, 0.0, 0.98, -1.05, 1.42],
            [4.2, 0.0, 1.15, -1.1, 1.3],
            [5.6, 0.0, 1.2, -1.0, 1.2],
            [7.2, 0.0, 1.45, -1.05, 1.05],
            [8.6, 0.0, 1.55, -1.15, 0.9],
            [10.0, 0.0, 1.12, -0.75, 0.78],
            [10.9, 0.0, 1.08, -0.72, 0.8],
            [12.0, 0.0, 1.28, -0.85, 0.85],
            [13.1, 0.0, 1.5, -0.85, 0.75],
            [13.7, 0.0, 1.15, -0.7, 0.45],
            [14.1, 0.0, 0.45, -0.45, 0.25],
        ],
        power=2.15,
    )
    for side, z in ((-1, -0.45), (1, 0.75)):
        clay.rod([(side * 0.42, 1.5, z), (side * 0.42, 0.55, z)], [0.4, 0.32], 0.15)
        clay.rod([(side * 0.42, 0.45, z - 0.1), (side * 0.44, 0.24, z + 1.55)], [0.36, 0.24], 0.15, flat=(0.95, 1, 1))
        for toe in range(5):
            across = side * (0.2 + toe * 0.13)
            clay.rod([(across, 0.22, z + 1.35), (across, 0.13, z + 1.95 - toe * 0.1)], [0.11, 0.09], 0.03)
        clay.ball((side * 0.4, 5.6, z * 0.4 + 0.45), (0.5, 0.9, 0.45), 0.7)
    for side in BOTH:
        clay.ball((side * 0.62, 12.35, 0.72), (0.48, 0.5, 0.36), 0.35)
        clay.ball((side * 0.55, 8.7, -0.75), (0.7, 0.8, 0.55), 0.45)
        clay.ball((side * 1.55, 13.0, -0.12), (0.42, 0.46, 0.46), 0.4)
    clay.rod([(0, 13.6, -0.1), (0, 15.0, 0.04)], [0.52, 0.47], 0.4)
    # Her right arm hangs, and her left is held out with a papyrus staff in the hand.
    clay.rod([(-1.62, 12.95, -0.12), (-1.75, 11.0, -0.02), (-1.7, 9.9, 0.1), (-1.65, 8.0, 0.35)], [0.36, 0.29, 0.28, 0.2], 0.2, bend=True)
    clay.rod([(-1.65, 7.95, 0.36), (-1.65, 7.3, 0.45)], [0.24, 0.27], 0.1, flat=(1.2, 1, 0.8))
    for finger in range(4):
        clay.rod([(-1.82, 7.4, 0.16 + finger * 0.18), (-1.55, 7.05, 0.16 + finger * 0.18)], 0.1, 0.04)
    clay.rod([(1.62, 12.95, -0.12), (1.78, 11.4, 0.0), (1.72, 10.5, 0.25), (1.6, 10.9, 1.4), (1.5, 11.2, 2.45)], [0.36, 0.31, 0.3, 0.27, 0.19], 0.15, bend=True)
    clay.ball((1.48, 11.3, 2.8), (0.28, 0.32, 0.32), 0.12)
    for finger in range(4):
        level = 11.52 - finger * 0.16
        clay.rod([(1.7, level, 2.85), (1.5, level, 3.12), (1.27, level, 2.85)], 0.09, 0.03)
    clay.rod([(1.48, 0.05, 2.85), (1.48, 12.2, 2.85)], 0.12, 0.03)
    clay.rod([(1.48, 12.0, 2.85), (1.48, 12.6, 2.85), (1.48, 13.1, 2.85)], [0.13, 0.24, 0.42], 0.05)
    clay.press((-1.7, 11.6, -0.6), (1.7, 14.3, 1.3), lambda x, y, z: collar_rings(y + 0.2 * x * x, 13.75) * 0.45 * smooth_step(0, 0.3, z))
    clay.press((-1.6, 1.0, -1.4), (1.6, 1.5, 1.8), lambda x, y, z: 0.05 * smooth_step(0.12, 0.08, np.abs(y - 1.22)))
    mans_face(clay, 15.55, 0.93, 0.0)
    # The red crown of the north: flat in front, tall behind, with its long curl.
    clay.lathe([[15.55, 0, 0.82, -1.05, 0.62], [16.1, 0, 0.92, -1.2, 0.95], [17.4, 0, 1.18, -1.45, 1.2]], 0.03)
    clay.rod([(0, 16.6, -1.05), (0, 18.6, -1.35), (0, 20.2, -1.6)], [0.42, 0.34, 0.27], 0.12, flat=(0.75, 1, 1.1))
    clay.rod([(0, 17.2, -0.7), (0, 18.4, 0.3), (0, 19.2, 1.0), (0, 19.55, 1.6), (0, 19.2, 1.95), (0, 18.85, 1.65), (0, 19.05, 1.4)], [0.13, 0.12, 0.11, 0.11, 0.1, 0.09, 0.07], 0.03, bend=True)


# Each god: how to shape it, the box it fits in, then where the neck is: x, height, z, how wide and how it slopes to the
# front. `size` is how big it is in the game, and `middle` is what stands over the middle of the plinth.
GODS = {
    "bub": dict(make=bastet, low=(-4.9, -0.1, -9.5), high=(4.9, 21.2, 8.0), neck=(14.4, 2.9, 2.4), size=0.054, middle=-1.95),
    "mem": dict(make=ptah, low=(-4.0, -0.1, -2.7), high=(4.0, 20.6, 3.4), neck=(16.2, 0.0, 1.3), size=0.076, middle=0.2),
    "her": dict(make=heryshef, low=(-3.1, -0.1, -2.3), high=(3.1, 22.3, 5.2), neck=(14.5, 0.0, 1.9), size=0.077, middle=1.75),
    "hrm": dict(make=thoth, low=(-2.9, -0.1, -2.2), high=(2.9, 18.0, 5.7), neck=(14.7, 0.0, 1.9), size=0.086, middle=1.75),
    "sai": dict(make=neith, low=(-2.5, -0.1, -2.3), high=(2.5, 21.0, 3.7), neck=(14.5, 0.0, 1.0), size=0.08, middle=0.6),
    "abd": dict(make=osiris, low=(-4.0, -0.1, -2.9), high=(4.0, 23.4, 3.0), neck=(15.75, 0.0, 1.2), size=0.071, middle=0.2),
    "edf": dict(make=horus, low=(-3.4, -0.1, -9.2), high=(3.4, 20.8, 4.6), neck=(11.2, 1.0, 2.1), size=0.064, middle=-3.1),
    "ele": dict(make=khnum, low=(-3.5, -0.1, -2.6), high=(3.5, 20.7, 6.0), neck=(12.2, 0.0, 1.9), size=0.077, middle=1.4),
}


# Where somebody hacked through the neck. Each blow left a face of its own, and two went deep.
def hacked_height(x, z, height, middle, wide, seed):
    dice = np.random.default_rng(seed)
    near = top = None
    for _ in range(15):
        cx, cz = dice.uniform(-wide, wide), middle + dice.uniform(-wide, wide)
        rise, tilt_x, tilt_z = dice.uniform(-0.3, 0.3), dice.uniform(-0.8, 0.8), dice.uniform(-0.8, 0.8)
        far = (x - cx) ** 2 + (z - cz) ** 2
        plane = height + rise * wide + tilt_x * (x - cx) + tilt_z * (z - cz)
        top = plane if near is None else np.where(far < near, plane, top)
        near = far if near is None else np.minimum(near, far)
    return np.clip(top - 0.2 * x, height - 0.45 * wide, height + 0.55 * wide)


def make(name):
    god = GODS[name]
    low, high = np.array(god["low"]), np.array(god["high"])
    height, middle, wide = god["neck"]
    figure = Clay(low, high, (high - low).max() / 420)
    god["make"](figure)
    cut, x, y, z = figure.part(low, (high[0], 0.3, high[2]))
    figure.d[cut] = np.maximum(figure.d[cut], -y)
    whole = figure.d.copy()
    _, x, y, z = figure.part(low, high)
    figure.d = np.maximum(figure.d, (y - hacked_height(x, z, height, middle, wide, len(name) + ord(name[0]))) * 0.7)
    # What the hammers took. While the god is whole it covers the break, and thins out to nothing at its lower edge.
    edge = height - 0.45 * wide - 0.09
    base = np.array([low[0], edge - 0.3, low[2]])
    head = Clay(base, high, (high - base).max() / 300)
    god["make"](head)
    _, x, y, z = head.part(base, high)
    thickness = 0.02 - 0.035 * np.clip((edge + 0.1 - y) / 0.1, 0, 1)
    head.d = np.maximum(head.d - thickness, edge - y)
    lumps = [cast(figure, 5200), cast(head, 4800)]
    lumps[0], broken = broken_last(lumps[0], figure, whole, edge - 0.2)
    points, normals, shade, faces = together(lumps)
    least, scale = points.min(0), (points.max(0) - points.min(0)).max() / 65535
    text = lambda array: base64.b64encode(array.tobytes()).decode()
    return name, dict(
        p=text(np.round((points - least) / scale).astype("<u2")),
        n=text(np.round(normals * 127).astype("i1")),
        c=text(np.round(shade * 255).astype("u1")),
        i=text(faces.astype("<u2")),
        lo=[round(float(v), 4) for v in least],
        s=round(float(scale), 8),
        broken=broken * 3,
        head=len(lumps[0][3]) * 3,
        size=god["size"],
        middle=god["middle"],
    )


if __name__ == "__main__":
    path = Path(__file__).parents[2] / "src/assets/gods-model.js"
    names = sys.argv[1:] or list(GODS)
    made = {}
    if path.exists():
        made = json.loads(path.read_text().split("export const GODS_MODEL = ", 1)[1].rstrip().rstrip(";"))
    with Pool(3) as pool:
        made.update(pool.imap_unordered(make, names))
    path.write_text(
        "// Eight golden gods, packed as text. Made by tools/statues/gods.py, and not meant to be edited by hand.\n"
        "// `broken` is where the broken neck starts in the list of triangles, and `head` is where the head starts.\n\n"
        "export const GODS_MODEL = " + json.dumps({name: made[name] for name in GODS if name in made}, indent=1) + ";\n"
    )
    print(f"{', '.join(names)} made. {path.stat().st_size // 1000} KB in all.")
