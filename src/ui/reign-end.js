// The screens at the end of a reign.
import { homeName } from "../palace/name.js";
import { scrollAtTheEnd } from "../rules/books.js";
import { inUnits } from "../text/amounts.js";
import { mournLand } from "../art/daylight.js";
import { byId, make } from "../lib/dom.js";
import { finishReign, reignVerdict, succession } from "../rules/reign.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { ATTACK } from "../text/night.js";
import { inScribesWords } from "../text/scribe-words.js";
import { showDialog } from "./dialog.js";
import { refreshHud } from "./hud.js";
import { weighHeart } from "./judgement.js";
import { forgetGame } from "./saves.js";
import { openBook } from "./scribe-book.js";
import { setBusy } from "./session.js";
import { startGame, startInRandomReign } from "./start-game.js";
import { showPage } from "./story-page.js";

const DEATH_LINES = {
  age: (name) => name + " has gone to the west.",
  war: (name) => name + " died on the road from Kush.",
  coup: (name) => name + " did not wake up.",
  ill: (name) => name + " has died in " + homeName() + ", in the afternoon, with the shutters closed.",
  night: (name) => name + " went out in an eel seller’s cloak and did not come back.",
  guests: (name) => name + " asked two people to stay the night.",
};

export async function endReign() {
  setBusy(true);
  const verdict = reignVerdict();
  sound.sfx("gong");
  mournLand(true);
  byId("hud").hidden = true;
  byId("tags").hidden = true;
  sound.mode("hall");
  const crowdLine = verdict.met
    ? "They are lined up along both banks, all the way to the bend, saying your name. You swore an oath in front of them and you kept it."
    : !verdict.oath
      ? "A few people come down to the river. “" +
        (state.king.f ? "She" : "He") +
        " never got as far as swearing anything,” somebody says. “I’d have liked to hear it.” Then they go home, because it’s getting dark."
      : verdict.oath === "giver"
        ? "A few people come down to the river. “" +
          (state.king.f ? "She" : "He") +
          " said nobody would go hungry,” says one. Nobody answers her."
        : "A few people come down to the river. “" +
          (state.king.f ? "She swore she" : "He swore he") +
          " would,” somebody says. “They all swear.” Then they go home, because it’s getting dark.";
  await showPage(
    DEATH_LINES[verdict.how](verdict.king) +
      (verdict.nick ? " " + (state.king.f ? "She" : "He") + " was called “" + verdict.nick + ".”" : ""),
    [
      (verdict.how === "coup"
        ? "They got as far as your room. You’d put up a fight, and everyone says so. "
        : verdict.how === "night"
          ? "They found you by the harbour. Nobody there knew who you were until they washed your face. "
          : verdict.how === "guests"
            ? ATTACK.died + " "
            : "") + crowdLine,
      verdict.mon
        ? (verdict.mon === 1 ? "One monument stands" : verdict.mon + " monuments stand") +
          " with your name on " +
          (verdict.mon === 1 ? "it." : "them.")
        : "Nothing stands with your name on it.",
      scrollAtTheEnd(),
    ],
    "Go to the hall",
    null,
    "abydos-fresh",
  );
  const [weight, passed] = await weighHeart(verdict);
  const ending = finishReign(verdict, weight, passed);
  const title =
    verdict.met && passed
      ? [
          "Praised, and pure.",
          "The people sing about you, and the gods let you in. It almost never goes this way.",
        ]
      : verdict.met
        ? ["Praised, and eaten.", "They are still singing on the riverbank. They will never know."]
        : passed
          ? [
              "Scorned, and pure.",
              (verdict.oath
                ? "They will say you never did what you swore to do."
                : "They hardly had time to learn your name.") + " Osiris moves over and makes room for you.",
            ]
          : ["Scorned, and eaten.", "No song, and nobody left to hear it."];
  const entries = state.log
    .filter((entry) => entry.r === state.reign && entry.k)
    .reverse()
    .slice(0, 60);
  await showPage(
    title[0],
    [
      title[1],
      passed ? "Your name watches over whoever comes next." : "Whoever comes next begins in your shadow.",
    ],
    state.over ? "Read the whole story" : "What did the scribe write?",
    verdict,
  );
  await showScribePage();
  if (state.over) {
    await showWholeStory();
    return;
  }
  succession();
  byId("hud").hidden = false;
  byId("tags").hidden = false;
  mournLand(false);
  refreshHud();
  byId("hud").hidden = false;
  while (state.q.length && state.q[0].kind === "claim") {
    await showDialog(state.q.shift());
  }
  const king = state.king;
  refreshHud();
  const next = state.newHouse
    ? "You are " +
      king.n +
      " now. An hour ago you were the one they were afraid of. " +
      {
        priests: "You have shaved your head every day for thirty years, and now there is a crown on it.",
        army: "Your grandmother walked here from the desert.",
        gov: "You used to count onions.",
      }[state.newHouse]
    : king.partner
      ? ""
      : king.from === "kin"
        ? "There was nobody left at home to sit in the chair, so they went and found you. You are " +
          king.n +
          ", the old pharaoh’s " +
          (king.f ? "niece" : "nephew") +
          ". You were asleep when they knocked."
        : king.from === "took" && state.sibN
          ? "You are " + king.n + " now. " + state.sibN + " was supposed to be. You both know it."
          : "You are " +
            king.n +
            " now. " +
            [
              "You were the child in the corner of the room, and you remember every single thing that was ever said to you.",
              "They put the crown on you and it was still warm. You didn’t say so to anyone.",
              "You keep turning round when somebody says “Pharaoh.”",
            ][state.reign % 3];
  const ordinal = state.skipN
    ? [
        "",
        "",
        "",
        "",
        "",
        "Five",
        "Six",
        "Seven",
        "Eight",
        "Nine",
        "Ten",
        "Eleven",
        "Twelve",
        "Thirteen",
        "Fourteen",
        "Fifteen",
      ][state.skipN] || String(state.skipN)
    : "";
  await showPage(
    "A new pharaoh",
    [
      ...(state.newHouse ? state.lines || [] : []),
      ...(next ? [next] : []),
      ...(state.newHouse ? [] : state.lines || []),
      ordinal
        ? ordinal +
          " years go by. You’re " +
          king.age +
          " now, " +
          (state.kids.length ? "with children of your own" : "and there’s no child in the house yet") +
          (state.lost && state.lost.length ? ", and there are new faces at court." : ".") +
          (state.scribeWas
            ? " " + state.scribeWas + " the scribe has died, and " + state.scribe.n + " keeps the book now."
            : "")
        : "",
      (state.shadow
        ? "There is a shadow on this house. "
        : "The old pharaoh is well thought of, where he is. ") +
        inUnits("You inherit " + state.grain + " grain, " + state.stone + " stone, " + state.gold + " gold") +
        (state.site && state.site.p > 0 ? ", and something half built." : ".") +
        " The old pharaoh was buried with half of the gold, as is customary.",
    ],
    "Sit down",
  );
  sound.mode("flood");
}

function showWholeStory() {
  return new Promise(() => {
    const endcEl = byId("endc");
    const box = make("div", "t wall");
    const box2 = make("div", "p");
    box2.append(make("h2", "", "Everyone you were"));
    state.ends.forEach((ending) => {
      box2.append(
        make(
          "p",
          "",
          ending.king +
            (ending.nick ? ", “" + ending.nick + "”" : "") +
            ". " +
            ending.years +
            " years. " +
            (ending.met ? "Kept the oath" : ending.oath === null ? "Never swore an oath" : "Broke the oath") +
            ", " +
            (ending.pass ? "and the heart was light." : "and the heart was eaten."),
        ),
      );
    });
    box2.append(
      make("p", "", "The river goes up, and the river goes down. Somebody else is sitting in the chair now."),
    );
    const box4 = make("div");
    box4.style.maxHeight = "34vh";
    box4.style.overflow = "auto";
    const list = make("ul");
    state.log
      .slice()
      .reverse()
      .filter((entry) => entry.k)
      .forEach((entry) =>
        list.append(
          make(
            "li",
            entry.k === "good" ? "good" : entry.k === "bad" ? "bad" : "",
            inScribesWords(inUnits(entry.t), state.gone.find((one) => one.king && one.r === entry.r)?.f),
          ),
        ),
      );
    box4.append(list);
    box2.append(make("p", "", "What the scribes wrote down:"), box4);
    const button = make("button", "big alt", "Open the scribe’s book");
    button.type = "button";
    button.onclick = () => openBook();
    box2.append(button);
    forgetGame();
    const again = state.sampled ? startInRandomReign : startGame;
    const button2 = make("button", "big", state.sampled ? "Another random reign" : "Rule again");
    button2.type = "button";
    button2.style.marginTop = "12px";
    button2.onclick = () => {
      endcEl.hidden = true;
      again();
    };
    box2.append(button2);
    box.append(make("div", "band"), box2, make("div", "band"));
    endcEl.replaceChildren(box);
    endcEl.hidden = false;
  });
}

function showScribePage() {
  const forebear = state.gone[state.gone.length - 1];
  if (!forebear) {
    return Promise.resolve();
  }
  const like = forebear.like || 0;
  const book = forebear.book || [];
  const lines = book.filter((item) => item.r !== forebear.r).slice(0, 3);
  const storyLines = [
    ...lines,
    ...book.filter((item) => item.r === forebear.r && !lines.includes(item)).slice(-(7 - lines.length)),
  ].map((item) => inScribesWords(item.t, forebear.f));
  const ending = state.ends[state.ends.length - 1];
  const verdictLine =
    like > 0.6
      ? "I liked " +
        (forebear.f ? "her" : "him") +
        ". A scribe isn’t supposed to write that, so I’ve written it small."
      : like < -0.6
        ? "I’ve been asked to write that " +
          (forebear.f ? "she" : "he") +
          " was beloved by all. There. It’s written."
        : "I’ve written down what happened. What it meant is somebody else’s job.";
  return showPage(
    state.scribe.n + "’s page",
    [
      forebear.n +
        (forebear.nick ? ", called “" + forebear.nick + "”" : "") +
        ". " +
        ending.years +
        " years.",
      ...storyLines,
      verdictLine,
      "Written by " + state.scribe.n + ", court scribe.",
    ],
    state.over ? "Read the whole story" : "Who sits down now?",
  );
}
