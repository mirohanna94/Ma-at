# Cuts the painted walls of the palace out of the museum's pictures, into public/rooms/. Only the frame and the empty paper round
# each painting are cut off. Nothing is drawn or added.
#   python panels.py <folder with the pictures, named by their museum number>
import os
import sys

from PIL import Image

FROM = sys.argv[1]
TO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/rooms")

# The name in the game, the museum's number, and what to keep: left, top, right and bottom, as parts of the whole picture.
PANELS = [
    ("throne", 548566, (0.072, 0.035, 0.972, 0.962)),
    ("yours", 566618, (0.022, 0.032, 0.962, 0.942)),
    ("children", 566620, (0.028, 0.05, 0.972, 0.955)),
    ("kitchen", 544622, (0.036, 0.047, 0.972, 0.945)),
    ("garden", 544601, (0.036, 0.048, 0.966, 0.948)),
]

for name, number, (left, top, right, bottom) in PANELS:
    picture = Image.open(f"{FROM}/{number}.jpg").convert("RGB")
    wide, high = picture.size
    picture = picture.crop((int(wide * left), int(high * top), int(wide * right), int(high * bottom)))
    picture.thumbnail((2000, 2000), Image.LANCZOS)
    picture.save(f"{TO}/{name}.webp", quality=82, method=6)
    print(name, picture.size, os.path.getsize(f"{TO}/{name}.webp") // 1024, "KB")
