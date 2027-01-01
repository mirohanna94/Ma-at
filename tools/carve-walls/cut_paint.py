"""Cuts a painted figure out of a photo of Egyptian art, and lights it like a low relief. Used for the walls of the temples."""
import cv2
import numpy as np

INK = np.array([0.12, 0.13, 0.16], np.float32)


def raised(colours, solid):
    """Lit from the upper left, as a low relief whose edges are round. The paint is brighter than it is today."""
    high = np.minimum(cv2.distanceTransform(solid, cv2.DIST_L2, 5), 16)
    high = cv2.GaussianBlur(16 * np.sqrt(1 - (1 - high / 16) ** 2), (0, 0), 2)
    slope = cv2.Sobel(high, cv2.CV_32F, 1, 0, ksize=3) + cv2.Sobel(high, cv2.CV_32F, 0, 1, ksize=3)
    light = np.clip(1 + slope * 0.035, 0.6, 1.35)[..., None]
    return np.clip(np.clip(colours, 0, 1) ** 0.82 * 1.06 * light, 0, 1)


def figure(part, around, ground, outline=0.85, pieces=1, holes=900):
    """`around` is a line round it, and `ground` is 1 wherever the paint of the background shows. Gives it back with alpha."""
    near = np.zeros(part.shape[:2], np.uint8)
    cv2.fillPoly(near, [np.array(around, np.int32)], 1)
    near = cv2.dilate(near, np.ones((9, 9), np.uint8))
    solid = near * (1 - cv2.morphologyEx(ground.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)))
    solid = cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    solid = cv2.morphologyEx(solid, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    _, names, sizes, _ = cv2.connectedComponentsWithStats(solid, connectivity=8)
    solid = np.isin(names, 1 + np.argsort(sizes[1:, 4])[::-1][:pieces]).astype(np.uint8)
    # Small holes in the paint belong to the figure.
    many, names, sizes, _ = cv2.connectedComponentsWithStats(1 - solid, connectivity=4)
    solid[np.isin(names, [i for i in range(1, many) if sizes[i, 4] < holes])] = 1
    lit = raised(part.astype(np.float32) / 255, solid)
    # The outline is drawn again where the ground showed through at the edge.
    edge = (solid - cv2.erode(solid, np.ones((7, 7), np.uint8))).astype(np.float32)
    edge = cv2.GaussianBlur(edge, (0, 0), 1.2)[..., None] * outline
    lit = lit * (1 - edge) + INK * edge
    piece = np.dstack([lit, cv2.GaussianBlur(solid.astype(np.float32), (0, 0), 1.1)]).astype(np.float32)
    ys, xs = np.nonzero(solid)
    return piece[max(0, ys.min() - 3):ys.max() + 4, max(0, xs.min() - 3):xs.max() + 4]


def far_from(part, colour, least):
    """1 where the paint is like `colour` (blue, green, red from 0 to 255)."""
    lab = lambda picture: cv2.cvtColor(np.asarray(picture, np.float32) / 255, cv2.COLOR_BGR2LAB)
    far = lab(cv2.bilateralFilter(part, 9, 30, 7)) - lab(np.array([[colour]], np.float32))
    return np.sqrt(((far * (0.7, 1.3, 1.3)) ** 2).sum(2)) < least


def high(piece, size):
    return cv2.resize(piece, None, fx=size / piece.shape[0], fy=size / piece.shape[0], interpolation=cv2.INTER_AREA)


def stone(part, wide, strength=1.5, tone=(0.72, 0.87, 0.95)):
    """A relief as it is, in the colour of the temple's own stone."""
    part = cv2.resize(part.astype(np.float32) / 255, (wide, round(wide * part.shape[0] / part.shape[1])), interpolation=cv2.INTER_AREA)
    grey = part.mean(2, keepdims=True)
    lit = np.clip((grey - cv2.GaussianBlur(grey, (0, 0), 60)[..., None]) * strength + 0.82, 0, 1)
    return np.dstack([np.clip(lit * np.array(tone, np.float32), 0, 1), np.ones(part.shape[:2], np.float32)]).astype(np.float32)


def save(sheet, path):
    """Colour runs on under the clear parts, so that no dark rim shows from far away."""
    seen = (sheet[..., 3] > 0.02).astype(np.float32)
    spread = cv2.GaussianBlur(sheet[..., :3] * seen[..., None], (0, 0), 6)
    spread /= np.maximum(cv2.GaussianBlur(seen, (0, 0), 6), 1e-3)[..., None]
    sheet[..., :3] = np.where(seen[..., None] > 0, sheet[..., :3], np.where(spread > 0.02, spread, 0.6))
    cv2.imwrite(path, (np.clip(sheet, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84])
