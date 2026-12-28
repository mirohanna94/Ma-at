// Puts the right names into a line about gods, cities and priests. `facts` holds plain values, so that it can be saved:
// `city`, `old` the god it had and `now` the god it may turn to (each the number of the city that god comes from), and
// `priest`, the name of the priest it's about, with `f` if she's a woman.
//
//   {city} {god} {newGod}, {home} where the new god comes from, {newName} whoever has the temple now
//   {priest} {he} {him} {his}, {godHe} {godHim} {godHis}, {newHe} {newHim} {newHis}. A capital starts a sentence.
import { priestOf } from "../rules/temples.js";
import { CITIES } from "../text/cities.js";
import { CITY_GODS } from "../text/gods.js";

const PRONOUNS = { he: ["he", "she"], him: ["him", "her"], his: ["his", "her"] };
const capital = (word) => word[0].toUpperCase() + word.slice(1);

function valueOf(facts, key) {
  const match = /^(god|new|)(he|him|his)$/i.exec(key);
  if (match) {
    const [, whose, word] = match;
    const female = whose ? CITY_GODS[CITIES[/god/i.test(whose) ? facts.old : facts.now].id].f : facts.f;
    return PRONOUNS[word.toLowerCase()][female ? 1 : 0];
  }
  switch (key) {
    case "city":
      return CITIES[facts.city].n;
    case "god":
      return CITY_GODS[CITIES[facts.old].id].g;
    case "newGod":
      return CITY_GODS[CITIES[facts.now].id].g;
    case "oldHome":
      return CITIES[facts.old].n;
    case "newName":
      return priestOf(facts.city).n;
    case "home":
      return CITIES[facts.now].n;
    default:
      return facts[key];
  }
}

export function fillIn(facts, text) {
  return text.replace(/\{(\w+)\}/g, (whole, name) => {
    const direct = valueOf(facts, name);
    const value = direct ?? valueOf(facts, name[0].toLowerCase() + name.slice(1));
    if (value === undefined || value === null) {
      throw new Error("Nothing called " + whole + " in: " + text);
    }
    return name[0] === name[0].toUpperCase() ? capital(String(value)) : String(value);
  });
}
