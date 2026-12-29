// The places a king can build, what each building costs, and which sites suit it.

export const BUILDING_COSTS = {
  pyramid: {
    c: 26,
    what: "Only dry rock on the west bank will carry the weight.",
  },
  temple: {
    c: 19,
    what: "High ground, close to the river, where the flood won’t reach the god’s feet.",
  },
  obelisks: {
    c: 10,
    what: "High ground that boats can see. They come from Aswan, so the further north they go, the more it costs.",
  },
  fort: {
    c: 13,
    what: "Narrow places, and the ends of the desert roads.",
  },
  quay: {
    c: 8,
    what: "Deep water, right at the bank.",
  },
  city: {
    c: 0,
    what: "High ground, with water that isn’t going anywhere.",
  },
};

export const SITES = [
  {
    id: "saqqara",
    n: "Saqqara",
    x: 0.4,
    s: -1,
    d: 8.3,
    k: ["pyramid"],
    more: 0,
    t: "The old pharaohs’ hill, in sight of the three great ones. Nobody will be able to help comparing.",
  },
  {
    id: "hawara",
    n: "The edge of the lake country",
    x: 6.6,
    s: -1,
    d: 7.9,
    k: ["pyramid"],
    more: -3,
    t: "Pharaohs built here in mud brick once, and saved the stone. Theirs are melting.",
  },
  {
    id: "abyhill",
    n: "The hill behind Abydos",
    x: 12.9,
    s: -1,
    d: 8.1,
    k: ["pyramid"],
    more: 2,
    t: "As near to Osiris as you can get while you’re still made of stone.",
  },
  {
    id: "west",
    n: "The western hills, across from Thebes",
    x: 16.5,
    s: -1,
    d: 8,
    k: ["pyramid"],
    more: 4,
    t: "Every pharaoh wants to be buried here now. They’ve stopped putting signs up, because of the robbers.",
  },
  {
    id: "edfhill",
    n: "The red cliff south of Edfu",
    x: 20.9,
    s: -1,
    d: 6.9,
    k: ["pyramid"],
    more: 1,
    t: "A long way from everyone. You’d be alone with the falcons.",
  },
  {
    id: "sphinx",
    n: "The old high ground, south of the Sphinx",
    x: -1.2,
    s: -1,
    d: 5.2,
    k: ["temple", "obelisks", "city"],
    more: 0,
    t: "Every boat in Egypt passes it. The best spot on the river, if you don’t waste it.",
  },
  {
    id: "mouth",
    n: "The mouth of the western road",
    x: 6.6,
    s: -1,
    d: 5.2,
    k: ["temple", "fort", "obelisks"],
    more: 0,
    t: "The road from the oases comes out here. So does anyone who’s using it.",
  },
  {
    id: "bend",
    n: "The empty bank in the middle lands",
    x: 4.2,
    s: 1,
    d: 4.9,
    k: ["temple", "obelisks", "city"],
    more: 0,
    t: "Good high ground that nobody’s using. The governors can’t agree whose it is.",
  },
  {
    id: "south",
    n: "The door to Kush",
    x: 24.2,
    s: -1,
    d: 5,
    k: ["temple", "fort", "obelisks", "city"],
    more: 0,
    t: "The far south, where the river narrows. Whatever you put here is the first thing that Kush sees.",
  },
  {
    id: "sea",
    n: "The road along the sea",
    x: -22.4,
    s: 1,
    d: 9.3,
    k: ["fort", "temple", "city"],
    more: 2,
    t: "The only way in from the east on foot. Everyone who has ever invaded Egypt came past here and remarked on the flies.",
  },
  {
    id: "qtan",
    n: "The palace landing, at Tanis",
    x: -15.6,
    s: -1,
    d: 1.75,
    k: ["quay"],
    more: 0,
    t: "Below your own windows. You’d hear them unloading.",
  },
  {
    id: "qmem",
    n: "The landing at Memphis",
    x: -10.3,
    s: -1,
    d: 1.5,
    k: ["quay"],
    more: 0,
    t: "Deep, busy and loud.",
  },
  {
    id: "qmid",
    n: "The landing in the middle lands",
    x: 1,
    s: 1,
    d: 1.5,
    k: ["quay"],
    more: 0,
    t: "The governors have been asking for one since your grandfather’s time.",
  },
  {
    id: "qwst",
    n: "The landing at Thebes",
    x: 15,
    s: 1,
    d: 1.5,
    k: ["quay"],
    more: 0,
    t: "Karnak’s boats could stop using the mud.",
  },
  {
    id: "qele",
    n: "The landing at Elephantine",
    x: 19.2,
    s: 1,
    d: 1.5,
    k: ["quay"],
    more: 0,
    t: "The last deep water before the rocks. Gold comes in here.",
  },
  {
    id: "qbub",
    n: "The landing at Bubastis",
    x: -18.8,
    s: 1,
    d: "ch",
    on: 0,
    k: ["quay"],
    more: -3,
    t: "On the side branch, so it’s calm, and cheap to build. It’s only as good as the branch.",
  },
  {
    id: "qher",
    n: "The landing at Herakleopolis",
    x: 2.1,
    s: -1,
    d: "ch",
    on: 2,
    k: ["quay"],
    more: -3,
    t: "On the side branch. It’s only as good as the branch.",
  },
];

export const SITE_BY_ID = Object.fromEntries(SITES.map((site) => [site.id, site]));
export const RIVERSIDE_CITIES = [0, 2, 3, 5];
export const MONUMENTS = ["pyramid", "temple", "obelisks"];

export function buildingCost(type, site) {
  return (
    BUILDING_COSTS[type].c + (type === "obelisks" ? Math.round((25 - site.x) / 6) : 0) + (site.more || 0)
  );
}

// A greater temple stands where an older one was destroyed (src/rules/lost-temples.js).
const GREATER = 1.6;
export const costOf = ({ type, at, great }) =>
  Math.round(buildingCost(type, SITE_BY_ID[at]) * (great ? GREATER : 1));
