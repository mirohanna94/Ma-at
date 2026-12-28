// The children the pharaoh shared bread with, on a visit to a city. Years later one of them may come to court with
// tribute, to that pharaoh or to whoever rules by then.
import { stranger } from "../matters/tools.js";
import { CITIES } from "../text/cities.js";
import {
  ACCEPT,
  BREAD,
  DID,
  GIVE_BACK,
  JOURNEYS,
  REMEMBERED,
  RETURN,
  WHERE_FROM,
  WHO_CAME,
} from "../text/grown-children.js";
import { askAround } from "./ask-around.js";
import { note, queueScene } from "./chronicle.js";
import { addBond, addFolk, addTrust } from "./cities.js";
import { doDeed } from "./feelings.js";
import { pick, randInt } from "./random.js";
import { state } from "./state.js";
import { teachChildren } from "./teachers.js";

const YEARS_TO_GROW = [8, 12];
const SEASONS_APART = 4; // two never come close together
const MOST_WAITING = 4;

// Missing in games saved before this.
const children = () => (state.grown = state.grown || []);
const waiting = () => children().filter((child) => !child.back);

export function grownPerson(who) {
  const child = children().find((item) => "grown" + item.id === who);
  if (!child) {
    return null;
  }
  const { n, look, city, back } = child;
  return {
    n,
    r: (back ? "Trader, from " : "Lives in ") + CITIES[city].n,
    look: { ...look, young: !back },
  };
}

// The last day of a week among the children. Sharing your bread is what one of them remembers.
export function breadWithAChild(cityIndex) {
  if (waiting().length >= MOST_WAITING || waiting().some((child) => child.city === cityIndex)) {
    return null;
  }
  const { n, f, look } = stranger("");
  const child = {
    id: (state.grownId = (state.grownId || 0) + 1),
    n,
    f,
    look,
    city: cityIndex,
    by: state.king.n,
    byF: state.king.f ? 1 : 0,
    reign: state.reign,
    due: state.year + randInt(...YEARS_TO_GROW),
  };
  // Kept until the next one, so that the picture can be drawn. Only a child you ate with comes back.
  state.grown = [...children().filter((item) => !item.stranger), { ...child, stranger: 1, back: 0 }];
  const known = state.grown.at(-1);
  const says = (text, opts, mood = "calm") => ({
    who: "grown" + child.id,
    mood,
    text,
    ...(opts ? { opts } : {}),
  });
  const answers = [
    {
      t: BREAD.share.replace("{name}", n),
      f: () => {
        delete known.stranger;
        addTrust(state.cities[cityIndex], 3);
        return says(BREAD.shared, null, "pleased");
      },
    },
    { t: BREAD.refuse, f: () => says(BREAD.refused, null, "hurt") },
  ];
  return says(BREAD.looking, [
    {
      t: BREAD.ask,
      f: () => {
        known.dream = 1;
        return says(BREAD.dream, answers);
      },
    },
    ...answers,
  ]);
}

function whoCame({ reign, by, byF }) {
  if (reign === state.reign) {
    return { you: WHO_CAME.self, did: DID.self };
  }
  const parent = reign === state.reign - 1 && state.king.from === "heir";
  return {
    you: parent ? WHO_CAME[byF ? "mother" : "father"] : WHO_CAME.other.replace("{name}", by),
    did: byF ? DID.she : DID.he,
  };
}

function comesBack(child) {
  const city = state.cities[child.city];
  const { you, did } = whoCame(child);
  const journey = pick(JOURNEYS);
  const says = (text, opts, mood = "pleased") => ({
    who: "grown" + child.id,
    mood,
    text: text.replaceAll("{you}", you).replaceAll("{You}", did).replaceAll("{city}", CITIES[child.city].n),
    ...(opts ? { opts } : {}),
  });
  const questions = [
    { t: REMEMBERED.t, text: REMEMBERED[child.dream ? "dream" : "silent"] },
    { t: WHERE_FROM, text: journey.text },
  ];
  const answers = [
    {
      t: ACCEPT.t,
      sub: "Brings " + journey.sub,
      f: () => {
        for (const key in journey.gain) {
          state[key] += journey.gain[key];
        }
        addBond(city, 3);
        addTrust(city, 6);
        note(child.n + " of " + CITIES[child.city].n + " came home rich, and brought you tribute.", "good");
        return says(ACCEPT.text);
      },
    },
    {
      t: GIVE_BACK.t,
      f: () => {
        addTrust(city, 14);
        teachChildren(child.city, "trade");
        addFolk(city, 8);
        doDeed("You sent a trader’s tribute home to the children of " + CITIES[child.city].n, {
          mercy: 1,
          bread: 1,
        });
        return says(GIVE_BACK.text);
      },
    },
  ];
  const { who, text, mood } = says(RETURN);
  return askAround(
    { who, text, mood },
    questions.map((question) => ({ ...question, text: says(question.text).text, mood })),
    () => answers,
  );
}

export function grownChildrenPassSeason() {
  if (state.turn - (state.grownTurn ?? -SEASONS_APART) < SEASONS_APART) {
    return;
  }
  const child = waiting().find(
    (item) =>
      !item.stranger &&
      item.due <= state.year &&
      !state.cities[item.city].dead &&
      !state.cities[item.city].held,
  );
  if (child) {
    child.back = 1;
    state.grownTurn = state.turn;
    // The ones who came before have gone home.
    state.grown = children().filter((item) => item === child || !item.back);
    queueScene(comesBack(child));
  }
}
