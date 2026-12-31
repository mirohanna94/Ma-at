// The way round what stands on the ground. It imports nothing, so that it can be tried by itself.

const ROOM = 0.1; // that somebody keeps between them and a thing
// From the land to the thing's own middle and sides.
function seenFrom({ x, z, turn }, [atX, atZ]) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  return [(atX - x) * cos - (atZ - z) * sin, (atX - x) * sin + (atZ - z) * cos];
}
// How far from its sides, or less than nothing for somebody who is in it.
function clearOf(thing, at) {
  const [along, across] = seenFrom(thing, at);
  return Math.max(Math.abs(along) - thing.long, Math.abs(across) - thing.wide);
}

// Whether the straight line between two places goes through a thing.
function crosses(thing, from, to) {
  const [ones, others] = [seenFrom(thing, from), seenFrom(thing, to)];
  let [enters, leaves] = [0, 1];
  for (const [axis, half] of [thing.long + thing.room, thing.wide + thing.room].entries()) {
    const step = others[axis] - ones[axis];
    if (Math.abs(step) < 1e-6) {
      if (Math.abs(ones[axis]) >= half) {
        return false;
      }
      continue;
    }
    const ends = [(-half - ones[axis]) / step, (half - ones[axis]) / step];
    enters = Math.max(enters, Math.min(...ends));
    leaves = Math.min(leaves, Math.max(...ends));
  }
  return leaves - enters > 1e-6;
}

// The shortest way past the corners of the things that lie in between. Each: x, z and turn, and half as `long` and `wide` as it is.
export function wayRound(from, to, things) {
  const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const reach = Math.hypot(to[0] - from[0], to[1] - from[1]) / 2 + 1.2;
  // Somebody who already stands closer to a thing than that doesn't have to step back first.
  const near = things
    .filter((thing) => Math.hypot(thing.x - middle[0], thing.z - middle[1]) < reach)
    .map((thing) => ({
      ...thing,
      room: Math.min(ROOM, clearOf(thing, from) - 0.005, clearOf(thing, to) - 0.005),
    }))
    .filter(({ room }) => room > -0.005);
  const free = (one, other) => !near.some((thing) => crosses(thing, one, other));
  if (free(from, to)) {
    return [to];
  }
  const corners = near.flatMap(({ x, z, turn, long, wide }) => {
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    return [-1, 1].flatMap((a) =>
      [-1, 1].map((b) => {
        const [along, across] = [a * (long + ROOM + 0.01), b * (wide + ROOM + 0.01)];
        return [x + along * cos + across * sin, z - along * sin + across * cos];
      }),
    );
  });
  const open = corners.filter((spot) => near.every((thing) => clearOf(thing, spot) >= thing.room));
  const spots = [from, ...open, to];
  const far = spots.map((_, i) => (i ? Infinity : 0));
  const before = [];
  const left = new Set(spots.keys());
  while (left.size) {
    const here = [...left].reduce((one, other) => (far[other] < far[one] ? other : one));
    left.delete(here);
    if (far[here] === Infinity || here === spots.length - 1) {
      break;
    }
    for (const next of left) {
      const length = far[here] + Math.hypot(spots[next][0] - spots[here][0], spots[next][1] - spots[here][1]);
      if (length < far[next] && free(spots[here], spots[next])) {
        far[next] = length;
        before[next] = here;
      }
    }
  }
  const way = [];
  for (let at = spots.length - 1; at > 0; at = before[at] ?? 0) {
    way.unshift(spots[at]);
  }
  return way;
}
