"""What every restored wall needs: the picture cut to size, shapes marked by hand, and pieces laid again."""

import cv2
import numpy as np

from fill import fill


def load(folder, number, part, width=2000):
    """The museum's picture without its frame. `part` is left, top, right and bottom, as parts of the whole."""
    picture = cv2.imread(f"{folder}/{number}.jpg")
    high, wide = picture.shape[:2]
    left, top, right, bottom = part
    picture = picture[int(high * top) : int(high * bottom), int(wide * left) : int(wide * right)]
    return cv2.resize(
        picture, (width, round(picture.shape[0] * width / picture.shape[1])), interpolation=cv2.INTER_AREA
    )


def disc(size):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (size, size))


def blur(mask, amount):
    return cv2.GaussianBlur(mask.astype(np.float32), (0, 0), amount)


def shape(like, *outlines):
    mask = np.zeros(like.shape[:2], np.uint8)
    for outline in outlines:
        cv2.fillPoly(mask, [np.array(outline, np.int32)], 1)
    return mask


def lines(like, thickness, *paths):
    mask = np.zeros(like.shape[:2], np.uint8)
    for path in paths:
        cv2.polylines(mask, [np.array(path, np.int32)], False, 1, thickness)
    return mask


def to_lab(picture, amount=0.8):
    smooth = cv2.GaussianBlur(picture, (0, 0), amount) if amount else picture
    return cv2.cvtColor(smooth, cv2.COLOR_BGR2LAB).astype(np.float32)


def lay(picture, piece, mask):
    """Paints `piece` over `picture` where the mask is 1."""
    mask = mask[..., None]
    picture[:] = np.clip(picture * (1 - mask) + piece * mask, 0, 255).astype(picture.dtype)


def put(picture, source, mask, at, to, scale=1.0, flip=False, turn=0.0):
    """Lays a whole piece again: the point `at` in the source lands on `to`."""
    side = -1 if flip else 1
    cos, sin = np.cos(np.radians(turn)) * scale, np.sin(np.radians(turn)) * scale
    move = np.array([[side * cos, sin, 0], [-side * sin, cos, 0]], np.float32)
    move[:, 2] = np.array(to) - move[:, :2] @ np.array(at, np.float32)
    size = (picture.shape[1], picture.shape[0])
    moved = cv2.warpAffine(source, move, size, flags=cv2.INTER_LINEAR)
    lay(picture, moved, cv2.warpAffine(mask.astype(np.float32), move, size))


def fill_in(picture, hole, avoid=None, box=None, reach=None, levels=5):
    """Fills the hole, copying only from inside `box` (left, top, right, bottom) when one is given."""
    left, top, right, bottom = box or (0, 0, picture.shape[1], picture.shape[0])
    part = (slice(top, bottom), slice(left, right))
    within = None if avoid is None else avoid[part]
    rows = None if reach is None else np.full(bottom - top, reach)
    picture[part] = fill(picture[part].copy(), hole[part].astype(np.uint8), within, rows, levels=levels)


def mend(picture, crack, reach=5):
    """Closes a thin crack by drawing the edges on both sides of it together."""
    picture[:] = cv2.inpaint(picture, crack.astype(np.uint8), reach, cv2.INPAINT_TELEA)


def across(picture, hole, box, upright=False):
    """Mends stripes: each row goes on from the whole paint left and right of the hole. `upright` does the same up and down."""
    left, top, right, bottom = box
    part, gone = picture[top:bottom, left:right], hole[top:bottom, left:right] > 0
    if upright:
        part, gone = part.transpose(1, 0, 2), gone.T
    places = np.arange(gone.shape[1])
    for row in range(gone.shape[0]):
        whole = places[~gone[row]]
        if len(whole) and len(whole) < len(places):
            lost = places[gone[row]]
            after = np.clip(np.searchsorted(whole, lost), 0, len(whole) - 1)
            before = np.clip(after - 1, 0, None)
            nearest = np.where(np.abs(whole[after] - lost) < np.abs(whole[before] - lost), whole[after], whole[before])
            # mirrored, so that the brush marks go on instead of smearing
            source = np.clip(2 * nearest - lost, 0, len(places) - 1)
            source = np.where(gone[row][source], nearest, source)
            part[row, lost] = part[row, source]


def fresher(picture, colour=1.18, contrast=1.08, light=1.0):
    lab = cv2.cvtColor(picture.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    lab[..., 1:] *= colour
    lab[..., 0] = np.clip((lab[..., 0] - 55) * contrast + 55 + light, 0, 100)
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR) * 255, 0, 255).astype(np.uint8)


def save(path, picture):
    cv2.imwrite(path, picture, [cv2.IMWRITE_WEBP_QUALITY, 86])
