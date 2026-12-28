// Keeps the priest of a city as somebody who can come back later, with the same name and face, after losing the temple.
import { guestPerson, newGuest } from "../rules/later.js";
import { priestOf } from "../rules/temples.js";

export function keepPriest(cityIndex) {
  const guest = newGuest("");
  Object.assign(guestPerson(guest), priestOf(cityIndex), { r: "Used to be a priest" });
  return guest;
}
