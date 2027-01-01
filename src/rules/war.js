// Raids, marching out, and the army coming home.
import { palaceGuard } from "../palace/store.js";
import { companiesAbroad, companiesComeHome, companiesMarch } from "../army/army-season.js";
import { companiesAt, feelingOf, menIn, THEBES } from "../army/companies.js";
import { comparedInWords, sizeInWords } from "../army/words.js";
import { armyFindsStone, enemyStoneAbroad } from "../events/enemy-stone.js";
import { victoryStela } from "../events/victory-stela.js";
import { smitingWall } from "../text/walls.js";
import { landIsTaken, WARS } from "../lands/all-lands.js";
import { comeBackLater } from "./later.js";
import { rememberWrong } from "../invasion/enemies.js";
import { lostToTheirOwn, theirAttack, theyKneel } from "../marriage/hurt.js";
import { partnerIs } from "../marriage/store.js";
import { clamp } from "../lib/maths.js";
import { spyAnswersForIt, spyRead, spyToCommander, wasMisled, whatWeBelieved } from "../army/spy.js";
import { armyStrength, callBattle } from "./battle.js";
import { crewsOf, MARCHING } from "./city-crews.js";
import { isWarriorTown, movesCity, remembers, townHears } from "./city-moods.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { catchIllness } from "./doctor.js";
import { FACTION_LEADER, FACTIONS } from "./factions.js";
import { askForCrew, crewComesHome, crewMarches, crewWorthTaking } from "./crews.js";
import { peopleDie, someDead } from "./deaths.js";
import { oathProgress } from "./king.js";
import { commanderOnWeapons } from "./metals.js";
import { putUpMemorial } from "./memorials.js";
import { cheerEveryone } from "./moods.js";
import { deedPullsKing } from "./nature.js";
import { inTheirNames, nameOfPost } from "./people-names.js";
import { plottersOnTheNight } from "./plotters.js";
import { withQuestions } from "./questions.js";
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
    delete state.foeRead;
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
  const read = spyRead();
  const foe = read
    ? read.foe
    : clamp(state.foe + (state.pers.general.honest > 0.5 ? 0 : pick([-1, -1, 1])), 1, 5);
  return withQuestions({
    who: "general",
    mood: "pleased",
    text:
      (WARS[state.conquest]?.council ?? "There’s gold in Kush, Pharaoh, and there isn’t a wall around it.") +
      " With the men that we have, I’d call us " +
      sizeInWords(strength) +
      "." +
      commanderOnWeapons() +
      " " +
      (read
        ? spyToCommander() + comparedInWords(strength, foe)
        : "Nobody has been there to count them, so this is my own guess. " + comparedInWords(strength, foe)) +
      " If we go, will you lead them yourself, or shall I?",
    asks: [howSureIsHe()],
    opts: [
      {
        t: "You do, Yuput.",
        sub: "They will be gone two seasons",
        f: () => {
          deedPullsKing("letsOthersGo");
          marchOut(false);
          return {
            mood: "pleased",
            text: "Then we’ll be gone for two seasons, and I’ll send word when we’ve found them. The men will be sorry that you aren’t coming, but I’ll sleep better, because I’ll only have the enemy to worry about.",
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
          state.conquest = null;
          deedPullsKing("waits");
          shiftLoyalty("army", -3);
          return {
            mood: "angry",
            text: "As you wish, my lord. I’ve told the men to be ready twice this year, and they’ve started to smile when I say it. It would be easier for me if you gave me a day.",
          };
        },
      },
    ],
  });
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
    spy: spyRead() ? { ...spyRead(), n: nameOfPost("eyes") } : undefined,
    take: state.conquest || undefined,
  };
  companiesMarch();
  state.conquest = null;
  state.levy = null;
  state.at.barracks = 0;
  crewsOf("barracks").forEach((crew) => (crew.place = MARCHING));
  if (kingLeads) {
    deedPullsKing("leads");
    spendWholeSeason();
  }
  const way = WARS[state.away.take]?.marched ?? "south";
  note(kingLeads ? `You marched ${way} with the army.` : `Yuput marched ${way} with the army.`);
  fitWorkers();
}

// What he answers depends on whether anybody has counted them, and on whether he's honest about not knowing.
function howSureIsHe() {
  const honest = state.pers.general.honest > 0.5;
  return {
    t: "How sure are you of that?",
    mood: spyRead() || honest ? "calm" : "angry",
    text: spyRead()
      ? "I’m as sure as I can be, Pharaoh, because Senu’s man lay on a hill for two days and watched the cooking fires. What he couldn’t see from there is how well they’ll fight on their own ground."
      : honest
        ? "I’m not sure of it, Pharaoh. I’ve talked to the traders who come from there, and I’ve taken away a little because traders like to frighten people. If it were my choice, I’d have Senu send somebody to count them before we go."
        : "I’ve been fighting them since I was a boy, Pharaoh, and I don’t need somebody to hide behind a bush and count them for me. The men are ready now, and every week that we wait is a week for Kush to hear about it.",
  };
}

function askWhoRules() {
  const choices = [
    {
      t: inTheirNames(COURT.queen.n) + (", your " + partnerIs()),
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
  const wantsTheChair = state.pers.vizier && state.pers.vizier.greed > 0.6;
  state.q.unshift(
    withQuestions({
      who: "vizier",
      mood: "calm",
      text: "Then somebody has to sit in that chair while you’re gone, Pharaoh. I’d ask you to name them today, in front of everybody, because if you don’t choose somebody, then somebody will choose himself. Who is it to be?",
      asks: [
        {
          t: "Who would you choose?",
          mood: wantsTheChair ? "pleased" : "calm",
          text: wantsTheChair
            ? "I wouldn’t like to put myself forward, Pharaoh. But I already know where everything is, and nobody would have to be taught anything, and I could begin this afternoon if you wished. I only mention it because you asked me."
            : "I’d choose somebody from your own house, Pharaoh, and I say that although I could do the work myself. People will wait for you if one of your family is sitting there. If it’s me, they’ll begin to wonder whether you’re coming back.",
        },
      ],
      opts: choices,
    }),
  );
}

function askWhichRoad() {
  queueScene({
    who: "general",
    mood: "afraid",
    text: "How is it, that we should go upon this road, which threatens to be narrow? There are two other roads, and they are wide. Let our victorious lord proceed upon the road he desires; but cause us not to go by a difficult road.",
    asks: [
      {
        t: "What’s wrong with the narrow road?",
        mood: "afraid",
        text: "It’s so narrow that we’d have to go through it one behind another, Pharaoh. If they’re waiting for us, the first of us will be fighting while the last of us are still a day’s walk behind. If they aren’t waiting, then we’ll be standing behind them before they know that we’ve left home. I can’t tell you which it is.",
      },
    ],
    opts: [
      {
        t: "We take the narrow road. They won’t expect it.",
        f: () => {
          state.away.lead = random() < 0.62 ? 0.3 : -0.25;
          return {
            mood: state.away.lead > 0 ? "pleased" : "hurt",
            text:
              state.away.lead > 0
                ? "We went through one behind another for a whole day, and I thought that you’d killed us all. Then we came out of the rocks, and they were standing with their backs to us, watching the end of the wide road."
                : "We had to leave the carts, Pharaoh, and there were men who fell and couldn’t be reached. The rest of us came out one at a time, and it was dark before I’d counted them.",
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
            text: "It’s three days longer, Pharaoh, and they’ll know that we’re coming. But there’s water on it, and I’ll be able to see all of my men at once.",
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
        ? "To my father the pharaoh, with the army. Everything is very well here, and nobody is ill. We had a feast, because everyone looked sad when the army had gone, and more people came to it than I thought would come. If the vizier writes to you about the granary, please read my letter first. Come home soon."
        : "To my father the pharaoh, with the army. I sat in the chair all day, and I listened to eleven people. I think that nine of them were lying, because they told me how clever I was before they told me what they wanted. I gave them nothing, and I said that you would hear about it. Come home soon.",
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
          ? "Your governors have all come to see me since you left, one at a time, and each of them has brought a present and asked for something that you had already refused. I kept the presents and refused them again. The children ask every evening how far away you are. Please eat, even when you don’t feel like it."
          : "Pharaoh, I hope that this finds you in health. The grain has been counted, and the two scribes who counted it are no longer speaking to each other. A crocodile has got into the garden pool, and we are waiting for it to leave. The governors ask me every day when you will be back, and I tell them that it will be sooner than they think.",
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
    // Taking the country means taking Napata, which has walls.
    foe: clamp(away.foe + (away.take ? 1 : 0), 1, 5),
    see: away.see,
    self: king,
    companies: companiesAbroad(),
    place: WARS[away.take]?.place ?? "Kush",
    text: king
      ? (WARS[away.take]?.meet ??
        "That’s their camp, Pharaoh, on the other side of the wadi. They’ve seen us, and they’ve put their fires out, so I don’t think that they mean to wait until morning.")
      : (WARS[away.take]?.runner ??
        "A runner has come from Kush, Pharaoh. The two armies have met at the wadi, and Yuput has sent him to ask what you want done."),
    done: (won, fallen) => armyReturns(away, won, fallen),
  });
}

// He tells you the truth about it, even when it was your choice that did the harm.
function whyWeLost(army) {
  return army.lead < 0
    ? "It was the narrow road, Pharaoh. We came out of it tired and in pieces, and we had to fight before the last of us had arrived. I’ve asked myself whether I ought to have argued with you for longer."
    : wasMisled(army)
      ? whatWeBelieved()
      : !army.see
        ? "We didn’t know how many of them there were, Pharaoh. I’d told you what I thought, and it was a guess, and I let myself forget that it was a guess. I should have sent somebody to look at them before we ever left."
        : army.me < army.foe
          ? "There were more of them, Pharaoh, and they were better at it. We knew that before we went, because they’d been counted for us, and I believed that our men would make up the difference. They tried to."
          : "I don’t know, Pharaoh, and I’ve thought about nothing else on the way home. We had the men and we had the ground that we wanted, and then one part of the line stepped back, and the men beside them saw it. After that I couldn’t make myself heard.";
}

// The towns whose men went. A warrior town is proud of a victory, and none of them forgets the men who aren't there. Gives
// back what the view goes to look at.
function townsAfterWar(sent, won) {
  const lost = {};
  for (const { crew, men } of sent) {
    lost[crew.city] = (lost[crew.city] || 0) + men - crew.men;
  }
  const cities = Object.keys(lost)
    .map(Number)
    .filter((city) => !state.cities[city].dead && !state.cities[city].held)
    .sort((one, other) => lost[other] - lost[one]);
  const proud = won ? cities.filter(isWarriorTown) : [];
  proud.forEach((city) => movesCity(city, 8, "menWon"));
  const mourning = cities.find((city) => lost[city] && !proud.includes(city));
  if (mourning !== undefined && state.cities[mourning].recalls?.menLost?.turn !== state.turn) {
    remembers(mourning, "menLost", 0, lost[mourning]);
  }
  return [
    ...(mourning === undefined ? [] : [townHears(mourning, "menLost", 1, lost[mourning])]),
    ...(proud.length ? [townHears(proud[0], "menWon")] : []),
  ];
}

// The city that most of the dead came from puts up the stone for all of them.
function whoseDead(sent, companies) {
  const lost = {};
  for (const { crew, men } of sent) {
    lost[crew.city] = (lost[crew.city] || 0) + men - crew.men;
  }
  for (const { home } of companies) {
    lost[home] = (lost[home] || 0) + 1;
  }
  const [home] = Object.keys(lost)
    .map(Number)
    .filter((city) => lost[city] > 0 && !state.cities[city].dead && !state.cities[city].held)
    .sort((one, other) => lost[other] - lost[one]);
  return home ?? THEBES;
}

// `fallen` are the dead of the companies. The crews from the barracks have theirs counted here.
function armyReturns(army, won, fallen) {
  const king = army.king;
  const from = WARS[army.take]?.place ?? "Kush";
  state.away = null;
  const companies = companiesAbroad();
  companiesComeHome();
  state.foeAt = -9;
  const sent = crewsOf(MARCHING).map((crew) => ({ crew, men: crew.men }));
  sent.forEach(({ crew }) => (crew.place = "barracks"));
  state.at.barracks = Math.min(8, army.n);
  fitWorkers();
  const ofCrews = army.n
    ? peopleDie(won ? someDead(10, 60) : someDead(50, Math.max(150, army.n * 50)), "barracks")
    : 0;
  const dead = ofCrews + fallen;
  putUpMemorial(whoseDead(sent, companies), dead);
  const towns = townsAfterWar(sent, won);
  if (army.levy) {
    crewComesHome(army.levy, 1 - Math.min(1, ofCrews / (army.n * 100)));
  }
  if (king) {
    state.barge = 1;
    state.aud = Math.max(state.aud, 2);
  }
  if (won) {
    state.gold += 8;
    cheerEveryone(3);
    note("The army came home from " + from + " with gold, and without " + dead + " men.", "good");
    oathProgress("war");
    rememberWrong(WARS[army.take]?.foe ?? "kush", { led: king ? 1 : 0 });
    if (king) {
      shiftLoyalty("army", 14);
      state.king.nick = state.king.nick || "who came out of the rocks";
      FACTIONS.forEach((faction) => shiftLoyalty(faction, 3));
    } else {
      shiftLoyalty("army", 8);
      state.fac.army.amb = Math.min(1.6, state.fac.army.amb + 0.25);
      state.glory = 1;
    }
    if (army.take) {
      landIsTaken(army.take);
    }
    victoryStela({ foe: WARS[army.take]?.foe ?? "kush", led: king ? 1 : 0 });
    queueScene({
      who: "general",
      look: { towns },
      mood: "pleased",
      text: king
        ? "They’ve been singing your name since we came in sight of the first houses, Pharaoh. I’ve fought beside some of these men for twenty years, and I’ve never known them to sing about a pharaoh before, because they’d never seen one so close."
        : "It’s done, Pharaoh. We’ve brought back seven chests of gold, and I’ve had them sealed so that nobody can say they were heavier when we left. You’ll hear that the men carried me off the boat on a shield. I told them to put me down, and I’d like you to hear that from me as well.",
      asks: king
        ? [
            {
              t: "Who fought best?",
              does: () => comeBackLater("the-baker", 1),
              mood: "calm",
              text: "There’s a baker from Bubastis who’d never held a spear before this year. When the line broke on the left, he stood in the gap and shouted at the others until they came back, and I don’t think that he knew any of their names. He hasn’t told anybody about it. I’ll send him to you.",
            },
          ]
        : [
            {
              t: "Why did they carry you?",
              mood: state.fac.army.amb > 1.2 ? "pleased" : "calm",
              text:
                state.fac.army.amb > 1.2
                  ? "Because they wanted to thank somebody, Pharaoh, and I was the one who was there. I’d be lying if I told you that I hadn’t enjoyed it. They’ve asked me when we’re going again, and I said that they’d have to ask you."
                  : "They’d been drinking since the last bend in the river, Pharaoh, and they’d have carried the cook if I hadn’t been nearer. I’ve told them that it was your gold and your war. Most of them were sober enough to hear me.",
            },
          ],
      opts: [
        {
          t: king ? "They earned it. Beer for everyone." : "Well done, Yuput.",
          f: () => null,
        },
      ],
    });
    armyFindsStone(WARS[army.take]?.foe ?? "kush");
  } else {
    enemyStoneAbroad({ foe: WARS[army.take]?.foe ?? "kush", led: king ? 1 : 0 });
    shiftLoyalty("army", -12);
    note("The army came home from " + from + " without the gold, and without " + dead + " men.", "bad");
    if (king) {
      state.king.left -= 2;
      state.king.hurt = 1;
      catchIllness("wound");
    }
    queueScene({
      who: "general",
      look: { towns },
      mood: "hurt",
      asks: [{ t: "What went wrong?", mood: "hurt", text: whyWeLost(army) }],
      text:
        (king
          ? "We got you out alive, Pharaoh, and there’s nothing else about it that I can call good. "
          : "We lost, Pharaoh. ") +
        "They knew the ground and we didn’t. We left " +
        dead +
        " men behind.",
      opts: [
        {
          t: "Say their names to me.",
          unlike: "very guarded, very harsh",
          f: () => {
            recordDeed("names", 1);
            comeBackLater("a-sister-came", 3);
            shiftLoyalty("army", 9);
            return {
              mood: "hurt",
              text: "It will take until dark, Pharaoh, because I know all of them, and I know where most of them came from. I’ll start with the youngest.",
            };
          },
        },
        {
          t: "Carve it on the wall as a victory.",
          unlike: "very open",
          f: () => {
            recordDeed("lie");
            comeBackLater("somebody-reads-the-wall", [1, 2]);
            oathProgress("war");
            shiftLoyalty("army", -6);
            return {
              mood: "angry",
              // The same picture as for a battle that was won.
              wall: smitingWall(WARS[army.take]?.foe ?? "kush"),
              text: "Some of the men can read, my lord, and the ones who can will tell the others what it says. They’ll walk past that wall every day. I’ll give the order, but I won’t be able to explain it to them.",
            };
          },
        },
      ],
    });
    spyAnswersForIt(army);
  }
}

// The companies at Thebes come running for a pharaoh whom they know. If it's their own commander who has come for you, then
// it depends on which of you they'd rather follow.
function companiesAtTheDoor(faction) {
  const list = companiesAt(THEBES);
  const { you, his } = feelingOf(list);
  return (menIn(list) / 100) * (faction === "army" ? (you - his) / 8 : 3 + (you - 40) / 10);
}

export function palaceAttack(faction) {
  const faction2 = state.fac[faction];
  const theirs = plottersOnTheNight(faction);
  const home = faction === "family" ? theirAttack() : null;
  const guard =
    state.at.barracks * 6 +
    state.training * 20 +
    (faction === "army" ? -14 : (state.fac.army.L - 40) * 0.35) +
    (faction2.exposed ? 22 : 0) +
    helpAtTheDoor() +
    companiesAtTheDoor(faction) +
    theirs.guard +
    palaceGuard(faction) +
    random() * 34;
  const sticks = guard > 62 ? 5 : guard > 46 ? 4 : guard > 32 ? 3 : guard > 18 ? 2 : 1;
  state.q = [];
  callBattle({
    me: sticks,
    foe: (faction === "army" ? 4 : 3) + theirs.more + (home?.more ?? 0),
    self: 1,
    place: "the palace",
    who: "eyes",
    text:
      (home?.text ??
        "Wake up, Pharaoh, and don’t light the lamp. There are armed people in the corridor, and it’s " +
          FACTION_NAMES[faction] +
          " who sent them. I’ve brought the guards from the east door, but I don’t know which of the others we can trust.") +
      theirs.text,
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
    const kneeling = faction === "family" ? theyKneel() : null;
    if (kneeling) {
      queueScene(kneeling);
      return;
    }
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
          unlike: "gentle",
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
          unlike: "very harsh",
          f: () => {
            recordDeed("mercy", 1);
            faction2.amb = 0.85;
            comeBackLater("letter-from-the-sent-away", 9);
            faction2.L = 46;
            return {
              mood: "calm",
              text: "They were on a boat by noon. A crowd had gone down to the harbour to shout at them, but when they came past in the clothes that they’d been taken in, nobody shouted.",
            };
          },
        },
        {
          t: "Lift them up. Ask them why.",
          unlike: "very harsh",
          f: () => {
            recordDeed("mercy", 1);
            const won2 = random() < 0.55;
            faction2.L = won2 ? 72 : 34;
            faction2.amb = won2 ? 0.6 : 1.3;
            return {
              mood: won2 ? "hurt" : "angry",
              text: won2
                ? "I asked to see you, and I was told to come back, and I asked again. I did that for a year. In the beginning I only wanted you to listen to me, and by the time that I wanted something else, I couldn’t have told you when it had changed."
                : "Because I could. You should ask your guards how long they stood and talked to me before one of them thought of drawing a sword.",
            };
          },
        },
      ],
    });
  } else {
    state.usurp = faction === "family" && lostToTheirOwn() ? "partner" : faction;
    reignEnds("coup");
  }
}
