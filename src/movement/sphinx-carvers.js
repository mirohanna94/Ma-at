// The people who make a road of sphinxes, once the road itself is laid. One team drags a rough block along it and turns it in to
// its place, and goes back for the next. Around every block that stands there already, carvers cut the sphinx out of it.
import { putThing } from "../art/river-life-models.js";
import { sphinxesOf } from "../art/road-marks.js";
import { COUNTRY } from "../art/small-scenes.js";
import { clamp } from "../lib/maths.js";
import { SPHINX_ROWS, sphinxPairs } from "../map/road-lines.js";
import { isGoingOn } from "../roads/road-progress.js";
import { CARVED } from "../roads/sphinx-stages.js";
import { drawAtWork, drawWalking } from "./river-people.js";
import { onRoad } from "./road-people.js";

const NUMBERS = 5400;
const FAR = 3.4; // how long the way is that a block is seen on
const GOES_BACK = 0.36; // of the time that one block takes, the team walks back with an empty sledge
const TURNS_IN = 0.82; // when it has arrived, and is pushed off the road to where it will stand
const TEAM = 6;
const SLEDGE_HIGH = 0.1;
const HEADS = { thebes: "ramSphinx", abydos: "pharaohSphinx" };
const WORK = ["maul", "chisel", "dress"]; // the rough work, the shape, and then the smoothing

const between = (from, to, share) => from + (to - from) * share;
const smooth = (share) => share * share * (3 - 2 * share);

// Where somebody is who has come this far along the row of sphinxes.
function onTheWay(id, far) {
  const pairs = sphinxPairs(id);
  const { apart } = SPHINX_ROWS[id];
  const at = clamp(far / apart, 0, pairs.length - 1.001);
  const i = Math.floor(at);
  const [one, next] = [pairs[i], pairs[i + 1]];
  return {
    x: between(one.x, next.x, at - i),
    z: between(one.z, next.z, at - i),
    ahead: Math.atan2(next.x - one.x, next.z - one.z),
    side: one.side,
  };
}

function placeOf(id, n) {
  const { size, out } = SPHINX_ROWS[id];
  const { x, z, side } = sphinxPairs(id)[Math.floor(n / 2)];
  const way = n % 2 ? 1 : -1;
  return {
    x: x + side[0] * way * out,
    z: z + side[1] * way * out,
    facing: Math.atan2(-side[0] * way, -side[1] * way),
    size,
    side,
    way,
    far: Math.floor(n / 2) * SPHINX_ROWS[id].apart,
  };
}

let roadNow = ""; // the one they are working on
const lay = (name, x, z, turn, size, lift = 0) =>
  putThing(name, x, onRoad(roadNow, x, z) + lift, z, turn, size);

function rope(from, to, lift) {
  const long = Math.hypot(to.x - from.x, to.z - from.z);
  lay(
    "rope",
    (from.x + to.x) / 2,
    (from.z + to.z) / 2,
    Math.atan2(-(to.z - from.z), to.x - from.x),
    [long / COUNTRY, 1, 1],
    lift,
  );
}

// `share` is how far this block has come, from 0 to 1. With `back`, the team fetches it first.
function dragIn(road, n, share, time, moving, back) {
  const { id, taken } = road;
  const place = placeOf(id, n);
  const start = Math.max(0, place.far - FAR);
  const goesBack = back && share < GOES_BACK;
  const [from, to] = back ? [GOES_BACK, TURNS_IN] : [0, 0.9];
  const pulled = goesBack ? 1 - share / GOES_BACK : clamp((share - from) / (to - from), 0, 1);
  const turnsIn = goesBack ? 0 : smooth(clamp((share - to) / (1 - to), 0, 1));
  const far = between(start, place.far, pulled);
  const spot = onTheWay(id, far);
  const ahead = spot.ahead + (goesBack ? Math.PI : 0);
  const forward = [Math.sin(ahead), Math.cos(ahead)];
  const across = [Math.cos(ahead), -Math.sin(ahead)];
  const long = 0.7 * place.size;
  const numbers = NUMBERS + (back ? 0 : (n % 6) * TEAM);

  // The sledge stays on the road while the block is levered off it.
  lay("stoneSledge", spot.x, spot.z, ahead, [
    (0.4 * place.size) / 0.56 / COUNTRY,
    0.8,
    long / 1.05 / COUNTRY,
  ]);
  if (!goesBack) {
    let turn = place.facing - spot.ahead;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    lay(
      taken ? HEADS[id] : "sphinxRough",
      between(spot.x, place.x, turnsIn),
      between(spot.z, place.z, turnsIn),
      spot.ahead + turn * turnsIn,
      place.size / COUNTRY,
      SLEDGE_HIGH * (1 - turnsIn),
    );
  }
  const beside = (along, out) => [
    spot.x + forward[0] * along + across[0] * out,
    spot.z + forward[1] * along + across[1] * out,
  ];
  const hold = { x: spot.x + forward[0] * long * 0.45, z: spot.z + forward[1] * long * 0.45 };
  for (let i = 0; i < TEAM; i++) {
    const row = Math.floor(i / 2);
    const out = i % 2 ? 0.055 : -0.055;
    if (turnsIn && i < 4) {
      // Two push from the far side, and two with poles see to it that it doesn't tip.
      const at = between(0, 1, turnsIn);
      const [x, z] = [between(spot.x, place.x, at), between(spot.z, place.z, at)];
      const away = [Math.sin(place.facing), Math.cos(place.facing)];
      const [wide, deep] = i < 2 ? [out, 0.42 * place.size + 0.06] : [out * 4.2, 0.1 * place.size];
      drawWalking(
        x + away[0] * deep + away[1] * wide,
        z + away[1] * deep - away[0] * wide,
        place.facing + Math.PI,
        turnsIn * 0.24,
        numbers + i,
        { load: i < 2 ? "push" : "stick", amount: moving ? 0.6 : 0, y: onRoad(id, x, z) },
      );
      continue;
    }
    const [x, z] = beside(long * 0.5 + 0.16 + row * 0.13, out);
    if (!moving || turnsIn) {
      drawAtWork(
        x,
        z,
        ahead + (i % 2 ? 0.5 : -0.5),
        i % 3 ? "watch" : "wipeBrow",
        numbers + i,
        time * 2 + i,
        { y: onRoad(id, x, z) },
      );
      continue;
    }
    const walked = Math.abs(far - (goesBack ? place.far : start));
    drawWalking(x, z, ahead, walked, numbers + i, {
      load: goesBack && row ? undefined : "haul",
      amount: goesBack ? 1 : 0.75,
      y: onRoad(id, x, z),
    });
    if (row === 2) {
      rope(hold, { x, z }, 0.3);
    }
  }
}

// The carvers at one block: one with a heavy hammer while it's still rough, then two, and somebody who smooths it.
function carve(road, n, age, time) {
  const { x, z, facing, size } = placeOf(road.id, n);
  const forward = [Math.sin(facing), Math.cos(facing)];
  const across = [forward[1], -forward[0]];
  const stage = age < 3 ? 0 : age < 6 ? 1 : 2;
  const reach = 0.165 * size + 0.075;
  const people = stage === 1 ? 2 : 1;
  for (let i = 0; i < people; i++) {
    const way = (n + i) % 2 ? 1 : -1;
    const along = (i ? 0.2 : -0.14 + (Math.floor(age * 2) % 3) * 0.14) * size;
    drawAtWork(
      x + across[0] * way * reach + forward[0] * along,
      z + across[1] * way * reach + forward[1] * along,
      Math.atan2(-across[0] * way, -across[1] * way),
      i ? "chisel" : WORK[stage],
      NUMBERS + 60 + n * 2 + i,
      time * 3 + n * 1.9 + i * 2.3,
    );
  }
  lay(
    "stoneChips",
    x + forward[0] * 0.38 * size,
    z + forward[1] * 0.38 * size,
    n,
    0.5 + Math.min(age, 5) * 0.12,
  );
}

export function sphinxesAreMade(road, time) {
  roadNow = road.id;
  const ages = sphinxesOf(road);
  const moving = isGoingOn(road);
  // When a whole road is built in front of somebody who is trying out the game, several blocks are on their way at once.
  const teams = globalThis.maatTrying?.watching || 1;
  ages.forEach((age, n) => {
    if (age < 0 && age > -teams) {
      dragIn(road, n, 1 + age / teams, time, moving, teams === 1);
    } else if (age >= 0 && age < CARVED && !road.taken) {
      carve(road, n, age, time);
    }
  });
}
