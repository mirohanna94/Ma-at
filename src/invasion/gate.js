// Is somebody going to open the gate? A frightened woman has seen something, and it can mean two things.
import { newNoble } from "../rules/characters.js";
import { addBond } from "../rules/cities.js";
import { remembers } from "../rules/city-moods.js";
import { note, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { comeBackLater, guestPerson, newGuest } from "../rules/later.js";
import { random } from "../rules/random.js";
import { slidersOfNoble } from "../rules/feelings.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { enemyName, fill, march } from "./enemies.js";
import { JUDGE_THE_LEADER, JUDGE_THE_NEWS, LEADER_SPEAKS, SENU_LOOKED, WITNESS } from "./gate-text.js";
import { asked, byNature, order, queueMarch, speak } from "./scene.js";

const truth = () => (march().inside ? "guilty" : "innocent");
const cityOfMarch = () => state.cities[march().city];

// The same woman each time, even if she had already gone home.
function theBaker() {
  const guest = newGuest(fill("Bakes for the leader of {city}"), { f: 1 });
  march().baker = Object.assign(guestPerson(guest), march().baker);
  return guest;
}

// What the woman from the bakehouse will need to know when she comes back.
function witnessReturns(guest) {
  const { noble } = cityOfMarch();
  comeBackLater("she-told-you-of-the-supper", [2, 4], {
    guest,
    guilty: march().inside ? 1 : 0,
    leader2: noble.n,
    he2: noble.f ? "she" : "he",
    city: CITIES[march().city].n,
  });
}

function judgements(guest) {
  const { trust, keep, punish } = JUDGE_THE_LEADER;
  const guilty = march().inside;
  const mood = guilty ? "calm" : "hurt";
  const about = () => ({
    place: march().city,
    city: CITIES[march().city].n,
    leader2: cityOfMarch().noble.n,
    foe: enemyName(),
  });
  return [
    order(trust, () => {
      // Being believed is more than some of them can carry.
      const ashamed = guilty && random() < 0.35;
      if (ashamed) {
        march().inside = 0;
      }
      if (!guilty) {
        march().brave = 1;
        recordDeed("heard", 1);
      }
      addBond(cityOfMarch(), 12);
      return {
        mood: "pleased",
        text: fill(ashamed ? trust.ashamed : guilty ? trust.guilty : trust.innocent),
      };
    }),
    order(
      keep,
      () => {
        witnessReturns(guest);
        march().secured = 1;
        addBond(cityOfMarch(), guilty ? -6 : -15);
        if (!guilty) {
          comeBackLater("the-leader-you-doubted", [3, 5], about());
        }
      },
      { says: keep[truth()], mood },
    ),
    order(
      punish,
      () => {
        const text = fill(punish[truth()]);
        const name = cityOfMarch().noble.n;
        witnessReturns(guest);
        march().secured = 1;
        recordDeed(guilty ? "just" : "false", guilty ? 1 : 0);
        shiftLoyalty("gov", guilty ? -2 : -8);
        note(name + " no longer leads " + CITIES[march().city].n + ".", guilty ? "" : "bad");
        newNoble(march().city);
        cityOfMarch().you = Math.max(0, cityOfMarch().you - (guilty ? 0 : 10));
        if (!guilty) {
          remembers(march().city, "leaderPunished", 0);
        }
        return { mood, text, who: "eyes", ...lastWords(name, text) };
      },
      { mood },
    ),
  ];
}

// The old leader has already been replaced when this is read, so somebody else reports what was said.
const lastWords = (name, text) => ({
  text: name + " only said one thing, Pharaoh, on the way out. “" + text + "”",
});

function askTheLeader(guest) {
  const noble = { ...cityOfMarch().noble, tr: slidersOfNoble(march().city) };
  const words = LEADER_SPEAKS[truth()];
  const text = byNature(noble, words);
  const denies = text === words.any;
  const { hot, who } = LEADER_SPEAKS;
  return speak(
    "noble" + march().city,
    text === words.brave ? "angry" : text === words.timid ? "afraid" : "calm",
    text,
    {
      asks: march().inside && !denies ? [] : [asked(hot, hot[truth()]), asked(who, who[truth()])],
      opts: judgements(guest),
    },
  );
}

export function somebodySawASupper() {
  const guest = theBaker();
  march().rumour = 0;
  const { call, look, guard, leave } = JUDGE_THE_NEWS;
  queueMarch(
    speak(guest, "afraid", WITNESS.open, {
      asks: [
        asked(WITNESS.why, WITNESS.why.text, { mood: "afraid" }),
        asked(WITNESS.what, WITNESS.what[truth()]),
      ],
      opts: [
        order(call, () => askTheLeader(guest)),
        order(look, () => void (march().look = 1)),
        order(
          guard,
          () => {
            state.gold -= 1;
            march().secured = 1;
            addBond(cityOfMarch(), -6);
            witnessReturns(guest);
          },
          { ok: () => state.gold >= 1 },
        ),
        order(leave, null, { mood: "hurt" }),
      ],
    }),
  );
}

export function senuHasLooked() {
  march().look = 0;
  const guilty = march().inside;
  const guest = theBaker();
  queueMarch(
    speak("eyes", guilty ? "hurt" : "calm", SENU_LOOKED[truth()], {
      opts: guilty
        ? [
            { t: fill("Bring {him} here."), f: () => askTheLeader(guest) },
            {
              t: "Cut the rope, and leave it hanging there cut.",
              f: () => {
                march().inside = 0;
                addBond(cityOfMarch(), -4);
                return {
                  mood: "pleased",
                  text: "I’ll do it tonight, Pharaoh. Somebody is going to put up a hand for that rope in the dark, and have a very long time to think about who else has been in the room.",
                };
              },
            },
          ]
        : [
            {
              t: "Send a chair, and tell nobody.",
              sub: "Costs 1 gold",
              ok: () => state.gold >= 1,
              f: () => {
                state.gold -= 1;
                march().brave = 1;
                addBond(cityOfMarch(), 14);
                return {
                  mood: "pleased",
                  text: "I’ll send a good one, Pharaoh, with arms. There won’t be a letter with it. I think that it will be understood.",
                };
              },
            },
            { t: "Good. Then leave it alone.", f: () => null },
          ],
    }),
  );
}
