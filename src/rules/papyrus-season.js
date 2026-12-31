// What happens to the palace's papyrus as each season ends: the scribes use some, crews send more, and when there's none
// left, things go missing from the stores.
import { papyrusIsFine } from "../guilds/benefits.js";
import { guildsNeed } from "../guilds/guilds.js";
import { abroadPays } from "../guilds/sold-abroad.js";
import { note, queueScene } from "./chronicle.js";
import { cityName, crewsAtHome, crewsOf } from "./city-crews.js";
import { bringGold, sendLoad, TO_THE_PALACE } from "./metals.js";
import { papyrus, papyrusMade, papyrusOnTheWay, round, SCRIBES_USE } from "./papyrus.js";
import { random } from "./random.js";
import { state } from "./state.js";
import { practise } from "./workshops.js";
import { countedAgain, papyrusIsGone, papyrusIsLow } from "../events/papyrus.js";
import { PAPYRUS_NOTES } from "../text/papyrus.js";

const KEPT = 6; // what the palace has room for. The rest is sold
const KEPT_FOR_CEDAR = 6; // more, of what a guild makes: enough to have two loads of cedar brought
const WORTH = 0.2; // gold for each hundred rolls
const LOW = 2;
const GRAIN_TAKEN = 0.04; // of what is in the store, for each season that nobody writes it down
const MOST_GRAIN = 8;
const GOLD_TAKEN = 0.3; // how likely it is that some gold goes as well
const WORTH_A_HEARING = 2;
const SEES_THE_PRIEST = 0.35; // how likely the scribes are to notice in a season what a high priest steals

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

function makePapyrus() {
  for (const crew of crewsOf("scrolls")) {
    const made = papyrusMade(crew);
    sendLoad("papyrus", made, TO_THE_PALACE, crew.city);
    const facts = { city: cityName(crew), made };
    note(fill(PAPYRUS_NOTES.made, facts), "good");
    const better = practise(crew, "scrolls");
    if (better) {
      note(fill(PAPYRUS_NOTES[better], facts), "good");
    }
  }
}

function nobodyIsWriting(store) {
  store.short++;
  const grain = Math.min(MOST_GRAIN, Math.round(state.grain * GRAIN_TAKEN));
  const gold = state.gold >= 3 && random() < GOLD_TAKEN ? 1 : 0;
  state.grain -= grain;
  state.gold -= gold;
  store.gone.grain += grain;
  store.gone.gold += gold;
}

function sellTheRest(store) {
  const fine = papyrusIsFine();
  const keeps = KEPT + (fine ? KEPT_FOR_CEDAR : 0) + guildsNeed("papyrus");
  const spare = round(store.n - keeps);
  if (spare < 1) {
    return;
  }
  store.n = keeps;
  const gold = round(spare * WORTH * abroadPays());
  bringGold(gold);
  note(fill(PAPYRUS_NOTES[fine ? "soldAbroad" : "sold"], { spare, gold }), "good");
}

function writeItDown(store) {
  const wasShort = store.short;
  store.n = round(store.n - SCRIBES_USE);
  store.short = 0;
  const { priest } = state.pers;
  if (priest?.taken && random() < SEES_THE_PRIEST) {
    note(PAPYRUS_NOTES.priest, "odd");
  }
  return wasShort;
}

// As a season ends, after the boats of the season have come in.
export function papyrusPassesSeason() {
  const store = papyrus();
  const atWar = state.away && state.away.king;
  if (store.n >= SCRIBES_USE) {
    if (writeItDown(store)) {
      note(PAPYRUS_NOTES.counting, "good");
      store.recount = 1;
    }
    sellTheRest(store);
  } else {
    nobodyIsWriting(store);
  }
  makePapyrus();
  if (atWar) {
    return; // the scribe waits until the pharaoh is home
  }
  if (store.recount) {
    delete store.recount;
    const { grain, gold } = store.gone;
    store.gone = { grain: 0, gold: 0 };
    if (grain + gold * 3 >= WORTH_A_HEARING) {
      queueScene(countedAgain({ grain, gold }));
    } else {
      note(PAPYRUS_NOTES.nothingGone, "good");
    }
  }
  const coming = crewsOf("scrolls").length || papyrusOnTheWay().length;
  if (store.short && !store.toldGone) {
    store.toldGone = 1;
    queueScene(papyrusIsGone(waysToGetIt(), { coming: !!coming }));
  } else if (!store.short && store.n <= LOW && !coming && !store.toldLow) {
    store.toldLow = 1;
    queueScene(papyrusIsLow(waysToGetIt(), store.n));
  }
  if (store.n > LOW) {
    delete store.toldLow;
    delete store.toldGone;
  }
}

const HERMOPOLIS = 3;
const BOUGHT = 2;
const PRICE = 1;

// What the pharaoh can do about it at once.
function waysToGetIt() {
  return {
    crew: () => crewsAtHome().find((crew) => crew.city === HERMOPOLIS),
    price: PRICE,
    buy: () => {
      state.gold -= PRICE;
      papyrus().n = round(papyrus().n + BOUGHT);
    },
  };
}
