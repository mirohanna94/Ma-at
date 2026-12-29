// Hunters who are paid to go after animals that threaten people. How it goes is decided here, seen on the map
// (src/movement/attacks/hunt-on-land.js and hunt-on-water.js), and only then told by whoever comes back with the news.
import { CITIES } from "../text/cities.js";
import { HUNTS } from "../text/animal-attacks.js";
import { note } from "./chronicle.js";
import { peopleDie } from "./deaths.js";
import { doDeed } from "./feelings.js";
import { pleaseCity } from "./moods.js";
import { random } from "./random.js";
import { state } from "./state.js";

const WINS = 0.7;
const KILLED = [0.2, 0.6, 0.2]; // how often none, one or two of the animals die when the hunters win
const DEAD = [0.6, 0.3, 0.1]; // and how many of the hunters
const TWO_LOST = 0.4; // when they lose, one hunter dies, or sometimes two
const GRATEFUL = { won: 16, each: 3, lost: 3, everywhere: 4 }; // how much happier a city is
const MOURNED = 5; // less for each hunter who dies
export const BREAD = 1; // grain for the families of the dead

function oneOf(chances) {
  let left = random();
  const found = chances.findIndex((chance) => (left -= chance) < 0);
  return found < 0 ? chances.length - 1 : found;
}

// People are happy that the pharaoh paid for their safety, and less so if hunters died for it.
export function goHunting({ city }) {
  const won = random() < WINS;
  const killed = won ? oneOf(KILLED) : 0;
  const dead = won ? oneOf(DEAD) : random() < TWO_LOST ? 2 : 1;
  peopleDie(dead);
  const { won: glad, each, lost, everywhere } = GRATEFUL;
  pleaseCity(city, won ? glad + killed * each - dead * MOURNED : lost);
  if (won) {
    CITIES.forEach((_, other) => other !== city && pleaseCity(other, everywhere));
  }
  return { won: +won, killed, dead };
}

// What is said when they're back. The view goes there first, and the scene waits until the hunt is over.
export function tellOfHunt(who, attack, said, again) {
  const { won, killed, dead } = attack.hunt;
  const { report } = HUNTS;
  const look = { hunt: attack.id };
  const done = () => note(said(won ? HUNTS.note : HUNTS.failed), won ? "good" : "bad");
  if (!won) {
    return { who, look, mood: "afraid", text: said(report.lost[dead - 1]), opts: again(done) };
  }
  const { bread, go } = HUNTS;
  const opts = [
    {
      t: go,
      f: () => {
        done();
        return null;
      },
    },
  ];
  if (dead) {
    opts.unshift({
      t: bread.t,
      sub: `Costs ${BREAD} grain`,
      ok: () => state.grain >= BREAD,
      f: () => {
        done();
        state.grain -= BREAD;
        pleaseCity(attack.city, dead * MOURNED);
        doDeed(said(bread.deed), { mercy: 1, kin: 1 });
        return { who, mood: "pleased", text: said(bread.text) };
      },
    });
  }
  const text = said(report.killed[killed] + " " + report.dead[dead]);
  return { who, look, mood: dead ? "calm" : "pleased", text, opts };
}
