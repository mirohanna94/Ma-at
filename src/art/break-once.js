// Breaks a thing for real, once. The model is cut into rough pieces, they fall with weights of their own, and when they lie
// still the whole heap becomes one plain shape. From then on it costs as much to draw as any other model.
// The same seed always breaks the same way, so a saved game only has to keep the seed.
//
//   const fall = breakOnce(shape, { seed });      `shape` stands with its foot at y = 0, and has places and colours
//   scene.add(fall.group(look));                  the loose pieces, while they move
//   fall.step(seconds);                           once a frame, until fall.done
//   fall.still();                                 the heap as one shape. It first works out whatever is left of the fall
//
// To show something that broke long ago, call still() straight away.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  Matrix3,
  Mesh,
  Quaternion,
  ShapeUtils,
  Vector2,
  Vector3,
} from "three";

const RAW_STONE = new Color("#d9c9a6");
const TICK = 1 / 180;
const LONGEST = 7; // no fall takes more seconds than this
const PARTS = 9; // each corner is a place, a colour and which way it faces

export function chancesFrom(seed) {
  let state = (Math.floor(Math.abs(seed)) * 7919 + 101) % 2147483647;
  const next = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
  next();
  return next;
}
const between = (chance, low, high) => low + chance() * (high - low);

// ---- Cutting. A triangle is { corners: three lists of PARTS numbers, other: the piece behind it if it is a broken side } ----

function trianglesOf(shape) {
  const flat = shape.index ? shape.toNonIndexed() : shape;
  if (!flat.attributes.normal) {
    flat.computeVertexNormals();
  }
  const { position, color, normal } = flat.attributes;
  const corner = (i) => [
    ...[position.getX(i), position.getY(i), position.getZ(i)],
    ...(color ? [color.getX(i), color.getY(i), color.getZ(i)] : [1, 1, 1]),
    ...[normal.getX(i), normal.getY(i), normal.getZ(i)],
  ];
  return Array.from({ length: position.count / 3 }, (_, i) => ({
    corners: [0, 1, 2].map((k) => corner(i * 3 + k)),
    other: -1,
  }));
}

const nameOf = (place) => place.map((value) => Math.round(value * 2000)).join();

// The edges of a cut, put one behind the other so that each list goes once round.
function loopsOf(edges) {
  const from = new Map();
  for (const [one, other] of edges) {
    const name = nameOf(one);
    from.set(name, [...(from.get(name) ?? []), { one, other }]);
  }
  const loops = [];
  for (const starts of from.values()) {
    while (starts.length) {
      const loop = [];
      let edge = starts.pop();
      while (edge) {
        loop.push(edge.one);
        edge = from.get(nameOf(edge.other))?.pop();
      }
      if (loop.length > 2) {
        loops.push(loop);
      }
    }
  }
  return loops;
}

// Closes the hole that a cut leaves. `away` is which way the broken side faces.
function closeHole(edges, away, other, raw, chance) {
  const side = Math.abs(away.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0);
  const across = new Vector3().crossVectors(side, away).normalize();
  const up = new Vector3().crossVectors(away, across);
  const flat = ([x, y, z]) =>
    new Vector2(x * across.x + y * across.y + z * across.z, x * up.x + y * up.y + z * up.z);
  const closed = [];
  for (const loop of loopsOf(edges)) {
    const outline = loop.map(flat);
    for (const [a, b, c] of ShapeUtils.triangulateShape(outline, [])) {
      const light = 0.8 + chance() * 0.2;
      const places = [loop[a], loop[b], loop[c]];
      const [one, two, three] = places.map((place) => new Vector3(...place));
      if (two.clone().sub(one).cross(three.clone().sub(one)).dot(away) < 0) {
        places.reverse();
      }
      closed.push({
        corners: places.map((place) => [
          ...place,
          raw.r * light,
          raw.g * light,
          raw.b * light,
          ...away.toArray(),
        ]),
        other,
      });
    }
  }
  return closed;
}

// Keeps what is behind the plane.
function cutOff(triangles, point, away, other, raw, chance) {
  const kept = [];
  const edges = [];
  const offset = point.dot(away);
  for (const triangle of triangles) {
    const { corners } = triangle;
    const over = corners.map(([x, y, z]) => x * away.x + y * away.y + z * away.z - offset);
    if (over.every((value) => value <= 0)) {
      kept.push(triangle);
      continue;
    }
    if (over.every((value) => value > 0)) {
      continue;
    }
    const left = [];
    const crossings = [];
    for (let k = 0; k < 3; k++) {
      const next = (k + 1) % 3;
      if (over[k] <= 0) {
        left.push(corners[k]);
      }
      if (over[k] <= 0 !== over[next] <= 0) {
        const share = over[k] / (over[k] - over[next]);
        const between = corners[k].map((value, part) => value + (corners[next][part] - value) * share);
        left.push(between);
        crossings.push({ place: between.slice(0, 3), leaves: over[k] <= 0 });
      }
    }
    for (let k = 1; k + 1 < left.length; k++) {
      kept.push({ corners: [left[0], left[k], left[k + 1]], other: triangle.other });
    }
    const [leaves, comes] = crossings[0].leaves ? crossings : [crossings[1], crossings[0]];
    edges.push([comes.place, leaves.place]);
  }
  return edges.length ? kept.concat(closeHole(edges, away, other, raw, chance)) : kept;
}

// Every piece is what lies nearest to one of the middles. A little unevenness keeps the cuts from being too neat.
function shatter(shape, middles, raw, chance) {
  const all = trianglesOf(shape);
  return middles
    .map((middle, number) => {
      let left = all;
      middles.forEach((other, otherNumber) => {
        if (other !== middle && left.length) {
          const away = other.clone().sub(middle).normalize();
          left = cutOff(left, middle.clone().add(other).multiplyScalar(0.5), away, otherNumber, raw, chance);
        }
      });
      return { number, triangles: left };
    })
    .filter(({ triangles }) => triangles.length > 3);
}

// Middles for the pieces, inside the thing and not too near to each other.
function middlesIn(shape, count, chance) {
  const { position } = shape.attributes;
  const { min, max } = shape.boundingBox;
  const size = max.clone().sub(min);
  const near = Math.cbrt((size.x * size.y * size.z) / count) * 0.62;
  const middles = [];
  for (let tries = 0; tries < count * 40 && middles.length < count; tries++) {
    // Halfway between two corners at about the same height is mostly inside.
    const one = Math.floor(chance() * position.count);
    const two = Math.floor(chance() * position.count);
    const place = new Vector3().fromBufferAttribute(position, one);
    const across = new Vector3().fromBufferAttribute(position, two);
    if (Math.abs(place.y - across.y) > size.y * 0.12) {
      continue;
    }
    place.lerp(across, between(chance, 0.25, 0.75));
    if (middles.every((middle) => middle.distanceTo(place) > near)) {
      middles.push(place);
    }
  }
  return middles;
}

// ---- Falling ----

const DIRECTIONS = [-1, 0, 1]
  .flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => new Vector3(x, y, z))))
  .filter((way) => way.lengthSq() > 0);

// The corners that stick out furthest are the ones that touch the ground.
function tipsOf(places) {
  const tips = new Set();
  for (const way of DIRECTIONS) {
    let best = null;
    let far = -Infinity;
    for (const place of places) {
      const along = place.dot(way);
      if (along > far) {
        far = along;
        best = place;
      }
    }
    tips.add(best);
  }
  return [...tips];
}

function volumeAndMiddle(triangles) {
  let volume = 0;
  const middle = new Vector3();
  const mean = new Vector3();
  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  for (const { corners } of triangles) {
    [a, b, c].forEach((place, k) => place.fromArray(corners[k]));
    const part = a.dot(b.clone().cross(c)) / 6;
    volume += part;
    middle.addScaledVector(a.add(b).add(c), part / 4);
    mean.addScaledVector(a, 1 / 3 / triangles.length);
  }
  return volume > 1e-7 ? { volume, middle: middle.divideScalar(volume) } : { volume: 1e-6, middle: mean };
}

// Some pieces that move as one. `at` is where its weight is, and the pieces keep their own places round it.
function bodyOf(pieces) {
  const parts = pieces.map((piece) => piece.weight);
  const volume = parts.reduce((sum, part) => sum + part.volume, 0);
  const middle = parts.reduce(
    (sum, part) => sum.addScaledVector(part.middle, part.volume / volume),
    new Vector3(),
  );
  const tips = tipsOf(pieces.flatMap((piece) => piece.tips)).map((tip) => tip.clone().sub(middle));
  const reach = [0, 1, 2].map((axis) => {
    const values = tips.map((tip) => tip.getComponent(axis));
    return Math.max(...values) - Math.min(...values);
  });
  // As heavy to turn as a box of the same size, a little easier because the corners of it are missing.
  const lazy = (one, other) => Math.max(1e-7, (volume * (one * one + other * other)) / 15);
  return {
    pieces,
    tips,
    middle,
    mass: volume,
    turns: new Vector3(
      1 / lazy(reach[1], reach[2]),
      1 / lazy(reach[0], reach[2]),
      1 / lazy(reach[0], reach[1]),
    ),
    round: Math.min(...reach) * 0.42 + Math.cbrt(volume) * 0.18,
    at: middle.clone(),
    turn: new Quaternion(),
    speed: new Vector3(),
    spin: new Vector3(),
    quiet: 0,
    still: false,
    hit: 0,
  };
}

const arm = new Vector3();
const velocity = new Vector3();
const push = new Vector3();
const inner = new Vector3();
const back = new Quaternion();
const turnStep = new Quaternion();

// How much a push at the end of `reach` turns the body, as a turning speed.
function turnedBy(body, reach, force, out) {
  inner.crossVectors(reach, force);
  back.copy(body.turn).invert();
  return out.copy(inner.applyQuaternion(back).multiply(body.turns).applyQuaternion(body.turn));
}

const spinPush = new Vector3();
const lean = new Vector3();
function pushAt(body, reach, way, amount) {
  push.copy(way).multiplyScalar(amount);
  body.speed.addScaledVector(push, 1 / body.mass);
  body.spin.add(turnedBy(body, reach, push, spinPush));
}
function stiffness(body, reach, way) {
  turnedBy(body, reach, way, spinPush);
  return 1 / body.mass + lean.crossVectors(spinPush, reach).dot(way);
}

const UP = new Vector3(0, 1, 0);
const slide = new Vector3();
const contactWay = new Vector3();

export function breakOnce(
  shape,
  {
    seed = 1,
    pieces = 0, // how many, or 0 to leave it to chance
    raw = RAW_STONE,
    foot = 0, // how high the plinth is that it stands on
    ledge = 0, // half the width of that plinth, or [half its width, half its depth]
    ways = null, // the directions it may be pulled over in, as angles; any when left out
    heavy = 3.4, // how fast it comes down
    crumbles = true, // whether it falls over in one, and only breaks once it hits the ground
    collapses = false, // for a house: it comes apart where it stands, and whatever is high up falls in towards the middle
  } = {},
) {
  const chance = chancesFrom(seed);
  const [ledgeX, ledgeZ] = Array.isArray(ledge) ? ledge : [ledge, ledge];
  if (!shape.boundingBox) {
    shape.computeBoundingBox();
  }
  const height = shape.boundingBox.max.y;
  const gravity = heavy * height;
  const count = pieces || Math.round(between(chance, 9, 19));
  // How easily what is left breaks again: some statues end in a few great lumps, and some in gravel.
  const brittle = between(chance, 0.35, 1.5);
  const cut = shatter(shape, middlesIn(shape, count, chance), raw, chance).map(({ number, triangles }) => {
    const places = triangles.flatMap(({ corners }) =>
      corners.map((corner) => new Vector3().fromArray(corner)),
    );
    return { number, triangles, weight: volumeAndMiddle(triangles), tips: tipsOf(places) };
  });
  // At first it breaks into a few lumps, each of several pieces, along lines that slant.
  const lumps = 1 + Math.floor(between(chance, 1.3, 4.3));
  const slant = between(chance, -0.5, 0.5);
  const cracks = Array.from({ length: lumps - 1 }, () => between(chance, 0.15, 0.85) * height).sort(
    (one, other) => one - other,
  );
  const lumpOf = ({ weight: { middle } }) =>
    cracks.filter((crack) => middle.y + middle.x * slant > crack).length;
  const way = ways ? ways[Math.floor(chance() * ways.length)] + between(chance, -0.3, 0.3) : chance() * 6.283;
  const falls = new Vector3(Math.sin(way), 0, Math.cos(way));
  const axis = new Vector3().crossVectors(UP, falls);
  const { min, max } = shape.boundingBox;
  const edge = new Vector3(falls.x > 0 ? max.x : min.x, 0, falls.z > 0 ? max.z : min.z).multiply(
    new Vector3(Math.abs(falls.x), 0, Math.abs(falls.z)),
  );
  edge.y = 0;

  const groundAt = (x, z) => (Math.abs(x) < ledgeX && Math.abs(z) < ledgeZ ? foot : 0);
  let bodies = [];
  let tipping = crumbles && !collapses ? { angle: 0.02, speed: 0.12 } : null;
  let age = 0;
  let rest = 0;
  let firstHit = 0;
  const lift = new Vector3(0, foot, 0);

  const whole = bodyOf(cut);
  whole.at.add(lift);
  bodies.push(whole);

  function release(body, groups, burst) {
    bodies = bodies.filter((one) => one !== body);
    for (const group of groups) {
      const part = bodyOf(group);
      const reach = part.middle.clone().sub(body.middle).applyQuaternion(body.turn);
      part.at.copy(body.at).add(reach);
      part.turn.copy(body.turn);
      part.spin
        .copy(body.spin)
        .add(new Vector3(chance() - 0.5, chance() - 0.5, chance() - 0.5).multiplyScalar(burst * 5));
      part.speed.copy(body.speed).add(inner.crossVectors(body.spin, reach));
      reach.y = Math.abs(reach.y) * 0.4;
      part.speed.addScaledVector(reach.normalize(), burst * height * between(chance, 0.3, 1.1));
      bodies.push(part);
    }
  }

  if (collapses) {
    const loose = cut.map((piece) => [piece]);
    release(whole, loose, 0.03);
    for (const body of bodies) {
      // The higher a piece is, the more it leans inwards. The lowest often stay standing.
      const high = body.at.y / height;
      slide.set(-body.at.x, 0, -body.at.z);
      body.speed.addScaledVector(slide, high * between(chance, 1, 3));
      body.spin.multiplyScalar(high * 2);
      body.spin.addScaledVector(lean.crossVectors(UP, slide).normalize(), high * between(chance, 0.4, 2.4));
    }
  }

  function tip() {
    tipping.speed += ((gravity / height) * 1.45 * Math.sin(tipping.angle) + 0.25) * TICK;
    tipping.angle += tipping.speed * TICK;
    whole.turn.setFromAxisAngle(axis, tipping.angle);
    const pivot = edge.clone().add(lift);
    whole.at.copy(whole.middle).sub(edge).applyQuaternion(whole.turn).add(pivot);
    const touches = whole.tips.some((place) => {
      arm.copy(place).applyQuaternion(whole.turn).add(whole.at);
      return arm.y < groundAt(arm.x, arm.z) - 0.002 && arm.distanceTo(pivot) > height * 0.35;
    });
    if (!touches && tipping.angle < 2.2) {
      return;
    }
    whole.spin.copy(axis).multiplyScalar(tipping.speed);
    whole.speed.crossVectors(whole.spin, whole.at.clone().sub(pivot));
    tipping = null;
    firstHit = age;
    const groups = new Map();
    cut.forEach((piece) => {
      const lump = lumpOf(piece);
      groups.set(lump, [...(groups.get(lump) ?? []), piece]);
    });
    release(whole, [...groups.values()], 0.12);
  }

  function meetGround(body) {
    let deepest = 0;
    let sideways = 0;
    let hardest = 0;
    contactWay.set(0, 0, 0);
    for (const place of body.tips) {
      arm.copy(place).applyQuaternion(body.turn);
      const x = body.at.x + arm.x;
      const y = body.at.y + arm.y;
      const z = body.at.z + arm.z;
      const deep = groundAt(x, z) - y;
      if (deep <= 0) {
        continue;
      }
      // Far below the top of the plinth means that it has come against the side of it.
      if (y < foot - 0.05 && deep > 0.05) {
        const [outX, outZ] = [ledgeX - Math.abs(x), ledgeZ - Math.abs(z)];
        const alongX = outX < outZ;
        const out = Math.min(outX, outZ);
        if (out > sideways) {
          sideways = out;
          contactWay.set(alongX ? Math.sign(x) : 0, 0, alongX ? 0 : Math.sign(z));
        }
        continue;
      }
      deepest = Math.max(deepest, deep);
      velocity.crossVectors(body.spin, arm).add(body.speed);
      const down = velocity.y;
      if (down < 0) {
        hardest = Math.max(hardest, -down);
        const bounce = down < -height * 0.9 ? 1.12 : 1;
        const amount = (-down * bounce) / stiffness(body, arm, UP);
        pushAt(body, arm, UP, amount);
        velocity.crossVectors(body.spin, arm).add(body.speed);
        slide.set(velocity.x, 0, velocity.z);
        const fast = slide.length();
        if (fast > 1e-5) {
          slide.divideScalar(-fast);
          pushAt(body, arm, slide, Math.min(amount * 0.7, fast / stiffness(body, arm, slide)));
        }
      }
    }
    body.at.y += Math.min(deepest * 0.35, height * 0.02);
    if (sideways) {
      body.at.addScaledVector(contactWay, Math.min(sideways, height * 0.02));
      const into = body.speed.dot(contactWay);
      if (into < 0) {
        body.speed.addScaledVector(contactWay, -into);
      }
    }
    return { touches: deepest > 0, sunk: deepest > height * 0.012, hardest };
  }

  // Pieces are kept apart as if they were balls, which is enough to make a heap.
  function meetEachOther() {
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const [one, other] = [bodies[i], bodies[j]];
        if (one.still && other.still) {
          continue;
        }
        slide.subVectors(other.at, one.at);
        const far = slide.length();
        const deep = one.round + other.round - far;
        if (deep <= 0 || far < 1e-5) {
          continue;
        }
        slide.divideScalar(far);
        // What already lies still is not moved any more.
        const share = one.still ? 0 : other.still ? 1 : other.mass / (one.mass + other.mass);
        const apart = Math.min(deep * 0.12, height * 0.006);
        one.at.addScaledVector(slide, -apart * share);
        other.at.addScaledVector(slide, apart * (1 - share));
        const closing = other.speed.dot(slide) - one.speed.dot(slide);
        if (closing < 0) {
          one.speed.addScaledVector(slide, closing * share);
          other.speed.addScaledVector(slide, -closing * (1 - share));
        }
      }
    }
  }

  function tick() {
    age += TICK;
    if (tipping) {
      tip();
      return;
    }
    const breaking = [];
    for (const body of bodies) {
      if (body.still) {
        continue;
      }
      body.speed.y -= gravity * TICK;
      if (collapses) {
        body.round = Math.min(body.round, height * 0.09); // they lie on top of each other, and not side by side
        // The streets beside it stay open.
        for (const side of ["x", "z"]) {
          const out = Math.abs(body.at[side]) - Math.max(-min[side], max[side]) * 0.92;
          if (out > 0) {
            body.speed[side] -= Math.sign(body.at[side]) * out * 60 * TICK * height;
          }
        }
      }
      // A thin splinter that is hit at its tip would otherwise be flung out of sight.
      body.speed.clampLength(0, height * 2.6);
      body.spin.clampLength(0, 16);
      body.at.addScaledVector(body.speed, TICK);
      const turning = body.spin.length();
      if (turning > 1e-6) {
        turnStep.setFromAxisAngle(slide.copy(body.spin).divideScalar(turning), turning * TICK);
        body.turn.premultiply(turnStep).normalize();
      }
      const { touches, sunk, hardest } = meetGround(body);
      if (touches) {
        body.speed.multiplyScalar(1 - 2.5 * TICK);
        body.spin.multiplyScalar(1 - 8 * TICK);
      }
      if (body.pieces.length > 1 && hardest * brittle > height * 0.95) {
        breaking.push(body);
      }
      const slow = body.speed.length() < height * 0.09 && body.spin.length() < 0.55;
      body.quiet = slow && touches && !sunk ? body.quiet + TICK : Math.max(0, body.quiet - TICK * 0.5);
      if (body.quiet > 0.22) {
        body.still = true;
        body.speed.set(0, 0, 0);
        body.spin.set(0, 0, 0);
      }
    }
    for (const body of breaking) {
      // Mostly into single pieces, with here and there two or three that hold together.
      const loose = [...body.pieces].sort(() => chance() - 0.5);
      const groups = [];
      while (loose.length) {
        const first = loose.pop();
        const group = [first];
        if (loose.length && chance() > brittle * 0.7) {
          loose.sort(
            (one, other) =>
              other.weight.middle.distanceTo(first.weight.middle) -
              one.weight.middle.distanceTo(first.weight.middle),
          );
          group.push(loose.pop());
        }
        groups.push(group);
      }
      release(body, groups, 0.22);
    }
    meetEachOther();
    rest = bodies.every((body) => body.still) ? rest + TICK : 0;
  }

  let meshes = null;
  const fall = {
    done: false,
    // Seconds since it began, and since it first hit the ground.
    get age() {
      return age;
    },
    get landed() {
      return firstHit;
    },
    // Where most of it hits the ground, from the foot of it.
    side: falls,
    step(seconds) {
      for (let left = Math.min(seconds, 0.4); left > 0 && !fall.done; left -= TICK) {
        tick();
        fall.done = rest > 0.05 || age > (collapses ? 3 : LONGEST);
      }
      meshes?.forEach(({ mesh, piece }) => place(mesh, piece));
    },
    group(look) {
      const group = new Group();
      meshes = cut.map((piece) => {
        const mesh = new Mesh(shapeOf(piece.triangles), look);
        mesh.castShadow = mesh.receiveShadow = true;
        place(mesh, piece);
        group.add(mesh);
        return { mesh, piece };
      });
      return group;
    },
    still() {
      while (!fall.done) {
        fall.step(0.1);
      }
      const corners = [];
      const turned = new Matrix3();
      const [spot, facing] = [new Vector3(), new Vector3()];
      for (const body of bodies) {
        const together = new Set(body.pieces.map(({ number }) => number));
        turned.setFromMatrix4(new Mesh().matrix.makeRotationFromQuaternion(body.turn));
        for (const piece of body.pieces) {
          for (const triangle of piece.triangles) {
            // Nobody sees the crack between two pieces that are still one.
            if (together.has(triangle.other)) {
              continue;
            }
            const moved = triangle.corners.map((corner) => {
              spot.fromArray(corner).sub(body.middle).applyMatrix3(turned).add(body.at);
              facing.fromArray(corner, 6).applyMatrix3(turned);
              return [spot.x, spot.y, spot.z, corner[3], corner[4], corner[5], facing.x, facing.y, facing.z];
            });
            if (moved.some((corner) => corner[1] > -0.004)) {
              corners.push(...moved);
            }
          }
        }
      }
      return shapeFrom(corners);
    },
  };

  function place(mesh, piece) {
    const body = bodies.find((one) => one.pieces.includes(piece));
    mesh.quaternion.copy(body.turn);
    mesh.position.copy(body.middle).multiplyScalar(-1).applyQuaternion(body.turn).add(body.at);
  }
  return fall;
}

const shapeOf = (triangles) => shapeFrom(triangles.flatMap(({ corners }) => corners));

function shapeFrom(corners) {
  const lists = [0, 3, 6].map((from) => {
    const list = new Float32Array(corners.length * 3);
    corners.forEach((corner, i) => list.set(corner.slice(from, from + 3), i * 3));
    return list;
  });
  const shape = new BufferGeometry();
  ["position", "color", "normal"].forEach((name, i) =>
    shape.setAttribute(name, new BufferAttribute(lists[i], 3)),
  );
  if (corners.some((corner) => corner.length !== PARTS)) {
    throw new Error("A broken piece has a corner that is not whole.");
  }
  return shape;
}
