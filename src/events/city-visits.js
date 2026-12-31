// What happens when the king sails to a city.
import { clamp } from "../lib/maths.js";
import { askAround } from "../rules/ask-around.js";
import { callBattle } from "../rules/battle.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import {
  addBond,
  addFolk,
  addTrust,
  canPay,
  cityRevolts,
  costText,
  feedCity,
  gainText,
  hatesKing,
  moodLevel,
  payOrGain,
  replaceNoble,
} from "../rules/cities.js";
import { remembers } from "../rules/city-moods.js";
import { beliefOptions } from "../gods/beliefs.js";
import { peopleDie, someDead } from "../rules/deaths.js";
import { arrangeMatch, kinInCity } from "../rules/kin.js";
import { inTheirNames } from "../rules/people-names.js";
import { pick } from "../rules/random.js";
import { monthInCity } from "../rules/court-month.js";
import { mattersPassMonth } from "../matters/matters.js";
import { visitRuins } from "../rules/river.js";
import { state } from "../rules/state.js";
import { godOf, visitTemple } from "../rules/temples.js";
import { THEBES } from "../rules/thebes.js";
import { canSailTo, spendMonth } from "../rules/time.js";
import { sendNobleAwayOption } from "../rules/characters.js";
import { kindFrom, rollNature } from "../rules/sliders.js";
import { forgetPerson, loyaltyShown, slidersOfNoble } from "../rules/feelings.js";
import { askForMasonsOption } from "../rules/masons.js";
import { fitWorkers } from "../rules/work.js";
import { CITIES, CITY_LINES } from "../text/cities.js";
import { ANY_CITY, CITY_PROBLEMS } from "../text/city-problems.js";
import { REMEMBERS_CHILD } from "../text/city-stays.js";
import { COURT } from "../text/people.js";
import { stayInCity } from "./city-stay.js";
import { comeAshore } from "./thebes-look.js";
import { askTheCups, giftForNoble } from "./wine-gifts.js";
import { ASK_THE_CUPS } from "../text/wine-gifts.js";
import { playThen } from "./play-then.js";

// Which of a city's problems have been brought to the pharaoh. Older saves only know about the first.
const solvedIn = (city) => city.solved || (city.caseDone ? [0] : []);

const REIGNS_APART = 3; // how long before a problem that could happen anywhere may come back

function problemsAnywhere(cityIndex) {
  const heard = state.heardAnywhere || {};
  return ANY_CITY.map((problem, index) => ({
    ...problem,
    id: "any" + index,
    t: problem.t.replaceAll("{city}", CITIES[cityIndex].n),
  })).filter(({ id }) => !(state.reign - heard[id] < REIGNS_APART));
}

// At most one a year. A city’s own come up once, and only one in each reign, so that they last for generations. The
// others could happen anywhere.
// The choice goes by the turn, so that it stays the same however often it is asked for during a visit.
function nextProblem(cityIndex) {
  const city = state.cities[cityIndex];
  const place = CITIES[cityIndex];
  if (city.solvedYear === state.year) {
    return null;
  }
  const solved = solvedIn(city);
  const own = [place.case, ...CITY_PROBLEMS[place.id]]
    .map((problem, id) => ({ ...problem, id }))
    .filter(({ id }) => !solved.includes(id) && city.solvedReign !== state.reign);
  const anywhere = problemsAnywhere(cityIndex);
  const dice = state.turn * 7 + cityIndex * 3;
  const from = !own.length || (anywhere.length && dice % 5 < 2) ? anywhere : own;
  return from[dice % from.length] || null;
}

function rememberProblem(city, { id }) {
  city.solvedYear = state.year;
  if (typeof id === "number") {
    city.solved = [...solvedIn(city), id];
    city.solvedReign = state.reign;
  } else {
    state.heardAnywhere = { ...state.heardAnywhere, [id]: state.reign };
  }
}

export function visitCity(cityIndex) {
  if (!canSailTo(cityIndex)) {
    return null;
  }
  spendMonth();
  state.aboard = null;
  mattersPassMonth();
  const city = state.cities[cityIndex];
  const place = CITIES[cityIndex];
  let noble = city.noble;
  const nobleWho = "noble" + cityIndex;
  const ending = {};
  city.seen = state.turn;
  addBond(city, 3);
  if (city.dead) {
    const ruins = visitRuins(cityIndex);
    return cityIndex === THEBES ? { ...ruins, city: comeAshore() } : ruins;
  }
  if (city.stage === 2) {
    return angryCrowd(cityIndex);
  }
  const level = () => moodLevel(loyaltyShown("city" + cityIndex));
  const fromNoble = (mood, text, extra) => ({
    who: "noble" + cityIndex,
    mood,
    text,
    opts: choices(),
    ...extra,
  });
  const fromSomeone = (mood, text, extra) => ({
    who: extra || "noble" + cityIndex,
    mood,
    text,
    opts: [
      {
        t: "Back to the boat.",
        f: () => null,
      },
    ],
  });
  let here = "house";
  // Everything that can be done in the city, at the place where it is done.
  function choices() {
    const parts = [];
    const add = (place, choice) => place === here && parts.push(choice);
    if (!ending.ppl) {
      add("house", {
        t: "How are your people?",
        f: () => {
          ending.ppl = 1;
          return noble.plain || noble.honest > 0.72
            ? fromNoble(
                city.folk > 50 ? "calm" : "hurt",
                CITY_LINES.honest[city.folk > 50 ? 0 : city.folk > 34 ? 1 : 2],
              )
            : fromNoble("pleased", noble.fine || place.noble.fine || place.fine);
        },
      });
    }
    const masons = askForMasonsOption(cityIndex);
    if (masons) {
      add("house", masons);
    }
    if (!ending.kin) {
      const family = kinInCity(cityIndex);
      if (family) {
        add("house", {
          t: "Where’s " + family.x.n + "?",
          f: () => {
            ending.kin = 1;
            return fromNoble("calm", family.l, {
              who: "kin" + family.x.id,
            });
          },
        });
      }
    }
    const problem = nextProblem(cityIndex);
    if (problem && !noble.plain) {
      add("house", {
        t: "What needs deciding here?",
        f: () => {
          rememberProblem(city, problem);
          const judgements = problem.a.map(([label, bondChange, folkChange, replyText]) => ({
            t: label,
            f: () => {
              addBond(city, bondChange);
              addFolk(city, folkChange);
              addTrust(city, folkChange * 0.7);
              if (folkChange > 10) {
                recordDeed("just", 1);
              }
              if (folkChange < -9) {
                recordDeed("deaf");
              }
              return fromSomeone(bondChange < -5 ? "hurt" : bondChange > 5 ? "pleased" : "calm", replyText);
            },
          }));
          return askAround(
            { who: nobleWho, text: problem.t },
            problem.ask.map(([t, text]) => ({ t, text })),
            () => judgements,
          );
        },
      });
    }
    const giveWine = giftForNoble(cityIndex, ({ mood, text }) => {
      ending.wine = 1;
      return fromNoble(mood, text);
    });
    if (state.gold >= 3) {
      add("house", {
        t: "I brought you a gift of gold.",
        sub: costText({
          gold: 3,
        }),
        f: () => {
          state.gold -= 3;
          addBond(city, 20);
          addFolk(city, -7 - noble.greed * 7);
          addTrust(city, -3);
          city.spoil += 1;
          state.cities.forEach((city2, index) => index !== cityIndex && addBond(city2, -2.5));
          return fromSomeone("pleased", pick(CITY_LINES.gift));
        },
      });
    }
    if (giveWine && !ending.wine) {
      add("house", giveWine);
      if (!ending.cups) {
        add("house", {
          t: ASK_THE_CUPS.t,
          f: () => {
            ending.cups = 1;
            return fromNoble("calm", askTheCups(cityIndex), { who: "folk" });
          },
        });
      }
    }
    if (state.grain >= 8) {
      add("market", {
        t: "Open my stores to the people here.",
        sub: costText({
          grain: 8,
        }),
        f: () => {
          feedCity(city, 8);
          return fromSomeone("pleased", pick(CITY_LINES.open));
        },
      });
    }
    if (state.wine >= 3) {
      add("market", {
        t: "Tonight, the whole city drinks.",
        sub: costText({
          wine: 3,
        }),
        f: () => {
          state.wine -= 3;
          city.feasts = (city.feasts || 0) + 1;
          state.king.cups = (state.king.cups || 0) + 1;
          addFolk(city, 17);
          addTrust(city, 13);
          addBond(city, 6);
          city.god = clamp(city.god + 5, 0, 100);
          return fromSomeone(
            "pleased",
            pick([
              "There’s a man asleep in the fountain, Pharaoh, and he’s smiling, and nobody has the heart to move him. I’d take that as their way of thanking you.",
              "They’ve made up a song about tonight, and it has your name in it. I ought to warn you that the rest of it isn’t very respectful, but they mean it well.",
            ]),
          );
        },
      });
    }
    if (!city.kin && city.bond > 30 && state.cities.length) {
      add("house", {
        t: "A marriage between our houses.",
        f: () => arrangeMatch(cityIndex, fromSomeone),
      });
    }
    if (city.hold && ending.mkt) {
      add("house", {
        t: "Where’s the rest of my tax?",
        f: () => {
          city.hold = 0;
          state[place.gives] += place.amt;
          addBond(city, -8);
          addTrust(city, 3);
          return fromSomeone(
            "hurt",
            "The rest of it, Pharaoh? Do you know, I went to look for it when I heard you were coming, and it turned out that it had been here the whole time.",
          );
        },
      });
    }
    if (canPay(place.deal.cost) && city.used.deal !== state.year && !hatesKing(city)) {
      add("quay", {
        t: place.deal.t,
        sub: costText(place.deal.cost) + ". " + gainText(place.deal.get),
        f: () => {
          city.used.deal = state.year;
          payOrGain(place.deal.cost, -1);
          payOrGain(place.deal.get, 1);
          addBond(city, 6);
          if (place.deal.get.grain) {
            addFolk(city, -8);
          }
          return fromSomeone("pleased", place.deal.say);
        },
      });
    }
    add("house", {
      t: "About this year’s tax.",
      f: () => ({
        who: nobleWho,
        mood: "calm",
        text: "I thought that we’d come to the tax sooner or later, Pharaoh. What is it that you want to change?",
        opts: [
          {
            t: "No tax here this year.",
            unlike: "very grasping",
            sub: "Costs " + place.amt + " " + place.gives + " at harvest",
            f: () => {
              city.free = 1;
              remembers(cityIndex, "taxLet", 1);
              addFolk(city, 13);
              addTrust(city, 12);
              addBond(city, 5);
              recordDeed("gave", 1);
              return fromSomeone("pleased", pick(CITY_LINES.light));
            },
          },
          {
            t: "I need more from you, now.",
            unlike: "very generous",
            sub: "Brings 9 grain",
            f: () => {
              state.grain += 9;
              addFolk(city, -15);
              addTrust(city, -12);
              addBond(city, -3);
              remembers(cityIndex, "taxMore", 0);
              recordDeed("greed");
              return fromSomeone("hurt", pick(CITY_LINES.heavy));
            },
          },
          {
            t: "Leave it as it is.",
            f: () =>
              fromNoble(
                "calm",
                "Then it stays as it was, Pharaoh, and I’ll have nothing to explain to anybody.",
              ),
          },
        ],
      }),
    });
    if (!noble.plain) {
      add("house", {
        t: "Come to court with me.",
        f: () => inviteToCourt(cityIndex, fromSomeone),
      });
    }
    beliefOptions("city" + cityIndex).forEach((option) => add("house", option));
    add("house", sendNobleAwayOption(cityIndex));
    add("house", { t: "That’s all for now.", f: () => null });
    return parts;
  }
  function atTheMarket() {
    here = "market";
    ending.mkt = 1;
    const level = moodLevel(city.folk);
    const replies = noble.plain
      ? [
          "We chose this one ourselves, so now there’s nobody left for us to complain about. I hadn’t thought that I would miss it so much.",
          "It’s too early to say how it will turn out. We chose this one, so we’re watching more carefully than we ever watched the others.",
          "We threw one leader out of that house already, and it isn’t so long ago. I still remember how it’s done, and so does everybody in this street.",
        ][level]
      : city.nob2
        ? [
            "The new one stops in the street and talks to people, and listens to what they say. We’re not used to it yet, but I think that we could be.",
            "I’ve heard nothing against the new one. But I’ve seen three of them come and go in that house, and the bread has been the same size the whole time.",
            "They told us that everything would be different with the new one. It’s a new pair of sandals, as my mother used to say, and the same foot is in them.",
          ][level]
        : place.folk[level];
    return {
      who: "folk",
      mood: level ? (level > 1 ? "angry" : "calm") : "pleased",
      text: replies,
      opts: [...choices(), { t: "I hear you.", f: () => null }],
    };
  }

  function atTheHouse() {
    here = "house";
    noble = city.noble; // it may be somebody new by now
    const scene = {
      who: nobleWho,
      mood: ["pleased", "calm", "hurt"][level()],
      text: pick(CITY_LINES.house[level()]),
      opts: choices(),
    };
    return playThen(scene, () => monthInCity(cityIndex));
  }

  const greeting = {
    who: nobleWho,
    mood: ["pleased", "calm", "hurt"][level()],
    text:
      state.king.knows?.[place.id] && !city.greeted
        ? REMEMBERS_CHILD[state.king.knows[place.id] > 0 ? "love" : "hate"]
        : noble.plain
          ? [
              "You came to see us, Pharaoh, and you came quickly. You’ll have to excuse the fish. I still sell a little in the mornings, so that I don’t forget how.",
              "You came, Pharaoh, and I’ll give you credit for that. I’d sooner talk standing up, if it’s the same to you, because the chair in there isn’t really mine.",
              "I wouldn’t have thought that you would dare to come here, Pharaoh. I’ll talk to you, because they chose me to do it, and for no other reason.",
            ][level()]
          : city.nob2
            ? [
                "You remembered that I was here, Pharaoh. The others all told me that you would, and I said I’d believe it when I saw your boat.",
                "You’re welcome here, Pharaoh. I’m still learning where everything is kept, so if I go out of the wrong door, then please don’t say anything.",
                "I was told that you’d come, Pharaoh. I’ve been going through what was left to me here, and I have a number of questions that nobody wants to answer.",
              ][level()]
            : place.hi[level()],
  };
  if (state.king.knows?.[place.id]) {
    city.greeted = 1;
  }
  return stayInCity(cityIndex, greeting, {
    house: atTheHouse,
    market: atTheMarket,
    temple: () => visitTemple(cityIndex),
    trades: () => {
      here = "quay";
      return choices();
    },
  });
}

function inviteToCourt(cityIndex, answer) {
  const city = state.cities[cityIndex];
  const noble = city.noble;
  if (city.bond < 46) {
    return answer("hurt", CITY_LINES.no);
  }
  const posts = noble.f ? ["vizier"] : ["priest", "general", "governor", "vizier"];
  return {
    who: "noble" + cityIndex,
    mood: "pleased",
    text: noble.f
      ? "If you’re asking me to come as your vizier, Pharaoh, then I’m listening. If you want somebody to carry cushions, then I’ve got a city to look after."
      : pick(CITY_LINES.come),
    opts: [
      ...posts.map((item) => ({
        t: {
          priest: "High priest of Amun.",
          general: "Commander of the army.",
          governor: "Governor of the middle lands.",
          vizier: "My vizier.",
        }[item],
        sub: "Takes " + inTheirNames(COURT[item].n) + "’s place",
        f: () => giveCourtPost(cityIndex, item),
      })),
      {
        t: "Nobody’s. Forget I asked.",
        f: () =>
          answer(
            "hurt",
            "Then I’ve forgotten it, Pharaoh, as you ask. I expect that I’ll remember it again tonight.",
          ),
      },
    ],
  };
}

function giveCourtPost(cityIndex, post) {
  const city = state.cities[cityIndex];
  const place = CITIES[cityIndex];
  const noble = city.noble;
  const faction2 = COURT[post].f;
  const postInfo = {
    n: inTheirNames(COURT[post].n).replace(/^(.)/, "$1⁠"),
    look: state.court[post] && state.court[post].look,
    w: post,
  };
  const folk = city.folk;
  const faction = faction2 && state.fac[faction2];
  const plot = faction2 ? faction.plot : 0;
  return {
    who: post,
    mood: "hurt",
    text: CITY_LINES.out[post],
    opts: [
      {
        t: "Go and run " + place.n + " for me.",
        sub: "He takes the city",
        f: () => appoint("city"),
      },
      {
        t: "Go home. You’re finished here.",
        f: () => appoint("home"),
      },
    ],
  };
  function appoint(fate) {
    // They bring their own character to the new job, and so does whoever they replace.
    const oldNature = state.pers[post];
    state.pers[post] = {
      tr: [...slidersOfNoble(cityIndex)],
      kind: noble.kind || kindFrom(slidersOfNoble(cityIndex)),
      honest: noble.honest,
      greed: noble.greed,
      age: noble.age || 42,
    };
    forgetPerson(faction2);
    forgetPerson("city" + cityIndex);
    state.court[post] = {
      n: noble.n,
      look: noble.look,
      from: place.n,
      f: noble.f,
    };
    if (faction2) {
      faction.L = clamp(38 + city.bond * 0.42 - (fate === "home" ? 6 : 0), 20, 90);
      faction.amb = +(0.55 + noble.greed * 0.7).toFixed(2);
      faction.plot = fate === "home" && plot > 40 ? plot * 0.4 : 0;
      faction.clue = 0;
      faction.exposed = 0;
      faction.seen = 0;
    }
    state.seen[post] = 0;
    city.noble =
      fate === "city"
        ? {
            n: postInfo.n,
            r: "Governor of " + place.n + ", lately of the court",
            ...oldNature,
            look: postInfo.look || null,
            w: post,
          }
        : {
            n: place.noble.heir === noble.n ? place.noble.rebel : place.noble.heir,
            r: "Governor of " + place.n,
            ...rollNature(),
            look: {
              ...noble.look,
              robe: "#c9a227",
            },
          };
    city.nob2 = 1;
    city.bond = fate === "city" ? 30 : 52;
    city.folk = folk < 42 ? 64 : folk > 60 ? 46 : 55;
    city.spoil = 0;
    city.stage = 0;
    city.hot = 0;
    if (noble.f) {
      city.noble.look = {
        hat: "wig",
        skin: "#b0703f",
        robe: "#b5432b",
      };
    }
    if (fate === "home") {
      shiftLoyalty("gov", -4);
    }
    note(
      noble.n +
        " of " +
        place.n +
        " is now your " +
        {
          priest: "high priest",
          general: "commander",
          governor: "governor",
          vizier: "vizier",
        }[post] +
        ".",
      "odd",
    );
    return {
      who: "folk",
      mood: folk < 42 ? "pleased" : folk > 60 ? "hurt" : "calm",
      text:
        folk < 42
          ? "Is it true that you’ve taken " +
            (noble.f ? "her" : "him") +
            " away with you? We’d prayed for it, and I never thought that anybody was listening. I hope that you’ll have better luck with " +
            (noble.f ? "her" : "him") +
            " at the palace than we had here."
          : folk > 60
            ? "We liked that one, and we’d only just got used to it. If you wanted somebody for the palace, couldn’t you have gone to a city that has a bad one?"
            : "So there’s to be another one. Well, we’ll learn the name, and by the time that we can all say it, I suppose you’ll send for that one too.",
      opts: [
        {
          t: "Back to the boat.",
          f: () => null,
        },
      ],
    };
  }
}

function angryCrowd(cityIndex) {
  const city = state.cities[cityIndex];
  const place = CITIES[cityIndex];
  const noble = city.noble;
  const scene = (mood, text, who) => ({
    who: who || "folk",
    mood,
    text,
    opts: [
      {
        t: "Back to the boat.",
        f: () => null,
      },
    ],
  });
  return {
    who: "folk",
    mood: "angry",
    text: CITY_LINES.gate + noble.n + CITY_LINES.gate2.replace("him", noble.f ? "her" : "him"),
    opts: [
      ...(state.at.barracks >= 2
        ? [
            {
              t: noble.n + " stays. Clear the gate.",
              unlike: "gentle",
              sub: "This will be a battle, with the soldiers in the barracks",
              f: () => {
                callBattle({
                  foe: city.hot > 2 ? 3 : city.hot > 1 ? 2 : 1,
                  place: place.n,
                  text:
                    "They’ve pulled carts across the gate at " +
                    place.n +
                    ", and they’re standing behind them. A few have spears. Most of them have brought the hoes that they were working with this morning.",
                  done: (won) => {
                    if (!won) {
                      peopleDie(someDead(60, 140), "barracks");
                      recordDeed("crush");
                      shiftLoyalty("army", -12);
                      note("Your soldiers were thrown back from the gate at " + place.n + ".", "bad");
                      cityRevolts(cityIndex);
                      return;
                    }
                    const choices = options();
                    queueScene(choices);
                  },
                });
                return null;
                function options() {
                  recordDeed("crush");
                  addBond(city, 22);
                  city.folk = 34;
                  addTrust(city, -30);
                  remembers(cityIndex, "gateCleared", 0);
                  city.calm = 3;
                  city.stage = 0;
                  city.hot = 0;
                  city.spoil += 0.5;
                  state.cities.forEach((city2, index) => index !== cityIndex && addTrust(city2, -5));
                  note("Soldiers cleared the gate at " + place.n + ".", "bad");
                  return scene("afraid", CITY_LINES.crush, "noble" + cityIndex);
                }
              },
            },
          ]
        : []),
      ...(!noble.plain && !city.nob2
        ? [
            {
              t: place.noble.heir + ", the heir, will rule here instead.",
              f: () => {
                const leader = noble.f;
                city.noble = {
                  n: place.noble.heir,
                  r: "Governor of " + place.n,
                  ...rollNature(),
                  look: {
                    ...(leader
                      ? {
                          hat: "wig",
                          skin: "#b0703f",
                        }
                      : noble.look),
                    robe: "#c9a227",
                  },
                };
                city.nob2 = 1;
                city.folk = 57;
                city.bond = 44;
                city.spoil = 0;
                city.stage = 0;
                city.hot = 0;
                city.calm = 2;
                addTrust(city, 6);
                note(place.noble.heir + " took his place at " + place.n + ".");
                return scene(
                  "calm",
                  leader ? CITY_LINES.heir.replace("father", "mother") : CITY_LINES.heir,
                  "noble" + cityIndex,
                );
              },
            },
          ]
        : []),
      {
        t: "Then choose somebody, and I’ll put my seal on it.",
        f: () => {
          replaceNoble(cityIndex, 1);
          city.bond = 66;
          city.you = 72;
          city.spoil = 0;
          state.cities.forEach(
            (city2, index) => index !== cityIndex && !city2.noble.plain && addBond(city2, -7),
          );
          shiftLoyalty("gov", -7);
          note(city.noble.n + " rules " + place.n + " now. The crowd chose, and you agreed.", "odd");
          return scene("pleased", CITY_LINES.rebel, "noble" + cityIndex);
        },
      },
      ...(state.grain >= 10
        ? [
            {
              t: "Nobody goes anywhere. Bring bread.",
              sub: costText({
                grain: 10,
              }),
              f: () => {
                feedCity(city, 10);
                city.stage = 1;
                city.hot = 0;
                return scene("calm", CITY_LINES.fed, "noble" + cityIndex);
              },
            },
          ]
        : []),
      {
        t: "Turn the boat around.",
        unlike: "very open",
        f: () => {
          addTrust(city, -10);
          addFolk(city, -4);
          recordDeed("deaf");
          return null;
        },
      },
    ],
  };
}
