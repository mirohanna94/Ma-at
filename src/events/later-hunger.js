// Who comes back about the hungry year, two to four months after the pharaoh shared out what was missing, and again later.
import { shiftLoyalty } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, newGuest, onLater } from "../rules/later.js";
import { cheerEveryone } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { LATER } from "../text/hunger.js";
import { ask, enough } from "./asking.js";

const has = (goods, amount) => () => state[goods] >= amount;
const spend = (goods, amount) => (state[goods] = Math.max(0, state[goods] - amount));

const villager = ({ shared }) => {
  const guest = newGuest("From a village that went hungry", { f: 1 });
  return {
    who: guest,
    mood: "hurt",
    text: shared ? LATER.villagesShared : LATER.villagesAlone,
    opts: [
      shared
        ? ask(
            "It was true. We ate onions here until the harvest.",
            "Then I’ll tell my mother so. She said that it couldn’t be, because nobody who had bread would go without it on purpose, and he said that this was the difference between you and other people. They argued about it nearly until the end.",
            {
              mood: "calm",
              does: () => doDeed("You told a village the truth about the hungry year", { truth: 1 }),
            },
          )
        : ask(
            "I chose you. Nobody else did.",
            "I’d thought that you would say it was the river. Everybody at home says that it was the river, because it’s easier to go on living next to. I don’t forgive you for it, Pharaoh, but I’m glad that I came.",
            {
              mood: "hurt",
              does: () => doDeed("You told a village that you had chosen them", { truth: 2, justice: 1 }),
              unlike: "very guarded",
            },
          ),
      ask(
        "Take seed home with you, enough for the whole village.",
        "We ate our seed in the last month, Pharaoh, and nobody has wanted to say so out loud. I don’t know how to thank you for it, because I’d made up my mind on the road that I wouldn’t thank you for anything.",
        {
          sub: "Costs 3 grain",
          ok: has("grain", 3),
          mood: "calm",
          does: () => {
            spend("grain", 3);
            doDeed("You gave seed to a village that had lost its people", { bread: 1, mercy: 1 });
            comeBackLater("hungry-year-seed", [7, 9], { guest });
          },
        },
      ),
      ask(
        "It was the river, and not anybody’s choice.",
        "The river didn’t come to our door with a list, Pharaoh. It was a man with a basket who did, and he was very polite. I won’t take up any more of your day.",
        {
          mood: "angry",
          does: () => doDeed("You blamed the river for the hungry year", { truth: -2, justice: -1 }),
          unlike: "open",
        },
      ),
    ],
  };
};

const priest = () => ({
  who: "priest",
  mood: "hurt",
  text: LATER.gods,
  opts: [
    ask(
      "Fill his table again, and let everybody see it carried in.",
      "We’ll take it round by the river gate, Pharaoh, so that it passes the most people. I’ll put the first loaf down myself, and I’ll tell him that it’s late, and that it isn’t the baker’s fault.",
      {
        sub: "Costs 5 grain",
        ok: has("grain", 5),
        mood: "pleased",
        does: () => {
          spend("grain", 5);
          shiftLoyalty("priests", 7);
          doDeed("You filled the god’s table again after the hungry year", { gods: 2 });
        },
        unlike: "very doubting",
      },
    ),
    ask(
      "I have asked it too, on most nights.",
      "Have you, Pharaoh? I wouldn’t have thought it. I’ve asked it every morning for forty years, if I’m honest, and I’ve gone in all the same. I believe that the going in may be the part that matters.",
      { mood: "calm", does: () => shiftLoyalty("priests", 4) },
    ),
    ask(
      "People ate because his table was empty. Tell them that.",
      "I could tell them that. Some of them will even think it was generous of him. But you should know that I didn’t hear him offer it, Pharaoh, and I was standing next to him.",
      {
        mood: "angry",
        does: () => doDeed("You said that the god’s bread was better eaten", { gods: -1, bread: 1 }),
        unlike: "very devout",
      },
    ),
  ],
});

const commander = () => ({
  who: "general",
  mood: "calm",
  text: LATER.soldiers,
  opts: [
    ask(
      "They came back. Give them something to eat and put them back in their row.",
      "I hoped that you’d say it, Pharaoh, because one of them is the best archer that I have, and I’d already told the cook to put more in the pot. The other two won’t come now, I think. They’ll be ashamed, and it’ll keep them away for longer than a beating would.",
      {
        mood: "pleased",
        does: () => doDeed("You took back the soldiers who had gone home hungry", { mercy: 2, soldiers: 1 }),
        unlike: "very harsh",
      },
    ),
    ask(
      "The ones who stayed were hungry too. What do they want done?",
      "I asked them that, Pharaoh. They want the nine to dig the new latrines, all of them, by themselves, and after that they don’t want to hear about it again. I thought that it was wiser than anything I’d have come up with.",
      { mood: "calm", does: () => shiftLoyalty("army", 6) },
    ),
    ask(
      "Beat them. A soldier doesn’t go home because he’s hungry.",
      "As you order, Pharaoh. I’ll see to it that it’s done quickly. I ought to tell you that the men will be looking at how fat the officer is who does it.",
      {
        mood: "angry",
        does: () => {
          shiftLoyalty("army", -5);
          doDeed("You had hungry soldiers beaten", { mercy: -2, old: 1 });
        },
        unlike: "very gentle",
      },
    ),
  ],
});

const market = () => ({
  who: "vizier",
  mood: "pleased",
  text: LATER.palace,
  opts: [
    ask(
      "Have I got any thinner?",
      "I told her that I wasn’t able to say, Pharaoh, and she said that this meant no. She’s given me a string of onions for you, and she won’t be paid for it.",
      { mood: "pleased", does: () => cheerEveryone(1) },
    ),
    ask(
      "Buy every onion that she has, and send them to the villages.",
      "She’ll have to borrow her brother’s donkey to bring them all in. I’ll tell her what they’re for, because she’ll want to put the good ones on top.",
      {
        sub: "Costs 1 gold",
        ok: has("gold", 1),
        mood: "pleased",
        does: () => {
          spend("gold", 1);
          doDeed("You sent the pharaoh’s dinner to the villages", { bread: 1, justice: 1 });
        },
      },
    ),
    enough("Let them laugh. They’ve had little enough to laugh at."),
  ],
});

const SCENES = { villages: villager, gods: priest, soldiers: commander, palace: market };

onLater({
  "hungry-year": (facts) => SCENES[facts.worst](facts),
  "hungry-year-seed": ({ guest }) => ({
    who: guest,
    mood: "pleased",
    text: LATER.seed,
    opts: [
      ask(
        "Sit down and eat it with me.",
        "I’m not allowed to, am I? Well, if you’re the one who says so. It’s a bit burned underneath. She’ll ask me whether you noticed, Pharaoh, and I’m going to have to tell her that you did.",
        {
          mood: "pleased",
          does: () => doDeed("You shared the first loaf with a hungry village", { bread: 1, kin: 1 }),
        },
      ),
      ask(
        "What was your father’s name?",
        "Nobody has asked me that since the scribe did, Pharaoh, and he was only making a list. It was Ankhu. He’d have liked this bread, and he’d have told you that it wanted salt.",
        { mood: "calm", does: () => cheerEveryone(1) },
      ),
    ],
  }),
});
