// Asks for one of the stories in later-events.js. A story is heard once in a game, however often its scene comes round.
import "./later-events.js";
import { comeBackLater, guestPerson, newGuest } from "../rules/later.js";
import { state } from "../rules/state.js";

export function hearLater(name, months, facts) {
  if (!state.TK["later-" + name]) {
    state.TK["later-" + name] = 1;
    comeBackLater(name, months, facts);
  }
}

// Somebody you've already met, kept so that they look the same when they come back.
export function keepFace(person) {
  const guest = newGuest(person.r);
  Object.assign(guestPerson(guest), person);
  return guest;
}
