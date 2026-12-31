// A week in the square where people live who belong to no guild. There are four things to do there, and you can do them all in
// one week. What is remembered is in src/rules/thebes.js.
import { guildsIn } from "../guilds/guilds.js";
import { factsOf, fill } from "../guilds/scenes.js";
import { note } from "../rules/chronicle.js";
import { addFolk, addTrust, costText } from "../rules/cities.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackSurely, guestPerson, newGuest, onLater } from "../rules/later.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { teachChildren } from "../rules/teachers.js";
import { girlIsGrown, home, THEBES, thebes } from "../rules/thebes.js";
import { ARRIVE, BAKER, GIRL, GROWN, QUARREL, STREET_SIGNS, WELL } from "../text/thebes-street.js";
import { playThen } from "./play-then.js";

const SACKS = 2; // grain for one street
const WELL_COST = { stone: 1 };
const COMES_TO_COURT = [100, 132]; // months, so between eight and eleven years
const REMEMBERS_QUARREL = 6; // seasons

const city = () => state.cities[THEBES];
const leave = (t = ARRIVE.later) => ({ t, f: () => null });
const sees = (text, opts) => ({ who: "folk", unseen: 1, mood: "calm", text, ...(opts ? { opts } : {}) });

// The same face every time, kept under a name. `more` is { f, young, old }.
function person(keep, role, more) {
  const faces = (thebes().faces ??= {});
  const guest = newGuest(role, more);
  const face = guestPerson(guest);
  if (faces[keep]) {
    Object.assign(face, faces[keep], { r: role });
  } else {
    faces[keep] = { ...face };
  }
  return guest;
}

// `afterDark` is what happens if the pharaoh stays there in a borrowed cloak. `today` is what the city shows.
export function visitStreet(afterDark, today) {
  let been = false;
  const square = () => {
    const text = been ? ARRIVE.still : ARRIVE.first;
    been = true;
    const spots = {
      bread: () => baker(today),
      well: () => atTheWell(today),
      ...(girlIsGrown()
        ? { grown: metAgain }
        : {
            ...(state.turn - (home().fightTurn ?? state.turn) < REMEMBERS_QUARREL
              ? { fight: () => quarrel(today) }
              : {}),
            child: girl,
          }),
    };
    return {
      ...sees(text),
      signs: "street",
      opts: [
        ...Object.entries(spots).map(([at, scene]) => ({
          at,
          sign: STREET_SIGNS[at][0],
          t: STREET_SIGNS[at][1],
          f: () => playThen(scene(), square),
        })),
        { t: ARRIVE.dark[0], sub: ARRIVE.dark[1], f: () => ((today.dark = 1), afterDark()) },
        leave(ARRIVE.leave),
      ],
    };
  };
  return square();
}

// ---------- Bread ----------

function baker(today) {
  const who = person("baker", BAKER.who, { f: 1 });
  const says = (text, opts, mood = "calm") => ({ who, mood, text, opts });
  const h = home();
  if (h.shared === state.turn) {
    return says(BAKER.afterShare, [leave()], "pleased");
  }
  const share = {
    t: BAKER.share,
    sub: costText({ grain: SACKS }),
    ok: () => state.grain >= SACKS,
    f: () => {
      state.grain -= SACKS;
      h.shared = state.turn;
      h.bread = 1;
      today.bread = 1;
      addFolk(city(), 5);
      addTrust(city(), 7);
      return says(BAKER.sharing, null, "pleased");
    },
  };
  if (h.checked) {
    return says(BAKER.afterCheck, [share, leave()], "pleased");
  }
  const check = {
    t: BAKER.check[0],
    sub: BAKER.check[1],
    f: () => {
      h.checked = state.turn;
      addTrust(city(), 6);
      doDeed("You had the grain measures of Thebes checked", { justice: 2, truth: 1 });
      note(BAKER.checkedNote, "good");
      return says(BAKER.checking, null, "afraid");
    },
  };
  const boy = { t: BAKER.whoSays, f: () => says(BAKER.boy, [check, share, leave()]) };
  return says(BAKER.hello, [
    {
      t: BAKER.taste,
      f: () =>
        says(
          BAKER.tasted,
          BAKER.opinions.map(([t, answer]) => ({
            t,
            f: () => says(answer + " " + BAKER.sack, [boy, share, leave()]),
          })),
        ),
    },
    leave(),
  ]);
}

// ---------- The well ----------

function atTheWell(today) {
  const who = person("well", WELL.who, { f: 1 });
  const h = home();
  const says = (text, opts, mood = "calm") => ({ who, mood, text, ...(opts ? { opts } : {}) });
  const need = {
    t: WELL.need.t,
    mood: "calm",
    f: () =>
      says(WELL.need.text, [
        {
          t: WELL.need.dig,
          unlike: "very harsh",
          sub: costText(WELL_COST),
          ok: () => state.stone >= WELL_COST.stone,
          f: () => {
            state.stone -= WELL_COST.stone;
            h.well = state.turn;
            addFolk(city(), 8);
            addTrust(city(), 10);
            doDeed("You had a well dug for the people of Thebes", { mercy: 2, bread: 1 });
            note(WELL.need.note, "good");
            return says(WELL.need.dug, null, "pleased");
          },
        },
        leave(),
      ]),
  };
  return withQuestions({
    ...says(h.well ? WELL.helloTwo : WELL.hello, [...(h.well ? [] : [need]), leave()]),
    asks: [
      { t: WELL.food.t, mood: "calm", text: isThereEnough(today) },
      { t: WELL.me.t, mood: "calm", text: whatTheySay() },
      { t: WELL.guilds.t, mood: "calm", text: aboutTheGuilds() },
    ],
  });
}

const isThereEnough = ({ bread, opened, sentTo }) =>
  opened || bread
    ? WELL.food.good
    : sentTo
      ? WELL.food.sent.replaceAll("{city}", sentTo)
      : city().folk < 36
        ? WELL.food.bad
        : WELL.food.fair;

function whatTheySay() {
  const { street } = thebes();
  if (street) {
    const old = state.turn - street.turn > 6;
    if (!old) {
      return WELL.me[street.how === "god" ? "god" : "keep"];
    }
  } else if (!city().noble.plain) {
    return WELL.me.waiting;
  }
  return WELL.me[city().you > 60 ? "loved" : city().you > 34 ? "calm" : "hated"];
}

function aboutTheGuilds() {
  const here = guildsIn(THEBES);
  const say = (how, guild) => fill(WELL.guilds[how], factsOf(guild));
  const fading = here.find((guild) => guild.how === "fading");
  const good = here.find((guild) => ["thriving", "struggling"].includes(guild.how));
  return fading
    ? say("fading", fading)
    : good
      ? say(here.length > 1 ? "good" : "half", good)
      : here.length
        ? say("learning", here[0])
        : WELL.guilds.none;
}

// ---------- The donkey ----------

function quarrel(today) {
  const h = home();
  const truth = h.lame ? "lame" : "bricks";
  const people = {
    next: person("next", QUARREL.next, { f: 1 }),
    buyer: person("buyer", QUARREL.buyer, { f: 0 }),
    seller: person("seller", QUARREL.seller, { f: 0, old: 1 }),
  };
  if (h.fight) {
    return { who: people.next, mood: "calm", text: QUARREL.after[h.fight][truth], opts: [leave()] };
  }
  const fair = { back: h.lame, stands: !h.lame, half: true };
  const judge = (how) => ({
    t: QUARREL.judge[how],
    f: () => {
      h.fight = how;
      h.fightTurn = state.turn;
      today.fight = 1;
      addTrust(city(), how === "half" ? 2 : fair[how] ? 6 : -6);
      doDeed("You settled a quarrel about a donkey in a street at Thebes", {
        justice: how === "half" ? 1 : fair[how] ? 2 : -2,
      });
      const [speaker, text] = QUARREL.answer[how][truth];
      return { who: people[speaker], mood: how === "half" ? "calm" : "hurt", text };
    },
  });
  return {
    who: people.next,
    mood: "afraid",
    text: QUARREL.hello,
    opts: [
      {
        t: QUARREL.brick,
        f: () =>
          withQuestions({
            who: people.buyer,
            mood: "angry",
            text: QUARREL.story,
            opts: ["back", "stands", "half"].map(judge),
            asks: [
              { t: QUARREL.askSeller, who: people.seller, mood: "calm", text: QUARREL.sellerSays },
              { t: QUARREL.askNext, who: people.next, mood: "calm", text: QUARREL.nextSays[truth] },
              { t: QUARREL.look, who: "folk", unseen: 1, mood: "calm", text: QUARREL.seen[truth] },
            ],
          }),
      },
      leave(),
    ],
  };
}

// ---------- The girl who draws ----------

function girl() {
  const h = home();
  const who = person("girl", GIRL.who, { f: 1, young: true });
  if (h.child) {
    return h.child === "home"
      ? sees(GIRL.after.home, [leave()])
      : { who, mood: "pleased", text: GIRL.after[h.child === "pen" ? "pen" : "school"], opts: [leave()] };
  }
  const decide = (child, change, deed) => {
    h.child = child;
    h.childYear = state.year;
    h.childReign = state.reign;
    h.childBy = state.king.n;
    h.childByF = state.king.f ? 1 : 0;
    addTrust(city(), change);
    if (deed) {
      doDeed(...deed);
    }
    comeBackSurely("thebes-girl", COMES_TO_COURT, { heir: 1 });
  };
  const schools = guildsIn(THEBES).filter((guild) => guild.how !== "fading" && !guild.closed);
  const drawn = {
    t: GIRL.draw,
    f: () => {
      h.goose = 1;
      return { who, mood: "pleased", text: GIRL.drawn, opts: answers() };
    },
  };
  const answers = () => [
    ...(h.goose ? [] : [drawn]),
    ...schools.map((guild) => ({
      t: GIRL.send.replace("{trade}", factsOf(guild).trade),
      sub: GIRL.sendSub,
      f: () => {
        decide(guild.trade, 5, [
          "You sent a girl from the back streets of Thebes to learn a trade",
          { mercy: 1 },
        ]);
        return { who, mood: "afraid", text: GIRL.sent };
      },
    })),
    {
      t: GIRL.pen[0],
      sub: GIRL.pen[1],
      f: () => {
        decide("pen", 5, ["You gave your own pen to a child at Thebes", { mercy: 1 }]);
        return { who, mood: "pleased", text: GIRL.penned };
      },
    },
    {
      t: GIRL.stop,
      f: () => {
        decide("home", -1);
        return sees(GIRL.stopped);
      },
    },
    leave(),
  ];
  return withQuestions({
    who,
    mood: "angry",
    text: GIRL.hello,
    opts: answers(),
    asks: [{ t: GIRL.ask, mood: "calm", text: GIRL.answer }],
  });
}

// ---------- Years later ----------

const whatBecameOfHer = () => GROWN.did[home().child] ?? GROWN.did.other;
function whatElse() {
  const h = home();
  const rightly = h.fight === "half" || (h.fight === "back") === !!h.lame;
  return (
    (h.bread ? GROWN.byloaf : "") +
    (h.checked ? GROWN.bymeasure : "") +
    (h.well ? GROWN.bywell : "") +
    (h.fight ? (rightly ? GROWN.byright : GROWN.bywrong) : "")
  );
}
const grownWoman = () =>
  home().child === "home" ? person("friend", GROWN.whoHome, { f: 1 }) : person("woman", GROWN.who, { f: 1 });

function metAgain() {
  const stopped = home().child === "home";
  return {
    who: grownWoman(),
    mood: stopped ? "hurt" : "pleased",
    text: (stopped ? "" : GROWN.square) + whatBecameOfHer() + whatElse(),
    opts: [leave(GROWN.leave)],
  };
}

function whoWasIt() {
  const { childReign, childBy, childByF } = home();
  return childReign === state.reign
    ? "you"
    : childReign === state.reign - 1 && state.king.from === "heir"
      ? "your " + (childByF ? "mother" : "father")
      : childBy;
}

onLater({
  "thebes-girl": () => {
    const h = home();
    if (city().dead || city().held || !h.child) {
      return null;
    }
    h.grown = 1;
    const who = grownWoman();
    const says = (text, mood = "pleased") => ({ who, mood, text });
    if (h.child === "home") {
      return {
        ...says(whatBecameOfHer() + whatElse(), "hurt"),
        opts: [
          {
            t: GROWN.sorry[0],
            f: () => {
              addTrust(city(), 5);
              return says(GROWN.sorry[1], "calm");
            },
          },
          leave(GROWN.leave),
        ],
      };
    }
    return withQuestions({
      ...says(GROWN.court.replace("{you}", whoWasIt()) + whatBecameOfHer() + " " + GROWN.brought),
      opts: [
        {
          t: GROWN.hang[0],
          f: () => {
            addTrust(city(), 6);
            return says(GROWN.hang[1]);
          },
        },
        {
          t: GROWN.teach[0],
          f: () => {
            teachChildren(THEBES, "scribes");
            addTrust(city(), 4);
            note(GROWN.teachNote, "good");
            return says(GROWN.teach[1]);
          },
        },
      ],
      asks: [{ t: GROWN.glad, mood: "pleased", text: GROWN.gladAnswer }],
    });
  },
});
