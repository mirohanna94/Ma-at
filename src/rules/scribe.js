// The scribe who writes the book, and what they think of you.
import { note, queueScene } from "./chronicle.js";
import { takeName } from "./family.js";
import { pick, randInt, random } from "./random.js";
import { state } from "./state.js";
import { chooseSuccessor } from "./successors.js";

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
  const { n: name, age } = state.scribe;
  newScribe(); // stands in until you choose
  note(name + " the scribe died.", "odd");
  queueScene(
    chooseSuccessor(
      "scribe",
      "died",
      name +
        " died last night, Pharaoh, at the desk. " +
        (age > 62
          ? "We thought it was a nap. We let it go on until the lamps were lit. "
          : "The pen was still wet. ") +
        "The last line in the book is about you. ",
    ),
  );
}
