// The royal children: traits, love, favour and what they do.
import { clamp } from "../lib/maths.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { clearHeir } from "./moods.js";
import { heShe, HeShe, himHer } from "./pronouns.js";
import { pick, randInt, random } from "./random.js";
import { state } from "./state.js";
import { CHILD_NAMES } from "../text/people.js";

export function hasTrait(child, trait) {
  return child.tr[trait] <= 1;
}

export function takeName(names) {
  state.used = state.used || [];
  const names2 = names.filter((name) => !state.used.includes(name));
  const choice = pick(names2.length ? names2 : names);
  state.used.push(choice);
  return choice;
}

function nextId() {
  return (state.nid = (state.nid || 0) + 1);
}

export function writeInBook(child, plain, fond, sour, year) {
  if (!child) {
    return;
  }
  child.book = child.book || [];
  const like = child.like ?? 0;
  child.book.push({
    y: year ?? state.year,
    r: state.reign,
    t: like > 0.6 && fond ? fond : like < -0.6 && sour ? sour : plain,
  });
  if (child.book.length > 14) {
    child.book.splice(1, 1);
  }
}

export function newChild(parent, age, girl) {
  const traits = [0, 1, 2, 3, 4].map((item) =>
    parent && random() < 0.55
      ? clamp(parent[item] + randInt(-1, 1), 0, 3)
      : [0, 1, 1, 2, 2, 3][(random() * 6) | 0],
  );
  const child = {
    id: nextId(),
    n: takeName(girl ? CHILD_NAMES.d : CHILD_NAMES.s),
    f: !!girl,
    age,
    tr: traits,
    fav: randInt(18, 48),
    love: randInt(48, 66),
    nick: "",
    scar: 0,
    at: "home",
    no: 0,
    like: Math.round((random() * 4 - 2) * 10) / 10,
    book: [],
  };
  writeInBook(
    child,
    "Born to the pharaoh and the great wife. Healthy.",
    "Born at sunrise. " + HeShe(child) + " didn’t cry. " + HeShe(child) + " looked at everybody.",
    "Born in the night. It took a very long time and " + heShe(child) + " has been loud ever since.",
    state.year - age,
  );
  return child;
}

export function shiftTraits(child, ...changes) {
  return changes.forEach((item, index) => {
    if (item) {
      child.tr[index] = clamp(child.tr[index] + item, 0, 3);
    }
  });
}

export function addLove(child, change) {
  child.love = clamp(child.love + change, 0, 100);
}

export function addFavour(child, change) {
  child.fav = clamp(child.fav + change, 0, 100);
}

export function giveNickname(child, nickname) {
  if (!child.teeth && (!child.nick || random() < 0.5)) {
    child.nick = nickname;
  }
}

export function whoIs(child) {
  return "kid" + state.kids.indexOf(child);
}

export function kidsAtHome() {
  return state.kids.filter((child) => child.at === "home");
}

export function kidsNearby() {
  return state.kids.filter((child) => ["home", "journey", "fields"].includes(child.at));
}

export function answer(mood, text, extra) {
  return {
    mood,
    text,
    ...extra,
  };
}

export function refusedWish(child, book, wish) {
  const traits = child.tr;
  addLove(child, -24);
  if ((traits[4] >= 2 && (traits[1] >= 2 || traits[0] <= 1) && random() < 0.7) || child.love < 18) {
    child.at = "gone";
    clearHeir(child);
    shiftLoyalty("family", -10);
    recordDeed("forced");
    writeInBook(
      child,
      "Left in the night. The guards were asleep, or said that they were. Not seen again.",
      "Left in the night. I found my good reed pen gone too, and I hope it’s being used.",
      "Left in the night, like a thief.",
    );
    note(child.n + " left the palace in the night.", "bad");
    return {
      who: "queen",
      mood: "hurt",
      text:
        HeShe(child) +
        "’s gone. The bed’s cold and the window’s open. You told " +
        himHer(child) +
        " what " +
        heShe(child) +
        " was born for, and " +
        heShe(child) +
        " left.",
    };
  }
  if (traits[4] <= 1) {
    shiftTraits(child, 0, 0, 0, 0, -1);
    child.duty = 1;
    addLove(child, 10);
    giveNickname(child, "who stayed");
    writeInBook(
      child,
      "Asked to give up the throne. Was refused. Stayed.",
      "Asked to be let go. Was refused. Stayed, and never once made us feel it.",
    );
    return answer("calm", "All right. I’ll do it. I won’t be happy, but I don’t suppose you are either.");
  }
  child.forced = 1;
  shiftTraits(child, 0, 1, 1, 1, 1);
  recordDeed("forced");
  writeInBook(child, "Was refused leave to go to " + book + ". Does what is asked and nothing more.");
  return answer("angry", "Then I’ll sit in it. Don’t ask me to thank you.");
}

export function childDies(child, cause) {
  child.at = "dead";
  child.died = state.year;
  clearHeir(child);
  shiftLoyalty("family", -8);
  state.grief = 3;
  writeInBook(
    child,
    "Died of " + cause + ", aged " + child.age + ".",
    "Died of " + cause + ", aged " + child.age + ". I’ve written this line four times.",
    "Died of " +
      cause +
      ", aged " +
      child.age +
      ". I was not always fair to " +
      himHer(child) +
      " in this book.",
  );
  note(child.n + " has died of " + cause + ".", "bad");
  return {
    who: "queen",
    mood: "hurt",
    text: HeShe(child) + "’s gone. Don’t say anything. Just stand here.",
    opts: [
      {
        t: "Stand there.",
        f: () => null,
      },
    ],
  };
}

export function births() {
  if (state.due && state.turn >= state.due) {
    state.due = 0;
    if (random() < 0.86) {
      const baby = newChild(state.king.tr, 0, random() < 0.5);
      state.kids.push(baby);
      shiftLoyalty("family", 12);
      note("A child was born: " + baby.n + ".", "good");
      queueScene({
        who: "queen",
        mood: "pleased",
        text:
          "Come and look. " +
          (baby.f ? "She" : "He") +
          " has got your ears. I’m sorry about that. " +
          baby.n +
          ". I’ve already told everybody, so you can’t change it.",
        opts: [
          {
            t: "Hello, " + baby.n + ".",
            f: () => {
              addLove(baby, 8);
              return null;
            },
          },
        ],
      });
    } else {
      state.grief = 3;
      shiftLoyalty("family", -4);
      queueScene({
        who: "queen",
        mood: "hurt",
        text: "There isn’t going to be a baby. I don’t want to talk about it. I want you to stay here and not talk about it with me.",
        opts: [
          {
            t: "Stay.",
            f: () => {
              shiftLoyalty("family", 14);
              return null;
            },
          },
          {
            t: "I’m needed in the hall.",
            f: () => {
              shiftLoyalty("family", -14);
              recordDeed("scorn");
              return null;
            },
          },
        ],
      });
    }
  }
}

export function newRoyalChild(parent, age, girl) {
  const baby = newChild(parent, age, girl);
  baby.like = Math.round((baby.like + (state.scribe ? state.scribe.warm : 0)) * 10) / 10;
  return baby;
}

export function heirsAlive() {
  return state.kids.filter((child) => ["home", "journey", "fields"].includes(child.at));
}
