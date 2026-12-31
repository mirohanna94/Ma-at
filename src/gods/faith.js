// Each city has a god of its own. People drift towards that god or away, because of what the pharaoh gives and because of
// how the priest treats them. Now and then people from another city's temple come and quietly win a city over.
//
// A city's god is the number of the city that god comes from, so Sais follows Neith (5) until it turns to somebody else.
import { clamp } from "../lib/maths.js";
import { note } from "../rules/chronicle.js";
import { pick, random, rollTraits } from "../rules/random.js";
import { is, lineFor, slidersOf } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { hasWholeStatue } from "../rules/statue-damage.js";
import { CITIES } from "../text/cities.js";
import { CITY_GODS } from "../text/gods.js";
import { DEEDS, SIGNS } from "./faith-text.js";
import { godIsGiven } from "./followings.js";
import { fillIn } from "./names.js";

export const THEBES = 4; // Amun is too great to be pushed out of his own city
const AT_ONCE = 2; // cities being won over at the same time
const COMES = 0.07; // how likely it is each season that somebody sets out
const DEED = 0.08; // how likely it is each season that a priest does something people talk about
export const WON = 55; // so many have been won over that the city asks for the other god
const FIRST_SIGN = 14;
const SECOND_SIGN = 36;

// Older saves have none of this.
export function faith() {
  if (!state.faith) {
    state.faith = {
      cities: CITIES.map((place, index) => ({ god: index, tr: rollTraits(), follow: 0, came: null })),
      quiet: 0,
    };
    state.faith.cities.forEach((city, index) => (city.follow = settlesAt(index)));
  }
  return state.faith;
}

export const faithOf = (cityIndex) => faith().cities[cityIndex];

// The priest who runs a city's temple. At Thebes that's the high priest at court.
export function templePriest(cityIndex) {
  return (cityIndex === THEBES && state.pers.priest) || faithOf(cityIndex);
}

// Where a city's god comes from. Asking never sets anything up, so that it's safe anywhere.
export const homeOfGod = (cityIndex) => state.faith?.cities[cityIndex]?.god ?? cityIndex;
export const godFrom = (home) => CITY_GODS[CITIES[home].id];

// How the priest treats ordinary people, from about -1.5 to 1.5.
export function kindness(priest) {
  const [, harsh, , grasping, guarded] = slidersOf(priest);
  return (1.5 - grasping) * 0.5 + (1.5 - harsh) * 0.35 + (1.5 - guarded) * 0.15;
}

// How much two cities' temples dislike each other, from 0 to 1. A lavish priest and one who gives everything away look down
// on each other, it's worse if either of them is harsh, and worst if one is winning over the other's city. Two temples of
// the same god have nothing to quarrel about.
export function templesDislike(one, other) {
  if (one === other || homeOfGod(one) === homeOfGod(other)) {
    return 0;
  }
  const priests = [templePriest(one), templePriest(other)];
  const apart = Math.abs(kindness(priests[0]) - kindness(priests[1])) / 3;
  const harsh = priests.filter((priest) => is(priest, "harsh")).length * 0.12;
  const winning = faithOf(one).came?.from === other || faithOf(other).came?.from === one ? 0.35 : 0;
  return clamp(apart + harsh + winning, 0, 1);
}

// Where a following ends up if nothing changes: half of it is the priest, and half of it is what the pharaoh gives.
function settlesAt(cityIndex) {
  const city = state.cities[cityIndex];
  const statue = city.statue && !city.statue.cut ? 6 : 0;
  const priest = cityIndex === THEBES ? state.pers.priest : state.faith.cities[cityIndex];
  return clamp(52 + (priest ? kindness(priest) * 18 : 0) + (city.god - 45) * 0.35 + statue, 10, 95);
}

export function shiftFollowing(cityIndex, change) {
  const city = faithOf(cityIndex);
  city.follow = clamp(city.follow + change, 0, 100);
}

export function shiftNewcomers(cityIndex, change) {
  const { came } = faithOf(cityIndex);
  if (came) {
    came.share = clamp(came.share + change, 0, 100);
  }
}

// How well a temple does at winning over somebody else's city.
function reach(home) {
  const priest = templePriest(home);
  return (
    (is(priest, "brave") ? 0.7 : 0) + (is(priest, "devout") ? 0.7 : 0) + (kindness(priest) > 0 ? 0.5 : 0)
  );
}

const living = (index) => !state.cities[index].dead && !state.cities[index].held;
const canBeWon = (index) => index !== THEBES && living(index) && !faithOf(index).came;

// Which temples could send people there: those whose god is still at home, and isn't already this city's god.
const couldCome = (cityIndex) =>
  CITIES.map((place, index) => index).filter(
    (home) => home !== cityIndex && living(home) && homeOfGod(home) === home && homeOfGod(cityIndex) !== home,
  );

export function newcomersArrive(cityIndex, share = 5) {
  const city = faithOf(cityIndex);
  if (!city.came) {
    const homes = couldCome(cityIndex).sort((one, other) => reach(other) - reach(one));
    if (!homes.length) {
      return null;
    }
    city.came = { from: pick(homes.slice(0, 4)), share, told: 0 };
  }
  return city.came;
}

export function newcomersLeave(cityIndex) {
  faithOf(cityIndex).came = null;
}

// The city takes the other god, with a priest who came with him. Returns the two gods, for whoever talks about it later.
export function cityTurns(cityIndex) {
  const city = faithOf(cityIndex);
  const change = { old: city.god, now: city.came.from };
  city.god = change.now;
  city.follow = clamp(city.came.share, 45, 80);
  city.came = null;
  city.turned = state.turn;
  delete state.cities[cityIndex].cursed;
  state.cities[cityIndex].god = 50;
  newPriest(cityIndex);
  note(fillIn({ city: cityIndex, ...change }, "{city} has turned from {god} to {newGod}."), "odd");
  // The golden god outside the gate goes the same way as many real ones did.
  if (hasWholeStatue(state.cities[cityIndex])) {
    note(fillIn({ city: cityIndex, ...change }, SIGNS.recast), "odd");
  }
  return change;
}

export function newPriest(cityIndex, wants = {}) {
  const city = faithOf(cityIndex);
  const tr = rollTraits();
  Object.assign(tr, wants);
  Object.assign(city, { tr, n: null, hat: null, kind: null });
  const names = NEW_PRIESTS.filter((one) => !state.used.includes(one[0]));
  [city.n, city.hat] = pick(names.length ? names : NEW_PRIESTS);
  state.used.push(city.n);
}
const NEW_PRIESTS = [
  ["Pediese", "bald"],
  ["Tashery", "queen"],
  ["Nesmin", "bald"],
  ["Irethoreru", "bald"],
  ["Mutirdis", "queen"],
  ["Paiuenhor", "bald"],
  ["Shepenupet", "queen"],
  ["Udjahor", "bald"],
  ["Tanetaset", "queen"],
  ["Hapmen", "bald"],
];

// What the pharaoh gives one god, everybody else's priests hear about. `amount` is 1 for bread, 3 for a statue.
export function templeWasGiven(cityIndex, amount) {
  godIsGiven(cityIndex, amount);
  shiftFollowing(cityIndex, amount * 3);
  shiftNewcomers(cityIndex, -amount * 4);
  if (amount === 3) {
    state.cities.forEach(
      (city, index) => index !== cityIndex && living(index) && shiftFollowing(index, -1.5),
    );
  }
}

// Runs as each season ends.
export function faithPassSeason() {
  const { cities } = faith();
  const hungry = !!state.hungryYear;
  cities.forEach((city, index) => {
    if (!living(index)) {
      city.came = null;
      return;
    }
    city.follow += (settlesAt(index) - city.follow) * 0.12;
    const kind = kindness(templePriest(index));
    const place = state.cities[index];
    place.folk = clamp(place.folk + kind * (hungry ? 0.6 : 0.25), 0, 100);
    if (city.came) {
      winOver(index, city, hungry);
    }
  });
  if (cities.filter((city) => city.came).length < AT_ONCE && random() < COMES) {
    setOut();
  }
  if (random() < DEED) {
    somethingIsSaid();
  }
}

function winOver(cityIndex, city, hungry) {
  const { came } = city;
  // Somebody else may have won their own city from them meanwhile.
  if (homeOfGod(came.from) !== came.from || !living(came.from)) {
    city.came = null;
    return;
  }
  came.share = clamp(
    came.share + 0.6 + reach(came.from) + (hungry ? 2 : 0) + (54 - city.follow) * 0.15,
    0,
    100,
  );
  const facts = { city: cityIndex, old: city.god, now: came.from };
  if (came.share <= 0) {
    city.came = null;
    note(fillIn(facts, SIGNS.gone), "odd");
  } else if (came.told < 1 && came.share >= FIRST_SIGN) {
    came.told = 1;
    note(fillIn(facts, lineFor(templePriest(came.from), SIGNS.first)), "odd");
  } else if (came.told < 2 && came.share >= SECOND_SIGN) {
    came.told = 2;
    note(fillIn(facts, pick(SIGNS.second)), "odd");
  }
}

// They go where people have least reason to stay as they are.
function setOut() {
  const open = CITIES.map((place, index) => index)
    .filter(canBeWon)
    .sort((one, other) => faithOf(one).follow - faithOf(other).follow);
  if (open.length) {
    newcomersArrive(pick(open.slice(0, 3)));
  }
}

// A priest does something for people, or to them, and it gets about.
function somethingIsSaid() {
  const index = pick(CITIES.map((place, item) => item).filter((item) => item !== THEBES && living(item)));
  const priest = templePriest(index);
  const kind = kindness(priest);
  const facts = { city: index, old: homeOfGod(index) };
  shiftFollowing(index, kind > 0 ? 6 : -6);
  shiftNewcomers(index, kind > 0 ? -5 : 5);
  note(fillIn(facts, lineFor(priest, kind > 0 ? DEEDS.good : DEEDS.bad)), kind > 0 ? "good" : "bad");
}
