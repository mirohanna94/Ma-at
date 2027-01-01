// Asking in a city's temple how many people still come, and what is going on outside. This is how the pharaoh finds out
// that somebody is winning a city over, and can do something about it before the city asks.
import { doDeed } from "../rules/feelings.js";
import { is, lineFor } from "../rules/sliders.js";
import {
  faithOf,
  homeOfGod,
  kindness,
  newcomersLeave,
  shiftFollowing,
  shiftNewcomers,
  templePriest,
  THEBES,
} from "./faith.js";
import { whatTheyLove } from "./followings.js";
import { choice, line } from "./hearing.js";
import { fillIn } from "./names.js";

const HOW_MANY = [
  [
    30,
    "hurt",
    "On most mornings it’s only me and the doorkeeper, Pharaoh, and he’s paid to be here. I still say all of the words. I’ve started saying them a little faster.",
  ],
  [
    50,
    "calm",
    "Fewer than there were, Pharaoh. The old ones come, and they bring their grandchildren when they can catch them. On feast days we fill the court, but I can see the back wall now, and I never used to.",
  ],
  [
    70,
    "calm",
    "A good number, Pharaoh. They come before work, with their tools, and they stand their hoes against the wall. I know nearly all of them by name, and all of them by their coughs.",
  ],
  [
    101,
    "pleased",
    "So many that we’ve had to open the side gate, Pharaoh. They sleep on the road before a feast so as to have a place. I’ve asked them why, and they look at me as if I’d asked why they eat.",
  ],
];

const PROMISES = {
  any: "They say that {newGod} listens, Pharaoh. That’s all. I went and stood outside, and I listened too. They sing rather well.",
  generous:
    "They don’t promise anything, Pharaoh. They give them bread, and ask how their mothers are. I’d find it easier if they did something wicked.",
  harsh:
    "They say that everything that has gone wrong here is because of {god}, Pharaoh. If a goat dies, they’re at the door before it’s cold.",
  grasping:
    "They promise whatever the person would like, Pharaoh. They told the potter that he’d be rich, and they told his wife that he’d be home more.",
};

export function askWhoComes(cityIndex) {
  const facts = { city: cityIndex, old: homeOfGod(cityIndex), now: homeOfGod(cityIndex) };
  return {
    t: "Do many people come here?",
    f: () => {
      const { follow, came } = faithOf(cityIndex);
      const [, mood, text] = HOW_MANY.find(([below]) => follow < below);
      const opts = [{ t: "Thank you for telling me.", f: () => null }];
      if (cityIndex !== THEBES && kindness(templePriest(cityIndex)) < -0.2) {
        opts.unshift(choice(facts, HARD_ON_THEM));
      }
      opts.unshift({
        t: fillIn(facts, "What is it about {god} that they love here?"),
        f: () =>
          line(facts, "priest", "calm", whatTheyLove(cityIndex), [
            { t: "Thank you for telling me.", f: () => null },
          ]),
      });
      if (came) {
        facts.now = came.from;
        opts.unshift(choice(facts, whatTheyPromise(cityIndex)));
      }
      return line(
        facts,
        "priest",
        mood,
        text +
          (came
            ? " There are people here from {home} as well. They’ve taken a house, and they sing to {newGod}."
            : ""),
        opts,
      );
    },
  };
}

const HARD_ON_THEM = {
  t: "I’ve heard that you’re hard on them.",
  who: "priest",
  mood: "angry",
  text: "I ask for what’s owed to the god, Pharaoh, and I expect people to be clean, and to stand up straight. If that’s hard, then yes. My teacher was harder on me, and I’m still here.",
  opts: [
    {
      t: "They aren’t. Be gentler, or I’ll find somebody who is.",
      does: ({ city }) => {
        const priest = faithOf(city);
        const slider = is(priest, "harsh") ? 1 : 3;
        priest.tr[slider] = Math.max(0, priest.tr[slider] - 1);
        shiftFollowing(city, 5);
      },
      who: "priest",
      mood: "hurt",
      text: "I’ll try, Pharaoh. I’m not sure that I know how it’s done. I’ll begin with the children, because they’re smaller.",
    },
    { t: "A temple needs somebody strict." },
  ],
};

const whatTheyPromise = (cityIndex) => ({
  t: "What do they promise people?",
  who: "priest",
  mood: "hurt",
  text: lineFor(templePriest(faithOf(cityIndex).came.from), PROMISES),
  opts: [
    {
      t: "Then give people a better reason to come to you.",
      cost: { grain: 4 },
      does: ({ city }) => {
        doDeed("You gave a temple bread to share out", { bread: 1, gods: 1 });
        shiftFollowing(city, 12);
        shiftNewcomers(city, -12);
      },
      who: "priest",
      mood: "calm",
      text: "I’ll have it baked here, Pharaoh, with the doors open, so that the smell goes down the street. I believe that the god would forgive me for that.",
    },
    {
      t: "I’ll have them sent home.",
      does: ({ city, now }) => {
        newcomersLeave(city);
        doDeed(
          "You sent away people who sang to another city’s god",
          { mercy: -1, old: 1 },
          { to: { ["city" + now]: -8, ["city" + city]: -2, priests: 2 } },
        );
      },
      who: "priest",
      mood: "calm",
      text: "They went this evening, Pharaoh, and I watched them go. One of them had left a pot of beans outside, for whoever needed it. I’ve brought it in. I don’t know what I ought to do with it.",
    },
    {
      t: "Leave them alone. {god} can look after {godHim}self.",
      who: "priest",
      mood: "hurt",
      text: "That’s what I tell people, Pharaoh. I say it with great confidence.",
    },
  ],
});
