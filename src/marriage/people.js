// Making the people whom a pharaoh can marry or adopt.
import { pick, randInt, random } from "../rules/random.js";
import { rollNature } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { takeName } from "../rules/family.js";
import { CITIES } from "../text/cities.js";
import { ADOPT, SUITORS } from "../text/marriage-her.js";
import { BRIDES } from "../text/marriage.js";
import { CHILD_NAMES } from "../text/people.js";
import { ours } from "./store.js";

const THEBES = 4;
const WOMEN = [
  "Isetnofret",
  "Tabekhnu",
  "Meresamun",
  "Nehemsy",
  "Takhuit",
  "Tjesraperet",
  "Nesikhons",
  "Asetemakhbit",
];
const MEN = [
  "Ankhefenmut",
  "Pashedu",
  "Harnakht",
  "Nesamenope",
  "Tjanefer",
  "Khonsumose",
  "Pediamun",
  "Userkhau",
];
export const BROTHERS = ["Nebnakht", "Paweraa", "Khaemtir", "Setemheb", "Amenherib"];
const SKINS = ["#a8683c", "#8f5630", "#b5774a", "#c08a55"];

export const womanLook = () => ({
  hat: "girl",
  skin: pick(["#c08a55", "#b5774a", "#a8683c"]),
  dark: "#754424",
  robe: "#f3ead3",
});
export const manLook = (hat = "short") => ({ hat, skin: pick(SKINS), dark: "#754424", robe: "#e9d9b0" });

// A city that could send somebody: neither lost nor empty, and not the pharaoh's own Thebes.
function someCity() {
  const fits = state.cities
    .map((city, index) => (city.dead || city.held || index === THEBES ? -1 : index))
    .filter((index) => index >= 0);
  return fits.length ? pick(fits) : THEBES;
}

// `lines` is BRIDES or SUITORS. Each person keeps what the vizier can say about them in one go.
function offer(kind, lines, f) {
  const city = someCity();
  const { tr, age } = rollNature();
  const facts = { city: CITIES[city].n };
  const words = lines[kind];
  const n = takeName(f ? WOMEN : MEN);
  return {
    n,
    f,
    tr,
    kind,
    city,
    age: Math.min(age, 34),
    r: (words.role || words.label)(facts),
    look: f ? womanLook() : manLook(),
  };
}

const facts = (person) => ({ city: CITIES[person.city]?.n, name: person.n });
export const labelOf = (person) => (person.f ? BRIDES : SUITORS)[person.kind].label(facts(person));
export const aboutPerson = (person) => (person.f ? BRIDES : SUITORS)[person.kind].text(facts(person));

const threeOf = (story, name, make) => {
  story[name] ||= make(); // the same three, however often they're asked for
  return story[name];
};
export const brides = () =>
  threeOf(ours(), "brides", () => ["governor", "singer", "widow"].map((kind) => offer(kind, BRIDES, 1)));
export const suitors = () =>
  threeOf(ours(), "suitors", () => ["officer", "governor", "harpist"].map((kind) => offer(kind, SUITORS, 0)));

// The wife's brother, who commands archers in Kush.
export function makeBrother() {
  ours().people.brother ||= {
    n: takeName(BROTHERS),
    f: 0,
    r: "Her brother, a captain of archers",
    tr: rollNature().tr,
    look: manLook(),
  };
}

export const childLook = (f) => ({
  hat: f ? "girl" : "lock",
  skin: f ? "#c08a55" : "#b0703f",
  dark: f ? "#a06d3e" : "#8f5630",
  robe: "#f3ead3",
  young: true,
});

// Two children who could be adopted: one from the street, and one from the ruling house of a city.
export function orphans() {
  const { people } = ours();
  for (const kind of ["street", "city"]) {
    if (!people[kind] || people[kind].taken) {
      const f = random() < 0.4 ? 1 : 0;
      const city = kind === "city" ? someCity() : THEBES;
      const { tr } = rollNature();
      people[kind] = {
        n: takeName(CHILD_NAMES[f ? "d" : "s"]),
        f,
        tr,
        city,
        age: randInt(6, 10),
        look: childLook(f),
      };
      const words = { child: people[kind].n, city: CITIES[city].n, age: people[kind].age };
      people[kind].r = ADOPT[kind].sub(words);
    }
  }
  return ["street", "city"];
}
