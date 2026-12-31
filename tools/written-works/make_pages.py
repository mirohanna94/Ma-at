"""Makes the pages in public/written/ from the Metropolitan Museum's photographs of Imhotep's Book of the Dead.

Object 35.9.20a-w, about 332 to 200 BC, public domain: https://www.metmuseum.org/art/collection/search/551786

    python3 make_pages.py <folder with the photographs> <public/written>

It needs opencv-python-headless, numpy and Pillow. The photographs are 35.9.20a_w_Section4.jpg and ...Section9.jpg. Each page is one
column of real handwriting, black and red. The papyrus behind it is taken away, so that the ink can lie on the game's own.
"""

import sys
import cv2, numpy as np
from PIL import Image

SOURCE, OUT = sys.argv[1] + "/", sys.argv[2] + "/"
TALL = 700
# Section, and the column's left, top, right and bottom in its photograph.
COLUMNS = [
    (4, 1254, 374, 1934, 1040),
    (4, 583, 374, 1234, 1030),
    (4, 1950, 374, 2588, 1118),
    (4, 2612, 374, 3266, 1104),
    (4, 3316, 374, 3990, 1084),
    (4, 14, 374, 574, 1112),
    (9, 34, 162, 536, 684),
    (9, 522, 252, 1146, 838),
]


def ink_of(picture):
    """The ink alone: how dark each spot is next to the papyrus round it, and whether it's the black or the red."""
    size = 41
    papyrus = cv2.GaussianBlur(cv2.morphologyEx(picture, cv2.MORPH_CLOSE, np.ones((size, size))), (0, 0), 12)
    share = np.clip(picture.astype(float) / np.maximum(papyrus, 1), 0, 1)
    blue, green, red = share[..., 0], share[..., 1], share[..., 2]
    dark = np.clip((1 - green - 0.27) / 0.4, 0, 1)
    redness = np.clip((red - green - 0.1) / 0.16, 0, 1)
    redness = cv2.GaussianBlur(redness * dark, (0, 0), 2.5) / np.maximum(cv2.GaussianBlur(dark, (0, 0), 2.5), 0.02)
    redness = np.clip((redness - 0.25) / 0.3, 0, 1)[..., None]
    black_ink, red_ink = np.array([20, 24, 34.0]), np.array([22, 44, 158.0])
    return np.dstack([black_ink * (1 - redness) + red_ink * redness, dark * 255]).astype(np.uint8)


for number, (section, left, top, right, bottom) in enumerate(COLUMNS, 1):
    whole = cv2.imread(f"{SOURCE}35.9.20a_w_Section{section}.jpg")
    page = ink_of(whole[top:bottom, left:right])
    scale = TALL / page.shape[0]
    page = cv2.resize(page, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
    picture = Image.fromarray(cv2.cvtColor(page, cv2.COLOR_BGRA2RGBA))
    picture.save(f"{OUT}page-{number}.webp", quality=60, alpha_quality=55, method=6)
    print(number, page.shape[1], page.shape[0])
