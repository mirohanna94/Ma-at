// Forty faces from real carvings that everybody in Egypt shares. A person's name picks the face, so they keep it for life
// and nothing has to be saved. The pictures are in public/faces/, made by tools/real-faces/.

// Each face with the paints its skin comes in, from 0, the lightest, to 4, the darkest.
const PAINTS = {
  official: [1, 3, 4],
  oldman: [1, 3, 4],
  stout: [1, 2, 4],
  wife: [0, 2, 3],
  cap: [1, 2, 3],
  nubian: [1, 2, 3],
  palm: [1, 3, 4],
  plaits: [0, 2, 3],
  smooth: [1, 2, 4],
  kneeling: [1, 3, 4],
  basket: [1, 2, 3],
  goddess: [1, 3, 4],
  tall: [1, 2, 3],
  queen: [1, 2, 4],
  child: [1, 3, 4],
  chubby: [1, 2, 3],
  gatekeeper: [1, 3, 4],
  hatiay: [1, 2, 4],
  longskull: [1, 3, 4],
  lector: [1, 2, 3],
  mesu: [1, 2, 4],
  saite: [1, 3, 4],
  crossed: [1, 2, 4],
  farmer: [1, 2, 3],
  scribe: [1, 3, 4],
  gooseman: [1, 2, 4],
  lotusman: [1, 2, 4],
  nubianwig: [1, 2, 4],
  painted: [1, 2, 4],
  capped: [1, 2, 4],
  doctor: [1, 2, 4],
  son: [1, 3, 4],
  dark: [1, 2, 4],
  king: [1, 2, 4],
  veil: [1, 2, 3],
  broken: [1, 3, 4],
  flowers: [1, 2, 3],
  ladies: [1, 3, 4],
  bowing: [1, 2, 4],
  third: [1, 3, 4],
};

const KINDS = {
  lady: ["plaits", "queen", "ladies", "wife", "painted"], // dressed as great ladies
  woman: ["palm", "smooth", "kneeling", "basket", "goddess", "tall", "flowers", "veil", "nubianwig"],
  boy: ["child"],
  girl: ["chubby"],
  shaved: ["gatekeeper", "hatiay", "capped", "longskull"],
  oldman: ["oldman", "stout", "saite", "broken"],
  ruler: ["king"],
  man: [
    ...["official", "stout", "cap", "lector", "mesu", "saite", "crossed", "farmer", "scribe", "gooseman"],
    ...["lotusman", "doctor", "son", "dark", "broken", "bowing", "third"],
  ],
  medjay: ["nubian"],
};

// No carved face looks like somebody from outside Egypt yet, so they keep the drawn one.
const isForeign = (who) => who === "chief" || who === "trader" || who.startsWith("land");

function kindOf(who, look, female) {
  if (who === "medjay") {
    return "medjay";
  }
  if (who === "father") {
    return "ruler"; // also when he's ill and takes the headdress off
  }
  if (look.young && !who.startsWith("kin")) {
    // Relatives count as young until 20, but the pharaoh's children get a grown face at 15 and keep it.
    return look.hat === "girl" ? "girl" : "boy";
  }
  if (look.hat === "queen") {
    return "lady";
  }
  if (female || look.hat === "girl") {
    return "woman";
  }
  if (["nemes", "blue", "double", "band"].includes(look.hat)) {
    return "ruler";
  }
  if (look.hat === "bald") {
    return "shaved";
  }
  return look.old || look.grey ? "oldman" : "man";
}

function numberFrom(name) {
  let number = 7;
  for (const letter of name) {
    number = (number * 31 + letter.codePointAt(0)) % 1000003;
  }
  return number;
}

// The file in public/ with somebody's face in a mood, or null for those who keep the drawn face.
export function carvedFace(who, person, mood = "calm") {
  if (isForeign(who)) {
    return null;
  }
  const number = numberFrom(person.n);
  const faces = KINDS[kindOf(who, person.look, person.f)];
  const face = faces[number % faces.length];
  const paint = PAINTS[face][Math.floor(number / 97) % PAINTS[face].length];
  return `faces/${face}-${mood}-${paint}`;
}

// The same face under the crown of the great wife. Only the faces of great ladies have one, from tools/real-faces/make_crown.py.
export function crownedFace(who, person, mood) {
  const file = carvedFace(who, person, mood);
  return file && CROWNED.includes(file.slice("faces/".length).split("-")[0])
    ? file.replace("faces/", "faces/crowned-")
    : file;
}
export const CROWNED = KINDS.lady;

export const EVERY_FACE = PAINTS;
