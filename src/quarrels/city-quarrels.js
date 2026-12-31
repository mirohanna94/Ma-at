// What two gods' followers do to each other in a city, on the open ground beside its houses. The first sign is a scene in the
// market that nobody tells the pharaoh about. When it has been left for too long, there's a fight in the street. When they
// quarrel is in src/gods/followings.js.
import { Color } from "three";
import { cityModels } from "../art/city-models.js";
import { cityCovers } from "../art/great-city.js";
import { COUNTRY, drawScene } from "../art/small-scenes.js";
import { middleOf, placeFor } from "../daily-life/places.js";
import { quarrelStep } from "../gods/followings.js";
import { clamp } from "../lib/maths.js";
import { unevenness } from "../map/land-spots.js";
import { calm } from "../movement/calm.js";
import { peopleShow, reachOfView, view } from "../movement/camera.js";
import { LOOKS, childLook, manLook, widowLook, womanLook } from "../movement/looks.js";
import { blockedAround, wayBetween } from "../movement/town-ways.js";
import { state } from "../rules/state.js";
import { drawStage } from "./draw.js";
import { marketPush } from "./market-push.js";
import { procession } from "./procession.js";
import { streetFight } from "./street-fight.js";

const MARKET = { halfWide: 1.25, halfDeep: 0.85 };
const STREET = { halfWide: 1.6, halfDeep: 1.05 };
const FIGHTS = 3; // the step of a quarrel at which they fight
const BESIDE_THE_MARKET = { x: 2.6, z: 1.2 };
const BEFORE_THE_HOUSES = { x: 0, z: 2 };
const COMES_FROM = 4.4;
const NEAR = 32; // how close somebody has to look for it to begin
const WAITS = 2.5; // seconds, once it could begin
const RESTS = 70; // before they are at it again
const IN_A_SEASON = 2;

const quarrels = new Map();

// Where they come out from between the houses, and the way from there: two sides of the same city.
function waysFrom(index, place, name) {
  const { x, z } = middleOf(index);
  const straight = Math.atan2(x - place.x, z - place.z);
  const land = blockedAround(place, [name]);
  const blocked = (px, pz) => {
    const spot = [place.x + px * COUNTRY, place.z + pz * COUNTRY];
    return !cityCovers(...spot) && land(...spot);
  };
  const wayFor = (side) => {
    const to = [side * 1.05, 0.12];
    for (const turned of [0.5, 0.75, 0.25, 1, 0]) {
      // The one who comes from the left should be on the left.
      const turn = straight + turned * side * (Math.cos(straight) < 0 ? -1 : 1);
      const from = [Math.sin(turn) * COMES_FROM, Math.cos(turn) * COMES_FROM];
      const way = !blocked(...from) && wayBetween(from, to, blocked);
      if (way && way.length < 7) {
        return way.points;
      }
    }
    return [[side * 3.2, 0.12], to]; // along the edge of the houses
  };
  return { left: wayFor(-1), right: wayFor(1) };
}

const ofBuild = (wanted, seed) => {
  for (let number = seed; number < seed + 200; number++) {
    const look = manLook(number);
    if (wanted(look)) {
      return look;
    }
  }
  return manLook(seed);
};
// Everybody who fights has a sash of dyed cloth over one shoulder, so that they know who is with them.
const DYES = { left: new Color("#b5331f"), right: new Color("#2f7f8c") };
const onSide = (look, side) => ({
  ...look,
  wears: [
    ...look.wears.filter(({ part }) => !/sash|collar|robe|tunic|longkilt|kilt|loincloth/.test(part)),
    { part: "man.kilt", colour: new Color("#f0dfbd"), style: 0 },
    { part: "man.sash", colour: DYES[side], style: 0 },
  ],
});
const ofChild = (seed) => {
  let number = seed;
  while (childLook(number).wears.some(({ part }) => part.endsWith("dress"))) {
    number++;
  }
  return childLook(number);
};
const fightersFor = (seed) => ({
  big: onSide(
    ofBuild(({ build }) => build > 0.45, seed),
    "left",
  ),
  torchLeft: onSide(
    ofBuild(({ build }) => build < 0, seed + 11),
    "left",
  ),
  thrower: onSide(
    ofBuild(({ build }) => build < -0.3, seed + 23),
    "left",
  ),
  wrestler: onSide(
    ofBuild(({ build }) => build > 0.25, seed + 37),
    "left",
  ),
  slim: onSide(
    ofBuild(({ build }) => build < -0.25, seed + 41),
    "right",
  ),
  torchRight: onSide(
    ofBuild(({ build }) => build > 0, seed + 53),
    "right",
  ),
  hothead: onSide(
    ofBuild(({ build }) => build < -0.1, seed + 67),
    "right",
  ),
  loser: onSide(
    ofBuild(({ build }) => build > 0.1, seed + 79),
    "right",
  ),
  mother: widowLook(seed + 9),
});
const looksFor = (seed) => ({
  baker: ofBuild(({ build }) => build > 0.4, seed),
  friend: ofBuild(({ build }) => Math.abs(build) < 0.3, seed + 31),
  buyer: ofBuild(({ build }) => build < -0.2, seed + 57),
  brother: ofBuild(({ build }) => build < 0.2, seed + 83),
});
const PRIESTS = [new Color("#f7f1e0"), new Color("#fffaf0")];
const priestly = (look, sash) => ({
  ...look,
  wears: [
    ...look.wears.filter(({ part }) => !/sash|collar|robe|tunic|longkilt|kilt|loincloth/.test(part)),
    { part: "man.longkilt", colour: PRIESTS[0], style: 0 },
    ...(sash ? [{ part: "man.sash", colour: PRIESTS[1], style: 0 }] : []),
  ],
});
const bearersFor = (seed) => ({
  front: priestly(ofBuild(({ build }) => build > 0.2, seed + 3)),
  behind: priestly(ofBuild(({ build }) => build > 0, seed + 44)),
  priest: { ...priestly(manLook(seed + 71), true), style: LOOKS.priest.style },
  singer: womanLook(seed + 19),
  boy: ofChild(seed),
});
// The same woman sits there all season, whatever happens in front of her mat.
const sellerFor = (index) => womanLook(Math.floor(unevenness(index + 1, state.turn) * 200) + 5);

function quarrelOf(index, place, time, fights) {
  let quarrel = quarrels.get(index);
  if (!quarrel || quarrel.turn !== state.turn || quarrel.place !== place) {
    quarrel = { turn: state.turn, place, played: 0, was: time, waits: 0, second: 0, clock: time, speed: 1 };
    quarrels.set(index, quarrel);
  }
  if (!quarrel.stage) {
    const seed = Math.floor(unevenness(index + 1, state.turn + quarrel.played) * 200);
    const ways = waysFrom(index, place, "quarrel" + index);
    if (fights) {
      quarrel.stage = streetFight({ looks: fightersFor(seed), ways });
    } else {
      // Two stories, one after the other, and not always the same one first.
      const [story, looks] =
        (state.turn + index + quarrel.played) % 2 ? [procession, bearersFor] : [marketPush, looksFor];
      quarrel.stage = story({ looks: { ...looks(seed), seller: sellerFor(index) }, ways });
    }
    quarrel.second = 0;
    quarrel.going = false;
  }
  const passed = clamp(time - quarrel.was, 0, 0.25);
  quarrel.was = time;
  quarrel.clock += passed;
  const { stage } = quarrel;
  if (quarrel.going) {
    quarrel.second += passed * quarrel.speed;
    if (fights) {
      // Once is enough. What burned stands there for the rest of the season.
      quarrel.second = Math.min(quarrel.second, stage.lasts + 60);
    } else if (quarrel.second > stage.lasts) {
      Object.assign(quarrel, { stage: null, played: quarrel.played + 1, waits: -RESTS });
      return quarrelOf(index, place, time, fights);
    }
  } else {
    // Nobody comes too late for it: it waits until somebody looks.
    const seen = view.d < NEAR && Math.abs(place.x - view.x) < Math.max(3, reachOfView() * 0.9);
    const may = seen && calm.value < 0.1 && quarrel.played < IN_A_SEASON;
    quarrel.waits += may || quarrel.waits < 0 ? passed : 0;
    quarrel.going = may && quarrel.waits > WAITS;
  }
  return quarrel;
}

export function animateQuarrels(index, time, keptClear) {
  const { dead, held, stage: revolt } = state.cities[index];
  if (
    !state.belief ||
    dead ||
    held ||
    revolt === 2 ||
    cityModels[index].x === undefined ||
    !quarrelStep(index)
  ) {
    return;
  }
  const fights = quarrelStep(index) === FIGHTS;
  const place = placeFor(
    "quarrel",
    index,
    fights ? [STREET, MARKET] : [MARKET],
    BESIDE_THE_MARKET,
    keptClear,
  );
  if (!place) {
    return;
  }
  const quarrel = quarrelOf(index, place, time, fights);
  drawScene(place, () => drawStage(quarrel.stage, place, quarrel.second, quarrel.clock));
}

/** For films and test copies: the quarrel in a city, whose `second` and `speed` may be changed. */
export const theQuarrel = (index) => quarrels.get(index);
