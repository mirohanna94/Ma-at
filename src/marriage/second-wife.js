// An evening with the second wife, at the other end of the passage. She likes the pharaoh, and she notices things.
import { enough } from "../events/asking.js";
import { addLove } from "../rules/family.js";
import { is, lineFor } from "../rules/sliders.js";
import { SECOND } from "../text/marriage.js";
import { changeGrudge, inDanger, ours, secondsChild, speakerOf, words } from "./store.js";

export const SECOND_WIFE = speakerOf("second");
const HEARS_THE_STEP = 2; // the great wife's door is on the same passage

export function sitWithSecond() {
  const story = ours();
  const her = story.people.second;
  const f = words();
  const baby = secondsChild();
  const asked = {};
  if (!story.peace) {
    changeGrudge(HEARS_THE_STEP);
  }
  const about = {
    how: { t: SECOND.how, mood: "calm", text: () => lineFor(her, SECOND.howText) },
    wife: {
      t: SECOND.wife(f),
      mood: inDanger() && story.signs ? "afraid" : "calm",
      text: () =>
        inDanger() && story.signs ? SECOND.wifeDanger(f) : story.peace ? SECOND.wifeWarm : SECOND.wifeCool,
    },
    ...(baby?.at === "home" && baby.age < 4
      ? {
          child: {
            t: SECOND.child(f),
            mood: "pleased",
            text: () => (addLove(baby, 2), SECOND.childText(f)),
          },
        }
      : story.birthAt
        ? { belly: { t: SECOND.belly, mood: "pleased", text: () => SECOND.bellyText } }
        : {}),
  };
  const opts = () => [
    ...Object.entries(about)
      .filter(([key]) => !asked[key])
      .map(([key, { t, mood, text }]) => ({
        t,
        f: () => {
          asked[key] = 1;
          return { mood, text: text(), opts: opts() };
        },
      })),
    enough(SECOND.bye),
  ];
  return {
    who: SECOND_WIFE,
    room: "room",
    mood: is(her, "timid") ? "afraid" : "pleased",
    text: lineFor(her, SECOND.hello)(f),
    opts: opts(),
  };
}
