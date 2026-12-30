// A month at court: two matters are waiting, the pharaoh settles one, and somebody else can take the other.
import { handBy, headline, leaveIt, mattersFor, mattersPassMonth, openMatter } from "../matters/matters.js";
import { queueScene } from "./chronicle.js";
import { withNight } from "../evening/night.js";
import { medjayIsHere } from "./medjay.js";
import { nameOfPost } from "./people-names.js";
import { state } from "./state.js";
import { MONTHS } from "./time.js";

// Who can be sent to settle something in the pharaoh's name.
const HELPERS = {
  vizier: "Your vizier",
  priest: "Your high priest",
  general: "Your commander",
  governor: "Your governor",
  queen: "At home, and she hears everything",
  medjay: "Chief of the Medjay, until the season turns",
};

// "Two neighbours, about a door" in the middle of a sentence. Names keep their capital letter.
const lowerFirst = (text) => text.replace(/^(Two|Somebody|Some|An?|The)\b/, (word) => word.toLowerCase());

// What a city wants from the pharaoh besides what its leader says. Everything there is settled in person.
export function monthInCity(cityIndex) {
  const [matter] = mattersFor(cityIndex, 1);
  return matter
    ? {
        who: "noble" + cityIndex,
        mood: "calm",
        text: "There’s one more thing, Pharaoh, if you have the patience for it. Some people have been waiting outside since your boat came in, and they won’t go home until you’ve heard them.",
        opts: [
          { t: headline(matter) + ".", f: () => openMatter(matter) },
          { t: "Tell them another day.", f: () => leaveIt(matter) || null },
        ],
      }
    : null;
}

// The months nobody asked anything of the pharaoh still pass, and old matters come back in them.
export function passUnspentMonths(spent) {
  for (let month = spent; month < MONTHS; month++) {
    mattersPassMonth({ closing: true });
  }
}

export function monthAtCourt() {
  const matters = mattersFor("court", 2);
  if (matters.length) {
    queueScene(chooseMatter(matters));
  }
}

function chooseMatter(matters) {
  return {
    kind: "matters",
    about: matters.map(headline),
    // Somebody else settles all of them (src/audience/stand-in.js).
    passOn: (post) => matters.forEach((matter) => handBy(matter, post)),
    who: "vizier",
    mood: "calm",
    text:
      matters.length > 1
        ? "Two things have been waiting for you this month, Pharaoh, and I’m afraid that there’s only time for you to hear one of them properly. I’ll find somebody else for the other."
        : "There’s one more thing that you ought to hear before the month is out, Pharaoh.",
    opts: [
      ...matters.map((matter) => ({
        t: headline(matter),
        f: () => {
          matters.filter((other) => other !== matter).forEach((other) => queueScene(chooseHelper(other)));
          return withNight(matter, openMatter(matter));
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
  const helpers = Object.keys(HELPERS).filter(
    (post) => !(post === "general" && state.away) && !(post === "medjay" && !medjayIsHere()),
  );
  return {
    kind: "helper",
    who: "vizier",
    mood: "calm",
    text:
      "Somebody will have to see to the other matter, Pharaoh: " +
      lowerFirst(headline(matter)) +
      ". Whom shall I send?",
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
