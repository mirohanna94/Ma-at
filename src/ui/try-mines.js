// Only for a copy of the game that is made for trying out the mines (src/mines/). Puts the game at one moment of a mine's life and
// looks at it.
import { showLand } from "../art/living-land.js";
import { comeDown } from "../mines/enemies-by-mine-road.js";
import { cityCrews, crewsOf } from "../rules/city-crews.js";
import { CREW_HUNDREDS } from "../rules/work.js";
import { landMemory } from "../rules/land.js";
import { queueScene } from "../rules/chronicle.js";
import { state } from "../rules/state.js";
import { directRoad, roadOnward } from "../map/mine-road-ids.js";
import { SEAMS } from "../map/mine-spots.js";
import { riverZ } from "../map/geography.js";
import { roadAt } from "../map/road-lines.js";
import { settleMines } from "../mines/mines.js";
import { askToTearUp, goTo, mineIsDry, seamIsThin, theyFoundSome } from "../mines/scenes.js";
import { viewGoal } from "../movement/camera.js";
import { roadStore } from "../roads/roads.js";
import { march, setOut } from "../invasion/enemies.js";
import { warnPharaoh } from "../invasion/warning.js";
import { refreshHud } from "./hud.js";
import { runQueue } from "./turn.js";

const HERE = "thebes";
const NEXT = "south";
const FIRST_ROAD = directRoad(HERE);
const SECOND_ROAD = roadOnward(HERE, NEXT);

const upright = () => innerHeight > innerWidth;
const lookAt = ({ x, z }, far, el = 0.75) =>
  Object.assign(viewGoal, {
    x,
    z: z - riverZ(x) * 0.6,
    d: far * (upright() ? (far > 20 ? 2.1 : 1.5) : 1),
    el,
    az: 0,
  });
const between = (one, other) => ({ x: (one.x + other.x) / 2, z: (one.z + other.z) / 2 });
const quayOf = ({ track }) => ({ x: track.at(-1)[0], z: track.at(-1)[1] });

const laid = (id) => ({
  id,
  done: 1,
  sand: 0,
  begun: state.turn,
  finished: state.turn,
  reign: state.reign,
  king: state.king.n,
});
function sendMiners(crews) {
  cityCrews()
    .filter(({ guild }) => guild !== "builders")
    .slice(0, crews)
    .forEach((crew) => (crew.place = "mine"));
  state.at.mine = crews * CREW_HUNDREDS;
  state.last[state.season] = { ...state.last[state.season], mine: state.at.mine };
}
function mineAt(id, left) {
  state.mines = { at: { gold: id }, seams: { [HERE]: { metal: "gold", left, was: 40, guess: left * 1.4 } } };
  if (!left) {
    state.mines.seams[HERE].dry = state.turn;
  }
  landMemory().crafts.mine = { work: 20, idle: 0 };
  state.invasion = undefined;
  state.q = [];
  Object.assign(roadStore(), { list: [laid(FIRST_ROAD)], now: null });
  crewsOf("mine").forEach((crew) => (crew.place = null));
  sendMiners(left ? 2 : 0);
  settleMines();
}
function foundNext() {
  mineAt(HERE, 0);
  state.mines.seams[NEXT] = { metal: "gold", left: 45, was: 45, guess: 60 };
}

const MOMENTS = {
  working() {
    mineAt(HERE, 40);
    lookAt(SEAMS[HERE], 17);
  },
  thin() {
    mineAt(HERE, 10);
    queueScene(seamIsThin("gold"));
    lookAt(SEAMS[HERE], 17);
  },
  dry() {
    mineAt(HERE, 0);
    queueScene(mineIsDry("gold"));
    lookAt(SEAMS[HERE], 17);
  },
  found() {
    foundNext();
    queueScene(theyFoundSome("gold", NEXT, "near"));
    lookAt(between(SEAMS[HERE], SEAMS[NEXT]), 30);
  },
  onward() {
    foundNext();
    goTo("gold", NEXT);
    landMemory().crafts.mine = { work: 12, idle: 0 };
    sendMiners(1);
    lookAt(between(SEAMS[HERE], SEAMS[NEXT]), 30);
    showLand();
    roadStore().list.push({ ...laid(SECOND_ROAD), done: 0 });
    roadStore().now = SECOND_ROAD;
    watchIt(SECOND_ROAD, 1);
  },
  enemy() {
    mineAt(HERE, 40);
    crewsOf("mine").forEach((crew) => (crew.place = null));
    sendMiners(0);
    // Whoever is at peace with Egypt would stay at home.
    const { lands } = state;
    state.lands = {};
    for (let i = 0; i < 50 && !setOut(); i++) {}
    state.lands = lands;
    Object.assign(march(), { foe: "kush", byRoad: undefined });
    comeDown(roadStore().list[0]);
    warnPharaoh();
    lookAt(between(SEAMS[HERE], quayOf(SEAMS[HERE])), 24);
  },
  torn() {
    mineAt(HERE, 0);
    queueScene(askToTearUp(FIRST_ROAD));
    lookAt(between(SEAMS[HERE], quayOf(SEAMS[HERE])), 24);
  },
};

const SECONDS = 30; // that it takes to lay the second road, or to tear up the first
let watched = 0;
let following = false;
addEventListener("pointerdown", () => (following = false), true);
function watchIt(id, way) {
  cancelAnimationFrame(watched);
  following = way > 0;
  let last = performance.now();
  const step = (now) => {
    const road = roadStore().list.find((one) => one.id === id);
    if (!road || (way < 0 && !road.going)) {
      return;
    }
    road.done = Math.min(1, Math.max(0, road.done + (way * Math.min(100, now - last)) / 1000 / SECONDS));
    last = now;
    showLand();
    if (following) {
      lookAt(roadAt(id, road.done), 14, 1.1); // along with the builders, until the player moves the view
    }
    if (way > 0 ? road.done < 1 : road.done > 0) {
      watched = requestAnimationFrame(step);
    } else if (way < 0) {
      roadStore().list = roadStore().list.filter((one) => one !== road);
    } else {
      roadStore().now = null;
    }
  };
  watched = requestAnimationFrame(step);
}

if (globalThis.maatTrying) {
  globalThis.maatTrying.mine = async (moment) => {
    cancelAnimationFrame(watched);
    MOMENTS[moment]();
    showLand();
    refreshHud();
    await runQueue();
    if (moment === "torn" && roadStore().list[0]?.going) {
      watchIt(FIRST_ROAD, -1);
    }
    if (moment === "found" && roadStore().now === SECOND_ROAD) {
      watchIt(SECOND_ROAD, 1);
    }
  };
  globalThis.maatTrying.look = (d, el, x = 0, z = 0) =>
    Object.assign(viewGoal, { d, el, x: viewGoal.x + x, z: viewGoal.z + z });
}
