// More events, mostly at court. They join the same draw as events.js.
import { ask, enough } from "./asking.js";
import { hearLater } from "./hear-later.js";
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
      text: "The harvest workers from the coast were supposed to go home when the grain was in, great lord, and about a hundred of them haven’t gone. They’ve been mending an old street that nobody was using. One of the women has opened a bakery there. I went to tell her to leave, and I came away with four loaves, and I haven’t been back.",
      opts: [
        {
          t: "Let them stay.",
          sub: "Brings 100 people",
          f: () => {
            state.people++;
            fitWorkers();
            state.host += 0.5;
            doDeed("You let the harvest workers stay", { mercy: 1, bread: 1, old: -1 });
            hearLater("stay-bakery", [1, 3]);
            return answer(
              "pleased",
              "I’ll go and tell her myself, great lord. She’d packed everything already, and I noticed that she’d left the oven until last, and that it was still warm.",
              {
                opts: [
                  ask(
                    "What will the people in the next street say?",
                    "Some of them have been to see me already, great lord. They say that foreigners will take the work. I asked them which work, and they said that they’d have to think about it. They were eating at the time.",
                    {
                      opts: [
                        ask(
                          "Then let the newcomers mend the canal for all of them.",
                          "That would do more than any speech of mine, great lord. It’s hard to go on hating somebody who’s standing up to the waist in your ditch.",
                          { mood: "pleased", does: () => (state.dyke = clamp(state.dyke + 0.05, 0, 1)) },
                        ),
                        enough("They’ll get used to each other."),
                      ],
                    },
                  ),
                  enough("Bring me one of the loaves."),
                ],
              },
            );
          },
        },
        {
          t: "They can come back next harvest, like everyone else.",
          f: () => {
            state.host -= 0.2;
            return answer(
              "calm",
              "I’ll see that they’re paid, great lord, and I’ll find them a boat. They did ask me whether it was because of something that they’d done, and I’d like to be able to tell them that it wasn’t. I’ll buy as many loaves as I can carry first.",
            );
          },
        },
        {
          t: "Send them off without their pay.",
          unlike: "very generous",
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
            hearLater("stay-unpaid", [8, 11]);
            return answer(
              "hurt",
              "I’ll do it, great lord, but they worked for that, and they were good at it. They’ll go home and tell everybody what happened to them here, and they’ve cousins in every harbour from here to Byblos. I don’t know whom we’ll ask next year.",
            );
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
      text: "We’ve stopped work, Pharaoh, and we’ve all sat down behind the temple, and I’ve been sent to tell you why. A man is owed ten loaves and a third of a jar of beer for his day. We’ve had the loaves. But there’s been no beer for eighteen days, and it’s hot, and every time that we ask, somebody tells us that it’s on its way.",
      opts: [
        {
          t: "You’ll have it by tonight.",
          unlike: "very grasping",
          sub: "Costs 5 grain",
          f: () => {
            state.grain = Math.max(0, state.grain - 5);
            doDeed("You got the builders their beer the same night", { bread: 2, justice: 1 });
            hearLater("beer-wall", [2, 4]);
            return answer(
              "pleased",
              "Then we’ll be back at the ropes in the morning, Pharaoh, as soon as it’s light. I’d ask you not to come and look at us before then. They’ve been waiting for eighteen days, and I don’t think that it’ll be a quiet night.",
              {
                opts: [
                  ask(
                    "Who told you that it was on its way?",
                    "The overseer did, Pharaoh, and I don’t blame him, because somebody else had told him. I went along the line and asked each of them who’d said so, and I got as far as a scribe who said that he’d thought we were a different gang. There’s nobody at the ovens, that’s the truth of it. I don’t think that anybody was stealing it. Nobody was making it.",
                    {
                      opts: [
                        ask(
                          "I’ll put people at the ovens.",
                          "That would settle it, Pharaoh. You’d be surprised how much straighter a wall goes up. I’ll tell them that you said so, and I’ll tell them as well that they’re not to hold you to it until next season.",
                          { mood: "pleased" },
                        ),
                        enough("At least I know now."),
                      ],
                    },
                  ),
                  enough("Then I won’t look out of the window."),
                ],
              },
            );
          },
        },
        {
          t: "Give them wine.",
          unlike: "very grasping",
          sub: "Costs 2 wine",
          ok: () => state.wine >= 2,
          f: () => {
            state.wine -= 2;
            doDeed(
              "You gave the builders the palace wine",
              { bread: 2, justice: 1, old: -1 },
              { to: { folk: 3 } },
            );
            hearLater("beer-wall", [2, 4]);
            return answer(
              "pleased",
              "Out of the palace, Pharaoh? None of us has ever had it. My uncle did once, at a burial, and he talked about it until it was his own turn. Is it stronger than beer? I’m only asking so that I can tell them how much to be careful.",
            );
          },
        },
        {
          t: "Back to work.",
          unlike: "very generous",
          f: () => {
            doDeed("You sent thirsty men back to the ropes", { bread: -1, justice: -2, wealth: 1 });
            if (state.site) {
              state.site.p = Math.max(0, state.site.p - 2);
            }
            hearLater("beer-crooked", [2, 4]);
            return answer(
              "angry",
              "We’ll go back, Pharaoh, because you’ve told us to, and because we’ve got families. But you’ll find that the stone moves very slowly. It isn’t that we’ll be trying to be slow. It’s that nobody will be singing.",
              {
                opts: [
                  ask(
                    "Wait. You’ll have your beer by tomorrow.",
                    "Tomorrow, Pharaoh? I’ll tell them, and I’ll tell them that I heard it from you and not from somebody on the way. I’d be glad if it came, because I’ve got to stand in front of them while I say it.",
                    {
                      ok: () => state.grain >= 5,
                      sub: "Costs 5 grain",
                      does: () => {
                        state.grain -= 5;
                        doDeed("You thought again, and sent the builders their beer", {
                          bread: 1,
                          justice: 1,
                        });
                      },
                    },
                  ),
                  enough("I’ve said what I’ve said."),
                ],
              },
            );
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
      text: "The Apis bull has died at Memphis, Pharaoh. He was very old, and he lay down in the night, and they found him in the morning. The god was living in him, and he’ll have gone into a calf by now, somewhere in Egypt, and whoever owns it won’t know. We have to find it, and I’d like to find it before there’s a wedding.",
      opts: [
        {
          t: "Search every farm. Bury the old one like a pharaoh.",
          unlike: "very doubting",
          sub: "Costs 2 gold",
          ok: () => state.gold >= 2,
          f: () => {
            state.gold -= 2;
            state.cities[1].god = clamp(state.cities[1].god + 28, 0, 100);
            doDeed("You found the new Apis bull and buried the old one like a pharaoh", { gods: 2 });
            hearLater("bull-boy", [1, 3]);
            return answer(
              "pleased",
              "We’ve found him, Pharaoh, on a farm with one wall, near Sais. He has the white mark on his forehead, and the mark on his back, and the double hairs in his tail. He kicked the high priest of Ptah in front of forty people, and they all wept for joy, and so did the high priest, although I think that was the kick.",
              {
                opts: [
                  ask(
                    "And what about the people who owned him?",
                    "It’s a widow with a small son, Pharaoh, and the calf was all that they had. They’ve been very good about it. She said that she’d always known there was something about him, because he wouldn’t come when he was called. The boy asked me whether the god would remember him.",
                    {
                      opts: [
                        ask(
                          "Give them two cows, and let the boy visit.",
                          "I’ll see to it, Pharaoh. They aren’t supposed to let anybody near him who hasn’t been purified. But I should think that one can purify a boy fairly quickly, if one has a bucket.",
                          {
                            mood: "pleased",
                            does: () =>
                              doDeed("You gave a widow two cows for a god", { mercy: 1, justice: 1 }),
                          },
                        ),
                        ask(
                          "Tell him that he will.",
                          "I did tell him so, Pharaoh. I don’t know whether it’s true. I’ve read a great deal about the god, and nobody seems to have asked it before.",
                        ),
                      ],
                    },
                  ),
                  enough("Bury the old one well."),
                ],
              },
            );
          },
        },
        {
          t: "Any black calf will do.",
          unlike: "very open",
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
            hearLater("bull-rain", [1, 3]);
            return answer(
              "hurt",
              "We’ve found one that has a white spot, Pharaoh, more or less, and it’s more or less in the right place. The rest of the marks were put on last night with a brush. I held the lamp. I’d ask you to pray that it doesn’t rain before the procession, and I’m not quite sure who one ought to pray to about that.",
            );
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
      text: "The sun is going out, my lord. It began at noon, as though something had taken a bite out of it, and it’s nearly all gone now. The birds have gone to their nests, and there are stars. Everybody has come into the square. They were shouting at first, and now they’ve stopped, and they’re all looking up at your window.",
      opts: [
        {
          t: "Go out and stand with them until it’s over.",
          f: () => {
            doDeed(
              "You stood with everyone when the sun went out",
              { justice: 2, old: -1 },
              { to: { folk: 3 } },
            );
            hearLater("dark-sleeve", [1, 3]);
            return answer(
              "pleased",
              "I was watching from the steps, my lord. You didn’t say anything to them at all, and I believe that it was the right thing. You stood there and looked up, just as they were doing, and a woman beside you took hold of your sleeve without seeing whose it was. She was still holding it when the light came back.",
              {
                opts: [
                  ask(
                    "What did she say, when she saw who I was?",
                    "She said that she was sorry about the sleeve, my lord, and then she said that you’d been shaking as well. She’s been telling people so. I wondered whether I ought to stop her, and then I heard how they were taking it, and I didn’t.",
                    { mood: "pleased" },
                  ),
                  ask(
                    "Has it ever happened before?",
                    "Not while I’ve been alive, my lord. The scribes have found it in the old records, twice. Both times somebody has written down what the sky did, and then what the price of grain was, and nothing about having been frightened. I suppose that they were ashamed to say so.",
                  ),
                  enough("I was as frightened as they were."),
                ],
              },
            );
          },
        },
        {
          t: "Tell them that I ordered it, and I ordered it back.",
          unlike: "very open",
          f: () => {
            recordDeed("lie");
            const honest = random() < 0.6;
            cheerEveryone(honest ? 4 : -6);
            hearLater("dark-order", [1, 3]);
            return answer(
              honest ? "calm" : "afraid",
              honest
                ? "They believed it, my lord. You’d hardly finished speaking when the edge of it came back, and there was a kind of roar. I knew that it wasn’t so, and I was standing behind you, and I very nearly believed it myself."
                : "There was an old woman at the front, my lord, who thought about it and then asked whether you’d also be able to order some rain. It wasn’t meant badly. But somebody laughed, and then a good many of them did, and I’ve never before heard people laugh at that window.",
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
              "They were a long time about it, my lord, and they looked it up in several books, and they’ve told me that it means that there should be larger offerings. I went back through the records out of curiosity. There have been comets, and floods, and a calf with two heads, and it’s never yet meant that there should be smaller ones.",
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
    ok: () => state.reign > 1 && !state.cities[0].dead && !state.cities[0].held,
    run: () => ({
      who: "vizier",
      mood: "afraid",
      text: "There’s a man at Bubastis who says that he’s your brother, my lord, the one who was drowned. I’d have thought nothing of it, because there’s one every few years. But he knew the name of your nurse’s dog, and he wept when he said it. Nimlot has given him a room and a horse, and people have begun to go and look at him.",
      opts: [
        {
          t: "Bring him here. I want to look at him.",
          unlike: "very harsh",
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
                "I’d prepared a list of questions, my lord, and I never got to them. Somebody dropped a dish, and he laughed, and it was your father’s laugh. The queen had to sit down. He was pulled out of the water by a fisherman who couldn’t read the ring, he says, and he was nine years old, and he thought that nobody had come for him. I think that you’d better go in.",
              );
            }
            recordDeed("mercy", 1);
            hearLater("ghost-rope", [3, 6]);
            return answer(
              "calm",
              "He isn’t your brother, my lord. He sells rope at Sais, and he had the dog’s name from a cousin of the nurse’s. You asked him only one thing, which was what the river had been like that day, and he couldn’t go on with it. He wept, and you had them bring him a plate of goose. I haven’t written that part down.",
              {
                opts: [
                  ask(
                    "Why did he do it?",
                    "He told me while he was eating, my lord. He never had any family. The cousin used to tell him about yours, on winter evenings, all of your names, and what each of you was like, and what the dog did. He said that he’d gone over it so many times that he’d begun to remember it.",
                    {
                      mood: "hurt",
                      opts: [
                        ask(
                          "Buy his rope for the palace from now on.",
                          "All of it, my lord? I’ll send to him in the spring. I’ll have to think what to put in the book, under the reason. I might put “family”.",
                          { does: () => recordDeed("mercy", 1), unlike: "very harsh" },
                        ),
                        enough("Send him home, with something for the road."),
                      ],
                    },
                  ),
                  enough("No. Don’t write it down."),
                ],
              },
            );
          },
        },
        {
          t: "My brother’s dead. Deal with it.",
          unlike: "gentle",
          f: () => {
            recordDeed("kill");
            shiftLoyalty("gov", -4);
            hearLater("ghost-nurse", [1, 3]);
            return answer(
              "hurt",
              "It’s been dealt with, my lord. I wasn’t there. I’m told that he said the dog’s name again at the end, and called to it, as though it were somewhere behind the men. I don’t know why I’m telling you. I thought that one of us ought to have to remember it besides them.",
            );
          },
        },
        {
          t: "Tell Nimlot to send the horse back.",
          f: () => {
            state.cities[0].bond = clamp(state.cities[0].bond - 10, 0, 100);
            return answer(
              "pleased",
              "Nimlot has answered, my lord. He says that the horse was a gift, and that a gift can’t be sent back without insulting somebody, and that he’s been trying to work out whom. He’s kept the horse. The man left in the night, and he seems to have walked.",
            );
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
          "I’ve been given a letter to bring to you, from a cousin of the king of Babylon. He’d like to marry one of your " +
          (child
            ? "daughters. He says that he’ll send gold for " +
              child.n +
              ", and he’s spelled the name correctly, so he must have asked somebody"
            : "nieces") +
          ". I ought to tell you that no pharaoh has ever agreed to it, as far as I know. Their princesses come here, and ours don’t go there. He knows that too, but I believe that he was told to ask.",
        opts: [
          {
            t: "No daughter of Egypt is given to anyone.",
            f: () => {
              shiftLoyalty("family", 8);
              cheerEveryone(1);
              return answer(
                "pleased",
                "That’s almost word for word what one of the old pharaohs wrote to them, Pharaoh, three hundred years ago. They’ve still got the letter. They brought it out and showed it to me, and they weren’t angry about it any longer. I think that they were rather hoping for another one to put beside it.",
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
                        text: "To Babylon? Is that the one with the walls that you can drive a chariot along? I’ve asked everybody here what it’s like, and nobody’s ever been. I’d be the only one who knew. I think that I’d like to go, and I’d like to say so quickly, before I’ve thought about how far away it is. Would they let me bring the cat?",
                      };
                    }
                    addLove(child, 9);
                    return {
                      who: "kid" + state.kids.indexOf(child),
                      mood: "calm",
                      text: "No, thank you. I don’t want to marry somebody because he can spell. But you asked me, and I don’t think that anybody else would have. I was standing outside the door when the letter was read, and I’d already begun to work out how to get over the wall.",
                      opts: [
                        ask(
                          "How would you have got over it?",
                          "By the fig tree, and then along the kitchen roof. You mustn’t have it cut down now. I only told you because you were nice about it.",
                          { mood: "pleased", does: () => addLove(child, 3) },
                        ),
                        enough("You’ll never need to."),
                      ],
                    };
                  },
                },
              ]
            : []),
          {
            t: "Send a serving girl in a good dress.",
            unlike: "very open",
            sub: "Brings 4 gold",
            f: () => {
              state.gold += 4;
              recordDeed("lie");
              hearLater("babylon-letter", [4, 7]);
              return answer(
                "pleased",
                "I know which one you mean, Pharaoh, and I believe that she’ll do it very well. I had a word with her about it. She asked me how much the real one would have been given for clothes, and whether they’d expect her to be able to sing, and then she told me her price.",
                {
                  opts: [
                    ask(
                      "Does she want to go?",
                      "She said that she’s carried other people’s water up four flights of stairs since she was seven, Pharaoh, and that in Babylon somebody would be carrying hers. I’d call that a yes. She did ask who’d look after her mother.",
                      {
                        opts: [
                          ask(
                            "I’ll look after her mother.",
                            "Then I’ll tell her so before the boat leaves, Pharaoh. I think that it was the only thing holding her. She’ll be somebody’s queen inside ten years, that one, and nobody will ever know, except us.",
                            { mood: "pleased", does: () => recordDeed("mercy", 1), unlike: "very harsh" },
                          ),
                          enough("That’s for her to arrange."),
                        ],
                      },
                    ),
                    enough("Then pay her what she asks."),
                  ],
                },
              );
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
      text: "There’s a new poem going round the beer houses, Pharaoh, about a mouse who becomes the pharaoh of the cats. I’m told that the mouse has your way of walking, and that when they do it aloud somebody always gets up and does the walk. I’ve also been told that it’s very funny. I ought to have begun by saying that it’s treason.",
      opts: [
        {
          t: "Bring him here and have him read it to me.",
          unlike: "very harsh",
          f: () => {
            doDeed(
              "You laughed at the poem about the mouse",
              { mercy: 2, justice: 1, old: -1 },
              { to: { folk: 2 } },
            );
            hearLater("poem-ending", [2, 4]);
            return answer(
              "pleased",
              "He read it to you with his eyes shut, Pharaoh, and he was so pale that I’d put a stool behind him. When you laughed, at the part about the cheese, he opened one of them. I don’t believe that he’d ever heard anybody laugh at it who wasn’t drunk.",
              {
                opts: [
                  ask(
                    "Ask him what the mouse wants.",
                    "He says that the mouse wants the cats to like him, Pharaoh. That’s all that he wants, all the way through. They bow to him, and they bring him cream, and he lies awake at night because he can hear them talking and he can’t make out the words. He said that he was sorry if it had come out sad.",
                    {
                      mood: "calm",
                      opts: [
                        ask(
                          "How does it end?",
                          "It doesn’t have an ending yet, Pharaoh. He says that he was waiting to see. I thought that was rather bold of him, considering where he was standing.",
                        ),
                        ask(
                          "Give him paper, and tell him to finish it.",
                          "Good paper, Pharaoh? He’s been writing it on broken pots. He keeps the whole poem in a basket, and he had to lay it out on your floor in order. I believe that we may have trodden on the third verse.",
                          {
                            mood: "pleased",
                            does: () => doDeed("You gave a poet good paper", { mercy: 1, truth: 1 }),
                          },
                        ),
                      ],
                    },
                  ),
                  enough("Send him home with some cheese."),
                ],
              },
            );
          },
        },
        {
          t: "Find him, and break his pens.",
          unlike: "very gentle",
          f: () => {
            doDeed("You broke a poet’s pens", { mercy: -2, justice: -2 });
            recordDeed("scorn");
            hearLater("poem-third", [1, 3]);
            return answer(
              "hurt",
              "We’ve done it, Pharaoh. He asked whether he might keep one of the pieces, and I didn’t see the harm. There’s a second poem already, and it was going round before he’d got home, so I don’t think that he can have written it. The mouse is a good deal smaller in this one.",
            );
          },
        },
        {
          t: "I haven’t heard any poem.",
          f: () =>
            answer(
              "calm",
              "Then I haven’t either, Pharaoh, and I can’t think what I’ve been talking about. I’ll go back to the accounts. If you should ever hear somebody laughing in the scribes’ room, it’ll be about something else.",
            ),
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
      text: "The roof has come down in the fourth gallery, Pharaoh, and there are eleven men behind it. You can hear them if you put your ear against the rock, because they’re knocking. The overseer says that he’s only got enough people to dig in one place. The gold is in the fifth gallery. He’s sent me to ask you which of them it’s to be.",
      opts: [
        {
          t: "Dig for the men.",
          unlike: "very harsh",
          sub: "No gold from the mine this season",
          f: () => {
            state.nomine = 1;
            doDeed("You dug for the men and not for the gold", { mercy: 3, justice: 2, wealth: -1 });
            recordDeed("dug", 1);
            hearLater("mine-nine", [1, 2]);
            return answer(
              "pleased",
              "We got nine of them, Pharaoh. It took four days. They’d been singing in the dark, each of them a line in turn, so that they’d know who was still there, and when somebody missed his line the next man would sing it for him. We could hear it getting shorter while we dug.",
              {
                opts: [
                  ask(
                    "Who were the two?",
                    "One was called Hori, and he was forty, or thought that he was. The other was the boy who carried the lamps. We never knew his right name. We called him Lamp. I’d like somebody to write that down, if it’s allowed, even if it isn’t a name.",
                    {
                      mood: "hurt",
                      opts: [
                        ask(
                          "Have both names cut into the rock where it fell.",
                          "Hori, and Lamp. Yes. We’ll do it ourselves, Pharaoh. We’ve got the tools for it. The others will want to have a hand in it.",
                          {
                            does: () =>
                              doDeed("You had two miners’ names cut into the rock", { mercy: 1, justice: 1 }),
                          },
                        ),
                        ask(
                          "I’ll see that their families are fed.",
                          "Hori had a wife, and she’s got his brother’s children as well. The boy only had us. If there’s something over, then I’d ask you to give it to her.",
                          {
                            sub: "Costs 1 grain",
                            ok: () => state.grain >= 1,
                            does: () => {
                              state.grain -= 1;
                              doDeed("You fed a dead miner’s family", { mercy: 1, bread: 1 });
                            },
                          },
                        ),
                      ],
                    },
                  ),
                  enough("Let the nine go home."),
                ],
              },
            );
          },
        },
        {
          t: "Dig for the gold.",
          unlike: "very generous, gentle",
          sub: "Brings 3 gold",
          f: () => {
            state.gold += 3;
            doDeed(
              "You dug for the gold while the men were still knocking",
              { mercy: -3, justice: -2, wealth: 1 },
              { to: { folk: -3 } },
            );
            recordDeed("gold");
            hearLater("mine-hands", [3, 6]);
            return answer("hurt", "The knocking stopped on the second day.", {
              opts: [
                ask(
                  "What are the others saying?",
                  "They aren’t saying anything, Pharaoh. They go in, and they come out, and when they go past the fourth gallery each of them puts his hand on the rock. The overseer told them to stop it. He’s stopped telling them now.",
                  { mood: "hurt" },
                ),
                enough("Leave me alone for a while."),
              ],
            });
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
      text: "I’ve been down in the cellar, and there are jars at the back with your grandfather’s name on them, and it seems that nobody’s allowed to open them. I asked what they were being kept for, and I was told that they were being kept. When did anybody last dance in this house? I’ve been trying to remember, and I think that it was us.",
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
            hearLater("wine-new", [2, 5]);
            return answer(
              "pleased",
              "There were people dancing in the road as far as the harbour. And I want you to know that I saw the vizier dance. He put his papers down first, very carefully, and weighed them with a stone, and then he danced, with his arms out, like a heron. I’m going to remember it whenever I’m unhappy.",
              {
                opts: [
                  ask(
                    "Would you have danced with me, if I’d asked?",
                    "I was waiting for you to. I stood beside you for an hour with my shoes off. There’s nobody left up now but the cooks, and somebody’s still playing down there. I don’t think that it’s too late.",
                    { mood: "pleased", does: () => shiftLoyalty("family", 3) },
                  ),
                  enough("Don’t tell him that we saw."),
                ],
              },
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
            return answer(
              "pleased",
              "Then come and hold the jar for me while I get the seal off. It’s older than you are, and it’s got his thumbprint in the clay, look. He must have shut it himself. I’ll call the children, and they can each have enough to make a face about.",
            );
          },
        },
        {
          t: "We’ll need them.",
          f: () => {
            shiftLoyalty("family", -4);
            return answer(
              "hurt",
              "Yes, I expect that we shall. Your father told your mother so, and his father must have said it to somebody as well, or they wouldn’t still be there. I’ll put the lamp out.",
            );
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
        .filter(
          (item) =>
            !state.cities[item].statue &&
            !state.cities[item].dead &&
            !state.cities[item].held &&
            item !== cityIndex,
        );
      const choice = thirsty.length ? pick(thirsty) : cityIndex;
      return {
        who: "holy" + choice,
        mood: "hurt",
        text:
          "We’ve walked here from " +
          CITIES[choice].n +
          ", Pharaoh, the three of us, and we came past the new statue that you’ve given to " +
          godOf(cityIndex).g +
          ". It’s very beautiful, and we had to shade our eyes. " +
          godOf(choice).g +
          " has a bowl. It’s a good bowl, and we’ve no complaint to make of it. We only thought that we ought to come and say that we’d noticed.",
        opts: [
          {
            t: "Then take cattle and wine home with you.",
            sub: "Costs 6 grain and 1 wine",
            ok: () => state.grain >= 6 && state.wine >= 1,
            f: () => {
              state.grain -= 6;
              state.wine--;
              state.cities[choice].god = clamp(state.cities[choice].god + 20, 0, 100);
              hearLater("rival-others", [1, 3]);
              return answer(
                "pleased",
                "We didn’t come here to ask for anything, Pharaoh. We did say that to each other on the way. But since you’ve offered, we’ll take it, and we’re grateful, and one of us did bring a rope for the cattle, in case there should be any.",
              );
            },
          },
          {
            t: "I’ll come and see the bowl.",
            f: () => {
              state.cities[choice].god = clamp(state.cities[choice].god + 6, 0, 100);
              state.cities[choice].wait = 1;
              return answer(
                "calm",
                "You’d come yourself, Pharaoh? Then we’ll go home and polish it, and we’ll have the roof looked at. I’ll be honest with you, because you’ve been kind. It’s got a dent in it, and we generally keep that side to the wall.",
                {
                  opts: [
                    ask(
                      "How did it come by the dent?",
                      "A thief dropped it, Pharaoh, in my teacher’s time. He’d got it as far as the gate, and then he said that it had become too heavy to carry. They found him sitting beside it. He’s our doorkeeper now, or his son is, and we’ve never had it mended, because we like to show it to people.",
                      { mood: "pleased" },
                    ),
                    enough("Turn it round. I’d like to see the dent."),
                  ],
                },
              );
            },
          },
          {
            t: "The gods don’t count statues. Priests do.",
            f: () => {
              state.cities[choice].god = clamp(state.cities[choice].god - 14, 0, 100);
              shiftLoyalty("priests", -6);
              return answer(
                "angry",
                "That may be true, Pharaoh. I don’t suppose that he does count them. But he’s asked us to look after the house for him, and we were hoping to be able to tell him that you’d been kind about it. We’ll have to tell him what you did say.",
              );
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
      text: "There’s a crocodile in our part of the river, Pharaoh, and it’s taken three children and a donkey. We’d have killed it ourselves. But the temple says that it belongs to the god, and they’ve put a gold earring on it, and they feed it cakes. My son was the second one. He was called Ini, and he’d only gone down there to fill a jar.",
      opts: [
        {
          t: "Kill it, and give the earring to Ini’s mother.",
          unlike: "very guarded",
          f: () => {
            cheerEveryone(6);
            shiftLoyalty("priests", -9);
            recordDeed("heard", 1);
            hearLater("croc-mother", [1, 3]);
            return answer(
              "hurt",
              "We did it this morning, Pharaoh. It took nine of us. I’ve given her the earring, and she won’t wear it, but she’s put it away with his things. She asked me to say thank you. I don’t think that either of us feels the way that we’d thought we would.",
              {
                opts: [
                  ask(
                    "Tell me about Ini.",
                    "He was six, Pharaoh. He talked all day. He used to ask me why about everything, and I’d say that I was busy. He wanted to be the man who shouts at the front of the boat. He’d been practising. We’d had complaints about it from the neighbours, and now they’ve told us that they’d give anything to hear it.",
                    { mood: "hurt", does: () => recordDeed("heard", 1) },
                  ),
                  enough("Go home to her."),
                ],
              },
            );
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
            return answer(
              "calm",
              "It took forty of us, Pharaoh, and a goat on a rope to make it follow. The goat’s quite well, and it’s been let off work for the rest of its life. There’s a wall now that the children can’t climb. I still can’t look at the water. But I’ve stopped sitting beside it every night to keep the others away, and my wife says that I slept.",
            );
          },
        },
        {
          t: "It belongs to the god.",
          unlike: "very open",
          f: () => {
            cheerEveryone(-6);
            shiftLoyalty("priests", 6);
            recordDeed("deaf");
            hearLater("croc-again", [1, 3]);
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
      text: "I was a soldier with your father, Pharaoh, and when he was hurt on the road home, I was one of the men who carried him. He told us that if we ever needed anything, we were to come to the palace. That’s a long time ago, and I never have needed anything until now. But my eyes have gone, and I can’t work, and I thought that I’d come and see whether he’d mentioned it.",
      opts: [
        {
          t: "You’ll eat here, for as long as you live.",
          unlike: "very grasping",
          f: () => {
            shiftLoyalty("army", 9);
            recordDeed("fed", 1);
            hearLater("veteran-room", [1, 3]);
            return answer(
              "pleased",
              "For as long as I live? I only came to ask about some bread, Pharaoh. I’ll try not to be a trouble to anybody. It sounds like a very big room, this one. I’ve been trying to work out from the echo where the walls are, and I keep getting it wrong.",
              {
                opts: [
                  ask(
                    "Give me your arm. I’ll walk you round it.",
                    "You will, Pharaoh? That’s the wall, then. It’s got something carved on it. That’s a chariot. That’s a man with a stick, and he’s behind the others, he’s having trouble keeping up. I believe that might be me.",
                    { mood: "pleased", does: () => shiftLoyalty("army", 3) },
                  ),
                  ask(
                    "What do you miss seeing?",
                    "My wife’s face when she’s about to tell me off, Pharaoh. I used to get a moment’s warning. Now it comes from nowhere.",
                    { mood: "pleased" },
                  ),
                ],
              },
            );
          },
        },
        {
          t: "What was he like, on the road?",
          f: () => {
            shiftLoyalty("army", 4);
            shiftLoyalty("family", 5);
            return answer(
              "pleased",
              "I’ve never told anybody this, Pharaoh, but you’re his own family. He was frightened. He told me so on the second night, when he couldn’t sleep, and he asked me whether I was too. He was frightened the whole of the way there, and he walked in front of us the whole of the way there, and I’ve thought about it nearly every day since.",
              {
                opts: [
                  ask(
                    "Did he speak about me?",
                    "He did, when we were carrying him. He said that you were better than he was at listening to people, and that he’d never told you so, because he was waiting for the right moment. I told him that he’d have plenty of time. I’ve been sorry since then that I didn’t come sooner.",
                    { mood: "hurt", does: () => shiftLoyalty("family", 2) },
                  ),
                  ask(
                    "You’ll have a place at my table from now on.",
                    "I’d like that, Pharaoh. I’ll have to be shown where it is. I’ll tell you the rest of it, if you’ve got the evenings. It was a very long road.",
                    { mood: "pleased", does: () => recordDeed("fed", 1), unlike: "very grasping" },
                  ),
                ],
              },
            );
          },
        },
        {
          t: "Everyone carried my father.",
          unlike: "very gentle",
          f: () => {
            shiftLoyalty("army", -9);
            recordDeed("scorn");
            hearLater("veteran-door", [2, 4]);
            return answer(
              "hurt",
              "I suppose that a good many of us did. I hadn’t thought of it in that way. I’m sorry to have taken up your time, Pharaoh. If somebody would turn me round to face the door, then I can manage it from there.",
            );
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
      const scene = {
        who: "trader",
        mood: "calm",
        text:
          "I saw somebody at Byblos, Pharaoh, sitting on the harbour wall and eating figs. I couldn’t swear to you that it was " +
          child.n +
          ", because I’d only ever seen the back of that head going out of a door. But we talked for a while, and " +
          (child.f ? "she" : "he") +
          " asked me whether you still had trouble with your knees.",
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
                  text: "I was only going to stay for supper. I came in by the kitchen, so that I could leave again if I didn’t like it, and the cook gave me a spoon and told me to stir something, and I’ve been stirring it for an hour. You look older. I expect that I do as well.",
                };
              }
              return answer(
                "hurt",
                "I gave " +
                  (child.f ? "her" : "him") +
                  " your message, Pharaoh, word for word, and " +
                  (child.f ? "she" : "he") +
                  " thanked me, and finished the figs, and went to get on a boat for Cyprus. But it was a long time before " +
                  (child.f ? "she" : "he") +
                  " got on. They’d untied it, and they had to hold it against the wall. I thought that you’d want to know about that part.",
              );
            },
          },
          {
            t: "Give " + (child.f ? "her" : "him") + " this gold, and don’t say it’s from me.",
            unlike: "very harsh",
            sub: "Costs 2 gold",
            ok: () => state.gold >= 2,
            f: () => {
              state.gold -= 2;
              recordDeed("mercy", 1);
              hearLater("figs-dice", [2, 5]);
              return answer(
                "pleased",
                "I won’t say who it’s from, Pharaoh. I’ll say that I won it, and I’ll be told that nobody wins at dice against me and then gives me money, and we’ll both look at the sea for a bit. But I’ll see that it’s taken.",
              );
            },
          },
          {
            t: "You saw a stranger eating figs.",
            f: () => {
              shiftLoyalty("family", -5);
              return answer(
                "calm",
                "I expect that I did, Pharaoh. There are a great many strangers in Byblos, and most of them eat figs. I’m sorry that I mentioned it. If I should happen to see the same one again, I’ll say that you were well.",
              );
            },
          },
        ].filter((item) => !item.ok || item.ok()),
      };
      // You can ask how they were first, and still answer.
      scene.opts.unshift(
        ask(
          "How did " + (child.f ? "she" : "he") + " look?",
          "Thinner, Pharaoh, and very brown, and wearing somebody else’s sandals. " +
            (child.f ? "She" : "He") +
            "’s been mending nets for a widow there, and I’m told that " +
            (child.f ? "she" : "he") +
            "’s good at it. I’d say happy, on the whole. But I noticed that " +
            (child.f ? "she" : "he") +
            " had chosen a seat where you can see the boats that come from Egypt.",
          { opts: [...scene.opts] },
        ),
      );
      return scene;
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
      text: "The bakers have been selling a new kind of loaf, Pharaoh. It’s the same size as the old one, and it’s the same price, and it weighs half as much. When I went to ask them about it, they told me that they were using more air, and that they weren’t charging anybody for the air. People have begun to bring their own scales to the shop, and yesterday somebody was hit with one.",
      opts: [
        {
          t: "One weight for a loaf, from Sais to Aswan. Carve it on the wall.",
          sub: "Costs 1 stone",
          ok: () => state.stone >= 1,
          f: () => {
            state.stone--;
            cheerEveryone(6);
            recordDeed("just", 1);
            hearLater("loaf-women", [2, 4]);
            return answer(
              "pleased",
              "It’s been carved up, Pharaoh, and they’re calling it the pharaoh’s loaf already. There’s a line outside the bakers’ of people who only want to hold one. They sent the first to me for the records. I hadn’t anywhere to file it, so it’s on my table, holding down the letters from Sais.",
              {
                opts: [
                  ask(
                    "What do the bakers say?",
                    "They came to see me in a body, Pharaoh, and said that they’d be ruined. Then the youngest of them said that he’d been ashamed of the other loaf, and that his mother wouldn’t have it in the house. The rest of them looked at their feet. I think that they’d each been waiting for somebody else to stop first.",
                  ),
                  ask(
                    "Who checks the weights?",
                    "Nobody has been asked to, Pharaoh. I did think of the old women who buy for the whole street. They already do it, they do it for nothing, and nobody has ever yet managed to lie to one of them.",
                    {
                      opts: [
                        ask(
                          "Give each of them a true weight, with my name on it.",
                          "They’ll be unbearable, Pharaoh. I’ll have a dozen made by the end of the month. I’ll keep one for my own mother-in-law, if you’ll allow it, because it’ll save me from having to go to the shop with her.",
                          {
                            mood: "pleased",
                            does: () =>
                              doDeed("You gave the old women true weights", { justice: 1, bread: 1 }),
                          },
                        ),
                        enough("I’m glad that somebody does."),
                      ],
                    },
                  ),
                ],
              },
            );
          },
        },
        {
          t: "Weigh the bakers.",
          f: () => {
            cheerEveryone(3);
            return answer(
              "pleased",
              "We stood them on the big scales at the granary, Pharaoh, one after another, and had the numbers read out. There was a crowd. Every one of them weighed a good deal more than he had at the last count of the people, and somebody shouted that he’d found out where the bread had gone. The new loaf was heavier by the evening.",
            );
          },
        },
        {
          t: "It’s only bread.",
          unlike: "very gentle",
          f: () => {
            cheerEveryone(-5);
            recordDeed("scorn");
            hearLater("loaf-half", [1, 3]);
            return answer(
              "hurt",
              "I don’t think that it’s only bread, Pharaoh, if you’ll forgive me. It’s what they’re paid in. When a man has pulled stone for you all day, it’s ten of those that he’s given for it, and if they weigh half, then you’ve paid him for the morning. I’m paid in it too. I hadn’t liked to bring that up.",
            );
          },
        },
      ].filter((item) => !item.ok || item.ok()),
    }),
  },
];
