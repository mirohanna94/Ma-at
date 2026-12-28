# Turns the finished renders into the game's pictures.
import os
from PIL import Image

WORK = os.environ.get("WORK", "/tmp/palace-room")
HERE = os.path.dirname(os.path.abspath(__file__)) + "/../../"
ROOMS = {"door": "door-pray", "pray": "room-pray", "room": "room-empty", "dark": "room-none"}

os.makedirs(HERE + "public/rooms", exist_ok=True)
for room, name in ROOMS.items():
    for shape in ("wide", "tall"):
        file = f"{WORK}/f/{name}-{shape}.png"
        if not os.path.exists(file):
            print("missing", file)
            continue
        picture = Image.open(file).convert("RGB")
        if room == "dark":  # moonlight that a phone can show
            picture = picture.point([round(255 * (i / 255) ** 0.68) for i in range(256)] * 3)
        picture.save(f"{HERE}public/rooms/{room}-{shape}.webp", quality=84, method=6)
