// The pharaoh's colour and the crowns, as they are saved in state.regalia. Extra gold for the artisans goes to their painters, their
// jewellers or both. The painters bring the colour, and the jewellers make the crowns. It imports little, because the map asks it too.
import { state } from "../rules/state.js";
import { nameOfPost } from "../rules/people-names.js";

/** Gold for each half of the workshop, when it's first given and at every new year. */
export const EXTRA_GOLD = 1;
export const HALVES = ["painters", "jewellers"];
/** Seasons of work before they have something to show. */
export const WORK = { painters: 3, jewellers: 4 };

/**
 * The palettes to choose from, each sampled from something that Egyptians really painted or made (ideas/colours-and-crowns/README.md).
 * `cloth` is what most of a cloth or a wall is, `stone` the darkest, `light` the lightest, `sign` what is written with, `accent` the
 * stones and ribbons of a crown, and `others` are for the pattern.
 */
export const COLOURS = {
  // The geese of Meidum, painted some 1500 years before the game begins.
  geese: {
    cloth: "#8fa084",
    stone: "#4c4632",
    light: "#efe8cc",
    sign: "#3a3222",
    accent: "#7d9a62",
    others: ["#94502f", "#c99a4b", "#5f7f58"],
  },
  // The jewels of Princess Sithathoriunet: lapis, turquoise and carnelian in gold.
  jewels: {
    cloth: "#1f3f93",
    stone: "#142a63",
    light: "#e2a63c",
    sign: "#f0c25c",
    accent: "#2f9c93",
    others: ["#2f9c93", "#b23a1c", "#1f3f93"],
  },
  // The palace of Amenhotep III at Malqata.
  palace: {
    cloth: "#7f9dbd",
    stone: "#5a3a34",
    light: "#f3e6d8",
    sign: "#6b2a20",
    accent: "#8fb4d6",
    others: ["#a3503c", "#ccab74", "#e0a88f"],
  },
  // The tomb of Queen Nefertari.
  tomb: {
    cloth: "#f2e5cc",
    stone: "#23506b",
    light: "#fbf3e0",
    sign: "#a8361f",
    accent: "#b5402a",
    others: ["#b5402a", "#1f5b86", "#3b7f63", "#dca22f"],
  },
  // The yellow coffins that were being painted in Thebes at the time of the game.
  coffins: {
    cloth: "#dd9b2b",
    stone: "#6b2616",
    light: "#f8e2a4",
    sign: "#6b2616",
    accent: "#e0a52c",
    others: ["#a83a1e", "#2f6d57", "#2b4d74"],
  },
};
// Saved games in which the pharaoh chose a single colour.
const FORMERLY = { blue: "jewels", green: "geese", red: "tomb", yellow: "coffins", purple: "palace" };
export const paletteOf = (is) => COLOURS[is] ?? COLOURS[FORMERLY[is]];
const upToDate = (choice) => {
  if (choice && FORMERLY[choice.is]) {
    choice.is = FORMERLY[choice.is];
  }
  return choice;
};

const OLD_ENOUGH = 4;

/** What each crown costs to make, and the gold that is left of it in the fire. In the order that the jewellers think of them. */
export const CROWNS = {
  vulture: { costs: 4, melts: 3 },
  blue: { costs: 2, melts: 1 },
  circlet: { costs: 3, melts: 2 },
  double: { costs: 2, melts: 1 },
  band: { costs: 0, melts: 2 }, // the very old one. Nobody makes it any more.
};

// Missing in older saves.
export const regalia = () => (state.regalia ??= { paid: {}, done: {}, crowns: inherited(), id: 2 });
// What was in the room before the first pharaoh of the family: a crown that nobody remembers the owner of, and their father's.
const inherited = () => [
  { id: 1, kind: "band", reign: 0, from: "nobody" },
  { id: 2, kind: "double", reign: 0, from: "father", ruler: state.past?.[0]?.n ?? state.king?.n },
];
const seen = () => state?.regalia;

export const isPaid = (half) => !!seen()?.paid[half];

/** The palette of the pharaoh who rules now, or nothing if they haven't chosen one. */
export const ownColour = () => (seen()?.colour?.reign === state.reign ? palaceColour() : undefined);
/** What the palace is painted in. It stays the last pharaoh's until the next one chooses. */
export const palaceColour = () => upToDate(seen()?.colour)?.is;
/**
 * How it's done: the name of the palette, with "-plain" behind it when somebody from the house did it and not the royal painters.
 * It's what tells whether anything has to be painted again.
 */
export const lookOf = (choice) => choice && upToDate(choice).is + (choice.plain ? "-plain" : "");
export const palaceLook = () => lookOf(seen()?.colour);
export const isPlain = () => !!seen()?.colour?.plain;
/** What a city has hung up: { is, reign, plain }, or nothing. */
export const cityColour = (index) => {
  const city = state?.cities?.[index];
  return city && !city.dead && !city.held ? upToDate(city.colour) : undefined;
};

/** The oldest first. A child who will be pharaoh hasn't got any yet. */
export const crowns = () => (state?.king && !state.childhood ? regalia().crowns : []);
/** Whether somebody else left it to the pharaoh who rules now. */
export const isInherited = (crown) => crown.reign !== state.reign;
export const crownsLeft = () => crowns().filter((crown) => !crown.gone);
export const crownById = (id) => crowns().find((crown) => crown.id === id);
export const goldInCrowns = () => crownsLeft().reduce((sum, crown) => sum + CROWNS[crown.kind].melts, 0);

/** The pharaoh's wife, by name. Nobody if the pharaoh is a woman, or has none. */
export const wifeNow = () =>
  state.king && !state.king.f && !state.marriage?.alone && state.pers?.queen ? nameOfPost("queen") : null;
export const wifesCrown = () =>
  crownsLeft().find((crown) => crown.kind === "vulture" && crown.wearer && crown.wearer === wifeNow());
/** The pharaoh's daughters who are old enough not to eat it. */
export const daughters = () => (state?.kids ?? []).filter((child) => child.f && child.age >= OLD_ENOUGH);
/** The circlet stays with the one who got it, also when a brother or a sister of hers is pharaoh. */
export const circletOf = (name) =>
  crownsLeft().find((crown) => crown.kind === "circlet" && !!crown.wearer && crown.wearer === name);
/** The crown that the pharaoh has put on, if there is one. */
export const PHARAOHS = ["blue", "double", "band"];
export const pharaohsCrown = () => {
  const worn = seen()?.worn;
  return worn?.reign === state.reign ? crownsLeft().find((crown) => crown.id === worn.id) : undefined;
};
export const TASTES = ["soldier", "priest", "splendid", "plain"];
/** How this pharaoh likes a crown to look. It goes by who they are, but never the same way as the pharaoh whose crowns came before. */
export function tasteOfPharaoh() {
  const before = crowns().findLast((crown) => crown.taste);
  if (before?.reign === state.reign) {
    return before.taste;
  }
  const [brave, gentle, devout, generous] = state.king.tr;
  const likes = { soldier: 3 - brave, priest: 3 - devout, splendid: generous, plain: 2.5 - gentle / 2 };
  return TASTES.filter((taste) => taste !== before?.taste).sort((a, b) => likes[b] - likes[a])[0];
}
/** The crown that somebody has on whenever they are seen, or nothing. */
export const crownOn = (who, name) =>
  who === "king" ? pharaohsCrown() : wearsCrown(who) ? wifesCrown() : circletOf(name);
export const wearsCrown = (who) => who === "queen" && !!wifesCrown();
