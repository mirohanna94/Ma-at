// Brings people back months after the pharaoh decided something, to say how it turned out.
//
//   onLater({ "the-baker": (facts) => scene })      what happens when the time comes
//   comeBackLater("the-baker", 3, { paid: 1 })      probably, in three months. [2, 4] is between two and four
//
// A scene that comes back can call comeBackLater again, so one decision can be heard of after 1, 3 and 9 months. Only the
// name, the month and the facts are saved, so facts must be plain values. A scene can be null, if there's nothing left to
// tell: the person has died, for example. When a reign ends, what was waiting is forgotten, unless facts has `heir`.
import { matterStore, stranger } from "../matters/tools.js";
import { line } from "../audience/waiting-list.js";
import { queueScene } from "./chronicle.js";
import { randInt, random } from "./random.js";
import { state } from "./state.js";

// Yousef: a fairly high chance, but not a guarantee, and a story that has begun should mostly play out. A later part can
// only follow if the earlier one happened, because it's the earlier one that asks for it. The tests set both to 1.
export const chance = { begins: 0.75, goesOn: 0.95 };
export const storyBegins = () => random() < chance.begins;
export const storyGoesOn = () => random() < chance.goesOn;

// Whether what is being said now is itself part of a story that came back.
let inStory = false;
function asStory(act) {
  const before = inStory;
  inStory = true;
  try {
    return partOfStory(act());
  } finally {
    inStory = before;
  }
}
const partOfStory = (scene) =>
  scene && scene.opts
    ? {
        ...scene,
        opts: scene.opts.map((option) => ({ ...option, f: (...given) => asStory(() => option.f(...given)) })),
      }
    : scene;

const scenes = {};

export function onLater(named) {
  for (const name in named) {
    if (scenes[name]) {
      throw new Error("Two things come back under the name " + name);
    }
    scenes[name] = named[name];
  }
}

export const comesBack = (name) => !!scenes[name];

// Saves made before this existed have none.
function laterStore() {
  if (!state.later) {
    state.later = { id: 0, due: [], guests: {} };
  }
  return state.later;
}

// Returns whether it will be heard of again. `sure` is for things that can't be left to chance, like a child on the way.
export function comeBackLater(name, months, facts = {}, { sure } = {}) {
  if (!scenes[name]) {
    throw new Error("Nothing comes back under the name " + name);
  }
  if (!sure && !(inStory ? storyGoesOn() : storyBegins())) {
    return false;
  }
  comeBackSurely(name, months, facts);
  return true;
}

// For what can't be left to chance, such as something the pharaoh has paid for.
export function comeBackSurely(name, months, facts = {}) {
  const wait = Array.isArray(months) ? randInt(...months) : months;
  laterStore().due.push({ name, at: matterStore().month + wait, reign: state.reign, facts });
}

// Somebody who isn't at court, with the same face and name each time. Keep what this gives back in facts.guest, and use
// it as the scene's `who`. Somebody who is needed later in the story, but isn't speaking next, goes in facts.otherGuest.
// `more` is { f, young, old }.
export function newGuest(role, more) {
  const store = laterStore();
  const guest = "guest" + ++store.id;
  store.guests[guest] = stranger(role, more);
  return guest;
}

// Somebody who came to court before, and whose face and name were kept somewhere else in the meantime.
export function guestAgain(person) {
  const store = laterStore();
  const guest = "guest" + ++store.id;
  store.guests[guest] = person;
  return guest;
}

// What is still to be heard of, for when somebody it is about has changed.
export const stillToCome = () => laterStore().due;

export const guestPerson = (who) => laterStore().guests[who] || null;

// Guests nobody is waiting for any more.
function sendGuestsHome(store) {
  if (!state.q.length && !line.length) {
    const waiting = store.due.flatMap((item) => Object.values(item.facts)); // whatever they are called there
    for (const guest in store.guests) {
      if (!waiting.includes(guest)) {
        delete store.guests[guest];
      }
    }
  }
}

// Once a month. Pass true if somebody has already come back this month, because one is enough. Returns whether one has.
export function laterPassesMonth(spokenAlready) {
  const store = laterStore();
  store.due = store.due.filter(
    (item) => scenes[item.name] && (item.reign === state.reign || item.facts.heir),
  );
  sendGuestsHome(store);
  if (spokenAlready || (state.away && state.away.king)) {
    return !!spokenAlready;
  }
  const ready = store.due
    .filter((item) => item.at <= matterStore().month)
    .sort((one, other) => one.at - other.at);
  for (const item of ready) {
    store.due = store.due.filter((other) => other !== item);
    const scene = asStory(() => scenes[item.name](item.facts));
    if (scene) {
      queueScene(scene);
      return true;
    }
  }
  return false;
}
