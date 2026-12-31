// The people who make linen, on the bank beside their own city. Each month of a season has its own work: the flax is pulled,
// it soaks and is beaten and spun, it's woven, and the cloth whitens in the sun, is folded and tied (packing.js), and goes down to a boat.
import { clamp } from "../lib/maths.js";
import { bankWork, put, work } from "./bank-work.js";
import { beaterAt, FLAX_COMES_FREE, LOOM_SEAT, PULL_TAKES, SPINNING_POTS } from "./craft-poses.js";
import { errand } from "./errand-plans.js";
import { drawErrand } from "./errands.js";
import { foldCloth } from "./packing.js";
import { BUNDLE_TAKES, BUNDLES } from "./packing-times.js";
import { workAt } from "./river-clock.js";
import { childrenCopy, skillShown } from "./skill-shown.js";
import { landShows, peopleShow } from "./river-people.js";
import { drawSupply, supply } from "./supplies.js";

const UPRIGHT_SEAT = 0.26; // from the loom
const weavers = bankWork("looms", [-5.6, -6.6, -7.6, -8.6, -3.9, 8.2, 9.2, 10.2]);
const MORE_PEOPLE = 13000; // tells the ones who came later apart from everybody else

// ---- The field. Each of the three who pull has two rows for themselves, and lays what comes out in heaps at their side ----

const PULLERS = 3;
const EACH_PULLS = 8; // plants
const HEAP_OF = 4; // of which one sheaf is made
const PULL_EVERY = 6; // seconds
const lane = (who) => -1.02 + who * 0.88;
const plantAt = (who, i) => [lane(who) + (i % 2 ? 0.17 : -0.17), -0.52 + Math.floor(i / 2) * 0.3];
const STANDS_BACK = 0.27;
// Where the armfuls lie until somebody ties them together.
const pulledHeap = (who, heap) => [lane(who) + 0.43, -0.5 + heap * 0.62];
const laidDown = (who, i) => {
  const [along, away] = pulledHeap(who, Math.floor(i / HEAP_OF));
  const n = i % HEAP_OF;
  return [
    along + ((n % 3) - 1) * 0.045,
    away,
    0.035 + Math.floor(n / 3) * 0.03,
    { tilt: 1.5, turn: n * 0.16 + 1.1 },
  ];
};
const pullsUp = Array.from({ length: PULLERS }, (_, who) => {
  const first = plantAt(who, 0);
  const steps = Array.from({ length: EACH_PULLS }, (__, i) => {
    const [along, away] = plantAt(who, i);
    const heap = laidDown(who, i);
    const stands = [along, away - STANDS_BACK];
    const beside = [heap[0] - 0.2, heap[1] - 0.16];
    return [
      { to: stands },
      { does: "pullUp", lasts: PULL_TAKES, faces: [0, 1], name: `pulls ${i}` },
      { to: beside, carries: [["flaxPulled", 0, 0, 1]] },
      {
        does: "stoop",
        until: (i + 1) * PULL_EVERY + who * 0.8,
        faces: [0.2, 0.16],
        puts: { thing: "flaxPulled", to: heap },
        name: `lays ${i}`,
      },
    ];
  }).flat();
  return errand(
    [first[0] + 0.12, first[1] - STANDS_BACK - 0.12],
    [...steps, { does: "stretch", lasts: 9999, faces: [0.3, -1], loops: true }],
    who * 0.8,
  );
});

// Each heap is tied into a sheaf and carried to the end of the field, and in the next month from there to the pool.
const SHEAVES = 6;
const heapSpot = (n) => [-1.15 + (n % 3) * 0.26, 1.05 + Math.floor(n / 3) * 0.24, 0.02, { turn: n * 1.7 }];
const LIFTED = -0.12; // a sheaf is held about its middle
const heapOf = (n) => pulledHeap(n % PULLERS, Math.floor(n / PULLERS));
const gathers = supply({
  ...{ thing: "flaxSheaf", count: SHEAVES, every: 7.4, starts: 25.5, lift: LIFTED, grows: true },
  waits: [0.1, 1.05],
  from: (n) => [...heapOf(n), 0.02, { size: 0.3 }],
  near: (n) => [heapOf(n)[0], heapOf(n)[1] + 0.3],
  to: heapSpot,
  beside: (n) => [heapSpot(n)[0], heapSpot(n)[1] - 0.3],
});
const intoThePool = (n) => [-0.95 + (n % 4) * 0.17, -0.5 + Math.floor(n / 4) * 0.16];
const soaks = supply({
  ...{ thing: "flaxSheaf", count: SHEAVES, every: 8.6, starts: 1, lift: LIFTED },
  waits: [-0.35, 0.95],
  from: heapSpot,
  near: (n) => [heapSpot(n)[0], heapSpot(n)[1] - 0.3],
  to: (n) => [...intoThePool(n), -0.02, { size: 0.55, tilt: 1.3 }],
  beside: (n) => [intoThePool(n)[0], 0.08],
});

// Cloth that is cut from the looms, and spread out on the grass a month later.
const LENGTHS = 3;
// How many bundles they fold by what they know, one every so many seconds, and how many of those already lie on the grass.
const CLOTH = [
  { bundles: 1, every: 30, onTheGrass: 1 },
  { bundles: 2, every: 26, onTheGrass: 1 },
  { bundles: 3, every: 19, onTheGrass: 1 },
  { bundles: BUNDLES, every: BUNDLE_TAKES, onTheGrass: BUNDLES - LENGTHS },
];
const FOLDED = [0.3, 0.05, 0.2];
const clothPile = (n) => [1.22, -0.5, 0.02 + n * 0.05, { size: FOLDED }];
const loomAt = (n) => [-0.72 + (n % 2) * 1.16, -0.42];
const FIRST_CUT = 14;
const CUT_EVERY = 19;
const [CLOTH_LONG, CLOTH_WIDE, CLOTH_END] = [0.42, 0.33, 0.41];
const cuts = CLOTH.map(({ bundles, onTheGrass }) =>
  supply({
    ...{
      thing: "looseCloth",
      count: Math.max(1, bundles - onTheGrass),
      every: CUT_EVERY,
      starts: FIRST_CUT,
      size: FOLDED,
      grows: true,
    },
    waits: [1.12, 0.12],
    from: (n) => [
      loomAt(n)[0] - CLOTH_END + CLOTH_LONG / 2,
      loomAt(n)[1],
      0.1,
      { size: [CLOTH_LONG, 0.01, CLOTH_WIDE] },
    ],
    near: (n) => [loomAt(n)[0] - 0.56, loomAt(n)[1] + 0.12],
    to: clothPile,
    beside: () => [0.95, -0.35],
  }),
);

// It's pulled up by the roots, so nothing is left standing.
function pullFlax(place, number, time, seconds) {
  const clock = time * 3 + number;
  pullsUp.forEach((plan, who) => {
    for (let i = 0; i < EACH_PULLS; i++) {
      const { [`pulls ${i}`]: pulls, [`lays ${i}`]: lays } = plan.named;
      const n = Math.floor(i / HEAP_OF) * PULLERS + who;
      if (seconds < pulls.begins + PULL_TAKES * FLAX_COMES_FREE) {
        const [along, away] = plantAt(who, i);
        put("flaxStanding", place, along, away, i * 1.9);
      } else if (seconds >= lays.ends && seconds < gathers.rounds[n].named.takes.begins + 0.5) {
        const [along, away, lift, { tilt, turn }] = laidDown(who, i);
        put("flaxPulled", place, along, away, turn, 1, lift, tilt);
      }
    }
    drawErrand(place, plan, seconds, number + who, { clock: clock + who * 2 });
  });
  drawSupply(place, gathers, seconds, number + 3, { clock });
}

// Soaked, peeled into strips, and joined and twisted into thread.
export function soakAndSpin(place, number, time, seconds) {
  put("flaxPool", place, -0.7, -0.4);
  const beat = time * 3 + number;
  work(place, -1.4, -0.4, [1, 0], "wash", number, beat);
  put("linenPile", place, 0.02, -0.62, 0, 0.7);
  work(place, 0.08, -0.22, [0.2, -1], "stripStalk", number + 1, beat + 2);
  // They sit in a half circle, so that they can talk.
  const joins = [
    [0.02, 0.5, [0.5, -0.5]],
    [0.5, 0.86, [0.05, -1]],
  ];
  joins.forEach(([along, away, faces], i) => {
    work(place, along, away, faces, "joinThread", number + 2 + i, beat + i * 9);
    beside(place, along, away, faces, "threadPot", [-0.23, 0.12], 0.75);
  });
  [
    [0.98, 0.42, [-0.75, -0.5]],
    [0.72, -0.42, [-0.3, 0.8]],
  ].forEach(([along, away, faces], i) => {
    work(place, along, away, faces, "spin", number + 4 + i * MORE_PEOPLE, beat + i * 13);
    for (const pot of SPINNING_POTS) {
      beside(place, along, away, faces, "threadPot", pot, 0.9);
    }
  });
  drawSupply(place, soaks, seconds, number + 5, { clock: beat });
}

// Puts something at a place in somebody's own space: to their side, and in front of them.
function beside(place, along, away, [lookAlong, lookAway], thing, [aside, ahead], size) {
  const turn = Math.atan2(lookAlong, place.side * lookAway);
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  put(
    thing,
    place,
    along + cos * aside + sin * ahead,
    away + (cos * ahead - sin * aside) * place.side,
    0,
    size,
  );
}

// How long the cloth on a loom is, from 0 to 1. It grows from the moment that the last piece was cut off.
function wovenOn(loom, seconds, { rounds }) {
  const cut = rounds
    .map(({ named }, n) => (n % 2 === loom ? named.takes : null))
    .filter((takes) => takes)
    .map(({ begins }) => begins);
  const next = cut.find((moment) => seconds < moment);
  const last = cut.findLast((moment) => seconds >= moment);
  const from = last === undefined ? -FIRST_CUT : last;
  const until = next ?? from + CUT_EVERY * 2;
  return clamp((seconds - from) / (until - from), 0.04, 1);
}

export function weave(place, number, time, seconds, { step }) {
  const beat = time * 3 + number;
  for (let i = 0; i < 2; i++) {
    const [along, away] = loomAt(i);
    const long = CLOTH_LONG * wovenOn(i, seconds, cuts[step]);
    put("groundLoomFrame", place, along, away);
    put("wovenCloth", place, along - CLOTH_END + long / 2, away, 0, [long, 0.01, CLOTH_WIDE], 0.11);
    // One on each side. The thread goes from hand to hand, and they pull the stick towards the cloth together.
    const clock = beat + i * 8;
    const beater = along + beaterAt(clock, long - CLOTH_END);
    put("beater", place, beater, away - 0.13 * place.side, 0, 1, 0.135, Math.PI / 2);
    for (const side of [-1, 1]) {
      // The cloth is at the left hand of one of them and at the right hand of the other.
      const job = side * place.side > 0 ? "weaveAcross" : "weaveAcrossOpposite";
      const who = side > 0 ? number + i : number + i + MORE_PEOPLE;
      work(place, along + 0.05, away + side * LOOM_SEAT, [0, -side], job, who, clock, { still: true });
    }
    // Behind them the tall looms, where somebody sits on a stool and beats downwards.
    const stands = along + 0.12;
    put("standingLoomFrame", place, stands, 0.62);
    put("wovenCloth", place, stands, 0.62, 0, [0.42, 0.28, 0.014], 0.13);
    put("lowStool", place, stands, 0.62 + UPRIGHT_SEAT + 0.05);
    work(place, stands, 0.62 + UPRIGHT_SEAT, [0, -1], "weaveUpright", number + 2 + i, beat + i * 11);
  }
  drawSupply(place, cuts[step], seconds, number + 4, { clock: beat });
}

const clothAt = (i) => [-0.75 + (i % 2) * 0.12, 0.95 - i * 0.32];

const spreads = CLOTH.map(({ bundles, every, onTheGrass }) =>
  supply({
    ...{ thing: "looseCloth", count: bundles - onTheGrass, every, starts: 1.5, size: FOLDED },
    waits: [0.42, -0.42],
    from: (n) => clothPile(bundles - onTheGrass - 1 - n),
    near: () => [0.95, -0.35],
    to: (n) => [...clothAt(n + onTheGrass), 0.02, { size: [1.15, 0.018, 0.24] }],
    beside: (n) => [clothAt(n + onTheGrass)[0] + 0.2, clothAt(n + onTheGrass)[1] - 0.3],
  }),
);

// One length after another is taken off the grass, folded and tied, and goes on board. Fresh ones are spread out to whiten.
function whitenAndLoad(place, number, time, seconds, { step }) {
  const { bundles, every, onTheGrass } = CLOTH[step];
  const beat = time * 3 + number;
  const taken = Math.floor(seconds / every) + 1;
  for (let i = taken; i < onTheGrass; i++) {
    put("clothOnGrass", place, ...clothAt(i));
  }
  const keeps = (n) => n + onTheGrass >= taken;
  drawSupply(place, spreads[step], seconds, number + 6, { clock: beat, keeps });
  foldCloth(place, number, beat, seconds, clothAt, time, CLOTH[step]);
  work(place, 1.42, 0.3, [-1, 0.3], "write", number + 2, beat);
}

const MONTHS_WORK = [pullFlax, soakAndSpin, weave, whitenAndLoad];

export function animateLinen(time) {
  weavers.places().forEach((place, index) => {
    if (!landShows(place.x) || !peopleShow(place.x, 6)) {
      return;
    }
    const { month, age } = workAt(place.x);
    const skill = skillShown(place);
    MONTHS_WORK[month - 1](place, 2900 + index * 8, time * skill.pace + index * 7, age, skill);
    childrenCopy(place, skill, { from: [-1.15, 1.42], thing: "childsWeaving" }, time);
  });
}
