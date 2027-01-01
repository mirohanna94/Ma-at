// Ending a season: the harvest, the flood, building work and unrest.
import { seasonEndsForThoseWaiting } from "../audience/stand-in.js";
import { greaterTempleStands } from "../events/lost-temple.js";
import { GREATER_TEMPLE } from "../text/lost-temple.js";
import { placeOf } from "../text/upkeep.js";
import { greaterFacts } from "./lost-temples.js";
import { festivalPassesSeason } from "../festival/scenes.js";
import { armyPassesSeason } from "../army/army-season.js";
import { leadersCountTheirMen } from "../army/standoff.js";
import { familiesPassSeason } from "../families/kinship.js";
import { factionAsks } from "../events/audiences.js";
import { drawChildScene } from "../events/child-scenes.js";
import "../events/coming-back.js"; // the scenes that come back months later
import "../events/wine-gifts.js";
import "../events/house-of-life.js";
import "../events/later-hunger.js";
import "../audience/sent-away.js";
import { growingTownsPassSeason, settlersWork } from "../growing-towns/season.js";
import "../regalia/scenes.js";
import { settlementsSendSomebody } from "../events/settlement-visitors.js";
import { drawEvent } from "../events/events.js";
import { edfuPassesSeason } from "../events/hathor.js";
import { lettersArrive } from "../events/journeys.js";
import { faithPassSeason } from "../gods/faith.js";
import { faithIsAsked } from "../gods/scenes.js";
import "../gods/festival-gods.js";
import { beliefIsAsked, beliefPassesSeason } from "../gods/belief-scenes.js";
import { oldTempleStripped } from "../gods/followings.js";
import { marriagePassesSeason } from "../marriage/marriage-season.js";
import { palacePassesSeason } from "../palace/palace-season.js";
import { invasionPassesSeason } from "../invasion/march.js";
import { wallsKept } from "../guilds/benefits.js";
import { farmsSendExtras } from "../guilds/farm-goods.js";
import { artisansKeepUp, finishGreatWork, isBare, worthOf } from "../guilds/great-works.js";
import { SHARED } from "../guilds/great-works-text.js";
import { guildsPassSeason } from "../guilds/guilds-season.js";
import { sicknessSpreads } from "../guilds/spreading.js";
import { grainStoresKeep } from "../guilds/findings.js";
import { clamp } from "../lib/maths.js";
import { MONUMENTS, SITE_BY_ID } from "../map/sites.js";
import { adviceRemembered } from "./advisers.js";
import { agendasPassSeason } from "./agendas.js";
import { animalsPassSeason } from "./animal-attacks.js";
import { boatsPassSeason } from "./boats.js";
import { fetchStone } from "./stone-boats.js";
import { askWhatToBuild } from "./building.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { catPassesSeason } from "./cat.js";
import { crewsPassSeason } from "./crews.js";
import { childrenGrowUp } from "./deaths.js";
import { deathsThisYear } from "./characters.js";
import { keepSeasonQuiet } from "./childhood.js";
import { childrenPassSeason } from "./children.js";
import { citiesPassSeason } from "./cities.js";
import { healthPasses } from "./doctor.js";
import { passUnspentMonths } from "./court-month.js";
import { FACTIONS } from "./factions.js";
import { townsEatFirst } from "./farmland.js";
import { births } from "./family.js";
import { feelingsPassSeason } from "./feelings.js";
import { grownChildrenPassSeason } from "./grown-children.js";
import { askWhoGoesHungry } from "./hunger.js";
import { landPassesSeason } from "./land.js";
import { oathProgress, wineAndVineyards } from "./king.js";
import { stoneWaitsForTheFlood } from "../events/before-the-flood.js";
import { acaciaIsWantedTwice } from "../events/acacia-wanted.js";
import { harbourPassSeason } from "./harbour-season.js";
import { inventionsCome } from "./learning.js";
import { mostPeople, newPeople } from "../canals/settlers.js";
import { MORE_HANDS, SETTLERS_CAME } from "../canals/text.js";
import { generationsPassSeason, peopleCame } from "./generations.js";
import { roadsPassSeason } from "../roads/roads-season.js";
import { minesPassSeason } from "../mines/mines-season.js";
import { spiesInFamily } from "./marriage.js";
import { masonsAtWork, masonsGoHome, masonsPassSeason } from "./masons.js";
import { medjayPassSeason } from "./medjay.js";
import { desertRaidsPassSeason } from "../medjay/desert-raids.js";
import { desertTakesItsShare, rockDug, mineGold } from "./mine.js";
import { vizierKeeps } from "./vizier-plan.js";
import {
  copperFromRock,
  copperPassSeason,
  goldForThePalace,
  metalsPassSeason,
  mineCopper,
} from "./metals.js";
import { acaciaPassesSeason } from "./acacia-season.js";
import { feluccasPassSeason } from "./feluccas-season.js";
import { linenPassesSeason } from "./linen-season.js";
import { JARS, pressWine } from "./wine.js";
import { winePassesSeason } from "./wine-season.js";
import { copperGoodsPassSeason } from "./copper-goods-season.js";
import { statuesPassSeason } from "./statues-season.js";
import { upkeepPassesSeason } from "../events/upkeep.js";
import { WINE_NOTES } from "../text/wine.js";
import { stablePassesSeason } from "../horses/scenes.js";
import { papyrusPassesSeason } from "./papyrus-season.js";
import { cheerEveryone, pleaseCity } from "./moods.js";
import { deedsFade } from "./nature.js";
import { changeIsNoticed } from "./noticed.js";
import { cityCrewsPassSeason } from "./city-crews.js";
import { ordersPassSeason } from "./changed-orders.js";
import { plotPace, plottersPassSeason, readyToStrike } from "./plotters.js";
import { populationPassYear, townspeopleGoHome } from "./population.js";
import { randInt, random } from "./random.js";
import { reignEnds } from "./reign.js";
import { riverPasses, wetQuays } from "./river.js";
import { sicknessPasses } from "./sickness.js";
import { staffPassSeason } from "./staff.js";
import { state } from "./state.js";
import { swearInFrontOfTheCourt } from "./swearing.js";
import { visionInTheNight } from "./visions.js";
import { tasterDiesInstead, tasterPassesSeason } from "./taster.js";
import { godsPassSeason } from "./temples.js";
import { guildsIntroduceThemselves, stoneNeeded, townsPassSeason } from "./towns.js";
import { monthsNextSeason, monthsSpent } from "./time.js";
import { TURNED, turnedPriestActs, willPlot } from "./turned.js";
import { caravansReturn } from "./trade.js";
import { landsPassSeason } from "../lands/all-lands.js";
import { battleOfKush, letterFromHome, palaceAttack } from "./war.js";
import {
  FIELDS,
  fitWorkers,
  harvestByField,
  grainEaten,
  handsAt,
  stoneFrom,
  wineFrom,
  workRate,
} from "./work.js";
import { CITIES } from "../text/cities.js";
import { CREW_NOTES } from "../text/city-crews.js";
import { PLOT_CLUES } from "../text/gossip.js";
import { BUILDINGS, FLOOD_TEXT } from "../text/places.js";

export function rollFlood() {
  const roll = random() + (state.blessed ? 0.06 : 0) - (state.shadow ? 0.06 : 0);
  return roll < 0.27 ? "low" : roll < 0.66 ? "fair" : roll < 0.9 ? "good" : "over";
}

export function passSeason() {
  seasonEndsForThoseWaiting();
  adviceRemembered();
  agendasPassSeason();
  const spent = monthsSpent();
  const where = state.at;
  const flooding = state.season === 0;
  state.last[state.season] = {
    ...where,
  };
  const working = Object.fromEntries(Object.keys(where).map((place) => [place, handsAt(place)]));
  settlersWork(working);
  const eaten = grainEaten();
  state.stone = Math.round((state.stone + fetchStone(stoneFrom(working.quarry))) * 100) / 100;
  const dugNow = { gold: 0, copper: mineCopper(working.copper || 0) };
  const fromTheRock = { gold: 0, copper: copperFromRock(working.copper || 0) };
  if (!state.nomine) {
    fromTheRock.gold = rockDug(working.mine);
    dugNow.gold = mineGold(working.mine) - vizierKeeps(working.mine);
    // Part of a gold is kept back until it makes a whole one. What the refiners can take goes to them by boat.
    const dug = Math.round((goldForThePalace(dugNow.gold) + (state.dust || 0)) * 100) / 100;
    state.gold += Math.floor(dug);
    state.dust = dug % 1;
  }
  state.nomine = 0;
  if (where.old && state.old > 0) {
    const stoneMoved = Math.min(state.old, working.old * 2);
    state.old -= stoneMoved;
    state.stone += stoneMoved;
    recordDeed("strip");
    oldTempleStripped(where.old);
    shiftLoyalty("priests", -3 * where.old);
    if (state.old <= 0) {
      note("The old pharaoh’s temple is gone. There is a flat place where it was.", "bad");
    }
  }
  if (state.site && where.site) {
    const work = Math.min(
      working.site * (flooding ? 1.5 : 0.9) * workRate("site"),
      state.stone / stoneNeeded(),
      state.site.c - state.site.p,
    );
    state.stone = Math.round((state.stone - work * stoneNeeded()) * 100) / 100;
    artisansKeepUp(work);
    state.site.p += work;
    if (state.site.p >= state.site.c - 0.01) {
      const finished = {
        type: state.site.type,
        at: state.site.at,
        king: state.king.n,
        r: state.reign,
        cut: 0,
        ...greaterFacts(state.site),
      };
      finishGreatWork(finished, state.site);
      const worth = worthOf(finished);
      const isMonument = MONUMENTS.includes(finished.type);
      {
        const site = SITE_BY_ID[finished.at];
        const proud = state.cities.reduce(
          (soFar, city, index) =>
            !city.dead &&
            !city.held &&
            Math.abs(CITIES[index].x - site.x) < Math.abs(CITIES[soFar].x - site.x)
              ? index
              : soFar,
          1,
        );
        pleaseCity(proud, (isMonument ? 9 : 12) * worth);
        if (finished.type === "fort") {
          shiftLoyalty("army", 12);
        }
        if (finished.type === "quay") {
          shiftLoyalty("gov", 9);
        }
      }
      state.built.push(finished);
      if (masonsAtWork()) {
        masonsGoHome(finished);
      }
      if (state.site.painted > 1) {
        cheerEveryone(5);
        note(CREW_NOTES.painted, "good");
      }
      state.site = null;
      if (finished.great) {
        greaterTempleStands(finished);
      }
      note(
        isBare(finished)
          ? SHARED.bare[finished.type]
          : finished.great
            ? GREATER_TEMPLE.finished.replace("{place}", placeOf(finished))
            : BUILDINGS[finished.type].n + " stands finished, with your name on it.",
        "good",
      );
      if (finished.type === "temple") {
        shiftLoyalty("priests", 18 * worth);
      }
      if (isMonument) {
        FACTIONS.forEach((faction) => shiftLoyalty(faction, 3 * worth));
        oathProgress("build");
      }
      state.wantBuild = 1;
    } else {
      if (state.stone < 0.5) {
        note("The builders ran out of stone and sat down in the shade.");
      }
    }
  }
  state.dyke = clamp(state.dyke + working.canals * 0.07, 0, 1);
  if (where.canals > 2) {
    shiftLoyalty("gov", 2);
  }
  state.training = clamp(state.training + working.barracks * 0.05 - (where.barracks ? 0 : 0.04), 0, 1);
  shiftLoyalty("army", where.barracks ? 1.2 : -1);
  if (state.season === 1) {
    for (const field of [...FIELDS, "vines"]) {
      state.planted[field] = working[field];
    }
  }
  if (state.season === 2) {
    const wineMade = wineFrom(Math.min(working.vines, state.planted.vines || 0));
    if (wineMade) {
      const { q } = pressWine(wineMade);
      note(WINE_NOTES.made.replace("{wine}", wineMade * JARS).replace("{how}", WINE_NOTES.how[q]), "good");
    }
  }
  state.grain -= eaten;
  if (state.season === 2) {
    const byField = harvestByField();
    const harvest = Object.values(byField).reduce((sum, grain) => sum + grain, 0);
    townsEatFirst(byField);
    state.lastYield = harvest;
    state.grain += harvest + grainStoresKeep(harvest);
    farmsSendExtras(byField);
    note("The harvest came to " + harvest + ".", harvest >= 58 ? "good" : harvest < 38 ? "bad" : "");
    state.planted = {};
  }
  state.grain = Math.round(state.grain);
  let stoneUsed = 0;
  if (state.grain < 0) {
    stoneUsed = -state.grain;
    state.hungryYear = 1;
    state.grain = 0;
  }
  state.stand = null;
  state.out = 0;
  state.nights = Math.max(0, state.nights - 0.45);
  if (state.away && --state.away.t <= 0) {
    battleOfKush();
  }
  citiesPassSeason(stoneUsed);
  masonsPassSeason();
  feelingsPassSeason();
  ordersPassSeason();
  cityCrewsPassSeason();
  crewsPassSeason(state.last[state.season]);
  desertTakesItsShare(state.last[state.season].mine);
  desertRaidsPassSeason(state.last[state.season], stoneUsed > 0);
  townspeopleGoHome();
  childrenGrowUp(stoneUsed > 0);
  childrenPassSeason(stoneUsed > 0);
  townsPassSeason();
  tasterPassesSeason();
  staffPassSeason();
  turnedPriestActs();
  godsPassSeason();
  faithPassSeason();
  beliefPassesSeason();
  caravansReturn();
  inventionsCome();
  for (const faction of FACTIONS) {
    const faction2 = state.fac[faction];
    faction2.seen++;
    shiftLoyalty(faction, -2.35 * faction2.amb - (faction2.seen > 4 ? 1.8 : 0));
    if (faction2.L < TURNED && willPlot(faction)) {
      faction2.plot +=
        (TURNED - faction2.L) * 0.34 * faction2.amb * plotPace(faction) +
        random() * 5 +
        (FACTIONS.filter((faction3) => state.fac[faction3].plot > 25).length > 1 ? 2 : 0);
    } else {
      faction2.plot = Math.max(0, faction2.plot - 5);
    }
    const unrest = faction2.plot > 66 ? 2 : faction2.plot > 30 ? 1 : 0;
    if (unrest > faction2.clue) {
      faction2.clue = unrest;
      note(PLOT_CLUES[faction][unrest - 1], "odd");
    }
    if (faction2.plot < 12) {
      faction2.clue = 0;
    }
    if (faction2.seen === 6) {
      queueScene(factionAsks(faction));
    }
  }
  plottersPassSeason();
  landPassesSeason(where);
  state.turn++;
  state.season++;
  state.king.left--;
  if (state.season > 2) {
    state.season = 0;
    state.year++;
    state.king.age++;
    state.kin.forEach((relative) => relative.age++);
    state.kids.forEach((child) => {
      if (child.at !== "dead") {
        child.age++;
        child.fav = clamp(child.fav + randInt(-5, 7), 0, 100);
      }
    });
    deathsThisYear();
    state.flood = state.next;
    state.next = rollFlood();
    const floodText = FLOOD_TEXT[state.flood];
    note(
      floodText[0] + " " + floodText[1],
      state.flood === "low" || state.flood === "over" ? "bad" : state.flood === "good" ? "good" : "",
    );
    if (state.flood === "over") {
      state.dyke *= state.know.canal ? 0.85 : 0.6;
    }
    state.dyke *= wallsKept(state.know.canal ? 0.9 : 0.75);
    state.reading = null;
    state.pop = newPeople(populationPassYear());
  }
  if (state.season === 2) {
    const total = state.cities.reduce((soFar, city) => soFar + city.folk, 0) / state.cities.length;
    state.guests = clamp(Math.round(1 + state.host + (total - 50) * 0.04 + random() * 1.4 - 0.4), 0, 4);
    if (state.guests) {
      state.fresh = state.guests;
      note(state.guests + "00 people came up from the coast to work the harvest.");
    }
  } else {
    if (state.guests) {
      state.guests = 0;
      note("The harvest workers took their pay in bread and beer, and went home.");
    }
  }
  generationsPassSeason();
  if (state.pop && state.season === 1) {
    state.people += Number(state.pop); // in older saves it's only true
    const settled = mostPeople() > 20;
    peopleCame(Number(state.pop), settled);
    note(
      (settled ? SETTLERS_CAME : MORE_HANDS).replace("{people}", (state.pop * 100).toLocaleString("en")),
      "good",
    );
    state.pop = 0;
  }
  state.barge = state.away && state.away.king ? 0 : 1;
  state.aud = state.audM = state.away && state.away.king ? 0 : monthsNextSeason();
  state.seen = {};
  fitWorkers();
  if (stoneUsed) {
    askWhoGoesHungry(stoneUsed);
  }
  if (state.season === 2) {
    const quays = wetQuays();
    if (quays) {
      state.gold += quays;
      note("The quays brought in " + quays + " gold.");
    }
  }
  if (state.childhood) {
    keepSeasonQuiet();
    return state;
  }
  riverPasses(state.last[(state.season + 2) % 3].canals || 0);
  if (
    state.wantBuild ||
    (!state.site && !(state.rest > state.turn) && !state.q.some((scene) => scene.kind === "build"))
  ) {
    state.wantBuild = 0;
    state.rest = 0;
    if (state.reign === 1 || state.turn > 0) {
      askWhatToBuild();
    }
  }
  const faction = FACTIONS.filter(readyToStrike).sort(
    (faction2, otherFaction) => state.fac[otherFaction].plot - state.fac[faction2].plot,
  )[0];
  if (faction && !(state.away && state.away.king && random() < 0.4) && !tasterDiesInstead(faction)) {
    palaceAttack(faction);
  } else if (state.king.left <= 0) {
    reignEnds(state.away && state.away.king ? "war" : state.king.ill ? "ill" : "age");
  } else if (!state.away || !state.away.king) {
    seasonHappenings(fromTheRock);
    passUnspentMonths(spent);
    invasionPassesSeason();
  } else {
    letterFromHome();
  }
  if (!state.over) {
    boatsPassSeason();
    metalsPassSeason(dugNow);
    papyrusPassesSeason();
    linenPassesSeason();
    winePassesSeason();
    festivalPassesSeason();
    acaciaPassesSeason();
    statuesPassSeason();
    upkeepPassesSeason();
    copperGoodsPassSeason();
    feluccasPassSeason();
    harbourPassSeason();
    guildsPassSeason();
    stoneWaitsForTheFlood();
    acaciaIsWantedTwice();
    roadsPassSeason();
    armyPassesSeason(stoneUsed > 0);
    familiesPassSeason();
    stablePassesSeason(stoneUsed > 0);
  }
  visionInTheNight();
  changeIsNoticed();
  deedsFade();
  guildsIntroduceThemselves();
  swearInFrontOfTheCourt();
  return state;
}

function seasonHappenings(fromTheRock) {
  wineAndVineyards();
  births();
  marriagePassesSeason();
  palacePassesSeason();
  edfuPassesSeason();
  healthPasses();
  spiesInFamily();
  lettersArrive();
  sicknessPasses();
  sicknessSpreads();
  animalsPassSeason();
  medjayPassSeason();
  copperPassSeason();
  minesPassSeason(fromTheRock);
  grownChildrenPassSeason();
  catPassesSeason();
  faithIsAsked();
  beliefIsAsked();
  settlementsSendSomebody();
  growingTownsPassSeason();
  landsPassSeason();
  leadersCountTheirMen();
  if (!(state.q.length < 2 && random() < 0.62 && drawChildScene()) && state.q.length < 2) {
    drawEvent();
  }
}
