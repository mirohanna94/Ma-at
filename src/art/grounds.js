// What each person's face is carved into: bare stone, or a wall somebody painted. Blue paint is kept for the royal family.
// The stones and the paints are in style.css.

const COURT_GROUNDS = {
  queen: "royal",
  priest: "alabaster",
  general: "redgranite",
  governor: "greenstone",
  vizier: "teal",
  eyes: "greygranite",
  scribe: "sandstone",
  doctor: "rose",
  trader: "blocks",
};
const CITY_GROUNDS = ["greenstone", "teal", "sandstone", "gold", "redgranite", "blocks"];
const COMMON_GROUNDS = ["limestone", "clay", "blocks", "reed", "sandstone", "rose", "green"];

// Ordinary people keep the same stone for as long as they are known, because it comes from their name.
const fromName = (name) => [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);

export function groundFor(who, name = "") {
  if (who.startsWith("kid") || who.startsWith("kin") || who === "king" || who === "father") {
    return "royal";
  }
  if (who.startsWith("noble")) {
    return CITY_GROUNDS[+who.slice(5) % CITY_GROUNDS.length];
  }
  if (who.startsWith("holy")) {
    return who === "holy4" ? "royal" : "alabaster"; // the God's Wife at Thebes comes from the royal family
  }
  return COURT_GROUNDS[who] || COMMON_GROUNDS[fromName(name) % COMMON_GROUNDS.length];
}

// Which part of the stone is behind somebody, from 0 to 1, so that no two people share the same cracks.
export function pieceOfStone(name, turn = 0) {
  return ((fromName(name) * 0.618034 + turn * 0.381966) % 1).toFixed(3);
}

// The painted bands above and below people, all copied from real tombs and palaces (tools/real-faces/make_bands.py).
export const BANDS = [
  ...["zigzag", "spiral", "teeth", "triangles", "crosses", "checks", "blocks"],
  ...["diamonds", "waves", "drops", "rosettes", "goldspiral", "stars", "palmette"],
];
const ROYAL_BANDS = ["palmette", "goldspiral", "stars", "spiral", "rosettes"];

// Which bands somebody has: { above, below }, with nothing where the stone is left bare. They come from the name, so a
// person keeps them for life. A queen can have the heads of Hathor.
export function bandsFor(who, name = "") {
  const royal = groundFor(who, name) === "royal";
  const choices = who === "queen" ? ["hathor", ...ROYAL_BANDS] : royal ? ROYAL_BANDS : BANDS;
  let number = 7;
  for (const letter of name) {
    number = Math.imul(number ^ letter.charCodeAt(0), 16777619) >>> 0;
  }
  number = Math.imul(number ^ (number >>> 15), 2246822507) >>> 0; // so that names that look alike don't get the same bands
  const above = number % choices.length;
  const step = 1 + (Math.floor(number / choices.length) % (choices.length - 1)); // never the same one twice
  const below = choices[(above + step) % choices.length];
  const bare = royal ? 0 : Math.floor(number / 211) % 6; // one in six has bare stone above, one in six below
  return {
    above: bare === 1 ? "" : choices[above],
    below: bare === 2 ? "" : below,
  };
}
