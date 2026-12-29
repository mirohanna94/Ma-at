// How high the roads and tracks lie above the ground, so that whoever walks on one stands on it and not in it.
// living-land.js says which pieces of road are on the map now, and small-scenes.js lifts everybody who is on one.

// `half` is from the middle of the road to its edge and `top` the height of the piece there, before its size counts. Some have
// higher stones along the edge.
const SHAPES = {
  roadLaid: { long: 1.12, half: 0.19, top: 0.04, edge: 0.27, edgeTop: 0.075 },
  roadPaved: { long: 1.1, half: 0.29, top: 0.052, edge: 0.33, edgeTop: 0.055 },
  roadBridge: { long: 1.14, half: 0.3, top: 0.13 },
  roadCleared: { long: 1.14, half: 0.25, top: 0.005 },
  roadShort: { long: 1.14, half: 0.12, top: 0.03 },
  road: { long: 2, half: 0.15, top: 0.03 },
};
const STEP_UP = 0.1; // beside it, where people come up onto it
const CELL = 1;
const cells = new Map();
const keyOf = (column, row) => (column + 500) * 2000 + row + 500;

function eachCell({ x, z, size, kind }, visit) {
  const reach = (SHAPES[kind].long / 2) * size + STEP_UP;
  for (let column = Math.floor((x - reach) / CELL); column <= Math.floor((x + reach) / CELL); column++) {
    for (let row = Math.floor((z - reach) / CELL); row <= Math.floor((z + reach) / CELL); row++) {
      visit(keyOf(column, row));
    }
  }
}

export const isRoad = (kind) => kind in SHAPES;

/** A piece on uneven ground leans with it: which way, and how high its middle is. */
export function layOnGround({ kind, x, z, turn, size }, heightAt) {
  const middle = heightAt(x, z);
  if (kind === "roadBridge") {
    return { y: middle, tilt: 0 };
  }
  const half = (SHAPES[kind].long / 2) * size;
  const [dx, dz] = [Math.cos(turn) * half, -Math.sin(turn) * half];
  const [ahead, behind] = [heightAt(x + dx, z + dz), heightAt(x - dx, z - dz)];
  return { y: Math.max(middle, (ahead + behind) / 2), tilt: Math.atan2(ahead - behind, half * 2) };
}

export const putRoad = (piece) =>
  eachCell(piece, (key) => (cells.get(key) ?? cells.set(key, new Set()).get(key)).add(piece));
export const takeRoad = (piece) => eachCell(piece, (key) => cells.get(key)?.delete(piece));

// 1 on the road, 0 beyond its edge.
const within = (far, half) => Math.min(1, Math.max(0, 1 - (far - half) / STEP_UP));

/** How far above the ground somebody is lifted here by the road under them. `heightAt` says how high the ground is. */
export function roadRise(x, z, heightAt) {
  const here = cells.get(keyOf(Math.floor(x / CELL), Math.floor(z / CELL)));
  if (!here?.size) {
    return 0;
  }
  let rise = 0;
  let ground = null;
  for (const piece of here) {
    const { long, half, top, edge = half, edgeTop = top } = SHAPES[piece.kind];
    const size = piece.size * piece.grown;
    const [dx, dz] = [x - piece.x, z - piece.z];
    const along = dx * Math.cos(piece.turn) - dz * Math.sin(piece.turn);
    const out = Math.abs(dx * Math.sin(piece.turn) + dz * Math.cos(piece.turn));
    const share = within(Math.abs(along), (long / 2) * size) * within(out, edge * size);
    if (share > 0) {
      const height = piece.y + piece.lift + Math.tan(piece.tilt ?? 0) * along;
      ground ??= heightAt(x, z);
      rise = Math.max(rise, share * (height + (out > half * size ? edgeTop : top) * size - ground));
    }
  }
  return rise;
}
