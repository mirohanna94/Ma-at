// What can follow a temple that was destroyed: a greater one on the same ground, or a small stone that says what stood there.
// The models came with "A destroyed temple can be built again greater, or remembered with a small stone".
// They are in PR 59, not here yet: add LOST_TEMPLE_THINGS and FALLS (falls.js) to things.js once that has been merged into this branch.
import { landModel } from "./game-on-film.js";
import { brokenMonument, RUINED } from "../../src/art/broken-monuments.js";
import { monumentModel } from "../../src/art/monuments.js";

const NOT_YET = "Not in the game yet.";
const BUILDING_LASTS = 10; // seconds, and then it stands there for a moment
const greater = (share, before) => monumentModel("greaterTemple", share, false, { before, stones: "front" });

const after = {
  id: "temple-after",
  group: "buildings",
  name: "After a temple is destroyed",
  note: `${NOT_YET} The stone is shown close up. It’s small beside a temple.`,
  forms: [
    ["Your temple", () => monumentModel("temple", 1)],
    ["Destroyed", () => brokenMonument("temple", RUINED, true)],
    ["A greater temple", () => greater(1)],
    ["Or a small stone", () => landModel("lossStone"), true],
  ].map(([name, model, small]) => ({
    name,
    model,
    el: small ? 0.2 : 0.4,
    fits: small ? { d: 3, look: 0.4 } : { d: 10, look: 1 },
  })),
};

const rises = {
  id: "temple-greater-rises",
  group: "buildings",
  name: "A greater temple rises from the ruin",
  note: NOT_YET,
  forms: [
    ["After raiders", 1],
    ["After years of sand", 0],
  ].map(([name, torn]) => {
    let passed = 0;
    return {
      name,
      seconds: BUILDING_LASTS + 2,
      turns: 0.25,
      el: 0.42,
      fits: { d: 10, look: 1 },
      model() {
        passed = 0;
        return greater(0, { torn });
      },
      step(seconds, shown) {
        passed += seconds;
        shown.userData.show(Math.min(1, passed / BUILDING_LASTS));
      },
    };
  }),
};

const wears = {
  id: "worn-greaterTemple",
  group: "wear",
  name: "Your greater temple",
  note: NOT_YET,
  forms: [
    ["Looked after", () => greater(1)],
    ...["Worn", "Crumbling", "Ruined"].map((name, i) => [
      name,
      () => brokenMonument("greaterTemple", i + 1, false),
    ]),
    ["After raiders", () => brokenMonument("greaterTemple", 2, true)],
  ].map(([name, model]) => ({ name, model, el: 0.4, fits: { d: 10, look: 1 } })),
};

export const LOST_TEMPLE_THINGS = [after, rises, wears];
