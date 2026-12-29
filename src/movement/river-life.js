// Everybody who lives along the river and belongs to nobody's plan: what they do in each season, and what it does to
// the land. The happier people are, the more of them are out. Nothing here changes the numbers of the game.
import { animateAttacks } from "./animal-attacks.js";
import { animateAngryCities } from "./angry-city.js";
import { animateCopperQueues } from "./copper-queue.js";
import { cityModels } from "../art/city-models.js";
import { finishThings } from "../art/river-life-models.js";
import { march, marching } from "../invasion/enemies.js";
import { isCircled } from "../rules/animal-attacks.js";
import { state } from "../rules/state.js";
import { rowStoneBoats } from "./boats.js";
import { animateBoatyard } from "./boatyard.js";
import { animateCaravans } from "./caravans.js";
import { animateDonkeyTrains } from "./donkey-trains.js";
import { CITY_SPOTS, SITE_SPOTS } from "../map/geography.js";
import { animateDesertPlaces } from "./desert-life.js";
import { animateFestivals } from "./festivals.js";
import { animateFish, finishFish, startFish } from "./fish.js";
import { animateJobs } from "./jobs/all-jobs.js";
import { animateMetals } from "./metal-boats.js";
import { bankWorkStandsOn } from "./bank-work.js";
import { animateLinen } from "./linen-makers.js";
import { animateGuilds } from "./guild-work.js";
import { animateCarvers } from "./statue-carvers.js";
import { woodStandsOn } from "../map/wood-spots.js";
import { animateWoodcutters, woodcuttersStandOn } from "./woodcutters.js";
import { animatePapyrus } from "./papyrus-makers.js";
import { asSoldiers } from "./looks.js";
import { animateCamps } from "./soldiers-camps.js";
import { animateSky } from "./sky.js";
import { animateDesert, animatePastures, animateRoad } from "./road-and-desert.js";
import { animateBanks, animateFishingBoats } from "./river-banks.js";
import { animateRiders } from "./riders.js";
import { passRiverTime } from "./river-clock.js";
import { animatePlots } from "./river-fields.js";
import { clearTheFields } from "./clearing-up.js";
import { drawFieldWork } from "./great-fields.js";
import { startRiverPeople } from "./river-people.js";
import { animateYards } from "./river-yards.js";
import { finishWild, startWild } from "../art/wild-models.js";
import { animateHerds } from "./desert-herds.js";
import { animatePets } from "./pets.js";
import { animateTameHerds } from "./tame-herds.js";
import { animateWaterBeasts } from "./water-beasts.js";
import { animateWaterBirds } from "./wild-birds.js";
import { startSteps } from "./wild-steps.js";
import { animateMourners, memorialStandsOn } from "./mourners.js";
import { animateWorship } from "./worship.js";

// Nobody works beside a city with an enemy camped outside it, or inside it, or with lions round its walls.
const DANGER = 7;
function dangerousPlaces() {
  // Their fires are seen on the hills a season before they come down.
  const camped = marching() && (march().here || march().at - state.turn <= 1) ? march().city : -1;
  return state.cities.flatMap((city, index) =>
    city.held || index === camped || isCircled(index) ? [cityModels[index].x ?? CITY_SPOTS[index].x] : [],
  );
}

// From 0.3 when every city is in misery or in ruins to 1 when all are content.
export function howBusy() {
  const content = state.cities.reduce((sum, city) => sum + (city.dead ? 0 : city.folk), 0);
  return 0.3 + 0.7 * Math.min(1, content / state.cities.length / 75);
}

export function animateRiverLife(seconds, time) {
  if (!state.cities || !state.king) {
    return;
  }
  const busy = howBusy();
  passRiverTime(seconds);
  startRiverPeople(seconds);
  startFish();
  startWild();
  startSteps(seconds);
  animatePapyrus(time);
  animateLinen(time);
  animateCarvers(time);
  animateGuilds(time);
  animateWoodcutters(time);
  animateJobs(time);
  animatePlots(time, busy);
  drawFieldWork();
  clearTheFields(seconds, time);
  animateBanks(time, busy);
  animateFishingBoats(time, busy);
  animateFish(time);
  const taken = [...state.built, state.site].filter((building) => SITE_SPOTS[building?.at]);
  const dangers = dangerousPlaces();
  const keptClear = ({ x, z, side }) =>
    bankWorkStandsOn(x, side) ||
    woodcuttersStandOn(x, z) ||
    woodStandsOn(x, z) ||
    memorialStandsOn(x, z) ||
    dangers.some((danger) => Math.abs(danger - x) < DANGER) ||
    taken.some(({ at }) => SITE_SPOTS[at].s === side && Math.abs(SITE_SPOTS[at].x - x) < 3.2);
  animateYards(time, busy, keptClear);
  animateCaravans(seconds, time);
  animatePastures(time, busy, keptClear);
  animateRoad(time, busy);
  animateDesert(time, keptClear);
  animateDesertPlaces(time, keptClear);
  animateMetals(seconds, time);
  asSoldiers(() => animateCamps(seconds, time));
  rowStoneBoats(time);
  animateDonkeyTrains(seconds, time);
  animateBoatyard(time);
  animateFestivals(time, keptClear);
  animateAngryCities(seconds, time);
  animateWorship(time);
  animateMourners(time);
  animateCopperQueues(time);
  animateWaterBirds(time);
  animateWaterBeasts(time);
  animateHerds(time);
  animateTameHerds(time, busy, keptClear);
  animatePets(time);
  animateAttacks(time);
  animateRiders(time);
  animateSky(time);
  finishWild();
  finishFish();
  finishThings();
}
