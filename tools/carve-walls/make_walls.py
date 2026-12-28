"""Makes the pictures for public/walls/ from the Met Museum's public domain images.

    pip install numpy scipy opencv-python-headless
    python3 tools/carve-walls/make_walls.py <folder to write to> [names...]

Copy the ones the game uses (see src/text/walls.js) into public/walls/.
"""
import concurrent.futures as cf
import json
import os
import sys
import urllib.request

import cv2
import numpy as np

import carve

cv2.setNumThreads(1)
CW, CH = 4848, 1154
# name: Met object number, part of the picture to use, how far a colour may be from bare plaster, options.
# "bleed" lets tall figures run off the bottom. "auto" treats gaps closed in by limbs as wall.
SCENES={
'masons':(571901,(.03,.05,.97,.93),17,dict(auto=.42)),
'hathor':(548357,(.03,.19,.97,.60),17,dict(bleed=1,auto=.5)),
'amun-boat':(557797,(.2,.05,.73,.535),9,{}),
'horus':(557795,(.03,.03,.97,.56),15,dict(bleed=1,auto=.5)),
'smiths':(544645,(.03,.02,.97,.49),17,{}),
'ships':(548577,(.03,.04,.97,.5),17,{}),
'cat':(548564,(.03,.05,.97,.95),17,{}),
'carpenters':(544639,(.03,.04,.97,.96),14,{}),
'beads':(544630,(.03,.04,.97,.96),14,{}),
'rope':(548574,(.013,.06,.64,.49),7,{}),
'scribes':(548574,(.28,.51,.83,.955),14,{}),
'thutmose':(544561,(.025,.03,.97,.52),17,dict(bleed=1)),
'weavers':(548575,(.02,.04,.98,.96),17,{}),
'abydos':(557765,(.02,.05,.98,.93),17,{}),
'vineyard':(548573,(.03,.05,.97,.95),17,{}),
'fishermen':(544568,(.02,.13,.88,.83),17,{}),
'senet':(548355,(.02,.03,.98,.95),17,{}),
'heart':(557830,(.02,.03,.98,.93),17,{}),
'barber':(557688,(.03,.05,.97,.95),17,{}),
'wine-stores':(544627,(.02,.05,.98,.95),17,{}),
}


# The king's own scene, carved over each building's first one: who is on top.
OVER = {"hathor": "horus", "amun-boat": "hathor", "horus": "hathor", "smiths": "hathor", "fishermen": "hathor"}


def fetch(number, folder):
    path = os.path.join(folder, "originals", f"{number}.jpg")
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        get = lambda url: urllib.request.urlopen(
            urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=90).read()
        record = json.loads(get(f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{number}"))
        if not record["isPublicDomain"]:
            raise SystemExit(f"{number} is not marked public domain")
        picture = get(record["primaryImage"].replace(" ", "%20"))
        with open(path, "wb") as file:
            file.write(picture)
    return path


def make(job):
    name, folder = job
    number, box, tolerance, options = SCENES[name]
    options = dict(options)
    bleed = options.pop("bleed", 0)
    pad = 80
    below = 0 if bleed else pad
    path = fetch(number, folder)
    height, width = cv2.imread(path).shape[:2]
    shape = (box[2] - box[0]) * width / ((box[3] - box[1]) * height)
    # The middle 2.6:1 holds the scene. The rest is bare wall, so the game can trim the ends.
    scene_width = min(2880, round((CH - pad - below) * shape))
    scene = carve.load(path, scene_width, box)
    spare = CH - scene.shape[0]
    top = spare if bleed else spare // 2
    out = os.path.join(folder, name)
    carve.carve(scene, out, tol=tolerance, pad=top, padb=spare - top, padx=(CW - scene_width) // 2,
                scale=2.0, line=11, **options)
    for age in ("bare", "fresh", "worn1", "worn2", "old", "hacked"):
        big = cv2.imread(f"{out}-{age}.png")
        os.remove(f"{out}-{age}.png")
        cv2.imwrite(f"{out}-{age}.webp", cv2.resize(big, (CW // 2, CH // 2), interpolation=cv2.INTER_AREA),
                    [cv2.IMWRITE_WEBP_QUALITY, 78])


def make_over(job):
    """A later king's scene over an earlier one. The old grooves were filled with plaster, and still show through."""
    below, above, folder = job
    stone = cv2.resize(carve.wall0, None, fx=1, fy=1)
    reps = (CH // 2 // stone.shape[0] + 1, CW // 2 // stone.shape[1] + 1, 1)
    stone = np.tile(stone, reps)[:CH // 2, :CW // 2]
    read = lambda name, age: cv2.imread(os.path.join(folder, f"{name}-{age}.webp")).astype(np.float32) / 255
    old = cv2.cvtColor(read(below, "bare"), cv2.COLOR_BGR2GRAY) / cv2.cvtColor(stone, cv2.COLOR_BGR2GRAY)
    old = cv2.GaussianBlur(np.clip(old, 0.4, 1.4), (0, 0), 0.8)[..., None]
    # paint hides more of the old lines than bare stone does
    paint = np.abs(read(above, "fresh") - read(above, "bare")).max(2)
    paint = cv2.GaussianBlur(np.clip((paint - 0.05) / 0.12, 0, 1), (0, 0), 1.5)[..., None]
    for age in ("fresh", "worn2"):
        picture = read(above, age) * old ** (0.5 - 0.36 * paint)
        cv2.imwrite(os.path.join(folder, f"{below}-over-{age}.webp"), np.clip(picture * 255, 0, 255).astype(np.uint8),
                    [cv2.IMWRITE_WEBP_QUALITY, 78])


if __name__ == "__main__":
    target = sys.argv[1]
    names = sys.argv[2:] or list(SCENES)
    for number in {SCENES[name][0] for name in names}:
        fetch(number, target)
    with cf.ProcessPoolExecutor(4) as pool:
        list(pool.map(make, [(name, target) for name in names]))
        list(pool.map(make_over, [(below, above, target) for below, above in OVER.items()
                                  if below in names and above in names]))
