// What every kind of matter is made with: people who walk in, words with the right names in them, and picking lines so
// that none repeats until all have been used.
import { pick, randInt, random } from "../rules/random.js";
import { state } from "../rules/state.js";

const NAMES = {
  he: [
    "Baki",
    "Hori",
    "Pentu",
    "Nebwy",
    "Amenmose",
    "Kel",
    "Penamun",
    "Sebi",
    "Huya",
    "Qenna",
    "Irery",
    "Pashed",
    "Nakhy",
    "Amennakht",
    "Khaemnun",
    "Neferabu",
    "Ipuy",
    "Kenna",
    "Menna",
    "Pay",
    "Paneb",
    "Nebnefer",
    "Kasa",
    "Buqentuf",
    "Seti",
    "Didia",
    "Ruta",
    "Tjanefer",
    "Harmin",
    "Weserhat",
    "Kaha",
    "Montu",
    "Nedjem",
    "Sawadjet",
    "Bebi",
    "Roma",
  ],
  she: [
    "Tameket",
    "Nub",
    "Webkhet",
    "Iyneferti",
    "Taweret",
    "Hunero",
    "Merut",
    "Sitre",
    "Tabes",
    "Henutmire",
    "Wabet",
    "Naunakhte",
    "Iyemwaw",
    "Mutnofret",
    "Tentopet",
    "Bukhanef",
    "Kaya",
    "Tuy",
    "Mery",
    "Sherire",
    "Tanefret",
    "Wia",
    "Baketamun",
    "Esnofre",
    "Tiya",
    "Raia",
    "Tamit",
    "Nebtu",
    "Ipip",
  ],
};
const SKINS = ["#a8683c", "#8f5630", "#b5774a", "#7f4a29", "#c08a55"];
const ROBES = ["#e3c9a0", "#f3ead3", "#cdd9c4", "#d8c7a0", "#b9a27c"];

// Saves made before matters existed have none.
export function matterStore() {
  if (!state.matters) {
    state.matters = { month: 0, id: 0, known: [], due: [], bags: {}, recent: [] };
  }
  return state.matters;
}

// What has been asked in a matter, and found out.
export const learned = (matter) => (matter.learned = matter.learned || {});

const lastNames = []; // so that two people in one matter never share a name

function newName(names) {
  const { known, plots = [] } = matterStore();
  const around = [...known, ...plots].flatMap((matter) =>
    Object.values(matter.people).map((person) => person.n),
  );
  const free = names.filter((name) => !lastNames.includes(name) && !around.includes(name));
  const name = pick(free.length ? free : names.filter((other) => !lastNames.includes(other)));
  lastNames.push(name);
  if (lastNames.length > 4) {
    lastNames.shift();
  }
  return name;
}

// Somebody ordinary, with a job. `f` is 1 for a woman.
export function stranger(r, { f = random() < 0.45 ? 1 : 0, young = false, old = 0 } = {}) {
  return {
    n: newName(NAMES[f ? "she" : "he"]),
    r,
    f,
    look: {
      hat: f ? "girl" : pick(["short", "bald", "short"]),
      skin: pick(SKINS),
      dark: "#754424",
      robe: pick(ROBES),
      bare: 1, // no gold collar, and no priest's sash
      young,
      old,
    },
  };
}

// Draws from a list like a bag of tokens: nothing comes up twice until everything has come up once.
export function draw(key, list) {
  const { bags } = matterStore();
  let used = bags[key] || [];
  let left = list.map((item, index) => index).filter((index) => !used.includes(index));
  if (!left.length) {
    const last = used[used.length - 1];
    used = [];
    left = list.map((item, index) => index).filter((index) => index !== last || list.length === 1);
  }
  const index = pick(left);
  bags[key] = [...used, index];
  return list[index];
}

const PRONOUNS = { he: ["he", "she"], him: ["him", "her"], his: ["his", "her"], hers: ["his", "hers"] };
const capital = (word) => word[0].toUpperCase() + word.slice(1);

// {thief} is a name, {he:thief} is "he" or "she", and {goods} is one of the matter's parts. {He:thief} starts a sentence.
export function fill(matter, text) {
  return text.replace(/\{(\w+)(?::(\w+))?\}/g, (whole, word, role) => {
    if (role) {
      const pronoun = PRONOUNS[word.toLowerCase()][matter.people[role].f ? 1 : 0];
      return word[0] === word[0].toUpperCase() ? capital(pronoun) : pronoun;
    }
    if (matter.people[word]) {
      return matter.people[word].n;
    }
    const part = matter.parts[word[0].toLowerCase() + word.slice(1)];
    if (part === undefined) {
      throw new Error("Nothing called " + whole + " in a matter of the kind " + matter.kind);
    }
    const filled = fill(matter, part); // a part may name somebody too: "{his:thief} mother"
    return word[0] === word[0].toUpperCase() ? capital(filled) : filled;
  });
}

// `text` may be one line or a list to draw from.
export function words(matter, key, text) {
  return fill(matter, Array.isArray(text) ? draw(matter.kind + "." + key, text) : text);
}

// Who is speaking: somebody in the matter, or anybody the game already knows, such as "vizier".
export const speaker = (matter, role) => (matter.people[role] ? "caller" + matter.id + "_" + role : role);

export function callerPerson(who) {
  const [id, role] = who.slice("caller".length).split("_");
  const { known, plots = [] } = matterStore();
  const matter = [...known, ...plots].find((item) => item.id === +id);
  return (matter && matter.people[role]) || null;
}

export function roll(weights) {
  let ticket = random() * Object.values(weights).reduce((sum, weight) => sum + weight, 0);
  for (const key in weights) {
    ticket -= weights[key];
    if (ticket < 0) {
      return key;
    }
  }
  return Object.keys(weights)[0];
}

export const months = ([low, high]) => randInt(low, high);
