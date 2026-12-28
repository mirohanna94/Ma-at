// Cousins and other relatives in the cities.
import { clamp } from "../lib/maths.js";
import { note, shiftLoyalty } from "./chronicle.js";
import { addFavour, addLove, takeName, writeInBook } from "./family.js";
import { wed } from "./marriage.js";
import { clearHeir } from "./moods.js";
import { randInt, random } from "./random.js";
import { state } from "./state.js";
import { CITIES } from "../text/cities.js";

const COUSIN_NAMES = {
  s: [
    "Osorkon",
    "Amenmes",
    "Psusennes",
    "Harsiese",
    "Nesipa",
    "Djed",
    "Pami",
    "Ankhu the younger",
    "Bakenre",
    "Horsa",
  ],
  d: ["Tabekenes", "Nesi", "Karama", "Mutnodj", "Tadi", "Shepen", "Istem", "Nauny", "Djedmut"],
};

export function addCousins(count = 3) {
  for (let i = 0; i < count; i++) {
    const female = random() < 0.5;
    const cousin = {
      id: "c" + (state.nid = (state.nid || 0) + 1),
      n: takeName(female ? COUSIN_NAMES.d : COUSIN_NAMES.s),
      f: female,
      age: randInt(13, 21),
      rel: female ? "niece" : "nephew",
      city: null,
    };
    state.kin.push(cousin);
  }
}

export function arrangeMatch(cityIndex, answerNoble) {
  const city = state.cities[cityIndex];
  const place = CITIES[cityIndex];
  const noble = city.noble;
  const heir = noble.plain ? "the leader’s cousin" : city.nob2 ? "the leader’s child" : place.noble.heir;
  const relatives = state.kin.filter((relative) => relative.city == null && relative.age >= 13).slice(0, 3);
  const children = state.kids.filter((child) => child.at === "home" && child.age >= 15 && !child.spouse);
  const choices = [
    ...relatives.map((relative) => ({
      t: relative.n + ", my " + relative.rel + ".",
      sub: relative.age + " years old",
      f: () => {
        relative.city = cityIndex;
        city.bond = clamp(city.bond + 20, 0, 100);
        city.kin = 1;
        state.cities.forEach(
          (city2, index) => index !== cityIndex && (city2.bond = clamp(city2.bond - 1.5, 0, 100)),
        );
        shiftLoyalty("family", random() < 0.5 ? 4 : -4);
        note(relative.n + " was married into the ruling house of " + place.n + ".", "good");
        return answerNoble(
          "pleased",
          random() < 0.5
            ? "We’ll take good care of " +
                (relative.f ? "her" : "him") +
                ", Pharaoh, and nobody here will let the plate be empty. By next year " +
                (relative.f ? "she" : "he") +
                " will be complaining about you at supper, just as the rest of us do."
            : "Then we’re one family, and I’m glad of it. You should know that we’re a good deal ruder to our family than we are to a pharaoh.",
        );
      },
    })),
    ...children.map((child) => ({
      t: child.n + ", my own " + (child.f ? "daughter" : "son") + ".",
      sub: child.f ? "She leaves the palace" : "The bride comes to the palace",
      f: () => marryChildTo(child, cityIndex, heir, answerNoble),
    })),
    {
      t: "Not today. I’d like to think about it.",
      f: () =>
        answerNoble(
          "calm",
          "There’s no hurry about it, Pharaoh, although I’ll be honest with you, they aren’t getting any younger, and I’ve been asked about it by other houses.",
        ),
    },
  ];
  return {
    who: "noble" + cityIndex,
    mood: "pleased",
    text:
      relatives.length + children.length
        ? "You’d bring a wedding to us, for " +
          heir +
          "? I’d be honoured, Pharaoh, and so would everybody here. Which of your family did you have in mind?"
        : "I’d be glad to, Pharaoh, but as far as I know there’s nobody left in your family who isn’t married already.",
    opts: choices,
  };
}

function marryChildTo(child, cityIndex, match, answerNoble) {
  const city = state.cities[cityIndex];
  const place = CITIES[cityIndex];
  const lacks = (trait) => child.tr[trait] <= 1;
  if (child.no >= 2 || child.love < 26) {
    child.no++;
    addLove(child, -6);
    city.bond = clamp(city.bond - 9, 0, 100);
    writeInBook(
      child,
      "Refused to marry into " + place.n + ". To the pharaoh’s face, and to theirs.",
      "Refused to marry into " +
        place.n +
        ". The pharaoh had said no to " +
        (child.f ? "her" : "him") +
        " " +
        ["once", "twice", "three times", "four times"][Math.min(3, child.no - 1)] +
        ", so I suppose that’s where " +
        (child.f ? "she" : "he") +
        " learned the word.",
    );
    return {
      who: "kid" + state.kids.indexOf(child),
      mood: "angry",
      text: "No, I won’t. When it was your turn to choose you said no to me, and nobody made you explain yourself. You can tell them whatever you like about why.",
    };
  }
  wed(child, {
    n: match.startsWith("the ") ? (child.f ? "Nebwer" : "Tashery") : (child.f, city.noble.f, match),
    plant: random() < 0.08,
  });
  city.bond = clamp(city.bond + 32, 0, 100);
  city.kin = 1;
  const duty = lacks(4) || child.duty;
  addLove(child, duty ? -3 : -12);
  if (child.f) {
    child.at = "wed";
    child.city = cityIndex;
    clearHeir(child);
  } else {
    addFavour(child, 7);
  }
  writeInBook(
    child,
    "Married into the ruling house of " + place.n + ".",
    "Married into the ruling house of " + place.n + ", and danced at it, for our sake.",
  );
  return {
    who: "kid" + state.kids.indexOf(child),
    mood: duty ? "calm" : "hurt",
    text: duty
      ? "All right, I’ll do it. I’ve asked a few people, and they say that " +
        (child.f ? "he’s kind to horses" : "she reads for pleasure") +
        ", so we’d have something to talk about on the first day."
      : "So that’s what I was being kept for.",
  };
}

export function kinInCity(cityIndex) {
  const city = state.cities[cityIndex];
  const relative =
    state.kin.find((relative2) => relative2.city === cityIndex) ||
    state.kids.find((child) => child.city === cityIndex);
  if (!relative) {
    return null;
  }
  const noble = city.noble;
  const moodText =
    city.folk < 34
      ? "They hate it here, and they hate " +
        (noble.f ? "her" : "him") +
        " for it. I can hear them talking on the other side of the wall every night, and it’s worse since the last tax. You have to do something about it, because we’re the ones who live with them."
      : city.folk < 55
        ? "It isn’t bad here. People complain, but then they complain at feasts too, and there’s enough on the table when they do it."
        : "People here are contented, and there’s very little to tell you. I’ve started keeping bees.";
  return {
    x: relative,
    l:
      moodText +
      (city.hold
        ? " There’s something else that you ought to know. The tax boat left here half empty, and it wasn’t because of the harvest. I stood on the bank and watched them carry the sacks off it again."
        : ""),
  };
}
