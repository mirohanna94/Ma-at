// Nobody's elbow or hand may jump from one picture to the next while they work.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });

const { bodies } = await import("../src/art/people-bodies.js");
const { loadRecordings } = await import("../src/movement/recordings.js");
const { places, poseBody, turns } = await import("../src/movement/body-poses.js");
const { jobPose } = await import("../src/movement/poses.js");

const file = (name) => readFileSync(new URL(`../src/assets/people/${name}`, import.meta.url));
Object.assign(bodies, JSON.parse(file("shapes.json")).bodies);
loadRecordings({ moves: new Uint8Array(file("moves.bin")), movesList: JSON.parse(file("moves.json")) });

const PICTURES = 60; // in a second
const FASTEST = 9; // metres a second
const TAU_A_SECOND = (Math.PI * 2) / 26;
const MOST_TURN = 45; // degrees from one picture to the next
// People pray once through in the 26 seconds that they stay.
const OWN_PACE = { drill: 1, throwMud: 1.5, pray: TAU_A_SECOND, prayWithGift: TAU_A_SECOND };
const WOMEN = ["pray", "prayWithGift", "adore", "wail", "dustOnHead", "bowedDown", "weep", "headDown"].concat(
  "eat drink pourBeer laugh laughSitting haggle haggleSitting weighOut clap dance".split(" "),
);
const JOBS = (
  "hoe maul chop chisel dress sickle pick guard grind sit sitFolded refuse speak throwMud wash mould winnow shaduf " +
  "cast write talk watch wave draw plead protest drill offerPlate offerMirror " +
  "pray prayWithGift adore bless wail dustOnHead bowedDown weep headDown " +
  "eat drink pourBeer laugh laughSitting haggle haggleSitting takeSheet rollUp stoop handOver weighOut flute clap dance wrestle punt " +
  "clappers count " +
  "haggleWithBread haggleWithFish haggleWithCloth haggleWithGreens waitForBuyers fanFlies foldedArms circle lying " +
  "embrace weaveAcross weaveAcrossOpposite weaveUpright joinThread spin stripStalk hammerSitting hammerOnGround " +
  "blowPipe poundStone rubStone poundGrain tread"
).split(" ");
// These are done once, in so many seconds, and their time goes from 0 to 1.
const ONCE = {
  hipThrow: 1.5,
  legLift: 1.5,
  tripUp: 1.5,
  tossed: 1.5,
  helpUp: 1.2,
  "putDown:basket": 1.5,
  "pickUp:basket": 1.5,
  "putDown:linenBale:0.25": 1.5,
};

// And for these it goes from 0 to 100.
const TO_A_HUNDRED = { pullUp: 2.4, heatPiece: 4.4, reachStone: 1, tongsLift: 1.2, tongsLay: 1 };
Object.assign(ONCE, TO_A_HUNDRED);

const EVERYBODY = [
  ...[...JOBS, ...Object.keys(ONCE)].map((job) => [job, "man"]),
  ...WOMEN.map((job) => [job, "woman"]),
];

for (const [job, body] of EVERYBODY) {
  test(`${job} moves smoothly on the body of a ${body}`, () => {
    let before;
    const seconds = ONCE[job] ?? 30;
    for (let picture = 0; picture < PICTURES * seconds; picture++) {
      const passed = picture / PICTURES;
      const time = ONCE[job]
        ? (passed / seconds) * (TO_A_HUNDRED[job] ? 100 : 1)
        : 100 + passed * (OWN_PACE[job] ?? 3);
      poseBody(jobPose(job, time), body);
      const now = { places: places.slice(), turns: turns.slice() };
      if (before) {
        for (let bone = 0; bone < places.length / 3; bone++) {
          const far = Math.hypot(
            ...[0, 1, 2].map((i) => now.places[bone * 3 + i] - before.places[bone * 3 + i]),
          );
          const same = [0, 1, 2, 3].reduce(
            (sum, i) => sum + now.turns[bone * 4 + i] * before.turns[bone * 4 + i],
            0,
          );
          const turned = (2 * Math.acos(Math.min(1, Math.abs(same))) * 180) / Math.PI;
          assert.ok(far * PICTURES < FASTEST, `bone ${bone} jumps at ${time}`);
          assert.ok(turned < MOST_TURN, `bone ${bone} flips over at ${time}`);
        }
      }
      before = now;
    }
  });
}
