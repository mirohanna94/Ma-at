// The years before the reign, when the player is the pharaoh's son and learns how the game works. They are played on a
// state of their own, which is never saved and is thrown away when the reign begins. Only what is in `state.childhood`
// goes along: the boy's name, how his answers shaped him, and whether he liked Memphis.
import { clamp } from "../lib/maths.js";
import { makeKing } from "./king.js";
import { newGame } from "./new-game.js";
import { rollTraits } from "./random.js";
import { state } from "./state.js";
import { FATHER, MOTHER } from "../text/childhood.js";

const YEARS_BEFORE = 11; // he is seven at the start and eighteen when he is crowned

export function beginChildhood() {
  newGame();
  const { n: name } = state.king;
  Object.assign(state, {
    q: [],
    kids: [],
    kin: [],
    flood: "fair",
    next: "fair",
    aud: 0,
    audM: 0,
    barge: 0,
    at: Object.fromEntries(Object.keys(state.at).map((place) => [place, 0])), // everybody is waiting to be told
    childhood: {
      n: name,
      age: 18 - YEARS_BEFORE,
      lean: [0, 0, 0, 0, 0],
      knows: {},
      shown: [],
      next: "",
      hint: "",
    },
  });
  state.king = { ...makeKing(FATHER, false, [1, 1, 1, 1, 1], 46, "heir"), left: 999 };
}

// What the new reign needs to know about the boy.
export function grownUp() {
  const { n: name, lean, knows } = state.childhood;
  return {
    name,
    knows,
    traits: rollTraits().map((trait, index) => clamp(trait + Math.sign(lean[index]), 0, 3)),
  };
}

export function growTo(age) {
  state.year += age - state.childhood.age;
  state.childhood.age = age;
}

export function leanTowards(...pulls) {
  pulls.forEach((pull, trait) => (state.childhood.lean[trait] += pull));
}

// Nothing happens by itself while he is learning: no visitors, no news except about the river and the grain.
export function keepSeasonQuiet() {
  state.q = [];
  state.wantBuild = 0;
  state.aud = state.audM = 0;
  state.barge = 0;
  state.log = state.log.filter((entry) => /^The harvest came to/.test(entry.t));
}

const FACES = {
  father: {
    n: FATHER,
    r: "Your father, the pharaoh",
    look: { hat: "nemes", skin: "#a8683c", robe: "#f3ead3", old: 1 },
  },
  queen: {
    n: MOTHER,
    r: "Your mother",
    look: { hat: "queen", skin: "#c08a55", dark: "#a06d3e", robe: "#f3ead3", old: 1 },
  },
  mason: {
    n: "Kha",
    r: "Learning to cut stone",
    look: { hat: "lock", skin: "#a8683c", dark: "#8f5630", robe: "#c98f55", bare: 1, young: 1 },
  },
};

export function childhoodPerson(who) {
  if (!state.childhood) {
    return null;
  }
  // He takes the headdress off at home, when he's ill.
  if (who === "father" && state.childhood.age >= 17) {
    return { ...FACES.father, look: { ...FACES.father.look, hat: "short", grey: 1 } };
  }
  return FACES[who] || null;
}
