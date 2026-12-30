// Where heaps of rubble lie. A heap is one still shape to draw, and for everybody who passes it is one plain oval on the
// ground, measured once. Nobody looks at the single stones again.
const reachOf = (values, share) => values[Math.min(values.length - 1, Math.floor(values.length * share))];
const BODY = 0.1; // half as wide as somebody walking, so that their feet stay clear as well
const TURN_OFF = 0.4; // how far ahead of the heap somebody begins to go round it, and more for a longer way round

const heaps = new Map();

// How statues that have been pulled down are shown. src/movement/falling-statues.js fills it in, so that the land doesn't have
// to know about the people who pull.
export const brokenStatues = { show: () => {} };

// `heap` is { x, z, side, out, long, wide, share }: the middle of the oval, which way it is long, which way leads into the
// open, half its length and width, and how much of it is there, from 0 to 1, so that people can move out of the way.
export const layRubble = (name, heap) => heaps.set(name, heap);
export const clearRubble = (name) => heaps.delete(name);

// The oval round a broken shape, in the shape's own measure. The few chips that rolled furthest don't count.
export function outlineOf(shape, side) {
  const { position } = shape.attributes;
  const [along, across] = [[], []];
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) > 0.02) {
      const [x, z] = [position.getX(i), position.getZ(i)];
      along.push(x * side.x + z * side.z);
      across.push(x * side.z - z * side.x);
    }
  }
  const [[near, far], [left, right]] = [along, across].map((values) => {
    values.sort((one, other) => one - other);
    return values.length ? [reachOf(values, 0.03), reachOf(values, 0.97)] : [0, 0];
  });
  const [middle, aside] = [(near + far) / 2, (left + right) / 2];
  return {
    x: side.x * middle + side.z * aside,
    z: side.z * middle - side.x * aside,
    long: ((far - near) / 2) * 1.1,
    wide: ((right - left) / 2) * 1.1,
  };
}

export function inRubble(x, z) {
  for (const { x: heapX, z: heapZ, side, long, wide, share } of heaps.values()) {
    const [dx, dz] = [x - heapX, z - heapZ];
    const along = (dx * side.x + dz * side.z) / long;
    const across = (dx * side.z - dz * side.x) / wide;
    if (share > 0.5 && along * along + across * across < 1) {
      return true;
    }
  }
  return false;
}

// For those who have business with the heap itself.
let atTheHeap = false;
export function withinRubble(draw) {
  atTheHeap = true;
  try {
    draw();
  } finally {
    atTheHeap = false;
  }
}

// Where somebody is who would have been at this place, looking or walking this way, if they go round the heaps. Everybody
// keeps their own way ahead and only moves over to one side, so nobody jumps or turns back.
export function roundRubble(x, z, turn) {
  if (atTheHeap) {
    return [x, z];
  }
  for (const heap of heaps.values()) {
    if (Math.abs(x - heap.x) > 4 || Math.abs(z - heap.z) > 4 || !heap.share) {
      continue;
    }
    const { side, out } = heap;
    const ahead = { x: Math.sin(turn), z: Math.cos(turn) };
    const over = { x: ahead.z, z: -ahead.x };
    const [dx, dz] = [x - heap.x, z - heap.z];
    let aside = dx * over.x + dz * over.z;
    // Past the front of a city they go round on the open side, not between the heap and the wall.
    const open = over.x * out.x + over.z * out.z;
    if (Math.abs(open) > 0.5 ? open < 0 : aside < 0) {
      over.x *= -1;
      over.z *= -1;
      aside *= -1;
    }
    const halfOf = (way) =>
      Math.hypot(
        (way.x * side.x + way.z * side.z) * (heap.long + BODY),
        (way.x * side.z - way.z * side.x) * (heap.wide + BODY),
      );
    const move = halfOf(over) - aside;
    if (move <= 0 || aside < -halfOf(over)) {
      continue;
    }
    const before = Math.abs(dx * ahead.x + dz * ahead.z) - halfOf(ahead);
    const near = Math.min(1, Math.max(0, 1 - before / (TURN_OFF + move)));
    const amount = near * near * (3 - 2 * near) * heap.share * move;
    x += over.x * amount;
    z += over.z * amount;
  }
  return [x, z];
}
