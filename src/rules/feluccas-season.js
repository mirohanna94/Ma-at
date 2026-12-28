// What a season does to the feluccas: new ones are ready, the fishermen get theirs back, and old ones have gone down. Now and
// then the headman of the river comes to talk, or somebody notices what he hasn't said.
import { note, queueScene } from "./chronicle.js";
import {
  attitude,
  FISHING,
  forgivesHalf,
  GIFT,
  headman,
  likes,
  needMending,
  soundAgain,
} from "./feluccas.js";
import { cheerEveryone } from "./moods.js";
import { state } from "./state.js";
import {
  asksToMend,
  heMendedThem,
  meetTheHeadman,
  somethingIsWrong,
  tooMuchToCarry,
} from "../events/headman.js";
import { RIVER_NOTES } from "../text/headman.js";

const FISH = 1; // grain that people eat instead, while there are too few feluccas to fish from
const ASKS_AGAIN = 2; // seasons
const TOWARDS = 0.08; // how fast he comes to think what everybody else thinks of the pharaoh

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

function newOnes(store) {
  if (store.making?.turn <= state.turn) {
    store.n += store.making.n;
    note(fill(RIVER_NOTES.built, { count: store.making.n }), "good");
    delete store.making;
  }
  if (store.given <= state.turn) {
    store.n += GIFT.feluccas;
    note(fill(RIVER_NOTES.given, { count: GIFT.feluccas }), "good");
    delete store.given;
  }
}

function lessFish(store) {
  const hired = store.hired === state.turn;
  // Once is a good season's pay. Season after season, there's nobody left to fish.
  store.row = hired ? (store.row || 0) + 1 : 0;
  if (store.row > 1) {
    likes(-9);
    cheerEveryone(-2);
  }
  if (hired || store.n < FISHING) {
    state.grain = Math.max(0, state.grain - FISH);
    note(
      RIVER_NOTES[hired ? (store.row > 1 ? "hiredAgain" : "hired") : "tooFew"],
      store.row === 1 ? "" : "bad",
    );
  }
}

function lostOnes(store) {
  if (store.gone) {
    note(fill(RIVER_NOTES[store.gone > 1 ? "sank" : "sankOne"], { count: store.gone }), "bad");
    delete store.gone;
  } else if (store.n < FISHING && !needMending()) {
    store.n++; // fishermen build their own, slowly
  }
}

function somebodyComes(store) {
  if (!store.met) {
    if (store.sent) {
      store.met = 1;
      queueScene(meetTheHeadman());
    }
    return;
  }
  if (store.slip <= state.turn) {
    delete store.slip;
    queueScene(heMendedThem());
    return;
  }
  if (needMending()) {
    const how = attitude();
    if (how === "loves") {
      soundAgain();
      store.slip = state.turn + 1; // it comes out a season later
      return;
    }
    if (how === "silent") {
      if (!store.clue && !store.news) {
        store.clue = 1;
        queueScene(somethingIsWrong());
      }
      return;
    }
    if (!store.news && !(state.turn - store.asked < ASKS_AGAIN)) {
      const again = store.asked !== undefined;
      store.asked = state.turn;
      queueScene(asksToMend(how, again));
      return;
    }
  }
  if (store.tight === state.turn && !store.offered && attitude() !== "silent") {
    store.offered = 1;
    queueScene(tooMuchToCarry());
  }
}

// After everything that was made has set off.
export function feluccasPassSeason() {
  const store = state.feluccas;
  if (!store) {
    return;
  }
  if (store.reign !== state.reign) {
    if (store.reign !== undefined) {
      forgivesHalf();
    }
    store.reign = state.reign;
  }
  newOnes(store);
  lessFish(store);
  lostOnes(store);
  const you = state.cities.reduce((sum, city) => sum + city.you, 0) / state.cities.length;
  likes((you - headman().love) * TOWARDS);
  if (!(state.away && state.away.king)) {
    somebodyComes(store);
  }
}
