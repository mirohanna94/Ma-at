// The god each person at court, and each leader of a city, really prays to. It may not be the one they say. An open person
// tells you, and a guarded one lets you go on believing what everybody believes. The god decides what somebody minds
// about. It never decides how they behave.
import { clamp } from "../lib/maths.js";
import { doDeed } from "../rules/feelings.js";
import { FACTION_OF } from "../rules/factions.js";
import { shiftBond, shiftLoyalty } from "../rules/chronicle.js";
import { comeBackLater, comeBackSurely } from "../rules/later.js";
import { nameOfPost } from "../rules/people-names.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { EVERYWHERE, GOD_FACETS, GOD_IN_NAME, GODS } from "../text/god-facets.js";
import { TALK } from "./beliefs-text.js";
import {
  belief,
  beliefDice,
  godName,
  godOfCity,
  isBanned,
  oneOf,
  sideFor,
  wrongGod,
  wrongTo,
} from "./belief-store.js";
import { shiftFollowers } from "./followings.js";

const OWN_WAY = 0.5; // how many people pray to somebody other than you'd think
export const HESITATES = 25; // how badly a god has to have been treated before somebody can't fight for it
const AT_COURT = ["priest", "general", "governor", "vizier", "eyes", "queen"];

const isNoble = (key) => key.startsWith("city");
const personOf = (key) => (isNoble(key) ? state.cities[+key.slice(4)].noble : state.pers[key]);
export const nameOf = (key) => (isNoble(key) ? personOf(key).n : nameOfPost(key));

export const godInName = (name) => (GOD_IN_NAME.find(([words]) => words.test(name)) || [])[1] || null;
// Whom everybody supposes that they pray to.
export const expectedGod = (key) => (isNoble(key) ? godOfCity(+key.slice(4)) : "amun");

// Somebody new in a place gets a god of their own, so the name is kept with it.
export function beliefOf(key) {
  const { people } = belief();
  const name = nameOf(key);
  if (people[key]?.n !== name) {
    const expected = expectedGod(key);
    // The high priest of Amun has more reason than most to mean it.
    const own = beliefDice() < (key === "priest" ? OWN_WAY / 2 : OWN_WAY);
    const family = godInName(name);
    const others = [...GODS, ...EVERYWHERE, ...(family ? [family, family] : [])].filter(
      (god) => god !== expected,
    );
    const god = own ? oneOf(others) : expected;
    people[key] = { n: name, god, side: sideFor(personOf(key) || {}, god) };
  }
  return people[key];
}

const isSecret = (key) => beliefOf(key).god !== expectedGod(key);
const says = (key) => !is(personOf(key), "guarded");
const sideOf = (key) => GOD_FACETS[beliefOf(key).god].sides[beliefOf(key).side];

export function shiftFor(key, change) {
  if (isNoble(key)) {
    shiftBond(+key.slice(4), change);
  } else if (FACTION_OF[key]) {
    shiftLoyalty(FACTION_OF[key], change);
  } else {
    // The vizier and the spymaster lead nobody. What changes is whether you can believe them.
    const person = personOf(key);
    person.honest = clamp((person.honest ?? 0.5) + change * 0.01, 0, 1);
  }
}
const factionOf = (key) => state.fac[FACTION_OF[key]];

// "As Amun endures" is what people say every day. When they're frightened, they swear by their own.
export const oathOf = (god) => "As " + godName(god) + " endures, I’m telling you the truth.";
export function swears(key) {
  if (!AT_COURT.includes(key) && !isNoble(key)) {
    return "";
  }
  const own = beliefOf(key);
  if (isSecret(key)) {
    own.heard = 1;
  }
  return " " + oathOf(own.god);
}

// What somebody says about their god once they've had something to drink, or null if there is nothing to notice.
export function letsSlip(key) {
  if (!givesAway(key)) {
    return null;
  }
  beliefOf(key).heard = 1;
  return fill(TALK.slips, key);
}

/** Whether somebody prays to another god than everybody thinks, and the pharaoh hasn't been told. */
export const givesAway = (key) => isSecret(key) && !beliefOf(key).known;

/** Those at court who really pray to this god, whether they say so or not. */
export const atCourtFor = (god) => AT_COURT.filter((key) => state.pers[key] && beliefOf(key).god === god);

function fill(text, key) {
  const own = beliefOf(key);
  const name = godInName(own.n);
  const words = {
    god: godName(own.god),
    supposed: godName(expectedGod(key)),
    named: name && godName(name),
    hint: sideOf(key).hint,
    place: isNoble(key) ? CITIES[+key.slice(4)].n : "court",
    godHim: GOD_FACETS[own.god].f ? "her" : "him",
    supposedHim: GOD_FACETS[expectedGod(key)].f ? "her" : "him",
  };
  return text.replace(/\{(\w+)\}/g, (whole, word) => words[word] ?? whole);
}

// ---- Talking about it

const done = () => ({ t: TALK.enough, f: () => null });

// What the pharaoh can say about it to this person today. There's never more than one of them, so that nobody is
// questioned about their gods every season.
export function beliefOptions(key) {
  if (state.childhood || !personOf(key)) {
    return [];
  }
  const own = beliefOf(key);
  if (own.heard && !own.known) {
    return [{ t: fill(TALK.heard, key), f: () => admits(key) }];
  }
  if (!own.asked) {
    return [{ t: TALK.ask, f: () => asksThem(key) }];
  }
  return [];
}

function asksThem(key) {
  const own = beliefOf(key);
  own.asked = 1;
  const secret = isSecret(key);
  const open = secret && says(key) && !isBanned(own.god);
  if (open) {
    own.known = 1;
  }
  const named = godInName(own.n);
  const opts = [
    ...(named && named !== expectedGod(key)
      ? [
          {
            t: fill(TALK.name, key),
            f: () => ({
              mood: "calm",
              text: fill(named === own.god && open ? TALK.nameMeant : TALK.nameOnly, key),
              opts: open ? choices(key) : [done()],
            }),
          },
        ]
      : []),
    ...(open ? choices(key) : [done()]),
  ];
  return {
    mood: "calm",
    text: fill(open ? TALK.tells : TALK.claims, key),
    opts,
  };
}

function admits(key) {
  const own = beliefOf(key);
  own.known = 1;
  const wronged = wrongTo(own.god) >= HESITATES;
  return {
    mood: is(personOf(key), "timid") ? "afraid" : "hurt",
    text: fill(TALK.admits + (isBanned(own.god) ? TALK.bannedToo : wronged ? TALK.wronged : ""), key),
    opts: choices(key),
  };
}

const peaceWith = (key) => {
  beliefOf(key).peace = 1;
};

function choices(key) {
  const own = beliefOf(key);
  const facts = { key, n: own.n };
  return [
    {
      t: fill(TALK.shrine.t, key),
      sub: "Costs 2 gold",
      ok: () => state.gold >= 2 && !isBanned(own.god),
      f: () => {
        state.gold -= 2;
        peaceWith(key);
        wrongGod(own.god, -15);
        shiftFor(key, 10);
        shiftFollowers(own.god, isNoble(key) ? +key.slice(4) : 4, 6);
        doDeed("You had a shrine built for somebody else’s god", { gods: 1, mercy: 1 });
        return { mood: "pleased", text: fill(TALK.shrine.text, key) };
      },
    },
    {
      t: TALK.keep.t,
      f: () => {
        shiftFor(key, 5);
        comeBackLater("belief-kept", [2, 5], facts);
        return { mood: "pleased", text: fill(TALK.keep.text, key) };
      },
    },
    {
      t: TALK.hold.t,
      f: () => {
        own.held = 1;
        shiftFor(key, -9);
        const faction = !isNoble(key) && factionOf(key);
        if (faction) {
          faction.plot *= 0.5;
        }
        comeBackLater("belief-held", [2, 5], facts);
        return { mood: "afraid", text: fill(TALK.hold.text, key) };
      },
    },
  ].filter((option) => !option.ok || option.ok());
}

// ---- What they do about it without saying so

// Before a battle. He goes, and he says nothing, and the first order comes too late.
export function commanderHesitates() {
  if (!state.pers.general || state.childhood) {
    return false;
  }
  const own = beliefOf("general");
  if (own.peace || own.known || !isSecret("general") || wrongTo(own.god) < HESITATES) {
    return false;
  }
  own.hesitated = state.turn || 1;
  return true;
}

// Once it's over, somebody who stood near him tells the pharaoh.
export function hesitationIsHeardOf(won) {
  const own = beliefOf("general");
  comeBackSurely("belief-hesitated", 1, { n: own.n, won: won ? 1 : 0 });
}

// Whoever can see that their god has been wronged, and says so, cools a little each season. The rest keep it to themselves.
export function believersPassSeason() {
  if (state.childhood) {
    return;
  }
  const keys = [
    ...AT_COURT.filter((key) => state.pers[key]),
    ...state.cities.map((city, index) => "city" + index),
  ];
  for (const key of keys) {
    if (isNoble(key) && (state.cities[+key.slice(4)].dead || state.cities[+key.slice(4)].held)) {
      continue;
    }
    const own = beliefOf(key);
    if (own.known && !own.peace && wrongTo(own.god) >= HESITATES) {
      shiftFor(key, -0.8);
    }
  }
}

export { fill as fillBelief };
