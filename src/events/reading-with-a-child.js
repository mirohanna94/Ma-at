// The child who came along finds the pharaoh reading and wants to play. It is one line and one answer. Told no, they go, or
// stay and watch without a word. Asked to read too, they climb up and look at it quietly.
import { pullChildFaith } from "../rules/books.js";
import { addLove, whoIs, writeInBook } from "../rules/family.js";
import { comeBackLater } from "../rules/later.js";
import { pullKing } from "../rules/nature.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { INTERRUPTS } from "../text/house-of-life.js";

const GROWING_UP = 10;
const FOND = 60;

// The first time a pharaoh reads somebody always comes in, and later only now and then, so that it doesn't get tiresome.
export const interrupted = { again: 0.3 };

// `speaks(seen, aWhile)` is called while a scroll is open, with how many parts have been looked at, and whether it has been
// a while. It gives back what the child says, or nothing. An answer with `leave` closes the scroll. `closed` is called at
// the end, and `sits` says who is beside the pharaoh.
export function childWhileReading(child) {
  const comes = child && child.at === "home" && (!state.king.read || random() < interrupted.again);
  let company = comes ? "elsewhere" : "nobody";

  function interrupts() {
    const age = child.age < GROWING_UP ? "young" : "older";
    company = "here";
    return {
      who: whoIs(child),
      mood: "pleased",
      text: INTERRUPTS[age][child.love >= FOND ? "loves" : "any"],
      opts: [
        { t: INTERRUPTS.come, leave: true, f: goAndPlay },
        { t: INTERRUPTS.together, f: readTogether },
        { t: INTERRUPTS.no, f: sayNo },
      ],
    };
  }

  function goAndPlay() {
    company = "playing";
    addLove(child, 9);
    pullKing([0, -0.6]);
    writeInBook(child, "Took the pharaoh away from the sacred scrolls, to play.");
  }

  function readTogether() {
    company = "reading";
    addLove(child, 7);
    pullChildFaith(child, -1.6);
    writeInBook(child, "Read the sacred scrolls with the pharaoh.");
  }

  function sayNo() {
    // A devout child, or a fond one, would rather be near than go.
    const stays = child.tr[2] <= 1 || child.love >= FOND;
    company = stays ? "watching" : "sulking";
    addLove(child, stays ? -2 : -8);
    pullChildFaith(child, stays ? -0.9 : 0.6);
  }

  return {
    speaks: (seen, aWhile) => (company === "elsewhere" && (seen >= 3 || aWhile) ? interrupts() : null),
    closed() {
      if (company === "reading") {
        comeBackLater("child-made-scroll", [2, 4], { child: child.id });
      } else if (company === "sulking" || company === "watching") {
        comeBackLater("child-was-waiting", [1, 3], { child: child.id });
      }
      company = "nobody";
    },
    sits: () => (company === "reading" || company === "watching" ? whoIs(child) : null),
  };
}
