// What people from the towns that grew by themselves come to court about: a story that shows why the town needs a governor, the
// people the pharaoh can choose from, whoever was passed over, and the governor, when the pharaoh sends for them. The words are in
// governor-text.js.
import { calmAsks, fill, says } from "../guilds/scenes.js";
import { note } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, guestAgain, guestPerson, newGuest, onLater } from "../rules/later.js";
import { bringGold } from "../rules/metals.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { PASSED_OVER, STORIES, TALK, TALKS } from "./governor-text.js";
import { chooseGod, godOfTown, nameOfTownGod } from "./gods.js";
import { growingTown, wayOf } from "./store.js";
import { nameOf, NOTES } from "./text.js";

const COMES_BACK = [6, 11]; // months until somebody who was passed over is heard of
const TALKS_AGAIN = 3; // seasons
const SETTLERS = 2; // houses that come for the grain, or go when more is asked of them
const LEAVE = 2;

// What it says about the pharaoh, whoever is chosen.
const DEEDS = {
  liked: ["You gave {town} the governor its people wanted", { justice: 2, mercy: 1 }],
  yours: ["You sent one of your own people to govern {town}", { wealth: 1, justice: -1 }],
  ally: ["You gave {town} a governor its people don’t like", { wealth: 2, justice: -2 }],
  priest: ["You gave {town} to {god}’s priestess", { gods: 2 }],
};

const say = (id, words, more = {}) =>
  fill(words, { town: nameOf(id), god: godOfTown(id) ? nameOfTownGod(id) : "", ...more });

export function governorScene(id) {
  growingTown(id).god ??= chooseGod(id);
  const story = STORIES[wayOf(id)];
  const who = newGuest(say(id, story.who), { f: story.f });
  const guests = Object.fromEntries(
    Object.entries(story.people).map(([kind, { role, f = 0, old = 0, young = false }]) => [
      kind,
      newGuest(say(id, role), { f, old, young }),
    ]),
  );
  const choices = (except) =>
    Object.keys(story.people)
      .filter((kind) => kind !== except)
      .map((kind) => ({ t: say(id, story.people[kind].pick), f: () => hear(kind) }));
  const hear = (kind) => {
    const words = story.people[kind];
    return withQuestions(
      says(
        guests[kind],
        "calm",
        say(id, (godOfTown(id)?.name !== "hathor" && words.otherGod) || words.text),
        [
          { t: TALK.choose, f: () => choose(id, kind, guests) },
          { t: TALK.hearAnother, f: () => says(who, "calm", say(id, story.text), choices(kind)) },
        ],
        calmAsks([{ t: words.ask.t, text: say(id, words.ask.text) }]),
      ),
    );
  };
  return withQuestions(
    says(
      who,
      story.mood,
      say(id, story.text),
      choices(),
      calmAsks(story.asks.map(({ t, text }) => ({ t, text: say(id, text) }))),
    ),
  );
}

function choose(id, kind, guests) {
  const town = growingTown(id);
  const person = { ...guestPerson(guests[kind]) };
  town.governor = {
    kind,
    since: state.turn,
    reign: state.reign,
    person: { ...person, r: `Governor of ${nameOf(id)}` },
  };
  const [did, tags] = DEEDS[kind];
  doDeed(say(id, did), tags);
  note(fill(NOTES.chosen, { name: person.n, town: nameOf(id) }), "good");
  comeBackLater("growing-town-passed-over", COMES_BACK, {
    town: id,
    liked: kind === "liked" ? 0 : 1,
    guest: guests[kind === "liked" ? "ally" : "liked"],
  });
  return says(guests[kind], "pleased", say(id, STORIES[wayOf(id)].people[kind].yes));
}

function passedOver({ town: id, liked, guest }) {
  const town = growingTown(id);
  if (!town?.size || !town.governor || !guestPerson(guest)) {
    return null;
  }
  const words = PASSED_OVER[liked ? wayOf(id) : "ally"];
  const line = (text) => say(id, text, { name: town.governor.person.n });
  const answer = (kind, mood, act) => ({
    t: words[kind].t,
    f: () => {
      act();
      return says(guest, mood, line(words[kind].text));
    },
  });
  return says(guest, liked ? "hurt" : "calm", line(words.text), [
    answer("stay", "pleased", () => {
      town.size += liked ? 1 : 0;
      doDeed(say(id, liked ? "You listened to the people of {town}" : "You left {town} its feasts"), {
        justice: 1,
        mercy: 1,
      });
    }),
    answer("go", liked ? "hurt" : "calm", () => {
      town.size = Math.max(1, town.size - LEAVE);
      if (!liked) {
        bringGold(1);
      }
      doDeed(say(id, liked ? "You sent away the one {town} trusted" : "You had {town} counted in secret"), {
        justice: -1,
        wealth: 1,
      });
    }),
  ]);
}

onLater({ "growing-town-passed-over": passedOver });

const MORE_FROM = {
  grain: () => (state.grain += 6),
  gold: () => bringGold(2),
  acacia: () => (state.acacia = (state.acacia || 0) + 4),
};
/** When the pharaoh sends for the governor, from the town's window. */
export function governorTalks(id) {
  const town = growingTown(id);
  const who = guestAgain(town.governor.person);
  if (state.turn - (town.spoke ?? -TALKS_AGAIN) < TALKS_AGAIN) {
    return says(who, "calm", TALK.again, [{ t: TALK.againAnswer, f: () => null }]);
  }
  const words = TALKS[wayOf(id)];
  const thing = { canal: "grain", wood: "acacia" }[wayOf(id)] ?? "gold";
  const settle = (act, mood, text) => () => {
    town.spoke = state.turn;
    act();
    return says(who, mood, text);
  };
  return withQuestions(
    says(
      who,
      "calm",
      say(id, words.text),
      [
        {
          t: TALK.grain,
          sub: TALK.grainSub,
          ok: () => state.grain >= 4,
          f: settle(
            () => {
              state.grain -= 4;
              town.size += SETTLERS;
              town.most = Math.max(town.most, town.size);
              doDeed(say(id, "You sent grain to {town}"), { bread: 1 });
            },
            "pleased",
            TALK.grainAnswer,
          ),
        },
        {
          t: TALK.more,
          sub: TALK.moreSub[thing],
          f: settle(
            () => {
              MORE_FROM[thing]();
              town.size = Math.max(1, town.size - LEAVE);
              doDeed(say(id, "You took more from {town}"), { wealth: 1, mercy: -1 });
            },
            "hurt",
            TALK.moreAnswer,
          ),
        },
        { t: TALK.enough, f: settle(() => {}, "pleased", TALK.enoughAnswer) },
      ],
      calmAsks([words.ask]),
    ),
  );
}
