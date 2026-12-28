// Plots in the cities. Somebody is up to something, and four people could be behind it. Each witness noticed one thing
// about whoever it was, and one witness may be lying. Left alone, the plot goes off.
import { newNoble } from "../rules/characters.js";
import { queueScene } from "../rules/chronicle.js";
import { clamp } from "../lib/maths.js";
import { doDeed } from "../rules/feelings.js";
import { pick, randInt, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { CAUGHT, NOTHING_NEW, PLACES, SCHEMES, SECOND_VISIT, SUSPECTS, TRAITS, WRONG } from "./plots-text.js";
import { draw, matterStore, speaker, stranger, words } from "./tools.js";

const STARTS = 0.06; // the chance in a month that a plot begins somewhere: less than one a year, so that peace is usual
const AT_ONCE = 2;
const LASTS = [4, 9]; // months before it goes off
const HEARD_OF = 0.6; // how often a rumour of it reaches the court
const LIAR = 0.5;
const TELL_APART = 3; // how many of the five things set the guilty one apart from anybody else, so any three clues do

const traitNames = Object.keys(TRAITS);
const plots = () => (matterStore().plots = matterStore().plots || []);
const running = (plot) =>
  !plot.over && !state.cities[plot.place].dead && state.cities[plot.place].noble.n === plot.parts.leader;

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
    return {
      who: "folk",
      mood: "calm",
      text:
        words(seen, "second." + !lying, SECOND_VISIT[!lying]) +
        (lying ? "" : " " + words(plot, "nothing", NOTHING_NEW)),
    };
  }
  const trait = plot.saw[place];
  const yes = !!plot.looks[plot.culprit][trait] !== lying;
  const { begins, honest, liar } = PLACES[place];
  const first = Object.keys(plot.visits).length === 1;
  const parts = [
    words(plot, place, begins),
    ...(first ? [words(plot, "signs." + plot.scheme, SCHEMES[plot.scheme].signs)] : []),
    TRAITS[trait].seen[yes ? 0 : 1] + ".",
  ];
  return {
    who: whoIs(plot, witness),
    mood: "afraid",
    text: parts.join(" "),
    opts: [
      { t: "Thank you.", f: () => null },
      {
        t: "Why are you telling me?",
        f: () => ({
          who: whoIs(plot, witness),
          mood: lying ? "afraid" : "calm",
          text: lying ? liar : honest,
        }),
      },
    ],
  };
}

function changeCity(cityIndex, change) {
  const city = state.cities[cityIndex];
  for (const key in change) {
    if (key in city) {
      city[key] = clamp(city[key] + change[key], 0, 100);
    }
  }
}

function settleCaught(plot, choice) {
  const { did, tags, gain = {}, city = {}, text, keeps } = CAUGHT[choice];
  const named = { ...plot, parts: { ...plot.parts, culprit: nameOf(plot, plot.culprit) } };
  const who = whoIs(plot, plot.culprit);
  for (const key in gain) {
    state[key] += gain[key];
  }
  changeCity(plot.place, city);
  doDeed(words(named, "did", did), tags);
  plot.over = choice;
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
    doDeed(
      words(
        { ...plot, parts: { ...plot.parts, accused: nameOf(plot, role) } },
        "wrong.did",
        "You accused {accused}, who had done nothing",
      ),
      {
        justice: -2,
      },
    );
    changeCity(plot.place, { you: -5, ...(role === "leader" ? { bond: -10 } : {}) });
    return { who, mood: "hurt", text: words(plot, "wrong", WRONG) };
  }
  return {
    who,
    mood: "afraid",
    text: SCHEMES[plot.scheme].own,
    opts: Object.keys(CAUGHT).map((choice) => ({
      t: CAUGHT[choice].t,
      sub: CAUGHT[choice].sub || "",
      f: () => settleCaught(plot, choice),
    })),
  };
}

function goOff(plot) {
  const { cost, off } = SCHEMES[plot.scheme];
  const { grain = 0, ...city } = cost;
  state.grain = Math.max(0, state.grain - grain);
  changeCity(plot.place, city);
  plot.over = "off";
  const name = nameOf(plot, plot.culprit);
  queueScene({
    who: "vizier",
    mood: "afraid",
    text:
      words(plot, "off", off) +
      ((plot.accused || []).length
        ? " It was " + name + " all along."
        : " They’re saying that it was " + name + "."),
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
    .filter((index) => !state.cities[index].dead && !plotIn(index));
  if (plots().filter(running).length < AT_ONCE && living.length && random() < STARTS) {
    const plot = startPlot(pick(living));
    if (!spoken && random() < HEARD_OF) {
      queueScene({ who: "vizier", mood: "calm", text: words(plot, "rumour", SCHEMES[plot.scheme].rumour) });
    }
  }
}
