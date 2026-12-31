// Water for the towns that grew far from any city. A canal town lives on its canal. Any other has to carry its water from the river,
// so it stays as small as a village until the pharaoh has people dig a well and a pool there. Now and then somebody comes to say
// so. The words are in water-text.js, and how much a dry town can grow is asked in ways.js.
import { calmAsks, fill, says } from "../guilds/scenes.js";
import { queueScene } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { guestAgain, guestPerson, newGuest } from "../rules/later.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import {
  canBecomeCity,
  DIGGING_TAKES,
  growingStore,
  growingTown,
  hasWater,
  isDigging,
  livingGrowingTowns,
  VILLAGE,
  wayOf,
} from "./store.js";
import { nameOf } from "./text.js";
import { ASKED_BEFORE, THIRST, WATER, WATER_CAME, WATER_DEEDS } from "./water-text.js";
import { isKeptAlive } from "./ways.js";

const DIGGING = { grain: 10, gold: 2 };
const FOOD = 4; // grain
const ASKS_AGAIN = 9; // seasons, for the same town
const BETWEEN = 5; // seasons, for all of them together

const say = (id, words) =>
  fill(words, { town: nameOf(id), seasons: DIGGING_TAKES, grain: DIGGING.grain, gold: DIGGING.gold });

export const longsForWater = (id) =>
  canBecomeCity(id) &&
  !hasWater(id) &&
  !isDigging(id) &&
  isKeptAlive(id) &&
  growingTown(id).size >= VILLAGE - 0.5;

export function waterScene(id) {
  const town = growingTown(id);
  const words = THIRST[wayOf(id)];
  const before = town.thirst;
  const who = before?.person
    ? guestAgain(before.person)
    : newGuest(say(id, words.who), { f: words.f, old: words.old ?? 0 });
  town.thirst = { asked: state.turn, person: { ...guestPerson(who) }, answer: before?.answer };
  const answer = (kind, mood, tags, act) => () => {
    town.thirst.answer = kind;
    act?.();
    doDeed(say(id, WATER_DEEDS[kind]), tags);
    return says(who, mood, WATER[kind + "Answer"]);
  };
  return withQuestions(
    says(
      who,
      "calm",
      say(id, ASKED_BEFORE[before?.answer] ?? words.text),
      [
        {
          t: WATER.dig,
          sub: say(id, WATER.digSub),
          ok: () => state.grain >= DIGGING.grain && state.gold >= DIGGING.gold,
          f: answer("dig", "pleased", { mercy: 2, bread: 1 }, () => {
            state.grain -= DIGGING.grain;
            state.gold -= DIGGING.gold;
            town.water = { dug: 0 };
          }),
        },
        {
          t: WATER.food,
          sub: fill(WATER.foodSub, { grain: FOOD }),
          ok: () => state.grain >= FOOD,
          f: answer("food", "pleased", { bread: 1 }, () => (state.grain -= FOOD)),
        },
        { t: WATER.no, f: answer("no", "hurt", { mercy: -1 }) },
      ],
      calmAsks(words.asks),
    ),
  );
}

function waterCame(id) {
  const { person } = growingTown(id).thirst;
  const who = guestAgain(person);
  const name = (kind, tags) => ({
    t: WATER_CAME[kind].t,
    f: () => {
      growingTown(id).water.name = kind;
      doDeed(say(id, WATER_DEEDS[kind]), tags);
      return says(who, "pleased", WATER_CAME[kind].text);
    },
  });
  return says(who, "pleased", say(id, WATER_CAME.text), [
    name("mine", { old: 1 }),
    name("theirs", { mercy: 1, justice: 1 }),
  ]);
}

/** A season of digging. Gives back "growingWater" when they have reached it. */
export function diggingGoesOn(id) {
  if (!isDigging(id)) {
    return null;
  }
  const { water } = growingTown(id);
  water.dug++;
  if (!hasWater(id)) {
    return null;
  }
  water.since = state.turn;
  return "growingWater";
}

export function townsAskForWater() {
  const came = livingGrowingTowns().find((id) => {
    const { water, thirst } = growingTown(id);
    return water?.since && !water.told && thirst?.person;
  });
  if (came) {
    growingTown(came).water.told = 1;
    queueScene(waterCame(came));
    return;
  }
  const store = growingStore();
  if (state.turn - (store.thirsty ?? -BETWEEN) < BETWEEN) {
    return;
  }
  const asked = (id) => growingTown(id).thirst?.asked ?? -ASKS_AGAIN;
  const id = livingGrowingTowns()
    .filter((one) => longsForWater(one) && state.turn - asked(one) >= ASKS_AGAIN)
    .sort((one, other) => asked(one) - asked(other))[0];
  if (id) {
    store.thirsty = state.turn;
    queueScene(waterScene(id));
  }
}
