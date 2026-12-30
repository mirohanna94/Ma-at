// Makes the map match the state of the game: buildings, ruins, digging.
import { channels } from "./channels.js";
import { buildInRows } from "./being-built.js";
import { buildingName, buildingsToCome } from "../center-stage/on-the-way.js";
import { breakingMonument, brokenMonument } from "./broken-monuments.js";
import { cityModels, placeDock, ruins } from "./city-models.js";
import { fadeInto } from "./fading.js";
import { showLand } from "./living-land.js";
import { drawingOf, monumentGroup, monumentModel, monumentsShown, setMonumentsShown } from "./monuments.js";
import { passSiteTime, shownShare } from "./site-progress.js";
import { showOsiris } from "./osiris-statue.js";
import { siteSpot } from "./spots.js";
import { isBare } from "../guilds/great-works.js";
import { riverZ, SITE_SPOTS, WORK_SPOTS } from "../map/geography.js";
import { clearRubble, layRubble } from "../map/rubble.js";
import { beforeOsirisFalls, beforeRaidOn } from "../movement/raid-clock.js";
import { puffAt } from "../movement/dust.js";
import { state } from "../rules/state.js";
import { howOsirisFell, howWorn, osiris, osirisLooks } from "../rules/upkeep.js";

let shownGame = null;
export let diggingCity = null;
const CANAL_HOME = [...WORK_SPOTS.canals];
export let buildingSpot = siteSpot("sphinx");

// "" for a whole building, or how worn it is, and "t" if an enemy has been at it.
const looksLike = (building) =>
  howWorn(building) && !beforeRaidOn(building)
    ? howWorn(building) + (building.torn ? "t" + building.torn : "")
    : "";

// What stands on each building site, and how it looks.
let standing = {};

function modelOn(siteId, type, share, broken, bare, building) {
  const [spotX, spotZ] = siteSpot(siteId);
  const whole = monumentModel(type, share, bare, building);
  const model = broken ? brokenMonument(type, +broken[0], +broken.slice(2), whole) : whole;
  if (type === "quay" && SITE_SPOTS[siteId].s > 0 && SITE_SPOTS[siteId].d !== "ch") {
    model.rotation.y = Math.PI;
  }
  if (type === "quay" && SITE_SPOTS[siteId].d === "ch") {
    model.scale.setScalar(0.8);
  }
  model.position.set(spotX, 0, spotZ);
  return model;
}

// Nobody walks through fallen stones.
const MOST_HEAPS = 2;
function clearHeaps(name) {
  for (let i = 0; i < MOST_HEAPS; i++) {
    clearRubble(name + i);
  }
}
function layHeaps(name, { userData, position }, share = 1) {
  clearHeaps(name);
  userData.heaps?.forEach((heap, i) => {
    const [x, z] = [position.x + heap.x, position.z + heap.z];
    layRubble(name + i, { ...heap, x, z, out: { x: 0, z: 1 }, share });
  });
}
let comingDown = []; // the buildings whose towers are falling now

// Swaps a building for its ruin while its towers are still on their way down, and then for the ruin with the towers in it.
function comesDown(name, siteId, type, broken, whole) {
  const breaking = breakingMonument(type, +broken[0], +broken.slice(2), whole);
  if (!breaking) {
    return null;
  }
  const { model, pieces, step } = breaking;
  const [x, z] = siteSpot(siteId);
  model.position.set(x, 0, z);
  pieces.position.set(x, 0, z);
  monumentGroup.add(model, pieces);
  // Worked out now, so that nothing halts when it lies still, and so that people know where not to stand.
  const { heaps } = modelOn(siteId, type, 1, broken, false).userData;
  model.userData.heaps = heaps;
  comingDown.push({ name, model, pieces, step, siteId, type, broken, since: 0 });
  return model;
}
function towersFall(seconds) {
  comingDown = comingDown.filter((one) => {
    const { name, model, pieces, step, siteId, type, broken } = one;
    const gone = standing[name]?.model !== model;
    if (!gone && !step(seconds)) {
      one.since += seconds;
      layHeaps(name, model, Math.min(1, one.since));
      return true;
    }
    monumentGroup.remove(pieces);
    if (!gone) {
      standing[name].finishFade?.();
      monumentGroup.remove(model);
      standing[name].model = modelOn(siteId, type, 1, broken, false);
      monumentGroup.add(standing[name].model);
      layHeaps(name, standing[name].model);
    }
    return false;
  });
}

// A building that the pharaoh has had pulled down goes row by row, from the top.
export const TAKEN_DOWN_IN = 9; // seconds
let goingDown = []; // { name, model, take, age }
function startTakingDown(name, model) {
  const { show } = model.userData;
  const works = show
    ? []
    : model.children.filter((one) => one.isMesh).map((one) => buildInRows(one, { rows: 9, oneWay: true }));
  const take = show ?? ((share) => works.forEach((work) => work.set(share)));
  goingDown.push({ name, model, take, age: 0 });
}
function takeDown(seconds) {
  goingDown = goingDown.filter((one) => {
    if (buildingsToCome.has(one.name)) {
      return true;
    }
    one.age += seconds;
    one.take(Math.max(0, 1 - one.age / TAKEN_DOWN_IN));
    if (one.age < TAKEN_DOWN_IN) {
      return true;
    }
    monumentGroup.remove(one.model);
    return false;
  });
}

let shownModel = null; // the building that is being worked on

/** Lays a little more of the pharaoh's building, all through the season. */
export function animateSite(seconds) {
  passSiteTime(seconds);
  towersFall(seconds);
  takeDown(seconds);
  if (shownModel) {
    const share = shownShare(shownModel);
    if (share !== shownModel.share) {
      shownModel.share = share;
      shownModel.model.userData.show(share);
    }
  }
}

export function showState(freshStart) {
  const game = state;
  const builtNow =
    game.built
      .map(
        (building) => drawingOf(building) + building.at + looksLike(building) + (isBare(building) ? "b" : ""),
      )
      .join() +
    "|" +
    (game.site ? drawingOf(game.site) + game.site.at : "");
  passSiteTime(0, freshStart || state !== shownGame);
  shownGame = state;
  if (builtNow !== monumentsShown) {
    const firstTime = freshStart || !monumentsShown;
    setMonumentsShown(builtNow);
    shownModel = null;
    const before = standing;
    standing = {};
    if (firstTime) {
      goingDown.forEach(({ model }) => monumentGroup.remove(model));
      goingDown = [];
    }
    const inUse = new Set([...game.built, game.site].filter(Boolean).map(({ at }) => at));
    game.built
      .map((building) => [building, looksLike(building), isBare(building)])
      .concat(game.site ? [[game.site, "", false]] : [])
      .forEach(([building, broken, bare]) => {
        const siteId = building.at;
        const type = drawingOf(building);
        const name = type + siteId;
        const share = broken ? 1 : shownShare(building);
        const look = share < 1 ? "rising" : "is" + broken + (bare ? "b" : "");
        const old = before[name];
        if (old?.look === look) {
          standing[name] = old;
          old.isSite = building === game.site;
        } else {
          const falls =
            broken.length > 1 && old?.look.startsWith("is") && !old.look.includes("t") && !firstTime;
          let model = falls ? comesDown(name, siteId, type, broken, old.model) : null;
          if (!model) {
            model = modelOn(siteId, type, share, broken, bare, building);
            monumentGroup.add(model);
          }
          standing[name] = {
            model,
            look,
            siteId,
            building: buildingName(building),
            isSite: building === game.site,
          };
          layHeaps(name, model, comingDown.some((one) => one.model === model) ? 0 : 1);
          // It wears, or somebody mends it.
          if (old && !firstTime && share === 1 && old.look !== "rising") {
            old.finishFade?.();
            standing[name].finishFade = fadeInto(monumentGroup, old.model, model, model.position.x, {
              seconds: broken.length > 1 ? 0.7 : undefined, // men with axes are quicker than time
            });
            delete before[name];
          }
        }
        if (share < 1) {
          shownModel = { type: building.type, at: siteId, share, model: standing[name].model };
        }
      });
    for (const [name, old] of Object.entries(before)) {
      if (standing[name] !== old) {
        old.finishFade?.();
        if (!firstTime && !standing[name] && !old.isSite && !inUse.has(old.siteId)) {
          startTakingDown(old.building, old.model);
        } else {
          monumentGroup.remove(old.model);
        }
        if (!standing[name]) {
          clearHeaps(name);
        }
      }
    }
    if (game.site) {
      buildingSpot = siteSpot(game.site.at);
      WORK_SPOTS.site[0] =
        buildingSpot[0] + (game.site.great ? 2.3 : SITE_SPOTS[game.site.at].k.includes("quay") ? 0.2 : 1.2);
      WORK_SPOTS.site[1] = buildingSpot[1] - riverZ(WORK_SPOTS.site[0]) + (game.site.great ? 1.6 : 0.9);
    }
  }
  const digging = game.river && game.river.dig ? game.river.i : null;
  if (digging !== diggingCity) {
    diggingCity = digging;
    if (digging == null) {
      WORK_SPOTS.canals[0] = CANAL_HOME[0];
      WORK_SPOTS.canals[1] = CANAL_HOME[1];
    } else {
      WORK_SPOTS.canals[0] = channels[digging].x;
      WORK_SPOTS.canals[1] = channels[digging].z - riverZ(channels[digging].x);
    }
  }
  game.cities.forEach((city, index) => {
    const model = cityModels[index];
    const where = city.at || "home";
    if (model.now !== where) {
      const firstTime = model.now === undefined;
      model.now = where;
      if (city.at) {
        [model.x, model.z] = siteSpot(city.at);
      } else {
        model.x = model.x0;
        model.z = model.z0;
      }
      model.o.position.set(model.x, 0.04, model.z);
      placeDock(model);
      model.rise = firstTime ? 0 : -1.9;
      if (!firstTime) {
        puffAt(model.x, model.z);
      }
    }
    model.o.visible = !city.dead;
    model.dock.visible = !city.dead;
    if (ruins[index]) {
      ruins[index].o.visible = !!(city.dead || city.at);
      ruins[index].god.visible = !!city.left;
    }
  });
  showOsiris(beforeOsirisFalls() ? howWorn(osiris()) : osirisLooks(), howOsirisFell());
  showLand();
}
