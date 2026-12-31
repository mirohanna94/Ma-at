// What becomes of the mines as a season ends: what was dug is gone from the ground, somebody comes back from looking, and a road
// that was to be torn up is torn up.
import { soldiersHere } from "./enemies-by-mine-road.js";
import { note, queueScene } from "../rules/chronicle.js";
import { crewsOf } from "../rules/city-crews.js";
import { comeBackLater } from "../rules/later.js";
import { copperFound } from "../rules/metals.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { fill } from "../guilds/scenes.js";
import { roadFacts } from "../roads/scenes.js";
import { roadFor, roadsGo } from "./mine-roads.js";
import { digFrom, findSeam, isDry, minesNow, openPlaces, PLACE_OF } from "./mines.js";
import { mineIsDry, nobodyDigs, seamIsThin, theyFoundNothing, theyFoundSome } from "./scenes.js";
import { secretDiggingPassesSeason } from "./secret-digging.js";
import { NOTES, WHERE } from "./text.js";

const FINDS = { near: 0.75, far: 0.65 };
const ASKS_AGAIN = 5; // seasons after a mine ran dry, and each time after that
const EMPTY_ROAD = [6, 14]; // months before somebody follows a road to an empty hole

const factsOf = (metal, id = minesNow().at[metal]) => ({
  metal,
  Metal: metal[0].toUpperCase() + metal.slice(1),
  where: WHERE[id],
});

// `dug` is what they took out of the ground, whether or not all of it reached the river.
export function minesPassSeason(dug) {
  for (const metal in PLACE_OF) {
    const now = digFrom(metal, dug[metal]);
    if (now) {
      note(fill(NOTES[now], factsOf(metal)), "bad");
      if (now === "dry") {
        everybodyGoesHome(PLACE_OF[metal]);
        const [last] = roadFor(metal).used.slice(-1);
        if (last) {
          comeBackLater("road-to-nowhere", EMPTY_ROAD, { road: last });
        }
      }
      queueScene(now === "dry" ? mineIsDry(metal) : seamIsThin(metal));
    }
  }
  somebodyComesBack();
  somebodyAsks();
  secretDiggingPassesSeason();
  for (const { id } of roadsGo()) {
    note(fill(NOTES.torn, roadFacts(id)));
  }
  soldiersHere();
}

export function everybodyGoesHome(place) {
  crewsOf(place).forEach((crew) => (crew.place = null));
  // Everyone is home for the new season by now, so "the same as last time" must not send them out again.
  for (const plan of Object.values(state.last)) {
    if (plan) {
      plan[place] = 0;
    }
  }
  state.at[place] = 0;
}

function somebodyComesBack() {
  const { looking } = minesNow();
  if (!looking || looking.back > state.turn) {
    return;
  }
  const { metal, where } = looking;
  delete state.mines.looking;
  const id = random() < FINDS[where] ? findSeam(metal, where) : null;
  if (!id) {
    note(fill(NOTES.nothing, factsOf(metal)));
    queueScene(theyFoundNothing(metal));
    return;
  }
  note(fill(NOTES.found, factsOf(metal, id)), "good");
  queueScene(theyFoundSome(metal, id, where));
}

function somebodyAsks() {
  if (minesNow().looking) {
    return;
  }
  for (const metal in PLACE_OF) {
    const seam = minesNow().seams[minesNow().at[metal]];
    if (!isDry(metal) || openPlaces(metal).length || (metal === "copper" && !copperFound())) {
      continue;
    }
    if (state.turn - Math.max(seam.dry ?? seam.shut, seam.asked ?? 0) >= ASKS_AGAIN && state.q.length < 3) {
      seam.asked = state.turn;
      queueScene(nobodyDigs(metal));
      return;
    }
  }
}
