// The guilds whose work is done in their own city: scribes, artists, merchants, keepers of the dead, physicians and boatmen. While nobody
// has sent them anywhere else, they have a place on the bank, and each month of the season they do something different there.
import { state } from "../rules/state.js";
import { cityModels } from "../art/city-models.js";
import { HALF_DEPTH, HALF_WIDTH } from "../art/city-buildings.js";
import { groundHeight } from "../art/ground.js";
import { drawScene } from "../art/small-scenes.js";
import { GOODS_BOAT_OUT, goodsBoat } from "./river-traffic.js";
import { putThing } from "../art/river-life-models.js";
import { allGuilds, crewOfGuild } from "../guilds/guilds.js";
import { buildersFree, cityWork } from "../guilds/city-walls.js";
import { crewsOf } from "../rules/city-crews.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { drawGuildStores } from "./guild-stores.js";
import { at, bankOf, bankWork, put, work } from "./bank-work.js";
import { workAt } from "./river-clock.js";
import { drawAtWork, drawCarrier, landShows, peopleShow, waterTop } from "./river-people.js";

const STORE_NUMBERS = 35000;
const A_MONTH = 60; // seconds that they need for a month's work while the pharaoh looks on
const ALONG = Array.from({ length: 28 }, (_, i) => (5.4 + Math.floor(i / 2) * 0.8) * (i % 2 ? -1 : 1));

// A row of things that grows or shrinks while they work. `count` may lie between two numbers: then the last one is on its way, from
// the hands of whoever makes it, or into those of whoever takes it.
const HANDS = [-0.3, 0.3, 0.28]; // along, away and how high, seen from where the row begins
function pile(
  name,
  place,
  count,
  along,
  away,
  { across = 3, step = 0.28, deep = 0.26, turn = 0, by = HANDS } = {},
) {
  for (let i = 0; i < count; i++) {
    const [atX, atZ] = [along + (i % across) * step, away + Math.floor(i / across) * deep];
    const there = Math.min(1, (count - i) * 1.6);
    const left = 1 - there * there * (3 - 2 * there);
    const lift = 0.02 + Math.sin(Math.min(1, left * 1.6) * (Math.PI / 2)) * by[2];
    put(
      name,
      place,
      atX + (along + by[0] - atX) * left,
      atZ + (away + by[1] - atZ) * left,
      turn,
      Math.min(1, there * 5),
      left ? lift : 0.02,
    );
  }
}

function boatWaits(place, along, time, cargo, count) {
  const x = goodsBoat("guild", place, along);
  if (x === null) {
    return;
  }
  const z = riverZ(x) + place.side * (riverHalfWidth(x) - GOODS_BOAT_OUT);
  const y = waterTop() + Math.sin(time * 1.3) * 0.012;
  putThing("canoe", x, y, z, Math.PI / 2, [1.6, 1.3, 1.6]);
  for (let i = 0; i < count; i++) {
    putThing(cargo, x - 0.3 + i * 0.3, y + 0.09, z, 0, 0.8);
  }
}

// ---- Scribes: letters in the sand, sheets of papyrus, copying, and rolls for the palace ----

const scribes = [
  (place, number, time) => {
    const beat = time * 3 + number;
    work(place, 0, -0.75, [0, 1], "speak", number, beat);
    for (let i = 0; i < 6; i++) {
      const along = -0.85 + (i % 3) * 0.85;
      const away = -0.05 + Math.floor(i / 3) * 0.75;
      put("sandWriting", place, along, away - 0.12);
      work(place, along, away + 0.18, [0, -1], i === 4 ? "talk" : "sit", number + 1 + i, beat + i * 2);
    }
  },
  (place, number, time, done) => {
    const beat = time * 3 + number;
    put("papyrusTable", place, -0.6, -0.2);
    work(place, -0.6, 0.15, [0, -1], "mould", number, beat);
    pile("papyrusSheet", place, 1 + done * 7, 0.25, -0.5, { step: 0.36, deep: 0.3 });
    work(place, 0.6, 0.7, [0, -1], "mould", number + 1, beat + 2);
    drawCarrier(at(place, -0.4, 0.2), at(place, 0.1, -0.2), number + 2, time, "basket", { speed: 0.3 });
    work(place, -1.1, 0.8, [1, -1], "write", number + 3, beat);
  },
  (place, number, time, done) => {
    const beat = time * 3 + number;
    for (let i = 0; i < 6; i++) {
      work(
        place,
        -1 + (i % 3) * 0.75,
        -0.45 + Math.floor(i / 3) * 0.7,
        [0, -1],
        "write",
        number + i,
        beat + i * 3,
      );
    }
    pile("papyrusRolls", place, done * 6, 0.9, 0.55, { across: 2 });
    drawCarrier(at(place, 0.7, -0.7), at(place, 1.05, 0.4), number + 6, time, "scroll", { speed: 0.3 });
  },
  (place, number, time, done) => {
    const beat = time * 3 + number;
    pile("papyrusRolls", place, (1 - done) * 9, -0.9, -0.2);
    work(place, -1.2, 0.4, [1, -0.6], "write", number, beat);
    work(place, -0.4, 0.7, [0, -1], "talk", number + 1, beat);
    drawCarrier(at(place, -0.2, -0.1), bankOf(place, 0.8), number + 2, time, "basket");
    boatWaits(place, 0.8, time, "papyrusRolls", Math.ceil(done * 3));
  },
];

// ---- Artists: grinding colours, cutting the figures, painting them, and the gold ----

// The pharaoh sees the front of the walls from the river or from the south, and the painters stand in front of them.
const wallAt = (i) => [-0.75 + i * 1.35, -0.35];
const front = (place) => (place.side > 0 ? place : { ...place, z: place.z + 0.2, side: 1 });
const twoWalls = (place, name, size) => [0, 1].forEach((i) => put(name, place, ...wallAt(i), 0, size));
const artists = [
  (yard, number, time) => {
    const place = front(yard);
    const beat = time * 3 + number;
    twoWalls(place, "uncutStone", [0.95, 0.75, 0.2]);
    put("paintPots", place, 0, 0.75);
    [-0.75, 0.75].forEach((along, i) =>
      work(place, along, 0.8, [-along, 0], "grind", number + i, beat + i * 2),
    );
    work(place, 0, 1.1, [0, -1], "sit", number + 2, beat);
  },
  (yard, number, time) => {
    const place = front(yard);
    const beat = time * 3 + number;
    twoWalls(place, "relief");
    [0, 1].forEach((i) => {
      const [along, away] = wallAt(i);
      work(place, along - 0.2, away + 0.4, [0, -1], "chisel", number + i * 2, beat + i);
      work(place, along + 0.25, away + 0.42, [0, -1], "chisel", number + i * 2 + 1, beat + i * 3);
      put("chips", place, along, away + 0.25);
    });
  },
  (yard, number, time, done) => {
    const place = front(yard);
    const beat = time * 3 + number;
    [0, 1].forEach((i) => {
      const [along, away] = wallAt(i);
      put(done > (i + 1) * 0.45 ? "reliefPainted" : "relief", place, along, away);
      work(place, along - 0.1, away + 0.42, [0, -1], "pick", number + i, beat + i);
      put("paintPots", place, along + 0.35, away + 0.5);
    });
    drawCarrier(at(place, 1.2, 1), at(place, 0.9, 0.3), number + 3, time, "basket", { speed: 0.3 });
  },
  (yard, number, time, done) => {
    const place = front(yard);
    const beat = time * 3 + number;
    [0, 1].forEach((i) => {
      const [along, away] = wallAt(i);
      put(done > (i + 1) * 0.45 ? "reliefGold" : "reliefPainted", place, along, away);
      work(place, along, away + 0.42, [0, -1], "pick", number + i, beat + i);
    });
    put("goldBar", place, 0, 0.5);
    put("goldBar", place, 0.12, 0.55, 0.6);
    work(place, 0.05, 0.85, [0, -1], "maul", number + 2, beat, { of: "spark" });
    work(place, -1.2, 0.9, [1, -1], "talk", number + 3, beat);
  },
];

// ---- Merchants: packing, bargaining, sailing, and what they come home with ----

const merchants = [
  (place, number, time, done) => {
    const beat = time * 3 + number;
    pile("linenBale", place, 2 + done * 7, -0.9, -0.3, { step: 0.32 });
    work(place, -0.6, 0.75, [0, -1], "mould", number, beat);
    work(place, 0.5, 0.4, [-1, -0.3], "write", number + 1, beat);
    put("pot", place, 0.95, -0.35);
    put("pot", place, 1.12, -0.2);
    drawCarrier(at(place, 1.2, 1), at(place, 0.1, -0.1), number + 2, time, "basket");
  },
  (place, number, time) => {
    const beat = time * 3 + number;
    put("scales", place, 0, -0.1);
    [-0.85, 0.85].forEach((along, i) => {
      put("marketMat", place, along, -0.2);
      work(place, along, -0.65, [0, 1], "talk", number + i, beat + i * 2);
      work(place, along + 0.2, 0.35, [-0.2, -1], i ? "refuse" : "talk", number + 2 + i, beat + i * 4);
    });
    work(place, 0, 0.35, [0, -1], "watch", number + 4, beat);
  },
  (place, number, time, done) => {
    const beat = time * 3 + number;
    pile("linenBale", place, (1 - done) * 8, -0.9, 0, { step: 0.32 });
    put("scales", place, 0.8, 0.5);
    work(place, 0.8, 0.85, [0, -1], "write", number, beat);
    drawCarrier(at(place, -0.2, -0.1), bankOf(place, 0.5), number + 1, time, "basket");
    drawCarrier(at(place, -0.6, -0.2), bankOf(place, 0.1), number + 2, time, "basket");
    boatWaits(place, 0.4, time, "linenBale", Math.ceil(done * 3));
  },
  (place, number, time, done) => {
    const beat = time * 3 + number;
    pile("planks", place, 1 + done * 3, -0.9, -0.35, { across: 1, deep: 0.35 });
    pile("goldBar", place, done * 6, 0.5, 0.05, { step: 0.14, deep: 0.1 });
    pile("pot", place, 1 + done * 4, 0.5, 0.55, { step: 0.2 });
    work(place, 0.55, -0.35, [0, 1], "write", number, beat);
    work(place, 1.15, 0.1, [-1, 0], "talk", number + 1, beat);
    drawCarrier(bankOf(place, 0.2), at(place, -0.2, 0.1), number + 2, time, "plank");
    boatWaits(place, 0.1, time, "pot", 2 - Math.floor(done * 2));
  },
];

// ---- Keepers of the dead: washing, wrapping, the coffins, and the last journey ----

const keepers = [
  (place, number, time) => {
    const beat = time * 3 + number;
    put("linenDrying", place, 0.6, 0.55);
    put("layingTable", place, -0.55, -0.1);
    put("pot", place, -1.15, 0.1);
    work(place, -0.55, 0.3, [0, -1], "mould", number, beat);
    work(place, 0.6, -0.4, [0, -1], "wash", number + 1, beat + 2);
    drawCarrier(bankOf(place, -0.9), at(place, -1.1, 0.3), number + 2, time, "waterYoke");
  },
  (place, number, time) => {
    const beat = time * 3 + number;
    [-0.65, 0.65].forEach((along, i) => {
      put("layingTable", place, along, -0.15);
      put("wrapped", place, along, -0.15, 0, 1, 0.26);
      work(place, along - 0.15, 0.25, [0, -1], "mould", number + i * 2, beat + i);
      work(place, along + 0.2, -0.55, [0, 1], "mould", number + i * 2 + 1, beat + i * 3);
    });
    put("linenPile", place, 0, 0.75);
    work(place, 0, 1.05, [0, -1], "sit", number + 4, beat);
  },
  (place, number, time, done) => {
    const beat = time * 3 + number;
    pile("coffin", place, 1 + done * 2, -0.6, -0.4, { across: 2, step: 1.15, deep: 0.6 });
    put("paintPots", place, 0, 0.1);
    work(place, -0.6, 0.05, [0, -1], "pick", number, beat);
    work(place, 0.55, 0.05, [0, -1], "pick", number + 1, beat + 2);
    put("offerings", place, 0.9, 0.7);
    work(place, 0.2, 0.75, [1, 0], "write", number + 2, beat);
  },
  (place, number, time, done) => {
    // A priest with his hands up, the coffin, the food for the dead, and the family.
    const beat = time * 3 + number;
    put("coffin", place, 0, -0.1, 0, 1.1, 0.25);
    put("layingTable", place, 0, -0.1, 0, 1.05);
    pile("offerings", place, 1 + done * 2, 0.95, -0.2, { across: 1, deep: 0.5 });
    work(place, -0.95, -0.1, [1, 0], "speak", number, beat);
    [-0.35, 0, 0.35].forEach((along, i) =>
      work(place, along, 0.6, [0, -1], i === 1 ? "sit" : "plead", number + 1 + i, beat + i * 2),
    );
    drawCarrier(at(place, 1.2, 1.1), at(place, 1.1, 0.4), number + 4, time, "basket", { speed: 0.3 });
  },
];

// ---- Physicians: herbs, the people who wait, medicines on the fire, and clean linen ----

const physicians = [
  (place, number, time) => {
    const beat = time * 3 + number;
    put("herbRack", place, -0.55, -0.5);
    put("herbRack", place, 0.7, -0.5);
    work(place, -0.6, 0.1, [0, -1], "grind", number, beat);
    work(place, 0.5, -0.1, [0, -1], "pick", number + 1, beat + 1);
    put("pot", place, 0, 0.3);
    drawCarrier(at(place, 1.2, 1), at(place, 0.8, -0.1), number + 2, time, "basket", { speed: 0.3 });
  },
  (place, number, time) => {
    const beat = time * 3 + number;
    put("herbRack", place, -0.9, -0.55);
    put("linenPile", place, -0.95, 0.05);
    work(place, -0.45, -0.1, [1, 0], "mould", number, beat);
    work(place, -0.05, -0.1, [-1, 0], "sit", number + 1, beat);
    // The others wait their turn in the shade.
    [0.45, 0.8, 1.15].forEach((along, i) =>
      work(
        place,
        along,
        0.15 + i * 0.15,
        [-1, -0.2],
        i === 1 ? "watch" : "sit",
        number + 2 + i,
        beat + i * 3,
      ),
    );
    work(place, 0.1, 0.6, [0.6, -0.4], "talk", number + 5, beat);
  },
  (place, number, time, done) => {
    const beat = time * 3 + number;
    put("campFire", place, 0, -0.1);
    pile("pot", place, 1 + done * 8, 0.65, -0.3, { step: 0.2, deep: 0.22 });
    work(place, -0.4, -0.05, [1, 0], "mould", number, beat);
    work(place, 0.05, 0.4, [0, -1], "watch", number + 1, beat);
    work(place, -0.95, 0.45, [1, -0.5], "write", number + 2, beat);
    drawCarrier(at(place, 0.3, 0.1), at(place, 0.75, 0.35), number + 3, time, "basket", { speed: 0.25 });
  },
  (place, number, time) => {
    const beat = time * 3 + number;
    put("linenDrying", place, -0.6, 0.5);
    put("linenPile", place, 0.35, 0.1);
    work(place, -0.6, -0.55, [0, -1], "wash", number, beat);
    work(place, 0.35, 0.45, [0, -1], "mould", number + 1, beat + 2);
    work(place, 0.95, -0.1, [0, 1], "sit", number + 2, beat);
    work(place, 0.95, 0.3, [0, -1], "mould", number + 3, beat);
    drawCarrier(bankOf(place, -0.3), at(place, -0.5, 0.2), number + 4, time, "basket");
  },
];

// ---- Boatmen: laying the keel, the ribs, the planks, and a sail for the boat that's done ----

const boatOnTheBank = (place, stage) => put(stage, place, -0.2, 0, Math.PI / 2, 1.25);
const planksWait = (place, count) => {
  for (let i = 0; i < count; i++) {
    put("planks", place, 0.95, 0.25, 0.1 * i, 0.9, 0.02 + i * 0.05);
  }
};
const boatmen = [
  (place, number, time) => {
    const beat = time * 3 + number;
    boatOnTheBank(place, "keel");
    planksWait(place, 4);
    work(place, -0.6, 0.45, [0, -1], "hoe", number, beat);
    work(place, 0.2, 0.45, [0, -1], "maul", number + 1, beat + 2);
    work(place, 0.95, 0.75, [0, -1], "mould", number + 2, beat + 1);
  },
  (place, number, time) => {
    const beat = time * 3 + number;
    boatOnTheBank(place, "ribs");
    planksWait(place, 3);
    work(place, -0.6, -0.5, [0, 1], "maul", number, beat);
    work(place, 0.2, 0.5, [0, -1], "maul", number + 1, beat + 2);
    drawCarrier(at(place, 0.95, 0.6), at(place, 0.4, 0.4), number + 2, time, "plank", { speed: 0.3 });
  },
  (place, number, time, done) => {
    const beat = time * 3 + number;
    boatOnTheBank(place, done > 0.5 ? "hull" : "ribs");
    planksWait(place, done > 0.5 ? 1 : 2);
    work(place, -0.6, 0.5, [0, -1], "maul", number, beat);
    work(place, 0.1, 0.5, [0, -1], "hoe", number + 1, beat + 2);
    work(place, -0.2, -0.5, [0, 1], "mould", number + 2, beat + 1);
    drawCarrier(at(place, 0.95, 0.6), at(place, 0.4, 0.4), number + 3, time, "plank", { speed: 0.3 });
  },
  (place, number, time) => {
    const beat = time * 3 + number;
    boatOnTheBank(place, "hull");
    put("linenPile", place, 0.85, 0.4);
    work(place, 0.6, 0.65, [1, -0.6], "mould", number, beat);
    work(place, -0.7, 0.5, [0, -1], "mould", number + 1, beat + 2);
    work(place, -0.1, 0.8, [0, -1], "talk", number + 2, beat);
    drawCarrier(at(place, 0.7, 0.2), bankOf(place, 0.7), number + 3, time, "basket");
  },
];

// ---- Builders, while they work on a city: mixing mud, pressing bricks, carrying them up, and laying them ----

const bricksDry = (place, count, last = 0) => {
  for (let i = 0; i < count; i++) {
    put(
      i >= count - last ? "wetBrick" : "brick",
      place,
      -1.05 + (i % 6) * 0.19,
      -0.6 + Math.floor(i / 6) * 0.17,
      0.04,
    );
  }
};
const builders = [
  (place, number, time, done) => {
    const beat = time * 3 + number;
    put("mudPit", place, 0.6, -0.3);
    put("sheaf", place, 1.15, 0.1);
    put("sheaf", place, 1.05, 0.3, 1);
    work(place, 0.6, 0.12, [0, -1], "hoe", number, beat);
    work(place, 0.15, -0.3, [1, 0], "hoe", number + 1, beat + 2);
    bricksDry(place, 2 + Math.floor(done * 10), 6);
    drawCarrier(bankOf(place, 0.9), at(place, 0.8, -0.6), number + 2, time, "waterYoke");
    work(place, -0.5, 0.35, [0, -1], "mould", number + 3, beat + 1);
  },
  (place, number, time, done) => {
    const beat = time * 3 + number;
    put("mudPit", place, 0.75, -0.3);
    bricksDry(place, 12 + Math.floor(done * 18), 6);
    work(place, 0.75, 0.12, [0, -1], "hoe", number, beat);
    work(place, -0.9, 0.5, [0, -1], "mould", number + 1, beat);
    work(place, -0.2, 0.55, [0, -1], "mould", number + 2, beat + 2);
    drawCarrier(at(place, 0.6, 0.1), at(place, 0.05, 0.4), number + 3, time, "basket", { speed: 0.3 });
  },
  (place, number, time, done) => {
    const beat = time * 3 + number;
    bricksDry(place, Math.ceil((1 - done) * 24));
    for (let i = 0; i < 4; i++) {
      put("brickStack", place, 0.45 + (i % 2) * 0.5, -0.5 + Math.floor(i / 2) * 0.38);
    }
    work(place, 0.4, 0.55, [0, -1], "mould", number, beat);
    work(place, 1.15, 0.5, [-1, -0.4], "talk", number + 1, beat);
    drawCarrier(at(place, -0.5, 0.5), at(place, 0.35, 0.4), number + 2, time, "carriedStone", { speed: 0.3 });
  },
  (place, number, time, done) => {
    const beat = time * 3 + number;
    put("mudPit", place, -0.7, -0.3);
    const left = Math.ceil((1 - done) * 5);
    for (let i = 0; i < left; i++) {
      put("brickStack", place, 0.3 + (i % 3) * 0.48, -0.5 + Math.floor(i / 3) * 0.38);
    }
    work(place, -0.7, 0.12, [0, -1], "hoe", number, beat);
    work(place, 0.6, 0.5, [0, -1], "mould", number + 1, beat);
    drawCarrier(at(place, -0.4, 0.1), at(place, 0.2, 0.6), number + 2, time, "basket", { speed: 0.3 });
  },
];

// The ones at the wall itself, on both sides of the city's gate.
function atTheWalls(time) {
  const work = cityWork();
  // Round a city that grows they are in wall-builders.js, and in its streets in city-builders.js.
  if (!work || !buildersFree() || !state.cities[work.city].at) {
    return;
  }
  const { x, z } = cityModels[work.city];
  if (x === undefined || !landShows(x) || !peopleShow(x, 6)) {
    return;
  }
  const front = z + HALF_DEPTH + 0.5;
  [-1.55, -1.05, -0.7].forEach((along, i) => {
    const beat = time * 3 + i * 2;
    putThing(
      "brickStack",
      x + along + 0.24,
      groundHeight(x + along, front) + 0.02,
      front + 0.06,
      0.1 * i,
      0.8,
    );
    drawAtWork(x + along, front, Math.PI, i === 1 ? "maul" : "mould", 3900 + i, beat);
  });
  drawCarrier([x - 2.2, front + 0.55], [x - 0.8, front + 0.3], 3904, time, "carriedStone", { speed: 0.3 });
  [-0.5, 0.45].forEach((on, i) =>
    drawAtWork(x - HALF_WIDTH - 0.42, z + on, Math.PI / 2, i ? "maul" : "mould", 3906 + i, time * 3 + i),
  );
}

const WORK = { scribes, artists, merchants, keepers, physicians, boatmen, builders };
// Builders settle beside the city that they're working on, and not beside their own.
const whereabouts = (trade, crew) =>
  trade !== "builders" ? crew : cityWork() && { id: crew.id, city: cityWork().city };
const yards = Object.fromEntries(
  Object.keys(WORK).map((trade) => [
    trade,
    bankWork(trade, ALONG, () =>
      (trade === "builders"
        ? crewsOf("works")
        : allGuilds()
            .filter((guild) => guild.trade === trade && guild.how !== "learning")
            .map(crewOfGuild)
            .filter((crew) => crew && (!crew.place || crew.place === "shipyard"))
      )
        .map((crew) => whereabouts(trade, crew))
        .filter(Boolean),
    ),
  ]),
);

/** Every yard that there is now: { trade, x, z, side, city }. */
export const guildYards = () =>
  Object.entries(yards).flatMap(([trade, { places }]) => places().map((place) => ({ ...place, trade })));

export function animateGuilds(time) {
  atTheWalls(time);
  Object.keys(WORK).forEach((trade, kind) => {
    yards[trade].places().forEach((place, index) => {
      if (landShows(place.x) && peopleShow(place.x, 6)) {
        const { month, age } = workAt(place.x);
        const done = clamp(age / A_MONTH, 0.05, 1);
        drawScene(place, () => {
          WORK[trade][month - 1](place, 3100 + kind * 40 + index * 10, time + index * 7, done);
          drawGuildStores(place, STORE_NUMBERS + kind * 40 + index * 8, {
            month,
            age,
            time,
            length: A_MONTH,
          });
        });
      }
    });
  });
}
