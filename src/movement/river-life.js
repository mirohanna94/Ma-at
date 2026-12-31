// Everybody who lives along the river and belongs to nobody's plan: what they do in each season, and what it does to
// the land. The happier people are, the more of them are out. Nothing here changes the numbers of the game.
import { animateScribesBoat } from "./scribes-boat.js";
import { animateDailyLife } from "../daily-life/all.js";
import { inDailyPlace } from "../daily-life/places.js";
import { animateAttacks } from "./animal-attacks.js";
import { isSeenAsHeld } from "./raid-clock.js";
import { animateAngryCities } from "./angry-city.js";
import { animateFallingStatues } from "./falling-statues.js";
import { animateRaid } from "./city-raid.js";
import { animateCopperQueues } from "./copper-queue.js";
import { cityModels } from "../art/city-models.js";
import { drawSmall } from "../art/small-scenes.js";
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
import { awake } from "./skeleton.js";
import { animateDitchCrews } from "./ditch-crew.js";
import { animateFieldMakers } from "./field-makers.js";
import { animateFestivals } from "./festivals.js";
import { animateFish, finishFish, startFish } from "./fish.js";
import { animateJobs } from "./jobs/all-jobs.js";
import { animateMetals } from "./metal-boats.js";
import { bankWorkStandsOn } from "./bank-work.js";
import { animateLinen } from "./linen-makers.js";
import { animateDistrictPeople } from "../districts/district-people.js";
import { animateGuilds } from "./guild-work.js";
import { animateCarvers } from "./statue-carvers.js";
import { woodStandsOn } from "../map/wood-spots.js";
import { animateWoodcutters, woodcuttersStandOn } from "./woodcutters.js";
import { animatePapyrusGuilds } from "./papyrus-guild.js";
import { animatePapyrus } from "./papyrus-makers.js";
import { asSoldiers } from "./looks.js";
import { animateCamps } from "./soldiers-camps.js";
import { animateSky } from "./sky.js";
import { animateRoads } from "./road-people.js";
import { animateDesert, animatePastures, animateRoad } from "./road-and-desert.js";
import { animateBanks, animateFishingBoats } from "./river-banks.js";
import { animateRiders } from "./riders.js";
import { animateMedjay } from "./medjay-watch.js";
import { animateWreckage } from "./flood-wreckage.js";
import { passRiverTime } from "./river-clock.js";
import { animatePlots } from "./river-fields.js";
import { clearTheFields } from "./clearing-up.js";
import { drawFieldWork } from "./great-fields.js";
import { startRiverPeople } from "./river-people.js";
import { startTraffic } from "./river-traffic.js";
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
const WILD = 0.6;
function dangerousPlaces() {
  // Their fires are seen on the hills a season before they come down.
  const camped = marching() && (march().here || march().at - state.turn <= 1) ? march().city : -1;
  return state.cities.flatMap((city, index) =>
    isSeenAsHeld(city) || index === camped || isCircled(index)
      ? [cityModels[index].x ?? CITY_SPOTS[index].x]
      : [],
  );
}

// From 0.3 when every city is in misery or in ruins to 1 when all are content.
export function howBusy() {
  const content = state.cities.reduce((sum, city) => sum + (city.dead ? 0 : city.folk), 0);
  return 0.3 + 0.7 * Math.min(1, content / state.cities.length / 75);
}

// `seconds` and `time` stand still while everybody has run away or is in bed. The water, the birds and the enemy go on in real
// time. `lateTime` is for those who are up at night: fishermen, herdsmen, travellers and whoever celebrates.
export function animateRiverLife(seconds, time, realSeconds, realTime, lateTime = time) {
  if (!state.cities || !state.king) {
    return;
  }
  const busy = howBusy();
  passRiverTime(seconds);
  startTraffic();
  startRiverPeople(seconds);
  startFish();
  startWild();
  startSteps(realSeconds);
  animatePapyrus(time);
  animateLinen(time);
  animateCarvers(time);
  animateGuilds(time);
  animateWoodcutters(time);
  animateScribesBoat(seconds, time);
  animateJobs(time, lateTime);
  animatePlots(time, busy);
  drawFieldWork();
  clearTheFields(seconds, time);
  animateBanks(time, busy);
  awake(() => animateFishingBoats(realTime, busy));
  animateWreckage(realTime);
  animateFish(realTime);
  const taken = [...state.built, state.site].filter((building) => SITE_SPOTS[building?.at]);
  const dangers = dangerousPlaces();
  const keptClear = ({ x, z, side, except }) =>
    bankWorkStandsOn(x, side, except) ||
    woodcuttersStandOn(x, z) ||
    woodStandsOn(x, z) ||
    memorialStandsOn(x, z) ||
    dangers.some((danger) => Math.abs(danger - x) < DANGER) ||
    taken.some(({ at }) => SITE_SPOTS[at].s === side && Math.abs(SITE_SPOTS[at].x - x) < 3.2);
  // A market or a feast beside a city needs the ground of a yard or a herd now and then.
  const yardKeptClear = (spot) => keptClear(spot) || inDailyPlace(spot);
  animateYards(time, busy, yardKeptClear);
  animateCaravans(seconds, time);
  animateDitchCrews(seconds, time);
  animateFieldMakers(seconds, time);
  animatePastures(time, busy, yardKeptClear);
  animateRoad(time, busy);
  animateDesert(time, keptClear);
  animateDesertPlaces(time, keptClear);
  animateRoads(time);
  animateMetals(seconds, time);
  asSoldiers(() => animateCamps(seconds, time));
  rowStoneBoats(time);
  animateDonkeyTrains(seconds, time);
  animateBoatyard(seconds, time);
  animateFestivals(seconds, time, keptClear);
  animateAngryCities(seconds, time);
  // Before those who walk to the temples, because they go round the market.
  animateDailyLife(time, keptClear, lateTime);
  animateMedjay(time, lateTime);
  animatePapyrusGuilds(time, keptClear);
  animateDistrictPeople(seconds, time);
  animateWorship(time);
  animateMourners(time);
  awake(() => {
    animateRaid(realSeconds, realTime);
    animateFallingStatues(realSeconds, realTime);
  });
  animateCopperQueues(time);
  // As small as everything else outside the cities, and a little bigger than that if nobody stands beside them.
  drawSmall(() => animateWaterBirds(realTime), WILD);
  drawSmall(() => animateWaterBeasts(realTime), WILD);
  animateHerds(realTime);
  awake(() => animateTameHerds(lateTime, busy, keptClear));
  drawSmall(() => animatePets(time));
  awake(() => animateAttacks(lateTime));
  animateRiders(time);
  animateSky(realTime);
  finishWild();
  finishFish();
  finishThings();
}
