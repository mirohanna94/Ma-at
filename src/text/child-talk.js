// Conversations a child can start with you, and how each answer changes them.

import { state } from "../rules/state.js";

export const CHILD_TALK = [
  {
    id: "dark",
    young: 1,
    q: (child) =>
      "When I put out the lamp at night, I can hear the river moving. " +
      (low(child, 0)
        ? "I went out to look at it, and nobody stopped me, because the guards were asleep."
        : "I know that it’s only water, but could I sleep in your room tonight?"),
    a: [
      {
        t: "A pharaoh’s child mustn’t be afraid of the dark.",
        e: (child) =>
          low(child, 0)
            ? reply(
                "I’m not afraid of it. I went out because I wanted to see what was making the noise.",
                "pleased",
                [-1, 0, 0, 0, 0],
                4,
              )
            : reply("Yes, Father. I won’t tell you about it again.", "hurt", [1, 0, 0, 0, 1], -8),
      },
      {
        t: "I hear it too. Let’s go and listen to it together.",
        e: (child) =>
          low(child, 0)
            ? goesOn(
                "riverBoat",
                reply("Do you mean now, in the dark? Can we take the boat?", "pleased", [0, 0, 0, 0, -1], 10),
              )
            : goesOn(
                "riverAlways",
                reply(
                  "It isn’t nearly so loud when you’re here. Have you always been able to hear it?",
                  "pleased",
                  [-1, 0, 0, 0, -1],
                  12,
                ),
              ),
      },
      {
        t: "Say a prayer to Amun, and then go to sleep.",
        e: (child) =>
          low(child, 2)
            ? reply(
                "I’ve already said one, and I said another one for you in case you’d forgotten.",
                "calm",
                [0, 0, -1, 0, 0],
                3,
              )
            : goesOn(
                "noAnswer",
                reply(
                  "I’ve tried that, but he never answers, so I don’t know if he’s listening.",
                  "calm",
                  [0, 0, 1, 0, 0],
                  -2,
                ),
              ),
      },
    ],
  },
  {
    id: "bird",
    young: 1,
    q: (child) =>
      "I hit the stable boy today, and I thought that I should tell you before the tutor does. " +
      (low(child, 1)
        ? "I didn’t mean to do it. He laughed at the way I was reading, and I’d hit him before I’d thought about it."
        : "He laughed at the way I read, so I hit him until he stopped laughing."),
    a: [
      {
        t: "Go to him in front of the others, and tell him that you were wrong.",
        e: (child) =>
          low(child, 1)
            ? goesOn(
                "stableSorry",
                reply(
                  "With everybody watching? ... All right. But I’d like to do it now, before I think about it.",
                  "afraid",
                  [0, -1, 0, 0, -1],
                  2,
                ),
              )
            : goesOn(
                "stableRefused",
                reply(
                  "I won’t do that. He’s only a stable boy, and he started it!",
                  "angry",
                  [0, 1, 0, 0, 1],
                  -8,
                ),
              ),
      },
      {
        t: "Good. Nobody should laugh at a pharaoh’s child.",
        e: (child) =>
          low(child, 1)
            ? goesOn(
                "stableCried",
                reply(
                  "I thought that it would make me feel better, but he cried, and it didn’t.",
                  "hurt",
                  [0, 1, 0, 1, 0],
                  -2,
                ),
              )
            : reply(
                "He won’t do it again, and neither will the others, because they all saw it.",
                "pleased",
                [-1, 1, 0, 1, 0],
                7,
              ),
      },
      {
        t: "Then learn to read so well that nobody can laugh at you.",
        e: (child) =>
          goesOn(
            low(child, 4) && "teachMe",
            reply(
              low(child, 4)
                ? "Would you teach me? I’d rather that it was you, because the tutor sighs when I get to a hard word."
                : "I would, but the tutor makes everything sound like a list of onions.",
              low(child, 4) ? "pleased" : "calm",
              [0, -1, 0, 0, low(child, 4) ? -1 : 0],
              low(child, 4) ? 8 : 0,
            ),
          ),
      },
    ],
  },
  {
    id: "loaf",
    q: (child) =>
      "There was a woman at the gate today with two little ones who weren’t even crying. " +
      (low(child, 3)
        ? "I gave her my supper, and now the steward says that I’m not allowed to do that."
        : "The steward sent her away. Why do they keep coming here, if we can’t feed all of them?"),
    a: [
      {
        t: "I gave bread to the hungry when I was your age, and you should do it too.",
        e: (child) =>
          low(child, 3)
            ? goesOn(
                "gateSteward",
                reply(
                  "Then I’m going to tell the steward that the pharaoh said so, and I’m going to tell him tonight.",
                  "pleased",
                  [0, 0, 0, -1, 0],
                  8,
                ),
              )
            : reply(
                "Do you mean all of them, every day? That would be an enormous amount of bread.",
                "calm",
                [0, 0, 0, -1, 0],
                0,
              ),
      },
      {
        t: "If you feed one of them today, there will be a hundred tomorrow.",
        e: (child) =>
          low(child, 3)
            ? goesOn(
                "gateHundred",
                reply(
                  "Then tomorrow we should feed a hundred. We had goose tonight, and nobody finished it.",
                  "angry",
                  [0, 0, 0, 0, 1],
                  -7,
                ),
              )
            : reply(
                "That’s what I thought too, but I didn’t like to say it in front of her.",
                "calm",
                [0, 0, 0, 1, 0],
                3,
              ),
      },
      {
        t: "What do you think a pharaoh should do?",
        e: (child) =>
          low(child, 4)
            ? goesOn(
                "storeMore",
                reply(
                  "I think that he should store more in the good years, so that nobody has to come and stand at the gate in the bad ones.",
                  "calm",
                  [0, -1, 0, -1, -1],
                  9,
                ),
              )
            : reply(
                "But you’re the pharaoh. If you don’t know, then why would I?",
                "calm",
                [0, 0, 0, 0, 0],
                2,
              ),
      },
    ],
  },
  {
    id: "brother",
    q: (child, sibling) =>
      sibling.n +
      " says " +
      (sibling.f ? "she" : "he") +
      " is going to be pharaoh, and that I’ll be sent to Thebes to have my head shaved. Is that true?",
    a: [
      {
        t: "I haven’t decided yet. Show me who you are.",
        e: (child) =>
          low(child, 0)
            ? reply(
                "Then I want you to watch me this year, and not only when the tutor tells you to.",
                "pleased",
                [-1, 1, 0, 0, 0],
                3,
                {
                  fam: -3,
                },
              )
            : goesOn(
                "siblingEnough",
                reply(
                  "But what happens if I show you who I am, and it isn’t enough?",
                  "afraid",
                  [1, 0, 0, 0, 0],
                  -3,
                ),
              ),
      },
      {
        t: "Nobody is going to send you anywhere.",
        e: (child) =>
          goesOn(
            "siblingSwear",
            reply(
              "Would you swear to it? Not because I don’t believe you. I’d only like to be able to say that you swore.",
              "calm",
              [0, -1, 0, 0, 0],
              8,
              {
                promise: 1,
              },
            ),
          ),
      },
      {
        t: "There are worse things that could happen to you than Thebes.",
        e: (child) =>
          low(child, 2)
            ? reply(
                "I suppose that I would be close to the god there, and I’d get to carry the lamp.",
                "calm",
                [0, 0, -1, 0, 0],
                -2,
                {
                  fam: -4,
                },
              )
            : goesOn(
                "siblingTrue",
                reply(
                  "So it’s true, then. I wish that you’d told me before somebody else did.",
                  "hurt",
                  [0, 1, 0, 0, 1],
                  -13,
                  {
                    fam: -7,
                    scorn: 1,
                  },
                ),
              ),
      },
    ],
  },
  {
    id: "peasant",
    q: (child) =>
      "There’s a farmer who has been talking at the court for nine days, because a steward took his donkeys when one of them ate a mouthful of barley. " +
      (low(child, 1)
        ? "He talks so well that they keep telling him to come back tomorrow, just so that they can hear more of it."
        : "I don’t understand why they don’t just have him beaten and send him home."),
    a: [
      {
        t: "Give him back his donkeys, and give him the steward’s donkeys as well.",
        e: (child) =>
          goesOn(
            low(child, 3) ? "donkeysHome" : "donkeysAll",
            reply(
              low(child, 3)
                ? "Can I be the one who takes them to him? I know which ones are his, because they come when he calls them."
                : "You’d give him all of them, only because of a mouthful of barley?",
              low(child, 3) ? "pleased" : "calm",
              [0, 0, 0, -1, 0],
              low(child, 3) ? 8 : 1,
              {
                gov: -2,
                good: "heard",
              },
            ),
          ),
      },
      {
        t: "Go and listen to him, and stay for all nine days of it.",
        e: (child) =>
          low(child, 4)
            ? reply(
                "He said that a judge is like a pair of scales, and that if the scales lie, there’s nothing left to weigh with. I asked him to say it again, so that I could remember it.",
                "calm",
                [0, -1, 0, 0, -1],
                7,
              )
            : reply(
                "I did listen, and he said the same thing nine times in different words.",
                "calm",
                [0, 0, 0, 0, 0],
                -2,
              ),
      },
      {
        t: "The steward is useful to me, and the farmer isn’t.",
        e: (child) =>
          goesOn(
            low(child, 3) && "whoToAsk",
            reply(
              low(child, 3)
                ? "But if he can’t ask you, then who is he supposed to ask?"
                : "I hadn’t thought of it like that, but I suppose it makes sense.",
              low(child, 3) ? "hurt" : "calm",
              [0, 0, 0, 1, 1],
              low(child, 3) ? -8 : 2,
              {
                lie: 0,
              },
            ),
          ),
      },
    ],
  },
  {
    id: "stone",
    q: (child) =>
      "They took me to see the great pyramids today. " +
      (low(child, 2)
        ? "I put my hand on one of them, when nobody was looking. Do you think that he knows I did it?"
        : "They’re very big, but they only sit there, and the man who showed us round couldn’t tell me one thing that Khufu ever said."),
    a: [
      {
        t: "You said his name just now, and that’s what they were built for.",
        e: (child) =>
          goesOn(
            "khufuName",
            reply(
              "Khufu. Khufu. Khufu. ... Do you think that three is enough, or should I do it every day?",
              "pleased",
              [0, 0, -1, 0, -1],
              8,
            ),
          ),
      },
      {
        t: "Some say that he was hated for building it, and it’s still standing.",
        e: (child) =>
          reply(
            low(child, 3)
              ? "Then I don’t think I want one, if people had to hate him for it."
              : "When it’s my turn, I want one that’s bigger than his.",
            low(child, 3) ? "calm" : "pleased",
            [0, 0, 0, low(child, 3) ? -1 : 1, 0],
            3,
          ),
      },
      {
        t: "It’s only stone. You should look after the living.",
        e: (child) =>
          reply(
            low(child, 2)
              ? "You shouldn’t say that when we’re standing right next to him."
              : "That’s what I said to the tutor, and he told me to lower my voice.",
            low(child, 2) ? "afraid" : "pleased",
            [0, 0, 1, -1, 0],
            low(child, 2) ? -3 : 6,
          ),
      },
    ],
  },
  {
    id: "spear",
    q: (child) =>
      "Yuput let me hold a real spear today, with the men watching. " +
      (low(child, 0)
        ? "I’d like to go and drill with them, and I don’t mean once, I mean every day."
        : "It was much heavier than it looks, and they all saw me drop it."),
    a: [
      {
        t: "Then go and drill with them, and sleep where they sleep.",
        e: (child) =>
          low(child, 0)
            ? goesOn(
                "spearPacked",
                reply(
                  "Can I go tonight? I’ve already packed, in case you said yes.",
                  "pleased",
                  [-1, 0, 0, 0, 0],
                  8,
                  {
                    army: 4,
                    fav: 5,
                  },
                ),
              )
            : goesOn(
                "spearOrdered",
                reply(
                  "I’ll go, if the pharaoh orders me to.",
                  "afraid",
                  [child.tr[4] < 2 ? -1 : 1, 0, 0, 0, 0],
                  -7,
                  {
                    army: 2,
                    fav: 2,
                  },
                ),
              ),
      },
      {
        t: "Pick it up again. I’ll stand here with you while you do it.",
        e: (child) =>
          reply(
            low(child, 0)
              ? "I never dropped it in the first place! But you can still stay and watch, if you want to."
              : "My arms are shaking, but look, I’ve got it, and I haven’t dropped it.",
            "pleased",
            [-1, 0, 0, 0, -1],
            11,
          ),
      },
      {
        t: "You’ll always have people to hold a spear for you.",
        e: (child) =>
          reply(
            low(child, 0)
              ? "But I don’t want somebody else to do it. That’s the part that I’m afraid of."
              : "I’m glad, because I didn’t enjoy it at all.",
            low(child, 0) ? "hurt" : "calm",
            [1, 0, 0, 0, 0],
            low(child, 0) ? -7 : 3,
          ),
      },
    ],
  },
  {
    id: "hungry",
    // Not if the palace went hungry as well, because there is no goose then.
    when: (child) =>
      !state.king.wentHungry && child.deeds.some((deed) => deed.k === "hunger" && deed.r === child.reign),
    q: (child) =>
      "We had roast goose tonight, and nobody at the table said anything. " +
      (low(child, 3)
        ? "The cook’s sister has died, in her village, because there wasn’t any bread there. The cook still had to make the goose."
        : "When I went down to the kitchen, they were all talking, and they stopped when they saw that it was me."),
    a: [
      {
        t: "I know about it. I made that choice, and if I’d had a better one I would tell you.",
        e: (child) =>
          goesOn(
            low(child, 4) ? "hungerFault" : "hungerChoice",
            reply(
              low(child, 4)
                ? "Thank you for telling me. I was afraid that you’d say it was nobody’s fault."
                : "Was it you? Everybody has been telling me that it was the river.",
              "calm",
              [0, -1, 0, 0, -1],
              6,
            ),
          ),
      },
      {
        t: "It was the river that did that, and it wasn’t me.",
        unlike: "very open",
        e: (child) =>
          goesOn(
            low(child, 4) && "hungerGrain",
            reply(
              low(child, 4)
                ? "But the cook says that there was grain here in the palace the whole time. Somebody isn’t telling me the truth."
                : "I told them that it was the river, but I don’t think that they believed me.",
              low(child, 4) ? "hurt" : "calm",
              [0, 0, 0, 0, low(child, 4) ? 1 : 0],
              low(child, 4) ? -9 : 2,
              {
                lie: 1,
              },
            ),
          ),
      },
      {
        t: "Eat your goose.",
        unlike: "very gentle",
        e: (child) =>
          reply("I’m not hungry any more. May I go?", "hurt", [0, 1, 0, low(child, 3) ? -1 : 1, 1], -9, {
            scorn: 1,
          }),
      },
    ],
  },
  {
    id: "afterhunt",
    when: (child, sibling) => sibling.scar,
    q: (child) =>
      "They still talk about the hippo. When I come into a room they all stop, and then one of them makes the noise that it made, and they think I don’t hear it.",
    a: [
      {
        t: "Then we’ll go back to the marsh, you and I, in one boat.",
        e: (child) =>
          goesOn(
            !low(child, 4) && "marshRefused",
            reply(
              low(child, 4)
                ? "My legs start to shake when I even think about it. But if you’re in the boat as well, then I’ll go."
                : "I’m not going back there, and you can’t make me.",
              low(child, 4) ? "afraid" : "angry",
              [low(child, 4) ? -2 : 0, 0, 0, 0, 0],
              low(child, 4) ? 12 : -3,
              {
                heal: low(child, 4),
              },
            ),
          ),
      },
      {
        t: "You lived through it, and most men don’t.",
        e: (child) =>
          goesOn(
            "marshScream",
            reply(
              "But most men didn’t scream, and I did, and everybody heard it.",
              "hurt",
              [-1, 0, 0, 0, 0],
              6,
            ),
          ),
      },
      {
        t: "Then give them something else to talk about.",
        e: (child) =>
          reply(
            low(child, 1)
              ? "I’ll try to think of something, but it would have to be better than a hippo."
              : "I’ve already thought of something, and nobody is going to laugh at it.",
            low(child, 1) ? "calm" : "angry",
            [0, 1, 0, 0, 0],
            1,
          ),
      },
    ],
  },
  {
    id: "die",
    old: 1,
    q: (child) =>
      "When it’s me, and you aren’t there to ask any more, what’s the first thing that I should do?",
    a: [
      {
        t: "Be slow to trust people. A pharaoh has a great many friends until the day when he needs one.",
        e: (child) =>
          goesOn(
            low(child, 1) ? "lonely" : "whoseNames",
            reply(
              low(child, 1)
                ? "That sounds lonely. Is that how it’s been for you, all this time?"
                : "Then who should I start with? I’d like you to tell me their names.",
              low(child, 1) ? "hurt" : "calm",
              [0, low(child, 1) ? 0 : 1, 0, 1, 0],
              3,
            ),
          ),
      },
      {
        t: "Listen to people. Those who can listen are the ones the gods love.",
        e: (child) =>
          goesOn(
            low(child, 4) && "stillListening",
            reply(
              low(child, 4)
                ? "I’m listening now, if there’s anything else that you want to tell me."
                : "You’ve told me that every year since I could walk, so I think that I must have been listening.",
              low(child, 4) ? "pleased" : "calm",
              [0, -1, -1, 0, -1],
              6,
            ),
          ),
      },
      {
        t: "Bury me properly, and after that, see that everybody is fed.",
        e: (child) =>
          reply(
            "I’ll do both of them, and I won’t let anybody forget your name while I’m alive.",
            "pleased",
            [0, 0, -1, -1, 0],
            10,
          ),
      },
    ],
  },
  {
    id: "song",
    q: (child) =>
      "I’ve made a song about you. " +
      (low(child, 1)
        ? "It isn’t finished, because I can’t find anything that goes with the last line."
        : "The tutor says that I have to change the part about your nose before anybody hears it."),
    a: [
      {
        t: "Sing it to me, and don’t leave out the part about my nose.",
        e: (child) =>
          goesOn(
            "songEnd",
            reply(
              "That’s the first time that anybody has let me get all the way to the end.",
              "pleased",
              [-1, -1, 0, 0, 0],
              13,
            ),
          ),
      },
      {
        t: "Sing it to the whole court tomorrow.",
        e: (child) =>
          low(child, 0)
            ? reply(
                "Could I have drums for it? I’ve already asked the drummer, and he said that he would if you would.",
                "pleased",
                [-1, 0, 0, 0, 0],
                7,
                {
                  fav: 6,
                },
              )
            : goesOn(
                "songOnlyYou",
                reply(
                  "To all of them, at the same time? I thought that I’d only be singing it to you.",
                  "afraid",
                  [1, 0, 0, 0, 0],
                  -2,
                  {
                    fav: 3,
                  },
                ),
              ),
      },
      {
        t: "I have three governors waiting to see me.",
        e: (child) =>
          goesOn(
            "songShort",
            reply(
              "It isn’t a long song. I could have sung it to you while you were telling me that.",
              "hurt",
              [0, 0, 0, 0, 1],
              -10,
            ),
          ),
      },
    ],
  },
  {
    id: "traitor",
    when: (child) => child.deeds.some((deed) => deed.k === "coup" && deed.r === child.reign),
    q: (child) =>
      "I saw the man who tried to kill you, when they brought him through. He used to carry me round the garden on his shoulders.",
    a: [
      {
        t: "I trusted him with my life. You should remember what he did with it.",
        e: (child) =>
          reply(
            "I’ll remember it, and I’ll remember his face as well.",
            low(child, 0) ? "angry" : "afraid",
            [0, 1, 0, 1, 0],
            1,
          ),
      },
      {
        t: "He carried you because he was fond of you. That’s true, and so is the rest of it.",
        e: (child) =>
          goesOn(
            low(child, 4) ? "traitorWorse" : "traitorBoth",
            reply(
              low(child, 4)
                ? "I think that’s worse. I’d rather that he’d been pretending the whole time."
                : "They can’t both be true, because if he was fond of me, he wouldn’t have done it.",
              "hurt",
              [0, -1, 0, 0, -1],
              7,
            ),
          ),
      },
      {
        t: "You won’t have to see him again.",
        e: (child) =>
          reply(
            "I know what that means. I’m not so little that I don’t know what it means.",
            low(child, 1) ? "hurt" : "pleased",
            [-1, 1, 0, 0, 0],
            -2,
          ),
      },
    ],
  },
];

// `next` names what you can say after that, from follow-ups.js.
function goesOn(next, answer) {
  return { ...answer, next };
}

function reply(say, mood, traits, love = 0, extra) {
  return {
    say,
    mood,
    d: traits,
    love,
    x: extra,
  };
}

function low(child, trait) {
  return child.tr[trait] <= 1;
}
