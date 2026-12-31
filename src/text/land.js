// What the map says has changed on the land at the end of a season.
import { CITIES } from "./cities.js";
import { CITY_GROWTH_NEWS } from "./city-growth.js";
import { GROWING_NEWS } from "../growing-towns/text.js";
import { SETTLEMENT_NEWS } from "./settlements.js";

export const FIELD_LANDS = {
  delta: "the Delta",
  middle: "the middle lands",
  thebes: "the land around Thebes",
};

const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const count = (number) => NUMBERS[number] ?? String(number);

const QUARRY = [
  "The first cut in the red cliff",
  "The quarry has a floor now",
  "Another shelf cut from the cliff",
  "The quarry goes back into the hill",
  "You can see the quarry from the river",
  "Half the cliff is gone",
];
const MINE = [
  "The first shaft in the gold hills",
  "The miners have built huts",
  "A second shaft, and a heap of waste rock",
  "The road to the mine is worn flat",
  "The gold hills are full of holes",
  "There’s a whole town at the mine",
];
const COPPER = [
  "Smoke is going up from the green hills",
  "The copper miners have built huts",
  "A second furnace at the copper mine",
  "The track to the copper mine is worn flat",
  "The green hills are full of holes",
  "There’s a whole town at the copper mine",
];
const VINES = [
  "The first vines are in",
  "The vineyard has a new row",
  "The vines go halfway up the slope",
  "There’s a wine press in the vineyard",
  "The vineyard is green all the way to the desert",
  "Everyone knows this vineyard by name",
];
const OVENS = [
  "The ovens are lit",
  "More ovens, and somewhere to sleep",
  "The brewery has its own yard",
  "You can smell the bread from the river",
  "A whole street does nothing but bake",
  "The bakers have a town of their own",
];
const BARRACKS = [
  "The army has a camp",
  "The tents are turning into houses",
  "The camp has a wall",
  "The camp has stables",
  "The camp has towers",
  "The camp is a fortress",
];
const LEFT_ALONE = {
  quarry: "Sand is blowing into the quarry",
  mine: "Nobody has swept the sand from the mine",
  copper: "The furnaces at the copper mine are cold",
  vines: "The vines are going wild",
  ovens: "The ovens are cold",
  barracks: "The camp is empty",
};

// What happens far out in the desert, by what stands there.
const DESERT_SETTLED = {
  wells: "Somebody has dug a well far out in the desert",
  oasis: "Families have gone out to live at a spring in the western desert",
  medjay: "The Medjay are watching the desert tracks again",
  traders: "Traders from the south have pitched their tents at the edge of Egypt",
};
const DESERT_GROWN = {
  wells: "There are gardens now where there was only a well",
  oasis: "The western oasis is green from end to end",
  medjay: "The Medjay have built a watchtower far out in the desert",
  traders: "The traders from the south hold a market every month",
};
const DESERT_LEFT = {
  wells: "Sand has filled a well far out in the desert",
  oasis: "The families at the oasis have come back to the river",
  medjay: "Nobody is watching the desert tracks",
  traders: "The traders from the south have gone home",
};

export const LAND_NEWS = {
  desertSettled: (kind) => DESERT_SETTLED[kind],
  desertGrown: (kind) => DESERT_GROWN[kind],
  desertLeft: (kind) => DESERT_LEFT[kind],
  farm: (land) => "A new farm in " + land,
  farms: (land, number) => count(number) + " new farms in " + land,
  village: (land) => "A farm has become a village in " + land,
  villages: (land, number) => count(number) + " farms have become villages in " + land,
  returned: (land, number) =>
    number === 1 ? "A family is back on its farm in " + land : "Families are back on their farms in " + land,
  emptied: (land, number) =>
    (number === 1 ? "A farm stands" : count(number) + " farms stand") + " empty in " + land,
  fallen: (land) => "Roofs are falling in on the empty farms in " + land,
  washed: (land) => "The river took houses in " + land,
  ditch: () => "A new ditch carries water into the desert",
  ditches: (number) => count(number) + " new ditches carry water into the desert",
  silted: () => "A ditch has filled with sand",
  quarry: (size) => QUARRY[size - 1],
  mine: (size) => MINE[size - 1],
  copper: (size) => COPPER[size - 1],
  vines: (size) => VINES[size - 1],
  ovens: (size) => OVENS[size - 1],
  barracks: (size) => BARRACKS[size - 1],
  leftAlone: (place) => LEFT_ALONE[place],
  masons: () => "The masons are building themselves a village",
  masonsGone: () => "The masons’ village is empty",
  cityGrows: (index, size) =>
    CITIES[index].n +
    (size < 20 ? " has spilled past its walls" : size < 32 ? " has new streets" : " is a great city now"),
  cityShrinks: (index) => "People are leaving " + CITIES[index].n,
  ...CITY_GROWTH_NEWS,
  townLandmark: (words) => words,
  ...SETTLEMENT_NEWS,
  ...GROWING_NEWS,
};
