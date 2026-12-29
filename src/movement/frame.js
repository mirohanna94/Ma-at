// One frame of the map. Each moving thing has its own function; this calls them in order.
import { animateCanals } from "../art/canals.js";
import { animateChannels } from "../art/channels.js";
import { animateCities } from "../art/city-models.js";
import { animateFading } from "../art/fading.js";
import { animateGrowingCities } from "../art/great-city.js";
import { animateLand } from "../art/living-land.js";
import { startThings } from "../art/river-life-models.js";
import { animateFlood, colourGrass, growCrops } from "../art/seasons.js";
import { camera, renderer, stage } from "../art/stage.js";
import { waterClock } from "../art/water.js";
import { animateOvenSmoke } from "../art/workplaces.js";
import { animateArmyBoats, animateBarge, animateRiverBoats, barge } from "./boats.js";
import { moveCamera } from "./camera.js";
import { animateDockCrowds } from "./barge-watchers.js";
import { animateDropRing, animateDust } from "./dust.js";
import { animateCityPeople } from "./city-people.js";
import { animateFarmers, animateTownsfolk } from "./land-people.js";
import { animateRiverLife } from "./river-life.js";
import { animateSettlements } from "./settlement-people.js";
import { landHoldsStill, landTime } from "./raid-clock.js";
import { animateHeldPeople, animateWalkers, finishCrowd, startCrowd } from "./people.js";

export let frameCount = 0;

export function drawFrame(seconds) {
  frameCount++;
  waterClock.value += seconds;
  const time = waterClock.value;
  moveCamera(seconds);
  animateFlood(seconds, time);
  colourGrass(seconds);
  growCrops(seconds, time);
  startThings();
  // While a city is being taken the people nearby have other things to do than their work.
  const theirTime = landTime(seconds, time);
  const theirSeconds = landHoldsStill() ? 0 : seconds;
  startCrowd();
  animateWalkers(theirSeconds, theirTime);
  animateHeldPeople(time);
  animateDockCrowds(theirSeconds, theirTime);
  animateDropRing(seconds, time);
  animateDust(seconds);
  animateChannels(seconds);
  animateCanals(seconds);
  animateCities(seconds, time);
  animateFarmers(theirSeconds, theirTime);
  animateTownsfolk(theirTime);
  animateSettlements(theirTime);
  animateRiverLife(theirSeconds, theirTime, seconds, time);
  animateCityPeople(time);
  finishCrowd();
  animateRiverBoats(seconds, time);
  animateBarge(seconds);
  animateArmyBoats(seconds, time);
  animateLand(seconds, barge.st.x);
  animateFading(seconds);
  animateGrowingCities(seconds, time);
  animateOvenSmoke(time);
  renderer.render(stage, camera);
}
