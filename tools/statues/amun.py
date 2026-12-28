"""Sculpts the golden Amun of Thebes after a real statue, and packs it for the game.

The real one: Statuette of Amun, gold, about 945-721 BC, Metropolitan Museum of Art 26.7.1412, public domain.
https://www.metmuseum.org/art/collection/search/544874

Every measurement below was read off the museum's front, back and side photographs. One unit is one centimetre of the
real statue. x is the god's left, y is up and z is forwards. Two things that broke off long ago are put back: the two
tall plumes on the crown, and the toes of the left foot.

    pip install numpy scipy scikit-image fast-simplification
    python3 tools/statues/amun.py             writes src/assets/amun-model.js
"""
import base64
from pathlib import Path

import numpy as np

def smooth_step(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def smooth_min(one, other, blend):
    if blend <= 0:
        return np.minimum(one, other)
    h = np.maximum(blend - np.abs(one - other), 0) / blend
    return np.minimum(one, other) - h * h * blend * 0.25


class Clay:
    """A lump of clay, kept as the distance from every point of a grid to its surface. Less than nought is inside."""

    def __init__(self, low, high, step):
        self.low, self.high, self.step = np.array(low), np.array(high), step
        self.size = np.ceil((self.high - self.low) / step).astype(int)
        self.axes = [self.low[i] + step * np.arange(self.size[i]) for i in range(3)]
        self.d = np.full(self.size, 1.0, np.float32)

    def part(self, low, high):
        cut = []
        for i in range(3):
            a = int(np.clip(np.floor((low[i] - self.low[i]) / self.step), 0, self.size[i]))
            b = int(np.clip(np.ceil((high[i] - self.low[i]) / self.step) + 1, 0, self.size[i]))
            cut.append(slice(a, b))
        x = self.axes[0][cut[0]][:, None, None].astype(np.float32)
        y = self.axes[1][cut[1]][None, :, None].astype(np.float32)
        z = self.axes[2][cut[2]][None, None, :].astype(np.float32)
        return tuple(cut), x, y, z

    def add(self, low, high, distance, blend=0.0):
        room = blend * 2 + 0.9  # enough for whatever is blended on to it later
        cut, x, y, z = self.part(np.array(low) - room, np.array(high) + room)
        self.d[cut] = smooth_min(self.d[cut], distance(x, y, z), blend)

    def carve(self, low, high, distance, blend=0.0):
        cut, x, y, z = self.part(np.array(low) - 0.1, np.array(high) + 0.1)
        self.d[cut] = -smooth_min(-self.d[cut], distance(x, y, z), blend)

    # Pushes the surface out (or in, when it is less than nought) by however much `height` says.
    def press(self, low, high, height):
        cut, x, y, z = self.part(low, high)
        self.d[cut] = self.d[cut] - height(x, y, z)

    def ball(self, centre, radii, blend=0.0, carve=False):
        c, r = np.array(centre, float), np.array(radii, float) * np.ones(3)

        def distance(x, y, z):
            k0 = np.sqrt(((x - c[0]) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + ((z - c[2]) / r[2]) ** 2)
            return (k0 - 1) * r.min()

        (self.carve if carve else self.add)(c - r, c + r, distance, blend)

    # A rod through several points, with its own thickness at each. `flat` squashes it along x, y or z, and `bend`
    # rounds its corners.
    def rod(self, points, radii, blend=0.0, flat=(1, 1, 1), inner=0.0, bend=False):
        pts = np.array(points, float)
        rad = np.array(radii, float) * np.ones(len(pts))
        if bend:
            pts, rad = bent(pts, rad)
        f = np.array(flat, float)
        reach = rad.max() / f.min()

        def distance(x, y, z):
            best = None
            for i in range(len(pts) - 1):
                a, b = pts[i] * f, pts[i + 1] * f
                ab = b - a
                px, py, pz = x * f[0] - a[0], y * f[1] - a[1], z * f[2] - a[2]
                t = np.clip((px * ab[0] + py * ab[1] + pz * ab[2]) / (ab @ ab), 0, 1)
                d = np.sqrt((px - t * ab[0]) ** 2 + (py - t * ab[1]) ** 2 + (pz - t * ab[2]) ** 2)
                d = d - (rad[i] + (rad[i + 1] - rad[i]) * t)
                best = d if best is None else smooth_min(best, d, inner)
            return best

        self.add(pts.min(0) - reach, pts.max(0) + reach, distance, blend)

    # A shape with an oval cross-section all the way up. Rows: y, middle x, half the width, back z, front z.
    def lathe(self, rows, blend=0.0, power=2.0, keep=None):
        t = np.array(rows, float)

        def distance(x, y, z):
            return oval(t, x, y, z, power, keep)

        low = [(t[:, 1] - t[:, 2]).min(), t[0, 0], t[:, 3].min()]
        high = [(t[:, 1] + t[:, 2]).max(), t[-1, 0], t[:, 4].max()]
        self.add(low, high, distance, blend)


def curve(rows, column, y):
    from scipy.interpolate import PchipInterpolator

    return PchipInterpolator(rows[:, 0], rows[:, column])(np.clip(y, rows[0, 0], rows[-1, 0])).astype(np.float32)


# The same line with softer corners and an even change in thickness.
def bent(pts, rad, steps=6):
    from scipy.interpolate import PchipInterpolator

    along = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])
    fine = np.unique(np.concatenate([np.linspace(a, b, steps + 1) for a, b in zip(along, along[1:])]))
    return PchipInterpolator(along, pts)(fine), PchipInterpolator(along, rad)(fine)


def oval(rows, x, y, z, power=2.0, keep=None):
    cx, half, back, front = (curve(rows, i, y) for i in (1, 2, 3, 4))
    depth = (front - back) / 2
    u, v = np.abs(x - cx) / half, np.abs(z - (front + back) / 2) / depth
    d = ((u**power + v**power) ** (1 / power) - 1) * np.minimum(half, depth)
    d = np.maximum(d, np.maximum(rows[0, 0] - y, y - rows[-1, 0]))
    return d if keep is None else np.maximum(d, keep(x, y, z))


# How far (x, y) is from a line drawn through some points, as seen from one side.
def from_line(x, y, points):
    pts = np.array(points, float)
    best = None
    for a, b in zip(pts[:-1], pts[1:]):
        ab = b - a
        t = np.clip(((x - a[0]) * ab[0] + (y - a[1]) * ab[1]) / (ab @ ab), 0, 1)
        d = np.hypot(x - a[0] - t * ab[0], y - a[1] - t * ab[1])
        best = d if best is None else np.minimum(best, d)
    return best


def ridge(distance, width):
    return np.exp(-((distance / width) ** 2))


KILT = np.array(
    [
        # y, middle x, half width, back z, front z
        [6.22, 0.12, 1.12, -1.05, 1.98],
        [7.0, 0.1, 1.27, -0.98, 1.72],
        [8.0, 0.06, 1.42, -0.84, 1.36],
        [8.8, 0.03, 1.46, -0.86, 1.14],
        [9.4, 0.0, 1.38, -0.8, 0.98],
        [9.85, 0.0, 1.27, -0.67, 0.92],
    ]
)


def body(clay):
    clay.lathe(
        [
            [9.7, 0, 1.24, -0.66, 0.88],
            [10.6, 0, 1.12, -0.62, 0.86],
            [11.2, 0, 1.2, -0.7, 0.84],
            [12.0, 0, 1.35, -0.9, 0.88],
            [12.8, 0, 1.55, -1.0, 0.9],
            [13.4, 0, 1.66, -0.98, 0.78],
            [13.85, 0, 1.36, -0.84, 0.54],
            [14.15, 0, 0.5, -0.5, 0.3],
        ],
        power=2.25,
    )
    # Neck, and the slope from it down to the shoulders.
    clay.rod([(0, 13.7, -0.12), (0, 15.0, 0.04)], [0.64, 0.56], 0.45)
    for side in (-1, 1):
        clay.rod([(side * 0.35, 14.02, -0.2), (side * 1.75, 13.3, -0.3)], [0.4, 0.42], 0.5)
        clay.ball((side * 0.74, 12.75, 0.52), (0.72, 0.52, 0.42), 0.4)
        clay.ball((side * 0.86, 12.6, 0.93), 0.06, 0.05)
        # Where the chest runs into the shoulder.
        clay.ball((side * 1.42, 13.22, 0.08), (0.45, 0.38, 0.4), 0.45)
        # Shoulder blades.
        clay.ball((side * 0.75, 12.9, -0.75), (0.5, 0.7, 0.3), 0.4)
    # The line down the middle of the back, the belly and the navel.
    clay.press(
        (-0.5, 10.4, -1.6),
        (0.5, 13.6, -0.3),
        lambda x, y, z: -0.06 * ridge(x, 0.17) * smooth_step(10.6, 11.4, y) * smooth_step(13.5, 12.6, y),
    )
    clay.ball((0, 10.75, 0.5), (0.72, 0.62, 0.42), 0.35)
    clay.ball((0, 10.62, 0.98), (0.1, 0.1, 0.16), 0.08, carve=True)


def arms(clay):
    # His left arm hangs down, and the ankh is in that hand.
    clay.ball((1.86, 13.12, -0.34), (0.46, 0.5, 0.52), 0.45)
    clay.rod(
        [(1.88, 13.1, -0.36), (1.93, 12.0, -0.2), (1.88, 10.6, 0.14), (1.9, 9.9, 0.32), (1.84, 8.1, 0.72)],
        [0.42, 0.37, 0.32, 0.34, 0.22],
        0.22,
        bend=True,
    )
    clay.rod([(1.84, 8.0, 0.74), (1.86, 7.2, 0.88)], [0.27, 0.3], 0.15, flat=(1.25, 1, 0.85))
    for finger in range(4):
        z = 0.56 + finger * 0.2
        clay.rod([(2.02, 7.15, z), (2.0, 6.86, z), (1.78, 6.84, z)], 0.115, 0.04)
    clay.rod([(1.68, 7.5, 1.12), (1.62, 7.0, 1.16), (1.66, 6.78, 1.06)], 0.11, 0.06)

    # His right arm is folded across him, and holds the curved sword.
    clay.ball((-1.86, 13.12, -0.34), (0.46, 0.5, 0.52), 0.45)
    clay.rod(
        [(-1.9, 13.1, -0.36), (-2.08, 12.0, -0.08), (-2.1, 10.85, 0.32)],
        [0.43, 0.39, 0.34],
        0.2,
        bend=True,
    )
    clay.rod(
        [(-2.12, 10.8, 0.36), (-1.5, 11.15, 0.8), (-0.36, 11.95, 1.24)],
        [0.36, 0.37, 0.24],
        0.12,
        bend=True,
    )
    clay.ball((-0.06, 12.12, 1.3), (0.38, 0.36, 0.26), 0.16)
    for finger in range(4):
        y = 12.38 - finger * 0.17
        clay.rod([(0.0, y, 1.55), (0.28, y, 1.52), (0.36, y, 1.3)], 0.1, 0.03)
    clay.rod([(-0.02, 12.45, 1.32), (0.2, 12.58, 1.34), (0.46, 12.66, 1.36)], [0.13, 0.11, 0.09], 0.05)


def legs(clay):
    # y, middle x, half width, back z, front z. The right leg stands, and the left one steps forwards.
    clay.lathe(
        [
            [0.35, -0.3, 0.34, -1.22, -0.3],
            [0.9, -0.3, 0.28, -1.17, -0.38],
            [1.5, -0.3, 0.29, -1.14, -0.33],
            [2.4, -0.33, 0.39, -1.22, -0.2],
            [3.5, -0.38, 0.48, -1.3, -0.12],
            [4.5, -0.4, 0.5, -1.18, -0.08],
            [5.3, -0.4, 0.46, -1.08, 0.0],
            [5.9, -0.4, 0.5, -1.06, 0.06],
            [6.6, -0.38, 0.5, -0.85, 0.1],
        ],
        0.12,
    )
    clay.lathe(
        [
            [0.35, 0.42, 0.34, 2.03, 2.9],
            [0.9, 0.44, 0.28, 1.98, 2.74],
            [1.5, 0.46, 0.29, 1.86, 2.62],
            [2.4, 0.52, 0.39, 1.52, 2.5],
            [3.5, 0.6, 0.48, 1.2, 2.33],
            [4.5, 0.66, 0.5, 1.05, 2.16],
            [5.3, 0.68, 0.47, 0.92, 2.05],
            [5.9, 0.68, 0.5, 0.78, 1.94],
            [6.6, 0.6, 0.45, 0.55, 1.6],
        ],
        0.12,
    )
    for x, z in ((-0.4, -0.02), (0.69, 1.96)):
        clay.ball((x, 5.55, z - 0.08), (0.27, 0.34, 0.2), 0.2)
    for x, ankle, turn in ((-0.3, -0.75, -0.16), (0.42, 2.45, 0.1)):
        foot(clay, x, ankle, turn)


def foot(clay, x, ankle, turn):
    outside = -1 if x < 0 else 1
    at = lambda across, y, along: (x + across * outside + turn * along, y, ankle + along)
    clay.ball(at(0, 0.36, -0.1), (0.35, 0.42, 0.42), 0.15)
    clay.rod([at(0, 0.85, 0.1), at(-0.05, 0.5, 0.95), at(-0.06, 0.26, 1.7)], [0.36, 0.33, 0.22], 0.25, inner=0.2)
    clay.rod([at(0.12, 0.2, 0.0), at(0.24, 0.2, 1.5)], [0.28, 0.24], 0.2)
    for toe, (across, start, end, thick) in enumerate(
        [(-0.27, 1.5, 2.3, 0.15), (-0.03, 1.55, 2.28, 0.12), (0.17, 1.5, 2.16, 0.115), (0.35, 1.42, 2.0, 0.11), (0.5, 1.3, 1.82, 0.105)]
    ):
        clay.rod([at(across, 0.26, start), at(across, 0.13, end)], [thick + 0.02, thick], 0.05)
        clay.press(
            np.array(at(across, 0.1, end)) - 0.16,
            np.array(at(across, 0.3, end)) + 0.12,
            lambda X, Y, Z, c=at(across, 0.2, end): -0.02 * ridge(np.hypot(X - c[0], Z - c[2] - 0.02) - 0.07, 0.025) * (Y > 0.15),
        )


def kilt(clay):
    clay.lathe(KILT, 0.0, power=2.15)
    middle = lambda y: (curve(KILT, 3, y) + curve(KILT, 4, y)) / 2
    lap = [(-0.85, 9.7), (-0.72, 8.9), (-0.4, 8.05), (-0.18, 7.62), (0.25, 7.0), (0.98, 6.2)]
    under = [(-0.18, 7.62), (-0.45, 7.1), (-0.85, 6.4)]

    def pleats(x, y, z):
        half, back, front = curve(KILT, 2, y), curve(KILT, 3, y), curve(KILT, 4, y)
        around = np.arctan2((x - curve(KILT, 1, y)) / half, (z - middle(y)) / ((front - back) / 2))
        folds = 0.024 * np.cos(around * 30) - 0.012
        ahead = smooth_step(-0.1, 0.25, z - middle(y))
        lap_y = np.interp(x, [p[0] for p in lap], [p[1] for p in lap])
        under_y = np.interp(x, [p[0] for p in under[::-1]], [p[1] for p in under[::-1]])
        # The plain corner of cloth that shows where the two sides cross.
        corner = smooth_step(0, 0.05, np.minimum(lap_y - y, y - 0) * (x > -0.18) + (under_y - y) * (x <= -0.18)) * ahead
        lines = np.minimum(from_line(x, y, lap), from_line(x, y, under))
        edge = -0.05 * ridge(lines, 0.035) * ahead
        hem = -0.035 * ridge(y - 6.42, 0.03) * (1 - corner)
        fade = smooth_step(9.72, 9.55, y) * smooth_step(6.4, 6.5, y)
        return folds * (1 - corner) * fade - 0.05 * corner + edge + hem

    clay.press((-1.8, 6.1, -1.4), (1.8, 9.75, 2.3), pleats)
    # The two sides of the seat.
    for side in (-1, 1):
        clay.ball((side * 0.55, 8.75, -0.42), (0.62, 0.72, 0.5), 0.3)

    belt = [[9.72, 0, 1.31, -0.72, 0.97], [10.1, 0, 1.27, -0.71, 0.97], [10.45, 0, 1.23, -0.7, 0.98]]
    clay.lathe(belt, 0.0, power=2.15)

    def belt_marks(x, y, z):
        around = np.arctan2(x / 1.27, (z - 0.13) / 0.84)
        place = np.mod(around / (2 * np.pi) * 14, 1) - 0.5
        rims = ridge(y - 9.8, 0.025) + ridge(y - 10.37, 0.025)
        inside = (np.abs(y - 10.08) < 0.2).astype(np.float32)
        bars = sum(ridge(np.abs(place) - at, 0.022) for at in (0.24, 0.32, 0.4))
        dots = ridge(np.hypot(place * 0.55, y - 10.08), 0.045)
        return -0.035 * np.maximum(rims, inside * np.maximum(bars, dots))

    clay.press((-1.6, 9.65, -1.1), (1.6, 10.5, 1.3), belt_marks)


def head(clay):
    clay.ball((0, 15.62, 0.18), (0.8, 1.0, 0.92), 0.1)
    clay.ball((0, 15.2, 0.5), (0.6, 0.56, 0.66), 0.28)
    clay.ball((0, 14.86, 0.92), (0.26, 0.2, 0.24), 0.22)
    # Cheeks and brow.
    for side in (-1, 1):
        clay.ball((side * 0.38, 15.45, 0.78), (0.3, 0.26, 0.26), 0.2)
    clay.ball((0, 16.05, 0.7), (0.62, 0.18, 0.36), 0.2)
    for side in (-1, 1):
        clay.ball((side * 0.34, 15.86, 1.2), (0.25, 0.13, 0.17), 0.14, carve=True)
        clay.ball((side * 0.335, 15.84, 0.9), (0.2, 0.115, 0.17), 0.03)
    # Nose.
    clay.rod([(0, 15.98, 1.06), (0, 15.52, 1.27)], [0.075, 0.105], 0.1)
    clay.ball((0, 15.45, 1.28), (0.105, 0.09, 0.13), 0.05)
    for side in (-1, 1):
        clay.ball((side * 0.115, 15.42, 1.16), (0.075, 0.07, 0.11), 0.05)
        clay.ball((side * 0.055, 15.355, 1.26), (0.03, 0.03, 0.06), 0.02, carve=True)
    # Mouth.
    clay.ball((0, 15.14, 0.98), (0.3, 0.2, 0.2), 0.14)
    clay.rod([(-0.22, 15.18, 1.1), (0, 15.22, 1.18), (0.22, 15.18, 1.1)], [0.035, 0.065, 0.035], 0.02)
    clay.rod([(-0.19, 15.1, 1.1), (0, 15.05, 1.16), (0.19, 15.1, 1.1)], [0.035, 0.075, 0.035], 0.02)
    clay.press(
        (-0.32, 15.0, 0.9),
        (0.32, 15.3, 1.4),
        lambda x, y, z: -0.04 * ridge(from_line(x, y, [(-0.25, 15.14), (0, 15.14), (0.25, 15.14)]), 0.018),
    )

    def eye_lines(x, y, z):
        x = np.abs(x)
        upper = [(0.12, 15.8), (0.22, 15.92), (0.35, 15.97), (0.48, 15.92), (0.58, 15.86), (0.8, 15.87)]
        lower = [(0.12, 15.8), (0.24, 15.75), (0.38, 15.74), (0.5, 15.79), (0.58, 15.83)]
        brow = [(0.1, 16.1), (0.25, 16.15), (0.45, 16.13), (0.62, 16.05), (0.82, 15.98)]
        return (
            0.035 * ridge(from_line(x, y, upper), 0.024)
            + 0.028 * ridge(from_line(x, y, lower), 0.02)
            + 0.035 * ridge(from_line(x, y, brow), 0.032)
        )

    clay.press((-0.86, 15.65, 0.35), (0.86, 16.25, 1.4), eye_lines)

    # Ears stand well out from the crown.
    for side in (-1, 1):
        clay.rod(
            [(side * 0.86, 15.2, 0.0), (side * 0.93, 15.1, -0.02), (side * 1.0, 15.5, -0.16), (side * 1.0, 15.78, -0.1), (side * 0.93, 15.86, 0.05), (side * 0.86, 15.66, 0.12)],
            [0.08, 0.09, 0.075, 0.075, 0.065, 0.05],
            0.04,
            inner=0.05,
        )
        clay.rod([(side * 0.88, 15.65, -0.02), (side * 0.9, 15.28, 0.02)], [0.11, 0.09], 0.05)


def crown_and_plumes(clay):
    rows = [
        [14.5, 0, 0.56, -0.56, 0.4],
        [15.0, 0, 0.74, -0.78, 0.7],
        [15.6, 0, 0.88, -1.1, 0.95],
        [16.1, 0, 0.95, -1.36, 1.1],
        [16.6, 0, 1.1, -1.6, 1.09],
        [17.12, 0, 1.3, -1.84, 1.1],
    ]

    def keep(x, y, z):
        # Its lower edge runs across the forehead and over the ears, then down behind them to the nape.
        front = np.maximum(16.2 - 0.32 * np.clip(0.95 - z, 0, 1.0) - y, -0.9 - z)
        behind = np.maximum(z - (-0.16 + (y - 15.2) * 0.12), 14.66 - y)
        top = y - (17.04 + 0.05 * (z - 0.0) + 0.07 * (1 - (x / 1.3) ** 2) * (1 - ((z + 0.37) / 1.47) ** 2))
        return np.maximum(np.minimum(front, behind), top)

    clay.lathe(rows, 0.0, keep=keep)

    # The plumes, side by side. Only their roots are left on the real one, right across the middle of the crown.
    def plume(side):
        def outline(x, y):
            up = y - 16.9
            half = 0.5 + 0.13 * smooth_step(0, 2.6, up)
            middle = side * (0.55 + 0.06 * smooth_step(0, 3, up))
            straight = np.abs(x - middle) - half
            tip = (np.sqrt(((x - middle) / half) ** 2 + (np.maximum(up - 4.15, 0) / 0.95) ** 2) - 1) * half
            return np.where(up > 4.15, tip, straight), middle, half, up

        def distance(x, y, z):
            edge, middle, half, up = outline(x, y)
            lean = -0.42 - 0.035 * up + 0.012 * up * up
            thick = np.abs(z - lean) - (0.17 - 0.012 * up)
            across = (x - middle) / half
            stem = 0.05 * ridge(across, 0.1)
            # Barbs, slanting up from the stem, and a smooth rim.
            barbs = 0.03 * ridge(np.mod(y - 0.35 * np.abs(across) * half, 0.24) - 0.12, 0.035)
            barbs = barbs * smooth_step(0.86, 0.78, np.abs(across)) * smooth_step(0.1, 0.2, np.abs(across))
            groove = 0.03 * ridge(np.abs(across) - 0.84, 0.045)
            thick = thick - stem + barbs + groove
            both = np.maximum(edge, thick)
            return np.maximum(both, -up)

        clay.add((side * 0.6 - 0.75, 16.9, -0.9), (side * 0.6 + 0.75, 22.1, 0.1), distance, 0.03)

    plume(-1)
    plume(1)


def beard(clay):
    path = [(0, 14.8, 1.08), (0, 14.3, 1.2), (0, 13.8, 1.36), (0, 13.5, 1.52), (0, 13.32, 1.78)]
    clay.rod(path, [0.15, 0.155, 0.145, 0.13, 0.085], 0.04, bend=True)
    clay.press(
        (-0.3, 13.75, 0.8),
        (0.3, 14.7, 1.7),
        lambda x, y, z: 0.022 * np.cos((y - np.abs(x) * 1.1) / 0.13 * 2 * np.pi) - 0.01,
    )


def things_in_his_hands(clay):
    # The sword: grip, a flower where the blade starts, then the blade curving up on to his shoulder.
    clay.rod([(0.14, 11.55, 1.38), (0.12, 11.68, 1.37)], [0.12, 0.07], 0.03)
    clay.rod([(0.13, 11.6, 1.38), (0.02, 12.9, 1.3), (-0.03, 13.35, 1.08)], [0.075, 0.08, 0.075], 0.02)
    clay.ball((-0.01, 13.05, 1.24), (0.17, 0.12, 0.12), 0.04)
    blade = [(-0.03, 13.42, 1.04), (-0.32, 13.52, 0.98), (-0.7, 13.36, 0.92), (-1.05, 13.52, 0.72), (-1.38, 13.92, 0.42), (-1.55, 14.42, 0.16)]
    pts, wide = bent(np.array(blade), np.array([0.07, 0.09, 0.25, 0.24, 0.2, 0.17]))

    def sword(x, y, z):
        best = depth = None
        for a, b, wa, wb in zip(pts[:-1], pts[1:], wide[:-1], wide[1:]):
            ab = b - a
            t = np.clip(((x - a[0]) * ab[0] + (y - a[1]) * ab[1]) / (ab[:2] @ ab[:2]), 0, 1)
            d = np.hypot(x - a[0] - t * ab[0], y - a[1] - t * ab[1]) - (wa + (wb - wa) * t)
            nearer = np.full(d.shape, True) if best is None else d < best
            depth = np.where(nearer, a[2] + ab[2] * t, 0 if depth is None else depth)
            best = d if best is None else np.minimum(best, d)
        # Sharp along the outside, with a rib along the back of it.
        flat = np.abs(z - depth) - 0.1 - 0.04 * ridge(best + 0.07, 0.03)
        return np.maximum(np.maximum(best, flat), y - 14.42 - 0.3 * (x + 1.55))

    clay.add((-1.9, 13.0, -0.2), (0.1, 14.7, 1.2), sword)

    # The ankh, seen from his side.
    around = [(1.84, 6.0 + 0.62 * (1 - np.cos(a)) * 1.0, 0.87 + 0.5 * np.sin(a) * (0.35 + 0.65 * np.sin(a / 2))) for a in np.linspace(0, 2 * np.pi, 21)]
    clay.rod(around, 0.095, 0.0, flat=(1, 1, 1))
    slab = lambda c, h: clay.add(
        np.array(c) - h,
        np.array(c) + h,
        lambda x, y, z: np.maximum(np.maximum(np.abs(x - c[0]) - h[0], np.abs(y - c[1]) - h[1]), np.abs(z - c[2]) - h[2]),
        0.03,
    )
    slab((1.84, 5.9, 0.87), np.array([0.1, 0.1, 0.56]))
    slab((1.84, 5.4, 0.87), np.array([0.09, 0.5, 0.12]))
    clay.ball((1.84, 5.92, 0.87), 0.15, 0.02)


# Where somebody has hacked at his neck: how high the stone still stands there. Each blow left a face of its own.
def hacked_height(x, z):
    dice = np.random.default_rng(7)
    near, height = None, None
    for _ in range(15):
        cx, cz = dice.uniform(-0.85, 0.85), dice.uniform(-0.95, 0.75)
        top, tilt_x, tilt_z = dice.uniform(14.3, 14.8), dice.uniform(-0.9, 0.9), dice.uniform(-0.9, 0.9)
        far = (x - cx) ** 2 + (z - cz) ** 2
        plane = top + tilt_x * (x - cx) + tilt_z * (z - cz)
        height = plane if near is None else np.where(far < near, plane, height)
        near = far if near is None else np.minimum(near, far)
    # It was struck mostly from his left, and two blows went deep.
    height = height - 0.28 * x
    for (ax, az), (bx, bz), deep in (((0.2, 1.0), (1.3, -0.5), 0.55), ((-1.2, 0.1), (0.1, 0.9), 0.4)):
        length = np.hypot(bx - ax, bz - az)
        off = np.abs((x - ax) * (bz - az) - (z - az) * (bx - ax)) / length
        height = height - np.maximum(0, deep - off * 1.7)
    return np.clip(height, 13.92, 15.0)


# The god in three lumps, so that his face gets the finest clay: (clay, how many triangles it may have).
def sculpt():
    figure = Clay((-3.1, -0.12, -2.0), (3.1, 15.2, 5.2), 0.03)
    legs(figure)
    body(figure)
    kilt(figure)
    arms(figure)
    things_in_his_hands(figure)
    cut, x, y, z = figure.part(figure.low, (figure.high[0], 0.3, figure.high[2]))
    figure.d[cut] = np.maximum(figure.d[cut], -y)
    # Under the head there is a broken neck, which only shows once the head is gone.
    whole = figure.d.copy()
    cut, x, y, z = figure.part((-1.5, 13.7, -1.6), (1.5, 15.2, 1.3))
    figure.d[cut] = np.maximum(figure.d[cut], (y - hacked_height(x, z)) * 0.7)
    face = Clay((-1.3, 13.1, -1.2), (1.3, 17.0, 2.1), 0.016)
    head(face)
    beard(face)
    # The head comes with a thin skin of neck and shoulder, which hides the break while he is whole.
    skin = Clay(face.low, face.high, face.step)
    body(skin)
    cut, x, y, z = skin.part(skin.low, skin.high)
    # It thins out to nothing across his collar, so that no edge shows while he is whole.
    thickness = 0.014 - 0.03 * np.clip((13.93 - y) / 0.09, 0, 1)
    face.d = np.minimum(face.d, np.maximum(skin.d - thickness, 13.84 - y))
    crown = Clay((-1.6, 14.4, -2.1), (1.6, 22.3, 1.4), 0.025)
    crown_and_plumes(crown)
    return [(figure, 10500), (face, 7500), (crown, 4500)], whole


# Turns the clay into a mesh light enough for a phone, which still catches the light like the fine one.
def cast(clay, triangles):
    import fast_simplification
    from scipy.ndimage import gaussian_filter, map_coordinates
    from skimage.measure import marching_cubes

    d, step = clay.d, clay.step
    points, faces, _, _ = marching_cubes(d, 0.0)
    points = points.astype(np.float32)
    while len(faces) > triangles * 1.02:
        before = len(faces)
        points, faces = fast_simplification.simplify(points, faces, target_count=max(triangles, before // 3), agg=3)
        if len(faces) > before * 0.98:
            points, faces = fast_simplification.simplify(points, faces, target_count=triangles, agg=9)
            break
    at = lambda grid, where: map_coordinates(grid, where.T, order=1, mode="nearest")
    slopes = np.gradient(gaussian_filter(np.clip(d, -10 * step, 10 * step), 0.8))

    def facing(where):
        n = np.stack([at(g, where) for g in slopes], -1)
        return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)

    corners = points[faces]
    flat = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    if (flat * facing(corners.mean(1))).sum() < 0:
        faces, corners = faces[:, ::-1], corners[:, ::-1]
    # A corner on a sharp edge faces two ways, so each triangle looks up its own side of the edge.
    inwards = corners.mean(1, keepdims=True) - corners
    away = np.linalg.norm(inwards, axis=2, keepdims=True) + 1e-9
    near = (corners + inwards * np.minimum(0.5, 3 / away)).reshape(-1, 3)
    own, shared = facing(near), facing(points)[faces.ravel()]
    normals = np.where((own * shared).sum(1, keepdims=True) > 0.88, shared, own)
    # Old dirt stays in the folds: the more gold there is around a point, the darker it is.
    solid = (d < 0).astype(np.float32)
    fine = at(gaussian_filter(solid, 0.07 / step), points)
    shade = 1 - np.clip((fine - 0.5) * 2.6, 0, 0.75)
    table = np.concatenate(
        [corners.reshape(-1, 3) * step + clay.low, np.round(normals * 24) / 24, shade[faces.ravel()][:, None]], 1
    )
    table, faces = np.unique(np.round(table, 4), axis=0, return_inverse=True)
    lengths = np.linalg.norm(table[:, 3:6], axis=1, keepdims=True)
    return table[:, :3], table[:, 3:6] / lengths, table[:, 6], faces.reshape(-1, 3)


# Puts the triangles on the broken stone last, and says where they start. They lie inside what was once the whole god.
def broken_last(mesh, clay, whole):
    from scipy.ndimage import map_coordinates

    points, normals, shade, faces = mesh
    middles = (points[faces].mean(1) - clay.low) / clay.step
    broken = (map_coordinates(whole, middles.T, order=1) < -0.035) & (points[faces].mean(1)[:, 1] > 13.7)
    return (points, normals, shade, np.concatenate([faces[~broken], faces[broken]])), int((~broken).sum())


# Several meshes as one.
def together(meshes):
    before = np.cumsum([0] + [len(mesh[0]) for mesh in meshes])
    columns = [np.concatenate([mesh[i] for mesh in meshes]) for i in range(3)]
    return *columns, np.concatenate([mesh[3] + start for mesh, start in zip(meshes, before)])


def pack(points, normals, shade, faces, broken, head, path):
    low, size = points.min(0), (points.max(0) - points.min(0)).max() / 65535
    assert len(points) < 65536
    text = lambda array: base64.b64encode(array.tobytes()).decode()
    path.write_text(
        "// The golden Amun, packed as text. Made by tools/statues/amun.py, and not meant to be edited by hand.\n\n"
        "export const AMUN_MODEL = {\n"
        f'  p: "{text(np.round((points - low) / size).astype("<u2"))}",\n'
        f'  n: "{text(np.round(normals * 127).astype("i1"))}",\n'
        f'  c: "{text(np.round(shade * 255).astype("u1"))}",\n'
        f'  i: "{text(faces.astype("<u2"))}",\n'
        f"  lo: [{', '.join(f'{v:.4f}' for v in low)}],\n"
        f"  s: {size:.8f},\n"
        f"  // Where the broken neck starts in the list of triangles.\n  broken: {broken * 3},\n"
        f"  // Where the head starts in the list of triangles, so that it can be knocked off.\n  head: {head * 3},\n"
        "};\n"
    )
    print(f"{len(points)} points, {len(faces)} triangles, {path.stat().st_size // 1000} KB")


if __name__ == "__main__":
    clays, whole = sculpt()
    lumps = [cast(*clay) for clay in clays]
    lumps[0], broken = broken_last(lumps[0], clays[0][0], whole)
    pack(*together(lumps), broken, len(lumps[0][3]), Path(__file__).parents[2] / "src/assets/amun-model.js")
