// What happens to the wine as each season ends: some goes to whoever the pharaoh chose, thin wine turns to vinegar as a new
// year begins, and now and then somebody comes to talk about it.
import { wineIsWorth } from "../guilds/benefits.js";
import { abroadPays } from "../guilds/sold-abroad.js";
import { note, queueScene, shiftLoyalty } from "./chronicle.js";
import { crewsOf } from "./city-crews.js";
import { doDeed } from "./feelings.js";
import { bringGold } from "./metals.js";
import { cheerEveryone } from "./moods.js";
import { random } from "./random.js";
import { state } from "./state.js";
import { ageOf, cellar, countCellar, goldFor, wineGoesOut, wineGoesTo, wineTurns } from "./wine.js";
import { kidsAtHome } from "./family.js";
import { airInTheVatRoom, jarFromYourBirth, jarsFromBefore, whatToWrite } from "../events/wine.js";
import { nameOfLot, WINE_NOTES } from "../text/wine.js";

const A_YEARS_POURING = 3; // after this much, people speak of it as something the pharaoh did
const COMES = 0.4; // how likely somebody is to come in a season when they have a reason to
const QUIET = 4; // seasons after that before anybody else does
const OLD_ENOUGH = 6;

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

function handItOut(store) {
  const goes = wineGoesTo();
  const lot = wineGoesOut();
  if (!lot) {
    return;
  }
  const name = nameOfLot(lot);
  if (goes === "abroad") {
    const gold = Math.round(goldFor(lot) * wineIsWorth() * abroadPays() * 10) / 10;
    bringGold(gold);
    note(fill(WINE_NOTES.sold, { name, gold }), "good");
    return;
  }
  const count = goes === "temples" ? ++store.poured : ++store.shared;
  note(fill(WINE_NOTES[goes], { name }), "good");
  if (goes === "temples") {
    shiftLoyalty("priests", 1);
  } else {
    cheerEveryone(1);
  }
  if (count % A_YEARS_POURING === 0) {
    doDeed(
      goes === "temples"
        ? "You had the palace wine poured out for the gods"
        : "You opened the palace wine for ordinary people",
      goes === "temples" ? { gods: 2 } : { bread: 1, mercy: 1 },
    );
  }
}

const childBornIn = (year) =>
  kidsAtHome().find((child) => child.age >= OLD_ENOUGH && state.year - child.age === year);

function somebodyComes(store) {
  const lots = countCellar().filter((lot) => lot.by);
  const [newest] = lots.slice(-1);
  if (state.season === 0 && newest && ageOf(newest) === 1 && store.labelled !== state.reign) {
    store.labelled = state.reign;
    store.quiet = state.turn + 1;
    queueScene(whatToWrite(newest.id));
    return;
  }
  if (state.turn < (store.quiet || 0) || random() >= COMES) {
    return;
  }
  const inherited = store.inherited !== state.reign && lots.find((lot) => lot.reign < state.reign);
  const birth = !store.birth && lots.find((lot) => childBornIn(lot.year));
  let scene = null;
  if (inherited) {
    store.inherited = state.reign;
    scene = jarsFromBefore(inherited.id);
  } else if (birth) {
    store.birth = 1;
    scene = jarFromYourBirth(birth.id, childBornIn(birth.year));
  } else if (!store.air && newest && state.season === 0 && ageOf(newest) === 1 && crewsOf("vines").length) {
    store.air = 1;
    scene = airInTheVatRoom(newest.id);
  }
  if (scene) {
    store.quiet = state.turn + QUIET;
    queueScene(scene);
  }
}

export function winePassesSeason() {
  if (state.dry || (!state.cellar && !state.wine)) {
    return;
  }
  const store = cellar();
  if (state.season === 0) {
    for (const lot of wineTurns()) {
      note(fill(WINE_NOTES.vinegar, { name: nameOfLot(lot) }), "bad");
    }
  }
  handItOut(store);
  if (!(state.away && state.away.king)) {
    somebodyComes(store);
  }
}
