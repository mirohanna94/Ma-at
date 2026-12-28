// The scribe who writes the book, and what they think of you.
import { queueScene, shiftLoyalty } from "./chronicle.js";
import { answer, takeName } from "./family.js";
import { pick, randInt, random } from "./random.js";
import { state } from "./state.js";

const SCRIBE_NAMES = ["Paheri", "Nebseni", "Tjanefer", "Amenmose", "Userhat", "Djedi", "Hapu", "Senmut"];

function scribeOpinions(warmth) {
  const wobble = () => Math.round((random() * 4 - 2 + warmth) * 10) / 10;
  for (const child of state.kids) {
    child.like = wobble();
  }
  if (state.king) {
    state.king.like = wobble();
    if (state.king.past) {
      state.king.past.like = state.king.like;
    }
  }
}

export function newScribe(name, age, warmth, extra) {
  name = name || takeName(SCRIBE_NAMES);
  state.scribe = {
    n: name,
    age: age || randInt(27, 40),
    warm: warmth ?? random() * 2 - 1,
    since: state.year,
  };
  state.court.scribe = {
    n: name,
    look: {
      hat: pick(["wig", "short", "bald"]),
      skin: pick(["#a8683c", "#8f5630", "#b5774a", "#7f4a29"]),
      dark: "#754424",
      robe: "#f3ead3",
    },
  };
  scribeOpinions(state.scribe.warm);
  return name;
}

export function scribeAges(years) {
  const scribe = state.scribe;
  scribe.age += years;
  return (
    scribe.age > 54 &&
    random() < Math.min(0.95, (scribe.age - 52) * (years < 1 ? 0.012 : 0.02 + years * 0.012))
  );
}

export function scribeDies() {
  const scribe = state.scribe;
  const name = takeName(SCRIBE_NAMES);
  const name2 = takeName(SCRIBE_NAMES);
  const amount = randInt(24, 32);
  const amount2 = randInt(30, 42);
  queueScene({
    who: "vizier",
    mood: "hurt",
    text:
      scribe.n +
      " died last night, Pharaoh, at the desk. " +
      (scribe.age > 62
        ? "We thought it was a nap. We let it go on until the lamps were lit."
        : "The pen was still wet.") +
      " The last line in the book is about you. The palace needs a court scribe. There are two of them outside, and they’re not looking at each other.",
    opts: [
      {
        t: name + ", who carried " + scribe.n + "’s bag for ten years.",
        f: () => {
          newScribe(name, amount, -0.2);
          state.king.book.push({
            y: state.year,
            r: state.reign,
            t: scribe.n + " the scribe died. " + name + " keeps the book now.",
          });
          shiftLoyalty("gov", -3);
          return answer(
            "calm",
            "A good choice. " + name + " will write down what happened. I’d get used to that.",
          );
        },
      },
      {
        t: name2 + ", whose uncle is a governor. Beautiful handwriting.",
        f: () => {
          newScribe(name2, amount2, 1.4);
          state.king.book.push({
            y: state.year,
            r: state.reign,
            t: scribe.n + " the scribe died. " + name2 + " keeps the book now.",
          });
          shiftLoyalty("gov", 6);
          return answer(
            "pleased",
            "You’ll like reading what " + name2 + " writes about you. Everyone will wonder if it’s true.",
          );
        },
      },
    ],
  });
}
