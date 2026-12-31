// What a festival in Hathor's name does to people of other gods. Hers come home pleased. The people of Anubis and Osiris, who
// sit beside the dead and want it quiet, are angry about it, and in a city where both have many followers it brings a quarrel
// closer. src/festival/held.js tells when one is held, and asks here what it needs to know.
import { askAboutGods, onFestival } from "../festival/held.js";
import { clamp } from "../lib/maths.js";
import { comeBackLater, newGuest, onLater } from "../rules/later.js";
import { doDeed } from "../rules/feelings.js";
import { pleaseCity } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { belief, cityBelief, godName, isBanned, wrongGod } from "./belief-store.js";
import { atCourtFor, beliefOf, givesAway, nameOf, shiftFor } from "./beliefs.js";
import { calmQuarrel, followersOf, shiftFollowers, STEPS } from "./followings.js";
import { FESTIVAL } from "./festival-gods-text.js";

const QUIET_GODS = ["anubis", "osiris"];
const NOTICED = 12; // fewer followers than this, and nobody hears them mind
const MINDS = 0.3; // how much closer to a quarrel each follower of a quiet god brings a city
const LESS_HAPPY = 0.07;
const PLEASED = 4;
const YEARS_APART = 4; // before one of them comes to the pharaoh about it again

const fill = (text, words) => text.replace(/\{(\w+)\}/g, (whole, name) => words[name] ?? whole);
const standing = (index) => !state.cities[index].dead && !state.cities[index].held;
const quietIn = (index) =>
  QUIET_GODS.map((god) => ({ god, index, share: followersOf(god, index) })).sort(
    (one, other) => other.share - one.share,
  )[0];

function theyDance({ god, city, size }) {
  const cities = (city === null ? state.cities.map((_, index) => index) : [city]).filter(standing);
  wrongGod(god, -15 * size);
  atCourtFor(god).forEach((key) => shiftFor(key, 2 * size));
  for (const quiet of QUIET_GODS) {
    wrongGod(quiet, 4 * size);
    atCourtFor(quiet).forEach((key) => shiftFor(key, -2 * size));
  }
  for (const index of cities) {
    shiftFollowers(god, index, PLEASED);
    const { share } = quietIn(index);
    if (share >= NOTICED) {
      const here = state.cities[index];
      here.folk = clamp(here.folk - share * LESS_HAPPY, 0, 100);
      // One night by itself never brings them out with sticks.
      const { quarrel } = cityBelief(index);
      calmQuarrel(index, Math.max(0, Math.min(share * MINDS, STEPS[2] - 5 - quarrel)));
    }
  }
  const angriest = cities.map(quietIn).sort((one, other) => other.share - one.share)[0];
  const { mourned } = belief();
  if (angriest?.share >= NOTICED && !(mourned > state.turn - YEARS_APART * 3) && !isBanned(angriest.god)) {
    belief().mourned = state.turn;
    comeBackLater("belief-wake", [1, 2], { city: angriest.index, god: angriest.god });
  }
}

// The leader of the city, who ought to be shouting for Hathor with everybody else, and swears by somebody else in the dark.
function atALamp(city) {
  const key = "city" + city;
  const own = beliefOf(key);
  if (!givesAway(key) || own.heard || own.god === "hathor") {
    return null;
  }
  const words = { n: nameOf(key), god: godName(own.god) };
  const lines = FESTIVAL.lamp;
  return {
    who: newGuest(lines.role, {}),
    mood: "pleased",
    text: fill(lines.open, words),
    answers: [
      {
        t: lines.listen,
        text: fill(lines.listenAnswer, words),
        mood: "calm",
        does: () => (own.heard = 1),
      },
      { t: lines.leave, text: lines.leaveAnswer, mood: "calm" },
    ],
  };
}

// ---- The night of the festival, for those who had somebody to bury

const wordsFor = ({ city, god }) => ({ city: CITIES[city].n, god: godName(god) });

function theyKeptAWake(facts) {
  const { city, god } = facts;
  if (!standing(city) || isBanned(god)) {
    return null;
  }
  const words = wordsFor(facts);
  const lines = FESTIVAL.wake;
  const who = newGuest(fill(lines.role, words), {});
  const answer = (key, mood, does, cost = {}) => ({
    t: fill(lines[key], words),
    ...(lines[key + "Sub"] ? { sub: lines[key + "Sub"] } : {}),
    ok: () => Object.keys(cost).every((thing) => state[thing] >= cost[thing]),
    f: () => {
      Object.keys(cost).forEach((thing) => (state[thing] -= cost[thing]));
      does();
      return { who, mood, text: fill(lines[key + "Answer"], words) };
    },
  });
  const decide = [
    answer(
      "night",
      "pleased",
      () => {
        wrongGod(god, -12);
        calmQuarrel(city, -15);
        pleaseCity(city, 3);
        doDeed("You gave " + words.god + " a night without a drum", { gods: 1, mercy: 1 });
        comeBackLater("belief-quiet-night", [2, 4], { ...facts, guest: who });
      },
      { grain: 4 },
    ),
    answer(
      "shutters",
      "calm",
      () => {
        wrongGod(god, -5);
        calmQuarrel(city, -6);
      },
      { gold: 1 },
    ),
    answer("dance", "hurt", () => {
      wrongGod(god, 6);
      calmQuarrel(city, 8);
      pleaseCity(city, -2);
    }),
  ].filter((option) => option.ok());
  return {
    who,
    mood: "hurt",
    text: fill(lines.open, words),
    opts: [
      { t: lines.two, asking: 1, f: () => ({ who, mood: "calm", text: lines.twoAnswer, opts: decide }) },
      ...decide,
    ],
  };
}

function theQuietNight(facts) {
  if (!standing(facts.city)) {
    return null;
  }
  const lines = FESTIVAL.quietNight;
  const words = wordsFor(facts);
  const who = facts.guest;
  const ends = (key, does) => ({
    t: lines[key],
    f: () => {
      does();
      return { who, mood: "pleased", text: fill(lines[key + "Answer"], words) };
    },
  });
  return {
    who,
    mood: "calm",
    text: fill(lines.open, words),
    opts: [
      ends("everyYear", () => {
        calmQuarrel(facts.city, -10);
        shiftFollowers(facts.god, facts.city, 3);
      }),
      ends("glad", () => pleaseCity(facts.city, 2)),
    ],
  };
}

askAboutGods({ isBanned, followersOf, letsSlip: atALamp });
onFestival(theyDance);
onLater({ "belief-wake": theyKeptAWake, "belief-quiet-night": theQuietNight });
