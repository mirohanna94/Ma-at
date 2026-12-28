# Puts the two pictures of the palace in the game: the sand fades into one plain colour at the edges, so that it can go on
# round the picture on any screen. It also writes where each place is, for src/ui/palace.js.
#   python finish.py <folder with wide.png, wide.json, tall.png and tall.json from scene.py>
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

FROM = sys.argv[1]
GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")
SAND = (208, 170, 122)  # the same as --sand in src/page/style.css

shapes = {}
for shape in ("wide", "tall"):
    picture = Image.open(f"{FROM}/{shape}.png").convert("RGB")
    small = (picture.width // 8, picture.height // 8)
    edge = min(small) // 14
    mask = Image.new("L", small, 0)
    ImageDraw.Draw(mask).rectangle((edge, edge, small[0] - edge, small[1] - edge), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(edge / 2.4)).resize(picture.size, Image.BICUBIC)
    Image.composite(picture, Image.new("RGB", picture.size, SAND), mask).save(
        f"{GAME}/public/rooms/palace-{shape}.webp", quality=84, method=6
    )
    with open(f"{FROM}/{shape}.json") as file:
        shapes[shape] = json.load(file)

lines = ["// Where each place is in the pictures of the palace, in parts of a hundred. Written by tools/palace-walk/finish.py."]
lines.append("export const PALACE_VIEWS = " + json.dumps(shapes) + ";")  # npm run format lays it out
with open(f"{GAME}/src/assets/palace-places.js", "w") as file:
    file.write("\n".join(lines) + "\n")
