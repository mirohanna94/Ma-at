// What the scrolls call each canal, where there's little room.
import { TOWN_CANALS } from "../map/town-canal-lines.js";
import { nameOf } from "../growing-towns/text.js";

export const SHORT_NAMES = {
  arm: "the old arm",
  edfu: "the Edfu canal",
  wadi: "the Bubastis canal",
  sais: "the Sais canal",
  memphis: "the Memphis canal",
  karnak: "the Thebes canal",
  fayum: "the Fayum canal",
  ...Object.fromEntries(
    Object.entries(TOWN_CANALS).map(([id, { town }]) => [id, `the canal to ${nameOf(town)}`]),
  ),
};
