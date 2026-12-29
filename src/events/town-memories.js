// In the back streets of a city, after dark: what somebody there can't forget about the pharaoh, who is sitting next to them.
import { addTrust } from "../rules/cities.js";
import { easeMemory, memoriesOf, memoryText } from "../rules/city-moods.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, newGuest, onLater } from "../rules/later.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { LATER_CLOAK, STREET_TALK } from "../text/city-moods.js";
import { ask } from "./asking.js";

const LISTENS = 28; // how well a city has to think of the pharaoh for people to stay in the room

// Their answer to “And what do you think of the pharaoh yourself?”, or null if nothing in particular is on their mind.
export function whatTheyRemember(cityIndex) {
  const city = state.cities[cityIndex];
  const [memory] = memoriesOf(city);
  if (!memory) {
    return null;
  }
  const text = memoryText(memory, "says");
  if (memory.liked) {
    return { mood: "pleased", text };
  }
  const leave = { t: STREET_TALK.nothing, f: () => null };
  const last =
    memory.reign !== state.reign
      ? [ask(STREET_TALK.before, STREET_TALK.beforeAnswer)]
      : city.unmasked === state.reign
        ? []
        : [
            {
              t: STREET_TALK.cloak,
              sub: STREET_TALK.cloakSub,
              f: () => takeOffTheCloak(cityIndex, memory.key),
            },
          ];
  return {
    mood: "hurt",
    text,
    opts: [
      ask(STREET_TALK.should, memoryText(memory, "should"), { mood: "hurt", opts: [...last, leave] }),
      ...last,
      leave,
    ],
  };
}

function takeOffTheCloak(cityIndex, key) {
  const city = state.cities[cityIndex];
  const how = city.you >= LISTENS ? "heard" : "angry";
  city.unmasked = state.reign;
  easeMemory(cityIndex, key);
  addTrust(city, how === "heard" ? 8 : 2);
  doDeed(`You sat in a back street of ${CITIES[cityIndex].n} and owned up to what you had done`, {
    truth: 2,
  });
  if (how === "heard") {
    comeBackLater("cloak-heard", [2, 5], { city: cityIndex });
  } else {
    comeBackLater("cloak-angry", [2, 5], { city: cityIndex });
  }
  return { mood: how === "heard" ? "calm" : "angry", text: STREET_TALK[how] };
}

const comesToCourt = (how) => (facts) => {
  const place = state.cities[facts.city];
  if (place.dead || place.held) {
    return null;
  }
  const fill = (text) => text.replaceAll("{city}", CITIES[facts.city].n);
  const { open, first, firstAnswer, second, secondAnswer } = LATER_CLOAK[how];
  return {
    who: newGuest(fill(LATER_CLOAK.role), { f: 1 }),
    mood: "calm",
    text: fill(open),
    opts: [
      ask(first, firstAnswer, { does: () => addTrust(place, 6) }),
      ask(second, secondAnswer, { does: () => addTrust(place, 3) }),
    ],
  };
};

onLater({
  "cloak-heard": comesToCourt("heard"),
  "cloak-angry": comesToCourt("angry"),
});
