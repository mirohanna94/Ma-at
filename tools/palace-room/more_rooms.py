"""The walls of the rooms that not every palace has, as they looked when the paint was fresh.

    python more_rooms.py <folder with the museum's pictures> <folder to write to> [names]

Each is cut to the part that suits a room. Small flecks and cracks in plain paint are closed with the paint around them, and
bare plaster that the copyist left is filled from the same picture. Nothing that is gone entirely is drawn again."""

import sys

from wall import *

# number, the part of the picture (left, top, right, bottom), and how strong the colours become
ROOMS = {
    "shrine": (557802, (0.02, 0.04, 0.955, 0.965), 1.18),
    "general": (548561, (0.015, 0.03, 0.985, 0.96), 1.3),
    "eyes": (544600, (0.03, 0.03, 0.97, 0.66), 1.18),
    "guards": (557733, (0.02, 0.05, 0.98, 0.95), 1.15),
    "second": (557739, (0.02, 0.06, 0.975, 0.93), 1.18),
    "priest": (544601, (0.02, 0.035, 0.98, 0.958), 1.12),
    "vizier": (557634, (0.03, 0.05, 0.975, 0.956), 1.15),
    "guest": (548305, (0.03, 0.115, 0.96, 0.52), 1.1),
    "scrolls": (548574, (0.44, 0.51, 0.815, 0.945), 1.18),
}
# The boxes of the priest and the vizier stop just above the museum's red number.
# Outlines marked by hand, on a picture a thousand pixels wide.
HORSE = [
    [(345, 330), (360, 296), (450, 292), (535, 312), (545, 250), (530, 180), (600, 140), (640, 180), (668, 260), (672, 322)]
    + [(735, 312), (815, 350), (810, 362), (735, 335), (690, 345), (600, 384), (520, 398), (420, 388), (330, 450), (262, 505)]
    + [(300, 440), (325, 400)],
    [(75, 218), (240, 226), (545, 268), (545, 286), (240, 246), (75, 236)],
]
STONE = [  # bare rock and cracks in the wall of the shrine
    [(603, 545), (625, 520), (648, 530), (650, 570), (640, 610), (606, 608)],
    [(704, 535), (735, 500), (745, 520), (738, 560), (712, 604)],
    [(545, 312), (580, 312), (580, 340), (545, 340)],
    [(545, 375), (645, 375), (645, 415), (545, 415)],
    [(470, 420), (535, 420), (535, 452), (510, 452)],
    [(0, 200), (60, 190), (60, 215), (0, 275)],
    [(170, 160), (300, 108), (300, 128), (176, 172)],
    [(120, 230), (182, 230), (182, 268), (128, 262)],
]


def close_flecks(picture, most=1400):
    """Whatever is paler or greyer than the plain paint all round it, and small, is where the paint has come off."""
    lab = to_lab(picture, 0.7)
    plain = cv2.cvtColor(cv2.medianBlur(picture, 31), cv2.COLOR_BGR2LAB).astype(np.float32)
    edge = cv2.morphologyEx(plain, cv2.MORPH_GRADIENT, disc(7)).sum(2) > 30
    even = cv2.dilate(edge.astype(np.uint8), disc(5)) == 0
    strength = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
    usual = np.hypot(plain[..., 1] - 128, plain[..., 2] - 128)
    lost = even & (np.abs(lab[..., 0] - plain[..., 0]) > 7) & (strength < usual + 2)
    count, label, stats, _ = cv2.connectedComponentsWithStats(cv2.dilate(lost.astype(np.uint8), disc(3)))
    small = (stats[:, 4] < most) & (stats[:, 4] > 6)
    small[0] = False
    mend(picture, cv2.dilate(small[label].astype(np.uint8), disc(3)), 4)


def scaled(outlines, size):
    return [[(x * size, y * size) for x, y in outline] for outline in outlines]


def horse_whole(picture):
    """The red of the horse and the pole of the chariot goes on over the places where the plaster shows."""
    red = to_lab(picture, 1.5)[..., 1] > 152
    inside = shape(picture, *scaled(HORSE, 1.9)) > 0
    head = shape(picture, *scaled([[(545, 85), (700, 85), (700, 215), (630, 262), (596, 230), (560, 170)]], 1.9)) > 0
    bare = cv2.dilate((inside & ~red & ~head).astype(np.uint8), disc(9)) & inside & ~head
    fill_in(picture, bare, avoid=(~(inside & red)).astype(np.uint8), box=(120, 220, 1580, 990), levels=4)


def ochre_whole(picture):
    """Pale plaster showing through the ochre ground, and through whatever is painted on it."""
    lab = to_lab(picture, 0.8)
    pale = (lab[..., 0] > 205) & (np.hypot(lab[..., 1] - 128, lab[..., 2] - 128) < 34)
    pale[:58] = False
    robe = shape(picture, [(1540, 1130), (1740, 1130), (1800, 1418), (1500, 1418)]) > 0
    fill_in(picture, cv2.dilate((pale & ~robe).astype(np.uint8), disc(9)), levels=4)


def stone_whole(picture):
    lab = to_lab(picture, 1.0)
    dark = (lab[..., 0] < 190) & (np.abs(lab[..., 1] - 133) < 13) & (lab[..., 2] > 134) & (lab[..., 2] < 172)
    marked = shape(picture, *scaled(STONE, 1.9)) > 0
    fill_in(picture, cv2.dilate((dark & marked).astype(np.uint8), disc(11)), levels=4)


MENDS = {"general": horse_whole, "eyes": ochre_whole, "shrine": stone_whole}

if __name__ == "__main__":
    for name in sys.argv[3].split(",") if len(sys.argv) > 3 else ROOMS:
        number, part, colour = ROOMS[name]
        wall = load(sys.argv[1], number, part, 1900)
        MENDS.get(name, lambda picture: None)(wall)
        close_flecks(wall)
        save(f"{sys.argv[2]}/{name}.webp", fresher(wall, colour, 1.1, 1))
