// The child who came along finds the pharaoh reading. They want to play. Told no, they sulk or stay and watch. Asked to
// read too, they climb up and have questions about whatever picture is in front of them.
import { pullChildFaith } from "../rules/books.js";
import { addLove, whoIs, writeInBook } from "../rules/family.js";
import { comeBackLater } from "../rules/later.js";
import { pullKing } from "../rules/nature.js";
import { CHILD_ASKS, INTERRUPTS } from "../text/house-of-life.js";

const GROWING_UP = 10;
const MOST_QUESTIONS = 3;
const FOND = 60;

// `speaks(key, seen)` is called while a scroll is open, with the part in view and how many have been looked at, and
// whether it has been a while. It gives back what the child says, or nothing. An answer with `leave` closes the scroll. `closed` is called at the end.
export function childWhileReading(child) {
  let company = child && child.at === "home" ? "elsewhere" : "nobody";
  const asked = [];

  const devout = () => child.tr[2] <= 1;
  const says = (mood, text, opts, more) => ({
    who: whoIs(child),
    mood,
    text,
    ...(opts ? { opts } : {}),
    ...more,
  });

  function interrupts() {
    const age = child.age < GROWING_UP ? "young" : "older";
    company = "here";
    return says("pleased", INTERRUPTS[age][child.love >= FOND ? "loves" : "any"], [
      {
        t: INTERRUPTS.come,
        f: () => {
          company = "playing";
          addLove(child, 9);
          pullKing([0, -0.6]);
          writeInBook(child, "Took the pharaoh away from the sacred scrolls, to play.");
          return says("pleased", INTERRUPTS.comeText[age], null, { leave: true });
        },
      },
      {
        t: INTERRUPTS.together,
        f: () => {
          company = "reading";
          addLove(child, 5);
          pullChildFaith(child, -0.8);
          return says(
            devout() ? "pleased" : "calm",
            INTERRUPTS.togetherText[devout() ? "devout" : "doubting"],
          );
        },
      },
      {
        t: INTERRUPTS.no,
        f: () => {
          // A devout child, or a fond one, would rather be near than go.
          const stays = devout() || child.love >= FOND;
          company = stays ? "watching" : "sulking";
          addLove(child, stays ? -2 : -8);
          pullChildFaith(child, stays ? -0.9 : 0.6);
          return says(stays ? "calm" : "hurt", INTERRUPTS.noText[stays ? "stays" : "sulks"]);
        },
      },
    ]);
  }

  function asks(key) {
    const { devout: asDevout, doubting, answers } = CHILD_ASKS[key];
    asked.push(key);
    return says(
      "calm",
      devout() ? asDevout : doubting,
      answers.map(({ t, faith, mine, mood, text }) => ({
        t,
        f: () => {
          pullChildFaith(child, faith);
          pullKing(mine);
          addLove(child, mood === "hurt" ? -1 : 2);
          return says(mood, text);
        },
      })),
    );
  }

  return {
    speaks(key, seen, aWhile) {
      if (company === "elsewhere") {
        return seen >= 3 || aWhile ? interrupts() : null;
      }
      const ready =
        company === "reading" && CHILD_ASKS[key] && !asked.includes(key) && asked.length < MOST_QUESTIONS;
      return ready ? asks(key) : null;
    },
    closed() {
      if (company === "reading") {
        writeInBook(
          child,
          "Read the sacred scrolls with the pharaoh, and asked " + (asked.length ? "why." : "nothing."),
        );
        comeBackLater("child-made-scroll", [2, 4], { child: child.id });
      } else if (company === "sulking" || company === "watching") {
        comeBackLater("child-was-waiting", [1, 3], { child: child.id });
      }
      company = "nobody";
    },
    sits: () => (company === "reading" || company === "watching" ? whoIs(child) : null),
  };
}
