// More events, mostly at court. They join the same draw as events.js.
import { clamp } from "../lib/maths.js";
import { note, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { addLove, answer, writeInBook } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { cheerEveryone, clearHeir } from "../rules/moods.js";
import { pick, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { godOf } from "../rules/temples.js";
import { fitWorkers } from "../rules/work.js";
import { CITIES } from "../text/cities.js";

export const MORE_EVENTS = [
  {
    id: "stay",
    w: 2,
    max: 1,
    ok: () => state.season === 0 && state.year > 1,
    run: () => ({
      who: "governor",
      mood: "calm",
      text: "The harvest workers from the coast were supposed to go home, great lord. Some of them haven’t. There’s a woman who’s opened a bakery. It’s very good. That’s the difficulty.",
      opts: [
        {
          t: "Let them stay.",
          sub: "Brings 100 people",
          f: () => {
            state.people++;
            fitWorkers();
            state.host += 0.5;
            doDeed("You let the harvest workers stay", { mercy: 1, bread: 1, old: -1 });
            return answer("pleased", "I’ll tell her. She does a thing with figs.");
          },
        },
        {
          t: "They can come back next harvest, like everyone else.",
          f: () => {
            state.host -= 0.2;
            return answer("calm", "I’ll buy a few extra loaves first.");
          },
        },
        {
          t: "Send them off without their pay.",
          sub: "Brings 5 grain",
          f: () => {
            state.grain += 5;
            state.host -= 1.2;
            recordDeed("greed");
            doDeed("You sent the harvest workers off without their pay", {
              justice: -2,
              mercy: -1,
              wealth: 1,
            });
            return answer("hurt", "They’ll tell everyone they know, great lord. They know the whole coast.");
          },
        },
      ],
    }),
  },
  {
    id: "beer",
    w: 2,
    max: 1,
    ok: () => state.at.ovens < 1 && state.at.site + state.at.quarry > 2,
    run: () => ({
      who: "folk",
      mood: "angry",
      text: "We’re not pulling. We sat down behind the temple and we’re not getting up. A man’s day is ten loaves and a third of a jar of beer. We’ve had the loaves. Where’s the jar?",
      opts: [
        {
          t: "You’ll have it by tonight.",
          sub: "Costs 5 grain",
          f: () => {
            state.grain = Math.max(0, state.grain - 5);
            doDeed("You got the builders their beer the same night", { bread: 2, justice: 1 });
            return answer("pleased", "Then we’ll pull by tomorrow. Not tonight. Tonight we’re busy.");
          },
        },
        {
          t: "Give them wine.",
          sub: "Costs 2 wine",
          ok: () => state.wine >= 2,
          f: () => {
            state.wine -= 2;
            doDeed(
              "You gave the builders the palace wine",
              { bread: 2, justice: 1, old: -1 },
              { to: { folk: 3 } },
            );
            return answer("pleased", "Wine? What’s it like? Is it like beer?");
          },
        },
        {
          t: "Back to work.",
          f: () => {
            doDeed("You sent thirsty men back to the ropes", { bread: -1, justice: -2, wealth: 1 });
            if (state.site) {
              state.site.p = Math.max(0, state.site.p - 2);
            }
            return answer("angry", "Make us.");
          },
        },
      ],
    }),
  },
  {
    id: "bull",
    w: 1.3,
    max: 1,
    ok: () => 1,
    run: () => ({
      who: "priest",
      mood: "afraid",
      text: "The Apis bull is dead at Memphis, Pharaoh. The god lived in him. Now the god’s in some calf, somewhere, and we need to find it before somebody eats it.",
      opts: [
        {
          t: "Search every farm. Bury the old one like a pharaoh.",
          sub: "Costs 2 gold",
          ok: () => state.gold >= 2,
          f: () => {
            state.gold -= 2;
            state.cities[1].god = clamp(state.cities[1].god + 28, 0, 100);
            doDeed("You found the new Apis bull and buried the old one like a pharaoh", { gods: 2 });
            return answer(
              "pleased",
              "We found him. He’s got the white mark on his head. He kicked the high priest of Ptah, and everyone wept.",
            );
          },
        },
        {
          t: "Any black calf will do.",
          f: () => {
            state.cities[1].god = clamp(state.cities[1].god - 22, 0, 100);
            recordDeed("lie");
            doDeed(
              "You found the new Apis bull",
              { gods: 1 },
              {
                lie: {
                  witnesses: ["priests"],
                  tags: { truth: -2, gods: -2 },
                  found: "Found out that the Apis bull was a calf with paint on it",
                },
              },
            );
            return answer("hurt", "One of them had a spot, more or less. We painted the rest.");
          },
        },
      ].filter((item) => !item.ok || item.ok()),
    }),
  },
  {
    id: "dark",
    w: 1.1,
    max: 1,
    ok: () => 1,
    run: () => ({
      who: "vizier",
      mood: "afraid",
      text: "The sun went out, Pharaoh. In the middle of the day. It came back, but everyone saw it go. The birds went to bed. They’re all in the square, and they’re looking at your window.",
      opts: [
        {
          t: "Go out and stand with them until it’s over.",
          f: () => {
            doDeed(
              "You stood with everyone when the sun went out",
              { justice: 2, old: -1 },
              { to: { folk: 3 } },
            );
            return answer(
              "pleased",
              "You didn’t say anything. That was what did it, I think. You just looked up, the same as they did.",
            );
          },
        },
        {
          t: "Tell them that I ordered it, and I ordered it back.",
          f: () => {
            recordDeed("lie");
            const honest = random() < 0.6;
            cheerEveryone(honest ? 4 : -6);
            return answer(
              honest ? "calm" : "afraid",
              honest
                ? "They believed it. I almost did."
                : "An old woman asked if you could order it to rain, then. People laughed. That’s not good.",
            );
          },
        },
        {
          t: "Ask the priests what it means.",
          f: () => {
            doDeed("You asked the priests about the dark sun", { gods: 1, old: 1 });
            state.cities.forEach((city) => (city.god = clamp(city.god - 4, 0, 100)));
            return answer(
              "calm",
              "They say it means larger offerings. It has never once meant smaller ones.",
            );
          },
        },
      ],
    }),
  },
  {
    id: "ghost",
    w: 1.1,
    max: 1,
    ok: () => state.reign > 1 && !state.cities[0].dead,
    run: () => ({
      who: "vizier",
      mood: "afraid",
      text: "There’s a man at Bubastis who says he’s your brother, Pharaoh. Your dead one. He knows the name of your nurse’s dog. Nimlot has given him a horse and a room.",
      opts: [
        {
          t: "Bring him here. I want to look at him.",
          f: () => {
            if (random() < 0.25) {
              cheerEveryone(3);
              shiftLoyalty("family", 8);
              state.kin.push({
                id: "g" + state.turn,
                n: "Iuput",
                f: false,
                age: 30,
                rel: "brother",
                city: null,
              });
              return answer(
                "hurt",
                "He laughed the way your father laughed, Pharaoh. The queen had to sit down. I think you had better give him something to do.",
              );
            }
            recordDeed("mercy", 1);
            return answer(
              "calm",
              "He’s a rope seller from Sais. He had the dog’s name from the nurse’s cousin. He cried. You gave him a plate of goose. I didn’t write that down.",
            );
          },
        },
        {
          t: "My brother’s dead. Deal with it.",
          f: () => {
            recordDeed("kill");
            shiftLoyalty("gov", -4);
            return answer("hurt", "It was dealt with. He kept saying the dog’s name.");
          },
        },
        {
          t: "Tell Nimlot to send the horse back.",
          f: () => {
            state.cities[0].bond = clamp(state.cities[0].bond - 10, 0, 100);
            return answer("pleased", "Nimlot says the horse was a gift, and that it doesn’t want to leave.");
          },
        },
      ],
    }),
  },
  {
    id: "princess",
    w: 1.3,
    max: 1,
    ok: () => 1,
    run: () => {
      const child = state.kids.find(
        (child2) => child2.f && child2.at === "home" && child2.age >= 14 && !child2.spouse,
      );
      return {
        who: "trader",
        mood: "calm",
        text:
          "I’ve got a letter from the king of Babylon’s cousin. He’d like one of your " +
          (child
            ? "daughters. He says he’ll send gold for " + child.n + ", and he spelled it right"
            : "nieces") +
          ". I should say that no pharaoh of Egypt’s ever done that. The other way round, yes.",
        opts: [
          {
            t: "No daughter of Egypt is given to anyone.",
            f: () => {
              shiftLoyalty("family", 8);
              cheerEveryone(1);
              return answer(
                "pleased",
                "That’s the exact answer your great-great-grandfather sent. They’ve still got it. They showed it to me.",
              );
            },
          },
          ...(child
            ? [
                {
                  t: "Ask " + child.n + " if she’d like to go.",
                  f: () => {
                    if (child.tr[0] <= 1 && random() < 0.6) {
                      child.at = "wed";
                      child.spouse = {
                        n: "the king of Babylon’s cousin",
                      };
                      clearHeir(child);
                      state.gold += 7;
                      writeInBook(
                        child,
                        "Married abroad. Her own choice.",
                        "Married abroad, her own choice. She sent me a pen made of something I can’t identify.",
                      );
                      note(child.n + " sailed for Babylon.", "odd");
                      return {
                        who: "kid" + state.kids.indexOf(child),
                        mood: "pleased",
                        text: "Babylon? With the walls? ... Has anyone from here ever seen it? Then yes. Yes. Can I take the cat?",
                      };
                    }
                    addLove(child, 9);
                    return {
                      who: "kid" + state.kids.indexOf(child),
                      mood: "calm",
                      text: "No, thank you. But nobody else would’ve asked me.",
                    };
                  },
                },
              ]
            : []),
          {
            t: "Send a serving girl in a good dress.",
            sub: "Brings 4 gold",
            f: () => {
              state.gold += 4;
              recordDeed("lie");
              return answer("pleased", "She’ll be better at it than a princess. She can count.");
            },
          },
        ],
      };
    },
  },
  {
    id: "poet",
    w: 1.3,
    max: 1,
    ok: () => 1,
    run: () => ({
      who: "scribe",
      mood: "pleased",
      text: "There’s a new poem going round the beer houses. It’s about a mouse who’s pharaoh of the cats. The mouse has your walk. I’m told that it’s very funny. I mean, I’m told that it’s treason.",
      opts: [
        {
          t: "Bring him here and have him read it to me.",
          f: () => {
            doDeed(
              "You laughed at the poem about the mouse",
              { mercy: 2, justice: 1, old: -1 },
              { to: { folk: 2 } },
            );
            return answer(
              "pleased",
              "He read it with his eyes closed. When you laughed at the cheese part, he opened one of them.",
            );
          },
        },
        {
          t: "Find him, and break his pens.",
          f: () => {
            doDeed("You broke a poet’s pens", { mercy: -2, justice: -2 });
            recordDeed("scorn");
            return answer("hurt", "It’s done. There’s a second poem now. The mouse is smaller in this one.");
          },
        },
        {
          t: "I haven’t heard any poem.",
          f: () => answer("calm", "What poem?"),
        },
      ],
    }),
  },
  {
    id: "mineF",
    w: 3,
    max: 2,
    ok: () => state.at.mine > 0,
    run: () => ({
      who: "folk",
      mood: "afraid",
      text: "The roof came down on the fourth gallery. There are eleven men behind it. You can hear them knocking. The overseer says that the gold’s in the fifth gallery, and he wants to know which one to dig.",
      opts: [
        {
          t: "Dig for the men.",
          sub: "No gold from the mine this season",
          f: () => {
            state.nomine = 1;
            doDeed("You dug for the men and not for the gold", { mercy: 3, justice: 2, wealth: -1 });
            recordDeed("dug", 1);
            return answer(
              "pleased",
              "Nine. We got nine. They’d been singing to work out who was still there.",
            );
          },
        },
        {
          t: "Dig for the gold.",
          sub: "Brings 3 gold",
          f: () => {
            state.gold += 3;
            doDeed(
              "You dug for the gold while the men were still knocking",
              { mercy: -3, justice: -2, wealth: 1 },
              { to: { folk: -3 } },
            );
            recordDeed("gold");
            return answer("hurt", "The knocking stopped on the second day.");
          },
        },
      ],
    }),
  },
  {
    id: "wineB",
    w: 1.4,
    max: 1,
    ok: () => state.wine >= 3 && state.king.wine !== "hate" && state.king.wine !== "sober",
    run: () => ({
      who: "queen",
      wall: "vineyard-fresh",
      mood: "pleased",
      text: "There are jars down there with your grandfather’s name on them, and nobody’s allowed to touch them. I’d like to touch them. The whole city could touch them. When did anyone last dance here?",
      opts: [
        {
          t: "Open them. Open all of it.",
          sub: "Costs 3 wine",
          ok: () => state.wine >= 3,
          f: () => {
            state.wine -= 3;
            state.king.cups = (state.king.cups || 0) + 1;
            cheerEveryone(9);
            shiftLoyalty("family", 8);
            shiftLoyalty("gov", 4);
            return answer(
              "pleased",
              "The vizier danced. I want you to know that I saw the vizier dance, and that I’m going to keep it.",
            );
          },
        },
        {
          t: "Only for the family.",
          sub: "Costs 1 wine",
          ok: () => state.wine >= 1,
          f: () => {
            state.wine -= 1;
            shiftLoyalty("family", 10);
            return answer("pleased", "Then come here and hold the jar. It’s older than you are.");
          },
        },
        {
          t: "We’ll need them.",
          f: () => {
            shiftLoyalty("family", -4);
            return answer("hurt", "We always need them. That’s what they’re for, apparently.");
          },
        },
      ],
    }),
  },
  {
    id: "rival",
    w: 1.6,
    max: 2,
    ok: () => state.cities.some((city) => city.statue),
    run: () => {
      const cityIndex = state.cities.findIndex((city) => city.statue);
      const thirsty = state.cities
        .map((city, index) => index)
        .filter((item) => !state.cities[item].statue && !state.cities[item].dead && item !== cityIndex);
      const choice = thirsty.length ? pick(thirsty) : cityIndex;
      return {
        who: "holy" + choice,
        mood: "hurt",
        text:
          "We walked here from " +
          CITIES[choice].n +
          ", Pharaoh. We saw what you gave to " +
          godOf(cityIndex).g +
          ". It’s very shiny. " +
          godOf(choice).g +
          " has a bowl. It’s a good bowl. We only wanted to say that we noticed.",
        opts: [
          {
            t: "Then take cattle and wine home with you.",
            sub: "Costs 6 grain and 1 wine",
            ok: () => state.grain >= 6 && state.wine >= 1,
            f: () => {
              state.grain -= 6;
              state.wine--;
              state.cities[choice].god = clamp(state.cities[choice].god + 20, 0, 100);
              return answer("pleased", "We only wanted to say that we noticed. But yes. Yes, thank you.");
            },
          },
          {
            t: "I’ll come and see the bowl.",
            f: () => {
              state.cities[choice].god = clamp(state.cities[choice].god + 6, 0, 100);
              state.cities[choice].wait = 1;
              return answer("calm", "We’ll polish it.");
            },
          },
          {
            t: "The gods don’t count statues. Priests do.",
            f: () => {
              state.cities[choice].god = clamp(state.cities[choice].god - 14, 0, 100);
              shiftLoyalty("priests", -6);
              return answer("angry", "That’s true. And we’ve got very good memories.");
            },
          },
        ].filter((item) => !item.ok || item.ok()),
      };
    },
  },
  {
    id: "croc",
    w: 1.1,
    max: 1,
    ok: () => 1,
    run: () => ({
      who: "folk",
      mood: "angry",
      text: "There’s a crocodile that’s had three children and a donkey, and the temple says it’s holy, so nobody’s allowed to kill it. They’ve put a gold earring on it. My lad was called Ini.",
      opts: [
        {
          t: "Kill it, and give the earring to Ini’s mother.",
          f: () => {
            cheerEveryone(6);
            shiftLoyalty("priests", -9);
            recordDeed("heard", 1);
            return answer("hurt", "She won’t wear it. But she’ll have it.");
          },
        },
        {
          t: "Move it, alive, to a lake with a wall around it.",
          sub: "Costs 2 stone",
          ok: () => state.stone >= 2,
          f: () => {
            state.stone -= 2;
            cheerEveryone(3);
            shiftLoyalty("priests", 4);
            return answer("calm", "It took forty men and a goat. The goat’s fine, before you ask.");
          },
        },
        {
          t: "It belongs to the god.",
          f: () => {
            cheerEveryone(-6);
            shiftLoyalty("priests", 6);
            recordDeed("deaf");
            return answer("angry", "So did Ini.");
          },
        },
      ].filter((item) => !item.ok || item.ok()),
    }),
  },
  {
    id: "veteran",
    w: 1.2,
    max: 1,
    ok: () => state.reign > 1,
    run: () => ({
      who: "folk",
      mood: "calm",
      text: "I was with your father, Pharaoh. I carried him some of the way. He told me to come to the palace if I ever needed anything. I didn’t need anything until now. It’s my eyes.",
      opts: [
        {
          t: "You’ll eat here, for as long as you live.",
          f: () => {
            shiftLoyalty("army", 9);
            recordDeed("fed", 1);
            return answer("pleased", "Is it a big room? It sounds like a big room.");
          },
        },
        {
          t: "What was he like, on the road?",
          f: () => {
            shiftLoyalty("army", 4);
            shiftLoyalty("family", 5);
            return answer(
              "pleased",
              "He was frightened. He told me so. I’ve never told anyone that. He was frightened the whole way, and he walked at the front.",
            );
          },
        },
        {
          t: "Everyone carried my father.",
          f: () => {
            shiftLoyalty("army", -9);
            recordDeed("scorn");
            return answer("hurt", "I suppose we did. All right. Which way’s the door?");
          },
        },
      ],
    }),
  },
  {
    id: "regret",
    w: 1.2,
    max: 1,
    ok: () => state.kids.some((child) => child.at === "gone"),
    run: () => {
      const child = state.kids.find((child2) => child2.at === "gone");
      return {
        who: "trader",
        mood: "calm",
        text:
          "I saw somebody at Byblos, Pharaoh. On the harbour wall, eating figs. I’m not saying it was " +
          child.n +
          ". I’m saying that " +
          (child.f ? "she" : "he") +
          " asked me how your knees were.",
        opts: [
          {
            t: "Send word that the door’s open.",
            f: () => {
              if (random() < 0.45) {
                child.at = "home";
                child.love = clamp(child.love + 18, 0, 100);
                writeInBook(
                  child,
                  "Came back.",
                  "Came back. Walked in through the kitchen as if it were any other day. I had to go and stand outside for a while.",
                  "Came back. I’ll have to rewrite two pages.",
                );
                note(child.n + " has come home.", "good");
                return {
                  who: "kid" + state.kids.indexOf(child),
                  mood: "calm",
                  text: "I was only going to stay for supper.",
                };
              }
              return answer(
                "hurt",
                "I told " +
                  (child.f ? "her" : "him") +
                  ". " +
                  (child.f ? "She" : "He") +
                  " finished the figs and got on a boat. But it was a while before " +
                  (child.f ? "she" : "he") +
                  " got on.",
              );
            },
          },
          {
            t: "Give " + (child.f ? "her" : "him") + " this gold, and don’t say it’s from me.",
            sub: "Costs 2 gold",
            ok: () => state.gold >= 2,
            f: () => {
              state.gold -= 2;
              recordDeed("mercy", 1);
              return answer("pleased", "I won’t say. " + (child.f ? "She" : "He") + "’ll know, though.");
            },
          },
          {
            t: "You saw a stranger eating figs.",
            f: () => {
              shiftLoyalty("family", -5);
              return answer("calm", "I must have. There are a lot of them about.");
            },
          },
        ].filter((item) => !item.ok || item.ok()),
      };
    },
  },
  {
    id: "measure",
    w: 1.2,
    max: 1,
    ok: () => 1,
    run: () => ({
      who: "scribe",
      mood: "calm",
      text: "The bakers have been selling a loaf that’s mostly air, Pharaoh. It’s the same size and it weighs half. When I asked, they said that air’s free. People have started bringing their own scales.",
      opts: [
        {
          t: "One weight for a loaf, from Sais to Aswan. Carve it on the wall.",
          sub: "Costs 1 stone",
          ok: () => state.stone >= 1,
          f: () => {
            state.stone--;
            cheerEveryone(6);
            recordDeed("just", 1);
            return answer(
              "pleased",
              "A pharaoh’s loaf! They’re calling it that. There’s one on my desk. It’s heavy. I’m using it to hold the scrolls down.",
            );
          },
        },
        {
          t: "Weigh the bakers.",
          f: () => {
            cheerEveryone(3);
            return answer(
              "pleased",
              "They were very heavy, Pharaoh. All of them. That was rather the point, wasn’t it?",
            );
          },
        },
        {
          t: "It’s only bread.",
          f: () => {
            cheerEveryone(-5);
            recordDeed("scorn");
            return answer(
              "hurt",
              "No, Pharaoh. It’s bread and beer. It’s how everyone in this country is paid.",
            );
          },
        },
      ].filter((item) => !item.ok || item.ok()),
    }),
  },
];
