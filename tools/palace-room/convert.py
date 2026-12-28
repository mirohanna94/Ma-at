# Turns the finished renders into the game's pictures, and writes down where the things in them are.
import json
import os
from PIL import Image

WORK = os.environ.get("WORK", "/tmp/palace-room")
HERE = os.path.dirname(os.path.abspath(__file__)) + "/../../"
ROOMS = {"door": "door-pray", "pray": "room-pray", "sit": "room-sit", "dark": "room-none"}
# Places picked by eye, because the scene doesn't write them down: the empty stool, and the lamp in front of the goddess.
BY_EYE = {"wide": {"stool": [0.135, 0.8], "shrine": [0.036, 0.69]}, "tall": {"stool": [0.22, 0.43], "shrine": [0.135, 0.34]}}
TOUCHED = ["shrine", "bed", "box", "window", "stool"]

os.makedirs(HERE + "public/rooms", exist_ok=True)
places = {}
for room, name in ROOMS.items():
    places[room] = {}
    for shape in ("wide", "tall"):
        file = f"{WORK}/f/{name}-{shape}.png"
        places[room][shape] = {}
        if not os.path.exists(file):
            print("missing", file)
            continue
        picture = Image.open(file).convert("RGB")
        if room == "dark":  # moonlight that a phone can show
            picture = picture.point([round(255 * (i / 255) ** 0.68) for i in range(256)] * 3)
        picture.save(f"{HERE}public/rooms/{room}-{shape}.webp", quality=84, method=6)
        if room == "sit":
            found = {**json.load(open(file + ".json")), **BY_EYE[shape]}
            places[room][shape] = {k: v for k, v in found.items() if k in TOUCHED and all(0 < n < 1 for n in v)}

with open(HERE + "src/text/rooms.js", "w") as out:
    out.write(
        "// The rooms of the palace that have a picture, and where things are in each of them: across and down, from 0 to 1.\n"
        "// Written by tools/palace-room/convert.py. Run `npx prettier --write src/text/rooms.js` afterwards.\n"
        f"export const ROOMS = {json.dumps(places)};\n\n"
        "export const roomPictures = (shape) => Object.keys(ROOMS).map((room) => `rooms/${room}-${shape}`);\n"
    )
