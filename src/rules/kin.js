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
            ? "We’ll feed " +
                (relative.f ? "her" : "him") +
                " well. By next year " +
                (relative.f ? "she" : "he") +
                "’ll be complaining about you like one of us."
            : "Then we’re family. Now I can be rude to you.",
        );
      },
    })),
    ...children.map((child) => ({
      t: child.n + ", my own " + (child.f ? "daughter" : "son") + ".",
      sub: child.f ? "She leaves the palace" : "The bride comes to the palace",
      f: () => marryChildTo(child, cityIndex, heir, answerNoble),
    })),
    {
      t: "Not today.",
      f: () => answerNoble("calm", "No hurry. They’re not getting any prettier, but there’s no hurry."),
    },
  ];
  return {
    who: "noble" + cityIndex,
    mood: "pleased",
    text:
      relatives.length + children.length
        ? "A wedding! For " + heir + "? Well, now. Who did you have in mind?"
        : "I’d love to, Pharaoh, but you’ve run out of relatives.",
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
      text: "No. You had your turn at choosing and you chose no. So do I. Tell them whatever you like.",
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
      ? "All right. I asked around. They say " +
        (child.f ? "he’s kind to horses" : "she reads") +
        ". That’s something to start with."
      : "So that’s what I was for.",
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
        ". I hear it over the wall every night. Do something."
      : city.folk < 55
        ? "It’s all right. People complain, but they do it with their mouths full."
        : "They’re happy. It’s a bit dull, honestly.";
  return {
    x: relative,
    l:
      moodText +
      (city.hold
        ? " And the tax boat was half empty on purpose. I watched them take the sacks off again."
        : ""),
  };
}
