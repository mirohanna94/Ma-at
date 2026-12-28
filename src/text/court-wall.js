// Every picture on the carved wall of the court menu, and on the wall of a hungry year. They are in public/court/.

const FIGURES = [
  "priest",
  "general",
  "governor",
  "queen",
  "husband",
  "vizier",
  "doctor",
  "eyes",
  "scribe",
  "trader",
  "son1",
  "son2",
  "daughter1",
  "daughter2",
];
const TITLES = [
  "priest",
  "general",
  "governor",
  "queen",
  "vizier",
  "doctor",
  "eyes",
  "scribe",
  "trader",
  "son",
  "daughter",
];

export const COURT_PICTURES = [
  ...FIGURES,
  ...TITLES.map((title) => "title-" + title),
  ...FIGURES.map((figure) => figure + "-bare"), // the same people without their paint, once you've seen them
  // For the wall of a hungry year: a village woman, and a basket of grain when it's full, missing or cut away.
  "villager",
  "basket",
  "basket-bare",
  "basket-gone",
];
