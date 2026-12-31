// Who comes back months after what you decided about the doctor, the river, war, trade, the temples and the plague, and
// what they say. Each is asked for with comeBackLater from src/rules/later.js.
import { clamp } from "../lib/maths.js";
import { note, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { comeBackLater, newGuest, onLater } from "../rules/later.js";
import { cheerEveryone } from "../rules/moods.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";

// Something to say to them. `does` is what it changes, and `cost` is taken from the stores.
const reply = (t, text, { mood = "calm", who, does, cost, unlike } = {}) => ({
  t,
  unlike,
  ...(cost
    ? {
        sub:
          "Costs " +
          Object.keys(cost)
            .map((goods) => cost[goods] + " " + goods)
            .join(" and "),
        ok: () => Object.keys(cost).every((goods) => state[goods] >= cost[goods]),
      }
    : {}),
  f: () => {
    for (const goods in cost) {
      state[goods] -= cost[goods];
    }
    does?.();
    return { mood, text, ...(who ? { who } : {}) };
  },
});

const doctorIs = (name) => state.doc && state.doc.n === name;
const trust = (change) => (state.candor += change);
const doctorHonesty = (change) => (state.doc.honest = clamp(state.doc.honest + change, 0, 1));

// ---------- The doctor ----------

onLater({
  "doctor-listens-again": ({ doctor }) => {
    if (!doctorIs(doctor)) {
      return null;
    }
    if (state.king.left >= 13) {
      return {
        who: "doctor",
        mood: "pleased",
        text: "I said that I’d listen again, Pharaoh, and I’ve now done it on three different nights, and I can’t hear it any more. I think that what I heard was only the end of a cough. I’ve let you go about for a month believing that you were dying, and I don’t know how to apologise for that.",
        opts: [
          reply(
            "I’d rather be frightened than not told.",
            "Then I’ll go on telling you, Pharaoh. I nearly didn’t come today, because it’s harder to say that I was wrong than it was to say that you were ill.",
            { mood: "pleased", does: () => trust(0.06) },
          ),
          reply(
            "Be certain before you speak, next time.",
            "I’ll try to be, Pharaoh. But by the time that I’m certain of a thing like that, there’s usually nothing left to be done about it.",
            { mood: "hurt", does: () => doctorHonesty(-0.1) },
          ),
        ],
      };
    }
    return {
      who: "doctor",
      mood: "hurt",
      text: "I said that I’d listen again, Pharaoh, and it’s still there. I’d hoped that I had been mistaken. It isn’t any louder than it was a month ago, and I think that we could keep it like that for a while, if you’d go to bed when the lamps are lit and leave the rich food to your guests.",
      asks: [
        {
          t: "What happens if I don’t?",
          mood: "afraid",
          text: "Then it will be the stairs that you notice first, Pharaoh, and after that it will be lying down. I had an old man who told me that I was fussing. He was right that he felt well, and he went on being right about it until the harvest.",
        },
      ],
      opts: [
        reply(
          "I’ll do as you say.",
          "Then I’ll speak to the cook, and I’ll tell her that it’s for your teeth. Nobody needs to know more than that until you want them to.",
          {
            does: () => {
              state.king.left += 1;
              comeBackLater("doctor-after-a-rest", 3, { doctor, kept: 1 });
            },
          },
        ),
        reply(
          "I can’t rule Egypt from my bed.",
          "No, Pharaoh. I’ll go on listening, though, and I’ll go on telling you what I hear, even if you do nothing about it.",
          { mood: "hurt", does: () => comeBackLater("doctor-after-a-rest", 3, { doctor }) },
        ),
      ],
    };
  },

  "doctor-after-a-rest": ({ doctor, kept }) =>
    !doctorIs(doctor)
      ? null
      : kept
        ? {
            who: "doctor",
            mood: "pleased",
            text: "I listened again last night, Pharaoh, and it’s quieter than it was three months ago. I won’t tell you that it’s gone. But the cook has stopped speaking to me, because you send back her goose every evening, and I take that to mean that you’ve been keeping your word.",
          }
        : {
            who: "doctor",
            mood: "afraid",
            text: "I walked behind you up the temple steps this morning, Pharaoh, and you stopped twice. The second time, you pretended to be looking at the river. I’m not the only one who saw it. I’d still like you to do what I asked you to do three months ago.",
            opts: [
              reply(
                "Then tell me again what I have to do.",
                "You have to go to bed, Pharaoh, and you have to eat like a farmer, and you have to let somebody else carry things. It isn’t much. I think that you’ll hate all of it.",
                { mood: "pleased", does: () => (state.king.left += 1) },
              ),
              reply(
                "I was looking at the river.",
                "Yes, Pharaoh. It was very fine this morning. I’ll walk behind you tomorrow as well, in case you want to look at it again.",
                { mood: "hurt" },
              ),
            ],
          },

  "doctor-says-nothing": ({ doctor }) =>
    doctorIs(doctor)
      ? {
          who: "vizier",
          mood: "calm",
          text: "The doctor has sent me the same report about you three months running, Pharaoh. It says that you’re in good health, and it says it in exactly the same words, and I happen to know that he hasn’t been in to see you. When I asked him about it, he looked at the door before he answered. Has something happened between you?",
          opts: [
            reply(
              "I threatened him. Bring him here, and I’ll tell him I was wrong.",
              "I’ve kept a second report, Pharaoh, in case you ever asked for it. I’ve written down what I heard each month, and I hid it with my winter clothes. I’m glad to be able to give it to you.",
              {
                who: "doctor",
                mood: "hurt",
                does: () => {
                  trust(0.08);
                  doctorHonesty(0.25);
                },
              },
            ),
            reply(
              "If he says that I’m well, then I’m well.",
              "Then I’ll file it with the others, Pharaoh. I only mention it because your scribes have noticed too, and they’ve begun to wonder which of their own reports you’d prefer not to read.",
              { does: () => trust(-0.05) },
            ),
          ],
        }
      : null,

  "the-pupil": ({ doctor }) => {
    if (!doctorIs(doctor)) {
      return null;
    }
    const pupil = newGuest("Learning to be a doctor", { young: true });
    return {
      who: pupil,
      mood: "afraid",
      text:
        "I’m one of the four who are learning from " +
        doctor +
        ", Pharaoh, the one that you didn’t put to death. Last week a girl was carried in who couldn’t breathe, and the book says that such a child should be left alone. I’d seen him show us what he would do instead, on a goose, so I did it. She’s asked me for the knife, to keep.",
      asks: [
        {
          t: "What if she had died?",
          mood: "hurt",
          text: "Then I’d have been brought here by somebody else, Pharaoh, and I’d have been standing in the place where he stood. I thought about that afterwards. While I was doing it, I only thought about where to put my thumb.",
        },
      ],
      opts: [
        reply(
          "Write it down, so that the next book has it in.",
          "He’s told us to leave room at the bottom of the page, so that whoever does it better can write that down as well.",
          {
            mood: "pleased",
            does: () => {
              state.life = (state.life || 0) + 1;
              cheerEveryone(1);
            },
          },
        ),
        reply(
          "You were lucky. Go back to the books until you’re older.",
          "Yes, Pharaoh. I will. But I was told to ask you what I should do if another one is brought in before then.",
          { mood: "hurt" },
        ),
      ],
    };
  },

  "no-page-for-it": () => ({
    who: newGuest("Lives by the brewery", { f: 1 }),
    mood: "hurt",
    text: "My son had a swelling in his neck, Pharaoh, and I brought him to the palace doctor. He wasn’t unkind. He sat me down and he looked for it in every book that he had, one after the other, while I held my son, and he was still looking when I told him that he could stop. They say that the doctor before him would have tried something.",
    opts: [
      reply(
        "From now on, a doctor may try. Nobody will die for it.",
        "Then I’d like you to tell him that yourself, Pharaoh, because he’s frightened. I saw his hands. I don’t think that he’s slept since either.",
        {
          does: () => {
            state.doc.bold = clamp(state.doc.bold + 0.5, 0, 1);
            state.life = (state.life || 0) + 1;
            recordDeed("heard", 1);
          },
        },
      ),
      reply(
        "The law was there to protect him.",
        "I’ve been told that, Pharaoh. I only wanted you to know what it looked like.",
        { mood: "hurt", does: () => cheerEveryone(-1) },
      ),
    ],
  }),

  "letter-from-byblos": ({ doctor }) => ({
    who: "scribe",
    mood: "calm",
    text:
      "A letter has come on a timber ship from Byblos, Pharaoh, and there’s no name on it. Whoever wrote it says that he has a small house above the harbour, and that people there argue with their doctors and he’s begun to like it. The rest is a drawing of the inside of a chest, with notes. I think that I know " +
      doctor +
      "’s handwriting when I see it.",
    opts: [
      reply(
        "Send him ink, and ask him for the rest.",
        "I’ll send it with the next ship, and I won’t put a name on that either. If he fills as many pages as he used to, Pharaoh, then we’ll need a new shelf in the House of Life.",
        { mood: "pleased", does: () => (state.life = (state.life || 0) + 1) },
      ),
      reply(
        "Burn it. The court thinks that he’s gone for good.",
        "I’ll do it now, Pharaoh. I’d ask your pardon in advance, though, because I’ve already read it twice, and I have a good memory for drawings.",
        { mood: "hurt" },
      ),
    ],
  }),

  "it-will-pass": () =>
    state.king.ill
      ? {
          who: "queen",
          mood: "hurt",
          text: "You told me a month ago that it would pass. I haven’t said anything since then, because I promised myself that I’d give it until the new moon, and that was last night. You were awake for most of it. So was I.",
          opts: [
            reply(
              "You’re right. I’ll see the doctor today.",
              "I’ll walk there with you. I don’t think that you’d get lost, but I’d like to see you go in.",
              {
                mood: "pleased",
                does: () => shiftLoyalty("family", 5),
              },
            ),
            reply(
              "Give it one more month.",
              "I’ll sleep in the other room until then, so that one of us gets some rest. I’m not angry with you. I only want you to know why I’m moving my things.",
              {
                mood: "hurt",
                does: () => shiftLoyalty("family", -4),
              },
            ),
          ],
        }
      : {
          who: "queen",
          mood: "pleased",
          text: "You said that it would pass, and it did. I’d been so sure that it wouldn’t that I had already worked out what I was going to say to you about it. I’ve been carrying it around all month, and now I’ve got nowhere to put it.",
          opts: [
            reply(
              "Say it anyway.",
              "It began with your name, and it was very long, and there was a part about the children. I think that I’ll keep it for next time.",
              {
                mood: "pleased",
                does: () => shiftLoyalty("family", 3),
              },
            ),
          ],
        },
});

// ---------- The plague ----------

onLater({
  "foreman-counts-his-men": ({ sickness }) => {
    const foreman = newGuest("Foreman", { f: 0 });
    return {
      who: foreman,
      mood: "hurt",
      text:
        "I’m the one who had to tell them, Pharaoh, when the order came that we should work through " +
        sickness +
        ". They did what they were told. I had twenty men then, and I’ve got sixteen now, and I’ve been to see the four wives. I haven’t come to complain. I thought that somebody ought to tell you the number.",
      opts: [
        reply(
          "Their families will be fed from the palace.",
          "I’ll go and tell them before it gets dark, Pharaoh. One of them said that I was wasting my time in coming here, and I’d like to see her face.",
          {
            cost: { grain: 4 },
            unlike: "very grasping",
            does: () => {
              cheerEveryone(3);
              recordDeed("fed", 1);
              comeBackLater("foreman-names-his-stone", 9, { foreman });
            },
          },
        ),
        reply("The work had to be done.", "Yes, Pharaoh. That’s what I told them as well.", {
          mood: "hurt",
          does: () => cheerEveryone(-2),
        }),
      ],
    };
  },

  "foreman-names-his-stone": ({ foreman }) => ({
    who: foreman,
    mood: "calm",
    text: "You won’t remember me, Pharaoh, but you fed four families from my crew. The eldest of those boys has come to work for me now. He isn’t strong yet, but he knows everybody’s name, and he brings the water before anybody asks for it. His mother sent you these onions. She said that I was to put them into your hand myself.",
    opts: [
      reply(
        "Tell her that I ate them.",
        "I’ll tell her, Pharaoh. She’ll ask me how you had them cooked, so I’d better know that as well.",
        {
          mood: "pleased",
          does: () => cheerEveryone(2),
        },
      ),
    ],
  }),
});

// ---------- The river, and the cities it left ----------

const movedCity = (city) => state.cities[city].at && !state.cities[city].dead;

onLater({
  // `took` is what went in the last boats: "god", "people" or "tools".
  "new-city-three-months": ({ city, took }) => {
    if (!movedCity(city)) {
      return null;
    }
    const place = state.cities[city];
    const who = "noble" + city;
    if (took === "people") {
      return {
        who,
        mood: "calm",
        text: "We’ve got walls up to here, Pharaoh, and most of the roofs. The priests are speaking to us again, but only when they need something. They’ve built the god a hut out of reeds, and it leaks, and every morning I find that somebody has left bread in front of it. I don’t think that it’s the priests who do that.",
        opts: [
          reply(
            "Send them stone for a proper house.",
            "Then I’ll tell them tonight, Pharaoh. They’ve been very careful not to ask you for it, and they’ve made sure that I noticed.",
            {
              mood: "pleased",
              cost: { stone: 3 },
              does: () => {
                place.god = clamp(place.god + 20, 0, 100);
                shiftLoyalty("priests", 5);
                comeBackLater("new-city-doors", [6, 9], { city, stone: 1 });
              },
            },
          ),
          reply(
            "Finish the roofs first. The god can wait.",
            "I think so too, Pharaoh, but I’ll let them believe that I argued with you about it.",
            {
              does: () => {
                place.folk = clamp(place.folk + 4, 0, 100);
                shiftLoyalty("priests", -2);
                comeBackLater("new-city-doors", [6, 9], { city });
              },
            },
          ),
        ],
      };
    }
    return {
      who,
      mood: "hurt",
      text:
        "One of the people we left behind has come, Pharaoh. She walked. It took her most of the season, and she must be seventy. She hasn’t said a word to any of us. She sits in front of " +
        (took === "god" ? "the temple" : "the storehouse") +
        " that went in the boats when she didn’t, and she watches us go in and out. Nobody can bear to walk past her.",
      asks: [
        {
          t: "Were there others with her?",
          mood: "afraid",
          text: "I asked her that, Pharaoh, and it was the only time that she looked at me. She held up her hand, and I counted the fingers, and then she held it up again, and again. I don’t know if she meant that they’re alive.",
        },
      ],
      opts: [
        reply(
          "Send a boat back, as far as it can go. Look for them.",
          "I’ll go with it myself. I should have gone before now, and I didn’t need your permission, and I knew that every day.",
          {
            mood: "hurt",
            cost: { grain: 3 },
            does: () => {
              recordDeed("mercy", 1);
              comeBackLater("who-was-left", 1, { city, alive: random() < 0.55 ? 1 : 0 });
            },
          },
        ),
        reply(
          "Give her the best house that you’ve built.",
          "I’ve offered it to her, Pharaoh, and she shook her head. I’ll offer her mine. I think that she’d like to be asked by you, but I’ll tell her that it comes from you, and we’ll see.",
          { does: () => (place.folk = clamp(place.folk + 3, 0, 100)) },
        ),
      ],
    };
  },

  "who-was-left": ({ city, alive }) => {
    if (!movedCity(city)) {
      return null;
    }
    if (alive) {
      cheerEveryone(3);
      state.cities[city].folk = clamp(state.cities[city].folk + 10, 0, 100);
    }
    return alive
      ? {
          who: "noble" + city,
          mood: "pleased",
          text: "We found nineteen of them alive, Pharaoh. They’d moved into my house, because it has the deepest cellar, and they’d dug down through the floor of it until they came to water. One of them asked me what had kept me. I carried him to the boat myself, and he complained all the way about how I was doing it.",
        }
      : {
          who: "noble" + city,
          mood: "hurt",
          text: "We were too late, Pharaoh. They’d gone into the empty temple together and closed the door, and somebody had swept the step. We buried them there. There were twenty-three. I knew all of their names, and I said them.",
          opts: [
            reply(
              "Have the names written down. I want to read them.",
              "I’ve brought them with me. I thought that you might ask, and I was afraid that you wouldn’t.",
              {
                mood: "hurt",
                does: () => recordDeed("names", 1),
              },
            ),
            reply("You couldn’t have known.", "I could have, Pharaoh. So could anybody who’d looked back.", {
              mood: "hurt",
            }),
          ],
        };
  },

  "new-city-doors": ({ city, stone }) =>
    movedCity(city)
      ? {
          who: "noble" + city,
          mood: "calm",
          text:
            (stone
              ? "The god’s house is finished, Pharaoh, and it’s smaller than the old one, but it doesn’t leak. "
              : "They’ve built the god a house after all, Pharaoh. Nobody ordered it. It went up a little at a time, in the evenings, after people had finished their own roofs. ") +
            "When it came to the doors, there wasn’t any wood, so they used the ones that we’d carried the old people down on. My aunt lived to see them hung. She said that hers had been the uncomfortable one, and she died that same week.",
          opts: [
            reply(
              "Which door was hers?",
              "It’s the one on the left. People have begun to touch it as they go in. She’d have told them to wash their hands first.",
              {
                mood: "pleased",
                does: () => (state.cities[city].you = clamp(state.cities[city].you + 6, 0, 100)),
              },
            ),
          ],
        }
      : null,

  "may-i-borrow-the-key": ({ city }) => {
    if (!state.cities[city].dead) {
      return null;
    }
    const guest = newGuest("Born in " + CITIES[city].n, { f: 1 });
    return {
      who: guest,
      mood: "calm",
      text:
        "They told me at the gate that the key to " +
        CITIES[city].n +
        " hangs in your hall, Pharaoh, and I see that it’s true. My mother was born there, and she’s ill now, and she talks about the house as if she’d only just gone out of it. I’d like to take her back to see it, if you’d lend me the key. I’d bring it back.",
      opts: [
        reply(
          "Take it. And take a boat, as far as there’s water.",
          "She won’t believe me when I tell her. I’ll have to hold it up in front of her. Thank you, Pharaoh.",
          {
            mood: "pleased",
            does: () => {
              recordDeed("heard", 1);
              comeBackLater("the-key-comes-back", [2, 3], { city, guest });
            },
          },
        ),
        reply(
          "There’s only sand there now. Let her remember it as it was.",
          "Perhaps you’re right, Pharaoh. She asks me every morning whether I’ve been to see you, so I’ll have to think of something to say.",
          { mood: "hurt" },
        ),
      ],
    };
  },

  "the-key-comes-back": ({ city, guest }) => ({
    who: guest,
    mood: "hurt",
    text:
      "I said that I’d bring it back, Pharaoh. The lock was full of sand and we didn’t need the key in the end, because the gate had come off, but she wanted to turn it anyway. She showed me where her bed used to be, and where they’d kept the goat. She died on the boat, on the way home. She’d been talking about " +
      CITIES[city].n +
      " all afternoon.",
    opts: [
      reply(
        "Keep the key.",
        "I’d like that. I have a daughter who’s never seen the place, and I’m going to have to be the one who tells her about it.",
        {
          does: () => cheerEveryone(1),
        },
      ),
      reply(
        "Hang it up again for whoever asks next.",
        "Then I’ll do that myself, if I may. I know which way round it goes now.",
        {
          does: () => cheerEveryone(1),
        },
      ),
    ],
  }),

  "last-one-at-the-palace": ({ city }) => {
    const guest = newGuest("The last one from " + CITIES[city].n, { f: 0, old: 1 });
    return {
      who: guest,
      mood: "calm",
      text: "I’ve mended your kitchen roof, Pharaoh. Nobody had asked me to, and the cook was angry about the dust, but it would have come down by winter. It’s a good bed that you’ve given me. The trouble is that I can hear people breathing on the other side of the wall, and I lie there and listen to them, because I’ve got out of the habit.",
      opts: [
        reply(
          "There’s a hut by the river. You could have that.",
          "With a roof that needs work? I walked past it yesterday, and I did wonder whose it was. I’ll still come up in the evenings, if the children want to go on with the names.",
          { mood: "pleased", does: () => comeBackLater("last-one-dies", 9, { city, guest }) },
        ),
        reply(
          "You’ll get used to us.",
          "I expect that I will, Pharaoh. The dogs have moved in with me already, and they breathe louder than anybody.",
          { does: () => comeBackLater("last-one-dies", 9, { city, guest }) },
        ),
      ],
    };
  },

  "last-one-dies": ({ city }) => ({
    who: "scribe",
    mood: "hurt",
    text:
      "The old man from " +
      CITIES[city].n +
      " has died, Pharaoh. It was in his sleep, and the dogs wouldn’t let anybody in until noon. He’d been teaching the children who lived in every house there, one street each evening, and they’ve drawn the whole city on the courtyard floor in chalk so that they wouldn’t forget it. They’ve asked me not to let anybody wash it off.",
    opts: [
      reply(
        "Take him home, and bury him there.",
        "I’ll see to it, Pharaoh. The children want to send the drawing with him, so I’m going to copy it onto a sheet, and I’ve told them that I’ll need their help with the names.",
        {
          cost: { gold: 1 },
          does: () => {
            recordDeed("carried", 1);
            shiftLoyalty("family", 4);
          },
        },
      ),
      reply(
        "Bury him here, near the kitchen that he mended.",
        "The cook has asked for the same thing. She said that he was the only person who ever came into her kitchen and left it better than he’d found it.",
        { does: () => shiftLoyalty("family", 3) },
      ),
    ],
  }),
});

// ---------- War ----------

onLater({
  "somebody-reads-the-wall": () => {
    const soldier = newGuest("Fought in Kush", { f: 0 });
    const cutAway = (t) =>
      reply(
        t,
        "I’ll send the masons today, Pharaoh. It’ll leave a rough patch, and people will ask what used to be there. I think that my men would like to be asked.",
        {
          who: "general",
          mood: "pleased",
          does: () => {
            shiftLoyalty("army", 8);
            recordDeed("heard", 1);
          },
        },
      );
    return {
      who: "vizier",
      mood: "calm",
      text: "There’s a soldier who has been standing under your victory over Kush since the new moon, Pharaoh. He only has the one arm. He doesn’t shout. When somebody stops who can’t read, he reads them what it says, and then he tells them what happened. It’s drawing quite a crowd, and they’re very quiet.",
      opts: [
        {
          t: "Bring him to me.",
          f: () => ({
            who: soldier,
            mood: "calm",
            text: "I haven’t told anybody a lie about it, Pharaoh. I say that we were brave, because we were, and I say that we lost. My friend is on that wall. The mason put him in without knowing it, because he’s carved a man with a broken nose. But he’s carved him walking home.",
            opts: [
              reply(
                "Then we’ll carve the names of the dead underneath.",
                "All of them? I can tell the mason where to start. I’ve been saying them every day, so that I’d have them right if somebody asked.",
                {
                  mood: "hurt",
                  cost: { stone: 2 },
                  does: () => {
                    shiftLoyalty("army", 10);
                    recordDeed("names", 1);
                    comeBackLater("names-on-the-wall", 9);
                  },
                },
              ),
              reply(
                "You’ll go home, and you won’t speak of it again.",
                "I’ll go home, Pharaoh, because you’ve ordered me to. But I only told them what they’d already heard from somebody’s mother.",
                {
                  mood: "hurt",
                  does: () => {
                    shiftLoyalty("army", -4);
                    comeBackLater("more-of-them-stand-there", 3);
                  },
                },
              ),
            ],
          }),
        },
        cutAway("Have the carving cut away."),
        reply(
          "Have him moved along.",
          "I’ll have it done after dark, Pharaoh, when there are fewer people to see it.",
          {
            does: () => {
              shiftLoyalty("army", -5);
              comeBackLater("more-of-them-stand-there", 3);
            },
          },
        ),
      ],
    };
  },

  "more-of-them-stand-there": () => ({
    who: "general",
    mood: "hurt",
    text: "You had a soldier sent away from that wall three months ago, Pharaoh. There are eleven of them standing there now. They take turns, so that there’s always somebody, and they’ve washed and put on their good belts. I could order them to leave. I came to ask you not to make me do it.",
    opts: [
      reply(
        "Cut the carving away. They’re right.",
        "Thank you, Pharaoh. I’ll go and tell them now, and I’d like to stand there with them while it’s done, if you can spare me for the morning.",
        {
          mood: "pleased",
          does: () => {
            shiftLoyalty("army", 9);
            recordDeed("heard", 1);
          },
        },
      ),
      reply(
        "Then leave them there. They’ll get tired of it.",
        "They won’t, Pharaoh. I’ve seen how long they can stand. But I’ll take that as your answer, and it’s better than the one that I was afraid of.",
        { mood: "hurt", does: () => shiftLoyalty("army", -3) },
      ),
    ],
  }),

  "names-on-the-wall": () => ({
    who: "general",
    mood: "calm",
    text: "I went past the wall of names this morning, Pharaoh. The lower ones have gone smooth already, because the children can reach them, and their mothers lift the smaller ones up to find the right place. Three of my new men told me that they’d joined because of it. I asked them whether they’d understood what the names were for. They said that they had.",
    opts: [
      reply(
        "Train them well, then.",
        "I mean to, Pharaoh. I’d like that wall to stay the length that it is.",
        {
          does: () => {
            state.training = clamp(state.training + 0.12, 0, 1);
            shiftLoyalty("army", 4);
          },
        },
      ),
    ],
  }),

  "a-sister-came": () => ({
    who: newGuest("Her brother went to Kush", { f: 1 }),
    mood: "hurt",
    text: "My brother was one of the names that the commander read out to you, Pharaoh. I’ve been told that you had all of them read, and that it was dark before it was finished, and that you didn’t send anybody for a lamp. I wanted to see your face, because I’ve been so angry with you, and I find that I’m a little less angry than I was on the road.",
    asks: [
      {
        t: "What was your brother like?",
        mood: "calm",
        text: "He was lazy, and he sang, and he owed money to everybody in our street. After we heard, they all came to the house one at a time to say that he’d paid them back. He hadn’t. I know that he hadn’t.",
      },
    ],
    opts: [
      reply(
        "You’re right to be angry.",
        "I thought that you’d tell me he had died for Egypt. Everybody else has. I’m going to go home now, Pharaoh, and I’ll tell my mother that you didn’t say it.",
        {
          mood: "hurt",
          does: () => {
            cheerEveryone(2);
            shiftLoyalty("army", 3);
          },
        },
      ),
      reply("He died for Egypt.", "Yes. They told us that you’d say so.", { mood: "hurt" }),
    ],
  }),

  "the-baker": () => {
    const baker = newGuest("A baker from Bubastis", { f: 0 });
    return {
      who: baker,
      mood: "afraid",
      text: "They said that you’d sent for me, Pharaoh, and I came as I was, so I’m sorry about the flour. If it’s about the gap in the line, I only stood there because there was nobody else in it. I shouted because I was frightened. I didn’t know that anybody had seen me.",
      opts: [
        reply(
          "I want you to lead men.",
          "Me, my lord? I can tell them when to get up, I suppose, because I’ve been getting up in the dark all my life. I’ll do it for as long as you want me to, but I’d like to keep my oven.",
          {
            does: () => {
              state.training = clamp(state.training + 0.08, 0, 1);
              comeBackLater("the-baker-leads", 9);
            },
          },
        ),
        reply(
          "Go home, with my thanks and some gold.",
          "I’ll be able to buy the other half of the oven from my cousin. I’ve been sharing it with him since we were boys, and he burns everything.",
          {
            mood: "pleased",
            cost: { gold: 1 },
            does: () => comeBackLater("the-baker-bakes", 9, { baker }),
          },
        ),
      ],
    };
  },

  "the-baker-leads": () => {
    shiftLoyalty("army", 4);
    return {
      who: "general",
      mood: "pleased",
      text: "That baker you gave me has two hundred men now, Pharaoh. He wakes them while it’s still dark, and he’s taught them to eat before they do anything else, and I’ve never had so few of them faint. He still thinks that somebody will find out he isn’t a soldier. I haven’t told him that all of us think so.",
    };
  },

  "the-baker-bakes": ({ baker }) => {
    shiftLoyalty("army", 3);
    return {
      who: baker,
      mood: "calm",
      text: "I’ve come about the grain, my lord. I built my oven beside the barracks, because I thought that I’d have plenty of customers. I do. But they were at Kush with me, and I find that I can’t take money from them, and I’m going to lose the oven by the harvest.",
      opts: [
        reply(
          "The palace will give you the grain.",
          "Then I’ll put your name on the loaves, my lord. I’ve got a stamp, but it’s a duck, so you’ll have to give me a week.",
          {
            mood: "pleased",
            cost: { grain: 3 },
            does: () => {
              shiftLoyalty("army", 5);
              cheerEveryone(1);
            },
          },
        ),
        reply(
          "Then you’ll have to learn to charge them.",
          "My wife told me the same thing, and she told me before I came all this way. I’ll try it with the ones that I don’t know.",
          {},
        ),
      ],
    };
  },
});

// ---------- Caravans ----------

onLater({
  "one-of-the-robbers": () => {
    const guest = newGuest("Lives in the hills", { f: 0 });
    return {
      who: guest,
      mood: "afraid",
      text: "Your trader will have told you about me, Pharaoh. I’m the one who was sitting on his donkey. He knew me, and he must have known where to send your soldiers, and nobody ever came. Then a month ago he left a sack of barley at the bottom of our hill, and he didn’t wait to be thanked. I’d like to stop being a thief, if there’s any way to do that.",
      asks: [
        {
          t: "Why did you rob them?",
          mood: "hurt",
          text: "We had goats, and then the well went dry, and then we didn’t have goats. I’d sold everything else by then. I’m not saying that it’s a good reason. I was sitting on the only thing that I’d ever bought from him, and he looked at me, and neither of us knew what to say.",
        },
      ],
      opts: [
        reply(
          "Walk in front of the caravans. You know the road.",
          "I know every place on it where I’d hide, Pharaoh. I’ll start by showing him those.",
          {
            mood: "pleased",
            does: () => {
              recordDeed("mercy", 1);
              comeBackLater("robber-on-the-road", 9, { honest: random() < 0.7 ? 1 : 0 });
            },
          },
        ),
        reply(
          "Go home. I haven’t seen you.",
          "I’ll go, Pharaoh. I don’t know what I’ll do when the barley’s finished, but I’ll try to do it somewhere else.",
          { mood: "hurt" },
        ),
        reply(
          "You’ve confessed. The Medjay can have you.",
          "I thought that you might say that. I told my wife to move the children before I set out. I’ll walk there by myself, if they’ll let me.",
          { mood: "hurt", does: () => cheerEveryone(-1) },
        ),
      ],
    };
  },

  "robber-on-the-road": ({ honest }) => {
    if (honest) {
      state.gold += 3;
      note("A caravan came safely through the hills with 3 gold.", "good");
    }
    return honest
      ? {
          who: "trader",
          mood: "pleased",
          text: "I want to tell you about the thief that you gave me, Pharaoh. We’d come to the narrow part, nine days out, and three men stood up from behind the rocks. He walked out in front of us, all by himself, and he greeted each of them by his mother’s name, and he asked after the goats. They helped us with the donkeys as far as the well.",
        }
      : {
          who: "trader",
          mood: "hurt",
          text: "That man you gave me left us in the night, Pharaoh, six days out. He took the lame donkey, which nobody else would have wanted, and he left all the good ones. And he left us a sack, and when I opened it, it was full of sandals. They were ours, from the last time. I’ve been trying to be angry about it, and I can’t decide where to start.",
        };
  },

  "mother-of-the-boy": () => {
    const mother = newGuest("Her son led the first donkey", { f: 1 });
    return {
      who: mother,
      mood: "hurt",
      text: "My son led the first donkey for your caravans, Pharaoh. The trader came to tell me himself, and he wouldn’t sit down. I’ve come about the wages. My son was promised one sack for going out and one for coming home, and the man at the store says that I’m only owed the first.",
      opts: [
        reply(
          "Give her both, and another every harvest.",
          "I only came for the one, Pharaoh. He’d been counting on it for a new roof. I’ll have it done, and I’ll tell people that he paid for it.",
          {
            mood: "hurt",
            cost: { grain: 3 },
            does: () => {
              cheerEveryone(2);
              recordDeed("fed", 1);
              comeBackLater("the-younger-son", 9, { mother });
            },
          },
        ),
        reply("The man at the store is right.", "I see. I’d hoped that he was only being careful.", {
          mood: "hurt",
          does: () => {
            recordDeed("scorn");
            cheerEveryone(-2);
          },
        }),
      ],
    };
  },

  "the-younger-son": ({ mother }) => ({
    who: mother,
    mood: "afraid",
    text: "You were good to me after my son was lost with the caravan, Pharaoh, so I’ve come to you with this as well. I’ve got another boy, and he’s eleven, and he’s asked the trader if he can lead the first donkey. He won’t listen to me. I thought that if you forbade it, he’d have to be angry with you instead.",
    opts: [
      reply(
        "Then I forbid it. He can be angry with me.",
        "Thank you. He’ll say terrible things about you, Pharaoh, and I’ll have to pretend that I agree with him.",
        {
          mood: "pleased",
          does: () => cheerEveryone(1),
        },
      ),
      reply(
        "Not yet. Let the trader teach him about donkeys first.",
        "He could do that here, in the yard, where I can see him from my roof. I hadn’t thought of that. And perhaps he’ll find out how much they bite.",
        {
          mood: "pleased",
          does: () => cheerEveryone(2),
        },
      ),
    ],
  }),

  "sand-in-the-bread": () => ({
    who: "priest",
    mood: "calm",
    text: "I’ve been asked to speak to you about the sieve, Pharaoh. The god’s bread has been made without sand for three months now, and nothing has happened to us, and that’s what is worrying some of the older priests. They’d prepared themselves for a sign. One of them has gone so far as to say that he misses the crunch.",
    opts: [
      reply(
        "Bake the god’s loaves in the old way, and yours in the new.",
        "That’s a very wise answer, Pharaoh. The god will have his bread as he’s always had it, and nobody will ask which of the two the priests are eating.",
        {
          mood: "pleased",
          does: () => shiftLoyalty("priests", 4),
        },
      ),
      reply(
        "The god has had sand in his teeth for long enough.",
        "I’ll tell them that you said so. I may put it a little differently.",
        {
          does: () => {
            shiftLoyalty("priests", -2);
            cheerEveryone(1);
          },
        },
      ),
    ],
  }),

  "beer-in-byblos": () => ({
    who: "trader",
    mood: "pleased",
    text: "Do you remember the woman in Byblos who made the sieve, Pharaoh? I told her how we make our beer. I went to see her again on this trip, and I couldn’t get to her door, because there was a line of sailors in front of it that went down to the harbour. She sends you her respects, and she asks what we do when it comes out sour.",
    opts: [
      reply(
        "Tell her. She’s earned it.",
        "I will. She’s given me a jar for you to try. It’s very good, and I’d be grateful if you didn’t tell your brewers that I said that.",
        {
          mood: "pleased",
          does: () => cheerEveryone(1),
        },
      ),
      reply(
        "Some things ought to stay in Egypt.",
        "I’ll tell her that you’re thinking about it, then. I’d better take another road past her house for a year or two.",
        {
          mood: "calm",
        },
      ),
    ],
  }),
});

// ---------- The court ----------

onLater({
  // `rival` is the adviser you said you'd listen to next.
  "did-you-listen": ({ rival }) => {
    const listened = state.advice === rival || (state.heed && state.heed.w === rival);
    if (!listened) {
      shiftLoyalty(rival === "general" ? "army" : "gov", -4);
    }
    return listened
      ? {
          who: rival,
          mood: "pleased",
          text: "You told me that you’d listen to me next, and you did. I’ve been in this hall for a long time, and I’ve heard that promise made to a good many people. I wanted to come and say that I’d noticed. If the plan goes badly, I’d like you to remember that I was grateful.",
        }
      : {
          who: rival,
          mood: "hurt",
          text: "You told me last season that you’d listen to me next. I went home and told my family about it, and I’ve been waiting since then to be asked. I’m not here to complain. I’d only like to know whether I should go on waiting.",
          opts: [
            reply(
              "I forgot. You were right to come.",
              "Then I’ll take that instead, because I don’t think I’ve ever heard it said in here before.",
              {
                mood: "calm",
                does: () => shiftLoyalty(rival === "general" ? "army" : "gov", 5),
              },
            ),
            reply(
              "I said it to be kind.",
              "I’d rather have been told no. I’d have known what to do with that.",
              {
                mood: "hurt",
                does: () => shiftLoyalty(rival === "general" ? "army" : "gov", -3),
              },
            ),
          ],
        };
  },

  "one-place-to-read-it": ({ name }) => ({
    who: "priest",
    mood: "calm",
    text:
      "You left us one place where " +
      name +
      "’s name could still be read, Pharaoh, and I thought that you’d like to know what’s become of it. It’s behind the lamp room, where nobody goes. We put the bread there every morning. Yesterday I found that somebody had been there before me, and had left a flower. None of us has owned up to it.",
    opts: [
      reply(
        "I’d like to see it.",
        "I’ll take you there myself, then. You’ll have to bend down. I think that it’s better for everybody who goes there to have to bend down a little.",
        { mood: "pleased", does: () => shiftLoyalty("priests", 4) },
      ),
      reply(
        "Let them keep their secret.",
        "I will. But I’ve asked for the lamp to be left burning there, so that whoever it is doesn’t fall over the step.",
        { mood: "pleased", does: () => shiftLoyalty("priests", 3) },
      ),
    ],
  }),

  "letter-from-the-sent-away": () => ({
    who: "scribe",
    mood: "calm",
    text: "There’s a letter from one of the people that you sent away after the night of the knives, Pharaoh. It’s taken a long time to reach us. There’s nothing in it about that night. It says that there are no date palms there, and that the bread is strange, and it asks whether somebody could clear the sand from a mother’s tomb before the feast, because there’s nobody left here to do it.",
    opts: [
      reply(
        "Have the tomb cleared, and write to say that it’s done.",
        "I’ll go and see to it myself, Pharaoh, so that I can describe it properly. I think that’s what the letter is really asking for.",
        {
          mood: "pleased",
          does: () => {
            recordDeed("mercy", 1);
            trust(0.04);
          },
        },
      ),
      reply(
        "They came to kill me. Let the sand have it.",
        "Yes, Pharaoh. I won’t answer it, then. I’ll keep it with the others.",
        { mood: "hurt" },
      ),
    ],
  }),
});
