// "Give me a night to think about it." The pharaoh sends everybody home, or asks noble guests to stay, and has the evening
// to talk to whoever is still up. None of it takes a month. In the morning the hearing goes on from where it stopped.
//
// What has happened in the night is kept in `matter.night` as plain values, so that it could be saved, and so that the
// rooms of the palace can show the same night (whoIsUp and guestLamps are for them).
import { spymasterIs } from "../army/spy.js";
import {
  adviceFrom,
  cameOutAtNight,
  foldQuestions,
  goOnHearing,
  kindOf,
  matterById,
} from "../matters/matters.js";
import { holdsUp } from "../matters/oath.js";
import { fill, learned, matterStore, speaker } from "../matters/tools.js";
import { addLove, whoIs } from "../rules/family.js";
import { doDeed, loyaltyShown } from "../rules/feelings.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { nameOfPost } from "../rules/people-names.js";
import { pick } from "../rules/random.js";
import { is, lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import * as partnerSays from "../text/evening-talk.js";
import { ABOUT_GUESTS, CHILD, CHILD_JUDGES, CHILD_VIEWS, CONFRONT } from "../text/night.js";
import {
  GIVE_ME_A_NIGHT,
  GUEST_SIGNS,
  MORNING,
  ROOM,
  SEIZE,
  SEND_HOME,
  TO_BED,
  WHISPER,
} from "../text/night.js";
import { SPY, WAS_WRONG } from "../text/night-spy.js";
import {
  askTheDoor,
  childOnGuests,
  doorScene,
  guestsArrive,
  partnerOnGuests,
  plotting,
  seizeScene,
  signOf,
  theyComeAtNight,
} from "./guests.js";
import { evenings, nobleGuestsAreWary } from "./hosting.js";
import { isTheOne, reportOn, spySays, wasWrong, worthFollowing } from "./spymaster.js";

const OLD_ENOUGH = 9;
const TOOK_ADVICE = 3;
const WENT_AGAINST_IT = -2;
const PARTNER_PLOTS = 22;

const hasPartner = () => !!state.pers.queen;
const hasOption = (scene, way) => !!(scene && scene.opts && scene.opts.some((option) => option.way === way));
const isHearing = (scene) => !!(scene && scene.opts && scene.opts.some((option) => option.way));
const olderChildren = () => state.kids.filter((child) => child.at === "home" && child.age >= OLD_ENOUGH);

// Goes along with a hearing at court. It offers the night, and notices afterwards whose advice was taken.
export const withNight = (matter, scene) => follow(matter, scene);

function follow(matter, scene) {
  if (!isHearing(scene)) {
    return scene;
  }
  const opts = scene.opts.map((option) => ({ ...option, f: () => choose(matter, option) }));
  const judge = opts.findIndex((option) => option.way === "judge");
  if (judge >= 0) {
    if (!matter.night) {
      opts.splice(judge, 0, { ...GIVE_ME_A_NIGHT, way: "night", f: () => sendHome(matter, scene) });
    } else if (canConfront(matter)) {
      opts.splice(judge, 0, confront(matter));
    }
  }
  return foldQuestions({ ...scene, opts }, "way");
}

function choose(matter, option) {
  const known = evenings();
  if (option.way === "judge" && !known.taught && !matter.night && hasPartner()) {
    known.taught = 1;
    return whisper(matter, option);
  }
  const next = option.f();
  if (option.way in kindOf(matter).ways && !hasOption(next, option.way)) {
    judged(matter, option.way);
  } else if (matter.night && option.way === matter.night.advice?.way) {
    adviceTaken(matter);
  }
  return follow(matter, next);
}

function whisper(matter, judge) {
  return {
    who: "queen",
    mood: "calm",
    text: WHISPER.text,
    opts: [
      { t: WHISPER.yes, f: () => sendHome(matter, goOnHearing(matter, {})) },
      { t: WHISPER.no, f: () => follow(matter, judge.f()) },
    ],
  };
}

function adviceTaken(matter) {
  doDeed("You took the advice you were given at home", {}, { to: { family: TOOK_ADVICE } });
  matter.night.advice = null;
}

// The judgement has been given. What was said in the night can still be heard of later.
function judged(matter, way) {
  const { night } = matter;
  if (!night) {
    return;
  }
  if (night.advice?.way === way) {
    adviceTaken(matter);
  } else if (night.advice && !night.advice.isQuestion) {
    doDeed("You asked for advice at home and did something else", {}, { to: { family: WENT_AGAINST_IT } });
    night.advice = null;
  }
  if (night.childAsked) {
    const { mercy = 0 } = kindOf(matter).ways[way].tags || {};
    comeBackLater("child-judges", [5, 10], { child: night.childAsked, harsh: mercy < 0 ? 1 : 0 });
    night.childAsked = 0;
  }
  if (night.spy?.heard && wasWrong(matter, night.spy)) {
    comeBackLater("night-report-wrong", [2, 5]);
    night.spy.heard = 0;
  }
}

// ---- Sending them away until morning

function sendHome(matter, current) {
  const { noble } = kindOf(matter);
  const how = !noble ? "locals" : nobleGuestsAreWary() ? "wary" : "nobles";
  const until = (guests) => () => {
    evenings().taught = 1;
    evenings().night = { matter: matter.id, month: matterStore().month };
    matter.night = { guests, step: 0, met: {} };
    if (guests) {
      guestsArrive();
    }
    return myRoom(matter);
  };
  return {
    who: "vizier",
    mood: "calm",
    text: SEND_HOME[how].text,
    opts: [
      ...(how === "nobles" ? [{ t: SEND_HOME.nobles.stay, f: until(1) }] : []),
      { t: noble ? SEND_HOME.nobles.boats : SEND_HOME.locals.t, f: until(0) },
      { t: SEND_HOME.not, f: () => follow(matter, current) },
    ],
  };
}

// ---- Your own rooms, where the night begins and ends

const spyIsBack = ({ spy, step }, nobodyElse) =>
  spy && spy.role && !spy.heard && (step - spy.sentAt > 1 || nobodyElse);

function myRoom(matter) {
  const { night } = matter;
  const back = () => {
    night.step++;
    return myRoom(matter);
  };
  const children = olderChildren().filter((child) => !night.met["kid" + child.id]);
  const people = [
    ...(hasPartner() && !night.met.queen
      ? [{ t: `Talk to ${nameOfPost("queen")}.`, f: () => partner(matter, back) }]
      : []),
    ...(children.length > 1
      ? [{ t: "Talk to one of the children.", f: () => whichChild(matter, children, back) }]
      : children.map((child) => ({ t: `Talk to ${child.n}.`, f: () => withChild(matter, child, back) }))),
    ...(night.spy
      ? []
      : [{ t: `Send for ${nameOfPost("eyes")}, your spymaster.`, f: () => spymaster(matter, back) }]),
  ];
  const spyBack = spyIsBack(night, !people.length);
  const sign = night.guests ? " " + GUEST_SIGNS[signOf(matter)] : "";
  return {
    who: "vizier",
    room: "yours",
    unseen: true,
    mood: "calm",
    text: spyBack
      ? ROOM.back
      : night.step
        ? ROOM.again[(night.step - 1) % ROOM.again.length]
        : ROOM.first + sign,
    opts: [
      ...(spyBack ? [{ t: SPY.hear, f: () => report(matter, back) }] : []),
      ...people,
      ...(night.guests
        ? [
            { t: askTheDoor(), f: () => doorScene(matter, night, back) },
            {
              t: SEIZE.t,
              sub: SEIZE.sub,
              f: () => seizeScene(matter, night, back, () => overBeforeMorning(matter)),
            },
          ]
        : []),
      { t: TO_BED, f: () => sleep(matter, back) },
    ],
  };
}

function overBeforeMorning(matter) {
  evenings().night = null;
  matter.night.advice = null; // nobody had told you to do this
  matter.night.childAsked = 0;
}

function sleep(matter, back) {
  const { night } = matter;
  if (night.spy?.role && !night.spy.heard) {
    return report(matter, back, SPY.wakes);
  }
  evenings().night = null;
  if (night.guests && plotting(matter)) {
    return theyComeAtNight(matter, night);
  }
  const lines = night.guests ? MORNING.nobles : kindOf(matter).noble ? MORNING.boats : MORNING.locals;
  return follow(
    matter,
    goOnHearing(matter, { who: "vizier", room: undefined, mood: "calm", text: pick(lines) }),
  );
}

// ---- Your wife or husband

function warmth() {
  const shown = loyaltyShown("family");
  return shown >= 60 ? "warm" : shown >= 35 ? "polite" : "cold";
}

function partner(matter, back) {
  const { night } = matter;
  const how = warmth();
  const mood = { warm: "pleased", polite: "calm", cold: "hurt" }[how];
  const says = (text, opts) => ({
    who: "queen",
    room: state.king.f ? "yours" : "room",
    mood,
    text,
    opts,
  });
  night.met.queen = 1;
  const next = () => [
    ...(night.asked || !adviceFrom(matter, "queen") ? [] : [{ t: partnerSays.ASK[how], f: advice }]),
    ...(night.guests && !night.partnerSaw
      ? [
          {
            t: ABOUT_GUESTS.ask,
            f: () => {
              night.partnerSaw = 1;
              // Somebody who would be glad to see it happen keeps quiet about what they saw.
              return says(partnerOnGuests(matter, state.fac.family.plot > PARTNER_PLOTS), next());
            },
          },
        ]
      : []),
    { t: night.asked ? partnerSays.THINK_ABOUT_IT : partnerSays.NOT_TONIGHT, f: back },
  ];
  const advice = () => {
    night.asked = 1;
    const given = adviceFrom(matter, "queen");
    // Some advice is to find out more. Nobody minds if that isn't done.
    night.advice = { way: given.way, isQuestion: !(given.way in kindOf(matter).ways) };
    const doubt = {
      t: partnerSays.DOUBT,
      f: () => says(pick(partnerSays.STANDS_BY_IT[how]), next()),
    };
    return { ...says(given.text, [doubt, ...next()]), mood: given.mood };
  };
  return says(pick(partnerSays.EVENING[how]), next());
}

// ---- The children who are old enough

const whichChild = (matter, children, back) => ({
  who: "vizier",
  room: "children",
  unseen: true,
  mood: "calm",
  text: "There’s still a light in here. The little ones are asleep, and the others are pretending to be.",
  opts: [
    ...children.map((child) => ({
      t: child.n + ".",
      sub: String(child.age),
      f: () => withChild(matter, child, back),
    })),
    { t: "Let them sleep.", f: back },
  ],
});

function withChild(matter, child, back) {
  const { night } = matter;
  night.met["kid" + child.id] = 1;
  const says = (mood, text, opts) => ({ who: whoIs(child), room: "children", mood, text, opts });
  const line = (lines) => lineFor(child, lines);
  let saw = false;
  const goodNight = () => ({ t: CHILD.sleep, f: back });
  const guests = (after) =>
    night.guests && !saw
      ? [
          {
            t: ABOUT_GUESTS.ask,
            f: () => {
              saw = true;
              return says("calm", childOnGuests(matter), after());
            },
          },
        ]
      : [];
  const view = () => {
    night.childAsked = child.id;
    addLove(child, 3);
    return says("calm", line(CHILD_VIEWS[matter.kind]), [
      {
        t: CHILD.good,
        f: () => {
          addLove(child, 3);
          return says("pleased", line(CHILD.goodAnswer), [...guests(() => [goodNight()]), goodNight()]);
        },
      },
      {
        t: CHILD.doubt,
        f: () => {
          child.fav = Math.min(100, child.fav + 2); // they're learning how it's done
          return says("calm", line(CHILD.doubtAnswer), [...guests(() => [goodNight()]), goodNight()]);
        },
      },
    ]);
  };
  const ask = { t: CHILD.ask, f: view };
  const tell = {
    t: CHILD.tell,
    f: () => {
      addLove(child, 2);
      return says("calm", line(CHILD.tellAnswer), [ask, ...guests(() => [ask, goodNight()]), goodNight()]);
    },
  };
  const rest = {
    t: CHILD.rest,
    f: () => says("hurt", CHILD.restAnswer, [{ t: "Good night.", f: back }]),
  };
  const start = () => [ask, tell, ...guests(start), rest];
  return says("calm", line(CHILD.opens), start());
}

// ---- The spymaster

const spy = (text, opts, mood = "calm") => ({ who: "eyes", room: "yours", mood, text, opts });

function spymaster(matter, back) {
  const { night } = matter;
  night.spy = {};
  const names = worthFollowing(matter).map((role) => ({
    t: SPY.follow.replace("{S}", matter.people[role].n),
    f: () => {
      night.spy = { role, how: spymasterIs(isTheOne(matter, role)), sentAt: night.step };
      return spy(SPY.sent, [{ t: "Go, then.", f: back }]);
    },
  }));
  const nobody = { t: SPY.nobody, f: back };
  return spy(spySays(SPY.opens), [
    ...names,
    { t: SPY.ask, f: () => spy(spySays(SPY.thinks), [...names, nobody]) },
    nobody,
  ]);
}

function report(matter, back, before = "") {
  const { night } = matter;
  const found = night.spy;
  found.heard = 1;
  const person = state.pers.eyes;
  const brave = state.spymastersKilled && found.how === "true" && is(person, "brave") ? SPY.brave : "";
  const thanks = { t: SPY.thanks, f: back };
  return spy(before + brave + reportOn(matter, found.role, found.how), [
    { t: SPY.sure, f: () => spy(spySays(SPY.sureSaid), [thanks]) },
    thanks,
  ]);
}

// ---- The next morning, to whoever was followed

const oathsOf = (matter, role) => (kindOf(matter).oaths || {})[role];
const cameOut = (matter) => learned(matter).known || learned(matter).culprit;
const canConfront = (matter) => {
  const found = matter.night.spy;
  return found?.heard && !found.confronted && !cameOut(matter) && !!oathsOf(matter, found.role);
};

function confront(matter) {
  const found = matter.night.spy;
  const { role } = found;
  const { lies, owns } = oathsOf(matter, role);
  const says = (lines, mood) => {
    const text = fill(matter, pick(lines).replace("{owns}", owns[matter.truth] || owns.any || ""));
    return follow(matter, goOnHearing(matter, { who: speaker(matter, role), mood, text }));
  };
  return {
    way: "confront",
    t: CONFRONT.t.replace("{S}", matter.people[role].n),
    f: () => {
      found.confronted = 1;
      if (!lies.includes(matter.truth)) {
        return says(CONFRONT.honest, "calm");
      }
      if (holdsUp(matter.people[role], true) === "steady") {
        return says(CONFRONT.holds, "calm");
      }
      cameOutAtNight(matter);
      return says(CONFRONT.breaks, "afraid");
    },
  };
}

// ---- What the palace can show

// The case being slept on now, if there is one. A night that was left half way through, by closing the page, is over once
// the month is.
export function nightNow() {
  const { night } = evenings();
  return night && night.month === matterStore().month ? matterById(night.matter) : null;
}

// How many lamps burn in the guest rooms: two, one between them if they came together, or none.
export function guestLamps() {
  const matter = nightNow();
  return matter?.night.guests ? (plotting(matter) ? 1 : 2) : 0;
}

// The rooms of the palace where somebody is still awake tonight.
export function whoIsUp() {
  const matter = nightNow();
  if (!matter) {
    return [];
  }
  const { met, guests } = matter.night;
  return [
    "yours",
    ...(hasPartner() && !met.queen ? ["hers"] : []),
    ...(olderChildren().some((child) => !met["kid" + child.id]) ? ["children"] : []),
    ...(guests ? ["guests"] : []),
  ];
}

// ---- Months later

onLater({
  "child-judges": ({ child: id, harsh }) => {
    const child = state.kids.find((item) => item.id === id && item.at === "home");
    if (!child) {
      return null;
    }
    const answer = (t, text, love) => ({
      t,
      f: () => {
        addLove(child, love);
        return { mood: love > 0 ? "pleased" : "hurt", text };
      },
    });
    return {
      who: whoIs(child),
      mood: harsh ? "hurt" : "calm",
      text: CHILD_JUDGES[harsh ? "harsh" : "gentle"],
      opts: harsh
        ? [
            answer(CHILD_JUDGES.think, CHILD_JUDGES.thinkAnswer, 5),
            answer(CHILD_JUDGES.hard, CHILD_JUDGES.hardAnswer, -2),
          ]
        : [answer(CHILD_JUDGES.proud, CHILD_JUDGES.proudAnswer, 5)],
    };
  },

  "night-report-wrong": () => ({
    who: "vizier",
    mood: "calm",
    text: WAS_WRONG.text,
    opts: [
      {
        t: WAS_WRONG.ask,
        f: () => ({
          who: "eyes",
          mood: is(state.pers.eyes, "timid") ? "afraid" : "calm",
          text: spySays(WAS_WRONG.says),
          opts: [
            { t: WAS_WRONG.believe, f: () => ({ mood: "calm", text: WAS_WRONG.believeSaid }) },
            { t: WAS_WRONG.remember, f: () => ({ mood: "afraid", text: WAS_WRONG.rememberSaid }) },
          ],
        }),
      },
      { t: WAS_WRONG.leave, f: () => null },
    ],
  }),
});
