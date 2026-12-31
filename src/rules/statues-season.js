// What the stone carvers do as each season ends, and who comes to talk to the pharaoh about it.
import { note, queueScene } from "./chronicle.js";
import { cityName, crewsOf } from "./city-crews.js";
import { random } from "./random.js";
import { state } from "./state.js";
import {
  beginBlock,
  blockOf,
  carveBlock,
  carving,
  faceNow,
  finishBlock,
  giantsLeft,
  isOfYou,
  leaveGiants,
  shareDone,
  standing,
} from "./statues.js";
import { boatForGiant } from "./boats.js";
import { placedStatues } from "./placed-statues.js";
import { practise } from "./workshops.js";
import {
  crackInTheStone,
  drawingOnAFlake,
  nameLeftOut,
  statueInTheSand,
  whichFace,
  whereToStand,
} from "../events/statues.js";
import { statueOfTheOneBefore, unfinishedGiant } from "../events/placed-statues.js";
import { PLACED_NOTES } from "../text/placed-statues.js";
import { STATUE_NOTES } from "../text/statues.js";

const COMES = 0.4; // how likely somebody is to come in a season when they have a reason to
const QUIET = 4; // seasons after that before anybody else does
const CRACKS = 0.3; // how likely, once a stone is more than half done
const CALM_YEARS = 12; // seasons before another stone can crack

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

function carve(crew) {
  const facts = { city: cityName(crew) };
  const block = blockOf(crew) ?? beginBlock(crew);
  if (!carveBlock(crew, block)) {
    note(fill(STATUE_NOTES.noStone, facts), "bad");
    return;
  }
  const better = practise(crew, "statues");
  if (better) {
    note(fill(STATUE_NOTES[better], facts), "good");
  }
  if (shareDone(block) >= 1) {
    finishBlock(crew, block);
    note(fill(STATUE_NOTES.done[block.what], facts), "good");
  }
}

// What the pharaoh before has left standing, or lying: once for each in a reign, not both at the same time.
function askTheHeir(store) {
  if (state.reign < 2 || random() > COMES) {
    return false;
  }
  const lies = giantsLeft().find((block) => block.reign < state.reign && block.told !== state.reign);
  if (lies && standing(lies.city)) {
    lies.told = state.reign;
    queueScene(unfinishedGiant(lies.id));
    return true;
  }
  if (store.heir === state.reign) {
    return false;
  }
  const theirs = placedStatues()
    .filter(
      ({ index, work }) =>
        work.kind === "pharaoh" &&
        work.name &&
        work.reign === state.reign - 1 &&
        !work.fallen &&
        standing(index),
    )
    .sort((one, other) => other.work.much - one.work.much);
  if (!theirs.length) {
    return false;
  }
  store.heir = state.reign;
  queueScene(statueOfTheOneBefore(theirs[0].index, theirs[0].work.id));
  return true;
}

function somebodyComes(store, away) {
  // What is finished can't stay in the yard, so this never waits for a quiet season.
  // A giant without a boat waits until there is one, or until it's asked about again.
  const waiting = store.made.filter(
    (piece) =>
      piece.at === undefined &&
      !piece.asked &&
      (piece.waits ?? 0) <= state.turn &&
      (piece.what !== "giant" || standing(piece.city) || boatForGiant()),
  );
  if (away) {
    return;
  }
  for (const piece of waiting) {
    piece.asked = 1;
    queueScene(whereToStand(piece.id));
  }
  if (waiting.length || askTheHeir(store)) {
    return;
  }
  const crews = crewsOf("statues");
  if (!crews.length) {
    return;
  }
  const blocks = crews.map(blockOf).filter(Boolean);
  const ofYou = blocks.find((block) => isOfYou(block.what) && shareDone(block) < 0.7);
  if (ofYou && !faceNow()) {
    store.quiet = state.turn + 1;
    queueScene(whichFace(ofYou.id));
    return;
  }
  if (state.turn < (store.quiet || 0)) {
    return;
  }
  const cracks = blocks.find((block) => shareDone(block) >= 0.5 && block.what !== "names");
  const names = blocks.find((block) => block.what === "names");
  let scene = null;
  if (cracks && state.turn >= (store.cracked ?? -CALM_YEARS) + CALM_YEARS && random() < CRACKS) {
    store.cracked = state.turn;
    scene = crackInTheStone(cracks.id);
  } else if (names && store.leftOut !== state.reign && random() < COMES) {
    store.leftOut = state.reign;
    scene = nameLeftOut(names.city);
  } else if (!store.flake && faceNow() && random() < COMES) {
    store.flake = 1;
    scene = drawingOnAFlake(crews[0].city);
  } else if (!store.sand && random() < COMES / 2) {
    store.sand = 1;
    scene = statueInTheSand(crews[0].city);
  }
  if (scene) {
    store.quiet = state.turn + QUIET;
    queueScene(scene);
  }
}

export function statuesPassSeason() {
  const crews = crewsOf("statues");
  if (!state.carving && !crews.length) {
    return;
  }
  const store = carving();
  for (const block of leaveGiants()) {
    note(fill(PLACED_NOTES.left, { city: cityName(block) }), "bad");
  }
  crews.forEach(carve);
  somebodyComes(store, state.away && state.away.king);
}
