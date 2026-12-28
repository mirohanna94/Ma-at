// The names people know today for the places in the game, which goes by their Egyptian names. The code keeps the
// familiar names in its comments and constants, and the saved keys (bub, mem, wst) never change.

export const KNOWN_AS = {
  Abdju: "Abydos",
  Abu: "Elephantine",
  Djanet: "Tanis",
  Djeba: "Edfu",
  Djedet: "Mendes",
  Hardai: "Cynopolis",
  "Henen-nesut": "Herakleopolis",
  Iunu: "Heliopolis",
  Khemenu: "Hermopolis",
  "Men-nefer": "Memphis",
  Nekheb: "Elkab",
  Nubt: "Kom Ombo",
  "Per-Bast": "Bubastis",
  "Per-Ramesses": "Pi-Ramesses",
  "Per-Usir": "Busiris",
  "Per-Wadjet": "Buto",
  Shedet: "Crocodilopolis",
  Swenet: "Aswan",
  Waset: "Thebes",
  Zau: "Sais",
  Zawty: "Asyut",
};

const NAME = new RegExp("\\b(" + Object.keys(KNOWN_AS).join("|") + ")\\b");

// For the small windows on the map. Takes a name, or a phrase with a name in it, like "The landing at Waset".
export function knownToday(text) {
  const [name] = NAME.exec(text) || [];
  return name ? name + " is known today as " + KNOWN_AS[name] + "." : "";
}

// Games saved before the names changed hold letters, news and titles with the old ones in them.
const OLD_NAMES = { Ombos: "Nubt" };
for (const [name, familiar] of Object.entries(KNOWN_AS)) {
  OLD_NAMES[familiar] = name;
}
const OLD_NAME = new RegExp("\\b(" + Object.keys(OLD_NAMES).join("|") + ")\\b", "g");

export const withEgyptianNames = (text) =>
  text.replaceAll("Theban fields", "Fields of Waset").replace(OLD_NAME, (old) => OLD_NAMES[old]);
