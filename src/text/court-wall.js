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

// How many figures take turns in each place. The leader of the caravans never changes, so there is only one of him.
export const FIGURES_FOR = {
  priest: 3,
  general: 3,
  governor: 3,
  queen: 3, // and as many husbands
  vizier: 3,
  doctor: 3,
  eyes: 3,
  scribe: 3,
};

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

// The same people without their paint, once you've seen them.
const bothWays = (figures) => figures.flatMap((figure) => [figure, figure + "-bare"]);

// The figures that come when somebody new does.
const LATER_FIGURES = Object.entries({ ...FIGURES_FOR, husband: FIGURES_FOR.queen }).flatMap(
  ([place, count]) => Array.from({ length: count - 1 }, (_, index) => place + (index + 2)),
);

// The boats that take turns on the wall, one for each reign. Without paint they can't sail now.
const BOATS = ["boat1", "boat2", "boat3", "boat4"];
export const boatOfReign = (reign) => BOATS[(reign - 1) % BOATS.length];

export const LATER_COURT_PICTURES = bothWays([...LATER_FIGURES, ...BOATS]);

export const COURT_PICTURES = [
  ...bothWays(FIGURES),
  ...bothWays(["palace", "scrolls", "moon"]), // the ways out at the foot of the wall, beside the boat
  ...TITLES.map((title) => "title-" + title),
  // For the wall of a hungry year: a village woman, and a basket of grain when it's full, missing or cut away.
  "villager",
  "basket",
  "basket-bare",
  "basket-gone",
];
