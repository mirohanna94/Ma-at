# Cuts the two palace paintings in public/rooms/ out of the museum's pictures. Nothing is drawn or added: the frames are cut
# off, and the empty openings in the Green Room wall, which the copyist left blank, are put in shadow.
#   python rooms.py <folder with 548565.jpg and 557751.jpg>
import os
import sys

import numpy as np
from PIL import Image, ImageChops, ImageFilter

FROM = sys.argv[1] + "/"
TO = os.path.dirname(os.path.abspath(__file__)) + "/../../public/rooms/"

wall = Image.open(FROM + "548565.jpg").convert("RGB").crop((292, 8, 3790, 970))
pixels = np.asarray(wall).astype(int)
blank = (abs(pixels - np.array([229, 194, 128])).max(axis=2) < 34).astype(np.uint8) * 255
# Only the big openings count: wear them down until small patches are gone, then grow them back as far as the paper was blank.
openings = Image.fromarray(blank).filter(ImageFilter.MedianFilter(9))
small = openings.resize((wall.width // 4, wall.height // 4), Image.BOX).point(lambda v: 255 if v > 127 else 0)
small = small.filter(ImageFilter.MinFilter(13)).filter(ImageFilter.MaxFilter(21))
openings = ImageChops.multiply(openings.filter(ImageFilter.MaxFilter(5)), small.resize(wall.size, Image.BILINEAR))
openings = openings.filter(ImageFilter.GaussianBlur(1.5))
shadow = Image.fromarray((pixels * np.array([0.34, 0.27, 0.22])).astype(np.uint8))
wall.paste(shadow, (0, 0), openings)
wall.save(TO + "wall.webp", quality=84, method=6)

bull = Image.open(FROM + "557751.jpg").convert("RGB")
bull = bull.crop((130, 130, bull.width - 130, bull.height - 130)).resize((1950, 1279), Image.LANCZOS)
bull.save(TO + "door.webp", quality=82, method=6)
print(wall.size, bull.size)
