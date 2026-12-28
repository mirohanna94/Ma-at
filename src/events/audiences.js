// What happens when you call an official or a child in to talk.
import { childrenAtHome } from "./events.js";
import { sendOnJourney } from "./journeys.js";
import { clamp } from "../lib/maths.js";
import { callBattle } from "../rules/battle.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { spyReport } from "../rules/cities.js";
import { visitDoctor } from "../rules/doctor.js";
import { FACTION_LEADER, FACTIONS } from "../rules/factions.js";
import { heirsAlive } from "../rules/family.js";
import { everyone, followPerson, loyaltyShown, remarkFrom, spyFindings } from "../rules/feelings.js";
import { nameHeir, talkWithChild, whoIsFavoured } from "../rules/heirs.js";
import { closeVineyards, oathProgress } from "../rules/king.js";
import { studyMenu } from "../rules/learning.js";
import { newHolder, sendAwayOption } from "../rules/characters.js";
import { monthAtCourt } from "../rules/court-month.js";
import { mattersPassMonth } from "../matters/matters.js";
import { inTheirNames } from "../rules/people-names.js";
import { pick, random } from "../rules/random.js";
import { reignEnds } from "../rules/reign.js";
import { state } from "../rules/state.js";
import { tasterOptions } from "../rules/taster.js";
import { monthsLeft, spendWholeSeason, spendMonth } from "../rules/time.js";
import { visitTrader } from "../rules/trade.js";
import { watchTurnedPriest } from "../rules/turned.js";
import { enemyStrength, planWar } from "../rules/war.js";
import { forecastHarvest, grainEaten } from "../rules/work.js";
import { CITIES } from "../text/cities.js";
import { GOSSIP } from "../text/gossip.js";
import { COURT, FACTION_NAMES, GREETINGS } from "../text/people.js";
import { SCRIBE_STORIES } from "../text/stories.js";

export function factionAsks(faction) {
  const official = COURT[FACTION_LEADER[faction]];
  state.asked = (state.asked || 0) + 1;
  return {
    who: "vizier",
    mood: "calm",
    text:
      official.n +
      " has asked to see you, and asked again. " +
      {
        priests: "He says the god is asking, too.",
        army: "He asked politely. He is not a polite man.",
        gov: "He has been sitting outside for eleven days. He brought a cushion.",
        family: "She said to tell you that she is asking as a wife, and then that she is asking as a queen.",
      }[faction],
    opts: [
      {
        t: "I’ll make time this season.",
        f: () => {
          state.fac[faction].seen = 3;
          state.owe = faction;
          return null;
        },
      },
      {
        t: "Not now.",
        f: () => {
          shiftLoyalty(faction, -7);
          state.king.nots = (state.king.nots || 0) + 1;
          if (state.king.nots > 1) {
            recordDeed("deaf");
          }
          return null;
        },
      },
    ],
  };
}

function courtGossip(who, about) {
  const faction = state.fac[about];
  const level = faction.plot > 40 ? 2 : faction.L < 40 || faction.plot > 15 ? 1 : 0;
  const official = COURT[who];
  const ownFaction = official.f;
  const nature = state.pers[who] || {
    honest: 0.5,
  };
  const liar = ownFaction
    ? ownFaction === about || (state.fac[ownFaction].L < 34 && nature.honest < 0.75)
    : random() > 0.62 + nature.honest * 0.35 + state.candor * 0.25;
  return GOSSIP[about][liar ? (ownFaction === about ? 0 : clamp(2 - level, 0, 2)) : level];
}

export function visit(who) {
  if (monthsLeft() <= 0 || state.seen[who] || (who.startsWith("kid") && !state.kids[+who.slice(3)])) {
    return null;
  }
  spendMonth();
  mattersPassMonth();
  monthAtCourt();
  state.seen[who] = 1;
  const official = COURT[who] || {};
  if (official.f) {
    const faction = state.fac[official.f];
    faction.seen = 0;
    shiftLoyalty(official.f, 3);
    if (state.owe === official.f) {
      state.owe = null;
    }
  }
  if (who.startsWith("kid")) {
    return talkWithChild(+who.slice(3));
  }
  if (who === "doctor") {
    const checkUp = visitDoctor();
    checkUp.opts.push(sendAwayOption("doctor"));
    return checkUp;
  }
  if (who === "trader") {
    return visitTrader();
  }
  // Their face, which isn’t always the truth, and whatever is still on their mind.
  const shown = official.f ? loyaltyShown(official.f) : 50;
  const manner = shown > 62 ? 0 : shown > 40 ? 1 : 2;
  const remark = official.f ? remarkFrom(official.f) : null;
  const answer = {
    who,
    mood: remark ? (remark.glad ? "pleased" : "hurt") : ["pleased", "calm", "hurt"][manner],
    text: remark ? remark.text : official.f ? pick(GREETINGS[who][manner]) : "",
    opts: [],
  };
  if (who === "priest") {
    answer.opts = [
      {
        t: "Fill the god’s tables.",
        sub: "Costs 8 grain",
        ok: () => state.grain >= 8,
        f: () => {
          state.grain -= 8;
          shiftLoyalty("priests", 15);
          state.cities[4].god = clamp(state.cities[4].god + 6, 0, 100);
          oathProgress("offer");
          return {
            mood: "pleased",
            text: "Bread, beer, geese, cloth. The smoke went straight up. That’s good. It doesn’t always.",
          };
        },
      },
      {
        t: "What does the river say about next year?",
        f: () => {
          const angry = state.fac.priests.L < 36;
          const blessed = random() < (angry ? 0.25 : 0.76);
          const next = blessed ? state.next : pick(["low", "fair", "good", "over"]);
          state.reading = next;
          return {
            mood: "calm",
            text: {
              low: "The steps at Aswan are cold and the ibis left early. It will be a thin year. Store what you can, and fill the god’s tables while there is something to fill them with.",
              fair: "The river is asleep and breathing evenly. Expect what your father expected.",
              good: "She will come up smiling, Pharaoh. Tell your men to build bigger bins.",
              over: "I have seen the marks, and I don’t like them. She is coming up angry. Mend your dykes.",
            }[next],
          };
        },
      },
      {
        t: "I want to spend the season here, with the god.",
        sub: "All your time this season",
        f: () => {
          spendWholeSeason();
          state.temple++;
          shiftLoyalty("priests", 16);
          state.king.left += 1;
          recordDeed("prayed", 1);
          return {
            mood: "pleased",
            text: "Take off your sandals, then. In here you’re nobody’s pharaoh. Most of them cry on the second day.",
          };
        },
      },
      {
        t: "Tell me about the commander.",
        f: () => ({
          mood: "calm",
          text: courtGossip("priest", "army"),
        }),
      },
    ];
  }
  if (who === "general") {
    answer.opts = [
      ...(state.at.barracks >= 2 && !state.away
        ? [
            {
              t: "I want the gold of Kush.",
              sub: state.at.barracks + " hundred men in the barracks",
              f: () => planWar(),
            },
          ]
        : []),
      {
        t: "I’ll train with the men this season.",
        sub: "All your time this season",
        f: () => {
          spendWholeSeason();
          state.training = clamp(state.training + 0.18, 0, 1);
          shiftLoyalty("army", 13);
          state.king.tr[0] = clamp(state.king.tr[0] - 1, 0, 3);
          return {
            mood: "pleased",
            text: "You were terrible with the bow. They loved it. They’ll follow a pharaoh who misses and tries again.",
          };
        },
      },
      {
        t: "Give gold to your captains.",
        sub: "Costs 3 gold",
        ok: () => state.gold >= 3,
        f: () => {
          state.gold -= 3;
          shiftLoyalty("army", 19);
          return {
            mood: "pleased",
            text: "They’ll be wearing it by tonight, every bit of it, all at once.",
          };
        },
      },
      {
        t: "What do you hear about the governors?",
        f: () => ({
          mood: "calm",
          text: courtGossip("general", "gov"),
        }),
      },
    ];
  }
  if (who === "governor") {
    answer.opts = [
      {
        t: "I need more grain from you.",
        sub: "Brings " + (state.flood === "low" || state.flood === "over" ? 6 : 10) + " grain",
        f: () => {
          const poorFlood = state.flood === "low" || state.flood === "over";
          state.grain += poorFlood ? 6 : 10;
          shiftLoyalty("gov", -15);
          if (poorFlood) {
            recordDeed("greed");
          }
          return {
            mood: poorFlood ? "angry" : "hurt",
            text: poorFlood
              ? "From this year, great lord? This one? I’ll have to take it off their tables with my own hands."
              : "You will have it. I’ll explain it to them somehow.",
          };
        },
      },
      {
        t: "Keep a larger share this year.",
        sub: "Costs 5 grain",
        ok: () => state.grain >= 5,
        f: () => {
          state.grain -= 5;
          shiftLoyalty("gov", 17);
          recordDeed("gave", 1);
          return {
            mood: "pleased",
            text: "The pharaoh does not need to say that twice.",
          };
        },
      },
      {
        t: "What do the villages need?",
        f: () => {
          shiftLoyalty("gov", 8);
          state.dyke = clamp(state.dyke + 0.12, 0, 1);
          return {
            mood: "calm",
            text: "Nobody asks that. Rope, great lord. Rope and buckets, and for someone to look at the sluice at Hardai before it goes.",
          };
        },
      },
      {
        t: "Tell me about Thebes.",
        f: () => ({
          mood: "calm",
          text: courtGossip("governor", "priests"),
        }),
      },
    ];
  }
  if (who === "queen") {
    const children = childrenAtHome();
    const children2 = state.kids.filter((child) => child.at === "journey" || child.at === "fields");
    const heirs = heirsAlive();
    const heirName = state.heir == null ? "" : state.kids[state.heir].n;
    if (!children.length && !children2.length) {
      answer.text = "It’s very quiet in here, isn’t it? You can hear the ducks.";
    }
    answer.opts = [
      ...(children.length
        ? [
            {
              t: "Spend the evening with the children.",
              f: () => ({
                mood: "pleased",
                text:
                  children.length > 1
                    ? "All of you in one room? I’ll hide the good cups. Who do you want to sit by?"
                    : children[0].n + " has been waiting outside the door this whole time. Come in, then.",
                opts: children.map((child) => ({
                  t: child.n + ".",
                  sub: (child.f ? "Daughter" : "Son") + ", " + child.age,
                  f: () => {
                    children.forEach((child2) => {
                      if (child2 !== child) {
                        child2.love = clamp(child2.love + 2, 0, 100);
                      }
                    });
                    shiftLoyalty("family", 5);
                    return talkWithChild(state.kids.indexOf(child));
                  },
                })),
              }),
            },
          ]
        : []),
      ...(heirs.length
        ? [
            {
              t: "Let’s talk about who comes after me.",
              f: () => ({
                mood: "calm",
                text: heirName
                  ? "You said " + heirName + ". In front of everyone. Have you changed your mind?"
                  : "You haven’t said a name yet. People have noticed. The children have noticed.",
                opts: [
                  ...heirs
                    .filter((item) => state.heir !== state.kids.indexOf(item))
                    .map((item) => ({
                      t: "I’ll name " + item.n + " as my heir.",
                      sub: item.age + " years old" + (heirName ? ". Instead of " + heirName : ""),
                      f: () => nameHeir(item),
                    })),
                  ...(heirs.length > 1
                    ? [
                        {
                          t: "Who does the court like best?",
                          f: () => whoIsFavoured(heirs),
                        },
                      ]
                    : []),
                  {
                    t: "Not tonight.",
                    f: () => null,
                  },
                ],
              }),
            },
          ]
        : []),
      ...(children.some((child) => child.age >= 13) &&
      state.kids.filter((child) => child.at === "journey").length < 1
        ? [
            {
              t: "One of them should go and see the country.",
              f: () => ({
                mood: "afraid",
                text: "I knew you’d say that one day. Which one? You know that you can’t see them when they’re out there. And if something happens to you while they’re gone, they’re a long way from the chair.",
                opts: [
                  ...children
                    .filter((child) => child.age >= 13)
                    .map((child) => ({
                      t: "Send " + child.n + ".",
                      sub: "Gone for four to six seasons. They’ll write",
                      f: () => ({
                        who: "kid" + state.kids.indexOf(child),
                        ...sendOnJourney(child),
                      }),
                    })),
                  {
                    t: "Not yet.",
                    f: () => null,
                  },
                ],
              }),
            },
          ]
        : []),
      {
        t: "Sit with me. No crowns.",
        f: () => {
          shiftLoyalty("family", 14);
          return {
            mood: "pleased",
            text: "You used to be funny, you know. There it is. I knew it was in there.",
          };
        },
      },
      ...(!state.due && state.king.age < 56 && state.kids.length < 5 && !state.TK.baby
        ? [
            {
              t: "We could have another child.",
              f: () => {
                state.TK.baby = 1;
                if (random() < (state.king.age > 46 ? 0.45 : 0.75)) {
                  state.due = state.turn + 3;
                }
                shiftLoyalty("family", 6);
                return {
                  mood: "pleased",
                  text:
                    state.king.age > 46
                      ? "At our age? They’ll say the god did it. ... All right. Yes. Why not?"
                      : "Another one? You’ve seen the ones we’ve got. ... Yes. All right. Yes.",
                };
              },
            },
          ]
        : []),
      {
        t: "Is there anyone in this house I should fear?",
        f: () => ({
          mood: state.fac.family.L < 36 ? "calm" : "afraid",
          text:
            state.fac.family.L < 36
              ? "In this house? What a thing to ask me."
              : courtGossip("vizier", "family"),
        }),
      },
    ];
  }
  if (who === "vizier") {
    answer.text = "Pharaoh. I have the accounts, and I have the other accounts.";
    if (state.season !== 2) {
      state.season === 1;
    }
    const eaten = grainEaten();
    answer.opts = [
      {
        t: "Will the grain last?",
        f: () => {
          const harvest = state.season === 2 ? forecastHarvest() : null;
          const spare = state.grain - eaten;
          return {
            mood: spare < 10 ? "afraid" : "calm",
            text:
              "We hold " +
              state.grain +
              " and we eat " +
              eaten +
              " this season as you have them placed. " +
              (state.season === 2
                ? "I expect about " + harvest + " to come in."
                : spare < eaten
                  ? "After that I start counting mice."
                  : "After that we still have a roof full."),
          };
        },
      },
      ...tasterOptions(),
      ...(state.dry
        ? [
            {
              t: "Open the vineyards again.",
              f: () => {
                closeVineyards(0);
                return {
                  mood: "pleased",
                  text: "I’ll send word. They’ll be planting before you’ve finished the sentence.",
                };
              },
            },
          ]
        : state.king.wine === "hate" || state.kids.some((child) => child.wine) || state.king.wine === "sober"
          ? [
              {
                t: "Close the vineyards.",
                sub: "No more wine is made in Egypt",
                f: () => {
                  closeVineyards(1);
                  return {
                    mood: "afraid",
                    text: "All of them? It’ll be quiet at the harbour, Pharaoh. For about a week.",
                  };
                },
              },
            ]
          : []),
      {
        t: "Order me a heart scarab.",
        sub: "Costs 3 gold. It keeps your heart quiet about one thing",
        ok: () => !state.scarab && state.gold >= 3,
        f: () => {
          state.gold -= 3;
          state.scarab = 1;
          return {
            mood: "calm",
            text: "Green stone, with the spell on the belly. I won’t ask what it’s for. People usually know.",
          };
        },
      },
      {
        t: "Which of them should worry me most?",
        f: () => {
          const faction = FACTIONS.slice().sort(
            (faction2, otherFaction) =>
              state.fac[otherFaction].plot -
              state.fac[otherFaction].L * 0.3 -
              (state.fac[faction2].plot - state.fac[faction2].L * 0.3),
          )[random() < 0.75 ? 0 : 1];
          return {
            mood: "calm",
            text:
              "If I may say it quietly: " +
              GOSSIP[faction][state.fac[faction].plot > 40 ? 2 : state.fac[faction].L < 45 ? 1 : 0],
          };
        },
      },
      {
        t: "See that the storehouses are fair to everyone.",
        f: () => {
          shiftLoyalty("gov", 5);
          shiftLoyalty("family", 3);
          recordDeed("just", 1);
          return {
            mood: "pleased",
            text: "I’ll weigh the weights. You would be surprised how often nobody has.",
          };
        },
      },
    ];
  }
  if (who === "eyes") {
    const armyReady = state.at.barracks >= 2 && !state.away;
    const factions = FACTIONS.filter((faction) => state.fac[faction].exposed);
    answer.mood = "calm";
    answer.text = factions.length
      ? "I have a name, and I have where they sleep. You only have to nod."
      : "Nobody saw me come in. Where should I look?";
    answer.opts = [
      ...factions.map((faction) => ({
        t:
          "Seize " + (faction === "family" ? "the ones in my house" : COURT[FACTION_LEADER[faction]].n) + ".",
        f: () => seize(faction),
      })),
      ...FACTIONS.filter((faction) => !state.fac[faction].exposed).map((faction) => ({
        t: "Watch " + FACTION_NAMES[faction] + ".",
        f: () => {
          const faction2 = state.fac[faction];
          if (faction2.plot > 22) {
            faction2.exposed = 1;
            return {
              mood: "afraid",
              text: {
                priests:
                  "There’s bronze under the temple floor, and it isn’t for bells. Padiamun has a list of who gets which province after you.",
                army: "Yuput has asked three captains what they would do if the pharaoh fell ill. Two of them said the right thing. The third one got a new horse.",
                gov: "The governors have sworn something to each other on a jar of beer and a dead goose. It was about you, and it was not a toast.",
                family: "There’s a cup, Pharaoh. It looks just like yours. It has been practising on dogs.",
              }[faction],
            };
          }
          const found = faction === "priests" && watchTurnedPriest();
          if (found) {
            return found;
          }
          return {
            mood: "calm",
            text:
              faction2.L < 42
                ? "No knives. But I listened for a week and heard no one say anything kind about you."
                : "I sat in the dark for nine nights and learned who snores. There’s nothing there.",
          };
        },
      })),
      ...(armyReady
        ? [
            {
              t: "Count the men of Kush.",
              f: () => {
                enemyStrength();
                const lies = state.pers.eyes.honest < 0.4 && random() < 0.5;
                state.foeSeen = lies ? 0 : 1;
                return lies
                  ? {
                      mood: "calm",
                      text:
                        "I make them a " +
                        clamp(state.foe + pick([-1, 1]), 1, 5) +
                        ". More or less. My man didn’t get as close as I’d have liked.",
                    }
                  : {
                      mood: "calm",
                      text:
                        "They’re a " +
                        state.foe +
                        ". My man’s cooking for them now, so if it comes to a fight, you’ll know what they’re about to do before they do it.",
                    };
              },
            },
          ]
        : []),
      {
        t: "Find out where someone really stands.",
        f: () => ({
          mood: "calm",
          text: "Give me a name. I’ll be their shadow for a week.",
          opts: [
            {
              t: "Somebody at court.",
              f: () => whoToFollow((key) => FACTIONS.includes(key)),
            },
            {
              t: "One of the city leaders.",
              f: () => whoToFollow((key) => key.startsWith("city")),
            },
            {
              t: "One of my children.",
              ok: () => everyone().some((key) => key.startsWith("kid")),
              f: () => whoToFollow((key) => key.startsWith("kid")),
            },
          ],
        }),
      },
      {
        t: "Go and listen in one of the cities.",
        f: () => ({
          mood: "calm",
          text: "Which one? I have a cousin in most of them.",
          opts: state.cities
            .map((city, index) =>
              city.dead
                ? null
                : {
                    t: CITIES[index].n + ".",
                    f: () => spyReport(index),
                  },
            )
            .filter(Boolean),
        }),
      },
      {
        t: "Seize someone anyway.",
        f: () => ({
          mood: "calm",
          text: "Say who. I won’t ask why.",
          opts: FACTIONS.map((faction) => ({
            t: faction === "family" ? "Somebody in my own house." : COURT[FACTION_LEADER[faction]].n + ".",
            f: () => seize(faction),
          })),
        }),
      },
    ];
  }
  if (who === "scribe") {
    const faction = FACTIONS.slice().sort(
      (faction2, otherFaction) => state.fac[faction2].L - state.fac[otherFaction].L,
    )[0];
    const order = ["hunger", "name", "war", "priests", "army", "gov", "family"].filter(
      (item) => !state.TK["h" + item],
    );
    const choice =
      state.fac[faction].L < 44 && !state.TK["h" + faction]
        ? faction
        : state.grain < 30 && !state.TK.hhunger
          ? "hunger"
          : pick(order.length ? order : ["name"]);
    state.TK["h" + choice] = 1;
    const story = SCRIBE_STORIES[choice];
    answer.mood = "calm";
    answer.text = story.t;
    answer.story = 1;
    const study = studyMenu();
    answer.opts = [
      {
        t: "And what did they learn from it?",
        f: () => ({
          mood: "pleased",
          text: story.h,
        }),
      },
      ...childrenAtHome()
        .filter((child) => child.age > 3)
        .slice(0, 3)
        .map((child) => ({
          t: "Tell that one to " + child.n + ".",
          f: () => {
            child.tr[4] = clamp(child.tr[4] - 1, 0, 3);
            child.love += 3;
            child.like = (child.like || 0) + 0.3;
            return {
              mood: "pleased",
              text:
                child.tr[4] < 2
                  ? (child.f ? "She" : "He") +
                    " asked me what happened next. They never ask me what happened next!"
                  : (child.f ? "She" : "He") + " fell asleep. But near the end.",
            };
          },
        })),
      {
        t: "Get the senet board out.",
        sub: "Practice. If you win, it helps in your next battle",
        f: () => {
          queueScene({
            kind: "battle",
            who: "scribe",
            mood: "pleased",
            practice: 1,
            wall: "senet-fresh",
            text: "Ah. I was hoping you’d say that. House rules, the ones my father taught me. Two pieces each, and we start halfway, because you’re busy.",
            cfg: {
              practice: 1,
              lead: 0,
            },
            done: (won) => {
              if (won) {
                state.tactic = 1;
                state.king.like = (state.king.like || 0) - 0.1;
              } else {
                state.king.like = (state.king.like || 0) + 0.3;
              }
              queueScene({
                who: "scribe",
                mood: won ? "hurt" : "pleased",
                text: won
                  ? "Well. You’ve been practising. Yuput should see that. He plays like a man falling down stairs."
                  : "I win. Don’t look like that. You’ll remember it better.",
                opts: [
                  {
                    t: "Again, next season.",
                    f: () => null,
                  },
                ],
              });
            },
          });
          return null;
        },
      },
      ...(study ? [study] : []),
    ];
  }
  if (who !== "queen") {
    answer.opts.push(sendAwayOption(who));
  }
  answer.opts = answer.opts.filter((option) => !option.ok || option.ok());
  return answer;
}

function whoToFollow(fits) {
  const nameOf = (key) =>
    key.startsWith("city")
      ? state.cities[+key.slice(4)].noble.n + ", " + CITIES[+key.slice(4)].n
      : key.startsWith("kid")
        ? state.kids.find((child) => "kid" + child.id === key).n
        : COURT[FACTION_LEADER[key]].n;
  return {
    mood: "calm",
    text: "Which one?",
    opts: everyone()
      .filter(fits)
      .map((key) => ({
        t: nameOf(key) + ".",
        f: () => ({
          mood: "calm",
          text: followPerson(key),
          standing: spyFindings(),
        }),
      })),
  };
}

function seize(faction) {
  const faction2 = state.fac[faction];
  const worthIt = faction2.plot > 22;
  if (faction === "army" && worthIt && !state.away) {
    callBattle({
      me: clamp(1 + Math.round(state.training * 1.5 + state.at.barracks * 0.3), 1, 5),
      foe: faction2.plot > 70 ? 4 : faction2.plot > 45 ? 3 : 2,
      who: "eyes",
      place: "the commander’s camp",
      text:
        inTheirNames("Yuput") +
        "’s own men won’t give him up. The ones who are still yours are waiting behind the granary. If we go now, it’s a fight, but it’s our fight.",
      done: (won) => {
        faction2.exposed = 0;
        if (won) {
          faction2.plot = 0;
          faction2.clue = 0;
          faction2.amb = 0.75;
          faction2.L = 46;
          state.tactic = 0;
          recordDeed("coup", 1);
          note("You broke the commander’s plot in his own camp.", "good");
          queueScene({
            who: "general",
            mood: "hurt",
            text: "You came yourself. I didn’t think you’d come yourself. ... What happens to my men?",
            opts: [
              {
                t: "Nothing. They go home.",
                f: () => {
                  recordDeed("mercy", 1);
                  shiftLoyalty("army", 10);
                  return {
                    mood: "hurt",
                    text: "Then I’m still your commander, if you’ll have one who lost.",
                  };
                },
              },
              {
                t: "You should have asked me that before.",
                f: () => {
                  recordDeed("kill");
                  shiftLoyalty("army", -8);
                  newHolder("general");
                  return null;
                },
              },
            ],
          });
        } else {
          state.usurp = "army";
          reignEnds("coup");
        }
      },
    });
    return null;
  }
  faction2.exposed = 0;
  if (worthIt) {
    faction2.plot = 0;
    faction2.clue = 0;
    faction2.amb = 0.75;
    faction2.L = 50;
    FACTIONS.filter((faction3) => faction3 !== faction).forEach((faction3) => shiftLoyalty(faction3, 3));
    note("You broke a plot before it broke you.", "good");
    return {
      mood: "calm",
      text: "It’s done. They didn’t even pretend to be surprised.",
    };
  }
  recordDeed("false");
  faction2.L = clamp(faction2.L - 24, 0, 100);
  faction2.amb = Math.min(1.6, faction2.amb + 0.25);
  FACTIONS.filter((faction3) => faction3 !== faction).forEach((faction3) => shiftLoyalty(faction3, -9));
  return {
    mood: "hurt",
    text: "We looked, Pharaoh. We looked everywhere, and we took up the floor. There was nothing. They had to be let go, in front of everyone.",
  };
}
