// Raids, marching out, and the army coming home.
import { clamp } from "../lib/maths.js";
import { armyStrength, callBattle } from "./battle.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { catchIllness } from "./doctor.js";
import { FACTION_LEADER, FACTIONS } from "./factions.js";
import { askForCrew, crewComesHome, crewMarches, crewWorthTaking } from "./crews.js";
import { peopleDie, someDead } from "./deaths.js";
import { oathProgress } from "./king.js";
import { cheerEveryone } from "./moods.js";
import { inTheirNames } from "./people-names.js";
import { pick, randInt, random } from "./random.js";
import { reignEnds } from "./reign.js";
import { helpAtTheDoor } from "./staff.js";
import { state } from "./state.js";
import { spendWholeSeason } from "./time.js";
import { fitWorkers } from "./work.js";
import { COURT, FACTION_NAMES } from "../text/people.js";

export function enemyStrength() {
  if (state.turn - state.foeAt > 4) {
    state.foe = randInt(1, 3) + (random() < 0.25 * state.reign ? 1 : 0);
    state.foeAt = state.turn;
    state.foeSeen = 0;
  }
  return state.foe;
}

// The commander may ask for an elite or skilled crew first.
export function planWar() {
  const crew = crewWorthTaking();
  state.levy = null;
  return crew ? askForCrew(crew, warCouncil) : warCouncil();
}

const strengthWithLevy = () => Math.min(5, armyStrength() + (state.levy ? 1 : 0));

export function warCouncil() {
  const strength = strengthWithLevy();
  enemyStrength();
  const foe = state.foeSeen
    ? state.foe
    : clamp(state.foe + (state.pers.general.honest > 0.5 ? 0 : pick([-1, -1, 1])), 1, 5);
  return {
    who: "general",
    mood: "pleased",
    text:
      "Kush has gold and no wall. We’re a " +
      strength +
      " out of five, with the men we have in the barracks. " +
      (state.foeSeen
        ? "Senu’s man counted them: they’re a " + foe + "."
        : "I’d call them a " + foe + ". I haven’t sent anyone to count.") +
      " Who leads, Pharaoh? You or me?",
    opts: [
      {
        t: "You do, Yuput.",
        sub: "They will be gone two seasons",
        f: () => {
          marchOut(false);
          return {
            mood: "pleased",
            text: "Two seasons. I’ll bring you a throne to rest your feet on.",
          };
        },
      },
      {
        t: "I ride with them.",
        sub: "You will be gone two seasons. If it goes badly, you may be hurt",
        f: () => {
          askWhoRules();
          return null;
        },
      },
      {
        t: "Not yet.",
        f: () => {
          state.levy = null;
          shiftLoyalty("army", -3);
          return {
            mood: "angry",
            text: "Not yet. The men know that song.",
          };
        },
      },
    ],
  };
}

function marchOut(kingLeads, regent) {
  const levy = state.levy ? crewMarches(state.levy) : null;
  state.away = {
    n: state.at.barracks + (levy ? 1 : 0),
    t: 2,
    king: kingLeads,
    reg: regent,
    lead: 0,
    me: strengthWithLevy(),
    levy,
    foe: enemyStrength(),
    see: state.foeSeen,
  };
  state.levy = null;
  state.at.barracks = 0;
  if (kingLeads) {
    spendWholeSeason();
  }
  note(kingLeads ? "You marched south with the army." : "Yuput marched south with the army.");
  fitWorkers();
}

function askWhoRules() {
  const choices = [
    {
      t: inTheirNames(COURT.queen.n) + (state.king.f ? ", your husband" : ", your wife"),
      f: () => {
        marchOut(true, "queen");
        askWhichRoad();
        return null;
      },
    },
    {
      t: COURT.vizier.n + ", your vizier",
      f: () => {
        marchOut(true, "vizier");
        askWhichRoad();
        return null;
      },
    },
    ...state.kids
      .filter((child) => child.age >= 9 && child.at === "home")
      .map((child) => ({
        t: child.n + ", " + child.age + " years old",
        f: () => {
          marchOut(true, state.kids.indexOf(child));
          askWhichRoad();
          return null;
        },
      })),
  ];
  state.q.unshift({
    who: "vizier",
    mood: "calm",
    text: "Then somebody must sit in that chair while you are gone, Pharaoh. It should not be empty. Chairs do not stay empty.",
    opts: choices,
  });
}

function askWhichRoad() {
  queueScene({
    who: "general",
    mood: "afraid",
    text: "How is it, that we should go upon this road, which threatens to be narrow? There are two other roads, and they are wide. Let our victorious lord proceed upon the road he desires; but cause us not to go by a difficult road.",
    opts: [
      {
        t: "We take the narrow road. They won’t expect it.",
        f: () => {
          state.away.lead = random() < 0.62 ? 0.3 : -0.25;
          return {
            mood: state.away.lead > 0 ? "pleased" : "hurt",
            text:
              state.away.lead > 0
                ? "We came out of the rocks behind them. They were all standing at the end of the wide road, waiting for us."
                : "We lost carts, and we lost men, and we came out one at a time.",
          };
        },
      },
      {
        t: "The wide road, then. You know this country.",
        f: () => {
          state.away.lead = 0.05;
          shiftLoyalty("army", 4);
          return {
            mood: "calm",
            text: "It’s slower. But everyone who goes in comes out.",
          };
        },
      },
    ],
  });
}

export function letterFromHome() {
  const reg = state.away.reg;
  const child = typeof reg == "number" ? state.kids[reg] : null;
  const amount = randInt(3, 9);
  if (child) {
    const kind = child.tr[3] >= 2 || child.tr[4] >= 2;
    if (kind) {
      state.grain = Math.max(0, state.grain - amount);
    }
    child.fav += 6;
    child.tr[0] = clamp(child.tr[0] - 1, 0, 3);
    queueScene({
      who: "kid" + state.kids.indexOf(child),
      mood: kind ? "afraid" : "pleased",
      letter: 1,
      text: kind
        ? "To my father the pharaoh, in the south. All is well! Everything is very well here. We had a feast because everyone looked sad. Please do not ask the vizier about the granary. Come home soon."
        : "To my father the pharaoh, in the south. I sat in the chair all day and my feet did not touch the floor. I listened to eleven people. Nine of them were lying. Come home soon.",
      opts: [
        {
          t: "Fold the letter away.",
          f: () => null,
        },
      ],
    });
  } else {
    queueScene({
      who: reg === "queen" ? "queen" : "vizier",
      mood: "calm",
      letter: 1,
      text:
        reg === "queen"
          ? "Your governors have become very charming since you left. I have told them all no, in different words. The children ask for you. Eat something."
          : "Pharaoh, disaster. The scribes disagree with each other, a crocodile is in the garden pool, and the governors want a word. Otherwise things are as you left them.",
      opts: [
        {
          t: "Fold the letter away.",
          f: () => {
            shiftLoyalty(reg === "queen" ? "family" : "gov", 4);
            return null;
          },
        },
      ],
    });
  }
}

export function battleOfKush() {
  const away = state.away;
  const king = away.king;
  callBattle({
    me: clamp(away.me + (away.lead > 0.2 ? 1 : away.lead < 0 ? -1 : 0), 1, 5),
    foe: away.foe,
    see: away.see,
    self: king,
    place: "Kush",
    text: king
      ? "This is it, Pharaoh. That’s their camp, across the wadi."
      : "A runner’s here from Kush, Pharaoh. They’ve met them at the wadi, and they need your orders.",
    done: (won) => armyReturns(away, won),
  });
}

function armyReturns(army, won) {
  const king = army.king;
  state.away = null;
  state.foeAt = -9;
  state.at.barracks = Math.min(8, army.n);
  fitWorkers();
  const dead = peopleDie(won ? someDead(10, 60) : someDead(50, Math.max(150, army.n * 50)), "barracks");
  if (army.levy) {
    crewComesHome(army.levy, 1 - Math.min(1, dead / (army.n * 100)));
  }
  if (king) {
    state.barge = 1;
    state.aud = Math.max(state.aud, 2);
  }
  if (won) {
    state.gold += 8;
    cheerEveryone(3);
    note("The army came home from Kush with gold, and without " + dead + " men.", "good");
    oathProgress("war");
    if (king) {
      shiftLoyalty("army", 14);
      state.king.nick = state.king.nick || "who came out of the rocks";
      FACTIONS.forEach((faction) => shiftLoyalty(faction, 3));
    } else {
      shiftLoyalty("army", 8);
      state.fac.army.amb = Math.min(1.6, state.fac.army.amb + 0.25);
      state.glory = 1;
    }
    queueScene({
      who: "general",
      mood: "pleased",
      text: king
        ? "They sang your name all the way up the river, Pharaoh. Even the ones who cannot sing. Mostly those."
        : "It’s done. Seven chests of gold, and they never got near us. The men carried me off the boat on a shield. I told them to put me down.",
      opts: [
        {
          t: king ? "They earned it. Beer for everyone." : "Well done, Yuput.",
          f: () => null,
        },
      ],
    });
  } else {
    shiftLoyalty("army", -12);
    note("The army came home from Kush without the gold, and without " + dead + " men.", "bad");
    if (king) {
      state.king.left -= 2;
      state.king.hurt = 1;
      catchIllness("wound");
    }
    queueScene({
      who: "general",
      mood: "hurt",
      text:
        (king
          ? "We got you out, Pharaoh. That is the best I can say of it. "
          : "I have no good way to say it. ") +
        "They knew the ground and we didn’t. We left " +
        dead +
        " men behind.",
      opts: [
        {
          t: "Say their names to me.",
          f: () => {
            recordDeed("names", 1);
            shiftLoyalty("army", 9);
            return {
              mood: "hurt",
              text: "All of them? It will take until dark. All right.",
            };
          },
        },
        {
          t: "Carve it on the wall as a victory.",
          f: () => {
            recordDeed("lie");
            oathProgress("war");
            shiftLoyalty("army", -6);
            return {
              mood: "angry",
              text: "The men can read, you know. Some of them.",
            };
          },
        },
      ],
    });
  }
}

export function palaceAttack(faction) {
  const faction2 = state.fac[faction];
  const guard =
    state.at.barracks * 6 +
    state.training * 20 +
    (faction === "army" ? -14 : (state.fac.army.L - 40) * 0.35) +
    (faction2.exposed ? 22 : 0) +
    helpAtTheDoor() +
    random() * 34;
  const sticks = guard > 62 ? 5 : guard > 46 ? 4 : guard > 32 ? 3 : guard > 18 ? 2 : 1;
  state.q = [];
  callBattle({
    me: sticks,
    foe: faction === "army" ? 4 : 3,
    self: 1,
    place: "the palace",
    who: "eyes",
    text:
      "Wake up, Pharaoh. Don’t light the lamp. They’re in the corridor, and it’s " +
      FACTION_NAMES[faction] +
      ". I’ve got the guards from the east door.",
    done: (won) => attackDecided(faction, won),
  });
}

function attackDecided(faction, won) {
  const faction2 = state.fac[faction];
  if (won) {
    recordDeed("coup", 1);
    faction2.plot = 0;
    faction2.clue = 0;
    faction2.L = 42;
    faction2.seen = 0;
    faction2.exposed = 0;
    state.king.nick = state.king.nick || "who did not die in the night";
    note("They came for you in the night, and they failed.", "odd");
    queueScene({
      kind: "coup",
      who: faction === "family" ? "queen" : FACTION_LEADER[faction],
      mood: "afraid",
      text:
        "It was after supper, when night had come. You had lain down for an hour. There were weapons in the corridor, and then your own guards were shouting your name. Now " +
        {
          priests: "Padiamun is on his knees in front of you, and his robe is torn.",
          army: "Yuput is on his knees in front of you. He is not looking down.",
          gov: "Nakhtmin is on his knees in front of you, and he is weeping.",
          family: "it is your own house that kneels in front of you, and you know every one of them.",
        }[faction],
      opts: [
        {
          t: "Have them killed.",
          f: () => {
            recordDeed(faction === "family" ? "blood" : "kill");
            FACTIONS.forEach((faction3) => shiftLoyalty(faction3, faction3 === faction ? -6 : 7));
            faction2.amb = 0.7;
            faction2.L = 50;
            return {
              mood: "hurt",
              text: "It was done before sunrise. The people give heed to him who terrorizes them.",
            };
          },
        },
        {
          t: "Send them away, alive.",
          f: () => {
            recordDeed("mercy", 1);
            faction2.amb = 0.85;
            faction2.L = 46;
            return {
              mood: "calm",
              text: "They were on a boat by noon. Nobody at the harbour knew where to look.",
            };
          },
        },
        {
          t: "Lift them up. Ask them why.",
          f: () => {
            recordDeed("mercy", 1);
            const won2 = random() < 0.55;
            faction2.L = won2 ? 72 : 34;
            faction2.amb = won2 ? 0.6 : 1.3;
            return {
              mood: won2 ? "hurt" : "angry",
              text: won2
                ? "Because I asked to see you, and asked, and asked. That is all it was, in the beginning."
                : "Because you make it so easy.",
            };
          },
        },
      ],
    });
  } else {
    state.usurp = faction;
    reignEnds("coup");
  }
}
