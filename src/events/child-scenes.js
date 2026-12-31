// Scenes with the royal children, and the draw that picks one.
import { queueScene, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { catchIllness } from "../rules/doctor.js";
import {
  addFavour,
  addLove,
  answer,
  childDies,
  giveNickname,
  hasTrait,
  kidsAtHome,
  kidsNearby,
  refusedWish,
  shiftTraits,
  whoIs,
  writeInBook,
} from "../rules/family.js";
import { goOn } from "../rules/follow-ups.js";
import { comeBackLater } from "../rules/later.js";
import { closeVineyards } from "../rules/king.js";
import { cheerEveryone, clearHeir } from "../rules/moods.js";
import { heShe, HeShe, himHer, hisHer } from "../rules/pronouns.js";
import { pick, randInt, random } from "../rules/random.js";
import { state } from "../rules/state.js";

const CHILD_SCENES = [
  {
    id: "ruin",
    w: 0.7,
    ok: (child) => child.age >= 7 && !child.wine && !state.dry && (state.wine > 0 || state.at.vines > 0),
    run: (child) => ({
      mood: "hurt",
      text: "Do you remember the man who made my first bow? I found him today, sitting outside the wine cellar. He sold his tools, and after that he sold his boat, and when I spoke to him he didn’t know who I was. His little girl was sitting next to him, holding his sandals so that nobody would take them.",
      opts: [
        {
          t: "Bring them both inside. He’ll have work here, and no wine.",
          sub: "Costs 1 gold",
          ok: () => state.gold >= 1,
          f: () => {
            state.gold--;
            comeBackLater("bowmaker", [2, 4], { child: child.id });
            addLove(child, 10);
            shiftTraits(child, 0, 0, 0, -1);
            if (random() < 0.3) {
              child.wine = "hate";
            }
            writeInBook(
              child,
              "Brought a ruined bowmaker into the palace.",
              "Brought a ruined bowmaker into the palace, and checks his hands every morning. They’ve nearly stopped shaking.",
            );
            return answer(
              "calm",
              "He cried when he saw the wood that we’d put out for him. Could the girl stay in my room for now? She won’t let go of the sandals.",
              { opts: goOn(child, "bowmakersGirl") },
            );
          },
        },
        {
          t: "That’s what wine does to some people. You should look at it, and remember it.",
          f: () => {
            child.wine = "hate";
            shiftTraits(child, 0, -1);
            addLove(child, -2);
            writeInBook(
              child,
              "Will not have wine at the table.",
              "Will not have wine at the table, and won’t say why. I know why.",
              "Will not have wine at the table. The rest of us have to drink quickly.",
            );
            return answer(
              "hurt",
              "But it’s ours. We make it, and it’s got your name on the jars. I looked.",
              { opts: goOn(child, "nameOnTheJars") },
            );
          },
        },
        {
          t: "Then he should have drunk less of it.",
          f: () => {
            shiftTraits(child, 0, 0, 0, 1);
            addLove(child, -7);
            return answer(
              "hurt",
              "That’s what everybody else told me, and they all had cups in their hands when they said it.",
            );
          },
        },
      ],
    }),
  },
  {
    id: "close",
    w: 3,
    ok: (child) => child.wine === "hate" && child.age >= 10 && !state.dry,
    run: (child) => ({
      mood: "angry",
      text: "I want you to close the vineyards, and I mean all of them. I know that it’s good land, and that the people who work it are good people. But go down to the harbour one morning and look at who’s asleep there, and then tell me that it’s worth it.",
      opts: [
        {
          t: "You’re right. We’ll close them.",
          sub: "No more wine is made in Egypt",
          f: () => {
            addLove(child, 16);
            closeVineyards(1);
            writeInBook(child, "Asked for the vineyards to be closed, and they were.");
            return answer(
              "afraid",
              "You’re really going to do it? I’d brought four more reasons, and I’d put the best one last.",
              { opts: goOn(child, "vineyardReasons") },
            );
          },
        },
        {
          t: "Beer does the same thing to people. Should I close the ovens too?",
          f: () => {
            shiftTraits(child, 0, -1, 0, 0, -1);
            addLove(child, 2);
            return answer(
              "hurt",
              "No, because beer is only barley and people need it. ... It isn’t only barley, though, is it? I’ll have to think about that.",
            );
          },
        },
        {
          t: "When you’re pharaoh, you can close them yourself.",
          f: () => {
            addLove(child, -4);
            shiftTraits(child, -1);
            writeInBook(child, "Has said what will happen to the vineyards.");
            return answer(
              "angry",
              "Then I will, and I’ll do it on the first day, before anybody can talk me out of it.",
            );
          },
        },
      ],
    }),
  },
  {
    id: "cups",
    w: 3.4,
    ok: (child) =>
      child.age >= 15 &&
      !child.wine &&
      state.wine > 0 &&
      !state.dry &&
      (child.love < 64 || child.forced || child.tr[0] >= 2 || (child.did || []).includes("feast")),
    run: (child) => ({
      mood: "afraid",
      text: "It’s only so that I can sleep. I have one cup and everything goes quiet, and then I have another one so that it stays quiet. I’m all right in the mornings. Most mornings, I’m all right.",
      opts: [
        {
          t: "Then I’ll sit up with you tonight, and tomorrow night as well.",
          sub: "You’ll have one month fewer next season",
          f: () => {
            state.tired = 1;
            addLove(child, 15);
            if (random() < 0.75) {
              shiftTraits(child, -1, 0, 0, 0, -1);
              writeInBook(
                child,
                "Was drinking at night. Stopped.",
                "Was drinking at night. The pharaoh sat on the floor by the bed for nineteen nights. I held the lamp for two of them.",
              );
              return answer(
                "hurt",
                "You snore, you know. I lay there listening to you, and it was morning before I’d thought about the cellar. Will you come again tonight?",
                { opts: goOn(child, "nightWatch") },
              );
            }
            child.wine = "drink";
            writeInBook(child, "Drinks at night.");
            return answer("hurt", "It helped while you were there.");
          },
        },
        {
          t: "Give me the keys to the cellar.",
          f: () => {
            addLove(child, -8);
            if (hasTrait(child, 4) && random() < 0.6) {
              return answer(
                "calm",
                "Here they are. Please take them quickly, before I start to think of a reason why you shouldn’t.",
              );
            }
            child.wine = "drink";
            shiftTraits(child, 0, 1, 0, 0, 1);
            writeInBook(
              child,
              "Drinks. Hides it.",
              "Drinks. Hides it badly, because I think " + heShe(child) + " would like somebody to notice.",
              "Drinks. The palace is short eleven cups.",
            );
            return answer(
              "angry",
              "You can have them. But you ought to know that I’ve got other ways of getting it.",
              { opts: goOn(child, "otherWays") },
            );
          },
        },
        {
          t: "Everybody drinks a little.",
          f: () => {
            addLove(child, 3);
            child.wine = "drink";
            writeInBook(
              child,
              "Drinks at night.",
              "Drinks at night. I moved the good lamp, so that at least the stairs are lit.",
              "Drinks at night, and sings.",
            );
            return answer("pleased", "That’s what I keep saying to them! I’ve been saying exactly that.");
          },
        },
      ],
    }),
  },
  {
    id: "forty",
    w: 4,
    ok: (child) => child.wine === "drink" && child.age >= 16,
    run: (child) => ({
      mood: "afraid",
      text: "I haven’t had any wine for forty days. My hands stopped shaking on the ninth day, and I kept waiting for somebody to say something about it. Nobody did, so I thought that I’d tell you myself.",
      opts: [
        {
          t: "I noticed it. I was afraid to say it out loud, in case it stopped.",
          f: () => {
            addLove(child, 16);
            shiftTraits(child, -1, -1, 0, 0, -1);
            child.wine = random() < 0.8 ? "sober" : "drink";
            giveNickname(child, "who put the cup down");
            writeInBook(
              child,
              "Put the cup down.",
              "Put the cup down. I’ve recorded eleven battles in this book, and this was harder.",
            );
            return answer("hurt", "Did you really? I was afraid of that too. It’ll be forty-one tomorrow.", {
              opts: goOn(child, "fortyOne"),
            });
          },
        },
        {
          t: "It’s only been forty days. Come back to me when it’s a year.",
          f: () => {
            addLove(child, -12);
            shiftTraits(child, 0, 1);
            if (random() < 0.4) {
              child.wine = "sober";
            }
            return answer("hurt", "All right. Then I’ll come back when it’s a year.", {
              opts: goOn(child, "untilAYear"),
            });
          },
        },
      ],
    }),
  },
  {
    id: "inner",
    w: 1.4,
    ok: (child) => child.age >= 6,
    run: (child) => ({
      mood: hasTrait(child, 2) ? "calm" : "afraid",
      text: hasTrait(child, 2)
        ? "They took me all the way to the back of the temple today, to the room where the god is. It was dark, and he was much smaller than I’d thought. They had to come in and get me, because I didn’t want to leave him by himself."
        : "They took me to the back of the temple today. It was dark, and I could hear something breathing. The priest told me that it was the god, but I don’t think that gods have to breathe.",
      opts: [
        {
          t: "We’ll go back there tomorrow, you and I.",
          f: () => {
            addLove(child, 8);
            if (hasTrait(child, 2)) {
              shiftTraits(child, 0, 0, -1);
              giveNickname(child, "who sits with the god");
              writeInBook(
                child,
                "Goes to the temple most mornings.",
                "Goes to the temple before anyone is awake. The god is lucky to have the company.",
                "Goes to the temple most mornings. We can all hear the singing.",
              );
              return answer(
                "pleased",
                "Can we go before the sun comes up? That’s when they bring him his breakfast, and I’d like to be there for it.",
                { opts: goOn(child, "godsBreakfast") },
              );
            }
            shiftTraits(child, -1, 0, -1);
            return answer("afraid", "Will you go in first, and tell me if it’s still there?", {
              opts: goOn(child, "somethingBreathing"),
            });
          },
        },
        {
          t: "You don’t have to go in there again.",
          f: () => {
            addLove(child, 3);
            shiftTraits(child, hasTrait(child, 2) ? 0 : 1, 0, 1);
            return answer(
              hasTrait(child, 2) ? "hurt" : "pleased",
              hasTrait(child, 2)
                ? "But I want to. I promised him that I’d come back."
                : "I’m glad, because it smelled of old geese as well.",
              hasTrait(child, 2) && { opts: goOn(child, "promisedTheGod") },
            );
          },
        },
        {
          t: "What you heard was Padiamun. He’s got a bad chest.",
          f: () => {
            shiftTraits(child, -1, 0, 1);
            addLove(child, 7);
            return answer("pleased", "Does the god know that he’s doing that? It must keep him awake.");
          },
        },
      ],
    }),
  },
  {
    id: "quake",
    w: 1,
    ok: (child) => child.age >= 5,
    run: (child) => ({
      mood: "afraid",
      text: "Did you feel the floor move? I was at the table, and the lamp walked all the way across it by itself, and nobody was touching it. Then I went to look for the cook, and the kitchen wall had come open from the top to the bottom.",
      opts: [
        {
          t: "Come outside with me. We’ll sleep under the sky tonight.",
          f: () => {
            addLove(child, 11);
            shiftTraits(child, hasTrait(child, 0) ? -1 : 0);
            writeInBook(
              child,
              "The earth shook this year. Slept outside for a month after.",
              "The earth shook. " + HeShe(child) + " carried the cat out before anything else.",
              "The earth shook. " + HeShe(child) + " was the first one out of the door.",
            );
            return answer(
              hasTrait(child, 0) ? "pleased" : "calm",
              hasTrait(child, 0)
                ? "Could we go on sleeping out here, even after it stops?"
                : "But what do we do if the ground does it out here as well?",
              !hasTrait(child, 0) && { opts: goOn(child, "shakingOutside") },
            );
          },
        },
        {
          t: "It was only Geb laughing down there, and it’s over now.",
          f: () => {
            if (hasTrait(child, 2)) {
              addLove(child, 4);
              return answer("calm", "What was he laughing at? Was it something that we did?", {
                opts: goOn(child, "gebLaughing"),
              });
            }
            shiftTraits(child, 1);
            child.quake = 1;
            writeInBook(
              child,
              "Won’t sleep under a stone roof since the shaking.",
              0,
              "Afraid of ceilings now.",
            );
            return answer(
              "afraid",
              "They told me that it was over the first time as well, and then it did it again.",
            );
          },
        },
        {
          t: "Go and find out if anybody’s hurt.",
          f: () => {
            if (hasTrait(child, 0) && hasTrait(child, 3)) {
              shiftTraits(child, -1, 0, 0, -1);
              addFavour(child, 8);
              giveNickname(child, "who dug with " + hisHer(child) + " hands");
              writeInBook(
                child,
                "Dug two people out of the kitchen wall.",
                "Dug two people out of the kitchen with bare hands, and went back for the dog.",
                "Dug in the kitchen wall. Got in the way of the men doing it, mostly.",
              );
              return answer(
                "calm",
                "There were two people under the kitchen wall, and we got them both out. One of them was the cook who doesn’t like me. She held on to my hand, and she wouldn’t let go of it until the doctor came.",
              );
            }
            shiftTraits(child, 1);
            addLove(child, -7);
            return answer(
              "hurt",
              "I went, as you told me to. I saw them being carried out. I wish that you hadn’t sent me.",
            );
          },
        },
      ],
    }),
  },
  {
    id: "nurse",
    w: 1,
    ok: (child) => child.age >= 6 && child.age < 16,
    run: (child) => ({
      mood: "hurt",
      text: "Nurse died this morning. They’d already washed her when I got there, and somebody had put her hands straight at her sides, but she never held them like that.",
      opts: [
        {
          t: "Sit down here with me, and tell me what she used to sing to you.",
          f: () => {
            addLove(child, 13);
            shiftTraits(child, 0, -1, 0, 0, -1);
            return answer(
              "hurt",
              "I only know the first half of it, because I always fell asleep before the end. Now nobody knows the rest.",
              { opts: goOn(child, "nursesSong") },
            );
          },
        },
        {
          t: "She’ll have a proper burial, with her name written over her.",
          f: () => {
            addLove(child, 8);
            shiftTraits(child, 0, 0, -1, -1);
            writeInBook(
              child,
              "Went to a servant’s burial and stood at the front.",
              0,
              "Went to a servant’s burial and stood at the front, where a pharaoh’s child doesn’t stand.",
            );
            return answer(
              "calm",
              "Could I be the one who chooses what we put in with her? I know what she liked. Nobody else ever asked her.",
              { opts: goOn(child, "nursesThings") },
            );
          },
        },
        {
          t: "She was old, and you’ve got lessons to go to.",
          unlike: "very gentle",
          f: () => {
            addLove(child, -14);
            shiftTraits(child, 0, 1, 0, 1, 1);
            recordDeed("scorn");
            return answer("hurt", "She wasn’t old. She was thirty-four.", {
              opts: goOn(child, "nurseWasYoung"),
            });
          },
        },
      ],
    }),
  },
  {
    id: "mother",
    w: 0.9,
    ok: (child) => child.age >= 6 && !state.king.f,
    run: (child) => ({
      mood: "afraid",
      text: "Mother hasn’t got up for three days. They keep going in with clean water and coming out with it again, and when I ask them how she is, they tell me that I should go and play.",
      opts: [
        {
          t: "Come and sit with her. I’ll sit on the other side.",
          f: () => {
            addLove(child, 12);
            shiftLoyalty("family", 14);
            shiftTraits(child, hasTrait(child, 0) ? -1 : 0, 0, 0, -1);
            if (random() < 0.15) {
              catchIllness("fever");
            }
            return answer(
              "hurt",
              "She’s so hot that I could feel it before I touched her. But when I took her hand she squeezed it, and then she did it again, so I know that she meant to.",
            );
          },
        },
        {
          t: "You mustn’t go in to her, because you might catch it.",
          f: () => {
            addLove(child, -4);
            shiftLoyalty("family", -7);
            shiftTraits(child, 1);
            return answer("afraid", "But then who’s in there with her? She doesn’t like to be by herself.", {
              opts: goOn(child, "whoIsWithMother"),
            });
          },
        },
        {
          t: "I’ve sent for the doctor, and you can ask him anything you like.",
          f: () => {
            const brave = hasTrait(child, 4);
            if (brave) {
              shiftTraits(child, 0, -1, 0, 0, -1);
              child.likes = "medicine";
              writeInBook(
                child,
                "Asks the palace doctor more questions than he can answer.",
                "Asks the doctor better questions than the doctor asks himself.",
                "Follows the doctor about. The doctor has begun to hide.",
              );
            }
            addLove(child, 5);
            return answer(
              brave ? "calm" : "afraid",
              brave
                ? "I asked him how the heat gets into a person, and he put down his bag and said that in twenty years nobody had asked him that. We talked until supper."
                : "I asked him, but he told the answer to the wall behind me, as if he hoped that I wouldn’t notice.",
              !brave && { opts: goOn(child, "toldTheWall") },
            );
          },
        },
      ],
    }),
  },
  {
    id: "work",
    w: 1.5,
    ok: (child) => child.age >= 11 && child.age < 25,
    run: (child) => {
      const choice = pick(["fields", "stone"]);
      const x = choice === "fields" ? "farmers" : "stonecutters";
      return {
        mood: "calm",
        text:
          choice === "fields"
            ? "I’ve been working in the fields since the new moon, and I’ve been sleeping where the farmers sleep and eating what they eat. The tutor thinks that I’ve been ill. I’m telling you now because I’d like to stay there until the harvest, and I’d rather not have to go on lying about it."
            : "I’ve been going down to the stone yard, and they let me hold the wedge while they strike it. I know that I’m your " +
              (child.f ? "daughter" : "son") +
              ", and that nobody can send me away for doing it badly. That’s why I’d like to do it well. I want to be good at something that wasn’t given to me.",
        opts: [
          {
            t: "Then stay until the work is done, and eat what they eat.",
            f: () => {
              shiftTraits(child, -1, -1, 0, -1, 0);
              addLove(child, 12);
              addFavour(child, -3);
              child.at = "fields";
              child.back = state.turn + randInt(2, 3);
              child.work = x;
              child.nick = "with the chipped teeth";
              child.teeth = 1;
              cheerEveryone(5);
              writeInBook(
                child,
                "Went to work with the " +
                  x +
                  ". Ate their bread, which is half sand, and broke a front tooth on it. They call " +
                  himHer(child) +
                  " “with the chipped teeth”, and they mean it kindly.",
                "Went to work with the " +
                  x +
                  ", broke a tooth on their bread, and laughed. There isn’t a village on the river that hasn’t heard about that tooth.",
                "Went to play at being one of the " +
                  x +
                  ". Broke a tooth on the bread. Smiles constantly now, so that we can all see it.",
              );
              return answer(
                "pleased",
                "Look at my tooth! No, look at it properly. I broke it on their bread, and when I spat it out they all cheered. The oldest one opened his mouth to show me his, and he told me that I was one of them now.",
                { opts: goOn(child, "brokenTooth") },
              );
            },
          },
          {
            t: "You can have one day a week there, and you owe the rest to me.",
            f: () => {
              shiftTraits(child, 0, 0, 0, -1, hasTrait(child, 4) ? -1 : 1);
              addLove(child, 3);
              return answer(
                hasTrait(child, 4) ? "calm" : "hurt",
                hasTrait(child, 4)
                  ? "All right. Can I choose which day it is?"
                  : "They don’t get to choose which days they go, so it won’t be the same.",
                hasTrait(child, 4) && { opts: goOn(child, "oneDayAWeek") },
              );
            },
          },
          {
            t: "You’re a pharaoh’s child. Go and wash your hands.",
            f: () => {
              shiftTraits(child, 0, 1, 0, 1, 1);
              addLove(child, -10);
              addFavour(child, 4);
              return answer(
                "angry",
                "They wash their hands too, you know. They do it before they eat, just as we do.",
              );
            },
          },
        ],
      };
    },
  },
  {
    id: "brew",
    w: 1.2,
    ok: (child) => child.age >= 6 && child.age < 17,
    run: (child) => ({
      mood: "pleased",
      text: "I went to the brewery today! It’s all just barley, did you know that? They let it sprout on purpose, and they bake some of it, and then they drown it and leave it alone for days. The brewer told me that the whole of Egypt is only bread and beer, and that all the rest of it was put on top afterwards.",
      opts: [
        {
          t: "He’s right about that. If bread and beer stop, then so do we.",
          f: () => {
            shiftTraits(child, 0, 0, 0, -1, -1);
            addLove(child, 6);
            child.grain = 1;
            writeInBook(
              child,
              "Knows how much barley goes in a jar of beer. Tells people.",
              "Knows to the handful how much barley goes in a jar of beer. More than I can say for the granary officials.",
              "Knows about beer. Tells people.",
            );
            return answer(
              "calm",
              "He says that if you want to know how a city is, you should go and stand by the bakery in the morning and listen to them talking.",
              { opts: goOn(child, "outsideTheBakery") },
            );
          },
        },
        {
          t: "Did you drink any of it?",
          f: () => {
            addLove(child, 9);
            shiftTraits(child, -1);
            return answer(
              "pleased",
              "They only gave me the bottom of the jar, and that’s more like porridge. I had to chew it.",
            );
          },
        },
        {
          t: "What were you doing in a brewery?",
          f: () => {
            addLove(child, -6);
            shiftTraits(child, 0, 0, 0, 1, 1);
            return answer("hurt", "I was learning something. I thought that you’d be pleased.");
          },
        },
      ],
    }),
  },
  {
    id: "tomb",
    w: 1,
    ok: (child) => child.age >= 8,
    run: (child) => ({
      wall: "hathor-fresh",
      mood: "afraid",
      text: "They took me to see your tomb today. They’ve already begun to paint it. There’s one picture where you haven’t got a face yet, and the painter said that they were waiting to see how you’d look.",
      opts: [
        {
          t: "Which of the pictures did you like best?",
          f: () => {
            shiftTraits(child, -1, 0, -1);
            addLove(child, 9);
            return answer(
              "calm",
              "The one where you’re out fishing, with all of us in the boat. But we’ve never been fishing. Could we go once, so that it’s true?",
              { opts: goOn(child, "fishingTrip") },
            );
          },
        },
        {
          t: "You’ll have one of your own too, some day.",
          f: () => {
            shiftTraits(child, hasTrait(child, 0) ? 0 : 1, 0, -1);
            return answer(
              hasTrait(child, 0) ? "calm" : "afraid",
              hasTrait(child, 0)
                ? "Then I want mine to be near yours, but not so near that I’d have to hear you talking all night."
                : "But I don’t want to have one.",
              !hasTrait(child, 0) && { opts: goOn(child, "noTomb") },
            );
          },
        },
        {
          t: "You’re not to go there again.",
          f: () => {
            addLove(child, -5);
            shiftTraits(child, 0, 0, 1, 0, 1);
            return answer(
              "hurt",
              "I only wanted to see where you were going to be, so that I’d know where to come.",
              { opts: goOn(child, "whereToCome") },
            );
          },
        },
      ],
    }),
  },
  {
    id: "friend",
    w: 1.1,
    ok: (child) => child.age >= 7 && child.age < 16,
    run: (child) => ({
      wall: "fishermen-fresh",
      mood: "calm",
      text: "I’ve got a friend. His name is Bek, and he lives underneath the big boat at the harbour, and he can hold his breath for longer than anybody there. I brought him to the gate, but the steward says that he has to go away again.",
      opts: [
        {
          t: "Bring him to supper.",
          f: () => {
            shiftTraits(child, 0, -1, 0, -1);
            addLove(child, 13);
            addFavour(child, -4);
            cheerEveryone(3);
            random();
            writeInBook(
              child,
              "Keeps company with a harbour boy.",
              "Brought a harbour boy to the pharaoh’s table, and showed him which bowl was for washing before he drank it.",
              "Brought a harbour boy to the pharaoh’s table. Two spoons are missing.",
            );
            return answer(
              "pleased",
              "He’s never had goose before, and he’s eaten nearly a whole one. I think that he’s going to be sick, but he’s very happy.",
              { opts: goOn(child, "harbourSupper") },
            );
          },
        },
        {
          t: "Find out what he wants from you.",
          f: () => {
            shiftTraits(child, 0, 0, 0, 1, 0);
            addLove(child, -3);
            return answer(
              hasTrait(child, 4) ? "calm" : "hurt",
              "I asked him, and he said that he’d been wondering the same thing about me.",
              { opts: goOn(child, "whatDoYouWant") },
            );
          },
        },
        {
          t: "The steward is right about him.",
          f: () => {
            shiftTraits(child, 0, 1, 0, 1, 1);
            addLove(child, -11);
            return answer(
              "hurt",
              "I went down to tell him, but the boat isn’t there any more, and nobody could tell me where he sleeps now.",
            );
          },
        },
      ],
    }),
  },
  {
    id: "blood",
    w: 3,
    ok: (child) =>
      state.deeds.some(
        (deed) =>
          (deed.k === "kill" || deed.k === "crush" || deed.k === "blood" || deed.k === "doctor") &&
          deed.r === state.reign,
      ),
    run: (child) => ({
      mood: "afraid",
      text: "You told me not to watch today, but I went up on the roof and I watched it. He looked up just before it happened. I think that he saw me.",
      opts: [
        {
          t: "I should have told you about it myself. Come here to me.",
          f: () => {
            addLove(child, 10);
            shiftTraits(child, 0, -1, 0, -1, -1);
            return answer("hurt", "Did he really do it, the thing that you said he did? Are you sure?", {
              opts: goOn(child, "wasHeGuilty"),
            });
          },
        },
        {
          t: "Then now you know what it costs to give an order.",
          f: () => {
            const clever = hasTrait(child, 1);
            shiftTraits(child, clever ? 1 : -1, clever ? 0 : 1, 0, 1);
            addLove(child, clever ? -9 : 2);
            writeInBook(
              child,
              "Has seen a man die by the pharaoh’s word.",
              0,
              "Has seen a man die by the pharaoh’s word, and asked about it at dinner.",
            );
            return answer(
              clever ? "hurt" : "calm",
              clever
                ? "I didn’t want to know it."
                : "It was over much more quickly than I’d thought that it would be.",
            );
          },
        },
        {
          t: "You didn’t see anything.",
          unlike: "very open",
          f: () => {
            addLove(child, -7);
            shiftTraits(child, 1, 0, 0, 0, 1);
            recordDeed("lie");
            return answer("hurt", "All right. Then I didn’t see anything.");
          },
        },
      ],
    }),
  },
  {
    id: "crumbs",
    w: 9,
    ok: (child) => state.famR === state.reign && child.age >= 4,
    run: (child) => ({
      mood: "afraid",
      text: "You weren’t supposed to look under there. It’s only bread, and I’m not hungry, and I didn’t steal it. I keep it there in case the bread stops again.",
      opts: [
        {
          t: "It won’t stop again. I swear it to you.",
          f: () => {
            addLove(child, 5);
            child.famine = 1;
            shiftTraits(child, 1, 0, 0, hasTrait(child, 3) ? -1 : 1);
            writeInBook(
              child,
              "Hides bread. Has done since the hungry year.",
              "Hides bread, and gives it away when " + heShe(child) + " thinks nobody is counting.",
              "Hides bread. There are mice.",
            );
            return answer("afraid", "Then it can’t do any harm if I keep it there, can it?", {
              opts: goOn(child, "hiddenBread"),
            });
          },
        },
        {
          t: "Come to the granary with me, and we’ll count it together every month.",
          f: () => {
            addLove(child, 11);
            child.famine = 1;
            child.grain = 1;
            shiftTraits(child, 0, -1, 0, 0, -1);
            giveNickname(child, "who counts the sacks");
            writeInBook(
              child,
              "Counts the granary every new moon. Has caught two officials.",
              "Counts the granary every new moon, and has caught two officials. I’m glad " +
                heShe(child) +
                " has never asked to count my jars.",
              "Counts the granary every new moon. Everyone is afraid of " +
                himHer(child) +
                ", which is what " +
                heShe(child) +
                " wanted.",
            );
            return answer(
              "calm",
              "And what do we do if we come here one day, and it only reaches up to this line?",
              { opts: goOn(child, "lineOnTheWall") },
            );
          },
        },
        {
          t: "Then pray that it doesn’t.",
          f: () => {
            child.famine = 1;
            shiftTraits(child, 1, 0, -2);
            giveNickname(child, "who never misses a feast day");
            writeInBook(
              child,
              "Very devout since the hungry year. Fasts when nobody has asked.",
              0,
              "Fasts when nobody has asked, and makes sure that we know.",
            );
            return answer(
              "calm",
              "I do pray. I prayed all last night, and then I fell asleep before I’d got to the end. If it stops again, will that be the reason?",
              { opts: goOn(child, "prayedForBread") },
            );
          },
        },
      ],
    }),
  },
  {
    id: "envy",
    w: 1,
    ok: (child) => state.kids.filter((child2) => child2.at === "home").length > 1 && child.age >= 9,
    run: (child) => {
      const child2 = kidsAtHome().find((child3) => child3 !== child);
      return {
        mood: "angry",
        text:
          "At supper you laughed at everything that " +
          child2.n +
          " said. I said something funny too. I waited, and I said it again in case you hadn’t heard me, and then somebody passed the bread.",
        opts: [
          {
            t: "Tell it to me now. I’m listening.",
            f: () => {
              addLove(child, 9);
              shiftTraits(child, 0, -1, 0, 0, -1);
              return answer(
                "hurt",
                "It isn’t funny any more, because you have to be at supper for it to work.",
                { opts: goOn(child, "funnyAtSupper") },
              );
            },
          },
          {
            t: child2.n + " is the funny one, and you’re good at other things.",
            f: () => {
              const x = hasTrait(child, 1);
              addLove(child, x ? 6 : -5);
              shiftTraits(child, 0, x ? -1 : 1);
              return answer(
                x ? "calm" : "angry",
                x ? "Which other things am I good at?" : "What are they? You can’t think of one, can you?",
                x && { opts: goOn(child, "goodAtWhat") },
              );
            },
          },
          {
            t: "Then you’ll have to be quicker next time.",
            f: () => {
              addLove(child, -9);
              addLove(child2, 3);
              shiftTraits(child, -1, 1);
              shiftLoyalty("family", -3);
              writeInBook(child, "Doesn’t speak to " + child2.n + " at table.");
              return answer("angry", "Then I’ll be first with everything from now on, and you’ll see.");
            },
          },
        ],
      };
    },
  },
  {
    id: "scorpion",
    w: 0.8,
    ok: (child) => child.age >= 5,
    run: (child) => ({
      mood: "hurt",
      text: "There was something in my sandal and it stung me. It hurt, and now it’s gone all the way up my leg, and I can’t feel my foot. It feels as if it’s ringing.",
      opts: [
        {
          t: "Run and get the doctor, now!",
          f: () => {
            if (random() < 0.55 + state.doc.skill * 0.42) {
              addLove(child, 7);
              writeInBook(child, "Stung by a scorpion. " + state.doc.n + " cut it and it healed.");
              state.doc.book.push("Saved " + child.n + " from a scorpion.");
              return answer(
                "calm",
                "He cut it open with his knife, and sucked it out and spat it into the pot, and he never even stopped to think. I don’t believe that the general would have done it.",
              );
            }
            return childDies(child, "a scorpion");
          },
        },
        {
          t: "Get the priest. There’s a spell for this.",
          f: () => {
            if (random() < 0.62) {
              shiftTraits(child, 0, 0, -1);
              addLove(child, 5);
              writeInBook(child, "Stung by a scorpion. The priests sang over it all night, and it healed.");
              return answer(
                "calm",
                "They sang over me the whole night. I think that it left because it wanted to get some sleep.",
              );
            }
            return childDies(child, "a scorpion");
          },
        },
      ],
    }),
  },
  {
    id: "sickbed",
    w: 0.8,
    ok: (child) => child.age >= 3 && random() < 0.6,
    run: (child) => {
      const child2 = kidsAtHome().find((child3) => child3 !== child);
      return {
        now: 1, // a sick child doesn’t wait at the door
        who: "queen",
        mood: "afraid",
        text:
          child.n +
          " has caught the fever, and it’s a bad one. " +
          (child2
            ? child2.n + " has been sitting outside the door since last night, and won’t come away. "
            : "") +
          "I’ve done everything that I know how to do. You have to decide what we try next, and I need you to do it now.",
        opts: [
          {
            t: "Send for " + state.doc.n + ", and I’ll do whatever he tells us.",
            f: () => {
              const x = random() < 0.58 + state.doc.skill * 0.36;
              if (child2) {
                shiftTraits(child2, x ? 0 : 1);
              }
              if (x) {
                addLove(child, 8);
                shiftLoyalty("family", 8);
                return answer(
                  "pleased",
                  "The fever broke just before dawn. " +
                    HeShe(child) +
                    " woke up and asked for beer, and I was so happy that I nearly said yes.",
                );
              }
              return childDies(child, "the fever");
            },
          },
          {
            t: "Take " + himHer(child) + " to the temple at Abydos.",
            f: () => {
              if (random() < 0.66) {
                shiftTraits(child, 0, 0, -1);
                if (child2) {
                  shiftTraits(child2, 0, 0, -1);
                }
                return answer(
                  "calm",
                  "We slept on the floor of the temple with everybody else who had come. On the third night the fever went, and " +
                    heShe(child) +
                    " sat up and asked me where the ceiling had gone.",
                );
              }
              return childDies(child, "the fever");
            },
          },
          ...(child2
            ? [
                {
                  t: "Keep " + child2.n + " away from that room.",
                  f: () => {
                    addLove(child2, -8);
                    shiftTraits(child2, 1);
                    return random() < 0.6
                      ? answer(
                          "calm",
                          HeShe(child) +
                            " is going to live. " +
                            child2.n +
                            " never left, you know, whatever you ordered. We found a blanket behind the big water jar in the passage, and it was still warm.",
                        )
                      : childDies(child, "the fever");
                  },
                },
              ]
            : []),
        ],
      };
    },
  },
  {
    id: "throne",
    w: 3.2,
    ok: (child) =>
      child.age >= 13 &&
      (child.tr[2] === 0 || child.tr[0] === 3 || child.likes || child.teeth || child.love < 30) &&
      kidsNearby().length > 0,
    run: (child) => {
      const about = child.tr[2] === 0 ? "temple" : child.teeth ? "work" : child.likes ? "house" : "away";
      const x = {
        temple: "the temple",
        work: "the " + (child.work || "farmers"),
        house: "the House of Life",
        away: "the coast",
      }[about];
      return {
        mood: "calm",
        text: {
          temple:
            "I don’t want the throne, Father. I’ve tried to want it, because I know what it means to you. But when I’m in the temple with my head shaved and the lamp in my hand, I know which door I’m meant to open next, and I’ve never once felt that in the palace.",
          work:
            "I don’t want to sit in your chair. When I was working with the " +
            (child.work || "farmers") +
            ", I was tired every night, and I knew what had made me tired. I’d like to go back to them, if you’ll let me.",
          house:
            "I don’t want to be pharaoh. I want to find out why people die of the things that they die of. There are books in the House of Life that nobody has opened since Khufu, and when I asked why, they told me that nobody had wanted to know.",
          away: "I don’t want it. I’ve watched what it does to you, and I’ve seen you come in at night when you think that we’re all asleep. Please let somebody else have it.",
        }[about],
        opts: [
          {
            t: "Then go, and take my blessing with you.",
            unlike: "very harsh",
            f: () => {
              addLove(child, 16);
              shiftLoyalty("family", -5);
              child.at =
                about === "temple"
                  ? "temple"
                  : about === "work"
                    ? "fields"
                    : about === "house"
                      ? "house"
                      : "gone";
              child.back = 0;
              clearHeir(child);
              if (about === "temple") {
                shiftLoyalty("priests", 14);
              }
              if (about === "house") {
                state.life = (state.life || 0) + 1;
              }
              recordDeed("mercy", 1);
              writeInBook(
                child,
                "Gave up the throne and went to " + x + ". The pharaoh allowed it.",
                "Gave up the throne and went to " +
                  x +
                  ", smiling. I’ve copied out a great many pharaohs. I never copied out one who smiled like that.",
                "Gave up the throne and went to " + x + ". It was not much of a loss to the throne.",
              );
              return answer(
                "pleased",
                "You’re not angry with me? I lay awake all night so that I’d have an answer for everything you might say, and now I don’t need any of them.",
                { opts: goOn(child, "blessingGiven") },
              );
            },
          },
          {
            t: "Stay for one more year. If you still feel this way after it, we’ll talk again.",
            f: () => {
              addLove(child, 4);
              shiftTraits(child, 0, 0, 0, 0, hasTrait(child, 4) ? -1 : 0);
              child.did = child.did.filter((item) => item !== "throne");
              return answer("calm", "Then I’ll stay for a year. But I’m going to count it.");
            },
          },
          {
            t: "No. You were born to do this, and you’ll do it.",
            unlike: "gentle",
            f: () => refusedWish(child, x, about),
          },
        ],
      };
    },
  },
  {
    id: "feast",
    w: 0.9,
    ok: (child) => child.age >= 14,
    run: (child) => ({
      mood: "pleased",
      text: "I’m perfectly all right! I only told the ambassador what everybody else in the room was thinking, which is that he came in a very small boat for a man with such a big hat, and that he ought to be careful in a wind.",
      opts: [
        {
          t: "Drink this water, and we’ll go and make it up with the ambassador tomorrow.",
          f: () => {
            addLove(child, 7);
            shiftLoyalty("gov", -3);
            return answer(
              "pleased",
              "You’re a good father. You’re a very tall father, too. I’ve been meaning to tell you both of those things.",
            );
          },
        },
        {
          t: "Tomorrow you’ll go to him by yourself, and you’ll tell him that you’re sorry.",
          f: () => {
            shiftTraits(child, 0, -1, 0, 0, -1);
            addFavour(child, 4);
            addLove(child, -2);
            return answer("hurt", "All by myself? With my head feeling like this?", {
              opts: goOn(child, "ambassadorAlone"),
            });
          },
        },
        {
          t: "It really is a very big hat.",
          f: () => {
            addLove(child, 12);
            shiftTraits(child, 0, 1);
            shiftLoyalty("gov", -5);
            giveNickname(child, "who asked about the hat");
            return answer(
              "pleased",
              "I knew it! I was watching your face the whole time that he was speaking, and I knew that you thought so too!",
            );
          },
        },
      ],
    }),
  },
];

export function drawChildScene() {
  const parts = [];
  for (const child of kidsAtHome()) {
    child.did = child.did || [];
    for (const happening of CHILD_SCENES) {
      if (!child.did.includes(happening.id) && happening.ok(child)) {
        parts.push([child, happening]);
      }
    }
  }
  if (!parts.length) {
    return false;
  }
  let left = parts.reduce((soFar, item) => soFar + item[1].w, 0) * random();
  for (const [x, scene] of parts) {
    left -= scene.w;
    if (left <= 0) {
      x.did.push(scene.id);
      queueScene({
        who: whoIs(x),
        ...scene.run(x),
      });
      return true;
    }
  }
  return false;
}
