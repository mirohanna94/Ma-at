// The king: oaths, traits, wine and ruling through hard times.
import { clamp } from "../lib/maths.js";
import { crewsOf } from "./city-crews.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { FACTIONS } from "./factions.js";
import { cheerEveryone } from "./moods.js";
import { deedPullsKing } from "./nature.js";
import { randInt, random } from "./random.js";
import { state } from "./state.js";
import { fitWorkers } from "./work.js";
import { CITIES } from "../text/cities.js";
import { OATHS } from "../text/oaths.js";

export function makeKing(name, female, traits, age, from) {
  return {
    n: name,
    f: female,
    tr: traits,
    age,
    from,
    nick: "",
    ill: null,
    warned: 0,
    t0: state.turn,
    book: [],
    left: randInt(14, 21),
    hurt: 0,
    oath: null,
    oathAt: 0,
    done: 0,
    met: 0,
    fed: 1,
    start: state.year,
  };
}

function offerOaths() {
  const traits = state.king.tr;
  const weights = {
    builder: 1 + traits[3] * 0.35,
    warrior: 1 + (3 - traits[0]) * 0.5,
    pious: 1 + (3 - traits[2]) * 0.5,
    giver: 1 + (3 - traits[3]) * 0.5,
  };
  const parts = [];
  while (parts.length < 3) {
    const oaths = Object.keys(weights).filter((item) => !parts.includes(item));
    const total = oaths.reduce((soFar, item) => soFar + weights[item], 0);
    let left = random() * total;
    for (const oath of oaths) {
      left -= weights[oath];
      if (left <= 0) {
        parts.push(oath);
        break;
      }
    }
  }
  return parts;
}

function swearOath(oath) {
  const king = state.king;
  king.oath = oath;
  king.done = 0;
  king.met = 0;
  king.oathAt = state.turn;
  if (oath === "build") {
    king.done = 0;
  }
  note("You swore: " + OATHS[oath].n, "oath");
}

export function askForOath() {
  const king = state.king;
  queueScene({
    kind: "crown",
    who: "priest",
    mood: "calm",
    text:
      (state.reign === 1
        ? "Your father is in his tomb, and nobody after him will be called Ramesses. The Two Lands are yours, or half of them are. "
        : "The old pharaoh is in the west. ") +
      "The crowns are on your head, " +
      king.n +
      ". The court is listening. What do you swear?",
    opts: offerOaths().map((item) => ({
      t: OATHS[item].n,
      sub: OATHS[item].s,
      f: () => {
        swearOath(item);
        return null;
      },
    })),
  });
}

export function closeVineyards(closed) {
  state.dry = closed;
  if (closed) {
    cheerEveryone(-3);
    shiftLoyalty("gov", -5);
    state.at.vines = 0;
    crewsOf("vines").forEach((crew) => (crew.place = null));
    fitWorkers();
    note("The vineyards are closed. No wine is made in Egypt now.", "odd");
  } else {
    cheerEveryone(3);
    note("The vineyards are open again.", "odd");
  }
}

export function oathProgress(kind, amount = 1) {
  if (kind === "offer") {
    deedPullsKing("offered");
  }
  const king = state.king;
  const oath = OATHS[king.oath];
  if (!(!oath || oath.k !== kind || king.met)) {
    king.done += amount;
    if (king.done >= oath.need && kind !== "fed") {
      king.met = 1;
      note("Your oath is kept.", "good");
      queueScene({
        who: "vizier",
        mood: "pleased",
        text: "It is done, Pharaoh. What you swore in front of the whole court, you have done. They are singing about it at the harbour, badly.",
        opts: [
          {
            t: "Let them sing.",
            f: () => {
              FACTIONS.forEach((faction) => shiftLoyalty(faction, 4));
              return null;
            },
          },
        ],
      });
    }
  }
}

export function wineAndVineyards() {
  const king = state.king;
  state.tired = 0;
  if (state.dry) {
    cheerEveryone(-0.4);
  }
  if (king.drying) {
    king.drying--;
  } else if (king.wine === "drink") {
    if (state.wine > 0) {
      state.wine--;
    }
    king.bad = (king.bad || 0) + 1;
    if (king.bad % 4 === 0) {
      king.left--;
    }
  }
  if (!king.wine && (king.cups || 0) >= 3 && random() < 0.12) {
    king.wine = "drink";
  }
  if (state.q.length < 2 && king.wine === "drink" && !king.told && random() < 0.45) {
    king.told = 1;
    queueScene({
      who: "queen",
      mood: "hurt",
      text: "You had a cup before you’d put your sandals on. I’m not angry. I counted, that’s all. I’ve been counting since the flood.",
      opts: [
        {
          t: "Pour it out. All of it.",
          sub: "Costs all your wine. You’ll have a month less for two seasons",
          f: () => {
            state.wine = 0;
            king.drying = 2;
            shiftLoyalty("family", 14);
            state.kids.forEach((child) => (child.love = clamp(child.love + 5, 0, 100)));
            if (random() < 0.68) {
              king.wine = "sober";
              king.left += 2;
              king.nick = king.nick || "who put the cup down";
              return {
                mood: "hurt",
                text: "I’ll be here. It’s going to be a horrible month, and I’ll be here for all of it.",
              };
            }
            king.told = 0;
            return {
              mood: "hurt",
              text: "All right. I’ll be here. ... And if it doesn’t work the first time, then we’ll pour it out again.",
            };
          },
        },
        {
          t: "It helps me sleep.",
          f: () => {
            shiftLoyalty("family", -9);
            state.kids.forEach((child) => (child.love = clamp(child.love - 3, 0, 100)));
            return {
              mood: "hurt",
              text: "It helps you not be here.",
            };
          },
        },
      ],
    });
  }
  if (state.q.length < 2 && king.wine === "hate" && !state.dry && !king.asked1) {
    king.asked1 = 1;
    queueScene({
      who: "vizier",
      mood: "calm",
      text: "There isn’t a jar left on your table, Pharaoh, and nobody’s asked why. The vineyards are yours now. The overseer wants to know if he should prune them or burn them.",
      opts: [
        {
          t: "Burn them.",
          sub: "No more wine is made in Egypt",
          f: () => {
            closeVineyards(1);
            return {
              mood: "calm",
              text: "Yes, Pharaoh. ... He did ask me to say that they’re a hundred years old.",
            };
          },
        },
        {
          t: "Prune them. It isn’t the vine’s fault.",
          f: () => ({
            mood: "pleased",
            text: "I’ll tell him. He’ll cry, but then he always does.",
          }),
        },
      ],
    });
  }
  if (state.dry && !state.cities[5].dead && state.q.length < 2 && !state.TK.smug && random() < 0.14) {
    state.TK.smug = 1;
    queueScene({
      who: "governor",
      mood: "calm",
      text: "It’s about the wine that nobody makes, great lord. There’s rather a lot of it. It comes in from the marshes at night, in jars marked “fish.” It’s stronger than yours was, and it’s made two men blind.",
      opts: [
        {
          t: "Open the vineyards again. At least I know what’s in mine.",
          f: () => {
            closeVineyards(0);
            return {
              mood: "pleased",
              text: "I’ll tell them, great lord. The fish trade will collapse.",
            };
          },
        },
        {
          t: "Find who’s selling it, and sink the boats.",
          f: () => {
            const city = state.cities[5];
            city.bond = clamp(city.bond - 14, 0, 100);
            shiftLoyalty("army", 4);
            cheerEveryone(-2);
            return {
              mood: "afraid",
              text: "It was the chief of Sais, mostly. He says he had no idea. He was holding a cup when he said it.",
            };
          },
        },
        {
          t: "Pay the healers to look after the ones it’s hurt.",
          unlike: "very grasping",
          sub: "Costs 2 gold",
          ok: () => state.gold >= 2,
          f: () => {
            state.gold -= 2;
            cheerEveryone(4);
            recordDeed("fed", 1);
            return {
              mood: "pleased",
              text: "They came in through the back, so that nobody would see them. There was a queue.",
            };
          },
        },
      ],
    });
  }
  const cityIndex = state.cities.findIndex(
    (city) => city.feasts >= 2 && !city.sot && !city.dead && !city.held && !city.noble.plain,
  );
  if (cityIndex >= 0 && state.q.length < 2 && random() < 0.35) {
    const city = state.cities[cityIndex];
    const noble = city.noble;
    const himHer = noble.f ? "her" : "him";
    const heShe = noble.f ? "she" : "he";
    city.sot = 1;
    queueScene({
      who: "folk",
      mood: "hurt",
      text:
        "We came up from " +
        CITIES[cityIndex].n +
        ". The wine you sent for the city was lovely. " +
        noble.n +
        " hasn’t stopped. " +
        (noble.f ? "She" : "He") +
        " judges cases lying down now. Last week " +
        heShe +
        " gave the same field to three people.",
      opts: [
        {
          t: "I’ll send my doctor, and somebody to run things until it’s over.",
          sub: "Costs 1 gold",
          ok: () => state.gold >= 1,
          f: () => {
            state.gold--;
            city.folk = clamp(city.folk + 9, 0, 100);
            city.bond = clamp(city.bond + 8, 0, 100);
            city.feasts = 0;
            return {
              mood: "pleased",
              text:
                (noble.f ? "She" : "He") +
                " said that " +
                heShe +
                "’d been waiting for someone to ask. I thought " +
                heShe +
                "’d shout.",
            };
          },
        },
        {
          t: "Tell " + himHer + " that the pharaoh said to stop.",
          f: () => {
            city.folk = clamp(city.folk - 6, 0, 100);
            city.bond = clamp(city.bond - 6, 0, 100);
            return {
              mood: "hurt",
              text:
                "We’ll tell " +
                himHer +
                ". We’ve told " +
                himHer +
                ". It isn’t that " +
                heShe +
                " doesn’t know.",
            };
          },
        },
        {
          t: "Which of the three has got the field?",
          unlike: "very open",
          f: () => {
            city.folk = clamp(city.folk - 9, 0, 100);
            recordDeed("deaf");
            return {
              mood: "angry",
              text: "That’s what you heard?",
            };
          },
        },
      ],
    });
  }
}

export function changeOfHeart() {
  const king = state.king;
  if (
    king.met ||
    king.changed ||
    state.turn - king.oathAt < 5 ||
    state.over ||
    state.q.some((scene) => scene.kind === "end")
  ) {
    return;
  }
  let child = null;
  let line = "";
  if (king.tr[2] <= 1 && state.temple >= 2 && king.oath !== "pious") {
    child = "pious";
    line =
      "You fell asleep on the temple floor, Pharaoh, and we didn’t like to wake you. You spoke in your sleep. You said the same words three times. Do you want me to tell you what they were?";
  } else if (king.hurt && king.tr[3] <= 1 && king.oath !== "giver") {
    child = "giver";
    line =
      "While you were ill, people left bread at the palace gate. Bread, Pharaoh, from people who had none. I thought you should know that before you got up.";
  }
  if (child) {
    king.changed = 1;
    queueScene({
      who: child === "pious" ? "priest" : "queen",
      mood: "calm",
      text: line,
      opts: [
        {
          t: "I will swear again: " + OATHS[child].n,
          sub: "Your old oath is set aside",
          f: () => {
            swearOath(child);
            if (child === "giver") {
              king.fed = 1;
              king.brk = 0;
            }
            return {
              mood: "pleased",
              text: "Then it’s sworn. I heard it, and so did they.",
            };
          },
        },
        {
          t: "I have already sworn.",
          f: () => null,
        },
      ],
    });
  }
}
