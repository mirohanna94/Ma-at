// Somebody's face on a small piece of stone of its own, for whoever waits at the door or comes in while the orders are written.
import { addCarving } from "../art/carved-face.js";
import { drawFace } from "../art/faces.js";
import { carvedFace } from "../art/forty-faces.js";
import { groundFor, pieceOfStone } from "../art/grounds.js";
import { make } from "../lib/dom.js";
import { state } from "../rules/state.js";
import { personFor } from "./people.js";
import { readyPicture } from "./wall-picture.js";

// Ready to be drawn.
export async function smallPortrait(who, mood) {
  const person = personFor(who);
  const piece = make("span", "stonepiece");
  const face = carvedFace(who, person, mood);
  const picture = face && (await readyPicture(face));
  if (picture) {
    const copy = picture.cloneNode();
    copy.className = "face real";
    copy.decoding = "sync";
    piece.append(copy);
  } else {
    addCarving();
    piece.innerHTML = drawFace(person.look, mood, { carved: true });
  }
  piece.dataset.ground = groundFor(who, person.n);
  piece.style.setProperty("--piece", pieceOfStone(person.n, state.turn));
  return piece;
}
