// People who die, a few at a time or many, and the children who grow up to take their places.
import { crewsLosePeople } from "./city-crews.js";
import { crewLosesPeople } from "./crews.js";
import { randInt } from "./random.js";
import { state } from "./state.js";
import { farmersAway, fitWorkers, headcount } from "./work.js";

const GROWN_UP = 10; // people a season

// Between `least` and `most` people, in tens.
export function someDead(least, most) {
  return randInt(Math.round(least / 10), Math.round(most / 10)) * 10;
}

// The dead come out of one hundred, which does less work until there is nobody left in it. `place` is where they worked,
// if that is known. Returns how many really died: the country never drops below 600.
export function peopleDie(dead, place = null) {
  const fewest = Math.max(6, farmersAway() + 3);
  // The crews count their own dead, and their cities hear of it.
  const inCrews = place ? crewsLosePeople(place, dead) : 0;
  dead -= inCrews;
  const before = headcount();
  const alive = Math.max(Math.min(before, fewest * 100), before - dead);
  const lost = state.people - Math.ceil(alive / 100);
  state.people -= lost;
  state.short = state.people * 100 - alive;
  state.shortAt = place;
  state.diedAt = state.turn;
  if (place) {
    crewLosesPeople(place, before - alive + inCrews);
    state.at[place] = Math.max(0, state.at[place] - lost);
  }
  fitWorkers();
  return before - alive + inCrews;
}

// New people join: they fill the gaps first, and then start a new hundred, which is short until it fills up.
export function peopleJoin(number) {
  const everyone = headcount() + number;
  state.people = Math.ceil(everyone / 100);
  state.short = state.people * 100 - everyone;
  fitWorkers();
}

// In a season when nobody died and nobody went hungry, children grow up and fill the gaps.
export function childrenGrowUp(hungry) {
  if (state.short && !hungry && state.diedAt !== state.turn) {
    state.short = Math.max(0, state.short - GROWN_UP);
  }
}
