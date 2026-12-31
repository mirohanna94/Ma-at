// Draws a scene from acting.js on the map: its people, what they carry and throw, and the dust they raise.
import { putThing } from "../art/river-life-models.js";
import { unevenness } from "../map/land-spots.js";
import { drawKeyedPerson } from "../movement/keyed-people.js";
import { standingHeight } from "../movement/river-people.js";
import { roomForMore } from "../movement/skeleton.js";
import { TAU } from "../lib/maths.js";
import { smooth, stageAt } from "./acting.js";

const COMES_OUT = 0.5; // seconds

const PUFFS = 9;
function dust(put, x, z, since, size) {
  const share = since / 0.9;
  for (let i = 0; i < PUFFS; i++) {
    const angle = (i / PUFFS) * TAU + unevenness(i, 3);
    const out = 0.06 + Math.sqrt(share) * (0.12 + unevenness(i, 8) * 0.14) * size;
    const swell = Math.sin(Math.min(1, share * 1.15 + 0.1) * Math.PI) * (0.28 + unevenness(i, 5) * 0.3);
    if (swell > 0.02) {
      put("dustPuff", x + Math.cos(angle) * out, share * 0.06, z + Math.sin(angle) * out, i, swell * size);
    }
  }
}

/** `place` is the middle of the scene on the land, and `clock` goes on even when nothing happens. */
export function drawStage(stage, place, second, clock) {
  stage.now.second = second;
  stageAt(stage, second, clock);
  const ground = (x, z) => standingHeight(place.x + x, place.z + z) - 0.02;
  const put = (model, x, y, z, turn, size, tilt, lean) =>
    putThing(model, place.x + x, ground(x, z) + y, place.z + z, turn, size, tilt, lean);

  for (const { model, at, size, turn = 0 } of stage.still) {
    put(model, at[0], 0, at[1], turn, size);
  }
  for (const [name, actor] of Object.entries(stage.actors)) {
    const [from, until] = actor.seen;
    if (second < from || second > until || !roomForMore()) {
      continue;
    }
    const { person } = actor;
    const { elements } = person.at;
    const whole = [...elements];
    // They come out from behind a house, and go back in there.
    const size = smooth(Math.min(second - from, until - second) / COMES_OUT);
    for (let i = 0; i < 11; i++) {
      elements[i] *= size;
    }
    const [x, y, z] = [elements[12], elements[13], elements[14]];
    elements[12] = place.x + x;
    elements[13] = y + standingHeight(place.x + x, place.z + z);
    elements[14] = place.z + z;
    const thing = stage.holds[name]?.(second);
    drawKeyedPerson(person, clock * 3, (pose, hold) => {
      if (thing) {
        const { x: atX, y: atY, z: atZ } = person.hands[1];
        const { x: wayX, y: wayY, z: wayZ } = actor.stick.local;
        hold(thing, atX, atY, atZ, wayX, wayY, wayZ);
      }
    });
    whole.forEach((number, i) => (elements[i] = number));
  }
  for (const { prop, seen } of stage.props) {
    const at = second > seen[0] && second < seen[1] && prop.where(second);
    if (at) {
      put(
        typeof prop.model === "function" ? prop.model(second) : prop.model,
        at.x,
        at.y,
        at.z,
        at.turn,
        at.size,
        at.tilt,
        at.lean,
      );
    }
  }
  for (const [when, who, size] of stage.dust) {
    const since = second - when;
    if (since >= 0 && since < 0.9 / size) {
      const [x, z] = Array.isArray(who) ? who : stage.actors[who].where(when);
      dust(put, x, z, since * size, size);
    }
  }
  stage.more?.(put, second, clock);
}
