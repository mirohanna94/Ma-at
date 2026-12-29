// The birds that live at the water, each kind where it likes to be: herons and ibises in the shallows, geese on the grass, ducks
// on still water, pelicans on the lake and the coast, and flamingos in the salt shallows. What flies high is in sky.js.
import { groundHeight } from "../art/ground.js";
import { beating, putWild } from "../art/wild-models.js";
import { clamp, lerp, TAU } from "../lib/maths.js";
import { CITY_SPOTS, riverZ } from "../map/geography.js";
import { unevenness } from "../map/land-spots.js";
import { BANK_ANIMALS, DUCK_WATERS, FLAMINGO_WATERS, PELICAN_WATERS } from "../map/wild-spots.js";
import { state } from "../rules/state.js";
import { bankWorkStandsOn } from "./bank-work.js";
import { view } from "./camera.js";
import { drawRing } from "./fish.js";
import { workAt } from "./river-clock.js";
import { landShows, waterTop } from "./river-people.js";
import { bargeIsNear, glide, bySeason, inFlight, stroll } from "./wild-steps.js";
import { waterEdge } from "./river-edge.js";

const STREAM_TOP = 0.106;
const LAKE_TOP = -0.015;

// A little larger from high up, where a bird would be too small to see.
export const birdSize = () => 1 + clamp((view.d - 26) / 60, 0, 1) * 0.85;

// A quick stab at something in the water or the mud, now and then. Gives how far the neck is down, from 0 to 1.
function stab(time, number, every, long) {
  const now = (time + number * 3.7) % every;
  return now < long ? Math.sin((now / long) * Math.PI) ** 0.6 : 0;
}

export const bankZ = ({ x, side }, away, at = x) =>
  riverZ(at) + side * (glide("edge" + x + side, waterEdge(x), 0.9) + away);
const wet = (x, z) => Math.max(groundHeight(x, z), waterTop() - 0.055);

// It stands still for a long time, and then it strikes.
function heron(spot, number, time) {
  const size = birdSize();
  const up = glide("heron" + number, bargeIsNear(spot.x, 3.5) ? 1 : 0, 0.4);
  const z = bankZ(spot, -0.16);
  if (up > 0.03) {
    const {
      x,
      y,
      z: flyZ,
      turn,
    } = inFlight([spot.x, z], [spot.x, z], up, time, number, { reach: 2.6, high: 1.8, speed: 0.6 });
    putWild("heronFlying", x, waterTop() + 0.12 + y, flyZ, turn, size, beating(time * 6.5, 0.9));
    return;
  }
  const walk = stroll({ x: spot.x, z }, number, time, {
    reach: [0.4, 0.03],
    every: 21,
    walk: 7,
    stride: 0.1,
  });
  const strike = walk.moving ? 0 : stab(time, number, 11, 0.7);
  const toRiver = spot.side > 0 ? Math.PI / 2 : -Math.PI / 2;
  const waiting = clamp(walk.resting / 1.5, 0, 1);
  putWild(
    "heron",
    walk.x,
    waterTop() - 0.055,
    walk.z,
    lerp(walk.turn, toRiver + Math.sin(number) * 0.6, waiting),
    size,
    {
      legs: walk.legs,
      lift: walk.lift,
      neck: -0.12 - Math.sin(time * 0.5 + number) * 0.05 - strike * 1.75,
      tilt: -strike * 0.2,
    },
  );
  if (strike) {
    const ahead = -spot.side * 0.18 * size;
    drawRing(walk.x, walk.z + ahead, ((time + number * 3.7) % 11) / 1.6, 0.16, false);
  }
}

// Sacred ibises, walking about in the mud and feeling for food with their bills.
export function ibises(spot, number, time, many = 5) {
  const size = birdSize() * 1.05;
  const round = (time + spot.chance * 60) % 46;
  const up = glide("ibis" + number, bargeIsNear(spot.x) || round < 7 ? 1 : 0, 0.42);
  // At planting they follow the plough, and eat what it turns up.
  const byCity = CITY_SPOTS.some((city) => city.s === spot.side && Math.abs(city.x - spot.x) < 5.5); // canals there
  const inland = glide("inland" + number, workAt(spot.x).season === 1 && !byCity ? 0.6 : 0.05, 0.15);
  const middle = [spot.x, bankZ(spot, inland)];
  for (let i = 0; i < many; i++) {
    const home = {
      x: spot.x + (unevenness(i, number) - 0.5) * 1.3,
      z: middle[1] + spot.side * (unevenness(number, i) - 0.35) * 0.32,
    };
    const rise = clamp(up * 1.5 - (i / many) * 0.5, 0, 1); // one after the other
    const walk = stroll(home, number + i, time, {
      reach: [0.2, 0.06],
      every: 9 + i,
      walk: 2.6,
      stride: 0.09,
    });
    if (rise > 0.03) {
      const { x, y, z, turn } = inFlight([walk.x, walk.z], middle, rise, time, i);
      putWild("ibisFlying", x, wet(walk.x, walk.z) + 0.1 + y, z, turn, size, beating(time * 11 + i * 2));
      continue;
    }
    const peck = walk.moving ? 0.25 : stab(time, i * 1.9 + number, 2.6 + (i % 3) * 0.5, 1.3);
    putWild("ibis", walk.x, wet(walk.x, walk.z), walk.z, walk.turn, size, {
      legs: walk.legs,
      lift: walk.lift,
      neck: -peck * 1.25,
      tilt: -peck * 0.32,
    });
  }
}

// A pair and, once the young have hatched, a row of goslings behind them. They graze, and sometimes they all swim.
const YOUNG = [0, 4, 3];
function geese(spot, number, time) {
  const size = birdSize();
  const swims =
    Math.sin(time * 0.045 + spot.chance * TAU) > 0.35 ||
    (bargeIsNear(spot.x, 4) === false && spot.chance > 0.85);
  const out = glide("geese" + number, swims ? 1 : 0, 0.13);
  const young = glide("young" + number, YOUNG[state.season], 0.5);
  const away = lerp(0.42, -0.24, out);
  const lead = { x: spot.x, z: 0 };
  const swimming = clamp((0.12 - away) / 0.2, 0, 1);
  const row = (i, late) => {
    const at = stroll(lead, number, time - late, { reach: [0.65, 0.1], every: 17, walk: 9, stride: 0.09 });
    const x = at.x;
    const z = bankZ(spot, away + (i % 2) * 0.09, x) + at.z;
    const y = lerp(Math.max(groundHeight(x, z), 0.085), waterTop() - 0.05, swimming);
    return { ...at, x, y, z };
  };
  for (let i = 0; i < 2; i++) {
    const { x, y, z, turn, legs, lift, moving } = row(i, i * 1.1);
    const graze = moving || swimming > 0.5 ? 0 : stab(time, number + i * 2.3, 4.6, 2.7);
    putWild("goose", x, y + Math.sin(time * 1.8 + i) * 0.004 * swimming, z, turn, size, {
      legs: legs * (1 - swimming),
      lift: lift * (1 - swimming),
      neck: -graze * 1.95 + Math.sin(time * 0.7 + i * 2) * 0.06,
      tilt: -graze * 0.12,
    });
  }
  for (let i = 0; i < Math.ceil(young); i++) {
    const { x, y, z, turn, legs, lift } = row(i, 1.6 + i * 0.42);
    putWild("gosling", x, y + 0.02 * swimming, z, turn, size * clamp(young - i, 0, 1), { legs, lift });
  }
}

// It hangs in the air over the water on beating wings, drops like a stone, and comes up again.
function kingfisher(spot, number, time) {
  const every = 13;
  const now = (time + number * 2.9) % every;
  const hover = 0.62;
  const drop = clamp(now / 0.4, 0, 1);
  const rise = clamp((now - 0.55) / 1.6, 0, 1);
  const y = hover * (1 - drop * drop) + hover * rise * rise * (3 - 2 * rise);
  const x = spot.x + Math.sin(time * 0.11 + number) * 0.7;
  const z = bankZ(spot, -0.42, x);
  const falling = now < 0.45;
  putWild(
    "kingfisher",
    x,
    waterTop() + 0.03 + y,
    z,
    spot.side * 1.1 + Math.sin(time * 0.6) * 0.4,
    birdSize() * 1.25,
    {
      ...(falling ? { legs: 0.9, jaw: 0.5 } : beating(time * 24)),
      tilt: falling ? -1.35 : 0.35,
    },
  );
  drawRing(x, z, (now - 0.4) / 1.5, 0.24, false);
}

const AT_THE_BANK = { heron, geese, kingfisher, ibis: ibises };

function ducks(water, number, time, top, share) {
  const size = birdSize();
  const many = 4 + Math.floor(unevenness(water.x, water.z) * 4);
  for (let i = 0; i < many; i++) {
    // More of them the further the winter has come.
    const here = clamp(share * many - i, 0, 1);
    if (!here) {
      break;
    }
    const swim = stroll({ x: 0, z: 0 }, number + i, time, {
      reach: [water.reach, water.wide],
      every: 12 + i,
      walk: 8,
    });
    const x = water.x + swim.x * water.alongX - swim.z * water.alongZ;
    const z = water.z + swim.x * water.alongZ + swim.z * water.alongX;
    const turn = swim.turn - Math.atan2(water.alongZ, water.alongX);
    // Tail up and head under, the way ducks feed.
    const dabble = swim.moving ? 0 : stab(time, number * 0.7 + i * 2.1, 6, 2.4);
    putWild("duck", x, top - 0.042 * size + Math.sin(time * 1.7 + i) * 0.003, z, turn, size * here, {
      neck: -dabble * 0.9,
      tilt: -dabble * 1.05,
    });
    if (dabble) {
      drawRing(x, z, time * 0.7 + i * 0.3, 0.13);
    }
  }
}
// Most ducks come from the north for the winter, which is the season of sowing.
const DUCKS_IN = [0.45, 1, 0.35];

// They swim in a row, and dip their bills all together to drive the fish.
function pelicans(water, number, time, top) {
  const size = birdSize() * 1.1;
  for (let i = 0; i < 7; i++) {
    const angle = time * 0.05 + number - i * 0.42 * (0.55 / Math.min(water.wide, water.deep) + 0.12);
    const x = water.x + Math.cos(angle) * water.wide;
    const z = water.z + Math.sin(angle) * water.deep;
    const turn = -Math.atan2(Math.cos(angle) * water.deep, -Math.sin(angle) * water.wide);
    // The young are big enough in the harvest, and nobody has to fish so hard.
    const dip = stab(time - i * 0.12, number, state.season === 2 ? 26 : 9, 1.8);
    putWild("pelican", x, top - 0.062 * size + Math.sin(time * 1.5 + i) * 0.004, z, turn, size, {
      neck: -dip * 0.75,
      tilt: -dip * 0.1,
    });
    if (dip) {
      drawRing(x, z, time * 0.6 + i * 0.2, 0.22);
    }
  }
}

// They feed with their heads under water. At planting they march to and fro all together with their heads up, to choose each
// other, and in the harvest many sit on nests of mud, with grey chicks beside them.
function flamingos({ birds, lake }, number, time) {
  const size = birdSize() * 1.1;
  const x = birds[0].x;
  const nesting = glide("nesting" + number, workAt(x).season === 2 ? 1 : 0, 0.4);
  const [middleX, middleZ] = ["x", "z"].map(
    (key) => birds.reduce((sum, bird) => sum + bird[key], 0) / birds.length,
  );
  const height = (at) => Math.max(groundHeight(at.x, at.z), (lake ? LAKE_TOP : -0.1) - 0.11 * size);
  birds.forEach((bird, i) => {
    const feed = () => {
      const walk = stroll(bird, number + i, time, {
        reach: [0.14, 0.2],
        every: 15 + (i % 5),
        walk: 6,
        stride: 0.1,
      });
      // One in five has its head up to keep watch.
      const watch = glide("flamingo" + number + i, (walk.step + i) % 5 ? 0 : 1, 0.7);
      return { ...walk, neck: watch * 1.9 + Math.sin(time * 1.6 + i * 1.3) * 0.07 * (1 - watch) };
    };
    const march = () => {
      const along = Math.sin(time * 0.3);
      const speed = Math.cos(time * 0.3);
      const beat = time * 9 + i;
      return {
        x: middleX + ((i % 3) - 1) * 0.2 + unevenness(i, 7) * 0.09,
        z: middleZ + (Math.floor(i / 3) - birds.length / 6) * 0.24 + unevenness(7, i) * 0.12 + along * 0.9,
        turn: -(Math.PI / 2) * clamp(speed * 6, -1, 1),
        legs: Math.sin(beat) * 0.4 * Math.min(1, Math.abs(speed) * 2),
        lift: Math.cos(beat) * 0.7 * Math.min(1, Math.abs(speed) * 2),
        neck: 1.9 + Math.sin(time * 4 + i * 0.6) * 0.18,
      };
    };
    const sits = i % 2 === 0;
    const nest = () => ({
      ...bird,
      turn: i * 2.4,
      legs: 0,
      lie: 0.55,
      neck: 2.05 + Math.sin(time * 0.5 + i) * 0.25,
    });
    const {
      x: atX,
      z: atZ,
      turn,
      ...pose
    } = bySeason(`flamingo${number}.${i}`, x, [feed, march, sits ? nest : feed], 0.1);
    const at = { x: atX, z: atZ };
    putWild("flamingo", atX, height(at) + (sits ? 0.03 * nesting : 0), atZ, turn, size, pose);
    if (sits) {
      const bottom = height(bird);
      putWild("mudNest", bird.x, bottom, bird.z, i, nesting * size);
      const chick = stroll({ x: bird.x + 0.17, z: bird.z + 0.1 }, number + i, time, {
        reach: 0.05,
        every: 6,
        walk: 2,
      });
      putWild("flamingoChick", chick.x, bottom + 0.05, chick.z, chick.turn, nesting * size, {
        legs: chick.legs,
        lift: chick.lift,
      });
    }
  });
}

export function animateWaterBirds(time) {
  BANK_ANIMALS.forEach((spot, index) => {
    if (AT_THE_BANK[spot.kind] && landShows(spot.x) && !bankWorkStandsOn(spot.x, spot.side)) {
      AT_THE_BANK[spot.kind](spot, 100 + index * 9, time);
    }
  });
  const share = glide("ducks", DUCKS_IN[state.season], 0.15);
  DUCK_WATERS.forEach((water, index) => {
    if (landShows(water.x)) {
      ducks(water, 700 + index * 9, time, water.lake ? LAKE_TOP : STREAM_TOP, share);
    }
  });
  PELICAN_WATERS.forEach((water, index) => {
    if (landShows(water.x)) {
      pelicans(water, index * 2.3, time, water.lake ? LAKE_TOP : -0.1);
    }
  });
  FLAMINGO_WATERS.forEach((water, index) => {
    if (landShows(water.birds[0].x)) {
      flamingos(water, 900 + index * 20, time);
    }
  });
}
