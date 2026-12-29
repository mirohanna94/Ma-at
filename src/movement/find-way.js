// Finds a way on foot round everything that stands in it. Nobody walks through a house or a statue.
const STEP = 0.2;
const ACROSS = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, 1.42],
  [1, -1, 1.42],
  [-1, 1, 1.42],
  [-1, -1, 1.42],
];

function clearBetween([fromX, fromZ], [toX, toZ], blocked) {
  const steps = Math.ceil(Math.hypot(toX - fromX, toZ - fromZ) / 0.08);
  for (let i = 1; i < steps; i++) {
    if (blocked(fromX + ((toX - fromX) * i) / steps, fromZ + ((toZ - fromZ) * i) / steps)) {
      return false;
    }
  }
  return true;
}

// Leaves out every corner that isn't needed.
function straightened(points, blocked) {
  const kept = [points[0]];
  let at = 0;
  while (at < points.length - 1) {
    let next = points.length - 1;
    while (next > at + 1 && !clearBetween(points[at], points[next], blocked)) {
      next--;
    }
    kept.push(points[next]);
    at = next;
  }
  return kept;
}

// A list of [x, z] points from one place to another, or null if there is no way within `reach` of either of them.
// `blocked(x, z)` says where nobody can stand. The two ends themselves are never asked about.
export function findWay(from, to, blocked, reach = 3) {
  if (clearBetween(from, to, blocked)) {
    return [from, to];
  }
  const left = Math.min(from[0], to[0]) - reach;
  const top = Math.min(from[1], to[1]) - reach;
  const wide = Math.ceil((Math.max(from[0], to[0]) + reach - left) / STEP);
  const deep = Math.ceil((Math.max(from[1], to[1]) + reach - top) / STEP);
  const cellOf = ([x, z]) => Math.round((x - left) / STEP) + Math.round((z - top) / STEP) * wide;
  const placeOf = (cell) => [left + (cell % wide) * STEP, top + Math.floor(cell / wide) * STEP];
  const start = cellOf(from);
  const end = cellOf(to);
  const walked = new Map([[start, 0]]);
  const cameFrom = new Map();
  const open = [[start, 0]];
  const done = new Set();
  while (open.length) {
    let best = 0;
    for (let i = 1; i < open.length; i++) {
      best = open[i][1] < open[best][1] ? i : best;
    }
    const [[cell]] = open.splice(best, 1);
    if (cell === end) {
      const points = [];
      for (let at = cell; at !== undefined; at = cameFrom.get(at)) {
        points.unshift(placeOf(at));
      }
      points[0] = from;
      points[points.length - 1] = to;
      return straightened(points, blocked);
    }
    if (done.has(cell)) {
      continue;
    }
    done.add(cell);
    const column = cell % wide;
    const row = Math.floor(cell / wide);
    for (const [right, down, far] of ACROSS) {
      const [nextColumn, nextRow] = [column + right, row + down];
      const next = nextColumn + nextRow * wide;
      if (nextColumn < 0 || nextRow < 0 || nextColumn >= wide || nextRow >= deep || done.has(next)) {
        continue;
      }
      const [x, z] = placeOf(next);
      const length = walked.get(cell) + far * STEP;
      if ((next !== end && blocked(x, z)) || length >= (walked.get(next) ?? Infinity)) {
        continue;
      }
      walked.set(next, length);
      cameFrom.set(next, cell);
      open.push([next, length + Math.hypot(x - to[0], z - to[1])]);
    }
  }
  return null;
}
