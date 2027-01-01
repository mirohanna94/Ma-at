// What happens to linen as each season ends: some of what's in the palace goes to whoever the pharaoh chose, the crews send
// more, and now and then somebody comes to talk about it.
import { guildsNeed } from "../guilds/guilds.js";
import { abroadPays } from "../guilds/sold-abroad.js";
import { note, queueScene } from "./chronicle.js";
import { cityName, crewsOf } from "./city-crews.js";
import { doDeed } from "./feelings.js";
import { linenMade, round, SAILS, sendLinenTo, weaving } from "./linen.js";
import { bringGold, sendLoad, TO_THE_PALACE } from "./metals.js";
import { cheerEveryone } from "./moods.js";
import { random } from "./random.js";
import { state } from "./state.js";
import { practise } from "./workshops.js";
import { barleyOrFlax, firstCloth, shipFromByblos, wrappedInASail } from "../events/linen.js";
import { LINEN_NOTES } from "../text/linen.js";

export const KEPT = { palace: 10, abroad: SAILS, dead: SAILS };
export const WORTH = 0.6; // gold for each ten bolts
const A_YEARS_WRAPPING = 6; // after this much has been given, people speak of it as something the pharaoh did
const COMES = 0.4; // how likely somebody is to come in a season when they have a reason to
const QUIET = 5; // seasons after that before anybody else does
const LITTLE_GRAIN = 35;

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

function handItOut(store) {
  // The guilds are supplied at the new year, and what they need stays here until then.
  const spare = round((state.linen || 0) - KEPT[store.goes] - guildsNeed("linen"));
  if (spare < 0.5) {
    return;
  }
  state.linen = round(state.linen - spare);
  if (store.goes === "dead") {
    const before = Math.floor(store.given / A_YEARS_WRAPPING);
    store.given = round(store.given + spare);
    cheerEveryone(Math.min(1.5, spare / 2));
    note(fill(LINEN_NOTES.given, { spare }), "good");
    if (Math.floor(store.given / A_YEARS_WRAPPING) > before) {
      doDeed("You gave linen to wrap the dead of poor families", { mercy: 2, gods: 1, bread: 1 });
    }
    return;
  }
  const gold = round(spare * WORTH * abroadPays());
  store.sold = round(store.sold + spare);
  bringGold(gold);
  note(fill(LINEN_NOTES.sold, { spare, gold }), "good");
}

function weave() {
  for (const crew of crewsOf("looms")) {
    const made = linenMade(crew);
    const facts = { city: cityName(crew), made };
    sendLoad("linen", made, TO_THE_PALACE, crew.city);
    note(fill(LINEN_NOTES.made, facts), "good");
    const better = practise(crew, "looms");
    if (better) {
      note(fill(LINEN_NOTES[better], facts), "good");
    }
  }
}

function somebodyComes(store) {
  const [crew] = crewsOf("looms");
  if (!crew) {
    return;
  }
  if (store.came && !store.asked) {
    store.asked = 1;
    store.quiet = state.turn + 2;
    queueScene(firstCloth(crew.city, sendLinenTo));
    return;
  }
  if (state.turn < (store.quiet || 0) || random() >= COMES) {
    return;
  }
  const scene =
    state.grain < LITTLE_GRAIN && !store.flax
      ? ((store.flax = 1), barleyOrFlax(crew.city))
      : store.goes === "dead" && store.given >= 3 && !store.sail
        ? ((store.sail = 1), wrappedInASail(crew.city))
        : store.goes === "abroad" && store.sold >= 3 && !store.ship
          ? ((store.ship = 1), shipFromByblos())
          : null;
  if (scene) {
    store.quiet = state.turn + QUIET;
    queueScene(scene);
  }
}

// As a season ends, after the boats of the season have come in.
export function linenPassesSeason() {
  if (!state.weaving && !crewsOf("looms").length) {
    return;
  }
  const store = weaving();
  handItOut(store);
  weave();
  if (!(state.away && state.away.king)) {
    somebodyComes(store);
  }
}
