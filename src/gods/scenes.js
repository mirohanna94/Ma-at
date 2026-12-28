// Chooses when a scene about a city's god comes up, who is in it, and what is secretly true.
import { queueScene } from "../rules/chronicle.js";
import { newGuest } from "../rules/later.js";
import { pick, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { priestOf } from "../rules/temples.js";
import { draw, roll } from "../matters/tools.js";
import { fillIn } from "./names.js";
import { badPriest, crimeOdds, CRIMES } from "./bad-priest.js";
import { brokenStatue, STATUE_NAMES, statueOdds } from "./broken-statue.js";
import { askingOdds, cityAsks } from "./city-asks.js";
import { faith, faithOf, homeOfGod, kindness, newcomersArrive, templePriest, THEBES, WON } from "./faith.js";
import "./priest-later.js";
import { heirMeetsStatue } from "./statue-later.js";

const QUIET = 6; // seasons between these scenes, because each of them is long
const STATUE = 0.14; // chances each season, once it has been quiet for long enough
const CRIME = 0.06;
const SAME_AGAIN = 36; // seasons before the same kind of scene comes round again
const FIRST = 3;

const isWoman = (person) => ["girl", "queen"].includes(person.look.hat);

// Everything a scene needs to know. It's kept with whoever comes back later, so it holds plain values only.
function factsFor(city, more) {
  const priest = priestOf(city);
  const now = faithOf(city).came.from;
  const guest = newGuest(fillIn({ now }, "Sings to {newGod}, from {home}"));
  return {
    city,
    old: homeOfGod(city),
    now,
    priest: priest.n,
    f: isWoman(priest) ? 1 : 0,
    tr: [...templePriest(city).tr],
    guest,
    ...more,
  };
}

const peopleIn = ({ city, now }) => ({
  priest: templePriest(city),
  newcomer: templePriest(now),
  singer: templePriest(now),
});

const oddsFor = (odds, { city, now }) => roll(odds(templePriest(city), templePriest(now)));

const isTime = (kind) => !(faith()[kind] > state.turn - SAME_AGAIN);

// These three are also what a test copy calls to begin with one of them.
export function startStatue(city, truth) {
  if (!newcomersArrive(city, 10)) {
    return null;
  }
  const facts = factsFor(city, pick(STATUE_NAMES));
  facts.truth = truth || oddsFor(statueOdds, facts);
  faith().statue = { asked: 1 };
  return brokenStatue(facts, peopleIn(facts));
}

export function startBadPriest(city, truth, crime) {
  if (!newcomersArrive(city, 32)) {
    return null;
  }
  faith().accused = state.turn;
  const facts = factsFor(city, {});
  facts.truth = truth || oddsFor(crimeOdds, facts);
  // A fire can be an accident that somebody covers up. Taking gold can't.
  const crimes = facts.truth === "hiding" ? ["house"] : Object.keys(CRIMES);
  Object.assign(facts, CRIMES[crimes.includes(crime) ? crime : draw("gods.crime." + crimes.length, crimes)]);
  return badPriest(facts, peopleIn(facts));
}

export function startAsking(city, truth) {
  if (!newcomersArrive(city, WON)) {
    return null;
  }
  faith().asked = state.turn;
  const facts = factsFor(city, {});
  facts.truth = truth || oddsFor(askingOdds, facts);
  return cityAsks(facts, peopleIn(facts));
}

function choose() {
  const cities = state.cities
    .map((city, index) => index)
    .filter((index) => index !== THEBES && !state.cities[index].dead && !state.cities[index].held);
  const won = cities.find((index) => {
    const { came, follow } = faithOf(index);
    return came && came.share >= WON && came.share > follow;
  });
  // A city that has been won over asks politely, or somebody finds a reason why its priest has to go.
  if (won !== undefined && isTime("asked") && (random() < 0.6 || !isTime("accused"))) {
    return startAsking(won);
  }
  if (won !== undefined && isTime("accused")) {
    return startBadPriest(won);
  }
  const weakest = cities.sort((one, other) => faithOf(one).follow - faithOf(other).follow);
  if (weakest.length && !faith().statue && random() < STATUE) {
    return startStatue(pick(weakest.slice(0, 4)));
  }
  // A priest people already dislike is likelier to be accused, whether it's true or not.
  const accused = pick(cities.filter((index) => faithOf(index).came || kindness(templePriest(index)) < 0));
  return accused !== undefined && isTime("accused") && random() < CRIME ? startBadPriest(accused) : null;
}

// Runs once a season, when the court is quiet enough to hear it.
export function faithIsAsked() {
  if (state.q.length > 1 || state.turn < FIRST) {
    return;
  }
  const heir = heirMeetsStatue();
  if (heir) {
    queueScene(heir);
    return;
  }
  if (state.turn < faith().quiet) {
    return;
  }
  const scene = choose();
  if (scene) {
    faith().quiet = state.turn + QUIET;
    queueScene(scene);
  }
}
