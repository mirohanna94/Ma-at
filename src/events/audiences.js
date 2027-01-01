// What happens when you call an official or a child in to talk.
import { eveningScrollAndSleep } from "../writings/scenes.js";
import { nobodyAskedFor } from "../audience/line.js";
import { liveWithSoldiers, monthWithSoldiers } from "../army/camp.js";
import { hundredsToMarch } from "../army/companies.js";
import { spyLooks } from "../army/spy.js";
import { readyToMarch } from "../army/words.js";
import { ARMY_STONE } from "../army/text.js";
import { canConquerNubia } from "../lands/nubia.js";
import { banOptions } from "../gods/belief-scenes.js";
import { beliefOptions } from "../gods/beliefs.js";
import { familyOptions, spysOwnFamily } from "../families/kinship.js";
import { SCROLL } from "../families/text.js";
import { seenByPrince } from "./as-a-child.js";
import { ask, enough } from "./asking.js";
import { hearLater } from "./hear-later.js";
import { atHerDoor } from "./her-room.js";
import { childrenAtHome } from "./events.js";
import { edfuOptions, refusesAnother, tooSoonForAnother } from "./hathor.js";
import { sendOnJourney } from "./journeys.js";
import { clamp } from "../lib/maths.js";
import { heldCity, marching } from "../invasion/enemies.js";
import { takeBackOption } from "../invasion/lost-city.js";
import { armyStrength, callBattle } from "../rules/battle.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { herHeirOptions } from "../marriage/her-reign.js";
import { mendingOptions } from "../marriage/hurt.js";
import { cannotHaveChild, rulesAlone } from "../marriage/store.js";
import { noChildOptions } from "../marriage/again.js";
import { spyReport } from "../rules/cities.js";
import { visitDoctor } from "../rules/doctor.js";
import { FACTION_LEADER, FACTIONS } from "../rules/factions.js";
import { heirsAlive } from "../rules/family.js";
import { everyone, followPerson, loyaltyShown, remarkFrom, spyFindings } from "../rules/feelings.js";
import { cheerEveryone } from "../rules/moods.js";
import { deedPullsKing } from "../rules/nature.js";
import { onlyFromYou } from "./only-from-you.js";
import { closestNotices } from "../rules/noticed.js";
import { nameHeir, talkWithChild, whoIsFavoured } from "../rules/heirs.js";
import { closeVineyards, oathProgress } from "../rules/king.js";
import { studyMenu } from "../rules/learning.js";
import { newHolder, sendAwayOption } from "../rules/characters.js";
import { monthAtCourt } from "../rules/court-month.js";
import { mattersPassMonth } from "../matters/matters.js";
import { inTheirNames } from "../rules/people-names.js";
import { askAboutTheDoor } from "../rules/plotters.js";
import { withQuestions } from "../rules/questions.js";
import { pick, random } from "../rules/random.js";
import { reignEnds } from "../rules/reign.js";
import { state } from "../rules/state.js";
import { chooseSuccessor } from "../rules/successors.js";
import { giftOptions, whoLikesWine } from "./wine-gifts.js";
import { tasterOptions } from "../rules/taster.js";
import { monthsLeft, spendWholeSeason, spendMonth } from "../rules/time.js";
import { stableOption } from "../horses/scenes.js";
import { sendForChief, talkWithChief } from "../medjay/scenes.js";
import { visitTrader } from "../rules/trade.js";
import { watchTurnedPriest } from "../rules/turned.js";
import { enemyStrength, planWar } from "../rules/war.js";
import { forecastHarvest, grainEaten } from "../rules/work.js";
import { CITIES } from "../text/cities.js";
import { GOSSIP, HOW_THEY_KNOW } from "../text/gossip.js";
import { COURT, FACTION_NAMES, GREETINGS } from "../text/people.js";
import { SCRIBE_STORIES } from "../text/stories.js";

export function factionAsks(faction) {
  const official = COURT[FACTION_LEADER[faction]];
  state.asked = (state.asked || 0) + 1;
  const howTheyAsked = {
    priests:
      "He told me that he was asking on behalf of the god as well, and I didn’t know what to answer to that.",
    army: "He was very polite about it, which isn’t like him, and I’ve been uneasy about it since he left.",
    gov: "He’s been sitting outside my door for eleven days, and he’s brought a cushion with him, so I don’t think that he means to go home.",
    family: rulesAlone()
      ? "He said to tell you that he’s asking as your brother, and that he’ll sit on the stairs until you’ve got time, and he’s brought his bow to mend."
      : "She said to tell you that she is asking as a wife, and if that wasn’t enough, then that she is asking as a queen.",
  }[faction];
  return {
    who: "vizier",
    // Whoever is at the door is the one who asked, and seeing them is a month at court (src/ui/at-the-door.js).
    asker: FACTION_LEADER[faction],
    about: howTheyAsked,
    passOn: () => (state.fac[faction].seen = 3),
    mood: "calm",
    text:
      official.n + " has asked to see you, my lord, and this is the second time this season. " + howTheyAsked,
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
        unlike: "very open",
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
  return {
    mood: "calm",
    text: GOSSIP[about][liar ? (ownFaction === about ? 0 : clamp(2 - level, 0, 2)) : level],
    // Somebody who made it up has less to say about where they heard it.
    opts: [
      ask("How do you come to know that?", pick(HOW_THEY_KNOW[liar ? "liar" : "honest"]), {
        mood: liar ? "afraid" : "calm",
        opts: [
          ask(
            "And what would you do about it?",
            level && !liar
              ? "I wouldn’t accuse anybody yet, because if you’re wrong they’ll all be frightened, and frightened people talk to each other. I’d ask Senu to watch for a week or two, and I’d be a little kinder than usual in the meantime."
              : "Nothing at all for the moment. I’d only remember who told you, and see whether it turned out to be true.",
          ),
          enough(),
        ],
      }),
      enough("Thank you. I’ll keep it in mind."),
    ],
  };
}

// An `evening` with somebody at home (src/evening/visits.js) takes no month, and brings nothing to court.
export function visit(who, { evening } = {}) {
  if (evening) {
    return talkWith(who, evening);
  }
  if (monthsLeft() <= 0 || state.seen[who] || (who.startsWith("kid") && !state.kids[+who.slice(3)])) {
    return null;
  }
  spendMonth();
  if (state.childhood) {
    state.seen[who] = 1;
    return seenByPrince(who);
  }
  const asked = state.q.length;
  mattersPassMonth();
  monthAtCourt();
  nobodyAskedFor(asked);
  state.seen[who] = 1;
  return talkWith(who);
}

function talkWith(who, evening) {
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
    const seen = { ...state.seen };
    const talk = talkWithChild(+who.slice(3));
    if (evening) {
      state.seen = seen; // they can still come to court
    }
    return talk;
  }
  if (who === "doctor") {
    const checkUp = visitDoctor();
    checkUp.opts.push(...familyOptions("doctor"), sendAwayOption("doctor"));
    return checkUp;
  }
  if (who === "trader") {
    return visitTrader();
  }
  if (who === "medjay") {
    return talkWithChief();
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
        unlike: "very doubting",
        sub: "Costs 8 grain",
        ok: () => state.grain >= 8,
        f: () => {
          state.grain -= 8;
          shiftLoyalty("priests", 15);
          state.cities[4].god = clamp(state.cities[4].god + 6, 0, 100);
          oathProgress("offer");
          hearLater("table-door", [1, 3]);
          return {
            mood: "pleased",
            text: "We laid out the bread and the beer, Pharaoh, and the geese, and four lengths of good cloth, and when we lit the fire the smoke went straight up. I’ve seen it lie along the ground like a dog that doesn’t want to be called, so I was glad.",
            opts: [
              ask(
                "What becomes of the food afterwards?",
                "The god takes what he wants of it, which is the part that can’t be seen, and then the priests eat the rest, and their families after them, and then it goes out of the back door to whoever is standing there. I’ve known people who were shocked to hear it. I think that he’d be more shocked if we threw it away.",
                {
                  opts: [
                    ask(
                      "See that the back door gets the larger part this time.",
                      "The younger priests won’t be pleased, Pharaoh, but they’re supposed to be hungry before a festival, so it’ll do some of them good. I’ll stand at the door myself.",
                      { does: () => cheerEveryone(1) },
                    ),
                    enough("That seems a good arrangement."),
                  ],
                },
              ),
              enough("I’m glad that he was pleased."),
            ],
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
              low: "I’m told that the steps at Aswan are cold, Pharaoh, and that the ibis have left earlier than they should. I believe that the river will be low, and that it’ll be a thin year. I’d store whatever you can, and I’d fill the god’s tables while there’s still something to fill them with.",
              fair: "Everything looks as it did in most of your father’s years, Pharaoh. I’ve read the marks twice, because I was hoping for something more interesting to tell you. You may expect a fair flood and an ordinary harvest, and I’d be grateful for it.",
              good: "I haven’t seen the signs so good since I was a boy, Pharaoh. I believe that the river will come up gently and stay for as long as it’s wanted, and I’d tell your people now to build more bins than they think they’ll need.",
              over: "I’ve seen the marks, Pharaoh, and I don’t like them. When it begins this early, it usually means that the river will come too high, and in my grandfather’s time it took whole villages. I’d have every dyke mended before anything else is done.",
            }[next],
            opts: [
              ask(
                "How sure are you?",
                angry
                  ? "I’m as sure as the god allows me to be. He’s been rather quiet with us lately. I believe that it’s because he hasn’t felt himself to be much in your thoughts."
                  : "There are three of us who read the marks, Pharaoh, and we write down what we think before we talk to each other. This year all three said the same. We’ve all three been wrong before, and that was a bad year, and I still pray about it.",
              ),
              ask(
                "What do you look for, when you read them?",
                "Chiefly I look at the marks on the stair at Aswan, Pharaoh, and at what was written beside them in other years, as far back as anybody has written it. Then there are the birds, and the colour of the water. People like to hear about the birds, but it’s mostly the stair.",
              ),
              enough(),
            ],
          };
        },
      },
      {
        t: "I want to spend the season here, with the god.",
        unlike: "very doubting",
        sub: "All your time this season",
        f: () => {
          spendWholeSeason();
          state.temple++;
          shiftLoyalty("priests", 16);
          state.king.left += 1;
          recordDeed("prayed", 1);
          return {
            mood: "pleased",
            text: "Then you’ll need to take off your sandals, and I’ll have a room swept for you. You’ll get up in the dark and wash in cold water with the rest of us, and nobody will bow to you, because they’ll be looking at him. I should tell you that people often weep on the second day. They’re not usually able to say what it’s about.",
            opts: [
              ask(
                "Did you, when you first came?",
                "I was nine years old, Pharaoh, and my mother had left me at the gate with a loaf. I cried on the first day and on the second one, and on the third they let me carry the lamp in, and I saw his face. I’ve been carrying it in ever since, one way or another.",
              ),
              ask(
                "What should I say to him?",
                "Most people begin by telling him what they’d like, Pharaoh, and he’s used to that. But when it’s been quiet for long enough, you’ll find that you’ve begun to tell him what you’ve done. I’d stay until then.",
              ),
              enough("Show me the room."),
            ],
          };
        },
      },
      {
        t: "Tell me about the commander.",
        f: () => courtGossip("priest", "army"),
      },
      ...giftOptions("priest"),
    ];
  }
  if (who === "general") {
    answer.opts = [
      ...takeBackOption(),
      ...(hundredsToMarch() >= 2 && !state.away && !marching() && heldCity() < 0
        ? [
            {
              t: "I want the gold of Kush.",
              unlike: "very timid",
              sub: readyToMarch(armyStrength()),
              f: () => planWar(),
            },
            ...(canConquerNubia()
              ? [
                  {
                    t: "I want Kush itself, and not only its gold.",
                    unlike: "timid",
                    sub: "A harder war. If you win, you choose who rules it",
                    f: () => {
                      state.conquest = "nubia";
                      return planWar();
                    },
                  },
                ]
              : []),
          ]
        : []),
      ...stableOption(),
      ...(monthWithSoldiers() ? [{ t: ARMY_STONE.camp, sub: ARMY_STONE.campSub, f: liveWithSoldiers }] : []),
      {
        t: "I’ll train with the men this season.",
        unlike: "timid",
        sub: "All your time this season",
        f: () => {
          spendWholeSeason();
          state.training = clamp(state.training + 0.18, 0, 1);
          shiftLoyalty("army", 13);
          deedPullsKing("trains");
          hearLater("pentu-arm", [1, 3]);
          return {
            mood: "pleased",
            text: "I’ll be honest with you, Pharaoh, because there were four hundred witnesses. You were terrible with the bow. But you stayed out in the sun until you’d hit the thing, and you carried your own water, and I heard them telling the ones who’d been on guard about it. They’ll follow somebody who misses and goes on trying.",
            opts: [
              ask(
                "Which of them should I remember?",
                "There’s a boy from Hardai called Pentu, who lent you his arm guard and didn’t say that it was the only one he had. His arm’s in a bad way now. He’s asked me not to mention it, and I’ve told him that I wouldn’t.",
                {
                  opts: [
                    ask(
                      "Give it back to him, and have him sit with me at supper.",
                      "He’ll be sick with fright, Pharaoh, and he’ll be telling it to his grandchildren. I’ll make sure that he’s washed. By tomorrow they’ll all be lending you things.",
                      { mood: "pleased", does: () => shiftLoyalty("army", 3) },
                    ),
                    enough("Then I’ll pretend that I don’t know."),
                  ],
                },
              ),
              ask(
                "How do I get better with the bow?",
                "You hold your breath when you let go of it, Pharaoh, as if you were afraid of being told off. Shoot forty every morning and think about your breakfast. That’s what my father told me, and he never hit anything either, but he looked very well.",
                { mood: "pleased" },
              ),
              enough("I’m going to go and lie down."),
            ],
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
            text: "They’ll be wearing it by tonight, Pharaoh, all of it at once, and they’ll go and stand wherever they’re most likely to be seen. I’m grateful to you. They’ve been watching the priests go about in new linen, and it’s been making them thoughtful.",
            opts: [
              ask(
                "And what about the men under them?",
                "They’ll have a drink out of it, Pharaoh, if they’ve a decent captain. Most of them don’t expect gold. They’d like to be paid on the day when they were told that they’d be paid, and to be told the truth when they won’t be.",
              ),
              ask(
                "Is there a captain who shouldn’t have had any?",
                state.fac.army.plot > 22
                  ? "I’d rather not say anything against my own captains. They’re all very loyal. I’d have told you if there was one who wasn’t, and I haven’t told you, so there can’t be."
                  : "There’s one who’ll lose it at dice before morning, Pharaoh, and I gave him the smallest piece. He’s the best of them in a fight, and I’ve never understood why the two should go together.",
                { mood: state.fac.army.plot > 22 ? "afraid" : "calm" },
              ),
              enough("Let them enjoy it."),
            ],
          };
        },
      },
      {
        t: "What do you hear about the governors?",
        f: () => courtGossip("general", "gov"),
      },
      ...giftOptions("general"),
    ];
  }
  if (who === "governor") {
    answer.opts = [
      {
        t: "I need more grain from you.",
        unlike: "very generous",
        sub: "Brings " + (state.flood === "low" || state.flood === "over" ? 6 : 10) + " grain",
        f: () => {
          const poorFlood = state.flood === "low" || state.flood === "over";
          state.grain += poorFlood ? 6 : 10;
          shiftLoyalty("gov", -15);
          if (poorFlood) {
            recordDeed("greed");
          }
          hearLater("grain-asked", [2, 4]);
          return {
            mood: poorFlood ? "angry" : "hurt",
            text: poorFlood
              ? "You’re asking for it this year, great lord, after such a flood? They’ve put aside what they need for seed, and nothing else. If I’m to bring you more, then I’ll have to go into their houses and take it off the table, and I’ll have to look at them while I do it."
              : "You’ll have it, great lord. I’ll go round to them myself, because it’s worse when it comes in a letter. They’ll want to know what it’s for, and I’d be glad to be able to tell them something.",
            opts: [
              ask(
                "Tell them that it’s for the storehouse, against a bad year.",
                "That’s a reason that they can understand, great lord, because they do the same thing themselves with a jar under the bed. They’ll ask whether they’ll be given it back when the bad year comes. I’ll tell them that you’ve said so.",
                { does: () => shiftLoyalty("gov", 2) },
              ),
              ask(
                "Take it from those who have the most.",
                "Those are the ones who’ll have me to dinner afterwards, great lord, and tell me about it for the whole evening. But you’re right that they won’t miss it. I’ll start with my own cousin.",
                { does: () => cheerEveryone(1) },
              ),
              ask(
                "They don’t need a reason.",
                "No, great lord. They’ll make one up for themselves, then, and somebody will send me a copy of it.",
                { mood: "hurt", does: () => cheerEveryone(-2) },
              ),
            ],
          };
        },
      },
      {
        t: "Keep a larger share this year.",
        unlike: "very grasping",
        sub: "Costs 5 grain",
        ok: () => state.grain >= 5,
        f: () => {
          state.grain -= 5;
          shiftLoyalty("gov", 17);
          recordDeed("gave", 1);
          return {
            mood: "pleased",
            text: "That’s very generous, great lord. I’d come here with a speech about how hard it’s been for us, and you’ve left me with nothing to complain of. I hardly know what to do with my hands.",
            opts: [
              ask(
                "Give me the speech anyway.",
                "It began with the locusts, great lord, and it went on to the state of the road at Hardai, and there was a part in the middle about an old man and his ox that I was rather proud of. The ox was true. The old man was my father-in-law, and he’s quite well off.",
                { mood: "pleased", does: () => shiftLoyalty("gov", 2) },
              ),
              ask(
                "How much of it will reach the villages?",
                state.pers.governor.honest < 0.45
                  ? "All of it, great lord, or very nearly all. There are costs, of course. Somebody has to carry it, and somebody has to write down that it was carried."
                  : "I’d like to say all of it, great lord, and I’ll say most. Some of my own people have large families and quick fingers. If you’d send a scribe with me to count, then I could blame him for it, and more would get there.",
                { mood: state.pers.governor.honest < 0.45 ? "afraid" : "calm" },
              ),
              enough("Then go home and enjoy it."),
            ],
          };
        },
      },
      {
        t: "What do the villages need?",
        f: () => {
          shiftLoyalty("gov", 8);
          state.dyke = clamp(state.dyke + 0.12, 0, 1);
          hearLater("sluice-night", [3, 6]);
          return {
            mood: "calm",
            text: "I don’t remember being asked that before, great lord. They need rope, and they need buckets, because they’ve been mending both with grass. And I’d be easier in my mind if somebody who understood such things would look at the sluice at Hardai, since there are three villages underneath it.",
            opts: [
              ask(
                "I’ll have somebody look at it. What happens if it goes?",
                "It went once in my grandmother’s time, great lord, at night. She was put on a roof with a goat, and she was there for two days, and she couldn’t bear the smell of goat for the rest of her life. She lost two brothers. That’s how I know which sluice it is.",
                { does: () => (state.dyke = clamp(state.dyke + 0.03, 0, 1)) },
              ),
              ask(
                "Why has nobody told me before now?",
                "I did write, great lord. I believe that it was put into a letter about something else, and that it came after the greetings and the part about the festival. We’re taught to put the bad news near the end, where it’ll give the least offence, and I’m afraid that people stop reading.",
                {
                  opts: [
                    ask(
                      "From now on, put it at the beginning.",
                      "Before the greetings, great lord? I’ll have to explain that to my scribe. He’ll think that I’ve quarrelled with you.",
                      { mood: "pleased", does: () => shiftLoyalty("gov", 2) },
                    ),
                    enough("I’ll try to read to the end."),
                  ],
                },
              ),
              enough("They’ll have the rope."),
            ],
          };
        },
      },
      {
        t: "Tell me about Thebes.",
        f: () => courtGossip("governor", "priests"),
      },
      ...giftOptions("governor"),
    ];
  }
  if (who === "queen") {
    const children = childrenAtHome();
    const children2 = state.kids.filter((child) => child.at === "journey" || child.at === "fields");
    const heirs = heirsAlive();
    const heirName = state.heir == null ? "" : state.kids[state.heir].n;
    if (!children.length && !children2.length) {
      answer.text = cannotHaveChild()
        ? "It’s very quiet in here, isn’t it? I leave the shutters open in the evening so that I can hear the ducks. Sit down. You’ve got that look that you have when somebody’s been counting things at you."
        : "It’s very quiet in here now, isn’t it? I used to long for it to be quiet, and now I leave the shutters open so that I can hear the ducks.";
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
                    ? "All of you in one room? I’ll put the good cups away first, and then I’ll go and tell them, because they won’t believe it if it comes from a servant. Whom would you like to sit beside?"
                    : children[0].n +
                      " has been outside that door since you came in, breathing very loudly so that we’d notice. Shall I say that you’ve got time?",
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
                  ? "You’ve already said that it would be " +
                    heirName +
                    ", and you said it in front of everybody, and the others have been trying ever since not to look as if they minded. Have you changed your mind?"
                  : "You haven’t given anybody a name yet, and people have begun to ask me about it when they think that they’re being clever. The children have noticed as well. They’ve grown very polite to each other, and I don’t like it.",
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
                text: "I knew that you’d say so one day, and I’ve been hoping that it would be next year. Which of them were you thinking of? You do know that you won’t be able to see them for as long as they’re gone. And if something were to happen to you in the meantime, they’d be a very long way from the chair.",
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
          hearLater("queen-heron", [1, 3]);
          return {
            mood: "pleased",
            text: "You haven’t sat down in here without wanting something for longer than I like to count. Put your feet up. You used to make me laugh so much that people would knock on the wall, do you remember that? You’d never have thought then that somebody would write down everything that you said.",
            opts: [
              ask(
                "What did I use to say?",
                "You did the old high priest falling asleep during his own prayer. You did it at your father’s table, with the high priest sitting there, and your father had to pretend that he’d swallowed a bone. Go on, do it now. There’s nobody here but me.",
                {
                  mood: "pleased",
                  opts: [
                    ask(
                      "Do it.",
                      "There, that’s it exactly, with the lip. Oh, I’ve missed that. I was beginning to think that they’d carved over it.",
                      { mood: "pleased", does: () => shiftLoyalty("family", 2) },
                    ),
                    ask(
                      "I don’t think that I remember how.",
                      "Then we’ll sit here until you do. I’m in no hurry, and I’ve told them all that you’re asleep.",
                    ),
                  ],
                },
              ),
              ask(
                "Are you happy here?",
                "I’m asked whether I’m well, and whether I’m pleased, and whether I’ve everything that I need, and I believe that you’re the first person in a year to ask me that. I’m happy tonight. I’d have to think about the others.",
                { does: () => shiftLoyalty("family", 2) },
              ),
              enough("Don’t say anything for a while."),
            ],
          };
        },
      },
      ...(state.king.f &&
      !cannotHaveChild() &&
      !state.due &&
      state.king.age < 56 &&
      state.kids.length < 5 &&
      !state.TK.baby
        ? [
            {
              t: "We could have another child.",
              f: () => {
                if (tooSoonForAnother()) {
                  return refusesAnother();
                }
                state.TK.baby = 1;
                if (random() < (state.king.age > 46 ? 0.45 : 0.75)) {
                  state.due = state.turn + 3;
                }
                shiftLoyalty("family", 6);
                return {
                  mood: "pleased",
                  text:
                    state.king.age > 46
                      ? "At our age? They’ll say that the god had a hand in it, and I’ll have to keep a straight face for nine months. But I’ve been thinking about it as well, if you want to know. Yes. Let’s see what happens."
                      : "Another one? You’ve met the ones that we’ve got, and you’re asking me for more of them. I was only saying to the nurse this morning that the house was too quiet, and she gave me a very strange look. Yes, I’d like that.",
                };
              },
            },
          ]
        : []),
      ...noChildOptions(),
      ...herHeirOptions(),
      ...mendingOptions(),
      ...edfuOptions(),
      {
        t: "Is there anyone in this house I should fear?",
        f: () =>
          state.fac.family.L < 36
            ? {
                mood: "calm",
                text: "In this house? I don’t know what’s made you ask me that, or why you’d think that I’d be the one to tell you. You might begin by asking yourself when you last sat down to supper with us.",
                opts: [
                  ask(
                    "You’re right. I’ll come tonight.",
                    "Then come, and don’t send somebody at the last minute to say that you’ve been kept. I’ll tell them that there’ll be one more, and I won’t tell them who, in case.",
                    { does: () => shiftLoyalty("family", 6) },
                  ),
                  ask("That isn’t an answer.", "No, it isn’t. I noticed that as well.", {
                    mood: "hurt",
                    does: () => shiftLoyalty("family", -3),
                  }),
                ],
              }
            : { ...courtGossip("vizier", "family"), mood: "afraid" },
      },
    ];
  }
  answer.opts.unshift(...onlyFromYou(who));
  if (who === "queen") {
    Object.assign(answer, closestNotices()); // before anything else that they'd have said
    answer.opts.push(...familyOptions("queen"), ...beliefOptions("queen"));
  }
  if (who === "queen" && evening && state.king.f) {
    answer.opts.push(...eveningScrollAndSleep());
  }
  if (who === "queen" && !state.king.f) {
    const family = answer.opts.filter((option) => !/should fear/.test(option.t)); // she says that by herself
    return atHerDoor({ mood: answer.mood, text: answer.text }, family, evening);
  }
  if (who === "vizier") {
    answer.text =
      "I’ve brought the accounts with me, my lord, and I’ve also brought the ones that I keep for myself, which aren’t so tidy, but which I believe. Where would you like to begin?";
    const eaten = grainEaten();
    answer.opts = [
      ...sendForChief(),
      {
        t: "Will the grain last?",
        f: () => {
          const harvest = state.season === 2 ? forecastHarvest() : null;
          const spare = state.grain - eaten;
          return {
            mood: spare < 10 ? "afraid" : "calm",
            text:
              "We have " +
              state.grain +
              " in the storehouse, my lord, and we’ll eat " +
              eaten +
              " of it this season, with the people working where you’ve put them. " +
              (state.season === 2
                ? "I expect that the harvest will bring in about " +
                  harvest +
                  ", although I’d never say so in front of a farmer."
                : spare < eaten
                  ? "I’ve worked out what happens after that, and I didn’t sleep very well last night."
                  : "We’ll still have a good deal left at the end of it, and I must say that I like walking past the door."),
            opts: [
              ask(
                "What would you do, if it were left to you?",
                spare < 10
                  ? "I’d send more people to the fields today, my lord, and I’d ask at the harbour what they want for a boatload of wheat, before they hear that we need it. They’re quick at hearing. The price goes up when they see me coming with my list."
                  : "I’d keep a season’s worth put by, and I’d spend what was left over on something that people could see, my lord. They like to know that there’s grain in there, but it’s hard to be fond of a storehouse.",
              ),
              ask(
                "How sure are you of the count?",
                "I counted it myself, my lord, with my own stick, and I had the doors shut while I did it. I used to take other people’s word for it. Then one year I leaned on a sack of wheat, and it was sand.",
              ),
              enough(),
            ],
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
                  text: "I’ll send word to them today, my lord, although I believe that they’ll know before my letter gets there. There was a gardener listening at the window, and I saw him begin to run.",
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
                    text: "You mean all of them, my lord? Then I’ll see to it. I ought to say that it’ll be very quiet at the harbour for about a week, and that after that people will have found out how to make it at home, and it’ll be worse, and nobody will be paying us for it.",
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
            text: "I’ll have it cut from green stone, my lord, with the spell on the underside, where it’ll lie against the heart and ask it not to speak against you. The man who makes them has never asked anybody what it was for. He says that he can tell a good deal from how they ask what it costs.",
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
              "Since there’s nobody else in the room, my lord, I’ll tell you what I’ve been thinking about. " +
              GOSSIP[faction][state.fac[faction].plot > 40 ? 2 : state.fac[faction].L < 45 ? 1 : 0],
          };
        },
      },
      ...(state.wine >= 1 ? [whoLikesWine()] : []),
      {
        t: "See that the storehouses are fair to everyone.",
        f: () => {
          shiftLoyalty("gov", 5);
          shiftLoyalty("family", 3);
          recordDeed("just", 1);
          hearLater("weights-found", [1, 3]);
          return {
            mood: "pleased",
            text: "I’ll go round them all, my lord, and I’ll begin by weighing the weights. People check the grain, and they check each other, and hardly anybody thinks to check the stone on the other side of the scale. I found one once that had been hollowed out and filled with wax.",
            opts: [
              ask(
                "Whose was it?",
                "It belonged to a man whom everybody praised for his honesty, my lord. There was to be a feast for him. I was very young, and I didn’t know whether to say anything before the meat or after it, and in the end I said it during, and nobody has been keen to sit beside me at a feast since.",
              ),
              ask(
                "What should be done with those who cheat?",
                "I’d have the false weight hung over their own door, my lord, where their neighbours can see it. It costs nothing, and nobody is hurt, and I’ve known a man to move to another city because of it.",
                {
                  opts: [
                    ask(
                      "Do that, then.",
                      "I’ll have some hooks made, my lord. I hope that we shan’t need very many of them.",
                      { does: () => cheerEveryone(1) },
                    ),
                    enough("Let me think about it."),
                  ],
                },
              ),
              enough("Let me know what you find."),
            ],
          };
        },
      },
    ];
  }
  if (who === "eyes") {
    const armyReady = hundredsToMarch() >= 2 && !state.away && !marching();
    const factions = FACTIONS.filter((faction) => state.fac[faction].exposed);
    answer.mood = "calm";
    answer.text = factions.length
      ? "I know who it is now, Pharaoh, and I know where they sleep and who sits outside the door. I haven’t done anything about it, because I wanted to hear from you first what you’d like done."
      : "My people came in through the kitchens this morning, Pharaoh, one at a time, and as far as I know nobody saw them but the cat. They’ve nothing new to tell me yet, so I’d like to know where you want them to look.";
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
          const own = faction2.plot > 22 && spysOwnFamily(FACTION_LEADER[faction]);
          if (own?.lies) {
            return { mood: "calm", text: own.text };
          }
          if (faction2.plot > 22) {
            faction2.exposed = 1;
            return {
              mood: "afraid",
              text:
                (own ? own.text : "") +
                {
                  priests:
                    "There’s a store of bronze under the temple floor, Pharaoh, and a man of mine had a look at it while they were singing. It’s been made into axes. Padiamun also has a list, which has been read to me, of who’s to be given which province, and it begins with the words “after the burial”. I asked whose burial it was, and it’s yours.",
                  army: "I’ve had Yuput followed, Pharaoh. In the past month he’s sat down with three of his captains, one at a time, and asked each of them what he’d do if you were to fall ill. Two of them said that they’d send for the doctor. The third said that it would depend on who was giving the orders by then, and a week later somebody gave him a horse.",
                  gov: "The governors met at an inn, Pharaoh, and told the landlord that they’d come for the fishing. They hadn’t brought any lines. The boy who carried in the goose works for me, and he saw them put their hands on the table, one on top of another, and swear that whatever happened to you, none of them would ask the others about it.",
                  family:
                    "I’ve found a cup in the women’s house, Pharaoh, which has been made to look exactly like yours, down to the chip in the rim. Two of the dogs in that courtyard have died since the new moon, and I don’t believe that it was the heat. Somebody in there has been trying to find out how much it takes.",
                }[faction],
              opts: whatToDo(faction),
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
                ? "My people listened for a week, Pharaoh, and I don’t believe that anybody there means to do you any harm. But I ought to tell you that in all that time they didn’t hear a single kind thing about you. I kept hoping that they would, so that I’d have something to bring you."
                : "I’ve had somebody sitting in the dark for nine nights, Pharaoh, and I can tell you who snores, and who gets up to eat, and who’s in love with the wrong person. None of it’s about you. I believe that you can leave them alone, and he’d be glad to sleep in a bed again.",
          };
        },
      })),
      ...(armyReady
        ? [
            {
              t: "Find out how strong the men of Kush are.",
              sub: "Whether you should march against them, or wait",
              f: () => spyLooks(armyStrength(), enemyStrength()),
            },
          ]
        : []),
      {
        t: "Find out where someone really stands.",
        f: () => ({
          mood: "calm",
          text: "Give me a name, Pharaoh, and somebody will go wherever they go for a week. People are careful about what they say to you, but they’re not nearly so careful about whom they have supper with.",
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
        t: "Send somebody to listen in one of the cities.",
        f: () => ({
          mood: "calm",
          text: "Which of them would you like, Pharaoh? I have a cousin in most of the cities, or at least I have somebody there whom I call one.",
          opts: state.cities
            .map((city, index) =>
              city.dead || city.held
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
        unlike: "very gentle",
        f: () => ({
          mood: "calm",
          text: "You’ve only to say who it is, Pharaoh, and I won’t ask you for the reason. I’ll only say that if we take somebody and find nothing, then everybody else at court will lie awake that night wondering when it’ll be them.",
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
    state.heard = { ...state.heard, [choice]: 1 };
    const story = SCRIBE_STORIES[choice];
    answer.mood = "calm";
    answer.text = story.t;
    answer.story = choice;
    const study = studyMenu();
    answer.opts = [
      {
        t: "And what did they learn from it?",
        f: () => ({
          mood: "pleased",
          text: story.h,
          opts: [ask("How do you know that it happened that way?", story.how), enough("I’ll remember it.")],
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
                    " listened to the whole of it, Pharaoh, and then asked me what happened next. I’ve been telling these stories for twenty years, and nobody has ever asked me that. I had to go and look it up."
                  : (child.f ? "She" : "He") +
                    " fell asleep, Pharaoh. But it was quite near to the end, and I’d like to think that some of it went in.",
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
            text: "I was hoping that you’d ask me, Pharaoh. I’ve got the board here under the accounts. We’ll play the way that my father taught me, with two pieces each, and we’ll begin halfway along, because I know that you’re busy and I’m not good at stopping.",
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
                  ? "You’ve been practising without telling me, Pharaoh. I wish that Yuput had been here to see it. He plays as though he were running down a flight of stairs, and I’ve often thought that somebody ought to show him that one can also stand still."
                  : "I’m afraid that I’ve won, Pharaoh. I did think about letting you have it, and then I thought that you’d know. My father never once let me win, and I remember every one of those games, and hardly any of his advice.",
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
      {
        t: SCROLL.ask,
        sub: SCROLL.askSub,
        f: () => ({ mood: "calm", text: SCROLL.title, families: 1 }),
      },
    ];
  }
  if (who !== "queen") {
    answer.opts.push(
      ...familyOptions(who),
      ...beliefOptions(who),
      ...(who === "priest" ? banOptions() : []),
      sendAwayOption(who),
    );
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
    text: "Then tell me which one, Pharaoh, and I’ll begin tonight.",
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

const plotterName = (faction) =>
  faction === "family" ? "somebody in your own house" : COURT[FACTION_LEADER[faction]].n;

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
        "’s own men won’t give him up to us, Pharaoh. But there are some who are still yours, and they’re waiting behind the granary with their faces covered. If we go now, then there’ll be a fight, and we’ll have been the ones to choose the hour. If we wait until morning, then he will.",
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
            text: "I didn’t think that you’d come yourself. I’d told them that you wouldn’t, and I believe that’s when I began to lose. I know what happens to me now. I’d like to ask you what’s going to happen to my men, because most of them were only doing as I said.",
            opts: [
              {
                t: "Nothing. They go home.",
                unlike: "very harsh",
                f: () => {
                  recordDeed("mercy", 1);
                  shiftLoyalty("army", 10);
                  return {
                    mood: "hurt",
                    text: "Then I’ve been wrong about you for a long time, and I don’t know what one does about that. I’m still your commander, if you’ll have one who lost. I can promise you that I’ll never again tell anybody what you won’t do.",
                  };
                },
              },
              {
                t: "You should have asked me that before.",
                unlike: "gentle",
                f: () => {
                  recordDeed("kill");
                  shiftLoyalty("army", -8);
                  newHolder("general");
                  return chooseSuccessor("general");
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
    hearLater("seized-right", [1, 3], { name: plotterName(faction) });
    return {
      mood: "calm",
      text: "It’s been done, Pharaoh. I’d expected them to shout, or to say that there’d been a mistake, and they only asked whether they might put on their sandals. I believe that they’d been waiting for us every night for weeks, and that they’ll sleep better now.",
    };
  }
  recordDeed("false");
  faction2.L = clamp(faction2.L - 24, 0, 100);
  faction2.amb = Math.min(1.6, faction2.amb + 0.25);
  FACTIONS.filter((faction3) => faction3 !== faction).forEach((faction3) => shiftLoyalty(faction3, -9));
  hearLater("seized-wrong", [1, 2], {
    house: faction === "family" ? "in your own house" : "at " + plotterName(faction) + "’s house",
  });
  return {
    mood: "hurt",
    text: "We searched everywhere, Pharaoh, and we took up the floor, and we found nothing at all, because I don’t believe that there was ever anything to find. We’ve had to let them go. A great many people were standing in the street by that time, and they all saw us putting the floor back.",
  };
}

// Senu has found a plot. You can act at once, wait, or let them know that you know.
function whatToDo(faction) {
  const plotters = state.fac[faction];
  const who = faction === "family" ? "whoever it is" : COURT[FACTION_LEADER[faction]].n;
  const opts = [
    ask(
      "How many people know about this?",
      plotters.plot > 45
        ? "Too many, Pharaoh. I’ve counted nine who’ve been told something, and when nine people know a thing, one of them always becomes frightened and does it early. I wouldn’t leave it for another season."
        : "There are three or four of them so far, and they aren’t sure of each other yet, Pharaoh. They keep finding reasons to put it off. I believe that some of them would be relieved if it were to stop.",
      {
        opts: [
          { t: "Then seize them now.", f: () => seize(faction) },
          ask(
            "Let them find out that I know.",
            "I can do that, Pharaoh. I’ll leave something of mine on the table where they meet, and nothing else will be touched. Some of them won’t come back after that. The ones who do will know that they’re being watched, and they won’t forgive you for it.",
            {
              does: () => {
                plotters.plot = Math.max(12, plotters.plot - 18);
                plotters.exposed = 0;
                plotters.L = clamp(plotters.L - 5, 0, 100);
                hearLater("warned-plotters", [1, 2], { name: plotterName(faction) });
              },
            },
          ),
          enough("Keep watching. I want to know who else there is."),
        ],
      },
    ),
    { t: "Seize " + who + " tonight.", f: () => seize(faction) },
    enough("Say nothing to anybody for now."),
  ];
  return withQuestions({ who: "eyes", asks: [askAboutTheDoor(faction)], opts }).opts;
}
