// The harbour master, who loads the cedar boats. Always the same person, whose nature decides how they speak, and what they
// think of the pharaoh decides whether they come when something is wrong. At the quay they answer either way.
import { newGuest, guestPerson } from "./later.js";
import { randInt, rollTraits } from "./random.js";
import { state } from "./state.js";
import { ROLE } from "../text/harbour-master.js";

const SPEAKS = 55; // out of 100
const GRUFF = 2; // on the slider from gentle to harsh
const TOWARDS = 0.08; // how fast they come to think what everybody else thinks of the pharaoh

const clampLove = (love) => Math.max(0, Math.min(100, love));

// Missing in games saved before there was one.
export const harbourMaster = () =>
  (state.harbour ??= { love: randInt(45, 72), tr: rollTraits(), reign: state.reign });
export const harbourMasterSpeaks = () => harbourMaster().love >= SPEAKS;
export const harbourMasterIs = () => (harbourMaster().tr[1] >= GRUFF ? "rude" : "kind");
export function harbourMasterLikes(change) {
  harbourMaster().love = clampLove(harbourMaster().love + change);
}

// For a scene: the same face and name each time. Pass it as `who`.
export function harbourMasterComes() {
  const master = harbourMaster();
  const guest = newGuest(ROLE, { f: 0 });
  if (master.person) {
    Object.assign(guestPerson(guest), master.person);
  } else {
    master.person = { ...guestPerson(guest) };
  }
  return guest;
}

export function harbourMasterPassesSeason() {
  const master = harbourMaster();
  if (master.reign !== state.reign) {
    master.love = master.love * 0.55 + 25; // an heir is judged partly by what came before
    master.reign = state.reign;
  }
  const you = state.cities.reduce((sum, city) => sum + city.you, 0) / state.cities.length;
  harbourMasterLikes((you - master.love) * TOWARDS);
}
