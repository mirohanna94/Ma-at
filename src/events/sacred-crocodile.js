// The crocodile in the god's lake won't eat, and one of his bracelets is gone. His priest comes to court about it, once in
// a game, when the town has dug the lake. What really happened is rolled at the start, and everybody's answers fit it.
// The pharaoh can send somebody to look, or decide without knowing, and hears months later what came of it.
import { note, queueScene } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, comeBackSurely, guestPerson, newGuest, onLater } from "../rules/later.js";
import { pick } from "../rules/random.js";
import { settlements } from "../rules/settlements.js";
import * as say from "../text/sacred-crocodile.js";
import { SETTLEMENTS } from "../text/settlements.js";
import { state } from "../rules/state.js";

const TOWN = "crocodilopolis";
// It's only cold enough to stop a crocodile eating in the months when the fields are green.
const truths = () => Object.keys(say.FOUND).filter((truth) => truth !== "cold" || state.turn % 3 === 1);
const KEY = "sacred";
const NEW_BRACELET = 2; // gold

export function crocodileCanCome() {
  const town = settlements()[TOWN];
  return !!town?.size && !!town.landmark && !town.heard?.includes(KEY);
}

const named = (text, { keeper }) =>
  text.replaceAll("{town}", SETTLEMENTS[TOWN].n).replaceAll("{keeper}", guestPerson(keeper)?.n);

const costOf = (cost) =>
  Object.keys(cost)
    .map((goods) => cost[goods] + " " + goods)
    .join(" and ");
const canPay = (cost) => () => Object.keys(cost).every((goods) => state[goods] >= cost[goods]);
const pay = (cost) => Object.keys(cost).forEach((goods) => (state[goods] -= cost[goods]));

// Both of them are kept for as long as the story isn't over, whoever speaks next.
const facts = (story, more) => ({ ...story, guest: story.priest, otherGuest: story.keeper, ...more });

export function crocodileWontEat(truth = pick(truths())) {
  (settlements()[TOWN].heard ??= []).push(KEY);
  const role = (who) => say.ROLES[who].replace("{town}", SETTLEMENTS[TOWN].n);
  const story = {
    truth,
    priest: newGuest(role("priest"), { f: 0 }),
    keeper: newGuest(role("keeper"), { f: 1, old: 1 }),
    bold: pick([0, 1]),
  };
  Object.assign(guestPerson(story.priest).look, { hat: "bald", robe: "#f3ead3" });
  const line = (who, mood, text, opts) => ({ who: story[who], mood, text: named(text, story), opts });

  // Asking doesn't end it. What can be decided is always there, under what is left to ask.
  const asks = [
    {
      t: say.ASK_KEEPER.t,
      f: (left) =>
        line(
          "keeper",
          story.bold ? "hurt" : "afraid",
          say.ASK_KEEPER[story.bold ? "brave" : "timid"][truth],
          choices(left),
        ),
    },
    {
      t: say.ASK_PRIEST.t,
      f: (left) =>
        line("priest", "hurt", say.ASK_PRIEST.text, [
          {
            t: say.ASK_PRIEST.more,
            f: () => line("priest", "calm", say.ASK_PRIEST.told[truth], choices(left)),
          },
        ]),
    },
    { t: say.LOOK.t, f: (left) => line("priest", "calm", say.LOOK.text[truth], choices(left)) },
  ];
  const decide = (t, who, mood, text, does, cost, unlike) => ({
    t: named(t, story),
    unlike,
    ...(cost ? { sub: "Costs " + costOf(cost), ok: canPay(cost) } : {}),
    f: () => {
      if (cost) {
        pay(cost);
      }
      does();
      return line(who, mood, text);
    },
  });
  const send = (who) => () => comeBackSurely("crocodile-found", 1, facts(story, { sent: who }));
  const decisions = [
    decide(say.FIRST.doctor, "priest", "calm", say.FIRST.doctorGoes, send("doctor")),
    decide(say.FIRST.spy, "priest", "calm", say.FIRST.spyGoes, send("spy")),
    decide(
      say.FIRST.blame,
      "keeper",
      "hurt",
      say.FIRST.blamed,
      () => {
        doDeed("You sent the woman who fed the god’s crocodile to the quarry", { justice: -1, mercy: -2 });
        note(named("{keeper}, who fed the crocodile at {town}, was sent to the quarry.", story), "bad");
        comeBackLater("crocodile-wrong", [3, 6], facts(story));
      },
      null,
      "very gentle",
    ),
    decide(
      say.FIRST.gold,
      "priest",
      "pleased",
      say.FIRST.given,
      () => {
        doDeed("You gave the god’s crocodile a gold bracelet", { gods: 2, mercy: 1 });
        comeBackLater("crocodile-gold", [3, 6], facts(story));
      },
      { gold: NEW_BRACELET },
    ),
  ];
  function choices(left) {
    return [
      ...left.map((ask) => ({
        t: named(ask.t, story),
        f: () => ask.f(left.filter((other) => other !== ask)),
      })),
      ...decisions,
    ];
  }
  return line("priest", "afraid", say.OPENING, choices(asks));
}

const speaker = (story, who) => story[who] || who;

onLater({
  "crocodile-found": (story) => {
    const who = story.sent === "spy" ? "eyes" : "doctor";
    const found = say.FOUND[story.truth];
    return {
      who,
      mood: story.truth === "cold" ? "calm" : "hurt",
      text: named(found[story.sent], story),
      opts: found.opts.map(({ t, cost, text, mood = "calm", deed: [did, tags], folk = 0, later }) => ({
        t: named(t, story),
        tags,
        ...(cost ? { sub: "Costs " + costOf(cost), ok: canPay(cost) } : {}),
        f: () => {
          if (cost) {
            pay(cost);
          }
          doDeed(named(did, story), tags, { to: { folk } });
          comeBackLater("crocodile-after", [4, 8], facts(story, { later }));
          return { who, mood, text: named(text, story) };
        },
      })),
    };
  },
  "crocodile-after": (story) => {
    const { who, text, ask, reply, other, otherReply } = say.LATER[story.later];
    const from = who === "folk" ? newGuest(SETTLEMENTS[TOWN].n, { f: 0 }) : speaker(story, who);
    const answer = (t, words) => ({
      t,
      f: () => ({ who: from, mood: "calm", text: named(words, story) }),
    });
    return {
      who: from,
      mood: "pleased",
      text: named(text, story),
      opts: [
        ...(ask ? [answer(ask, reply)] : []),
        other ? answer(other, otherReply) : { t: "I’m glad that you told me.", f: () => null },
      ],
    };
  },
  "crocodile-wrong": (story) => {
    const text = say.WRONG_ANSWERS;
    const answer = (t, words, mood, did, tags) => ({
      t: named(t, story),
      tags,
      f: () => {
        doDeed(did, tags);
        return { who: story.priest, mood, text: named(words, story) };
      },
    });
    return {
      who: story.priest,
      mood: "hurt",
      text: named(say.WRONG[story.truth], story),
      opts: [
        answer(text.back, text.came, "calm", "You said in front of a town that you’d been wrong", {
          justice: 2,
          truth: 2,
        }),
        answer(text.quiet, text.quietCame, "calm", "You let an innocent woman come home", { mercy: 1 }),
        answer(text.leave, text.left, "hurt", "You left an innocent woman in the quarry", {
          justice: -3,
          mercy: -2,
        }),
      ],
    };
  },
  "crocodile-gold": (story) => ({
    who: story.priest,
    mood: story.truth === "copper" ? "hurt" : "pleased",
    text: named(say.GOLD_LATER[story.truth], story),
    opts: [{ t: "I’m glad that you told me.", f: () => null }],
  }),
});

export const crocodileComes = () => queueScene(crocodileWontEat());
