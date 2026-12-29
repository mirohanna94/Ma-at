// At the end of a season the view glides to what changed most on the land, with a few words standing over it.
// Then the view goes back, and the words stay on the map for a little while.
import { cityModels } from "../art/city-models.js";
import { newsSpot } from "../art/land-marks.js";
import { groundHeight } from "../art/ground.js";
import { growAsBargePasses, showLand } from "../art/living-land.js";
import { byId, make } from "../lib/dom.js";
import { riverZ, VIEW_MAX_X, VIEW_MIN_X } from "../map/geography.js";
import { groveSpot, woodSpot } from "../map/wood-spots.js";
import { clamp } from "../lib/maths.js";
import { lookAtPlace, screenHeight, screenWidth, view, viewGoal } from "../movement/camera.js";
import { beginRaid, endRaid, raid, RAID_LASTS } from "../movement/raid-clock.js";
import { campsNow } from "../movement/soldiers-camps.js";
import { SINKING_TAKES, startSinking } from "../movement/boat-sinks.js";
import { wreckPlace } from "../movement/wreck-divers.js";
import { wrecksNow } from "../rules/boats.js";
import { carversYard } from "../movement/statue-carvers.js";
import { watchHunt, whereHunted } from "../movement/animal-attacks.js";
import { screenAt } from "../movement/picking.js";
import { state } from "../rules/state.js";
import { enemyName } from "../invasion/enemies.js";
import { CITIES } from "../text/cities.js";
import { RAID } from "../text/upkeep.js";
import { farView } from "./far-view.js";
import { refreshHud } from "./hud.js";

const MOST_LABELS = 3;
const LOOK_TIME = 2600;
const LABEL_TIME = 9000;
const WORTH_A_LOOK = 3;
const TOO_CLOSE = 5;
const VOYAGE_LABEL_TIME = 30000;
const ON_THE_WAY = 3;

let labels = [];

export function clearLandNews() {
  labels.forEach(({ element }) => element.remove());
  labels = [];
}

const HIGHEST = 150; // in a raid the words are always shown, below the signs at the top

function addLabel(text, { x, z }, bad) {
  const element = make("div", "land" + (bad ? " bad" : ""), text);
  element.style.animationDelay = 0.5 + labels.length * 0.35 + "s";
  byId("landnews").append(element);
  labels.push({ element, spot: { x, y: groundHeight(x, z), z } });
}

function addLabels(time = LABEL_TIME) {
  clearLandNews();
  for (const news of state.land.news) {
    const { x, z } = newsSpot(news.at);
    if (labels.length < MOST_LABELS && !labels.some((label) => Math.abs(label.spot.x - x) < TOO_CLOSE)) {
      addLabel(news.t, { x, z }, news.bad);
    }
  }
  const shown = labels;
  setTimeout(() => shown === labels && clearLandNews(), time);
}

export function positionLandNews() {
  const covered = farView || !byId("dlg").hidden || byId("hud").hidden;
  for (const { element, spot } of labels) {
    const [left, above] = screenAt(spot, 1.7);
    const top = raid.city < 0 ? above : Math.max(above, HIGHEST);
    const half = element.offsetWidth / 2 + 8;
    const inside = left > -half && left < screenWidth + half && top > 120 && top < screenHeight - 40;
    element.style.transform = `translate(-50%,-100%) translate(${clamp(left, half, screenWidth - half)}px,${top}px)`;
    element.style.visibility = inside && !covered ? "" : "hidden";
  }
}

// The sail home shows the land changing on the way, so what lies along it needs no second look.
let seenFrom = null;

export function watchLandFromBarge(fromX, toX) {
  seenFrom = [Math.min(fromX, toX) - ON_THE_WAY, Math.max(fromX, toX) + ON_THE_WAY];
  growAsBargePasses(true);
  addLabels(VOYAGE_LABEL_TIME);
}

// Finishes when the look is over, or as soon as the player taps.
export function lookAtLand() {
  const seen = seenFrom;
  seenFrom = null;
  growAsBargePasses(false);
  const [first] = (state.land?.news ?? []).filter(({ at }) => {
    const { x } = newsSpot(at);
    return !seen || x < seen[0] || x > seen[1];
  });
  const leaving = state.q.some((scene) => scene.kind === "end") || (state.away && state.away.king);
  if (!first || first.w < WORTH_A_LOOK || leaving || farView || window.__fast) {
    clearLandNews();
    return Promise.resolve();
  }
  addLabels();
  const goBack = glideTo(newsSpot(first.at), 0.6);
  return untilTapped(LOOK_TIME).then(goBack);
}

// Moves the view so that a place is in the middle of it. Returns what brings it back.
function glideTo({ x, z }, share = 1) {
  const before = { x: viewGoal.x, z: viewGoal.z, d: viewGoal.d };
  viewGoal.x = clamp(x, VIEW_MIN_X, VIEW_MAX_X);
  viewGoal.z = clamp((z - riverZ(x) * 0.6) * share, -13, 14);
  viewGoal.d = Math.min(before.d, screenWidth < screenHeight ? 36 : 27);
  return () => {
    Object.assign(viewGoal, before);
    return new Promise((done) => setTimeout(done, 350));
  };
}

function untilTapped(time, isOver = () => false) {
  return new Promise((done) => {
    const finish = (event) => {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      clearTimeout(timer);
      clearInterval(looking);
      removeEventListener("pointerdown", finish, true);
      done();
    };
    const timer = setTimeout(() => finish(), time);
    const looking = setInterval(() => isOver() && finish(), 100);
    setTimeout(() => addEventListener("pointerdown", finish, true), 300);
  });
}

// When somebody comes about a wood, a grove or a statue, the view goes there first, and again when they have been answered.
const FIRST_LOOK = 2200;
const LAST_LOOK = 2600;
const CLOSE_LOOK = 14;
const SINKING_LOOK = 11;
const CAMP_LOOK = 21;
const ABOVE_THE_WORDS = 5; // so that the river isn't behind whoever is speaking
const TOWN_LOOK = 9000; // long enough to get there and read it
const NEXT_LOOK = 7000;
const FAR_LOOK = 5200; // the other end of Egypt takes a while to come into view

// From one town to the next, with what people there say about what the pharaoh has just decided. `towns` is filled in by
// the answer that was chosen.
async function hearTowns(towns) {
  const before = { ...viewGoal };
  for (const { city, says, bad } of towns) {
    glideTo(cityModels[city]);
    viewGoal.d = Math.min(viewGoal.d, CLOSE_LOOK);
    clearLandNews();
    addLabel(says, cityModels[city], bad);
    await untilTapped(TOWN_LOOK);
  }
  clearLandNews();
  if (towns.length) {
    Object.assign(viewGoal, { x: before.x, z: before.z, d: before.d });
  }
}

const spotOf = ({ city, carvers, grove, wood }) =>
  city !== undefined
    ? cityModels[city]
    : carvers !== undefined
      ? carversYard(carvers)
      : grove === undefined
        ? woodSpot(wood)
        : groveSpot(grove);

// From close by, until the hunters are done or the player has seen enough.
const HUNT_LOOK = { crocodile: 5.5, hippo: 5.5, hyena: 6, mine: 6.5, walls: 6.5 };
async function watchTheHunt(id) {
  const spot = whereHunted(id);
  if (spot && !window.__fast) {
    lookAtPlace({ x: spot.x, z: spot.z, d: HUNT_LOOK[spot.kind] });
    await Promise.race([watchHunt(id), untilTapped(40000)]);
  }
  return () => {};
}

// The view goes to where she was, sees her go down, and stays there while the vizier tells about it.
async function watchHerSink(lost, facts) {
  const spot = wreckPlace(lost);
  if (!spot) {
    return () => {};
  }
  const before = { ...viewGoal };
  const far = Math.abs(viewGoal.x - spot.x) > 12;
  startSinking(facts);
  lookAtPlace({ x: spot.x, z: spot.z + 0.5, d: SINKING_LOOK });
  view.x = far ? spot.x - Math.sign(spot.x - before.x) * 12 : view.x;
  await untilTapped(SINKING_TAKES * 1000);
  return () => {
    Object.assign(viewGoal, before);
  };
}

const RAID_LOOK = 21;
// A phone held upright sees less to the sides, so there the view has to be placed with more care.
const NARROW_LEAN = { coming: 0.4, guard: 0.6, breaking: 0, osiris: 1.35 };

// The view goes to the city that is being lost, and stays until it has come down. It looks towards where the enemy comes
// from first, and says in a few words who is who.
async function watchRaid(city) {
  clearLandNews();
  const { x, z } = cityModels[city];
  const goBack = glideTo({ x, z: z + 1 });
  viewGoal.d = Math.min(viewGoal.d, RAID_LOOK);
  const names = { foe: enemyName(), city: CITIES[city].n };
  const tell = (what, where) => {
    clearLandNews();
    if (what) {
      const words = RAID[what].replace("{foe}", names.foe).replace("{city}", names.city);
      addLabel(words[0].toUpperCase() + words.slice(1), where, what !== "guard" && what !== "flee");
    }
    // The view leans towards what is happening, and stays with the enemy while the people run.
    if (what && what !== "flee") {
      viewGoal.x = x + (where.x - x) * (screenWidth < screenHeight ? NARROW_LEAN[what] : 0.5);
    }
  };
  beginRaid(city, x, tell);
  // On a slow phone the raid plays slower than the clock, and should still be seen to the end.
  await untilTapped(RAID_LASTS * 4000, () => raid.age >= RAID_LASTS);
  endRaid();
  clearLandNews();
  refreshHud();
  await goBack();
}

export async function lookWhere(look) {
  if (look?.hunt) {
    return watchTheHunt(look.hunt);
  }
  if (!look || farView || window.__fast) {
    if (look?.raid !== undefined) {
      refreshHud();
    }
    return () => {};
  }
  if (look.raid !== undefined) {
    await watchRaid(look.raid);
    return () => {};
  }
  if (look.towns) {
    return () => hearTowns(look.towns);
  }
  if (look.camp !== undefined) {
    // Where the soldiers of a city camp, with the water in front of them.
    const { x, z } = campsNow().find(({ city }) => city === look.camp)?.place ?? cityModels[look.camp];
    look = { x, z: Math.max(z, riverZ(x)) + ABOVE_THE_WORDS, d: CAMP_LOOK };
  }
  const lost = look.sinks && wrecksNow().find(({ load }) => load === look.sinks.load);
  if (look.sinks && !lost) {
    return () => {};
  }
  if (lost) {
    return watchHerSink(lost, look.sinks);
  }
  if (look.x !== undefined) {
    const before = { ...viewGoal };
    lookAtPlace(look);
    await untilTapped(1400);
    return async () => {
      if (look.sentTo !== undefined) {
        showLand();
        glideTo(cityModels[look.sentTo]);
        await untilTapped(FAR_LOOK);
      }
      // Something begins there because of the answer, so there is more to see now.
      if (look.next) {
        showLand();
        lookAtPlace(look.next);
        await untilTapped(NEXT_LOOK);
      }
      Object.assign(viewGoal, before);
    };
  }
  const goBack = glideTo(spotOf(look));
  await untilTapped(FIRST_LOOK);
  return async () => {
    showLand();
    // A finished statue has been sent somewhere else.
    if (look.sentTo !== undefined) {
      glideTo(cityModels[look.sentTo]);
      viewGoal.d = Math.min(viewGoal.d, CLOSE_LOOK);
    }
    await untilTapped(look.sentTo === undefined ? LAST_LOOK : FAR_LOOK);
    await goBack();
  };
}
