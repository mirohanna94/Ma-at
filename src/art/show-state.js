// Makes the map match the state of the game: buildings, ruins, digging.
import { channels } from "./channels.js";
import { brokenMonument } from "./broken-monuments.js";
import { cityModels, placeDock, ruins } from "./city-models.js";
import { fadeInto } from "./fading.js";
import { showLand } from "./living-land.js";
import { drawingOf, monumentGroup, monumentModel, monumentsShown, setMonumentsShown } from "./monuments.js";
import { passSiteTime, shownShare } from "./site-progress.js";
import { showOsiris } from "./osiris-statue.js";
import { siteSpot } from "./spots.js";
import { isBare } from "../guilds/great-works.js";
import { riverZ, SITE_SPOTS, WORK_SPOTS } from "../map/geography.js";
import { beforeOsirisFalls, beforeRaidOn } from "../movement/raid-clock.js";
import { puffAt } from "../movement/dust.js";
import { state } from "../rules/state.js";
import { howWorn, osiris, osirisLooks } from "../rules/upkeep.js";

let shownGame = null;
export let diggingCity = null;
const CANAL_HOME = [...WORK_SPOTS.canals];
export let buildingSpot = siteSpot("sphinx");

// "" for a whole building, or how worn it is, and "t" if an enemy has been at it.
const looksLike = (building) =>
  howWorn(building) && !beforeRaidOn(building) ? howWorn(building) + (building.torn ? "t" : "") : "";

// What stands on each building site, and how it looks.
let standing = {};

function modelOn(siteId, type, share, broken, bare, building) {
  const [spotX, spotZ] = siteSpot(siteId);
  const whole = monumentModel(type, share, bare, building);
  const model = broken ? brokenMonument(type, +broken[0], broken.length > 1, whole) : whole;
  if (type === "quay" && SITE_SPOTS[siteId].s > 0 && SITE_SPOTS[siteId].d !== "ch") {
    model.rotation.y = Math.PI;
  }
  if (type === "quay" && SITE_SPOTS[siteId].d === "ch") {
    model.scale.setScalar(0.8);
  }
  model.position.set(spotX, 0, spotZ);
  return model;
}

let shownModel = null; // the building that is being worked on

/** Lays a little more of the pharaoh's building, all through the season. */
export function animateSite(seconds) {
  passSiteTime(seconds);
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
        } else {
          const model = modelOn(siteId, type, share, broken, bare, building);
          monumentGroup.add(model);
          standing[name] = { model, look };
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
        monumentGroup.remove(old.model);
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
  showOsiris(beforeOsirisFalls() ? howWorn(osiris()) : osirisLooks());
  showLand();
}
