// Naming an heir and who is favoured.
import { childWho } from "../events/events.js";
import { clamp } from "../lib/maths.js";
import { note, recordDeed, shiftLoyalty } from "./chronicle.js";
import { addLove, heirsAlive, writeInBook } from "./family.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";
import { CHILD_TALK } from "../text/child-talk.js";

export function nameHeir(child) {
  const hadHeir = state.heir != null;
  const heirs = heirsAlive();
  const child2 = heirs.filter((item) => item !== child).sort((one, other) => other.fav - one.fav)[0];
  state.heir = state.kids.indexOf(child);
  child.fav = clamp(child.fav + 14, 0, 100);
  child.love = clamp(child.love + 5, 0, 100);
  heirs.forEach((item) => {
    if (item !== child) {
      item.love -= hadHeir ? 16 : 9;
    }
  });
  note("You named " + child.n + " as your heir.");
  writeInBook(
    child,
    "Named heir to the Two Lands.",
    "Named heir to the Two Lands. Good.",
    "Named heir to the Two Lands. We’ll see.",
  );
  if (child2) {
    shiftLoyalty("family", hadHeir ? -13 : child2.fav > child.fav ? -9 : 1);
    if (child.tr[2] === 0 || child.teeth || child.likes) {
      child.did = (child.did || []).filter((item) => item !== "throne");
    }
    return {
      mood: child2.fav > child.fav + 8 ? "afraid" : "calm",
      text:
        child2.fav > child.fav + 8
          ? "Then it’s said. But the court already had a favourite, and it wasn’t " +
            (child.f ? "her" : "him") +
            ". " +
            child2.n +
            " smiled the whole time. Did you see?"
          : "Then it’s said. " +
            child2.n +
            " clapped the loudest. I’ll go and sit with " +
            (child2.f ? "her" : "him") +
            " tonight.",
    };
  }
  shiftLoyalty("family", 2);
  return {
    mood: "pleased",
    text:
      "Then it’s said. " +
      (child.f ? "She" : "He") +
      " went very quiet when I told " +
      (child.f ? "her" : "him") +
      ".",
  };
}

export function whoIsFavoured(children) {
  const [child, child2] = children.slice().sort((element, otherElement) => otherElement.fav - element.fav);
  const gap = child.fav - child2.fav;
  return {
    mood: "calm",
    text:
      gap < 9
        ? "They can’t decide between " +
          child.n +
          " and " +
          child2.n +
          ", so they flatter both. It’s exhausting for everyone."
        : gap < 24
          ? child.n +
            ", a little. They laugh faster at " +
            (child.f ? "her" : "his") +
            " jokes than at " +
            child2.n +
            "’s."
          : child.n +
            ", and it isn’t close. They already stand up when " +
            (child.f ? "she" : "he") +
            " walks in. They only stand up for " +
            child2.n +
            " if you’re looking.",
  };
}

export function talkWithChild(index) {
  const child = state.kids[index];
  const child2 = state.kids.filter((child3) => child3 !== child && child3.at === "home")[0] || {
    n: "Somebody",
    f: false,
  };
  state.seen["kid" + index] = 1;
  let talks = CHILD_TALK.filter(
    (talk) =>
      !state.TK[talk.id + child.id] &&
      (!talk.when || talk.when(state, child)) &&
      (!talk.young || child.age < 13) &&
      (!talk.old || child.age > 10 || state.king.left < 9) &&
      (talk.id !== "brother" || child2.id),
  );
  if (child.age < 5) {
    return {
      who: childWho(index),
      mood: "pleased",
      text: "Up! Up! ... Hat!",
      opts: [
        {
          t: "Give " + (child.f ? "her" : "him") + " the hat.",
          f: () => {
            addLove(child, 8);
            shiftLoyalty("family", 5);
            return {
              mood: "pleased",
              text: "Pharaoh!",
            };
          },
        },
        {
          t: "That’s not a hat.",
          f: () => {
            addLove(child, 2);
            return {
              mood: "hurt",
              text: "Hat.",
            };
          },
        },
      ],
    };
  }
  if (!talks.length) {
    talks = CHILD_TALK.filter((talk) => !talk.when && !talk.young && (talk.id !== "brother" || child2.id));
  }
  const talks2 = talks.filter((talk) => talk.when);
  const choice = talks2.length ? pick(talks2) : pick(talks);
  state.TK[choice.id + child.id] = 1;
  return {
    who: childWho(index),
    mood: child.love < 34 ? "hurt" : child.tr[0] >= 2 && random() < 0.4 ? "afraid" : "calm",
    text: choice.q(child, child2),
    talk: choice.id,
    opts: choice.a.map((item) => ({
      t: item.t,
      f: () => {
        const child3 = item.e(child);
        const loveScale = [1, 0.85, 0.6, 0.4][child.tr[4]];
        child3.d.forEach((item2, index2) => {
          if (item2 && (index2 === 4 || random() < loveScale)) {
            child.tr[index2] = clamp(child.tr[index2] + item2, 0, 3);
          }
        });
        child.love = clamp(child.love + child3.love, 0, 100);
        shiftLoyalty("family", child3.love > 0 ? 3 : -2);
        const child4 = child3.x || {};
        if (child4.fav) {
          child.fav = clamp(child.fav + child4.fav, 0, 100);
        }
        if (child4.army) {
          shiftLoyalty("army", child4.army);
        }
        if (child4.gov) {
          shiftLoyalty("gov", child4.gov);
        }
        if (child4.fam) {
          shiftLoyalty("family", child4.fam);
        }
        if (child4.scorn) {
          recordDeed("scorn");
          writeInBook(
            child,
            "Was told something at supper that " + (child.f ? "she" : "he") + " still repeats.",
          );
        }
        if (child4.lie) {
          recordDeed("lie");
        }
        if (child4.good) {
          recordDeed(child4.good, 1);
        }
        if (child4.heal) {
          child.scar = 0;
          child.healed = 1;
          child.scarWas = 1;
          child.nick = "who went back to the marsh";
          writeInBook(
            child,
            "Went back to the marsh with the pharaoh, in one boat.",
            "Went back to the marsh with the pharaoh, in one boat. Came home sunburnt and very loud.",
          );
        }
        return {
          mood: child3.mood,
          text: child3.say,
        };
      },
    })),
  };
}
