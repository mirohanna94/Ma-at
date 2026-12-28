// The people who teach the children in each city. Their ids are "teacher", the city's index and what they teach.
import { CITIES } from "../text/cities.js";
import { SCHOOL, TRADES } from "../text/lessons.js";

export function teacherPerson(who) {
  const isSchool = who.endsWith("scribes");
  const { n, r, f } = isSchool ? SCHOOL : TRADES[CITIES[+who[7]].id];
  return {
    n,
    r,
    look: isSchool
      ? { hat: "bald", old: 1, skin: "#a8683c", dark: "#8a5330", robe: "#f3ead3" }
      : { hat: f ? "girl" : "short", skin: "#8f5630", dark: "#754424", robe: "#d8c7a0" },
  };
}
