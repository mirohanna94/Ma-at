// Living with your soldiers, for a week on a visit to their city or for a whole month. What you do there is what they
// think of you afterwards, and nobody tells you for certain what that is. The words are in camp-text.js.
import { armyStore, companiesAt, feel, feelingOf, leaderOf, shoots, THEBES } from "./companies.js";
import { leading, menArePaid, shapeAll } from "./character.js";
import { menTalkAboutTheirLeader } from "./leader-talk.js";
import { factsOf, toldToGo } from "./standoff.js";
import { CAMP, CAMP_LATER, CAMP_NOTES, CAMP_SCENES, CLUES, LEADER_ASKS } from "./camp-text.js";
import { fill, lineOf } from "./words.js";
import { mattersPassMonth } from "../matters/matters.js";
import { note, shiftLoyalty } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, newGuest, onLater } from "../rules/later.js";
import { withQuestions } from "../rules/questions.js";
import { pick, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { monthsLeft, spendMonth } from "../rules/time.js";

const BEING_THERE = { week: 3, month: 5 }; // before anything has happened
const CLEARLY = 9; // how much more one of you has to be liked before anybody could notice
const WRONG = 9; // how far out somebody who only looks can be
const WELL_KNOWN = 56;

export const canVisitCamp = (city) => companiesAt(city).length > 0 && !state.childhood;

function everybody(city, change) {
  companiesAt(city).forEach((company) => feel(company, change));
}

// Whom they'd follow, as somebody would see it who had only looked: "you", "his" or "even".
export function whomTheyFollow(city, sure) {
  const { you, his } = feelingOf(companiesAt(city));
  const lean = you - his + (sure ? 0 : (random() - 0.5) * 2 * WRONG);
  return lean > CLEARLY ? "you" : lean < -CLEARLY ? "his" : "even";
}

// Those that you've lived through at this camp don't come again until all of them have.
function nextScene(city) {
  const store = armyStore();
  const been = ((store.been ??= {})[city] ??= []);
  const list = companiesAt(city);
  const both = list.some(shoots) && list.some((company) => !shoots(company));
  const { way } = leading(city);
  const fits = Object.keys(CAMP_SCENES).filter(
    (id) => (both || !CAMP_SCENES[id].both) && !CAMP_SCENES[id].notUnder?.includes(way),
  );
  let left = fits.filter((id) => !been.includes(id));
  if (!left.length) {
    been.length = 0;
    left = fits;
  }
  const id = pick(left);
  been.push(id);
  return id;
}

// `long` is "week" or "month", and `evenings` is how many things happen.
export function visitCamp(city, long, evenings = long === "month" ? 3 : 1) {
  const leader = leaderOf(city);
  const facts = factsOf(leader);
  const say = (text) => fill(text, facts);
  const soldier = newGuest(say(CAMP.role), { f: 0 });
  const { you, his } = feelingOf(companiesAt(city));
  const how = his > you + CLEARLY ? "his" : you > WELL_KNOWN ? "known" : "stranger";
  let still = evenings;
  let talked = false;
  const askedByLeader = his > you && random() < 0.6;
  everybody(city, { you: BEING_THERE[long] });
  note(say(CAMP_NOTES[long]), "good");
  state.fac.army.seen = 0;

  const goOn = () => {
    // The first evening is when somebody comes to talk about whoever leads them, if anybody does.
    const said =
      !talked &&
      still > 0 &&
      menTalkAboutTheirLeader(city, { soldier, facts, fire: () => toldToGo(city), then: onward });
    if (said) {
      talked = true;
      still--;
      return said;
    }
    talked = true;
    if (still-- > 0) {
      const id = nextScene(city);
      return play(CAMP_SCENES[id]);
    }
    if (askedByLeader && still === -1) {
      return leaderSpeaks();
    }
    return goodbye();
  };
  const onward = (scene) => ({ ...scene, opts: [{ t: still > 0 ? CAMP.next : CAMP.leave, f: goOn }] });

  function play(scene) {
    return withQuestions({
      who: soldier,
      mood: scene.mood,
      text: say(scene.open ?? scene.text),
      asks: (scene.asks || []).map(ask),
      opts: scene.opts.map(option),
    });
  }

  function ask({ t, who, text, clue, ...lines }) {
    const answer = clue ? clue[whomTheyFollow(city)] : (text ?? lineOf(leader.person, lines));
    const herPharaoh = clue && state.king.f;
    return {
      t: say(t),
      ...(who ? { who: leader.who } : {}),
      mood: "calm",
      text: say(herPharaoh ? forAWoman(answer) : answer),
    };
  }

  function option(given) {
    const { gold = 0, grain = 0, stone = 0 } = given;
    return {
      t: say(given.t),
      unlike: given.unlike,
      tags: given.deed?.[1],
      ...(given.sub ? { sub: given.sub } : {}),
      ok: () => state.gold >= gold && state.grain >= grain && state.stone >= stone,
      f: () => {
        state.gold -= gold;
        state.grain -= grain;
        state.stone -= stone;
        everybody(city, { you: Math.round((given.you ?? 0) * 0.75), his: given.his });
        shapeAll(city, given.nature);
        if (given.pays) {
          menArePaid(city);
        }
        if (given.skill) {
          companiesAt(city).forEach((company) => (company.q = Math.min(1, company.q + given.skill)));
        }
        if (given.remember) {
          companiesAt(city).forEach((company) => (company.shared = given.remember));
        }
        if (given.deed) {
          doDeed(...given.deed);
        }
        if (given.later) {
          const [name, months] = given.later;
          comeBackLater(name, months, { city, from: state.turn });
        }
        const answer = { who: soldier, mood: given.mood ?? "calm", text: say(given.text) };
        return given.then
          ? { ...answer, opts: [{ t: CAMP.next, f: () => play(given.then) }] }
          : onward(answer);
      },
    };
  }

  function leaderSpeaks() {
    const { opts, ...lines } = LEADER_ASKS;
    return {
      who: leader.who,
      mood: "calm",
      text: say(lineOf(leader.person, lines)),
      opts: opts.map(({ t, text, bond, ...change }) => ({
        t,
        f: () => {
          everybody(city, change);
          if (leader.who === "general") {
            shiftLoyalty("army", bond);
          } else {
            const place = state.cities[city];
            place.bond = Math.max(0, Math.min(100, place.bond + bond));
          }
          return {
            mood: bond > 0 ? "pleased" : "calm",
            text: say(text),
            opts: [{ t: CAMP.leave, f: goodbye }],
          };
        },
      })),
    };
  }

  function goodbye() {
    return {
      who: city === THEBES ? "vizier" : "scribe",
      mood: "calm",
      text: say(pick(CLUES[whomTheyFollow(city)])),
      opts: [{ t: CLUES.answer, f: () => null }],
    };
  }

  const arrived = (line, change) => {
    everybody(city, change);
    return { mood: "calm", text: say(line), opts: [{ t: CAMP.next, f: goOn }] };
  };
  return {
    who: soldier,
    mood: how === "stranger" ? "afraid" : "calm",
    text: say(CAMP.arrive[how]),
    opts: [
      { t: CAMP.go.mat, f: () => arrived(CAMP.matSays, { you: 3 }) },
      { t: CAMP.go.tent, f: () => arrived(CAMP.tentSays, { you: 0, his: 2 }) },
    ],
  };
}

const forAWoman = (text) =>
  text.replace(
    /\b(He|he|him|his)\b(?!\w)/g,
    (word) => ({ He: "She", he: "she", him: "her", his: "her" })[word],
  );

// As one of the places to go in a city. It can take all of the weeks that are left.
export function campInTheCity(city, { weeksLeft, takeAll }) {
  const soldier = newGuest(fill(CAMP.role, factsOf(leaderOf(city))), { f: 0 });
  if (weeksLeft < 2) {
    return visitCamp(city, "week");
  }
  return {
    who: soldier,
    mood: "calm",
    text: "The camp’s this way, Pharaoh, past the last of the houses. How long will you be staying with us? I’m only asking because of the bread.",
    opts: [
      {
        t: CAMP.all,
        sub: CAMP.allSub,
        f: () => {
          takeAll();
          return visitCamp(city, "month", weeksLeft);
        },
      },
      { t: CAMP.some, f: () => visitCamp(city, "week") },
    ],
  };
}

// Whether there's time to live with those at Thebes, from the stone of the army or from the commander.
export const monthWithSoldiers = () => canVisitCamp(THEBES) && monthsLeft() > 0;
export function liveWithSoldiers() {
  spendMonth();
  mattersPassMonth();
  return visitCamp(THEBES, "month");
}

// ---- What comes back ----

const inCamp = (city) => companiesAt(city).length > 0;
const end = ({ t, text }, does, mood = "pleased") => ({
  t,
  f: () => {
    does?.();
    return { mood, text };
  },
});
const calmly = (asks) => asks.map((one) => ({ mood: "calm", ...one }));

onLater({
  "wedding-in-the-camp"({ city, from }) {
    if (!inCamp(city)) {
      return null;
    }
    const { role, kept, broken, asks, eat, sorry, war } = CAMP_LATER.wedding;
    const wentAway = companiesAt(city).some((company) => company.abroad >= from);
    const who = newGuest(role, { f: 0, old: 1 });
    return wentAway
      ? {
          who,
          mood: "hurt",
          text: broken,
          opts: [
            end(sorry, () => {
              everybody(city, { you: 2 });
              doDeed("You said sorry to a soldier for a broken promise", { truth: 2 });
            }),
            end(war, () => everybody(city, { you: -4 }), "hurt"),
          ],
        }
      : withQuestions({
          who,
          mood: "pleased",
          text: kept,
          asks: calmly(asks),
          opts: [end(eat, () => everybody(city, { you: 3 }))],
        });
  },

  "boy-who-ran-comes-back"({ city }) {
    if (!inCamp(city)) {
      return null;
    }
    const { role, back, asks, both, brother, gone, goneOpts } = CAMP_LATER.boy;
    if (random() < 0.25) {
      return {
        who: newGuest(fill(CAMP.role, factsOf(leaderOf(city))), { f: 0 }),
        mood: "calm",
        text: gone,
        opts: goneOpts.map(({ you, ...one }) => end(one, () => everybody(city, { you }), "calm")),
      };
    }
    return withQuestions({
      who: newGuest(role, { f: 0, young: 1 }),
      mood: "hurt",
      text: back,
      asks: calmly(asks),
      opts: [
        end(both, () => everybody(city, { you: 3 })),
        end(brother, () => {
          everybody(city, { you: 4 });
          doDeed("You sent a boy home until he was old enough to be a soldier", { kin: 1, mercy: 1 });
        }),
      ],
    });
  },

  "light-sacks"({ city }) {
    const { open, asks, pay, keep } = CAMP_LATER.sacks;
    return withQuestions({
      who: "vizier",
      mood: "calm",
      text: open,
      asks: calmly(asks),
      opts: [
        end(
          pay,
          () => {
            everybody(city, { you: 5 });
            doDeed("You made a thief carry back what he had stolen", { justice: 2, mercy: 1 });
          },
          "calm",
        ),
        end(
          keep,
          () => {
            state.grain += 3;
            note(
              "A clerk who’d been stealing grain wrote down how the others do it. 3 grain came back to the stores.",
              "good",
            );
          },
          "calm",
        ),
      ],
    });
  },

  "man-with-one-hand"({ city }) {
    if (!inCamp(city)) {
      return null;
    }
    const lines = CAMP_LATER.hand;
    const { role, open, asks, hear, thanks } = lines;
    return withQuestions({
      who: newGuest(role, { f: 0 }),
      mood: "pleased",
      text: open,
      asks: calmly(asks),
      opts: [
        {
          t: hear.t,
          // He lives among them, so he's right.
          f: () => ({
            mood: "calm",
            text: fill(lines[whomTheyFollow(city, true)], factsOf(leaderOf(city))),
            opts: [end(thanks, () => comeBackLater("man-with-one-hand-again", [8, 12], { city }))],
          }),
        },
      ],
    });
  },

  "man-with-one-hand-again"({ city }) {
    if (!inCamp(city)) {
      return null;
    }
    const lines = CAMP_LATER.hand;
    return {
      who: newGuest(lines.role, { f: 0 }),
      mood: "calm",
      text:
        "You asked me to come back when I’d heard more, Pharaoh. " +
        fill(lines[whomTheyFollow(city, true)], factsOf(leaderOf(city))),
      opts: [end(lines.thanks, null, "calm")],
    };
  },

  "mother-of-the-singer"({ city }) {
    const { role, open, asks, drink, stay } = CAMP_LATER.mother;
    return withQuestions({
      who: newGuest(role, { f: 1, old: 1 }),
      mood: "calm",
      text: open,
      asks: calmly(asks),
      opts: [
        end(drink, () => everybody(city, { you: 4 })),
        end(stay, () => everybody(city, { you: 3 }), "calm"),
      ],
    });
  },
});
