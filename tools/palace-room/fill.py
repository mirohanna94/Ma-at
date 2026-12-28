"""Fills missing parts of a painted wall with pieces copied from the parts that survive. No generative AI: every pixel comes from
the same picture (this is the "patch match" method). Used by the scripts that restore one wall each."""

import os

os.environ.setdefault("NUMBA_CACHE_DIR", "/tmp/numba")
import cv2
import numpy as np
from numba import njit, prange


@njit(cache=True, fastmath=True)
def _cost(a, ty, tx, sy, sx, r, best):
    total = 0.0
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            for c in range(3):
                d = a[ty + dy, tx + dx, c] - a[sy + dy, sx + dx, c]
                total += d * d
        if total >= best:
            return total
    return total


@njit(cache=True, parallel=True, fastmath=True)
def _search(a, hole, good, reach, ny, nx, cost, r, rounds, seed):
    h, w = hole.shape
    for turn in range(rounds):
        step = 1 if turn % 2 == 0 else -1
        for stripe in prange(8):
            np.random.seed(seed + turn * 100 + stripe)
            y0, y1 = r + (h - 2 * r) * stripe // 8, r + (h - 2 * r) * (stripe + 1) // 8
            for yi in range(y1 - y0):
                y = y0 + yi if step == 1 else y1 - 1 - yi
                for xi in range(w - 2 * r):
                    x = r + xi if step == 1 else w - r - 1 - xi
                    if not hole[y, x]:
                        continue
                    best = _cost(a, y, x, ny[y, x], nx[y, x], r, 1e18)
                    for k in range(2):
                        py, px = (y - step, x) if k == 0 else (y, x - step)
                        if py < r or py >= h - r or px < r or px >= w - r or not hole[py, px]:
                            continue
                        sy, sx = ny[py, px] + y - py, nx[py, px] + x - px
                        if sy < r or sy >= h - r or sx < r or sx >= w - r or not good[sy, sx] or abs(sy - y) > reach[y]:
                            continue
                        c = _cost(a, y, x, sy, sx, r, best)
                        if c < best:
                            best, ny[y, x], nx[y, x] = c, sy, sx
                    span = float(w)
                    while span >= 1:
                        up = min(span, float(reach[y]))
                        sy = int(ny[y, x] + np.random.uniform(-up, up))
                        sx = int(nx[y, x] + np.random.uniform(-span, span))
                        span *= 0.5
                        if sy < r or sy >= h - r or sx < r or sx >= w - r or not good[sy, sx] or abs(sy - y) > reach[y]:
                            continue
                        c = _cost(a, y, x, sy, sx, r, best)
                        if c < best:
                            best, ny[y, x], nx[y, x] = c, sy, sx
                    cost[y, x] = best


@njit(cache=True, parallel=True, fastmath=True)
def _vote(a, hole, touched, ny, nx, cost, r, sharp):
    h, w = hole.shape
    out = a.copy()
    for y in prange(r, h - r):
        for x in range(r, w - r):
            if not hole[y, x]:
                continue
            if sharp:
                out[y, x] = a[ny[y, x], nx[y, x]]
                continue
            t0 = t1 = t2 = weights = 0.0
            for dy in range(-r, r + 1):
                for dx in range(-r, r + 1):
                    py, px = y + dy, x + dx
                    if py < r or py >= h - r or px < r or px >= w - r or not touched[py, px]:
                        continue
                    sy, sx = ny[py, px] - dy, nx[py, px] - dx
                    k = 1.0 / (1.0 + cost[py, px]) ** 1.5
                    t0 += a[sy, sx, 0] * k
                    t1 += a[sy, sx, 1] * k
                    t2 += a[sy, sx, 2] * k
                    weights += k
            if weights > 0:
                out[y, x, 0], out[y, x, 1], out[y, x, 2] = t0 / weights, t1 / weights, t2 / weights
    return out


def fill(picture, hole, avoid=None, reach=None, levels=5, r=4, seed=3):
    """picture: BGR uint8. hole: what to fill. avoid: what must not be copied from. reach: for each row, how many rows up or down a
    piece may come from, which keeps reeds with reeds and water with water."""
    h, w = hole.shape
    hole = hole.astype(bool)
    avoid = np.zeros_like(hole) if avoid is None else avoid.astype(bool)
    reach = np.full(h, h) if reach is None else np.asarray(reach)
    ny = nx = None
    now = None
    for level in range(levels - 1, -1, -1):
        size = (max(1, w >> level), max(1, h >> level))
        a = cv2.resize(picture, size, interpolation=cv2.INTER_AREA).astype(np.float32)
        gap = cv2.resize(hole.astype(np.float32), size, interpolation=cv2.INTER_AREA) > 0.02
        shut = cv2.resize((hole | avoid).astype(np.float32), size, interpolation=cv2.INTER_AREA) > 0.02
        a = cv2.copyMakeBorder(a, r, r, r, r, cv2.BORDER_REFLECT)
        gap = cv2.copyMakeBorder(gap.astype(np.uint8), r, r, r, r, cv2.BORDER_REFLECT).astype(bool)
        shut = cv2.copyMakeBorder(shut.astype(np.uint8), r, r, r, r, cv2.BORDER_CONSTANT, value=1).astype(np.uint8)
        good = cv2.erode(1 - shut, np.ones((2 * r + 1, 2 * r + 1), np.uint8), borderValue=0).astype(bool)
        if ny is None and good.sum() < 400 and level > 1:
            continue  # too coarse: nothing whole survives at this size
        H, W = gap.shape
        rows = np.maximum(2, np.interp(np.arange(H), np.linspace(0, H, h), reach) / 2**level).astype(np.int64)
        touched = cv2.dilate(gap.astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1), np.uint8)).astype(bool)
        touched[:r] = touched[-r:] = False
        touched[:, :r] = touched[:, -r:] = False
        rng = np.random.default_rng(seed + level)
        ys, xs = np.nonzero(good)
        by_row = [xs[ys == y] for y in range(H)]
        some = np.array([y for y in range(H) if len(by_row[y])])
        if ny is None:
            ny, nx = np.zeros((H, W), np.int64), np.zeros((H, W), np.int64)
            fresh = touched
            a[gap] = cv2.inpaint(a.astype(np.uint8), gap.astype(np.uint8), 5, cv2.INPAINT_TELEA)[gap]
        else:
            oy = cv2.resize(
                ny.astype(np.float32) - np.arange(ny.shape[0])[:, None], (W, H), interpolation=cv2.INTER_NEAREST
            )
            ox = cv2.resize(
                nx.astype(np.float32) - np.arange(nx.shape[1])[None], (W, H), interpolation=cv2.INTER_NEAREST
            )
            ny = np.clip(np.arange(H)[:, None] + 2 * oy, 0, H - 1).astype(np.int64)
            nx = np.clip(np.arange(W)[None] + 2 * ox, 0, W - 1).astype(np.int64)
            bigger = cv2.resize(now, (W, H), interpolation=cv2.INTER_CUBIC)
            a[gap] = bigger[gap]
            fresh = touched & ~(good[ny, nx] & (abs(ny - np.arange(H)[:, None]) <= rows[:, None]))
        for y, x in zip(*np.nonzero(fresh)):
            near = some[abs(some - y) <= rows[y]]
            row = rng.choice(near if len(near) else some)
            ny[y, x], nx[y, x] = row, rng.choice(by_row[row])
        cost = np.zeros((H, W))
        turns = {0: 3, 1: 5, 2: 9}.get(level, 14)
        for turn in range(turns):
            _search(a, touched, good, rows, ny, nx, cost, r, 4 if level else 3, seed * 1000 + level * 50 + turn)
            a = _vote(a, gap, touched, ny, nx, cost, r, level == 0 and turn == turns - 1)
        now = a
    out = np.clip(now[r:-r, r:-r], 0, 255).astype(np.uint8)
    result = picture.copy()
    soft = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 1.2)[..., None]
    soft[hole] = np.maximum(soft[hole], 1)
    return np.clip(out * soft + result * (1 - soft), 0, 255).astype(np.uint8)
