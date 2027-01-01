"""Makes the painted carvings for a temple of Bastet: faces of Hathor, buds of the lotus, the cat that kills the serpent, and a
stone with Bastet on it. No generative AI.

    python3 tools/carve-walls/bastet_temple.py <folder to work in>

It needs three pictures of the Met's in that folder: `faces.jpg` (37.4.1), `cat.jpg` (30.4.1) and `stone.jpg` (04.2.11), see
CREDITS.md.
"""
import os
import sys

import cv2
import numpy as np

from cut_paint import save, stone

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")


def cut(photo, left, top, right, bottom, wide, brighter=0.85):
    """`left` to `bottom` are shares of the photo."""
    tall, across = photo.shape[:2]
    part = photo[int(top * tall):int(bottom * tall), int(left * across):int(right * across)]
    part = cv2.resize(part, (wide, round(wide * part.shape[0] / part.shape[1])), interpolation=cv2.INTER_AREA)
    lit = np.clip((part.astype(np.float32) / 255) ** brighter * 1.05, 0, 1)
    return np.dstack([lit, np.ones(lit.shape[:2], np.float32)]).astype(np.float32)


if __name__ == "__main__":
    folder = sys.argv[1]
    faces, cat, carved = (cv2.imread(os.path.join(folder, name + ".jpg")) for name in ("faces", "cat", "stone"))
    sheet = np.zeros((1024, 1024, 4), np.float32)
    put = {
        "buds": (cut(faces, 0.155, 0.045, 0.785, 0.232, 1000), 12, 8),
        "band": (cut(faces, 0.06, 0.585, 0.72, 0.655, 1000), 12, 240),
        "face": (cut(faces, 0.258, 0.236, 0.428, 0.578, 250), 760, 335),
        "cat": (cut(cat, 0.262, 0.245, 0.63, 0.915, 380), 12, 335),
    }
    # The round top of the stone, without the grey behind it.
    tall, across = carved.shape[:2]
    relief = stone(carved[int(0.085 * tall):int(0.645 * tall), int(0.085 * across):int(0.915 * across)], 340)
    high, wide = relief.shape[:2]
    shape = np.zeros((high, wide), np.uint8)
    cv2.ellipse(shape, (wide // 2, int(wide * 0.5)), (wide // 2 - 6, int(wide * 0.47)), 0, 180, 360, 1, -1)
    shape[int(wide * 0.5):, 6:wide - 6] = 1
    relief[..., 3] = cv2.GaussianBlur(shape.astype(np.float32), (0, 0), 1.2)
    put["stone"] = (relief, 404, 335)
    for name, (piece, x, y) in put.items():
        high, wide = piece.shape[:2]
        print(name, [x, y, x + wide, y + high])
        sheet[y:y + high, x:x + wide] = piece
    save(sheet, os.path.join(ROOT, "src/assets/temple/bastet-temple.webp"))
