// Somebody who takes things from one pile to another, one by one, so that what is used up is brought back again. Both piles are
// drawn here too, and every thing is always somewhere: on the first pile, in their arms, or on the second one.
import { clamp } from "../lib/maths.js";
import { put } from "./bank-work.js";
import { errand } from "./errand-plans.js";
import { drawErrand } from "./errands.js";

const BENDS = 1;

// `from` and `to` say where thing number n lies, as [along, away, lift, { turn, size, tilt }]. `near` and `beside` are where the person stands
// to pick it up and to put it down. With `grows` it is made as it is picked up, out of what lies there.
export function supply({ thing, count, every, starts = 0, waits, from, to, near, beside, rests, ...how }) {
  const { size = 1, turned = 0, lift = 0, grows = false, load } = how;
  const facing = ([along, away], spot) => [spot[0] - along, spot[1] - away];
  const rounds = Array.from({ length: count }, (_, n) =>
    errand(
      waits,
      [
        { to: near(n) },
        {
          does: "stoop",
          lasts: BENDS,
          faces: facing(near(n), from(n)),
          takes: { thing, from: from(n), size, turned, lift },
          name: "takes",
        },
        { to: beside(n), load },
        {
          does: "stoop",
          lasts: BENDS,
          faces: facing(beside(n), to(n)),
          puts: { thing, to: to(n), size, turned, lift },
          name: "puts",
        },
        { to: waits },
        { does: rests ?? "watch", lasts: 9999, faces: [0, -1], loops: true },
      ],
      starts + n * every,
    ),
  );
  const early = errand(waits, [{ does: rests ?? "watch", lasts: 9999, faces: [0, -1], loops: true }]);
  const lies = (place, spot) => {
    const [along, away, up = 0.02, { turn = 0, size: other = size, tilt = 0 } = {}] = spot;
    put(thing, place, along, away, turn, other, up, tilt);
  };
  return { rounds, early, from, to, lies, grows };
}

export function drawSupply(place, { rounds, early, from, to, lies, grows }, seconds, number, more = {}) {
  let brought = 0;
  rounds.forEach(({ named }, n) => {
    if (seconds < named.takes.begins && !grows) {
      lies(place, from(n));
    } else if (seconds >= named.puts.ends) {
      brought++;
      if (more.keeps?.(n) ?? true) {
        lies(place, to(n));
      }
    }
  });
  const begun = clamp(
    rounds.findLastIndex(({ steps }) => seconds >= steps[0].begins),
    -1,
    rounds.length - 1,
  );
  drawErrand(place, begun < 0 ? early : rounds[begun], seconds, number, more);
  return brought;
}
