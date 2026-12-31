// The Medjay in the streets of the cities, where the pharaoh can see what kind of police they are. Hard ones carry sticks, and
// march somebody along in front of them. Patient ones have a child marching along behind. Where there are many thieves, two
// Medjay follow somebody to the market, and run after them when they run home with a basket that isn't theirs.
// city-people.js walks them along its ways and draws them.
import { areHard, arePatient, thievesAbout } from "../medjay/streets.js";
import { unevenness } from "../map/land-spots.js";
import { childLook, medjayLook, townLook } from "./looks.js";

const WAYS_FOR_ONE = { patrol: 26, theft: 40 }; // how many ways to the market there are for each of them
const WAKES = { patrol: true }; // also at night, with a torch
const LONG_ENOUGH = 0.7;
const BESIDE = 0.012; // no more, or they brush against the houses

// Who goes along: how far behind the first, how far to the side, what they do when they get there, and when they come at all.
const medjay = (behind, aside, jobs) => ({
  medjay: true,
  behind,
  aside,
  job: () => jobs[areHard() ? 0 : arePatient() ? 1 : 2],
  load: () => (areHard() ? "stick" : "spear"),
});
const GROUPS = {
  patrol: [
    { behind: 0, job: () => "sitFolded", comes: areHard },
    medjay(0.08, BESIDE, ["foldedArms", "laugh", "guard"]),
    medjay(0.115, -BESIDE, ["speak", "talk", "lookAbout"]),
    { child: true, behind: 0.2, job: () => "watch", load: () => "stick", comes: arePatient },
  ],
  theft: [
    { behind: 0, runsHome: true, job: () => "lookAbout", load: (goes) => (goes ? undefined : "breadBasket") },
    { ...medjay(0.16, BESIDE, ["guard", "talk", "guard"]), runsHome: true },
    { ...medjay(0.2, -BESIDE, ["lookAbout", "lookAbout", "lookAbout"]), runsHome: true },
  ].map((one) => ({ ...one, comes: thievesAbout })),
};

/** Everybody who walks with the Medjay in a city, in the shape that city-people.js gives to all its people. */
export function patrolsOn(ways, first) {
  const toMarket = ways.filter(({ goal, way }) => goal === "market" && way.long > LONG_ENOUGH);
  return Object.entries(GROUPS).flatMap(([name, group], kind) => {
    const last = Math.max(...group.map(({ behind }) => behind));
    const chosen = toMarket.filter((_, i) => i % WAYS_FOR_ONE[name] === kind * 7);
    return chosen.flatMap((one, i) => {
      const number = first + kind * 400 + i * 5;
      // They keep together, so they have the same luck.
      const together = { ...one, goal: "patrol", luck: unevenness(number, 5), last };
      return group.map((role, j) => {
        const look = role.medjay ? medjayLook : role.child ? childLook : townLook;
        return {
          ...together,
          number: number + j,
          role,
          ...role,
          sleepy: WAKES[name] && role.medjay ? 0 : 1,
          look: look(number + j),
        };
      });
    });
  });
}
