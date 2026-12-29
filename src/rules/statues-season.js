// What the stone carvers do as each season ends, and who comes to talk to the pharaoh about it.
import { note, queueScene } from "./chronicle.js";
import { cityName, crewsOf } from "./city-crews.js";
import { random } from "./random.js";
import { state } from "./state.js";
import { beginBlock, blockOf, carveBlock, carving, faceNow, finishBlock, shareDone } from "./statues.js";
import { practise } from "./workshops.js";
import {
  crackInTheStone,
  drawingOnAFlake,
  nameLeftOut,
  statueInTheSand,
  whichFace,
  whereToStand,
} from "../events/statues.js";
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

function somebodyComes(store, away) {
  // What is finished can't stay in the yard, so this never waits for a quiet season.
  const waiting = store.made.filter((piece) => piece.at === undefined && !piece.asked);
  if (away) {
    return;
  }
  for (const piece of waiting) {
    piece.asked = 1;
    queueScene(whereToStand(piece.id));
  }
  const crews = crewsOf("statues");
  if (waiting.length || !crews.length) {
    return;
  }
  const blocks = crews.map(blockOf).filter(Boolean);
  const ofYou = blocks.find((block) => block.what === "pharaoh" && shareDone(block) < 0.7);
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
  crews.forEach(carve);
  somebodyComes(store, state.away && state.away.king);
}
