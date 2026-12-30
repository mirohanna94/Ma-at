// The night with the knife. Who is asleep near you decides how it goes.
import { nameOfPost } from "../rules/people-names.js";
import { random } from "../rules/random.js";
import { isNextToYou, roomOf, warmTo, whoHears } from "./store.js";
import { KNIFE } from "./text.js";

// `from` is who sent the man, or came.
export function knifeInTheNight(from, medjay) {
  const hears = whoHears();
  if (hears && hears !== from) {
    warmTo(hears, 4);
    return { heard: 1, hurt: false, text: KNIFE.heard.replaceAll("{n}", nameOfPost(hears)) };
  }
  const near = isNextToYou(from);
  const chance = medjay ? 0.12 : (near ? 0.6 : 0.42) - (roomOf("guards") ? 0.18 : 0);
  const hurt = random() < chance;
  return { hurt, text: KNIFE[hurt ? (near ? "hurtNear" : "hurt") : "missed"] };
}
