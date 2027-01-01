// The statues that the pharaoh has put exactly where they wanted: what each is called, what its place means to people, and which
// belong together as a pair or a square. They're kept with everything else that a city has put up (`works`, city-growth.js).
// Where the ground allows one is in src/map/statue-ground.js, and the player chooses in src/ui/place-statue.js.
import { groupOf, goodSpots, meaningOf, spotOfWork } from "../map/statue-ground.js";
import { cityForStatues, placeStatue } from "./city-growth.js";
import { landMemory } from "./land.js";
import { state } from "./state.js";
import { isOfYou } from "./statues.js";
import { godOf } from "./temples.js";
import { CITIES } from "../text/cities.js";
import { NAMES_FOR } from "../text/placed-statues.js";

const ON_THE_MAP = { pharaoh: "pharaoh", giant: "pharaoh", god: "sphinx", names: "namingStone" };
// How big each is. A small statue of the pharaoh is twice as tall as a person, and a giant eight times.
export const MUCH = { pharaoh: 0.26, giant: 1.02, god: 0.5, names: 0.5 };
export const kindOf = (what) => ON_THE_MAP[what];
export const LONGEST_NAME = 40;

const worksIn = (index) => landMemory().cities[index]?.works ?? [];
export const statueById = (index, id) => worksIn(index).find((work) => work.id === id && work.spot);
/** Everything that was put up on the pharaoh's word, wherever it stands: { index, work }. */
export const placedStatues = () =>
  state.cities.flatMap((city, index) =>
    city.dead
      ? []
      : worksIn(index)
          .filter((work) => work.spot && work.id)
          .map((work) => ({ index, work })),
  );
export const spotsFor = (index, what) => goodSpots(cityForStatues(index), MUCH[what]);

export const tidyName = (name) => (name ?? "").replace(/\s+/g, " ").trim().slice(0, LONGEST_NAME).trim();
export function namesFor(what, index) {
  const facts = { pharaoh: state.king.n, god: godOf(index).g, city: CITIES[index].n };
  return (NAMES_FOR[what] ?? []).map((name) =>
    name.replace(/\{(\w+)\}/g, (whole, key) => facts[key] ?? whole),
  );
}

/** Puts a finished piece where the pharaoh wants it. Returns { work, meaning, group, already }: `already` is how many statues of
 * this pharaoh the city had. */
export function standAt(piece, index, spot, name) {
  const mine = ({ kind, reign, fallen }) => kind === "pharaoh" && reign === state.reign && !fallen;
  const already = worksIn(index).filter(mine).length;
  piece.at = index;
  const work = placeStatue(index, ON_THE_MAP[piece.what], spot, MUCH[piece.what], {
    ...{ id: piece.id, reign: piece.reign, king: piece.by },
    ...(piece.what === "giant" ? { giant: 1 } : {}),
    ...(tidyName(name) ? { name: tidyName(name) } : {}),
  });
  return {
    work,
    already,
    meaning: meaningHere(index, work),
    group: isOfYou(piece.what) ? groupHere(index, work) : 1,
  };
}

export const meaningHere = (index, { spot: [x, z], much }) => meaningOf(cityForStatues(index), x, z, much);
function groupHere(index, work) {
  const { at } = state.cities[index];
  const spotOf = (one) => spotOfWork(index, at, one);
  const theirs = worksIn(index).filter(
    (one) => one.spot && one.kind === work.kind && one !== work && !one.fallen,
  );
  const mine = spotOf(work);
  return groupOf([mine, ...theirs.map(spotOf)], mine);
}

export function moveStatue(work, { x, z, turn }) {
  work.spot = [x, z, turn].map((number) => Math.round(number * 1000) / 1000);
  delete work.turned;
}
/** A golden god is hauled up the way to its gate, so what the pharaoh put there goes to the nearest good place first. Returns how
 * much was moved. */
export function clearTheGodsWay(index) {
  const inTheGate = placedStatues().filter(
    (one) => one.index === index && !one.work.fallen && meaningHere(index, one.work) === "gate",
  );
  return inTheGate.filter(({ work }) => {
    const [x, z] = work.spot;
    const far = (spot) => Math.hypot(spot.x - x, spot.z - z);
    const [nearest] = goodSpots(cityForStatues(index), work.much).sort((one, other) => far(one) - far(other));
    if (nearest) {
      moveStatue(work, nearest);
    }
    return nearest;
  }).length;
}
/** Its back to the people. */
export function turnAway(work) {
  work.spot = [work.spot[0], work.spot[1], Math.round((work.spot[2] + Math.PI) * 1000) / 1000];
  work.turned = 1;
}
export function takeOver(work, index) {
  Object.assign(work, { reign: state.reign, king: state.king.n, was: work.king });
  if (work.name) {
    [work.name] = namesFor("pharaoh", index);
  }
}
