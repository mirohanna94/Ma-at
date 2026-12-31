// Plots in the cities. Somebody is up to something, and four people could be behind it. Each witness noticed one thing
// about whoever it was, and one witness may be lying. Left alone, the plot goes off.
import { newNoble } from "../rules/characters.js";
import { hearLater, keepFace } from "../events/hear-later.js";
import { queueScene } from "../rules/chronicle.js";
import { clamp } from "../lib/maths.js";
import { doDeed } from "../rules/feelings.js";
import { pick, randInt, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import {
  AFTER_WRONG,
  ASK_GUILTY,
  CAUGHT,
  NOTHING_NEW,
  PLACES,
  SCHEMES,
  SECOND_VISIT,
  SUSPECTS,
  THANKS,
  TOO_LATE,
  TRAITS,
  WRONG,
} from "./plots-text.js";
import { draw, fill, matterStore, speaker, stranger, words } from "./tools.js";

const STARTS = 0.06; // the chance in a month that a plot begins somewhere: less than one a year, so that peace is usual
const AT_ONCE = 2;
const LASTS = [4, 9]; // months before it goes off
const HEARD_OF = 0.6; // how often a rumour of it reaches the court
const LIAR = 0.5;
const TELL_APART = 3; // how many of the five things set the guilty one apart from anybody else, so any three clues do

const traitNames = Object.keys(TRAITS);
const plots = () => (matterStore().plots = matterStore().plots || []);
const running = (plot) =>
  !plot.over &&
  !state.cities[plot.place].dead &&
  !state.cities[plot.place].held &&
  state.cities[plot.place].noble.n === plot.parts.leader;

export const plotIn = (cityIndex) =>
  plots().find((plot) => plot.place === cityIndex && running(plot)) || null;

function shuffled(list) {
  return list
    .map((item) => [random(), item])
    .sort((one, other) => one[0] - other[0])
    .map(([, item]) => item);
}

const rollLooks = () => Object.fromEntries(traitNames.map((trait) => [trait, randInt(0, 1)]));
const differences = (one, other) => traitNames.filter((trait) => one[trait] !== other[trait]).length;

export function startPlot(cityIndex) {
  const store = matterStore();
  const others = shuffled(Object.keys(SUSPECTS)).slice(0, 3);
  const suspects = shuffled(["leader", ...others]);
  const culprit = pick(suspects);
  const looks = { [culprit]: rollLooks() };
  for (const suspect of suspects) {
    while (
      !looks[suspect] ||
      (suspect !== culprit && differences(looks[suspect], looks[culprit]) < TELL_APART)
    ) {
      looks[suspect] = rollLooks();
    }
  }
  const places = Object.keys(PLACES);
  const saw = shuffled(traitNames);
  const plot = {
    id: ++store.id,
    kind: "plot",
    place: cityIndex,
    scheme: draw("plot.scheme", Object.keys(SCHEMES)),
    culprit,
    suspects,
    looks,
    people: {},
    parts: { leader: state.cities[cityIndex].noble.n, city: CITIES[cityIndex].n },
    saw: Object.fromEntries(places.map((place, index) => [place, saw[index]])),
    liar: random() < LIAR ? pick(places) : null,
    visits: {},
    left: randInt(...LASTS),
  };
  for (const role of others) {
    plot.people[role] = stranger(SUSPECTS[role]);
  }
  for (const place of places) {
    plot.people["at" + place] = stranger(PLACES[place].r, { f: PLACES[place].f });
  }
  store.plots = [
    ...plots()
      .filter((old) => !running(old))
      .slice(-3),
    ...plots().filter(running),
    plot,
  ];
  return plot;
}

const whoIs = (plot, role) => (role === "leader" ? "noble" + plot.place : speaker(plot, role));
const nameOf = (plot, role) => (role === "leader" ? plot.parts.leader : plot.people[role].n);

// Everybody it could be, with what you have noticed about them.
export function suspects(plot) {
  return plot.suspects.map((role) => ({
    id: role,
    who: whoIs(plot, role),
    n: nameOf(plot, role),
    r: role === "leader" ? state.cities[plot.place].noble.r : plot.people[role].r,
    noticed: traitNames.map((trait) => TRAITS[trait].known[plot.looks[role][trait] ? 0 : 1]),
    accused: (plot.accused || []).includes(role),
  }));
}

// What you hear at the "market", "temple", "house", "quay" or in the back "streets". Null if there is nothing left.
export function clueAt(plot, place) {
  if (!running(plot) || !PLACES[place]) {
    return null;
  }
  const visit = (plot.visits[place] = (plot.visits[place] || 0) + 1);
  const witness = "at" + place;
  const lying = plot.liar === place;
  if (visit > 2) {
    return null;
  }
  const seen = { ...plot, people: { ...plot.people, witness: plot.people[witness] } };
  if (visit === 2) {
    const said =
      words(seen, "second." + !lying, SECOND_VISIT[!lying]) +
      (lying ? "" : " " + words(plot, "nothing", NOTHING_NEW));
    return {
      who: "folk",
      mood: "calm",
      text: place === "streets" ? said.replaceAll(", Pharaoh", "") : said,
    };
  }
  const trait = plot.saw[place];
  const yes = !!plot.looks[plot.culprit][trait] !== lying;
  // In the back streets nobody knows who you are, so they don't tell you what they'd tell the pharaoh.
  const tellSigns = !plot.told && place !== "streets";
  if (tellSigns) {
    plot.told = 1;
  }
  const parts = [
    words(plot, place, PLACES[place].begins),
    ...(tellSigns ? [words(plot, "signs." + plot.scheme, SCHEMES[plot.scheme].signs)] : []),
    TRAITS[trait].seen[yes ? 0 : 1] + ".",
  ];
  return {
    who: whoIs(plot, witness),
    mood: "afraid",
    text: parts.join(" "),
    opts: askWitness(plot, place, ["why", "afraid"]),
  };
}

// A liar gives something away if you go on asking.
function askWitness(plot, place, left) {
  const { honest, liar, more, slip } = PLACES[place];
  const lying = plot.liar === place;
  const questions = {
    why: { t: "Why are you telling me?", text: lying ? liar : honest },
    afraid: { t: "Aren’t you afraid of them?", text: lying ? slip : more },
  };
  const who = whoIs(plot, "at" + place);
  return [
    ...left.map((name) => ({
      t: questions[name].t,
      f: () => ({
        who,
        mood: lying ? "afraid" : "calm",
        text: questions[name].text,
        opts: askWitness(
          plot,
          place,
          left.filter((other) => other !== name),
        ),
      }),
    })),
    {
      t: "Thank you. You’ve been a help.",
      f: () => (lying ? null : { who, mood: "calm", text: words(plot, "thanks", THANKS) }),
    },
  ];
}

function changeCity(cityIndex, change) {
  const city = state.cities[cityIndex];
  for (const key in change) {
    if (key in city) {
      city[key] = clamp(city[key] + change[key], 0, 100);
    }
  }
}

// What is remembered of the plot when somebody comes back about it, and who comes.
const factsOf = (plot) => ({
  city: plot.place,
  place: plot.parts.city,
  culprit: nameOf(plot, plot.culprit),
});
const faceOf = (plot, role) =>
  keepFace(role === "leader" ? { ...state.cities[plot.place].noble } : plot.people[role]);

// The plot, with somebody in it who can be named in what is said.
const naming = (plot, word, role) => ({ ...plot, parts: { ...plot.parts, [word]: nameOf(plot, role) } });

function settleCaught(plot, choice) {
  const { did, tags, gain = {}, city = {}, text, keeps } = CAUGHT[choice];
  const named = naming(plot, "culprit", plot.culprit);
  const who = whoIs(plot, plot.culprit);
  for (const key in gain) {
    state[key] += gain[key];
  }
  changeCity(plot.place, city);
  doDeed(fill(named, did), tags);
  plot.over = choice;
  if (choice === "trial") {
    hearLater("plot-mother", [1, 3], factsOf(plot));
  } else if (choice === "leave") {
    hearLater("plot-byblos", [4, 8], { ...factsOf(plot), guest: faceOf(plot, plot.culprit) });
  } else {
    hearLater("plot-deal", [2, 5], factsOf(plot));
  }
  if (plot.culprit === "leader" && !keeps) {
    // The city needs somebody new, but the one leaving still has the last word.
    const last = {
      n: plot.parts.leader,
      r: "Led " + plot.parts.city,
      look: state.cities[plot.place].noble.look,
    };
    newNoble(plot.place);
    plot.people.gone = last;
    return { who: speaker(plot, "gone"), mood: "afraid", text };
  }
  return { who, mood: "afraid", text };
}

// The pharaoh says who did it. Right or wrong, everybody hears.
export function accuse(plot, role) {
  const who = whoIs(plot, role);
  if (role !== plot.culprit) {
    plot.accused = [...(plot.accused || []), role];
    plot.left = Math.max(1, plot.left - 2); // the guilty one hurries
    const named = naming(plot, "accused", role);
    doDeed(fill(named, "You accused {accused}, who had done nothing"), { justice: -2 });
    changeCity(plot.place, { you: -5, ...(role === "leader" ? { bond: -10 } : {}) });
    return {
      who,
      mood: "hurt",
      text: words(plot, "wrong", WRONG),
      opts: Object.entries(AFTER_WRONG).map(([choice, { t, did, tags, city, text }]) => ({
        t,
        tags,
        f: () => {
          doDeed(fill(named, did), tags);
          changeCity(plot.place, city);
          hearLater(choice === "sorry" ? "plot-sorry" : "plot-watched", [2, 5], {
            ...factsOf(plot),
            guest: faceOf(plot, role),
          });
          return { who, mood: "hurt", text };
        },
      })),
    };
  }
  return {
    who,
    mood: "afraid",
    text: SCHEMES[plot.scheme].own,
    opts: askGuilty(plot, who, ["why", "helped"]),
  };
}

// They can be asked about it before you say what will become of them.
function askGuilty(plot, who, left) {
  return [
    ...left.map((name) => ({
      t: ASK_GUILTY[name],
      f: () => ({
        who,
        mood: "hurt",
        text: fill(plot, SCHEMES[plot.scheme][name]),
        opts: askGuilty(
          plot,
          who,
          left.filter((other) => other !== name),
        ),
      }),
    })),
    ...Object.keys(CAUGHT).map((choice) => ({
      t: CAUGHT[choice].t,
      sub: CAUGHT[choice].sub || "",
      f: () => settleCaught(plot, choice),
    })),
  ];
}

function goOff(plot) {
  const { cost, off } = SCHEMES[plot.scheme];
  const { grain = 0, ...city } = cost;
  state.grain = Math.max(0, state.grain - grain);
  changeCity(plot.place, city);
  plot.over = "off";
  const name = nameOf(plot, plot.culprit);
  const named = naming(plot, "culprit", plot.culprit);
  queueScene({
    who: "vizier",
    mood: "afraid",
    text:
      words(plot, "off", off) +
      ((plot.accused || []).length
        ? " It was " + name + " who did it, and it wasn’t anybody that we’d accused."
        : " Everybody there says that it was " + name + " who did it."),
    opts: Object.entries(TOO_LATE).map(
      ([choice, { t, sub = "", cost: price = {}, did, tags, city: change, text }]) => ({
        t: fill(named, t),
        sub,
        tags,
        ok: () => Object.keys(price).every((key) => state[key] >= price[key]),
        f: () => {
          for (const key in price) {
            state[key] -= price[key];
          }
          doDeed(fill(named, did), tags);
          changeCity(plot.place, change);
          if (choice === "seize") {
            hearLater("plot-mother", [1, 3], factsOf(plot));
          } else if (plot.culprit !== "leader") {
            hearLater(choice === "mend" ? "plot-mended" : "plot-nothing", [2, 5], factsOf(plot));
          }
          if (choice === "seize" && plot.culprit === "leader" && !state.cities[plot.place].dead) {
            newNoble(plot.place);
          }
          return { who: "vizier", mood: "calm", text: fill(named, text) };
        },
      }),
    ),
  });
}

// Once a month: plots move on, and a new one may begin. Pass true if somebody has already spoken this month: nothing goes off then, and no rumour is heard.
export function plotsPassMonth(spokenAlready) {
  let spoken = spokenAlready;
  for (const plot of plots().filter(running)) {
    plot.left--;
    if (plot.left <= 0 && !spoken) {
      goOff(plot);
      spoken = true;
    }
  }
  const living = state.cities
    .map((city, index) => index)
    .filter((index) => !state.cities[index].dead && !state.cities[index].held && !plotIn(index));
  if (plots().filter(running).length < AT_ONCE && living.length && random() < STARTS) {
    const plot = startPlot(pick(living));
    if (!spoken && random() < HEARD_OF) {
      queueScene({ who: "vizier", mood: "calm", text: words(plot, "rumour", SCHEMES[plot.scheme].rumour) });
    }
  }
}
