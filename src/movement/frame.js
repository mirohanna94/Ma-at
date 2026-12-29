// One frame of the map. Each moving thing has its own function; this calls them in order.
import { blowSand } from "../art/blown-sand.js";
import { animateChannels } from "../art/channels.js";
import { animateCities } from "../art/city-models.js";
import { animateLand } from "../art/living-land.js";
import { startThings } from "../art/river-life-models.js";
import { animateFlood, colourGrass, growCrops } from "../art/seasons.js";
import { camera, renderer, stage } from "../art/stage.js";
import { waterClock } from "../art/water.js";
import { showWind } from "../art/wind.js";
import { animateOvenSmoke } from "../art/workplaces.js";
import { riverZ } from "../map/geography.js";
import { animateArmyBoats, animateBarge, animateRiverBoats, barge } from "./boats.js";
import { moveCamera, view } from "./camera.js";
import { animateDockCrowds } from "./barge-watchers.js";
import { animateDropRing, animateDust } from "./dust.js";
import { animateFarmers, animateTownsfolk } from "./land-people.js";
import { animateRiverLife } from "./river-life.js";
import { animateSettlements } from "./settlement-people.js";
import { animateHeldPeople, animateWalkers, finishCrowd, startCrowd } from "./people.js";

export let frameCount = 0;

export function drawFrame(seconds) {
  frameCount++;
  waterClock.value += seconds;
  const time = waterClock.value;
  moveCamera(seconds);
  showWind(view.d);
  animateFlood(seconds, time);
  colourGrass(seconds);
  growCrops(seconds, time);
  startThings();
  startCrowd();
  animateWalkers(seconds, time);
  animateHeldPeople(time);
  animateDockCrowds(seconds, time);
  animateDropRing(seconds, time);
  animateDust(seconds);
  animateChannels(seconds);
  animateCities(seconds, time);
  animateFarmers(seconds, time);
  animateTownsfolk(time);
  animateSettlements(time);
  animateRiverLife(seconds, time);
  finishCrowd();
  animateRiverBoats(seconds, time);
  animateBarge(seconds);
  animateArmyBoats(seconds, time);
  animateLand(seconds, barge.st.x);
  animateOvenSmoke(time);
  blowSand(view.x, riverZ(view.x) * 0.6 + view.z);
  renderer.render(stage, camera);
}
