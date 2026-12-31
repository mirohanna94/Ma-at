// What the spy says about an enemy's army, and what happens to a spymaster who was wrong. A shaky one can misjudge it,
// a timid one may be afraid to bring you bad news, and one who has been bought will say whatever sends you the wrong way. You're
// never told which it was, but there are signs of it.
import { AFTER_DEFEAT, SPY_SAYS, SPY_TO_COMMANDER, WE_BELIEVED, WHAT_HE_WAS } from "./spy-text.js";
import { fill } from "./words.js";
import { queueScene } from "../rules/chronicle.js";
import { FACTIONS } from "../rules/factions.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackSurely, onLater } from "../rules/later.js";
import { formerly, nameOfPost } from "../rules/people-names.js";
import { withQuestions } from "../rules/questions.js";
import { pick, random } from "../rules/random.js";
import { slidersOf } from "../rules/sliders.js";
import { state } from "../rules/state.js";

const LETTERS_FOUND = 0.65;
const SHAKY = 0.4; // how honest somebody is, below which they'd rather guess than say that they don't know

const level = (us, foe) => Math.max(-2, Math.min(2, Math.round(us - foe)));
export const spyWeighs = (us, foe, how = "attack") => SPY_SAYS[how][level(us, foe)];
const names = () => ({ senu: nameOfPost("eyes") });

// Somebody greedy and guarded can be bought, and sooner when you aren't loved.
function hasSoldYou(spy) {
  if (!spy.sold) {
    const loved = FACTIONS.reduce((sum, faction) => sum + state.fac[faction].L, 0) / FACTIONS.length;
    const price = spy.honest < 0.5 ? (spy.greed > 0.6 ? 0.35 : 0.1) + (loved < 45 ? 0.2 : 0) : 0;
    spy.sold = random() < price ? 1 : 0;
  }
  return !!spy.sold;
}

// How many of those who had the place before were put to death by you, and whether you kill people at all.
const fearOfYou = () =>
  (state.spymastersKilled || 0) +
  (state.deeds.some(({ k, r }) => k === "kill" && r === state.reign) ? 0.5 : 0);
// 0 for somebody brave and open, and up to 1 for somebody timid and guarded. The same killings frighten them differently.
const isTimid = ([brave, , , , open]) => Math.max(0, brave + open - 2) / 4;

// Whether what the spymaster is about to say can be trusted: "true", "mis" when it's an honest mistake, "afraid" when bad news
// is made to sound better than it is, or "lied" when somebody has bought the answer. For anything that they report on.
export function spymasterIs(badNews) {
  const spy = state.pers.eyes;
  if (hasSoldYou(spy)) {
    return "lied";
  }
  if (badNews && random() < Math.min(1, fearOfYou() * 0.8) * isTimid(slidersOf(spy))) {
    return "afraid";
  }
  return random() < (spy.honest < SHAKY ? 0.45 : 0.1) ? "mis" : "true";
}

// The spymaster sends somebody to look. `foe` is how strong they really are, and `us` is what you'd march with today.
export function spyLooks(us, foe) {
  const how = spymasterIs(level(us, foe) <= 0);
  const claimed = {
    true: foe,
    mis: foe + pick([-2, -1, 1]),
    afraid: us - 1,
    lied: us - foe >= 1 ? us + 2 : us - 2, // whatever would do you the most harm
  }[how];
  const badNews = level(us, claimed) <= 0;
  const weighed = spyWeighs(us, claimed);
  state.foeRead = { foe: claimed, how };
  state.foeSeen = how === "true" ? 1 : 0;
  // Nobody can be sure from how it's said, but it isn't by chance either.
  const manner = {
    lied: "smooth",
    afraid: "soft",
    mis: random() < 0.75 ? "unsure" : "sure",
    true: random() < 0.8 ? "sure" : "unsure",
  }[how];
  const alludes = badNews && how !== "lied" && fearOfYou() >= 1 ? SPY_SAYS.brave + " " : "";
  return {
    mood: how === "afraid" ? "afraid" : "calm",
    text: `${alludes}${alludes ? weighed.replace(/, (my lord|Pharaoh)\b/, "") : weighed} ${SPY_SAYS[manner]}`,
  };
}

// What the commander has heard about them, or nothing if nobody went.
export const spyRead = () => state.foeRead ?? null;
export const spyToCommander = () => fill(SPY_TO_COMMANDER, names());
// Whether an army that lost had been told that it would win.
export const wasMisled = (army) => !!army.spy && army.spy.how !== "true" && army.spy.foe < army.foe;
export const whatWeBelieved = () => fill(WE_BELIEVED, names());

// How somebody at court loses their place belongs to src/rules/characters.js, which puts itself here.
let punish;
export const spiesArePunishedBy = (how) => {
  punish = how;
};

export function spyAnswersForIt(army) {
  if (!wasMisled(army) || army.spy.n !== nameOfPost("eyes")) {
    return;
  }
  const { how, n } = army.spy;
  const { open, asks, search, kill, killSub, exile, keep } = AFTER_DEFEAT;
  const send = (fate) => () => {
    if (fate === "execute") {
      state.spymastersKilled = (state.spymastersKilled || 0) + 1;
    }
    comeBackSurely("what-the-spy-was", [1, 3], { how, old: formerly(n) });
    return punish(fate, how === "lied");
  };
  const fates = [
    { t: kill, sub: killSub, f: send("execute") },
    { t: exile, f: send("exile") },
    { t: keep.t, f: () => ({ mood: "calm", text: keep.text }) },
  ];
  queueScene(
    withQuestions({
      who: "eyes",
      mood: how === "lied" ? "calm" : "hurt",
      text: open,
      asks: Object.values(asks).map((ask) => ({
        t: ask.t,
        mood: how === "lied" ? "calm" : "hurt",
        text: ask[how],
      })),
      opts: [
        fates[0],
        {
          t: search.t,
          f: () => {
            const found = random() < (how === "lied" ? LETTERS_FOUND : 0.15);
            return {
              who: "vizier",
              mood: found ? "afraid" : "calm",
              text: fill(found ? search.found : search.nothing, names()),
              opts: fates.map((option) => ({ ...option, f: () => ({ who: "eyes", ...option.f() }) })),
            };
          },
        },
        ...fates.slice(1),
      ],
    }),
  );
}

onLater({
  "what-the-spy-was"({ how, old }) {
    const { asks, enough, tell } = WHAT_HE_WAS;
    const say = (text) => fill(text, { old });
    return withQuestions({
      who: "eyes",
      mood: "calm",
      text: say(WHAT_HE_WAS[how]),
      asks: [{ t: asks.t, mood: "calm", text: say(asks[how]) }],
      opts: [
        { t: enough.t, f: () => ({ mood: "calm", text: enough.text }) },
        {
          t: tell.t,
          unlike: "very guarded",
          f: () => {
            doDeed("You told the court that you might have punished the wrong person", {
              truth: 3,
              justice: 1,
            });
            return { mood: "hurt", text: tell.text };
          },
        },
      ],
    });
  },
});
