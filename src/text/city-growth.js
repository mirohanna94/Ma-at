// What the map says when a city builds something by itself.
import { CITIES } from "./cities.js";

const BUILT = {
  school: "has opened a school",
  library: "has built a House of Life for its books",
  granary: "has built a granary of its own",
  masonsYard: "has given its masons a yard",
  cityBarracks: "has built a barracks",
  archeryRange: "has laid out a range for its archers",
  fireTower: "has lit a tower to guide the boats at night",
  pool: "has dug a pool and planted a garden",
  namingStone: "has put up a stone about itself",
  kneelingPharaoh: "has put up an old statue of a pharaoh on his knees before the gods",
  sphinx: "has put a sphinx outside its gate",
  lionGoddess: "has put up a statue of Sakhmet",
  scribeStatue: "has put up a statue of a scribe",
};

export const CITY_GROWTH_NEWS = {
  cityBuilds: (index, kind) => CITIES[index].n + " " + BUILT[kind],
  pharaohStatue: (index) => CITIES[index].n + " has put up a statue of you",
  pharaohFallen: (index) => CITIES[index].n + " has pulled down its statue of you",
  pharaohRaised: (index) => CITIES[index].n + " has set your statue up again",
  toolsDown: (index) => "The people of " + CITIES[index].n + " hate you, and have put down their tools",
  backToWork: (index) => "The people of " + CITIES[index].n + " have gone back to work",
  newWall: (index) => CITIES[index].n + " has outgrown its walls, and is building a wider one",
  wallDone: (index) => CITIES[index].n + " has a second wall now",
};

// Shown when the player taps the name of a city that sits in the road.
export const REFUSING =
  "The people here hate you. They have thrown down their tools, and they won’t pick them up again for you.";
