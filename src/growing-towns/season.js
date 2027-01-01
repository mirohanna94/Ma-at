// What the towns that grew by themselves give at the end of a season, what enemies do to them, and who comes to court from one.
import { march } from "../invasion/enemies.js";
import { MINE_ROADS } from "../map/mine-road-ids.js";
import { seamIdOf } from "../mines/mines.js";
import { note, queueScene } from "../rules/chronicle.js";
import { bringGold } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { clamp } from "../lib/maths.js";
import { governorScene } from "./scenes.js";
import { FULL_HELPER, governorBrings, growingTown, livingGrowingTowns, settlersDig, wayOf } from "./store.js";
import { needsGovernor, townIsRaided } from "./towns.js";
import { townTendsWood } from "./tending.js";
import { townsAskForWater } from "./water.js";
import { isKeptAlive } from "./ways.js";
import { nameOf, NOTES } from "./text.js";

const GRAIN_EACH = 0.25; // at the harvest, from each house
const GOLD_EACH = 0.06; // a season
const TRAINS = 0.02; // a season, from a full soldiers' town
const ASKS_AGAIN = 6; // seasons, if nobody was chosen
const HARVEST = 2;
const HOLDS_THEM = 5; // houses from which a fort town keeps an army busy
const WEARS_THEM_DOWN = 14;

/** Settlers at a mine dig all year, beside the crews that are sent there. `working` is changed. */
export function settlersWork(working) {
  for (const [place, metal] of [
    ["mine", "gold"],
    ["copper", "copper"],
  ]) {
    working[place] = (working[place] || 0) + settlersDig(seamIdOf(metal));
  }
}

function remember(town, thing, amount) {
  town.brought ??= {};
  town.brought[thing] = Math.round(((town.brought[thing] ?? 0) + amount) * 100) / 100;
}

function giveWhatTheyHave(id, town) {
  const way = wayOf(id);
  const share = governorBrings(id);
  if (way === "canal" && state.season === HARVEST && isKeptAlive(id)) {
    const grain = Math.round(town.size * GRAIN_EACH * share);
    state.grain += grain;
    remember(town, "grain", grain);
  } else if (way === "stop" && isKeptAlive(id)) {
    const gold = town.size * GOLD_EACH * share;
    bringGold(gold);
    remember(town, "gold", gold);
  } else if (way === "wood" && isKeptAlive(id)) {
    const acacia = townTendsWood(id);
    state.acacia = Math.round(((state.acacia || 0) + acacia) * 10) / 10;
    remember(town, "acacia", acacia);
  } else if (town.trade === "soldiers") {
    state.training = clamp(state.training + TRAINS * Math.min(1, town.size / FULL_HELPER), 0, 1);
  }
}

export function growingTownsPassSeason() {
  for (const id of livingGrowingTowns()) {
    giveWhatTheyHave(id, growingTown(id));
  }
  const asks = livingGrowingTowns().find(
    (id) => needsGovernor(id) && state.turn - (growingTown(id).asked ?? -ASKS_AGAIN) >= ASKS_AGAIN,
  );
  if (asks) {
    growingTown(asks).asked = state.turn;
    queueScene(governorScene(asks));
  } else {
    townsAskForWater();
  }
}

/** Called once, when an army has set out and the forts haven't stopped it. A town out there is reached before any city is. */
export function townsAreInTheWay() {
  const { foe, mineRoad } = march();
  if (mineRoad) {
    const id = "mine:" + MINE_ROADS[mineRoad].to;
    if (townIsRaided(id, 0.5)) {
      note(NOTES.raided.replace("{town}", nameOf(id)), "bad");
    }
    return;
  }
  const fort = "fort:" + foe;
  const size = growingTown(fort)?.size ?? 0;
  if (size >= HOLDS_THEM) {
    march().at++;
    if (size >= WEARS_THEM_DOWN) {
      march().n = Math.max(1, march().n - 1);
    }
    townIsRaided(fort, 0.4);
    note(NOTES.held.replace("{town}", nameOf(fort)), "bad");
  } else if (march().byRoad && townIsRaided("stop:" + foe, 0.4)) {
    note(NOTES.raided.replace("{town}", nameOf("stop:" + foe)), "bad");
  }
}
