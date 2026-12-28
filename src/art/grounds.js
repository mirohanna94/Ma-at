// The colour painted behind each person in a dialog. Blue is kept for the royal family. The colours are in style.css.

const COURT_GROUNDS = {
  queen: "royal",
  priest: "gold",
  general: "red",
  governor: "green",
  vizier: "teal",
  eyes: "dusk",
  scribe: "reed",
  doctor: "rose",
  trader: "clay",
};
const CITY_GROUNDS = ["green", "teal", "clay", "gold", "red"];
const COMMON_GROUNDS = ["lime", "clay", "reed", "rose", "green"];

// Ordinary people keep the same colour for as long as they are known, because it comes from their name.
const fromName = (name) => [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);

export function groundFor(who, name = "") {
  if (who.startsWith("kid") || who.startsWith("kin") || who === "king" || who === "father") {
    return "royal";
  }
  if (who.startsWith("noble")) {
    return CITY_GROUNDS[+who.slice(5) % CITY_GROUNDS.length];
  }
  if (who.startsWith("holy")) {
    return who === "holy4" ? "royal" : "gold"; // the God's Wife at Thebes comes from the royal family
  }
  return COURT_GROUNDS[who] || COMMON_GROUNDS[fromName(name) % COMMON_GROUNDS.length];
}
