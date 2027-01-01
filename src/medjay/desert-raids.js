// People who come out of the desert to rob a canal or a road that is being built, or a mine. Somebody always sees their tracks
// a season before, if there are no Medjay there. Medjay with bronze spears are safe, or nearly. Those with sticks aren't.
import { ask } from "../events/asking.js";
import { note, queueScene } from "../rules/chronicle.js";
import { crewsOf } from "../rules/city-crews.js";
import { peopleDie, someDead } from "../rules/deaths.js";
import { doDeed } from "../rules/feelings.js";
import { newGuest } from "../rules/later.js";
import { pleased } from "../rules/medjay.js";
import { copperHeld, takeCopper, takeWeapons, weapons } from "../rules/metals.js";
import { withQuestions } from "../rules/questions.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { everybodyGoesHome } from "../mines/mines-season.js";
import { seamIdOf } from "../mines/mines.js";
import { WHERE } from "../mines/text.js";
import { kindOf, nextShare, roadBeingLaid, stopLaying } from "../roads/roads.js";
import { ROAD_NAMES } from "../roads/text.js";
import {
  GUARDED_PLACES,
  giveSpears,
  guardsAt,
  guardsGoHome,
  haveSpears,
  placesGuarded,
  sendGuards,
  smithsCanArm,
  wantsSpears,
} from "./escorts.js";
import * as say from "./text.js";

const COMES = { works: 0.13, mine: 0.09, copper: 0.09 }; // in a season
const ANGRY_HERDERS = 0.12; // more at the copper mine, whose well was taken from them
const QUIET = 5; // seasons after one of them
const QUIET_START = 6;
const ANY_LOST = { armed: 0.1, plain: 0.55 }; // how likely it is that some of the guards die
const GET_THROUGH = 0.45; // of those times, with sticks
const SET_BACK = 0.08; // of the road or canal
const COPPER = 2;
const METAL_OF = { mine: "gold", copper: "copper" };

const store = () => state.medjay;
const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

// Who is out there now, and how the place is called.
export function isWorking(place) {
  if (place !== "works") {
    return (state.at[place] || 0) > 0 || crewsOf(place).length > 0;
  }
  const road = roadBeingLaid();
  return !!road && kindOf(road) !== "sphinx" && nextShare(road) > 0;
}
export const nameOf = (place) =>
  fill(say.PLACES_TO_GUARD[place], {
    road: ROAD_NAMES[roadBeingLaid()?.id],
    where: WHERE[seamIdOf(METAL_OF[place])] ?? WHERE[place === "mine" ? "first" : "copper"],
  });

// `there` is how many hundreds worked in each place in the season that ends.
const wasWorking = (place, there) => (place === "works" ? isWorking(place) : there[place] > 0);

function chanceOf(place) {
  return COMES[place] + (place === "copper" && state.metals?.herders === "angry" ? ANGRY_HERDERS : 0);
}

export function desertRaidsPassSeason(there, hungry) {
  if (!store() || state.childhood || (state.away && state.away.king)) {
    return;
  }
  if (hungry && placesGuarded().length) {
    placesGuarded().forEach(guardsGoHome);
    note(say.RAID_NOTES.hungry, "bad");
  }
  const { threat } = store();
  if (threat) {
    delete store().threat;
    store().raided = state.turn;
    theyCome(threat, there);
    return;
  }
  if (state.turn < QUIET_START || state.turn - (store().raided ?? -QUIET) < QUIET) {
    return;
  }
  const place = GUARDED_PLACES.find((one) => wasWorking(one, there) && random() < chanceOf(one));
  if (!place) {
    return;
  }
  if (guardsAt(place)) {
    store().raided = state.turn;
    theyCome({ place, name: nameOf(place) }, there);
    return;
  }
  store().threat = { place, name: nameOf(place) };
  queueScene(raidersAreSeen(store().threat));
}

// Nobody tells the pharaoh the same story twice.
function firstThisReign(name) {
  const visits = (store().visits ??= {});
  const first = visits[name] !== state.reign;
  visits[name] = state.reign;
  return first;
}

// ---- What happens there ----

function takeLoot(place) {
  if (place === "works") {
    state.grain = Math.max(0, state.grain - 2);
    const road = roadBeingLaid();
    road.done = Math.max(0, road.done - Math.min(SET_BACK, nextShare(road)));
  } else if (place === "mine") {
    state.gold = Math.max(0, state.gold - 1);
  } else {
    takeCopper(Math.min(copperHeld(), COPPER));
  }
}

function theyCome({ place, name }, there) {
  const facts = { place: name };
  if (!wasWorking(place, there)) {
    note(fill(say.RAID_NOTES.empty, facts), "good");
    return;
  }
  if (!guardsAt(place)) {
    takeLoot(place);
    const dead = peopleDie(someDead(20, 50), place);
    note(fill(say.RAID_NOTES.raided, { ...facts, dead, loot: say.RAID_NOTES.loot[place] }), "bad");
    if (firstThisReign("gotAway")) {
      queueScene(somebodyGotAway(place, name));
    }
    return;
  }
  const armed = haveSpears();
  if (armed) {
    store().spears--;
    if (!haveSpears()) {
      note(say.ARM_THEM.blunt, "bad");
    }
  }
  if (random() >= ANY_LOST[armed ? "armed" : "plain"]) {
    note(fill(say.RAID_NOTES.held, facts), "good");
    return;
  }
  pleased(-6);
  store().crime = Math.min(95, store().crime + 4); // there are fewer of them for the streets
  if (!armed && random() < GET_THROUGH) {
    const dead = peopleDie(someDead(10, 20), place);
    note(fill(say.RAID_NOTES.through, { ...facts, dead }), "bad");
  } else {
    note(fill(say.RAID_NOTES.fought, facts), "bad");
  }
  if (firstThisReign("mourned")) {
    queueScene(theyDidntAllComeHome(place, name));
  }
}

// ---- What is said about it ----

const question = ({ t, text }, says = text, mood = "calm") => ({ t, text: says, mood });
const guardOption = (words, place) =>
  ask(words.t, words.text, { mood: "pleased", sub: words.sub, does: () => sendGuards(place) });

export function raidersAreSeen({ place, name }) {
  const { who, open, again, ask: asks, own, guard, home, leave } = say.RAIDERS_SEEN;
  const words = firstThisReign("seen") ? open : again;
  return withQuestions({
    who: newGuest(who, { f: 0 }),
    mood: "afraid",
    text: fill(words[place === "works" ? "works" : "mine"], { place: name }),
    asks: [question(asks), question(own, own[haveSpears() ? "armed" : "plain"])],
    opts: [
      guardOption(guard, place),
      ask(home.t, home.text, {
        does: () => (place === "works" ? stopLaying() : everybodyGoesHome(place)),
      }),
      ask(leave.t, leave.text, { mood: "hurt", unlike: "very gentle", tags: { mercy: -1 } }),
    ],
  });
}

export function somebodyGotAway(place, name) {
  const { who, open, ask: asks, guard, bread, nothing } = say.GOT_AWAY;
  return withQuestions({
    who: newGuest(who, { f: 0, young: 1 }),
    mood: "hurt",
    text: fill(open, { place: name }),
    asks: [question(asks)],
    opts: [
      guardOption(guard, place),
      ask(bread.t, bread.text, {
        sub: bread.sub,
        ok: () => state.grain >= 3,
        does: () => {
          state.grain -= 3;
          doDeed(bread.deed, { bread: 1, mercy: 1 });
        },
      }),
      ask(nothing.t, nothing.text, {
        mood: "hurt",
        tags: { mercy: -2 },
        does: () => doDeed(nothing.deed, { mercy: -2, justice: -1 }),
      }),
    ],
  });
}

export function theyDidntAllComeHome(place, name) {
  const { open, ask: asks, bury, home, duty } = say.THEY_DIDNT_ALL_COME_HOME;
  return withQuestions({
    who: "medjay",
    mood: "hurt",
    text: fill(open, { place: name }),
    asks: [question(asks, asks[smithsCanArm() ? "smiths" : "none"], "hurt")],
    opts: [
      ...armThem(),
      ask(bury.t, bury.text, {
        sub: bury.sub,
        ok: () => state.grain >= 3,
        does: () => {
          state.grain -= 3;
          pleased(12);
          doDeed(bury.deed, { kin: 1, justice: 1 });
        },
      }),
      ask(home.t, home.text, { does: () => guardsGoHome(place) }),
      ask(duty.t, duty.text, { mood: "hurt", tags: { mercy: -1 }, does: () => pleased(-6) }),
    ],
  });
}

// ---- What the chief can be told ----

/** Bronze spears for his men, once there is a guild of smiths. Spears that lie ready are used before copper is melted. */
export function armThem() {
  if (!wantsSpears()) {
    return [];
  }
  const { t, copper, ready, text } = say.ARM_THEM;
  const lieReady = weapons().men >= 1;
  return [
    ask(t, text, {
      mood: "pleased",
      sub: lieReady ? ready : copper,
      ok: () => lieReady || copperHeld() >= COPPER,
      does: () => {
        if (lieReady) {
          takeWeapons(1);
        } else {
          takeCopper(COPPER);
        }
        giveSpears();
        pleased(10);
      },
    }),
  ];
}

export function whereToStand() {
  const words = say.WHERE_TO_STAND;
  const free = GUARDED_PLACES.filter((place) => isWorking(place) && !guardsAt(place));
  if (!free.length && !placesGuarded().length) {
    return [];
  }
  const facts = (place) => ({ place: nameOf(place) });
  return [
    {
      t: words.t,
      asking: 1,
      f: () => ({
        mood: "calm",
        text: words.text,
        opts: [
          ...free.map((place) =>
            guardOption({ t: fill(words.send, facts(place)), sub: words.sub, text: words.sent }, place),
          ),
          ...placesGuarded().map((place) =>
            ask(fill(words.back, facts(place)), words.gone, { does: () => guardsGoHome(place) }),
          ),
          ask(words.never, words.neverText),
        ],
      }),
    },
  ];
}
