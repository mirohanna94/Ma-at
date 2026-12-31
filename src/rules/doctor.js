// The doctor: honest or not, cures and trials.
import { sicknessKills } from "../guilds/benefits.js";
import { comeBackLater } from "./later.js";
import { clamp } from "../lib/maths.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { eachFaction } from "./factions.js";
import { answer, takeName } from "./family.js";
import { honestyRipples } from "./honesty.js";
import { cheerEveryone } from "./moods.js";
import { pick, randInt, random } from "./random.js";
import { scribeAges, scribeDies } from "./scribe.js";
import { state } from "./state.js";
import { chooseSuccessor } from "./successors.js";
import { DOCTOR_NAMES } from "../text/people.js";
import { KING_ILLNESSES } from "../text/sickness.js";

export function newDoctor(previous) {
  const skill = previous ? previous.skill : random();
  const chance = previous && previous.spared ? clamp(previous.honest * 0.6 + random() * 0.4, 0, 1) : random();
  return (state.doc = {
    n: takeName(DOCTOR_NAMES),
    skill: clamp(previous && previous.spared ? skill * 0.7 + random() * 0.35 : random(), 0, 1),
    honest: chance,
    bold: random(),
    age: randInt(28, 46),
    like: 0,
    book: [],
    look: {
      hat: pick(["bald", "short", "wig"]),
      skin: pick(["#a8683c", "#8f5630", "#b5774a"]),
      dark: "#754424",
      robe: "#e4eee0",
      old: 0,
    },
  });
}

export function catchIllness(kind) {
  if (state.king.ill) {
    return false;
  }
  state.king.ill = {
    k: kind,
    t: 0,
  };
  return true;
}

export function healthPasses() {
  const king = state.king;
  const age = king.age;
  if (king.ill) {
    king.ill.t++;
    king.left--;
    if (king.ill.t === 1) {
      queueScene({
        who: "queen",
        mood: "afraid",
        text:
          KING_ILLNESSES[king.ill.k].s + (king.ill.k === "wound" ? "" : " Will you see the doctor, please?"),
        asks: [
          {
            t: "Does anybody else know?",
            mood: "calm",
            text: "Only the girl who does the rooms, and she won’t talk, because her brother was ill last year and we sent him the doctor. But they’ve seen you at court. They’re too polite to say anything to you, so they’ve started asking me how you slept.",
          },
        ],
        opts: [
          {
            t: "I’ll see him this season.",
            f: () => {
              shiftLoyalty("family", 4);
              return null;
            },
          },
          {
            t: "It’ll pass.",
            f: () => {
              shiftLoyalty("family", -3);
              comeBackLater("it-will-pass", 1);
              return answer(
                "hurt",
                "Your father said the same thing, and we all believed it, because we wanted to.",
              );
            },
          },
        ],
      });
    }
  } else if (random() < (0.012 + Math.max(0, age - 30) * 0.0016) * (0.5 + 0.5 * sicknessKills())) {
    catchIllness(pick(["tooth", "fever", "cough", "worm", "eyes"]));
  }
  if (scribeAges(1 / 3)) {
    scribeDies();
  }
  if (state.grief) {
    state.grief--;
  }
  state.doc.age += 1 / 3;
  if (state.doc.age > 62 && random() < 0.12) {
    const doc = state.doc;
    newDoctor(doc);
    note(doc.n + " the doctor has died.", "odd");
    queueScene(
      chooseSuccessor(
        "doctor",
        "died",
        doc.n + " the doctor died in his sleep last night, and he was past sixty. ",
      ),
    );
  }
  if (!king.warned && state.turn - (king.t0 || 0) > 3 && random() < 0.1) {
    king.warned = 1;
    const x = king.left < 13;
    if (random() < 0.25 + state.doc.honest * 0.6 ? x : !x) {
      queueScene({
        who: "doctor",
        mood: "afraid",
        text: "I listened at your back while you were asleep, Pharaoh, and I ask you to forgive me for not telling you first. There’s something in there that shouldn’t be, and I think that it’s been there for a long time. If I had to put a number on it, I’d say four years. I haven’t told anybody else, because I don’t know what you’d want done with the person who said it.",
        asks: [
          {
            t: "How sure are you?",
            mood: "afraid",
            text:
              state.doc.skill > 0.5
                ? "I’ve listened at a great many backs, Pharaoh, and I’ve heard that sound four times. Three of those people are dead, and the fourth has moved to Byblos and doesn’t write. I could be wrong about the years, but I don’t think that I’m wrong about the sound."
                : "I’m not as sure as I’d like to be. I’ve only heard it once before, and I was still learning then, so it was my teacher who told me what it meant. I thought about waiting until I was certain, and then I thought that you’d want to know that I was worried.",
          },
        ],
        opts: [
          {
            t: "Thank you for telling me.",
            f: () => {
              state.candor += 0.08;
              comeBackLater("doctor-listens-again", 1, { doctor: state.doc.n });
              state.doc.honest = clamp(state.doc.honest + 0.1, 0, 1);
              return answer(
                "calm",
                "I’d practised what I would say if you were angry, so now I don’t know what to say to you. I’ll come and listen again at the next new moon, if you’ll let me.",
              );
            },
          },
          {
            t: "Say that to anyone else and you’ll lose your head.",
            f: () => {
              state.candor -= 0.12;
              comeBackLater("doctor-says-nothing", 3, { doctor: state.doc.n });
              state.doc.honest = clamp(state.doc.honest - 0.3, 0, 1);
              return answer(
                "afraid",
                "Then I must have been mistaken, my lord. It was late, and there was a wind that night. I’ll write down that you’re in good health.",
              );
            },
          },
        ],
      });
    }
  }
}

const MANY_YEARS =
  "I expect that you’ll bury all of us, Pharaoh. Your heart’s as steady as a rower’s, and you’ve got more of your teeth than I have.";
const NOT_LONG =
  "I’m afraid that it won’t be long, Pharaoh. I’d see to your tomb this year, and I’d say your prayers.";

// Asked how they know, an honest doctor who lied owns up, and any other goes on with it.
function howHeKnows(lying, honestGuess) {
  if (!lying) {
    return answer(
      "calm",
      "I put my ear to your back and I count, and then I think of the other people I’ve counted for and how long they lived. I’ve been wrong before, in both directions. But you asked me what I believe, and I’ve told you.",
    );
  }
  return state.doc.honest > 0.45
    ? answer(
        "hurt",
        "I don’t, Pharaoh. I said the first thing that came to me, because I was afraid of the real answer. " +
          honestGuess,
      )
    : answer(
        "calm",
        "A doctor learns to see these things, Pharaoh, and it would be hard to explain it to somebody who hasn’t read the books. If I’m wrong, then I’ll be the first to say so.",
      );
}

export function visitDoctor() {
  const doc = state.doc;
  const king = state.king;
  const ill = king.ill;
  const answer2 = {
    who: "doctor",
    mood: "calm",
    text: ill
      ? ill.told
        ? "Come and sit in the light where I sat you before, Pharaoh, so that I can see whether it’s changed since then."
        : "Sit here in the light, Pharaoh, and breathe in for as long as you can. Now give me your hand, and tell me when it started, because the day that it started is often worth more to me than where it hurts."
      : "I can’t find anything wrong with you, Pharaoh. Most people only come to me when they can’t stand up any longer, and by then I’ve usually lost the best of the time that I had.",
    opts: [],
  };
  const honestGuess =
    king.left > 12
      ? MANY_YEARS
      : king.left > 6
        ? "You’ve got some good years left, but I wouldn’t call it a great many. If there’s a thing that you’ve been putting off until you’re old, I’d begin it now."
        : "Not long, Pharaoh. If there’s something that you’ve been meaning to say to your children, then I’d say it this season.";
  if (ill) {
    const advice = {
      worm: "You’re to eat garlic and honey, and keep out of the shallow water, because half the farmers have the same thing and that’s where they stand all day.",
      tooth:
        "I’ll pack it with cumin and honey, and give you willow to chew when it aches. The book says that it should ease in four days.",
      fever:
        "We’ll keep you cool and give you willow to drink, and a priest will come and sing over you at night. After that there’s nothing to do except wait for it to break.",
      cough:
        "You’re to breathe the steam from hot stones, morning and evening, and drink milk with honey in it. The man who taught my teacher wrote that down, and I’ve seen it help more often than not.",
      eyes: "I’ll put green paint around them, with a little bat’s blood in it. I don’t like that part any more than you do, but I’ve never dared to leave it out to see what would happen.",
      wound:
        "I’ll bind fresh meat on it for the first day, and honey and lint every day after that. It’s the oldest page we have, and the soldiers swear by it.",
      poison:
        "You’re to drink milk, and then more milk, and eat nothing that you haven’t seen somebody else eat first. The book has nine cures for poison, and I’ve noticed that whoever wrote it doesn’t say which of them worked.",
    }[ill.k];
    const cured = random() < 0.35 + doc.skill * 0.5;
    if (ill.told == null) {
      ill.told = doc.honest > 0.45 && !cured ? "no" : "yes";
    }
    if (ill.told === "no") {
      answer2.mood = "afraid";
      answer2.text =
        "I don’t know what this is, Pharaoh. I’ve been through every book in the house twice, and I can’t find it in any of them. I could name a sickness and read you a cure, and you’d have no way of telling, but if it did you harm I’d be the only one who knew why.";
    } else {
      answer2.text = "It’s " + KING_ILLNESSES[ill.k].n + ". " + advice;
    }
    const heal = () => {
      king.ill = null;
      king.left += 1;
      state.off = 0;
      shiftLoyalty("family", 8);
      doc.book.push("Cured the pharaoh.");
    };
    answer2.opts.push({
      t: "Do what the books say.",
      f: () => {
        if (random() < (ill.told === "no" ? 0.16 : 0.34 + doc.skill * 0.22)) {
          heal();
          return answer(
            "pleased",
            "It’s going down, Pharaoh, and your colour’s better than it was yesterday. Somebody tried that on a stranger a thousand years ago and took the trouble to write it down, and I’d like to have been able to tell them.",
          );
        }
        return answer(
          "calm",
          "It hasn’t moved yet, but the book says that it can take more than one season, so we’ll keep on with it. You should tell me at once if it gets any worse.",
        );
      },
    });
    if (doc.bold > 0.3 || ill.told === "no") {
      answer2.opts.push({
        t: "What would you try, if there weren’t any books?",
        f: () => ({
          mood: "afraid",
          text:
            doc.bold > 0.6
              ? "There’s something that I’ve done twice, on donkeys, and one of them lived. It isn’t in any book, so if I do it to you and you die, the law says that they can kill me for it. I’ve thought about that, and I’d still like to try."
              : "I’d cut, with the small knife, and I’d want to do it in the morning while my hands are steady. But it isn’t written down anywhere, so if you died of it they’d kill me too. You ought to know that I’m thinking about that while I give you my advice.",
          opts: [
            {
              t: "Do it. I’ll take the blame.",
              f: () => {
                state.off = 1;
                doc.off = 1;
                if (random() < 0.36 + doc.skill * 0.5) {
                  heal();
                  doc.honest = clamp(doc.honest + 0.1, 0, 1);
                  state.life = (state.life || 0) + 1;
                  return answer(
                    "pleased",
                    "You’re awake! Please don’t move yet, Pharaoh, because I’ve only just finished closing it. It was where I thought it would be, and it came away cleanly. I need somebody to write down everything that I did, in the order that I did it, before I forget any of it.",
                  );
                }
                king.left -= 5;
                return answer(
                  "afraid",
                  "I couldn’t reach it, Pharaoh, and I’ve had to stop, because you were bleeding faster than I could tie it off. I’ve done you harm, and I won’t tell your household anything else.",
                );
              },
            },
            {
              t: "No. Keep to the books.",
              f: () =>
                answer(
                  "calm",
                  "Yes, Pharaoh. I won’t pretend that I’m not relieved, but I’d like you to remember that I offered, in case we have to talk about it again.",
                ),
            },
          ],
        }),
      });
    }
  }
  answer2.opts.push(
    {
      t: "How long have I got?",
      f: () => {
        const lying = random() > 0.3 + doc.honest * 0.6 + state.candor * 0.3;
        return answer(
          (lying ? king.left <= 8 : king.left > 12) ? "pleased" : king.left > 6 && !lying ? "calm" : "afraid",
          lying ? (king.left > 8 ? NOT_LONG : MANY_YEARS) : honestGuess,
          {
            opts: [
              { t: "How do you know?", f: () => howHeKnows(lying, honestGuess) },
              { t: "Then I’ll use the time well.", f: () => null },
            ],
          },
        );
      },
    },
    {
      t: "Look after the people in the villages this season.",
      unlike: "very grasping",
      f: () => {
        cheerEveryone(4);
        if (state.sick) {
          state.sick.left = Math.min(state.sick.left, 1);
          state.sick.eff = Math.min(1, state.sick.eff + 0.12);
        }
        recordDeed("fed", 1);
        return answer(
          "pleased",
          "I’d been hoping that you’d ask, Pharaoh. I’ve kept a list of what they come to the gate with, and it’s nearly always one of three things, and two of those come from the water. If I went out to them myself, I could stop some of it before it starts.",
        );
      },
    },
    {
      t: "I want a different doctor.",
      f: () => {
        const doctorName = doc.n;
        newDoctor();
        note(doctorName + " was sent away.");
        queueScene(chooseSuccessor("doctor"));
        return answer(
          "hurt",
          "I’ll go today, then. When you choose the next one, Pharaoh, ask them to tell you about something that they don’t know, and if they can’t think of anything, I’d be careful of what they give you to drink.",
        );
      },
    },
  );
  return answer2;
}

export function doctorOnTrial() {
  const doc = state.doc;
  const off = state.off;
  const x = state.parF ? "mo⁠ther" : "fa⁠ther";
  state.off = 0;
  if (doc) {
    doc.off = 0;
    if (off) {
      queueScene({
        who: "vizier",
        mood: "angry",
        text:
          "There’s something that has to be settled before anything else, Pharaoh. " +
          doc.n +
          " did something to your " +
          x +
          " that isn’t written in any of the books. The law says that a doctor who leaves the books, and loses the patient, pays for it with his own life. The court wants it done by evening, and they’ll be watching how you answer, because it’s the first thing that anybody has asked you to judge.",
        asks: [
          {
            t: "Let him speak first.",
            who: "doctor",
            mood: "afraid",
            text:
              "Everything in the books had failed, Pharaoh, and I told your " +
              x +
              " so. I said that there was one thing left that nobody had ever written down, and I said what the law would do to me if it went wrong. I was told to go on, so I went on. I believed that it would work.",
          },
        ],
        opts: [
          {
            t: "Then follow the law.",
            f: () => {
              recordDeed("doctor");
              honestyRipples(-1);
              const doctorName = doc.n;
              newDoctor();
              state.doc.honest = clamp(state.doc.honest - 0.35, 0, 1);
              state.doc.bold *= 0.4;
              comeBackLater("no-page-for-it", 3);
              note(doctorName + " was put to death. " + state.doc.n + " is the palace doctor now.", "bad");
              eachFaction((faction) => shiftLoyalty(faction, 4));
              return answer(
                "calm",
                "It’s been done, Pharaoh. The new doctor came to see me straight afterwards, and asked whether I could have the books brought to him, all of them, before he touches anybody.",
                { who: "vizier" },
              );
            },
          },
          {
            t: "He was trying to save a life. He stays, and he’ll teach.",
            unlike: "very harsh",
            f: () => {
              recordDeed("mercy", 1);
              doc.spared = 1;
              comeBackLater("the-pupil", 9, { doctor: doc.n });
              doc.skill = clamp(doc.skill + 0.12, 0, 1);
              state.life = (state.life || 0) + 1;
              honestyRipples(1);
              eachFaction((faction) => shiftLoyalty(faction, -5));
              note(doc.n + " was spared. He’s teaching now.", "odd");
              return {
                who: "doctor",
                mood: "hurt",
                text:
                  "I’d said goodbye to my wife, and I’d given my knives to the boy who cleans them, because I thought that I wouldn’t be needing them. It was your " +
                  x +
                  " who told me to do it, and who said that I wasn’t to be blamed. I didn’t expect anybody to remember that. I’ll teach them everything that I know, and I’ll begin with what I did wrong.",
              };
            },
          },
          {
            t: "Let him leave Egypt tonight.",
            f: () => {
              const doctorName = doc.n;
              newDoctor();
              honestyRipples(0.3);
              comeBackLater("letter-from-byblos", 9, { doctor: doctorName });
              note(doctorName + " left on a ship.");
              queueScene(chooseSuccessor("doctor"));
              return answer(
                "hurt",
                "There’s a ship for Byblos that leaves before it’s light, and I’ll see that he’s on it. The court won’t like it, so I’d rather that they heard about it tomorrow.",
                { who: "vizier" },
              );
            },
          },
        ],
      });
    }
  }
}
