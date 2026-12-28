// What becomes of copper goods as each season ends, and who comes to talk to the pharaoh about them.
import { marching } from "../invasion/enemies.js";
import { queueScene } from "./chronicle.js";
import { crewsOf } from "./city-crews.js";
import { copperGoods, copperMakes, goodsOut, goodsWearOut } from "./copper-goods.js";
import { weapons } from "./metals.js";
import { random } from "./random.js";
import { state } from "./state.js";
import {
  bowlsForSpears,
  cheapCopper,
  firstMirror,
  lighterChisels,
  smithsSon,
  spearsForBowls,
} from "../events/copper-goods.js";

const COMES = 0.45; // how likely somebody is to come in a season when they have a reason to
const QUIET = 3; // seasons after that before anybody else does
const WORTH_FETCHING = 2; // how much has to be in people's homes before the commander asks for it
const TOO_MANY = 4; // hundreds of men with weapons and nobody to fight
const ASKS_AGAIN = 9; // seasons
const FEW_WEAPONS = 6;

const enemiesNear = () => marching() || !!state.away || state.cities.some((city) => city.held);

function whoComes(store) {
  const [crew] = crewsOf("crafts");
  const [smith] = crewsOf("smithy");
  const since = (what) => state.turn - (store[what] ?? -ASKS_AGAIN);
  if (
    enemiesNear() &&
    goodsOut("homes") >= WORTH_FETCHING &&
    weapons().men < FEW_WEAPONS &&
    since("fetched") >= ASKS_AGAIN
  ) {
    store.fetched = state.turn;
    return bowlsForSpears(); // the enemy doesn't wait for a quiet season
  }
  if (crew && !store.mirror && goodsOut("homes")) {
    store.mirror = 1;
    return firstMirror(crew.city);
  }
  if (state.turn < (store.quiet || 0) || random() >= COMES) {
    return null;
  }
  if ((crew ?? smith) && !enemiesNear() && weapons().men >= TOO_MANY && since("beaten") >= ASKS_AGAIN) {
    store.beaten = state.turn;
    return spearsForBowls((crew ?? smith).city);
  }
  if (goodsOut("tools") >= 1 && copperMakes() === "tools" && crew && since("weighed") >= ASKS_AGAIN * 2) {
    store.weighed = state.turn;
    return lighterChisels(crew.city);
  }
  if (crew && !store.school) {
    store.school = 1;
    return smithsSon(crew.city);
  }
  if ((crew ?? smith) && since("cheap") >= ASKS_AGAIN * 2) {
    store.cheap = state.turn;
    return cheapCopper((crew ?? smith).city);
  }
  return null;
}

export function copperGoodsPassSeason() {
  if (!state.goods && !crewsOf("crafts").length) {
    return;
  }
  const store = copperGoods();
  goodsWearOut();
  if (state.away && state.away.king) {
    return;
  }
  const scene = whoComes(store);
  if (scene) {
    store.quiet = state.turn + QUIET;
    queueScene(scene);
  }
}
