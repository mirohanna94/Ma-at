// The people in the quarters of the guilds: those who build the hall, those who work in the yard, the children who learn there, and
// the goats where nobody does. And those who come to the corner beside the temple, for whatever they love about their god.
import { STREET_LEVEL } from "../art/great-city.js";
import { drawScene } from "../art/small-scenes.js";
import { groundHeight } from "../art/ground.js";
import { clamp } from "../lib/maths.js";
import { CITIZEN_SIZE, FLOOR_HEIGHT, HOUSE_SIZE } from "../map/city-plan.js";
import { at, put, work } from "../movement/bank-work.js";
import { drawBuilders, forgetBuilders } from "../movement/builders-at-work.js";
import { peopleShow, view } from "../movement/camera.js";
import { smokeOf } from "../movement/desert-life.js";
import { WORK } from "../movement/guild-work.js";
import { soakAndSpin, weave } from "../movement/linen-makers.js";
import { dryInTheSun, layStrips } from "../movement/papyrus-makers.js";
import { PERSON_SIZE } from "../movement/people.js";
import { workAt } from "../movement/river-clock.js";
import { drawCarrier } from "../movement/river-people.js";
import { sawTimber } from "../movement/sawyers.js";
import { drawSmithy } from "../movement/smiths.js";
import { allQuarters, allShrines } from "./draw-districts.js";

const SIZE = CITIZEN_SIZE / (PERSON_SIZE * 0.86); // as big as whoever walks the streets of a city
const NUMBERS = 61000; // tells these people apart from everybody else
const SEE_THEM = 34; // from closer than this
const A_MONTH = 60;
const RAISED = STREET_LEVEL - FLOOR_HEIGHT + 0.004;
const GUILD = { step: 3, share: 1, pace: 1, children: 0, teacher: false };

const beatOf = (time, number) => time * 3 + number;

// ---- Trades that have no yard of their own on the bank ----

const TREADING = 0.17 * HOUSE_SIZE; // how high the floor of the vat is above the yard

const OWN = {
  boatmen: [
    (place, number, time) => {
      const beat = beatOf(time, number);
      put("sawHorse", place, -0.7, 0, 0, [1, 0.4, 1]);
      put("freshBoard", place, -0.7, 0, 0, 1, 0.17);
      work(place, -0.85, 0.36, [0, -1], "chisel", number, beat);
      work(place, -0.4, -0.36, [0, 1], "chisel", number + 1, beat + 2);
      // Rope for the seams, twisted by two of them.
      work(place, 0.35, 0.3, [1, 0], "holdRope", number + 2, beat);
      work(place, 1.15, 0.3, [-1, 0], "holdRope", number + 3, beat + 1);
      put("rope", place, 0.75, 0.3, 0, [0.5, 1, 1], 0.32);
    },
    (place, number, time) => {
      const beat = beatOf(time, number);
      [-0.95, -0.2, 0.55].forEach((along, i) =>
        work(place, along, 0.95, [0, 1], i === 1 ? "chisel" : "maul", number + i, beat + i * 2),
      );
      work(place, 1.1, 0.3, [-1, 0.6], "talk", number + 3, beat);
      drawCarrier(at(place, 1.1, -0.7), at(place, -0.9, 0.5), number + 4, time, "plank", { speed: 0.35 });
    },
  ],
  soldiers: [
    (place, number, time) => {
      // Two rows, who drill to the same call.
      for (let i = 0; i < 6; i++) {
        work(
          place,
          -0.9 + (i % 3) * 0.55,
          -0.35 + Math.floor(i / 3) * 0.62,
          [0, -1],
          "drill",
          number + i,
          time * 3,
          { still: true },
        );
      }
      work(place, 0.95, -0.6, [-1, 0.4], "speak", number + 6, beatOf(time, number));
      put("standard", place, 1.2, 0.3, Math.PI / 2);
    },
    (place, number, time) => {
      const beat = beatOf(time, number);
      [-0.75, 0.05].forEach((along, i) => {
        put("strawMan", place, along, 0.4);
        work(place, along, 0.05, [0, 1], "stab", number + i, beat + i * 2);
      });
      put("target", place, 0.95, 0.75);
      work(place, 0.95, -0.55, [0, 1], "draw", number + 2, beat);
      work(place, -1.25, -0.4, [1, 0.5], "watch", number + 3, beat);
    },
  ],
  winemakers: [
    (place, number, time) => {
      const beat = beatOf(time, number);
      // Three of them in the vat behind, holding on to the ropes.
      [0, 1, 2].forEach((i) => {
        const spot = [place.vat[0] - 0.42 + i * 0.42, place.vat[1] + (i % 2) * 0.12];
        const [x, z] = at(place, ...spot);
        work(place, ...spot, [0, -1], "tread", number + i, beat + i * 1.7, {
          y: groundHeight(x, z) + TREADING / SIZE,
          still: true,
        });
      });
      work(place, 0.75, 0.25, [-1, 0.5], "clappers", number + 3, beat);
      work(place, 1.05, -0.05, [-1, 0.4], "flute", number + 4, beat);
      drawCarrier(at(place, -1.2, -0.5), at(place, 0.1, 0.7), number + 5, time, "basket", { speed: 0.35 });
    },
    (place, number, time) => {
      const beat = beatOf(time, number);
      for (let i = 0; i < 6; i++) {
        put("wineJar", place, -0.6 + (i % 3) * 0.3, 0.1 + Math.floor(i / 3) * 0.28);
      }
      work(place, -0.3, -0.28, [0, 1], "mould", number, beat);
      work(place, 0.65, 0.25, [-1, 0], "write", number + 1, beat);
      drawCarrier(at(place, 1.1, 0.85), at(place, 0.45, 0.62), number + 2, time, "carriedJar", {
        speed: 0.3,
      });
    },
  ],
  merchants: [
    (place, number, time) => {
      const beat = beatOf(time, number);
      [-0.8, 0.35].forEach((along, i) => {
        put("marketMat", place, along, 0);
        work(place, along, 0.42, [0, -1], "waitForBuyers", number + i * 3, beat);
        work(
          place,
          along - 0.15,
          -0.5,
          [0.2, 1],
          i ? "haggleWithCloth" : "haggle",
          number + i * 3 + 1,
          beat + i,
        );
        work(place, along + 0.28, -0.55, [-0.4, 1], "watch", number + i * 3 + 2, beat + 2);
      });
    },
    (place, number, time) => {
      const beat = beatOf(time, number);
      put("donkey", place, -0.7, 0.2, 0.3);
      put("donkey", place, 0.1, 0.55, -0.2);
      put("donkey", place, 0.95, 0.15, 0.15);
      work(place, -0.25, -0.05, [-1, 0.4], "tie", number, beat);
      work(place, 0.55, -0.15, [1, 0.6], "tie", number + 1, beat + 2);
      work(place, -0.1, -0.7, [1, 0], "weighOut", number + 2, beat);
      work(place, 0.35, -0.7, [-1, 0], "write", number + 3, beat);
    },
  ],
  miners: [
    (place, number, time) => {
      const beat = beatOf(time, number);
      [-0.85, -0.1, 0.65].forEach((along, i) => {
        put("anvilStone", place, along, 0.05);
        work(place, along, 0.4, [0, -1], "hammerOnGround", number + i, beat + i * 1.9);
      });
      drawCarrier(at(place, 1.2, 0.8), at(place, 0.95, 0), number + 3, time, "basket", { speed: 0.3 });
      work(place, 0.1, -0.65, [0.3, 1], "talk", number + 4, beat);
    },
    (place, number, time) => {
      const beat = beatOf(time, number);
      [-0.8, -0.1].forEach((along, i) =>
        work(place, along, 0.1 + i * 0.25, [1, -0.3], "grind", number + i, beat + i * 2.3),
      );
      put("pot", place, 0.55, 0.05);
      put("goldBar", place, 1, 0.4);
      work(place, 0.55, 0.4, [0, -1], "wash", number + 2, beat);
      work(place, 1.15, -0.1, [-0.2, 1], "weighOut", number + 3, beat);
    },
  ],
};

// ---- What two groups in a yard do, by the trade ----

const fromBank =
  (trade, months) =>
  (group) =>
  (place, number, time, { month, age }) => {
    const which = months[(month - 1 + group) % months.length];
    WORK[trade][which](place, number, time, clamp(age / A_MONTH, 0.05, 1));
  };
const own = (trade) => (group) => OWN[trade][group];
const later = ({ month, age }) => (month - 1) * A_MONTH + Math.min(age, A_MONTH);

const GROUPS = {
  scribes: fromBank("scribes", [0, 2, 1]),
  artists: fromBank("artists", [1, 2, 0, 3]),
  keepers: fromBank("keepers", [1, 2, 3]),
  physicians: fromBank("physicians", [1, 0, 2]),
  builders: fromBank("builders", [1, 2, 0, 3]),
  boatmen: own("boatmen"),
  soldiers: own("soldiers"),
  winemakers: own("winemakers"),
  merchants: own("merchants"),
  miners: own("miners"),
  weavers: (group) => (place, number, time, now) =>
    (group ? soakAndSpin : weave)(place, number, time, now.age, GUILD),
  papyrusmakers: (group) => (place, number, time, now) =>
    (group ? dryInTheSun : layStrips)(place, number, time, clamp(now.age / A_MONTH, 0.05, 1), now.age, GUILD),
  smiths: (group) => (place, number, time, now) =>
    drawSmithy(place, group ? "homes" : "tools", number, time, later(now), true),
  woodcutters: (group) => (place, number, time, now) =>
    group ? OWN.boatmen[0](place, number, time) : sawTimber(place, number, time, now),
};

// Children in two rows, and the master in front of them.
function lesson(place, number, time) {
  const beat = beatOf(time, number);
  work(place, 0, 0.75, [0, -1], "speak", number, beat);
  for (let i = 0; i < 8; i++) {
    const [along, away] = [-0.9 + (i % 4) * 0.6, -0.1 - Math.floor(i / 4) * 0.5];
    const looks = Math.sin(time * 0.3 + i * 2.1) > 0.7;
    work(place, along, away, [0, 1], looks ? "talk" : i % 3 ? "sit" : "mould", number + 1 + i, beat + i * 2, {
      child: true,
      eases: true,
    });
  }
}

function fewLeft(place, number, time) {
  const beat = beatOf(time, number);
  work(place, -0.6, 0.2, [0.4, -1], "sit", number, beat);
  work(place, 0.5, 0, [-1, -0.3], "foldedArms", number + 1, beat);
}

// Where there is no guild, there are goats.
function goats(place, number, time) {
  for (let i = 0; i < 5; i++) {
    const slow = time * (0.05 + i * 0.006) + i * 2.4;
    const [along, away] = [
      -2 + i * 1.05 + Math.sin(slow) * 0.35,
      0.1 + ((i * 7) % 5) * 0.22 + Math.cos(slow) * 0.18,
    ];
    put(
      "goat",
      place,
      along,
      away,
      Math.atan2(-Math.sin(slow) * 0.18 * place.side, Math.cos(slow) * 0.35) + Math.PI,
      0.8,
    );
  }
  work(place, 1.9, -0.55, [-1, 0.5], "sit", number, beatOf(time, number), { child: true });
}

// ---- Those who build the hall ----

function drawHallBuilders({ city, side, spot, stands }, number, time, seconds) {
  const key = "district" + city.plan.index + side;
  const { share, high } = stands.hall;
  if (share <= 0 || (share >= 1 && !stands.building)) {
    return;
  }
  if (share < 1 && !stands.building) {
    forgetBuilders(key);
    stands.building = true;
  }
  const { main } = stands;
  const s = HOUSE_SIZE;
  const [cos, sin] = [Math.cos(spot.turn), Math.sin(spot.turn)];
  const gone = drawBuilders(
    key,
    {
      x: spot.x + (main.x * cos + main.z * sin) * s,
      z: spot.z + (main.z * cos - main.x * sin) * s,
      y: STREET_LEVEL,
      turn: spot.turn,
      wide: main.wide * s,
      deep: main.deep * s,
      high: main.high * s,
      size: CITIZEN_SIZE,
      gangs: 1,
      heapAt: { x: 0, z: (main.deep / 2 + 0.42) * s, towards: -1 },
      home: { x: -main.x * s, z: (1.2 - main.z) * s }, // they come in and go out by the gate
      wallHasRow: true,
      number,
      time,
      seconds,
      atOnce: share > 0.1,
    },
    Math.min(1, (share * Math.max(high, main.high)) / main.high),
  );
  if (gone) {
    stands.building = false;
  }
}

// ---- The corner beside the temple ----

const AT_THE_CORNER = {
  maker(place, number, time) {
    const beat = beatOf(time, number);
    work(place, -0.1, -0.35, [0, 1], "offerPlate", number, beat);
    work(place, 1.4, -0.3, [0, 1], "handOver", number + 1, beat + 2);
    work(place, -1.6, -0.3, [0.3, 1], "adore", number + 2, beat);
    work(place, -1.15, -0.55, [-0.8, 0.5], "talk", number + 3, beat + 4);
  },
  ears(place, number, time) {
    const beat = beatOf(time, number);
    [-1.9, -0.65, 1.25].forEach((along, i) =>
      work(place, along, 0.12, [0, 1], ["plead", "prayWithGift", "pray"][i], number + i, beat + i * 5),
    );
    work(place, 0.35, -0.5, [0.3, 1], "watch", number + 3, beat); // waits for a turn
    work(place, 2.8, -0.35, [0, 1], "pray", number + 4, beat + 3);
  },
  truth(place, number, time) {
    // First one speaks and then the other, and the rest look at whoever it is.
    const beat = beatOf(time, number);
    const first = Math.sin(time * 0.25) > 0;
    work(place, -0.5, -0.45, [1, 0.35], first ? "protest" : "foldedArms", number, beat, { eases: true });
    work(place, 0.5, -0.45, [-1, 0.35], first ? "refuse" : "speak", number + 1, beat, { eases: true });
    [-1.5, -1.05, 1.1, 1.55].forEach((along, i) =>
      work(
        place,
        along,
        -0.6 + (i % 2) * 0.3,
        [-along, 0.1],
        ["watch", "talk", "watch", "foldedArms"][i],
        number + 2 + i,
        beat + i * 3,
      ),
    );
  },
};

const sceneAt = ({ x, z }, side) => ({ x, z, side, openCity: true, raised: RAISED });

export function animateDistrictPeople(seconds, time) {
  if (view.d > SEE_THEM) {
    return;
  }
  allQuarters.forEach((quarter, index) => {
    const { city, spot, now, open, stands, ruin } = quarter;
    if (!open || !peopleShow(spot.x, 2)) {
      return;
    }
    const number = NUMBERS + index * 200;
    const { side } = city.plan;
    const scene = (draw, u = 0, v = 0) => {
      const middle = { x: spot.x + u * HOUSE_SIZE, z: spot.z + side * v * HOUSE_SIZE };
      drawScene(
        sceneAt(middle, side),
        () => draw({ ...middle, side, id: number, city: city.plan.index, gate: -1.3 }),
        undefined,
        SIZE,
      );
    };
    if (!now) {
      if (ruin.share === 1) {
        scene((place) => goats(place, number, time), 0, 0.1);
      }
      return;
    }
    if (stands?.trade !== now.trade) {
      return;
    }
    drawHallBuilders(quarter, number + 150, time, seconds);
    if (stands.hall.share < 1) {
      return; // the yard is full of bricks until the hall is up
    }
    if (now.how === "learning") {
      scene((place) => lesson(place, number, time), 0, -0.4);
    } else if (!now.groups) {
      scene((place) => fewLeft(place, number, time), 0, -0.4);
    }
    const today = workAt(spot.x);
    for (let group = 0; group < now.groups; group++) {
      const u = (group ? 0.78 : -0.78) * (side > 0 ? -1 : 1);
      const vat = [((0.3 - u) * HOUSE_SIZE) / SIZE, ((0.72 + 0.42) * HOUSE_SIZE) / SIZE];
      scene(
        (place) =>
          GROUPS[now.trade](group)({ ...place, vat }, number + 10 + group * 40, time + group * 7, today),
        u,
        -0.42,
      );
    }
    if (now.trade === "smiths" && now.groups) {
      [0.1, 0.62, 1.08].forEach((u, i) =>
        scene((place) => smokeOf(place.x, place.z, time + i * 2.7, 0.75), u, 0.72),
      );
    }
  });
  allShrines.forEach(({ city, corner, stands }, index) => {
    if (stands?.parts[0].share === 1 && peopleShow(corner.x, 2)) {
      const { side } = city.plan;
      drawScene(
        sceneAt(corner, side),
        () => AT_THE_CORNER[stands.id]({ ...corner, side }, NUMBERS + 5000 + index * 20, time),
        undefined,
        SIZE,
      );
    }
  });
}
