// The men tell you what whoever leads them is really like, and you decide whether to believe it. How a leader treats them is
// kept in character.js. Most complaints are true, but now and then a man has reasons of his own. The words are in
// leader-text.js.
import { leading, menArePaid, shapeAll, treatsThemBadly } from "./character.js";
import { companiesAt, feel, feelingOf, isStanding, leaderOf } from "./companies.js";
import { AGAIN, ANSWERS, COMPLAINTS, FOUND_OUT, GLAD, LEADER_NOTES, MISSED } from "./leader-text.js";
import { fill, lineOf, nameOfCity, withCapitals } from "./words.js";
import { note } from "../rules/chronicle.js";
import { addFolk } from "../rules/cities.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, newGuest, onLater, storyBegins } from "../rules/later.js";
import { withQuestions } from "../rules/questions.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";

const BLAMES_WRONGLY = 0.15; // of the times when there's nothing to complain about
const PROMISE_KEPT = 0.65;
const HATED = 35; // what men think of a leader, below which they'd be glad to see the back of one
const LIKED = 40; // and above which they'd be sorry
const IN_THE_STORE = 2; // gold

const everybody = (city, change) => companiesAt(city).forEach((company) => feel(company, change));

// `facts` are the words for the leader, and `fire` gives the scene in which they're told to go. `then` puts what comes next
// after an answer. Gives nothing when nobody has anything to say.
export function menTalkAboutTheirLeader(city, { soldier, facts, fire, then }) {
  const known = leading(city);
  if (known.talked >= state.turn - 1 || !storyBegins()) {
    return null;
  }
  const bad = COMPLAINTS[known.way]?.confront;
  const wrong = !bad && random() < BLAMES_WRONGLY;
  if (!bad && !wrong && known.way !== "cares") {
    return null;
  }
  known.talked = state.turn;
  const { person, who } = leaderOf(city);
  const say = (text) => fill(text, facts);
  const says = COMPLAINTS[wrong ? "keepsPay" : known.way];
  const answer = (mood, text) => then({ who: soldier, mood, text: say(text) });
  const scene = {
    who: soldier,
    mood: says.mood,
    text: say(says.open),
    asks: says.asks.map(({ t, who: asked, text, wrong: other, ...lines }) => ({
      t: say(t),
      mood: "calm",
      ...(asked ? { who } : {}),
      text: say((wrong && other) || text || lineOf(person, lines)),
    })),
  };
  if (known.way === "cares" && !wrong) {
    return withQuestions({
      ...scene,
      opts: [
        { t: says.glad.t, f: () => (everybody(city, { you: 3, his: 2 }), answer("pleased", says.glad.text)) },
        { t: says.jealous.t, f: () => (everybody(city, { his: -1 }), answer("calm", says.jealous.text)) },
      ],
    });
  }
  return withQuestions({
    ...scene,
    opts: [
      { t: say(ANSWERS.go), sub: say(ANSWERS.goSub), f: fire },
      {
        t: say(says.confront.t),
        f: () => {
          if (wrong) {
            everybody(city, { his: 4, you: -1 });
            return answer("hurt", says.confront.wrong);
          }
          return answer("calm", mended(city, facts) && says.confront.mends);
        },
      },
      {
        t: ANSWERS.count.t,
        f: () => {
          comeBackSurely("found-out-about-the-leader", [1, 2], { city, n: known.n, wrong: wrong ? 1 : 0 });
          return answer("calm", ANSWERS.count.text);
        },
      },
      {
        t: ANSWERS.camp.t,
        f: () => {
          everybody(city, { you: wrong ? 0 : -6 });
          return answer("hurt", ANSWERS.camp.text);
        },
      },
    ],
  });
}

// You've made them promise, and most of them keep it.
function mended(city, facts) {
  const known = leading(city);
  const { way, n } = known;
  known.way = "plain";
  if (way === "loots") {
    everybody(city, { you: -4, his: -6 });
    addFolk(state.cities[city], 6);
  } else {
    everybody(city, { you: 9, his: 6 });
  }
  if (way === "keepsPay") {
    menArePaid(city);
  }
  doDeed("You made a commander treat the soldiers fairly", { justice: 2, soldiers: 1 });
  note(fill(LEADER_NOTES.mended, facts), "good");
  if (random() > PROMISE_KEPT) {
    comeBackLater("the-leader-begins-again", [5, 9], { city, n, way });
  }
  return true;
}

// ---- When somebody is told to go ----

// Those whom nobody would follow, whatever they say about half of the army.
export function menHate(city) {
  return treatsThemBadly(city) && feelingOf(companiesAt(city)).his < HATED;
}

// `emptied` fills the place with whoever is next, and `then` puts that after what is said.
export function gladToBeRid({ city, facts, fate, soldier, emptied, then }) {
  const { way } = leading(city);
  const say = (text) => fill(text, { ...facts, gold: IN_THE_STORE });
  emptied();
  everybody(city, { you: 14 });
  note(say(LEADER_NOTES.glad), "good");
  const end = ({ t, sub, text, unlike }, mood, does) => ({
    t: say(t),
    unlike,
    ...(sub ? { sub: say(sub) } : {}),
    f: () => {
      does?.();
      return then({ who: soldier, mood, text: say(text) });
    },
  });
  return withQuestions({
    who: soldier,
    mood: "pleased",
    text: say(fate === "execute" ? GLAD.execute : GLAD.open),
    asks: GLAD.asks.map(({ t, text }) => ({ t, mood: "calm", text: say(text) })),
    opts: [
      ...(way === "keepsPay"
        ? [
            end(GLAD.store, "pleased", () => {
              menArePaid(city);
              everybody(city, { you: 7 });
              doDeed("You gave soldiers the pay that had been kept from them", { justice: 2, soldiers: 2 });
            }),
            end(GLAD.keep, "hurt", () => {
              state.gold += IN_THE_STORE;
              everybody(city, { you: -12 });
            }),
          ]
        : []),
      end(GLAD.sorry, "pleased", () => {
        everybody(city, { you: 5 });
        shapeAll(city, { brothers: 4 });
      }),
      end(GLAD.home, "calm"),
    ],
  });
}

// Called before the place is filled, and gives what to do afterwards: the men who are left are sorry,
// unless it was they who killed that person, and somebody says so.
export function willBeMissed(city) {
  const { way } = leading(city);
  const { n, f } = leaderOf(city);
  const { his } = feelingOf(companiesAt(city));
  return (sorry) => {
    if (way === "loots") {
      addFolk(state.cities[city], 8);
      note(fill(LEADER_NOTES.farms, { city: nameOfCity(city) }), "good");
    }
    const left = companiesAt(city);
    if (!sorry || !left.length || his < LIKED || !MISSED[way]) {
      return;
    }
    const less = way === "plain" ? 5 : 9;
    left.forEach((company) => {
      feel(company, { you: -less });
      company.sad = state.turn + 2;
    });
    note(fill(LEADER_NOTES.missed, wordsFor(city, n, f)), "odd");
    comeBackLater("they-miss-their-leader", [1, 3], { city, old: n, f: f ? 1 : 0, way });
  };
}

const wordsFor = (city, n, f) =>
  withCapitals({
    leader: n,
    old: n,
    city: nameOfCity(city),
    he: f ? "she" : "he",
    him: f ? "her" : "him",
    his: f ? "her" : "his",
    himself: f ? "herself" : "himself",
  });

// ---- What comes back ----

// How somebody loses their place belongs to standoff.js, which puts itself here so that neither file needs the other.
let tellToGo;
export const leadersAreFiredBy = (how) => {
  tellToGo = how;
};
const stillThere = (city, n) => isStanding(city) && companiesAt(city).length && leaderOf(city).n === n;

onLater({
  "found-out-about-the-leader"({ city, n, wrong }) {
    if (!stillThere(city, n)) {
      return null;
    }
    const { way, f } = { ...leading(city), f: leaderOf(city).f };
    const facts = wordsFor(city, n, f);
    const say = (text) => fill(text, facts);
    const words = FOUND_OUT.opts;
    const good = wrong || !COMPLAINTS[way]?.confront;
    const end = (t, mood, text, does) => ({
      t: say(t),
      f: () => {
        does?.();
        return { mood, text: say(text) };
      },
    });
    return {
      who: "vizier",
      mood: good ? "calm" : "hurt",
      text: say(good ? FOUND_OUT.wrong : FOUND_OUT[way]),
      opts: good
        ? [end(words.good, "pleased", words.goodText)]
        : [
            { t: say(words.go), f: () => tellToGo(city) },
            end(words.warn, "calm", words.warned, () => mended(city, facts)),
            end(words.leave, "hurt", words.left, () => everybody(city, { you: way === "loots" ? 1 : -8 })),
          ],
    };
  },

  "the-leader-begins-again"({ city, n, way }) {
    if (!stillThere(city, n)) {
      return null;
    }
    leading(city).way = way;
    const facts = wordsFor(city, n, leaderOf(city).f);
    const say = (text) => fill(text, facts);
    return withQuestions({
      who: newGuest(say(MISSED.role), { f: 0 }),
      mood: "hurt",
      text: say(AGAIN.open),
      asks: AGAIN.asks.map((ask) => ({ ...ask, mood: "calm" })),
      opts: [
        { t: say(ANSWERS.go), sub: say(ANSWERS.goSub), f: () => tellToGo(city) },
        {
          t: say(AGAIN.leave.t),
          f: () => {
            everybody(city, { you: -7 });
            return { mood: "hurt", text: say(AGAIN.leave.text) };
          },
        },
      ],
    });
  },

  "they-miss-their-leader"({ city, old, f, way }) {
    if (!isStanding(city) || !companiesAt(city).length) {
      return null;
    }
    const say = (text) => fill(text, wordsFor(city, old, f));
    const { truth, order, sit } = MISSED;
    const cheerUp = () => companiesAt(city).forEach((company) => delete company.sad);
    const end = ({ t, sub, text }, mood, does, more) => ({
      t,
      ...(sub ? { sub } : {}),
      ...more,
      f: () => {
        does();
        return { mood, text: say(text) };
      },
    });
    return withQuestions({
      who: newGuest(say(MISSED.role), { f: 0 }),
      mood: "hurt",
      text: say(MISSED[way]),
      asks: MISSED.asks.map((ask) => ({ ...ask, mood: "calm" })),
      opts: [
        end(truth, "calm", () => {
          everybody(city, { you: 4 });
          doDeed("You told your soldiers why their commander had to go", { truth: 2 });
        }),
        end(order, "hurt", () => everybody(city, { you: -3 })),
        end(
          sit,
          "pleased",
          () => {
            state.gold -= 1;
            everybody(city, { you: 5 });
            shapeAll(city, { brothers: 3 });
            cheerUp();
          },
          { ok: () => state.gold >= 1 },
        ),
      ],
    });
  },
});
