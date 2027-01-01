// The names of the towns that grow by themselves, and the few words the map says about them. What their people say to the pharaoh
// is in governor-text.js. Most of the names are old Egyptian ones or made of Egyptian words (ideas/new-towns/README.md).
import { CITIES } from "../text/cities.js";
import { GUILD_PEOPLE } from "../guilds/people-text.js";
import { godOfTown, isHiddenGod, nameOfTownGod } from "./gods.js";
import {
  canBecomeCity,
  growingTown,
  hasWater,
  isDigging,
  isDiggingCanal,
  isGrownCity,
  wayOf,
} from "./store.js";

const NAMES = {
  "canal:arm": "Zauty",
  "canal:edfu": "Kheny",
  "canal:memphis": "Kher-aha",
  "canal:wadi": "Per-Atum",
  "canal:sais": "Imau",
  "canal:fayum": "Mer-wer",
  "mine:first": "Per-nub",
  "mine:copper": "Bia",
  "mine:west": "Inet",
  "mine:near": "Djuka",
  "mine:thebes": "Khaset",
  "mine:south": "Iner",
  "mine:hills": "Djeseret",
  "mine:kush": "Shesmet",
  "mine:far": "Shay",
  "stop:libya": "Sekhet-am",
  "stop:coast": "Khnemet",
  "stop:kush": "Miam",
  "fort:libya": "Dehenet",
  "fort:coast": "Tjaru",
  "fort:kush": "Baki",
  "wood:valley2": "Nehet",
  "wood:valley3": "Shendjet",
  "wood:valley4": "Iser",
  "wood:valley6": "Nebes",
  "wood:valley9": "Ished",
  "wood:valley10": "Tjeret",
  "wood:valley11": "Baq",
  "wood:valley12": "Per-shendj",
  "wood:valley13": "Khet-nefer",
};

// By the trade of the guild next to it: what the town is called, and what its people are good at.
const HELPERS = {
  scribes: ["Scribes’ town", "copying and keeping accounts"],
  builders: ["Builders’ town", "cutting and moving stone"],
  artists: ["Carvers’ town", "carving and painting"],
  smiths: ["Smiths’ town", "working metal"],
  soldiers: ["Soldiers’ town", "training young soldiers"],
  woodcutters: ["Woodcutters’ town", "felling and hauling timber"],
  boatmen: ["Boatmen’s town", "building boats"],
  merchants: ["Market town", "buying and selling"],
  keepers: ["Town of the tombs", "caring for the dead"],
  physicians: ["Healers’ town", "growing herbs and nursing the sick"],
  winemakers: ["Winemakers’ town", "growing grapes and pressing them"],
  papyrusmakers: ["Papyrus town", "making papyrus"],
  weavers: ["Weavers’ town", "spinning and weaving"],
  miners: ["Miners’ town", "digging and sorting ore"],
};

const cityOf = (id) => CITIES[+id.split(":")[1]].n;
const small = (text) => text[0].toLowerCase() + text.slice(1);

/** On the map. */
export const labelOf = (id) => NAMES[id] ?? HELPERS[growingTown(id).trade][0];
/** In a sentence. */
export const nameOf = (id) => NAMES[id] ?? `the ${small(labelOf(id))} at ${cityOf(id)}`;

const BECAUSE = {
  helper: (id) =>
    `the ${GUILD_PEOPLE[growingTown(id).trade].n} of ${cityOf(id)} have had work season after season`,
  canal: () => "your canal brings water here",
  mine: () => "your road reaches the mine",
  wood: () => "your road reaches the trees",
  stop: () => "caravans rest here on your road",
  fort: () => "your soldiers guard the border here",
};
const GOOD_AT = {
  canal: "growing grain",
  mine: "melting and cleaning the metal they dig",
  wood: "sawing timber, and planting more than they cut",
  stop: "trading",
  fort: "fighting, and seeing who is coming",
};

/** The one line that stands beside a town when it is pointed at. */
export function whyItGrew(id) {
  const way = wayOf(id);
  const good = GOOD_AT[way] ?? HELPERS[growingTown(id).trade][1];
  return `This ${isGrownCity(id) ? "city" : lacksWater(id) ? "village" : "town"} grew because ${BECAUSE[way](id)}. Its people are good at ${good}.${lacksWater(id) || whomTheyPrayTo(id)}`;
}

const lacksWater = (id) =>
  !canBecomeCity(id) || hasWater(id)
    ? ""
    : isDigging(id)
      ? isDiggingCanal(id)
        ? " A canal is being dug to them."
        : " They’re digging for water."
      : " They carry their water from the river, so not many can live here.";

function whomTheyPrayTo(id) {
  const god = godOfTown(id);
  if (!god) {
    return "";
  }
  if (isHiddenGod(id)) {
    return " They won’t say whom they pray to.";
  }
  return god.from === undefined
    ? ` They pray to ${nameOfTownGod(id)}, whom they found out here.`
    : ` They pray to ${nameOfTownGod(id)}, as they did at ${CITIES[god.from].n}.`;
}

const BEGINS = {
  helper: (id) =>
    `The ${GUILD_PEOPLE[growingTown(id).trade].n} have so much work that families are settling outside ${cityOf(id)}`,
  canal: (id) => `Families are building houses on the new canal, at ${nameOf(id)}`,
  mine: (id) => `Miners have brought their families out to the desert, to ${nameOf(id)}`,
  wood: (id) => `Woodcutters have brought their families out to the trees, to ${nameOf(id)}`,
  stop: (id) => `Somebody is building houses where the caravans rest, at ${nameOf(id)}`,
  fort: (id) => `The border guards’ families are building houses at ${nameOf(id)}`,
};
const capital = (text) => text[0].toUpperCase() + text.slice(1);

export const GROWING_NEWS = {
  growingBegins: (id) => BEGINS[wayOf(id)](id),
  growingAgain: (id) => "People are mending the empty houses at " + nameOf(id),
  growingTown: (id) =>
    canBecomeCity(id) ? capital(nameOf(id)) + " is a real town now" : capital(nameOf(id)) + " has filled up",
  growingWater: (id) => "They’ve dug down to water at " + nameOf(id),
  growingShrine: (id) => {
    const { from } = godOfTown(id);
    const brought = from === undefined ? "" : `, whom they brought with them from ${CITIES[from].n}`;
    return `The people of ${nameOf(id)} have built a shrine to ${nameOfTownGod(id)}${brought}`;
  },
  growingTemple: (id) => `${capital(nameOf(id))} has built itself a temple of ${nameOfTownGod(id)}`,
  growingCity: (id) => capital(nameOf(id)) + " has become a city",
  helperFades: (id) =>
    `Families are leaving ${nameOf(id)}. Something is wrong with the work at ${cityOf(id)}`,
  farTownFades: (id) => "Families are leaving " + nameOf(id),
  growingEmpty: (id) => "Nobody lives at " + nameOf(id) + " any more",
};

export const NOTES = {
  raided:
    "The enemy came through {town} on the way. People ran into the desert, and half of the houses were robbed.",
  held: "The enemy reached {town} first. The people there held them up for a season, and many of their houses burned.",
  chosen: "You made {name} the governor of {town}.",
};

/** The small window about a town that has a governor. */
export const TOWN_WINDOW = {
  governor: "Governor",
  brought: "It has sent you {things} so far.",
  nothing: "It hasn’t sent you anything yet.",
  fort: "Its people will meet an enemy before your cities do.",
  metal: "The metal from the mine comes to you already melted and clean.",
  send: "Send for the governor",
};
