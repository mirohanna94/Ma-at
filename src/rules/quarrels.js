// Two crews who work side by side can start to fight when the temples of their cities dislike each other. It builds up
// month by month: a complaint, a torn banner, a death. The pharaoh only hears what the foremen say, unless they go and look.
import { newsArrived } from "./changed-orders.js";
import { note, queueScene, recordDeed, shiftBond, shiftLoyalty } from "./chronicle.js";
import { cityName, crewById, crewsAt, crewsFeel, crewsOf, crewsWorking, foremanOf } from "./city-crews.js";
import { doDeed } from "./feelings.js";
import { sendCrew } from "./orders.js";
import { withQuestions } from "./questions.js";
import { pick, random, rollTraits } from "./random.js";
import { is } from "./sliders.js";
import { state } from "./state.js";
import { monthsLeft, spendMonth } from "./time.js";
import { faithOf, kindness, shiftNewcomers, templePriest, templesDislike } from "../gods/faith.js";
import { matterStore, stranger } from "../matters/tools.js";
import {
  BANNER_TORN,
  COMPLAINT,
  JUDGE,
  OTHER_SIDE,
  QUARREL_NOTES,
  SITE_VISIT,
  SOMEBODY_DIED,
  WAYS,
  WHAT_IS_BEHIND_IT,
} from "../text/quarrels.js";

export const DISLIKE_ENOUGH = 0.45;
const STARTS = 0.5; // how likely it is each month that a pair who dislike each other start
const PEACE = 9; // seasons that a settled pair keeps the peace

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name]);
const pairOf = (one, other) => [one, other].sort((a, b) => a - b).join("-");
const crews = () => [crewById(state.quarrel.one), crewById(state.quarrel.other)];

// The two at the same work whose temples dislike each other most, if any do enough to fight about it.
export function crewsWhoClash() {
  let worst = null;
  for (const one of crewsWorking()) {
    for (const other of crewsOf(one.place)) {
      const settled = state.peace?.[pairOf(one.city, other.city)] > state.turn;
      const dislike = one.id < other.id && !settled ? templesDislike(one.city, other.city) : 0;
      if (dislike >= DISLIKE_ENOUGH && dislike > (worst?.dislike || 0)) {
        worst = { one, other, dislike };
      }
    }
  }
  return worst;
}

// Why these two cities dislike each other. `rich` is the one whose priest is harder on people, or who is winning over
// the other's city.
export function whyTheyClash(one, other) {
  for (const [rich, plain] of [
    [one, other],
    [other, one],
  ]) {
    if (faithOf(plain).came?.from === rich) {
      return { reason: "singers", rich, plain };
    }
  }
  const [rich, plain] =
    kindness(templePriest(one)) < kindness(templePriest(other)) ? [one, other] : [other, one];
  return { reason: is(templePriest(rich), "grasping") ? "gold" : "harsh", rich, plain };
}

const together = () => {
  const [one, other] = crews();
  return one && other && one.place && one.place === other.place;
};

// Once a month. Returns whether a foreman has come.
export function quarrelsPassMonth() {
  if (state.childhood || (state.away && state.away.king)) {
    return false;
  }
  if (state.quarrel && !together()) {
    endQuarrel();
  }
  if (state.quarrel) {
    // Once somebody has died, nothing more happens until the pharaoh has judged it.
    if (matterStore().month < state.quarrel.next || state.quarrel.step > 2) {
      return false;
    }
    state.quarrel.step++;
    state.quarrel.next = matterStore().month + 1;
    forgetWaitingForemen();
    queueScene(state.quarrel.step > 2 ? somebodyDied() : foremanComes());
    return true;
  }
  const clash = crewsWhoClash();
  if (!clash || random() > STARTS) {
    return false;
  }
  // The one who likes the pharaoh better is the one who comes.
  const [one, other] = [clash.one, clash.other].sort((a, b) => b.love - a.love);
  state.quarrel = { one: one.id, other: other.id, place: one.place, step: 1, next: matterStore().month + 1 };
  queueScene(foremanComes());
  return true;
}

// Whatever a foreman was still waiting to say about it doesn't matter any more.
function endQuarrel() {
  state.quarrel = null;
  forgetWaitingForemen();
}

function forgetWaitingForemen() {
  state.q = state.q.filter((scene) => scene.kind !== "quarrel");
}

function settle(one, other) {
  state.peace = { ...state.peace, [pairOf(one.city, other.city)]: state.turn + PEACE };
  note(fill(QUARREL_NOTES.calm, { one: cityName(one), other: cityName(other) }), "good");
  endQuarrel();
}

function goesWorse() {
  if (state.quarrel) {
    state.quarrel.step = Math.min(2, state.quarrel.step + 1);
  }
}

// Whoever is sent away believes that the pharaoh took the other side.
function moveOut(crew, other) {
  crewsFeel(crew, -9);
  crewsFeel(other, 3);
  shiftBond(crew.city, -3);
  sendCrew(crew, null);
  note(fill(QUARREL_NOTES.apart, { one: cityName(crew), other: cityName(other) }));
  endQuarrel();
}

export function foremanComes() {
  const [one, other] = crews();
  const me = { me: cityName(one), them: cityName(other) };
  const text = state.quarrel.step > 1 ? BANNER_TORN : pick(COMPLAINT);
  newsArrived();
  return withQuestions({
    kind: "quarrel",
    who: foremanOf(one),
    mood: state.quarrel.step > 1 ? "angry" : "hurt",
    text: fill(text, me),
    asks: [
      {
        t: fill(OTHER_SIDE.t, me),
        who: foremanOf(other),
        mood: "angry",
        text: OTHER_SIDE.text,
      },
      { t: WHAT_IS_BEHIND_IT.t, who: foremanOf(one), mood: "calm", text: fill(WHAT_IS_BEHIND_IT.text, me) },
    ],
    opts: waysToDeal(one, other, me),
  });
}

function waysToDeal(one, other, me) {
  const say = (mood, text, opts) => ({
    who: foremanOf(one),
    mood,
    text: fill(text, me),
    ...(opts ? { opts } : {}),
  });
  return [
    {
      t: WAYS.visit,
      sub: WAYS.visitSub,
      ok: () => monthsLeft() > 0,
      f: () => {
        spendMonth();
        return visitTheSite(one, other);
      },
    },
    {
      t: WAYS.move,
      sub: WAYS.moveSub,
      f: () =>
        say("calm", WAYS.moveAsk, [
          ...[
            [one, other],
            [other, one],
          ].map(([goes, stays]) => ({
            t: fill(WAYS.moveOne, { city: cityName(goes) }),
            f: () => {
              moveOut(goes, stays);
              return say(goes === one ? "hurt" : "pleased", goes === one ? WAYS.movedOut : WAYS.movedOther);
            },
          })),
          {
            t: WAYS.moveMyself,
            sub: WAYS.moveMyselfSub,
            f: () => say("calm", WAYS.movedLater),
          },
        ]),
    },
    {
      t: WAYS.eat,
      sub: WAYS.eatSub,
      f: () => {
        if (random() < eatingHelps(one, other)) {
          settle(one, other);
          return say("pleased", WAYS.eatWell);
        }
        goesWorse();
        return say("hurt", WAYS.eatBadly);
      },
    },
    { t: WAYS.leave, f: () => say("hurt", WAYS.left) },
  ];
}

// It depends on the two foremen, and on how far it has gone.
export function eatingHelps(one, other) {
  const open = [one, other].reduce(
    (sum, { foreman }) =>
      sum +
      (is(foreman, "gentle") ? 0.15 : -0.05) +
      (is(foreman, "open") ? 0.12 : -0.05) +
      (is(foreman, "generous") ? 0.08 : 0),
    0.3,
  );
  return open * (state.quarrel?.step > 1 ? 0.5 : 1);
}

// The pharaoh sits at both fires, and finds out that it's really about two priests.
export function visitTheSite(one, other) {
  const why = whyTheyClash(one.city, other.city);
  const facts = {
    rich: cityName({ city: why.rich }),
    plain: cityName({ city: why.plain }),
  };
  const fire = (crew, next) => ({
    who: foremanOf(crew),
    mood: "angry",
    text: fill(SITE_VISIT[crew.city === why.rich ? "atRich" : "atPlain"][why.reason], facts),
    opts: next,
  });
  const scribe = (text, opts) => ({
    who: "vizier",
    mood: "calm",
    text: fill(text, facts),
    ...(opts ? { opts } : {}),
  });
  const after = (first) => [
    {
      t: fill(SITE_VISIT.secondFire, { city: cityName(first === one ? other : one) }),
      f: () =>
        fire(first === one ? other : one, [
          {
            t: "I think that I understand now.",
            f: () => scribe(SITE_VISIT.understood[why.reason], atTheRoot(one, other, why, facts, scribe)),
          },
        ]),
    },
  ];
  [one, other].forEach((crew) => crewsFeel(crew, 3)); // somebody came
  return scribe(
    SITE_VISIT.arrive,
    [one, other].map((crew) => ({
      t: fill(SITE_VISIT.fire, { city: cityName(crew) }),
      f: () => fire(crew, after(crew)),
    })),
  );
}

// One end of a slider is 0 and the other is 3. See sliders.js.
const HARSH = 1;
const GRASPING = 3;
function priestChanges(city, slider) {
  const priest = templePriest(city);
  priest.tr = [...priest.tr];
  priest.tr[slider] = Math.max(0, priest.tr[slider] - 2);
}

function atTheRoot(one, other, { reason, rich, plain }, facts, scribe) {
  const root = {
    gold: {
      t: SITE_VISIT.priestGives,
      sub: SITE_VISIT.priestGivesSub,
      done: SITE_VISIT.priestGave,
      does: () => {
        priestChanges(rich, GRASPING);
        doDeed(fill("You made the temple at {rich} open its store", facts), { bread: 2, wealth: -1 });
      },
    },
    harsh: {
      t: SITE_VISIT.priestSoftens,
      sub: SITE_VISIT.priestSoftensSub,
      done: SITE_VISIT.priestSoftened,
      does: () => {
        priestChanges(rich, HARSH);
        doDeed(fill("You forbade the priest at {rich} to have people beaten", facts), { mercy: 2, old: -1 });
      },
    },
    singers: {
      t: SITE_VISIT.singersStop,
      sub: SITE_VISIT.singersStopSub,
      done: SITE_VISIT.singersStopped,
      does: () => {
        shiftNewcomers(plain, -12);
        shiftBond(rich, -5);
        shiftBond(plain, 4);
      },
    },
  }[reason];
  return [
    {
      t: fill(root.t, facts),
      sub: root.sub,
      f: () => {
        root.does();
        if (reason !== "singers") {
          shiftLoyalty("priests", -5);
        }
        settle(one, other);
        return scribe(root.done);
      },
    },
    {
      t: SITE_VISIT.bothPriests,
      sub: SITE_VISIT.bothPriestsSub,
      f: () => {
        const harsh = [rich, plain].some((city) => is(templePriest(city), "harsh", true));
        if (random() < (harsh ? 0.2 : 0.65)) {
          settle(one, other);
          return scribe(SITE_VISIT.bothCame);
        }
        goesWorse();
        return scribe(SITE_VISIT.bothFought);
      },
    },
    ...[
      [one, other],
      [other, one],
    ].map(([goes, stays]) => ({
      t: fill(WAYS.moveOne, { city: cityName(goes) }),
      f: () => {
        moveOut(goes, stays);
        return null;
      },
    })),
    { t: SITE_VISIT.goBack, f: () => scribe(SITE_VISIT.wentBack) },
  ];
}

export function somebodyDied() {
  const [one, other] = crews();
  const both = random() < 0.4;
  const me = { me: cityName(one), them: cityName(other) };
  one.men -= 1;
  other.men -= both ? 1 : 0;
  const answer = (mood, text) => ({ mood, text: fill(text, me) });
  // Whatever is decided, they can't go on working together.
  const goHome = () => {
    for (const crew of [one, other]) {
      sendCrew(crew, null);
    }
    note(
      fill(QUARREL_NOTES.dead, {
        number: both ? "Two men" : "A man",
        one: cityName(one),
        other: cityName(other),
      }),
      "bad",
    );
    recordDeed("quarrel");
    endQuarrel();
  };
  return {
    kind: "quarrel",
    who: foremanOf(one),
    mood: "hurt",
    text: fill(SOMEBODY_DIED[both ? "two" : "one"], me),
    opts: [
      {
        t: JUDGE.guilty,
        sub: JUDGE.guiltySub,
        f: () => {
          shiftBond(one.city, 4);
          shiftBond(other.city, -9);
          crewsFeel(one, 4);
          crewsFeel(other, -18);
          doDeed("You put a man to death for a fight between two crews", { justice: 1, mercy: -1 });
          goHome();
          return answer("hurt", JUDGE.found);
        },
      },
      {
        t: JUDGE.pay,
        sub: `Costs ${JUDGE.payCost} grain`,
        ok: () => state.grain >= JUDGE.payCost,
        f: () => {
          state.grain -= JUDGE.payCost;
          for (const crew of [one, other]) {
            shiftBond(crew.city, -2);
            crewsFeel(crew, -4);
          }
          doDeed("You fed the families after two crews had fought", { mercy: 1, bread: 1 });
          goHome();
          return answer("hurt", JUDGE.paid);
        },
      },
      {
        t: JUDGE.foremen,
        f: () => {
          for (const crew of [one, other]) {
            shiftBond(crew.city, -4);
          }
          goHome();
          const scene = answer("hurt", JUDGE.dismissed);
          // Somebody else will lead them. The scene still shows the man who is leaving.
          state.newForemen = [one.id, other.id];
          return scene;
        },
      },
    ],
  };
}

// Once nobody is speaking any more, the new foremen take over.
export function newForemenStart() {
  for (const id of state.newForemen || []) {
    const crew = crewById(id);
    if (crew) {
      const { n, look } = stranger("", { f: 0 });
      crew.foreman = { n, look, tr: rollTraits() };
    }
  }
  state.newForemen = null;
}

export const quarrelAt = (place) => state.quarrel?.place === place && crewsAt(place) > 1;
