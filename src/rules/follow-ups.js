// Talks with a child that go on after the first answer.
import { addLove, shiftTraits } from "./family.js";
import "../events/later-family.js";
import { comeBackLater } from "./later.js";
import { FOLLOW_UPS } from "../text/follow-ups.js";

// What you can say next in the talk called `name`. `finish` can change each of the child's answers before it is shown,
// and is told whether the talk ends there.
export function goOn(child, name, finish = (scene) => scene) {
  return FOLLOW_UPS[name]
    .filter(({ ok }) => !ok || ok())
    .map(({ t, mood, say, love, tr, then, later }) => ({
      t,
      f: () => {
        if (!say) {
          return null;
        }
        addLove(child, love);
        if (tr) {
          shiftTraits(child, ...tr);
        }
        if (later) {
          const [story, ...months] = later;
          comeBackLater(story, months, { child: child.id });
        }
        const text = typeof say === "function" ? say() : say;
        const opts = then && goOn(child, then, finish);
        return finish({ mood, text, ...(opts && { opts }) }, !opts);
      },
    }));
}
