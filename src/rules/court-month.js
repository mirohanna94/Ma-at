// A month at court: two matters are waiting, the pharaoh settles one, and somebody else can take the other.
import { handBy, headline, leaveIt, mattersFor, openMatter } from "../matters/matters.js";
import { queueScene } from "./chronicle.js";
import { nameOfPost } from "./people-names.js";
import { state } from "./state.js";

// Who can be sent to settle something in the pharaoh's name.
const HELPERS = {
  vizier: "Your vizier",
  priest: "Your high priest",
  general: "Your commander",
  governor: "Your governor",
  queen: "At home, and she hears everything",
};

export function monthAtCourt() {
  const matters = mattersFor("court", 2);
  if (matters.length) {
    queueScene(chooseMatter(matters));
  }
}

function chooseMatter(matters) {
  return {
    kind: "matters",
    who: "vizier",
    mood: "calm",
    text:
      matters.length > 1
        ? "Two things have been waiting this month, Pharaoh. There’s time for you to hear one."
        : "One more thing before the month is out, Pharaoh.",
    opts: [
      ...matters.map((matter) => ({
        t: headline(matter),
        f: () => {
          matters.filter((other) => other !== matter).forEach((other) => queueScene(chooseHelper(other)));
          return openMatter(matter);
        },
      })),
      {
        t: "Not today.",
        sub: "Somebody else deals with " + (matters.length > 1 ? "them" : "it"),
        f: () => {
          matters.slice(1).forEach((other) => queueScene(chooseHelper(other)));
          return chooseHelper(matters[0]);
        },
      },
    ],
  };
}

function chooseHelper(matter) {
  const helpers = Object.keys(HELPERS).filter((post) => !(post === "general" && state.away));
  return {
    kind: "helper",
    who: "vizier",
    mood: "calm",
    text: headline(matter) + ". Who do you want to deal with it?",
    opts: [
      ...helpers.map((post) => ({
        t: nameOfPost(post) + ".",
        sub: post === "queen" && state.king.f ? "At home, and he hears everything" : HELPERS[post],
        f: () => handBy(matter, post),
      })),
      {
        t: "It can wait.",
        f: () => leaveIt(matter) || null,
      },
    ],
  };
}
