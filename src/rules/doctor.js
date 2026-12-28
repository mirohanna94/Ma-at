// The doctor: honest or not, cures and trials.
import { clamp } from "../lib/maths.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { eachFaction } from "./factions.js";
import { answer, takeName } from "./family.js";
import { honestyRipples } from "./honesty.js";
import { cheerEveryone } from "./moods.js";
import { pick, randInt, random } from "./random.js";
import { scribeAges, scribeDies } from "./scribe.js";
import { state } from "./state.js";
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
        text: KING_ILLNESSES[king.ill.k].s + (king.ill.k === "wound" ? "" : " See the doctor. Please."),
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
              return answer("hurt", "That’s what your father said.");
            },
          },
        ],
      });
    }
  } else if (random() < 0.012 + Math.max(0, age - 30) * 0.0016) {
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
    note(doc.n + " has died. " + state.doc.n + " is the palace doctor now.");
  }
  if (!king.warned && state.turn - (king.t0 || 0) > 3 && random() < 0.1) {
    king.warned = 1;
    const x = king.left < 13;
    if (random() < 0.25 + state.doc.honest * 0.6 ? x : !x) {
      queueScene({
        who: "doctor",
        mood: "afraid",
        text: "I listened at your back while you were asleep. Forgive me. There’s something in there that shouldn’t be, and it’s been there a long time. I’d give it four years. I’d also like to keep my head.",
        opts: [
          {
            t: "Thank you for telling me.",
            f: () => {
              state.candor += 0.08;
              state.doc.honest = clamp(state.doc.honest + 0.1, 0, 1);
              return answer("calm", "People don’t usually thank me.");
            },
          },
          {
            t: "Say that to anyone else and you’ll lose it.",
            f: () => {
              state.candor -= 0.12;
              state.doc.honest = clamp(state.doc.honest - 0.3, 0, 1);
              return answer("afraid", "I must have misheard. You sound like a young bull.");
            },
          },
        ],
      });
    }
  }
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
        ? "Let me see it again. Sit in the light."
        : "Sit in the light. Breathe. Again. Give me your hand."
      : "Good. A pharaoh who comes before anything hurts. That’s rare.",
    opts: [],
  };
  const honestGuess =
    king.left > 12
      ? "You’ll bury all of us. I’d put money on it."
      : king.left > 6
        ? "You’ve got good years left. Not a great pile of them, but good ones."
        : "If there’s something you’ve been meaning to say to your children, say it this season.";
  if (ill) {
    const advice = {
      worm: "Garlic, honey, and stay out of the water. It’s written down, so it’s right.",
      tooth: "Willow bark, and a paste of cumin. It’s what the book says.",
      fever: "We cool you, we sing to you, and we wait.",
      cough: "Hot stones, milk and honey. My teacher’s teacher wrote it.",
      eyes: "Green paint, and a little bat’s blood. Don’t make that face. It’s in the book.",
      wound: "Fresh meat on the first day, honey after. It’s the oldest page we have.",
    }[ill.k];
    const cured = random() < 0.35 + doc.skill * 0.5;
    if (ill.told == null) {
      ill.told = doc.honest > 0.45 && !cured ? "no" : "yes";
    }
    if (ill.told === "no") {
      answer2.mood = "afraid";
      answer2.text =
        "I don’t know what this is. I’ve been through the books twice. It isn’t in any of them. I could tell you a page number and you’d believe me, but I won’t.";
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
            "It’s going. Look at that. Three thousand years of people writing things down, and every so often it works.",
          );
        }
        return answer("calm", "We’ll keep on with it. It’s what the book says.");
      },
    });
    if (doc.bold > 0.3 || ill.told === "no") {
      answer2.opts.push({
        t: "What would you try, if there weren’t any books?",
        f: () => ({
          mood: "afraid",
          text:
            doc.bold > 0.6
              ? "There’s something I’ve done twice, on a donkey. It worked once. If I do it to you and you die, the law says they can kill me for it. I’d still like to try."
              : "I’d cut. I’d go in with the small knife. It isn’t written anywhere, so if you die they’ll kill me. You should know that I’m thinking about that.",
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
                    "You’re awake. You’re awake! Don’t move. Somebody write down what I just did. No, all of it.",
                  );
                }
                king.left -= 5;
                return answer("afraid", "You’re bleeding more than the donkey did.");
              },
            },
            {
              t: "No. Keep to the books.",
              f: () => answer("calm", "Yes, Pharaoh. That’s safer. For one of us."),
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
        const truthful = random() > 0.3 + doc.honest * 0.6 + state.candor * 0.3;
        return answer(
          truthful ? "pleased" : king.left > 6 ? "calm" : "afraid",
          truthful
            ? king.left > 8
              ? "Not long, I’m afraid. I’d say your prayers."
              : "You’ll bury all of us. I’d put money on it."
            : honestGuess,
        );
      },
    },
    {
      t: "Look after the people in the villages this season.",
      f: () => {
        cheerEveryone(4);
        if (state.sick) {
          state.sick.left = Math.min(state.sick.left, 1);
          state.sick.eff = Math.min(1, state.sick.eff + 0.12);
        }
        recordDeed("fed", 1);
        return answer(
          "pleased",
          "You’d let me? I’ve got a list. They’re all the same three things, and two of them are the water.",
        );
      },
    },
    {
      t: "I want a different doctor.",
      f: () => {
        const doctorName = doc.n;
        newDoctor();
        note(doctorName + " was sent away. " + state.doc.n + " is the palace doctor now.");
        return answer(
          "hurt",
          "I see. Whoever comes next, ask them what they don’t know. If they can’t think of anything, send them away as well.",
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
          "Before anything else, Pharaoh. " +
          doc.n +
          " went off the books, and your " +
          x +
          " died under his knife. The law’s clear, and so is the court. They want his head on the wall by evening. They’re all watching to see what sort of pharaoh you are.",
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
              note(doctorName + " was put to death. " + state.doc.n + " is the palace doctor now.", "bad");
              eachFaction((faction) => shiftLoyalty(faction, 4));
              return answer("calm", "It’s done. The new man has asked me which page he should open first.");
            },
          },
          {
            t: "He was trying to save a life. He stays, and he’ll teach.",
            f: () => {
              recordDeed("mercy", 1);
              doc.spared = 1;
              doc.skill = clamp(doc.skill + 0.12, 0, 1);
              state.life = (state.life || 0) + 1;
              honestyRipples(1);
              eachFaction((faction) => shiftLoyalty(faction, -5));
              note(doc.n + " was spared. He’s teaching now.", "odd");
              return {
                who: "doctor",
                mood: "hurt",
                text:
                  "I’d packed. I’d said goodbye to my wife. I don’t know what to do with my hands. Your " +
                  x +
                  " asked me to do it, you know. I was told to be quick.",
              };
            },
          },
          {
            t: "Let him leave Egypt tonight.",
            f: () => {
              const doctorName = doc.n;
              newDoctor();
              honestyRipples(0.3);
              note(doctorName + " left on a ship. " + state.doc.n + " is the palace doctor now.");
              return answer("hurt", "He won’t get far. But he’ll get further than the wall.");
            },
          },
        ],
      });
    }
  }
}
