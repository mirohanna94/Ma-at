"""Cuts the figures for the weighing of the heart out of two real papyri, with ordinary image processing and no
generative AI. The papyrus behind the ink is divided out, so each figure is ink and paint on pure white, and the game
multiplies it onto its own papyrus.

    pip install numpy opencv-python-headless
    python3 tools/weighing/make_hall.py <folder to write to>

Both are public domain pictures from the Metropolitan Museum of Art:
  548344  Book of the Dead for the Chantress of Amun, Nauny, about 1050 BC: the scales, Anubis, Isis, Nauny, Osiris
  551786  Book of the Dead of the Priest of Horus, Imhotep, about 332-200 BC: the judges, Thoth, Ammit, a man and Maat
The colours on figures from the second one are added here, to match the first. The man's collar, for example, is green.
Copy the results into public/hall/. src/ui/weighing-scene.js says where each one goes.
"""
import json
import os
import sys
import urllib.parse
import urllib.request

import cv2
import numpy as np

NAUNY, IMHOTEP = (548344, 0), (551786, 10)  # object number, which of its pictures
GREEN, YELLOW, RED = (0.52, 0.70, 0.44), (0.55, 0.86, 0.96), (0.32, 0.40, 0.76)  # blue, green, red


def fetch(number, which, folder):
    path = os.path.join(folder, "originals", f"{number}-{which}.jpg")
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        get = lambda url: urllib.request.urlopen(
            urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=90).read()
        record = json.loads(get(f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{number}"))
        if not record["isPublicDomain"]:
            raise SystemExit(f"{number} is not marked public domain")
        address = ([record["primaryImage"]] + record["additionalImages"])[which]
        with open(path, "wb") as file:
            file.write(get(urllib.parse.quote(address, safe=":/%")))
    return cv2.imread(path).astype(np.float32) / 255


def without_papyrus(picture):
    small = cv2.resize(picture, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    bare = cv2.medianBlur((small * 255).astype(np.uint8), 121).astype(np.float32) / 255
    bare = cv2.resize(cv2.GaussianBlur(bare, (0, 0), 12), picture.shape[1::-1])
    return cv2.bilateralFilter(np.clip(picture / np.maximum(bare, 0.05), 0, 1.3), 9, 0.12, 5)


def painted(picture):
    return np.clip((without_papyrus(picture) - 0.22) / 0.68, 0, 1)


def ink_only(picture):
    """Stains go and the lines get darker. Real red, as in Ammit's mouth, stays."""
    clean = without_papyrus(picture)
    grey = np.clip((clean.max(2) - 0.38) / 0.42, 0, 1)
    red = np.clip((clean[..., 2] - clean[..., 1] - 0.22) / 0.12, 0, 1) * (clean[..., 1] < 0.72)
    red = cv2.GaussianBlur(cv2.morphologyEx(red, cv2.MORPH_OPEN, np.ones((3, 3))), (0, 0), 0.8)[..., None]
    ink = grey[..., None] * np.float32([0.86, 0.9, 0.93]) + np.float32([0.14, 0.1, 0.07])
    ink = 1 - (1 - ink) * (1 - grey[..., None] ** 6)
    return ink * (1 - red) + np.minimum(clean, 1) * red


def without_specks(piece, smallest):
    marks = cv2.dilate((piece.min(2) < 0.93).astype(np.uint8), np.ones((3, 3)))
    count, labels, sizes, _ = cv2.connectedComponentsWithStats(marks, connectivity=8)
    piece = piece.copy()
    piece[np.isin(labels, [i for i in range(1, count) if sizes[i, 4] < smallest])] = 1
    return piece


def cut(picture, outline, size, erase=(), smallest=60, paint=()):
    """outline and erase are in half-size pixels of the original, paint is (outline, colour)."""
    points = (np.array(outline) * 2).astype(int)
    left, top = points.min(0)
    right, bottom = points.max(0)
    inside = np.zeros(picture.shape[:2], np.uint8)
    cv2.fillPoly(inside, [points], 1)
    for hole in erase:
        cv2.fillPoly(inside, [(np.array(hole) * 2).astype(int)], 0)
    piece = np.where(inside[..., None] > 0, picture, 1)[top:bottom, left:right]
    piece = without_specks(piece, smallest).astype(np.float32)
    for shape, colour in paint:
        area = np.zeros(piece.shape[:2], np.float32)
        cv2.fillPoly(area, [(np.array(shape) * 2 - (left, top)).astype(int)], 1)
        area = cv2.GaussianBlur(area, (0, 0), 1.2)[..., None]
        piece = piece * (1 - area + area * np.float32(colour))
    return cv2.resize(piece, None, fx=size, fy=size, interpolation=cv2.INTER_AREA)


def box(left, top, right, bottom):
    return [(left, top), (right, top), (right, bottom), (left, bottom)]


def judges(picture):
    """The row of judges in six parts of seven, each cut along a line that goes round the figures."""
    row = without_specks(picture[752:1002, 744:3834].astype(np.float32), 40)
    ink = 1 - row.min(2)
    row[14:52] *= np.float32(YELLOW)
    height, width = ink.shape
    seams = [np.zeros(height, int)]
    for middle in (422, 904, 1439, 1921, 2376, 2932):
        start = middle - 40
        away = np.abs(np.arange(80) - 40) * 0.004
        cost = ink[:, start:start + 80] * 20 + 0.02 + away
        total = cost.copy()
        for y in range(1, height):
            before = np.pad(total[y - 1], 3, constant_values=1e9)
            total[y] += np.min([before[k:k + 80] + abs(k - 3) * 0.05 for k in range(7)], 0)
        seam = [int(total[-1].argmin())]
        for y in range(height - 2, -1, -1):
            low = max(0, seam[-1] - 3)
            seam.append(low + int(total[y, low:seam[-1] + 4].argmin()))
        seams.append(start + np.array(seam[::-1]))
    for before, after in zip(seams, seams[1:]):
        # the parts overlap a little, so that the lines above and below meet
        left, right = int(np.median(before)), int(np.median(after))
        part = np.ones((height, right - left, 3), np.float32)
        for y in range(height):
            a, b = max(left, before[y] if y > 60 else left), min(right, after[y] if y > 60 else right)
            part[y, a - left:b - left] = row[y, a:b]
        yield part


def main(folder):
    nauny = painted(fetch(*NAUNY, folder))
    imhotep = ink_only(fetch(*IMHOTEP, folder))
    floor = 1192
    pieces = {
        "queen": cut(nauny, [(100, 495), (232, 495), (260, 590), (370, 590), (395, 555), (440, 555), (450, 590),
                             (484, 612), (484, 690), (556, 690), (556, 720), (540, 830), (535, 960), (545, 1080),
                             (572, floor + 6), (572, floor + 12), (100, floor + 12)], 0.7,
                     erase=[box(296, 585, 338, 625)]),
        "beam": cut(nauny, [(575, 662), (838, 671), (866, 671), (908, 671), (1000, 660), (1150, 660), (1200, 648),
                            (1222, 648), (1222, 695), (1212, 703), (1196, 703), (1190, 694), (910, 692), (866, 697),
                            (620, 703), (606, 716), (575, 716)], 0.7),
        "chain": cut(nauny, [(578, 714), (606, 714), (628, 800), (640, 950), (683, 1125), (683, 1140), (600, 1168),
                             (545, 1140), (558, 1080), (548, 1040), (562, 900)], 0.7,
                     erase=[[(592, 760), (626, 960), (652, 1118), (640, 1137), (575, 1137), (566, 1118), (580, 940)]]),
        "heart": cut(imhotep, box(741.5, 625, 761, 651), 4, smallest=0,
                     paint=[([(746, 632), (756, 632), (759, 639), (756, 650), (746, 650), (743, 639)], RED)]),
        "anubis": cut(nauny, [(812, 512), (945, 512), (945, 662), (908, 668), (908, 694), (918, 694), (918, 745),
                              (1070, 745), (1070, 860), (1140, 900), (1180, 878), (1222, 870), (1222, 915),
                              (1180, 920), (1125, 975), (1050, 960), (1050, floor), (780, floor), (820, 990),
                              (770, 860), (800, 690), (866, 696), (866, 666), (812, 660)], 0.7),
        "osiris": cut(nauny, [(1255, 810), (1500, 810), (1545, 700), (1590, 690), (1600, 640), (1720, 510),
                              (1790, 510), (1790, 1170), (1480, 1182), (1300, 1185), (1300, 910), (1255, 900)], 0.6),
        "ground": cut(nauny, box(520, 171, 1290, 207), 0.7, smallest=0),
        "thoth": cut(imhotep, [(636, 530), (728, 530), (728, 709), (650, 709), (650, 625), (636, 600)], 1.6,
                     erase=[box(645, 690, 672, 703)],
                     paint=[([(705, 535), (717, 535), (725, 550), (725, 575), (709, 575), (709, 550)], GREEN),
                            ([(697, 602), (715, 602), (719, 640), (691, 640)], YELLOW)]),
        "ammit": cut(imhotep, box(1130, 526, 1366, 710), 1.4,
                     erase=[box(1129, 525, 1180, 531), box(1250, 525, 1367, 531)],
                     paint=[([(1222, 527), (1232, 530), (1257, 565), (1230, 547), (1210, 550), (1207, 615),
                              (1204, 615), (1205, 555)], GREEN),
                            ([(1135, 635), (1362, 637), (1355, 651), (1142, 651)], YELLOW),
                            ([(1154, 652), (1346, 652), (1346, 671), (1154, 671)], GREEN)]),
        "king": cut(imhotep, box(1430, 529, 1549, 709), 1.6,
                    paint=[([(1474, 614), (1489, 614), (1494, 675), (1492, 699), (1446, 699), (1457, 660),
                             (1471, 628)], YELLOW),
                           ([(1475, 577), (1490, 575), (1494, 580), (1486, 588), (1478, 585)], GREEN),
                           ([(1535, 543), (1543, 543), (1544, 572), (1538, 575)], GREEN)])[:, ::-1],
        "feather": cut(imhotep, box(1533, 536, 1546.5, 581), 4, paint=[(box(1535, 543, 1543, 574), GREEN)]),
    }
    for number, part in enumerate(judges(imhotep), 1):
        pieces[f"judges-{number}"] = part
    for name, piece in pieces.items():
        cv2.imwrite(os.path.join(folder, name + ".webp"), np.clip(piece * 255, 0, 255).astype(np.uint8),
                    [cv2.IMWRITE_WEBP_QUALITY, 82])
        print(name, piece.shape[1], piece.shape[0])


if __name__ == "__main__":
    main(sys.argv[1])
