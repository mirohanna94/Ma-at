// Telling somebody to go who has soldiers under them. They may answer that half of your army is going too, and then the men
// decide: by how long that person has fed and led them, and by whether you've ever been there. The player isn't told which
// way it will go, before or after. What comes back in later months is in exile.js, and the words are in standoff-text.js.
import {
  armyStore,
  companiesAt,
  feel,
  feelingOf,
  isStanding,
  leaderOf,
  menIn,
  NEW_LEADER,
  soldiersGuildAt,
  THEBES,
} from "./companies.js";
import { citiesWithSoldiers, sendCompany } from "./army-season.js";
import { characterOf, paidLately } from "./character.js";
import { gladToBeRid, leadersAreFiredBy, menHate, willBeMissed } from "./leader-talk.js";
import { exileBegins, menCameHome } from "./exile.js";
import {
  ALONE,
  CHAINED,
  DEFIES,
  KILLED,
  SPLIT,
  STANDOFF_NOTES,
  SUCCEEDED,
  THREAT,
  WAITING,
} from "./standoff-text.js";
import { fill, lineOf, nameOfCity, partInWords, withCapitals } from "./words.js";
import { MEMORIES } from "./camp-text.js";
import { armyStrength, callBattle } from "../rules/battle.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { peopleDie } from "../rules/deaths.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, newGuest } from "../rules/later.js";
import { withQuestions } from "../rules/questions.js";
import { deedPullsKing } from "../rules/nature.js";
import { random } from "../rules/random.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";

const FEW = 0.2; // if fewer than this would go, nobody does, because nobody wants to be the only one
const NEARLY_ALL = 0.92;
const ADORED = 60; // what men have to think of you before they'd kill somebody for your sake
const LUCK = 14;
const EVEN_SPREAD = 90; // how far apart the two of you have to be before the choice is easy
const ENOUGH = "Then let’s talk about who comes next.";

// Where each of them would go, by the city that they led.
const NEAREST = { ele: "kush", edf: "kush", wst: "kush", abd: "kush", bub: "coast", mem: "coast" };
const foeFor = (city) => NEAREST[state.cities[city].id] ?? "libya";

// The words for whoever it is. The general is always spoken of as a man, as everywhere else.
export function factsOf(leader, more = {}) {
  const her = !!leader.f;
  return withCapitals({
    leader: leader.n,
    city: nameOfCity(leader.city),
    he: her ? "she" : "he",
    him: her ? "her" : "him",
    his: her ? "her" : "his",
    himself: her ? "herself" : "himself",
    ...more,
  });
}

export const commandsSoldiers = (who) => {
  const city = who === "general" ? THEBES : +who.slice(5);
  return companiesAt(city).length > 0;
};

// The part of each company that would leave with somebody. `for you` is anything done at the last moment.
function whoWouldGo(list, forYou = 0) {
  return list.map((company) => {
    const kind = characterOf([company]);
    const gold = kind === "paid" ? (paidLately(company) ? 10 : -6) : 0; // they look at who paid them last
    const lean = company.you + forYou + gold - company.his + (random() - 0.5) * 2 * LUCK;
    const together = kind === "brothers" ? 1.5 : 1; // men who look after each other go, or stay, together
    return { company, share: Math.max(0, Math.min(1, 0.5 - (lean / EVEN_SPREAD) * together)) };
  });
}

function decide(list, forYou) {
  const each = whoWouldGo(list, forYou);
  const total = menIn(list);
  const share = each.reduce((sum, { company, share: part }) => sum + company.men * part, 0) / total;
  if (share < FEW) {
    return { how: feelingOf(list).you >= ADORED ? "killed" : "alone" };
  }
  return { how: share > NEARLY_ALL ? "all" : "split", each };
}

// They take them out of your army. What is left of a company stays together, under whoever comes next.
function theyLeave(leader, each, everybody) {
  const store = armyStore();
  const kinds = {};
  let gone = 0;
  let skill = 0;
  for (const { company, share } of each) {
    let going = Math.round(company.men * (everybody ? 1 : share));
    if (company.men - going < 25) {
      going = company.men; // the last few don't stay behind alone
    }
    company.men -= going;
    gone += going;
    kinds[company.kind] = (kinds[company.kind] || 0) + going;
    skill += going * (company.fights ? 1 : 0.8);
  }
  store.companies = store.companies.filter(({ men }) => men > 0);
  exileBegins(leader, { gone, kinds, skill: skill / (gone || 1), foe: foeFor(leader.city) });
  return gone;
}

// `leaves` says how the place is emptied and who is asked to fill it: { replace(), next() }. Next gives a scene or nothing.
// `away` is true when the person is at your court and the men are not.
export function theyDefyYou({ who, fate = "exile", leaves, away = false }) {
  const city = who === "general" ? THEBES : +who.slice(5);
  const leader = leaderOf(city);
  const list = companiesAt(city);
  const facts = factsOf(leader);
  const say = (text, more = {}) => fill(text, { ...facts, ...withCapitals(more) });
  const { asks } = DEFIES;
  const foe = foeFor(city);
  const watcher = away || city === THEBES ? "vizier" : "scribe"; // whoever is standing beside you
  const nature = lineOf(leader.person, DEFIES);

  // Somebody who tells you how it went: a soldier, whose name you may not know.
  const soldier = () => newGuest(say("Soldier at {city}"), { f: 0 });
  const answer = (mood, text, opts, more = {}) => ({
    mood,
    text: say(text),
    ...(opts ? { opts } : {}),
    ...more,
  });
  const emptied = (sorry = true) => {
    const afterwards = willBeMissed(city);
    leaves.replace();
    companiesAt(city).forEach((company) => {
      company.his = NEW_LEADER;
      company.led = leaderOf(city).n;
    });
    afterwards(sorry);
  };
  // Whatever is said last, the empty place is talked about after it.
  const then = (scene) => ({
    ...scene,
    opts: [{ t: ENOUGH, f: () => leaves.next() }],
  });

  function wait(text, forYou) {
    return {
      who: watcher,
      mood: "afraid",
      text: say(text),
      opts: [{ t: WAITING.wait, f: () => itIsDecided(forYou) }],
    };
  }

  function itIsDecided(forYou) {
    const { how, each } = decide(list, forYou);
    if (how === "killed") {
      return killedByYourMen();
    }
    if (how === "alone") {
      emptied();
      leaves.alone?.();
      note(say(STANDOFF_NOTES.alone), "odd");
      list.forEach((company) => feel(company, { you: 4 }));
      const teller = soldier();
      return withQuestions({
        who: teller,
        ...answer("calm", ALONE.open),
        asks: ALONE.asks.map((ask) => ({ mood: "calm", t: say(ask.t), text: say(ask.text) })),
        opts: [ALONE.stay, ALONE.enough].map((option) => ({
          t: option.t,
          f: () => then({ who: teller, ...answer("calm", option.text) }),
        })),
      });
    }
    return someHaveGone(each, how === "all");
  }

  function killedByYourMen() {
    emptied(false);
    recordDeed("kill");
    shiftLoyalty("army", 6);
    note(say(STANDOFF_NOTES.killed), "odd");
    list.forEach((company) => feel(company, { you: 6 }));
    comeBackLater("child-of-the-traitor", [3, 6], { leader: leader.n, f: leader.f ? 1 : 0 });
    const teller = soldier();
    const memory = MEMORIES[list.find((company) => company.shared)?.shared] ?? MEMORIES.any;
    const { right, sorry, bury } = KILLED;
    const ending = (option, mood, does, more) => ({
      t: say(option.t),
      ...(option.sub ? { sub: option.sub } : {}),
      ...more,
      f: () => {
        does();
        return then({ who: teller, ...answer(mood, option.text) });
      },
    });
    return withQuestions({
      who: teller,
      mood: "hurt",
      text: say(KILLED.open, { memory }),
      asks: KILLED.asks.map((ask) => ({ mood: "hurt", t: say(ask.t), text: say(ask.text) })),
      opts: [
        ending(right, "calm", () => {
          list.forEach((company) => feel(company, { you: 8 }));
          doDeed("You stood by the soldiers who had killed a traitor", { soldiers: 2, mercy: -1 });
        }),
        ending(sorry, "hurt", () => {
          list.forEach((company) => feel(company, { you: -6 }));
          doDeed("You told your soldiers that you had never asked for a death", { truth: 2, mercy: 1 });
        }),
        ending(
          bury,
          "hurt",
          () => {
            state.gold -= 1;
            doDeed("You buried a traitor as if he had been faithful", { mercy: 2, gods: 1 });
          },
          { ok: () => state.gold >= 1 },
        ),
      ],
    });
  }

  function someHaveGone(each, everybody) {
    const before = menIn(list);
    const gone = theyLeave(leader, each, everybody);
    const part = partInWords(gone, before);
    emptied();
    shiftLoyalty("army", -8);
    const left = companiesAt(city);
    const stayed = menIn(left);
    note(say(STANDOFF_NOTES.split, { part }), "bad");
    const teller = stayed ? soldier() : watcher;
    const [why, where] = SPLIT.asks;
    return withQuestions({
      who: teller,
      mood: "hurt",
      text: say(stayed ? SPLIT.open : SPLIT.all, { part }),
      asks: [
        { t: say(why.t), mood: "hurt", text: say(why.text) },
        { t: where.t, mood: "calm", text: where[foe] },
      ],
      opts: [
        {
          t: SPLIT.let.t,
          unlike: "very harsh",
          f: () => {
            theyAreSeenToLeave();
            left.forEach((company) => feel(company, { you: 6 }));
            doDeed("You let soldiers go who had left you, and didn’t send anybody after them", {
              mercy: 2,
              soldiers: 1,
            });
            return then({ who: teller, ...answer("calm", SPLIT.let.text) });
          },
        },
        {
          t: SPLIT.pardon.t,
          unlike: "very harsh",
          f: () => {
            theyAreSeenToLeave();
            armyStore().left.pardon = 1;
            doDeed("You forgave any soldier who would come home", { mercy: 2 });
            return then({ who: teller, ...answer("calm", SPLIT.pardon.text) });
          },
        },
        ...(stayed || companiesAt(THEBES).length || state.at.barracks
          ? [{ t: SPLIT.chase.t, sub: SPLIT.chase.sub, f: () => goAfterThem(gone) }]
          : []),
      ],
    });
  }

  function theyAreSeenToLeave() {
    const { text, ask, answer: said, end } = SPLIT.sang;
    queueScene(
      withQuestions({
        who: "vizier",
        look: { camp: city },
        ...answer("hurt", text),
        asks: [{ t: ask, mood: "hurt", text: said }],
        opts: [{ t: end, f: () => null }],
      }),
    );
  }

  function goAfterThem(gone) {
    const ours = [...new Set([...companiesAt(city), ...companiesAt(THEBES)])];
    callBattle({
      who: watcher,
      me: armyStrength(undefined, ours),
      foe: Math.max(1, Math.min(5, Math.round(1 + (gone / 100) * 0.7))),
      companies: ours,
      place: "a bend in the river",
      text: say(SPLIT.battle),
      done: (won, dead) => {
        peopleDie(won ? 10 : 30, state.at.barracks ? "barracks" : null);
        ours.forEach((company) => feel(company, { you: -8 }));
        doDeed("You sent your soldiers to fight men who had been their friends", { mercy: -2, soldiers: -1 });
        if (!won) {
          queueScene({ who: watcher, mood: "hurt", text: say(SPLIT.beaten) });
          return;
        }
        const back = Math.max(20, Math.round(gone * 0.6) - Math.round(dead / 2));
        menCameHome(back, city);
        delete armyStore().left;
        const [forgive, elsewhere] = SPLIT.caughtOpts;
        queueScene({
          who: watcher,
          mood: "hurt",
          text: say(SPLIT.caught),
          opts: [
            { t: forgive[0], f: () => answer("calm", forgive[1]) },
            {
              t: elsewhere[0],
              f: () => {
                const other = otherPlace(city);
                companiesAt(city)
                  .filter((company) => company.back)
                  .forEach((company) => sendCompany(company, other));
                return answer("calm", elsewhere[1]);
              },
            },
          ],
        });
      },
    });
    return leaves.next();
  }

  function chains() {
    const { you, his } = feelingOf(list);
    doDeed(say("You had {leader} put in chains"), { justice: -1, mercy: -1 });
    if (his > you + 4) {
      const each = list.map((company) => ({ company, share: 1 }));
      theyLeave(leader, each, true);
      emptied();
      shiftLoyalty("army", -12);
      note(say(STANDOFF_NOTES.split, { part: "all of" }), "bad");
      const [t, text] = CHAINED.freedAnswer;
      return {
        who: watcher,
        mood: "afraid",
        text: say(CHAINED.freed),
        opts: [{ t, f: () => then({ who: watcher, ...answer("hurt", text) }) }],
      };
    }
    list.forEach((company) => feel(company, { you: -6 }));
    note(say(STANDOFF_NOTES.chained), "odd");
    const end = ([t, text], does, unlike) => ({
      t: say(t),
      unlike,
      f: () => {
        does?.();
        emptied();
        return then({ who: watcher, ...answer("calm", text) });
      },
    });
    return {
      who: watcher,
      mood: "calm",
      text: say(CHAINED.held),
      opts: [
        end(CHAINED.heldOpts.exile),
        end(
          CHAINED.heldOpts.kill,
          () => {
            recordDeed("kill");
            list.forEach((company) => feel(company, { you: -8 }));
            doDeed(say("You had {leader} put to death"), { mercy: -3, justice: 1 });
          },
          "gentle",
        ),
      ],
    };
  }

  if (menHate(city)) {
    return gladToBeRid({ city, facts, fate, soldier: soldier(), emptied, then });
  }
  // Words from somebody they know are worth something, and from a stranger they aren't.
  const yourWords = feelingOf(list).you >= ADORED ? 12 : -4;
  return withQuestions({
    who,
    mood: "angry",
    text: `${DEFIES.first[fate]} ${say(nature)}`,
    asks: [
      { t: asks.mine.t, mood: "angry", text: say(asks.mine.any) },
      { t: asks.where.t, mood: "calm", text: asks.where[foe] },
    ],
    opts: [
      { t: DEFIES.ask.t, f: () => wait(away ? WAITING.away : WAITING.here, 0) },
      {
        ...(away ? DEFIES.selfAway : DEFIES.self),
        f: () => {
          deedPullsKing("facesThem");
          return wait(away ? WAITING.away : WAITING.selfHere, away ? yourWords / 2 : yourWords);
        },
      },
      {
        ...DEFIES.chains,
        f: () => ({
          who: watcher,
          mood: "afraid",
          text: say(WAITING.chains),
          opts: [{ t: WAITING.wait, f: chains }],
        }),
      },
      {
        ...DEFIES.back,
        f: () => {
          list.forEach((company) => feel(company, { his: 10, you: -6 }));
          shiftLoyalty("gov", -4);
          deedPullsKing("backsDown");
          armyStore().dared = { ...armyStore().dared, [city]: state.turn };
          note(say(STANDOFF_NOTES.backed), "bad");
          return { who, ...answer("pleased", DEFIES.backed) };
        },
      },
    ],
  });
}

// ---- Before it comes to that: somebody notices how many soldiers they have ----

const TIRED_OF_YOU = 48; // what they think of the pharaoh, below which they begin to count
const MANY = 180; // men
const NOT_AGAIN = 6; // seasons
const SAYS_SO = 0.6;
const GOLD = 4;

// Somewhere else for them to be: Thebes, or from there a city with a guild of its own.
function otherPlace(city) {
  if (city !== THEBES) {
    return THEBES;
  }
  const others = state.cities
    .map((place, index) => index)
    .filter((index) => index !== THEBES && isStanding(index));
  return others.find((index) => soldiersGuildAt(index)) ?? others[0];
}

const thinksOfYou = (who) => (who === "general" ? state.fac.army.L : state.cities[+who.slice(5)].bond);

// Once a season, at most one of them.
export function leadersCountTheirMen() {
  if (!state.armies || state.childhood || (state.away && state.away.king) || state.q.length > 2) {
    return;
  }
  const { dared = {} } = armyStore();
  for (const city of citiesWithSoldiers()) {
    const { who, person } = leaderOf(city);
    const here = companiesAt(city);
    const { you, his } = feelingOf(here);
    const bold = is(person, "brave") || is(person, "grasping") || is(person, "harsh");
    if (
      menIn(here) >= MANY &&
      his > Math.max(30, you - 12) &&
      thinksOfYou(who) < TIRED_OF_YOU &&
      bold &&
      !(state.turn < (dared[city] ?? -99) + NOT_AGAIN) &&
      !(who === "general" && state.away) &&
      random() < SAYS_SO
    ) {
      queueScene(theyThreatenYou(city));
      return;
    }
  }
}

export function theyThreatenYou(city) {
  const leader = leaderOf(city);
  const { who, person } = leader;
  const kind = who === "general" ? "general" : "noble";
  const other = otherPlace(city);
  const facts = factsOf(leader, { other: nameOfCity(other) });
  const say = (text) => fill(text, facts);
  const list = companiesAt(city);
  armyStore().dared = { ...armyStore().dared, [city]: state.turn };
  note(say(STANDOFF_NOTES.threat), "odd");
  const { give, move, no, finish } = THREAT;
  const [giveT, giveSub] = give[kind];
  const cools = (change) => (who === "general" ? shiftLoyalty("army", change) : addBondTo(city, change));
  return {
    ...withQuestions({
      who,
      mood: "calm",
      text: say(THREAT[kind]),
      asks: THREAT.asks.map(({ t, ...lines }) => ({ t, mood: "calm", text: say(lineOf(person, lines)) })),
      opts: [
        {
          t: say(giveT),
          sub: giveSub,
          ok: () => kind === "noble" || state.gold >= GOLD,
          f: () => {
            if (kind === "noble") {
              state.cities[city].free = 1;
            } else {
              state.gold -= GOLD;
            }
            cools(14);
            list.forEach((company) => feel(company, { his: 5 }));
            return { mood: "pleased", text: say(give.text) };
          },
        },
        {
          t: say(move.t),
          sub: move.sub,
          f: () => {
            const { you, his } = feelingOf(list);
            const refuse = his > you + 6;
            cools(-8);
            if (!refuse) {
              list.forEach((company) => sendCompany(company, other));
            }
            return {
              who: "vizier",
              mood: refuse ? "afraid" : "calm",
              text: say(refuse ? move.refuse : move.go),
            };
          },
        },
        {
          t: no.t,
          f: () => {
            cools(-6);
            return { mood: "calm", text: say(no.text) };
          },
        },
        {
          t: finish.t,
          sub: say(finish.sub),
          f: () => theyDefyYou({ who, leaves: placeOf(who), away: kind === "noble" }),
        },
      ],
    }),
  };
}

function addBondTo(city, change) {
  const place = state.cities[city];
  place.bond = Math.max(0, Math.min(100, place.bond + change));
}

// The vizier's news, for a pharaoh who isn't in the city to meet whoever it is.
export function somebodyElseLeads(city) {
  return {
    who: "vizier",
    mood: "calm",
    text: fill(SUCCEEDED.text, factsOf(leaderOf(city))),
    opts: [{ t: SUCCEEDED.answer, f: () => null }],
  };
}

// How a place is emptied belongs to src/rules/characters.js. It puts itself here, so that the two files don't need each other.
let placeOf;
export const placesAreEmptiedBy = (how) => {
  placeOf = how;
};

// You're in the camp with them, or somebody has brought you the news of it.
export function toldToGo(city) {
  const { who } = leaderOf(city);
  return theyDefyYou({ who, leaves: placeOf(who) });
}
leadersAreFiredBy(toldToGo);
