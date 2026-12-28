"""What every statue in tools/statues is shaped with: lumps of clay, and turning them into meshes light enough for a phone."""
import numpy as np


def smooth_step(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def smooth_min(one, other, blend):
    if blend <= 0:
        return np.minimum(one, other)
    h = np.maximum(blend - np.abs(one - other), 0) / blend
    return np.minimum(one, other) - h * h * blend * 0.25


class Clay:
    """A lump of clay, kept as the distance from every point of a grid to its surface. Less than nought is inside."""

    def __init__(self, low, high, step):
        self.low, self.high, self.step = np.array(low), np.array(high), step
        self.size = np.ceil((self.high - self.low) / step).astype(int)
        self.axes = [self.low[i] + step * np.arange(self.size[i]) for i in range(3)]
        self.d = np.full(self.size, 1.0, np.float32)

    def part(self, low, high):
        cut = []
        for i in range(3):
            a = int(np.clip(np.floor((low[i] - self.low[i]) / self.step), 0, self.size[i]))
            b = int(np.clip(np.ceil((high[i] - self.low[i]) / self.step) + 1, 0, self.size[i]))
            cut.append(slice(a, b))
        x = self.axes[0][cut[0]][:, None, None].astype(np.float32)
        y = self.axes[1][cut[1]][None, :, None].astype(np.float32)
        z = self.axes[2][cut[2]][None, None, :].astype(np.float32)
        return tuple(cut), x, y, z

    def add(self, low, high, distance, blend=0.0):
        room = blend * 2 + 0.9  # enough for whatever is blended on to it later
        cut, x, y, z = self.part(np.array(low) - room, np.array(high) + room)
        self.d[cut] = smooth_min(self.d[cut], distance(x, y, z), blend)

    def carve(self, low, high, distance, blend=0.0):
        cut, x, y, z = self.part(np.array(low) - 0.1, np.array(high) + 0.1)
        self.d[cut] = -smooth_min(-self.d[cut], distance(x, y, z), blend)

    # Pushes the surface out (or in, when it is less than nought) by however much `height` says.
    def press(self, low, high, height):
        cut, x, y, z = self.part(low, high)
        self.d[cut] = self.d[cut] - height(x, y, z)

    def ball(self, centre, radii, blend=0.0, carve=False):
        c, r = np.array(centre, float), np.array(radii, float) * np.ones(3)

        def distance(x, y, z):
            k0 = np.sqrt(((x - c[0]) / r[0]) ** 2 + ((y - c[1]) / r[1]) ** 2 + ((z - c[2]) / r[2]) ** 2)
            return (k0 - 1) * r.min()

        (self.carve if carve else self.add)(c - r, c + r, distance, blend)

    # A rod through several points, with its own thickness at each. `flat` squashes it along x, y or z, and `bend`
    # rounds its corners.
    def rod(self, points, radii, blend=0.0, flat=(1, 1, 1), inner=0.0, bend=False):
        pts = np.array(points, float)
        rad = np.array(radii, float) * np.ones(len(pts))
        if bend:
            pts, rad = bent(pts, rad)
        f = np.array(flat, float)
        reach = rad.max() / f.min()

        def distance(x, y, z):
            best = None
            for i in range(len(pts) - 1):
                a, b = pts[i] * f, pts[i + 1] * f
                ab = b - a
                px, py, pz = x * f[0] - a[0], y * f[1] - a[1], z * f[2] - a[2]
                t = np.clip((px * ab[0] + py * ab[1] + pz * ab[2]) / (ab @ ab), 0, 1)
                d = np.sqrt((px - t * ab[0]) ** 2 + (py - t * ab[1]) ** 2 + (pz - t * ab[2]) ** 2)
                d = d - (rad[i] + (rad[i + 1] - rad[i]) * t)
                best = d if best is None else smooth_min(best, d, inner)
            return best

        self.add(pts.min(0) - reach, pts.max(0) + reach, distance, blend)

    # A shape with an oval cross-section all the way up. Rows: y, middle x, half the width, back z, front z.
    def lathe(self, rows, blend=0.0, power=2.0, keep=None):
        t = np.array(rows, float)

        def distance(x, y, z):
            return oval(t, x, y, z, power, keep)

        low = [(t[:, 1] - t[:, 2]).min(), t[0, 0], t[:, 3].min()]
        high = [(t[:, 1] + t[:, 2]).max(), t[-1, 0], t[:, 4].max()]
        self.add(low, high, distance, blend)


def curve(rows, column, y):
    from scipy.interpolate import PchipInterpolator

    return PchipInterpolator(rows[:, 0], rows[:, column])(np.clip(y, rows[0, 0], rows[-1, 0])).astype(np.float32)


# The same line with softer corners and an even change in thickness.
def bent(pts, rad, steps=6):
    from scipy.interpolate import PchipInterpolator

    along = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])
    fine = np.unique(np.concatenate([np.linspace(a, b, steps + 1) for a, b in zip(along, along[1:])]))
    return PchipInterpolator(along, pts)(fine), PchipInterpolator(along, rad)(fine)


def oval(rows, x, y, z, power=2.0, keep=None):
    cx, half, back, front = (curve(rows, i, y) for i in (1, 2, 3, 4))
    depth = (front - back) / 2
    u, v = np.abs(x - cx) / half, np.abs(z - (front + back) / 2) / depth
    d = ((u**power + v**power) ** (1 / power) - 1) * np.minimum(half, depth)
    d = np.maximum(d, np.maximum(rows[0, 0] - y, y - rows[-1, 0]))
    return d if keep is None else np.maximum(d, keep(x, y, z))


# How far (x, y) is from a line drawn through some points, as seen from one side.
def from_line(x, y, points):
    pts = np.array(points, float)
    best = None
    for a, b in zip(pts[:-1], pts[1:]):
        ab = b - a
        t = np.clip(((x - a[0]) * ab[0] + (y - a[1]) * ab[1]) / (ab @ ab), 0, 1)
        d = np.hypot(x - a[0] - t * ab[0], y - a[1] - t * ab[1])
        best = d if best is None else np.minimum(best, d)
    return best


def ridge(distance, width):
    return np.exp(-((distance / width) ** 2))


# Turns the clay into a mesh light enough for a phone, which still catches the light like the fine one.
def cast(clay, triangles):
    import fast_simplification
    from scipy.ndimage import gaussian_filter, map_coordinates
    from skimage.measure import marching_cubes

    d, step = clay.d, clay.step
    points, faces, _, _ = marching_cubes(d, 0.0)
    points = points.astype(np.float32)
    while len(faces) > triangles * 1.02:
        before = len(faces)
        points, faces = fast_simplification.simplify(points, faces, target_count=max(triangles, before // 3), agg=3)
        if len(faces) > before * 0.98:
            points, faces = fast_simplification.simplify(points, faces, target_count=triangles, agg=9)
            break
    at = lambda grid, where: map_coordinates(grid, where.T, order=1, mode="nearest")
    slopes = np.gradient(gaussian_filter(np.clip(d, -10 * step, 10 * step), 0.8))

    def facing(where):
        n = np.stack([at(g, where) for g in slopes], -1)
        return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)

    corners = points[faces]
    flat = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    if (flat * facing(corners.mean(1))).sum() < 0:
        faces, corners = faces[:, ::-1], corners[:, ::-1]
    # A corner on a sharp edge faces two ways, so each triangle looks up its own side of the edge.
    inwards = corners.mean(1, keepdims=True) - corners
    away = np.linalg.norm(inwards, axis=2, keepdims=True) + 1e-9
    near = (corners + inwards * np.minimum(0.5, 3 / away)).reshape(-1, 3)
    own, shared = facing(near), facing(points)[faces.ravel()]
    normals = np.where((own * shared).sum(1, keepdims=True) > 0.88, shared, own)
    # Old dirt stays in the folds: the more gold there is around a point, the darker it is.
    solid = (d < 0).astype(np.float32)
    fine = at(gaussian_filter(solid, 0.07 / step), points)
    shade = 1 - np.clip((fine - 0.5) * 2.6, 0, 0.75)
    table = np.concatenate(
        [corners.reshape(-1, 3) * step + clay.low, np.round(normals * 24) / 24, shade[faces.ravel()][:, None]], 1
    )
    table, faces = np.unique(np.round(table, 4), axis=0, return_inverse=True)
    lengths = np.linalg.norm(table[:, 3:6], axis=1, keepdims=True)
    return table[:, :3], table[:, 3:6] / lengths, table[:, 6], faces.reshape(-1, 3)


# Puts the triangles on the broken stone last, and says where they start. They lie inside what was once the whole god.
def broken_last(mesh, clay, whole, above):
    from scipy.ndimage import map_coordinates

    points, normals, shade, faces = mesh
    middles = (points[faces].mean(1) - clay.low) / clay.step
    broken = (map_coordinates(whole, middles.T, order=1) < -0.035) & (points[faces].mean(1)[:, 1] > above)
    return (points, normals, shade, np.concatenate([faces[~broken], faces[broken]])), int((~broken).sum())


# Several meshes as one.
def together(meshes):
    before = np.cumsum([0] + [len(mesh[0]) for mesh in meshes])
    columns = [np.concatenate([mesh[i] for mesh in meshes]) for i in range(3)]
    return *columns, np.concatenate([mesh[3] + start for mesh, start in zip(meshes, before)])
