// A sharp screen has up to four times the pixels. When the pictures come too slowly, the game draws fewer of them, a step at a time,
// and if that isn't enough it leaves out whatever is heavy and only for looks.
import { spared } from "./detail.js";
import { renderer } from "./stage.js";

const PICTURES = 90; // looked at before each step
const SLOW = 1 / 28; // seconds for one picture
const STEP = 0.25;
let count = 0;
let sum = 0;

/** `seconds` is how long the last picture took. Long waits, such as another window in front, don't count. */
export function keepSpeed(seconds) {
  if (seconds > 0.5) {
    return;
  }
  sum += seconds;
  if (++count < PICTURES) {
    return;
  }
  const ratio = renderer.getPixelRatio();
  if (sum / count > SLOW) {
    if (ratio > 1) {
      renderer.setPixelRatio(Math.max(1, ratio - STEP));
    } else {
      spared.on = true;
    }
  }
  count = sum = 0;
}
