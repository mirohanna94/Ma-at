// Kush, Byblos and the Meshwesh hear about a scroll and ask for it. The pharaoh has one copied, which costs papyrus and is
// thanked with a gift months later, or says that whoever wants to hear it can come to Egypt. Some of them do.
import { fill, says } from "../guilds/scenes.js";
import { canaan } from "../lands/canaan.js";
import { libya } from "../lands/libya.js";
import { nubia } from "../lands/nubia.js";
import { clamp } from "../lib/maths.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { cheerEveryone } from "../rules/moods.js";
import { comeBackSurely, onLater } from "../rules/later.js";
import { bringGold } from "../rules/metals.js";
import { withQuestions } from "../rules/questions.js";
import { pick, random } from "../rules/random.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { ASKED, HEARD, LANDS } from "./talk.js";
import { factsOfWork, readWork } from "./scenes.js";
import { canCopyWork, COPY_COSTS, copyFor, notSentTo, writings } from "./writings.js";

const CHANCE = 0.35; // each season that somebody could ask
const QUIET = 4; // seasons between two of them
const COLD = 28; // a ruler who can't stand you doesn't ask you for poems
const LOVE_IT = 14;
const GIFT_COMES = [5, 9]; // months
const THEY_COME = [4, 8];
const REFUSED = -5;
const NOT_ANSWERED = -3;
const CAME = 8;
const TOOK_ONE_HOME = 8;

const STORES = { nubia, libya, canaan };
const shiftTie = (land, change) => {
  const store = STORES[land]();
  store.tie = clamp(store.tie + change, 0, 100);
};

// Only a land that has met you, and that nobody rules for you.
const couldAsk = (land) => {
  const { met, under, tie } = STORES[land]();
  return met && !under && tie >= COLD && notSentTo(land).length > 0;
};

export function landsAskForScrolls() {
  const store = state.writings;
  if (!store?.have.length || state.away?.king || state.turn < (store.quiet || 0)) {
    return;
  }
  const lands = Object.keys(LANDS).filter(couldAsk);
  if (!lands.length || random() >= CHANCE) {
    return;
  }
  const land = pick(lands);
  const works = notSentTo(land);
  // Byblos has heard that its own prince is in one of them.
  const work = land === "canaan" && works.includes("wenamun") ? "wenamun" : pick(works);
  store.quiet = state.turn + QUIET;
  queueScene(theyAsk(land, work));
}

const factsOf = (land, work) => ({
  ...factsOfWork(work),
  king: STORES[land]().king.n,
  place: LANDS[land].place,
  heard: HEARD[work],
  papyrus: COPY_COSTS,
});

export function theyAsk(land, work) {
  const words = LANDS[land];
  const { who } = words;
  const facts = factsOf(land, work);
  const been = (writings().sent[land] || []).length > 0;
  const open = work === "wenamun" && words.aboutHim ? "aboutHim" : been ? "again" : "first";
  return withQuestions(
    says(
      who,
      "calm",
      fill(words[open], facts),
      [
        {
          t: ASKED.yes,
          sub: fill(ASKED.yesSub, facts),
          ok: canCopyWork,
          f: () => {
            copyFor(land, work);
            shiftTie(land, LOVE_IT);
            note(fill(ASKED.copied, facts), "good");
            comeBackSurely("scroll-is-thanked", GIFT_COMES, { land, work, heir: 1 });
            return says(who, "pleased", words.yes);
          },
        },
        {
          t: ASKED.come,
          f: () => {
            comeBackSurely("ruler-comes-to-hear", THEY_COME, { land, work, king: facts.king });
            return says(who, "calm", words.come);
          },
        },
        {
          t: ASKED.no,
          f: () => {
            shiftTie(land, REFUSED);
            return says(who, "hurt", words.no);
          },
        },
      ],
      [
        { t: ASKED.asksReads, mood: "calm", text: words.reads },
        ...(open === "aboutHim" ? [] : [{ t: ASKED.asksWhy, mood: "calm", text: words.why }]),
      ],
    ),
  );
}

// ---- Months later ----

function sendGift([thing, amount]) {
  if (thing === "gold") {
    bringGold(amount);
  } else {
    state[thing] = (state[thing] || 0) + amount;
  }
}

// A proud ruler, or one who doesn't trust you, stays at home.
const wouldCome = (land) => {
  const { king, tie } = STORES[land]();
  return tie >= (is(king, "guarded") ? 60 : 42);
};

onLater({
  "scroll-is-thanked": ({ land, work }) => {
    const words = LANDS[land];
    if (STORES[land]().under) {
      return null;
    }
    const facts = factsOf(land, work);
    const [thing, amount] = words.gift;
    sendGift(words.gift);
    note(fill(ASKED.giftNote, { ...facts, place: capital(words.place), gift: `${amount} ${thing}` }), "good");
    const text = work === "wenamun" && words.aboutHimThanks ? words.aboutHimThanks : words.thanks;
    return says(
      words.who,
      "pleased",
      fill(text, facts),
      ASKED.thanksOpts.map(({ t, mood, text: answer }) => ({ t, f: () => says(words.who, mood, answer) })),
    );
  },
  "ruler-comes-to-hear": ({ land, work, king }) => {
    const store = STORES[land]();
    const facts = factsOf(land, work);
    if (store.under || store.king.n !== king) {
      return null; // somebody else rules there now
    }
    if (!wouldCome(land)) {
      shiftTie(land, NOT_ANSWERED);
      note(fill(ASKED.silent, facts), "bad");
      return null;
    }
    return heComes(land, work, facts);
  },
});

const capital = (text) => text[0].toUpperCase() + text.slice(1);

function heComes(land, work, facts) {
  const { ruler, visits } = LANDS[land];
  note(fill(ASKED.cameNote, facts), "good");
  shiftTie(land, CAME);
  cheerEveryone(1); // it isn't every year that a king comes to Egypt as a guest
  shiftLoyalty("army", 2);
  const leaves = (mood, text) =>
    says(ruler, mood, text, [
      {
        t: ASKED.takeHome,
        sub: fill("Costs {papyrus} papyrus", facts),
        ok: canCopyWork,
        f: () => {
          copyFor(land, work);
          shiftTie(land, TOOK_ONE_HOME);
          note(fill(ASKED.gone, facts), "good");
          return says(ruler, "pleased", ASKED.takeHomeAnswer);
        },
      },
      { t: ASKED.farewell, f: () => says(ruler, "pleased", ASKED.farewellAnswer) },
    ]);
  return says(ruler, "calm", fill(visits, facts), [
    { t: ASKED.hear, f: () => readWork(work, ruler, () => leaves("pleased", ASKED.hearAfter)) },
    { t: ASKED.hearScribe, f: () => leaves("pleased", ASKED.scribeAfter) },
  ]);
}
