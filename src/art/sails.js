// The sails of every boat on the river. While there's a weavers' guild they're big, white and whole, and without one they're
// small and patched. When that changes, the old sails grow into the new ones while people look on. All the boats of a kind share one shape,
// so it's changed here and nowhere else.
import { sailsAreFine } from "../guilds/benefits.js";
import { clamp } from "../lib/maths.js";
import { state } from "../rules/state.js";
import { cedarBoat, felucca } from "./sailing-boats.js";
import { models } from "./shapes.js";

const TAKES = 9; // seconds until everybody has the new ones up
const PACE = { poor: 0.85, fine: 1.4 };
const MAKES = {
  felucca,
  cedarBoat: (kind) => cedarBoat({ kind }),
  cedarBoatTorn: (kind) => cedarBoat({ kind, torn: true }),
};
const CHANGES = ["position", "normal", "color"];

let looks = null; // the numbers of both kinds, for each boat
let game = null;
let fine = 0; // from 0 to 1
let shown = 0; // shapes.js makes them poor

// How fast the boats are, for whoever moves them.
export const sailPace = () => PACE.poor + (PACE.fine - PACE.poor) * fine;

const numbersOf = (shape) => CHANGES.map((name) => shape.getAttribute(name).array);
const bothKinds = () =>
  Object.fromEntries(
    Object.entries(MAKES).map(([boat, make]) => [
      boat,
      ["poor", "fine"].map((kind) => numbersOf(make(kind))),
    ]),
  );

function dress(share) {
  looks ??= bothKinds();
  for (const [boat, [poor, whole]] of Object.entries(looks)) {
    CHANGES.forEach((name, which) => {
      const now = models[boat].getAttribute(name);
      for (let i = 0; i < now.array.length; i++) {
        now.array[i] = poor[which][i] + (whole[which][i] - poor[which][i]) * share;
      }
      now.needsUpdate = true;
    });
  }
  shown = share;
}

export function animateSails(seconds) {
  const goal = sailsAreFine() ? 1 : 0;
  // A game that has just been opened shows them as they are.
  fine = game === state ? clamp(goal, fine - seconds / TAKES, fine + seconds / TAKES) : goal;
  game = state;
  const share = fine * fine * (3 - 2 * fine);
  if (share !== shown) {
    dress(share);
  }
}
