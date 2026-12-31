// The chief comes to talk before the fighting. He may be lying about what he wants, and the scouts saw what they saw.
import { note, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { peopleJoin } from "../rules/deaths.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, guestPerson, newGuest } from "../rules/later.js";
import { deedPullsKing } from "../rules/nature.js";
import { pick, random } from "../rules/random.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { clamp } from "../lib/maths.js";
import {
  ENEMIES,
  enemyName,
  fill,
  makeChief,
  march,
  rememberWrong,
  whatHeClaims,
  wordsFor,
} from "./enemies.js";
import { asked, byNature, order, queueMarch, speak } from "./scene.js";
import { ANSWERS, CHIEF_ARRIVES, CHILDREN, IF_I_REFUSE, NEWS, SWEAR, UNEASY } from "./talks-text.js";
import { holdCouncil } from "./warning.js";
import { CITIES } from "../text/cities.js";

// The march is finished, one way or another: "gone", "settled", "won" or "held".
export function endMarch(how) {
  march().over = how;
  state.lastMarch = state.turn;
}

// The names that a story needs when it is told months later, whoever is marching by then.
export function factsOfMarch(more = {}) {
  const { chief, city } = march();
  const guest = newGuest(chief.r);
  Object.assign(guestPerson(guest), { n: chief.n, r: chief.r, look: chief.look });
  return { guest, place: city, city: CITIES[city].n, chief: chief.n, foe: enemyName(), ...more };
}

export const grainPrice = () => march().n * 3;
export const goldPrice = () => march().n * 2;

export function giveThemLand(people) {
  peopleJoin(people);
  state.cities[march().city].folk = clamp(state.cities[march().city].folk - 3, 0, 100);
  shiftLoyalty("priests", -3);
  doDeed(fill("You gave {foe} land near {city}"), { mercy: 2, bread: 1, old: -1 });
  state.cities[march().city].settlers = 1;
  endMarch("settled");
  note(fill(NEWS.settled), "good");
  comeBackLater("settlers-first-harvest", 3, factsOfMarch());
}

function goneHome(paid) {
  endMarch("gone");
  note(fill(NEWS.gone), "good");
  if (paid === "gold") {
    state.easyMark = state.turn;
    comeBackLater("heard-that-you-pay", [2, 4], factsOfMarch());
  }
}

export function pay(kind) {
  const honest = march().why === "hunger" || (march().why === "gold" && kind === "gold");
  const price = kind === "gold" ? goldPrice() : grainPrice();
  state[kind] -= price;
  shiftLoyalty("army", kind === "gold" ? -6 : -2);
  if (march().why === "hunger") {
    doDeed(fill("You fed {foe} before anybody was hurt"), { bread: 1, mercy: 2 });
  } else {
    deedPullsKing("paysThemOff");
  }
  if (honest || march().why === "grudge") {
    goneHome(march().why === "gold" ? kind : "");
  } else {
    // He took it, and he'll be back. Everybody thinks that it's over.
    note(fill(NEWS.gone), "good");
    Object.assign(march(), { paid: kind, plan: null, quiet: "returned" });
  }
}

function settle() {
  if (march().why === "hunger") {
    giveThemLand(200);
  } else {
    note(fill(NEWS.settled), "good");
    Object.assign(march(), { plan: null, quiet: "within" });
  }
}

function seizeChief() {
  const old = march().chief;
  recordDeed("lie");
  doDeed(fill("You seized {chief}, who had come to talk"), { truth: -3, mercy: -1 });
  note(fill(NEWS.seized), "bad");
  const angrier = random() < (is(old, "gentle") ? 0.8 : 0.4);
  const others = ENEMIES[march().foe].names.filter((name) => name !== old.n);
  Object.assign(march(), {
    n: clamp(march().n + (angrier ? 1 : -1), 1, 5),
    chief: makeChief(march().foe, others, "Brother of " + old.n),
    brother: { old: old.n, angrier: angrier ? 1 : 0 },
    counted: 0,
  });
}

export function chiefArrives() {
  const claim = whatHeClaims();
  const { chief, why, killed } = march();
  march().envoy = 2;
  const words = (lines) => wordsFor(lines, claim);
  const promise =
    why === "grudge" ? SWEAR.grudge : byNature(chief, why === "gold" ? SWEAR.false : SWEAR.honest);
  const angry = why === "grudge";
  const can = (kind, price) => () => state[kind] >= price();
  const offer = (name, does, sub, ok) =>
    order({ t: ANSWERS[name].t, unlike: ANSWERS[name].unlike, sub }, does, {
      ok,
      says: words(ANSWERS[name]),
      mood: angry ? "angry" : why === "hunger" ? "hurt" : "pleased",
    });
  const unmoved = () => {};
  const refuse = order(ANSWERS.refuse, unmoved, {
    says: words(ANSWERS.refuse),
    mood: why === "hunger" ? "hurt" : "angry",
  });
  queueMarch(
    speak("chief", angry ? "angry" : claim === "hunger" ? "hurt" : "calm", CHIEF_ARRIVES[claim], {
      asks: [
        asked(CHILDREN, words(CHILDREN), { mood: why === "hunger" ? "hurt" : "calm" }),
        asked(IF_I_REFUSE, words(IF_I_REFUSE), { mood: angry ? "angry" : "calm" }),
        asked(SWEAR, promise),
      ],
      opts: [
        order(ANSWERS.terms, () => ({
          mood: angry ? "angry" : "calm",
          text: words(ANSWERS.terms),
          opts: [
            // Somebody with a dead brother isn't looking for bread or a field, and the offer costs nothing.
            offer(
              "grain",
              angry ? unmoved : () => void pay("grain"),
              "Costs " + grainPrice() + " grain" + (angry ? ", if he takes it" : ""),
              can("grain", grainPrice),
            ),
            offer(
              "gold",
              killed ? unmoved : () => void pay("gold"),
              "Costs " + goldPrice() + " gold" + (killed ? ", if he takes it" : ""),
              can("gold", goldPrice),
            ),
            offer("land", angry ? unmoved : () => void settle()),
            refuse,
          ],
        })),
        refuse,
        order(ANSWERS.seize, () => void seizeChief(), { mood: "angry" }),
      ],
    }),
  );
}

export function brotherTakesOver() {
  const { old, angrier } = march().brother;
  march().brother = null;
  const result = fill(angrier ? NEWS.angrier : NEWS.fewer);
  queueMarch(
    speak("eyes", "calm", NEWS.brother, {
      more: { old, result },
      opts: [{ t: pick(["Then we’ll be ready for him.", "Tell the commander."]), f: () => null }],
    }),
  );
}

// Senu has seen that they aren't doing what they promised.
export function somethingIsWrong() {
  const { quiet, paid } = march();
  march().warnedAgain = 1;
  const { ready, trust } = UNEASY;
  queueMarch(
    speak("eyes", "afraid", UNEASY[quiet], {
      more: { paid },
      opts: [
        order(ready, () => {
          march().quiet = quiet === "within" ? "within" : "";
          holdCouncil();
        }),
        order(trust, null, { mood: "hurt" }),
      ],
    }),
  );
}
