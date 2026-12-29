// Puts the army into words, so that nobody in the game ever has to give a number for how strong it is.
import { companiesAt, isVeteran, mixOf, shoots, steadyMen, trainingNow } from "./companies.js";
import { characterInWords } from "./character.js";
import { IN_WORDS, LOOKS, TRAINING } from "./text.js";
import { inAList } from "../rules/city-crews.js";
import { ENDS, lineFor, slidersOf } from "../rules/sliders.js";
import { CITIES } from "../text/cities.js";

export const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
export const capital = (text) => text[0].toUpperCase() + text.slice(1);

export const sizeInWords = (strength) => IN_WORDS.sizes[Math.max(1, Math.min(5, Math.round(strength))) - 1];
export const readyToMarch = (strength) => `What’s ready to march is ${sizeInWords(strength)}`;
export const comparedInWords = (us, them) =>
  IN_WORDS.compared[Math.max(-2, Math.min(2, Math.round(us - them)))];

// "A hundred archers", or "about sixty spearmen" after a bad year.
const TENS = ["ten", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
export const menInWords = ({ kind, men }) =>
  (men > 94 ? "a hundred" : "about " + TENS[Math.max(0, Math.round(men / 10) - 1)]) +
  " " +
  TRAINING.kinds[kind];

export function looksOf(company) {
  const { q, fights } = company;
  const [, weapons] = LOOKS.weapons[shoots(company) ? "bow" : "spear"].find(([below]) => q < below);
  return `${weapons}. ${fill(LOOKS.fights[Math.min(2, fights)], { n: fights })}.${characterInWords([company]) && ` ${characterInWords([company])}.`}`;
}

// "two companies of spearmen and one of Nubian archers"
const HOW_MANY = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export function companiesInWords(list) {
  const kinds = Object.keys(TRAINING.kinds)
    .map((kind) => [kind, list.filter((company) => company.kind === kind).length])
    .filter(([, count]) => count);
  return inAList(
    kinds.map(
      ([kind, count], index) =>
        `${HOW_MANY[count] ?? count} ${index ? "" : count > 1 ? "companies " : "company "}of ${TRAINING.kinds[kind]}`,
    ),
  );
}

// How many of them left, said as somebody would who had only looked: "about half of".
export const partInWords = (some, all) => {
  const share = some / (all || 1);
  return share < 0.4
    ? "fewer than half of"
    : share < 0.6
      ? "about half of"
      : share < 0.85
        ? "most of"
        : "nearly all of";
};

// What the commander adds about the men who will be there.
export function armyInWords(list) {
  const mix = mixOf(list);
  return [mix && IN_WORDS[mix], steadyMen(list) && IN_WORDS.steady].filter(Boolean).join(" ");
}

export const learningInWords = (city) => {
  const kinds = trainingNow()
    .filter((group) => group.home === city)
    .map(({ kind }) => "a hundred " + TRAINING.kinds[kind]);
  return kinds.length ? capital(inAList(kinds)) : "";
};

// For the window about a city on the map.
export function campText(city) {
  const here = companiesAt(city);
  if (!here.length) {
    return "";
  }
  const seen = here.some(isVeteran)
    ? "Some of them have been in a battle."
    : "None of them has been in a battle.";
  return `${capital(companiesInWords(here))} ${here.length > 1 ? "are" : "is"} camped here. ${seen}`;
}
export const nameOfCity = (city) => CITIES[city].n;

// Each word with a capital as well, for the start of a sentence.
export function withCapitals(facts) {
  const both = { ...facts };
  for (const word of Object.keys(facts)) {
    both[capital(word)] ??= capital(String(facts[word]));
  }
  return both;
}

// The words of somebody who is a long way towards one end of a slider. Whoever is only a little so says the plain line.
export function lineOf(person, lines) {
  const { any, ...ends } = lines;
  const farthest = slidersOf(person).map((notch) => (notch === 0 || notch === 3 ? notch : null));
  const words = Object.fromEntries(
    Object.entries(ends).filter(([word]) =>
      ENDS.some((pair, i) => pair[farthest[i] === 0 ? 0 : farthest[i] === 3 ? 1 : 2] === word),
    ),
  );
  return lineFor(person, { any, ...words });
}
