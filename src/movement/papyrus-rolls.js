// The last month of the papyrus makers. One gathers the dry sheets and keeps the pile full. One lays three of them end to
// end, rolls them up, ties the roll and hands it over. Two others take turns to carry the rolls down to the boat.
import { putThing } from "../art/river-life-models.js";
import { clamp } from "../lib/maths.js";
import { riverZ } from "../map/geography.js";
import { riverHalfWidth } from "../map/river-shape.js";
import { bankOf, put } from "./bank-work.js";
import { drawErrand, errand, handsAt, moves, onGround } from "./errands.js";
import { PAPYRUS } from "./packing-times.js";
import { PICKED_UP_AT } from "./poses.js";
import { waterTop } from "./river-people.js";
import { shareOf } from "./yard-months.js";

const { ROLLS, ROLL_TAKES, TAKES, TAKING, ROLL_FROM, ROLLED, TIED_FROM, TIED, HANDED_FROM, HANDED } = PAPYRUS;
const TOGETHER = TAKES.length; // sheets in one roll
const ON_PILE = TOGETHER * 2; // at the beginning
const LIFTS = PAPYRUS.LIFTED - TIED;
const LIFTED_BY = 0.72; // how much of the movement it takes until the roll is in front of the chest
const THICK = 0.085;
const LONG = 0.24;
const SHEET_SIZE = 1.08;
const STEP = 0.29; // from one sheet of the strip to the next: they overlap a little
const STRIP = STEP * TOGETHER + 0.03;

const SITS = [-0.16, 0.7];
const PILE = [-0.16, 0.235];
const ROW = 0.475; // how far from the river the strip lies
const TAKES_IT = [0.36, 0.72]; // whoever carries it to the boat
const WAITS = [
  [0.72, 0.86],
  [1, 0.98],
];
const ROUND_THE_MAT = [0.84, 0.62];
const BESIDE_THE_BOAT = 0.84;

const smooth = (share) => share * share * (3 - 2 * share);
const mix = (from, to, share) => from + (to - from) * share;

const FIELD = (ROLLS - 2) * TOGETHER; // sheets that still dry in the sun
export const sheetAt = (i) => [-1.05 + (i % 6) * 0.42, -0.7 + Math.floor(i / 6) * 0.36];
const lift = (i) => 0.03 + i * 0.016;

// ---- The one who keeps the pile full ----

const BY_PILE = [-0.16, -0.06];
const PICKS = 0.95;
const GATHERS_FROM = 2; // seconds into a roll
// The nearest row first, and in it whichever end is taken on the way.
const trips = Array.from({ length: FIELD / TOGETHER }, (_, trip) => {
  const last = FIELD - 1 - trip * TOGETHER;
  const sheets = [last, last - 1, last - 2];
  const steps = sheets.flatMap((sheet, n) => {
    const [along, away] = sheetAt(sheet);
    const carries = Array.from({ length: n }, (_, i) => ["papyrusSheet", 0, i * 0.016, SHEET_SIZE]);
    return [
      { to: [along, away + 0.28], ...(n && { carries }) },
      { does: "stoop", lasts: PICKS, faces: [0, -1], name: `picks${n}`, ...(n && { carries }) },
    ];
  });
  const all = sheets.map((_, i) => ["papyrusSheet", 0, i * 0.016, SHEET_SIZE]);
  return {
    sheets,
    ...errand(BY_PILE, [
      ...steps,
      { to: BY_PILE, carries: all },
      { does: "stoop", lasts: PICKS, faces: [0, 1], name: "puts" },
    ]),
  };
});

function gather(place, number, seconds) {
  const trip = Math.floor((seconds - GATHERS_FROM) / ROLL_TAKES);
  const into = seconds - GATHERS_FROM - trip * ROLL_TAKES;
  trips.forEach(({ sheets, named }, n) => {
    sheets.forEach((sheet, i) => {
      const picks = named[`picks${i}`];
      if (n > trip || (n === trip && into < picks.begins + PICKS * 0.5)) {
        put("papyrusSheet", place, ...sheetAt(sheet), 0, SHEET_SIZE);
      }
    });
  });
  const now = trips[trip];
  if (!now || into >= now.lasts) {
    const rests = errand(BY_PILE, [{ to: [-0.62, 0.1] }, { does: "watch", lasts: 99, faces: [1, 1] }]);
    drawErrand(place, rests, trip < 0 ? 0 : trip < trips.length ? 0 : (seconds - GATHERS_FROM) % 90, number);
    return trip < 0 ? 0 : Math.min(trips.length, trip + 1);
  }
  const { step, share } = drawErrand(place, now, into, number);
  const n = Number(step.name?.at(-1));
  if (step.name?.startsWith("picks") && share >= 0.5) {
    const hands = handsAt(place, step.from, step.faces);
    const to = { ...hands, y: hands.y + n * 0.016 };
    moves(
      "papyrusSheet",
      { ...onGround(place, ...sheetAt(now.sheets[n])), turn: hands.turn },
      to,
      share * 2 - 1,
      SHEET_SIZE,
    );
  }
  if (step.name === "puts") {
    const hands = handsAt(place, step.from, step.faces);
    const lying = pileAt(seconds, trip);
    now.sheets.forEach((_, i) => {
      const from = { ...hands, y: hands.y + i * 0.016 };
      moves(
        "papyrusSheet",
        from,
        { ...onGround(place, ...PILE, lift(lying + i)), turn: hands.turn },
        share * 2,
        SHEET_SIZE,
      );
    });
  }
  return trip;
}

// How many sheets lie on the pile. `brought` is how many times it has been filled up.
const takenBy = (seconds) => {
  const roll = Math.floor(seconds / ROLL_TAKES);
  const into = seconds % ROLL_TAKES;
  return (
    Math.min(ROLLS, roll) * TOGETHER + (roll < ROLLS ? TAKES.filter((start) => into >= start).length : 0)
  );
};
const pileAt = (seconds, brought) => ON_PILE + brought * TOGETHER - takenBy(seconds);

// ---- The one who rolls ----

function drawStrip(place, into) {
  const right = SITS[0] + STRIP / 2;
  if (into < ROLL_FROM) {
    // Each new sheet goes down at the near end and moves the others along.
    TAKES.forEach((start, i) => {
      if (into < start) {
        return;
      }
      const pushed = TAKES.slice(i + 1).reduce(
        (sum, next) => sum + smooth(shareOf(into, next, next + TAKING)),
        0,
      );
      const left = SITS[0] - STEP;
      const to = onGround(place, left + pushed * STEP, ROW, 0.034 + (TOGETHER - i) * 0.002);
      moves(
        "papyrusSheet",
        onGround(place, ...PILE, 0.06),
        to,
        shareOf(into, start, start + TAKING),
        SHEET_SIZE,
        0.05,
      );
    });
    return;
  }
  const share = smooth(shareOf(into, ROLL_FROM, ROLLED));
  const x = mix(right, SITS[0], share);
  const flat = STRIP * (1 - share);
  if (flat > 0.01) {
    put("looseSheet", place, x - flat / 2, ROW, 0, [flat, 0.014, LONG], 0.034);
  }
  if (into >= TIED && into < TIED + (LIFTS * PICKED_UP_AT) / LIFTED_BY) {
    put("tiedRoll", place, x, ROW, 0, 1, 0.034);
  }
  const thick = mix(0.02, THICK, Math.sqrt(share));
  if (into < TIED) {
    put("looseRoll", place, x, ROW, 0, [thick, thick, LONG], 0.034);
    [0, 1].forEach((band) => {
      const round = smooth(shareOf(into, TIED_FROM + band * 0.7, TIED_FROM + 0.8 + band * 0.7));
      if (round > 0) {
        put("cordAcross", place, x, ROW + (band - 0.5) * 0.11, 0, [0.09 * round, 0.09, 0.014], 0.032);
      }
    });
  }
}

const away = [0, -1];
const towards = [TAKES_IT[0] - SITS[0], TAKES_IT[1] - SITS[1]];
const rolling = errand(SITS, [
  { does: "takeSheet", lasts: ROLL_FROM, faces: away, name: "takes" },
  { does: "rollUp", lasts: ROLLED - ROLL_FROM, faces: away, name: "rolls" },
  { does: "tie", lasts: TIED - ROLLED, faces: away },
  { does: "pickUp:tiedRoll", lasts: LIFTS, faces: away, beat: (share) => share * LIFTED_BY },
  { does: "handOver", lasts: HANDED - PAPYRUS.LIFTED, faces: towards, name: "gives" },
  { does: "takeSheet", lasts: ROLL_TAKES - HANDED, faces: away, beat: () => 0 },
]);

function roll(place, number, seconds) {
  const done = seconds >= ROLLS * ROLL_TAKES;
  const into = done ? 0 : seconds % ROLL_TAKES;
  if (done) {
    const rests = errand(SITS, [{ does: "sit", lasts: 9999, faces: [0.4, -1], beat: () => seconds }]);
    drawErrand(place, rests, 1, number);
    return;
  }
  drawStrip(place, into);
  const mirror = place.side > 0 ? -1 : 1; // which hand is towards the end where the roll begins
  const beats = {
    takes: () =>
      (TAKES.reduce((sum, start) => sum + shareOf(into, start - 0.1, start + TAKING), 0) % TOGETHER) * 100,
    rolls: (share) => mirror * (0.001 + share) * 100,
  };
  const steps = rolling.steps.map((step) => ({ ...step, beat: beats[step.name] ?? step.beat }));
  const { step, hands } = drawErrand(place, { steps }, into, number);
  if (step.name === "gives") {
    const others = handsAt(place, TAKES_IT, [-towards[0], -towards[1]]);
    moves("tiedRoll", hands, others, shareOf(into, HANDED_FROM, HANDED));
  }
}

// ---- The two who carry ----

function carry(place, first, seconds, time) {
  const x = place.x + BESIDE_THE_BOAT;
  const boat = {
    x,
    z: riverZ(x) + place.side * (riverHalfWidth(x) - 0.3),
    y: waterTop() + Math.sin(time * 1.3) * 0.012,
  };
  putThing("canoe", boat.x, boat.y, boat.z, Math.PI / 2, [1.6, 1.3, 1.6]);
  const bank = bankOf(place, BESIDE_THE_BOAT);
  const edge = [BESIDE_THE_BOAT, place.side * (bank[1] - place.z)];
  const back = [-towards[0], -towards[1]];
  const roll = [["tiedRoll"]];
  const slot = (n) => ({
    x: boat.x - 0.3 + (n % 3) * 0.3,
    y: boat.y + 0.1 + Math.floor(n / 3) * 0.08,
    z: boat.z,
    turn: Math.PI / 2,
  });

  WAITS.forEach((waits, who) => {
    const works = errand(waits, [
      { to: TAKES_IT },
      { does: "handOver", lasts: HANDED - HANDED_FROM + 0.5, faces: back, name: "gets" },
      { to: ROUND_THE_MAT, carries: roll },
      { to: edge, carries: roll },
      { does: "stoop", lasts: 1.3, faces: away, name: "stows" },
      { to: [ROUND_THE_MAT[0] + 0.3, ROUND_THE_MAT[1]] },
      { to: waits },
      { does: "watch", lasts: 999, faces: [-1, -0.3], beat: () => seconds * 3 },
    ]);
    // They come when the roll is ready to be given.
    const comes = HANDED_FROM - 0.4 - works.named.gets.begins;
    const mine = Array.from({ length: ROLLS }, (_, n) => n).filter((n) => n % WAITS.length === who);
    const begins = (n) => n * ROLL_TAKES + comes;
    for (const n of mine) {
      const into = seconds - begins(n);
      const { stows } = works.named;
      const leaves = stows.begins + 0.5 * (stows.ends - stows.begins);
      if (into >= stows.begins) {
        const hands = handsAt(place, edge, away);
        moves("tiedRoll", hands, slot(n), clamp((into - stows.begins) / (leaves - stows.begins), 0, 1));
      }
    }
    const n = mine.findLast((one) => seconds >= begins(one));
    if (n === undefined) {
      const early = errand(waits, [
        { does: "watch", lasts: 999, faces: [-1, -0.3], beat: () => seconds * 3 },
      ]);
      drawErrand(place, early, seconds, first + who);
      return;
    }
    const into = seconds - begins(n);
    const { step, hands } = drawErrand(place, works, into, first + who);
    if (step.name === "gets" && seconds >= n * ROLL_TAKES + HANDED) {
      putThing("tiedRoll", hands.x, hands.y, hands.z, hands.turn);
    }
  });
}

export function rollPapyrus(place, number, seconds, time) {
  put("goodsMat", place, SITS[0], 0.36, 0, [1.12, 1, 0.62], 0.014);
  const brought = gather(place, number + 1, seconds);
  for (let i = 0; i < pileAt(seconds, brought); i++) {
    put("papyrusSheet", place, ...PILE, 0, SHEET_SIZE, lift(i));
  }
  roll(place, number, seconds);
  carry(place, number + 3, seconds, time);
}
