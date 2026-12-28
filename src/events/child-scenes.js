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
      text: "You know the man who made my first bow? He sold his tools. He sold his boat after that. He’s sitting outside the wine cellar, and he didn’t know who I was. His little girl was holding his sandals.",
      opts: [
        {
          t: "Bring them both inside. He’ll have work, and no wine.",
          sub: "Costs 1 gold",
          ok: () => state.gold >= 1,
          f: () => {
            state.gold--;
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
            return answer("calm", "He cried when he saw the wood. Can the girl stay in my room?");
          },
        },
        {
          t: "That’s what it does to some people. Look at it, and remember it.",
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
            return answer("hurt", "We make it, though. It’s our wine. It’s got your name on the jars.");
          },
        },
        {
          t: "Then he should’ve drunk less.",
          f: () => {
            shiftTraits(child, 0, 0, 0, 1);
            addLove(child, -7);
            return answer("hurt", "That’s what everyone said. They were all holding cups.");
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
      text: "I want you to close the vineyards. All of them. It’s good land and it’s good people, and look at what comes out the other end. Look at who’s asleep by the harbour in the mornings.",
      opts: [
        {
          t: "You’re right. Close them.",
          sub: "No more wine is made in Egypt",
          f: () => {
            addLove(child, 16);
            closeVineyards(1);
            writeInBook(child, "Asked for the vineyards to be closed, and they were.");
            return answer("afraid", "Really? ... I had four more reasons.");
          },
        },
        {
          t: "Beer does it too. Do I close the ovens?",
          f: () => {
            shiftTraits(child, 0, -1, 0, 0, -1);
            addLove(child, 2);
            return answer("hurt", "No. Beer’s just barley. ... It’s not just barley, is it?");
          },
        },
        {
          t: "When you’re pharaoh you can close them yourself.",
          f: () => {
            addLove(child, -4);
            shiftTraits(child, -1);
            writeInBook(child, "Has said what will happen to the vineyards.");
            return answer("angry", "I will. I’ll do it on the first day.");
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
      text: "It’s only so that I can sleep. I have one, and then it’s quiet, and then I have one so that it stays quiet. I’m fine in the mornings. I’m mostly fine in the mornings.",
      opts: [
        {
          t: "Then I’ll sit up with you tonight. And tomorrow night.",
          sub: "You’ll have one audience fewer next season",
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
              return answer("hurt", "You snore, you know. ... Don’t stop coming.");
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
              return answer("calm", "Here. Take them quickly, before I think about it.");
            }
            child.wine = "drink";
            shiftTraits(child, 0, 1, 0, 0, 1);
            writeInBook(
              child,
              "Drinks. Hides it.",
              "Drinks. Hides it badly, because I think " + heShe(child) + " would like somebody to notice.",
              "Drinks. The palace is short eleven cups.",
            );
            return answer("angry", "Fine. Here. ... I know where else to get it.");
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
            return answer("pleased", "That’s what I said! That’s exactly what I said.");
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
      text: "I haven’t had any for forty days. My hands stopped shaking on the ninth. Nobody noticed, so I thought that I’d tell somebody.",
      opts: [
        {
          t: "I noticed. I was afraid to say it out loud.",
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
            return answer("hurt", "Were you? ... Forty-one tomorrow.");
          },
        },
        {
          t: "Forty days? Come back when it’s a year.",
          f: () => {
            addLove(child, -12);
            shiftTraits(child, 0, 1);
            if (random() < 0.4) {
              child.wine = "sober";
            }
            return answer("hurt", "All right. A year.");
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
        ? "They took me all the way to the back today, where the god is. It was dark and he was so small. I didn’t want to come out."
        : "They took me to the back of the temple. It was dark, and something was breathing. The priest said it was the god. I don’t think it was.",
      opts: [
        {
          t: "We’ll go back tomorrow. You and I.",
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
              return answer("pleased", "Before the sun’s up. That’s when he’s hungry.");
            }
            shiftTraits(child, -1, 0, -1);
            return answer("afraid", "You’ll go in first?");
          },
        },
        {
          t: "You don’t have to go in there again.",
          f: () => {
            addLove(child, 3);
            shiftTraits(child, hasTrait(child, 2) ? 0 : 1, 0, 1);
            return answer(
              hasTrait(child, 2) ? "hurt" : "pleased",
              hasTrait(child, 2) ? "But I want to." : "Good. It smelled like old geese.",
            );
          },
        },
        {
          t: "That breathing was Padiamun. He’s got a bad chest.",
          f: () => {
            shiftTraits(child, -1, 0, 1);
            addLove(child, 7);
            return answer("pleased", "Does the god know he’s doing that?");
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
      text: "The floor moved. Did you feel it? The lamp walked across the table all by itself, and then the wall in the kitchen opened like a mouth.",
      opts: [
        {
          t: "Come outside. We’ll sleep under the sky tonight.",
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
                ? "Can we stay out here even when it stops?"
                : "What if the ground does it out here too?",
            );
          },
        },
        {
          t: "It’s only Geb laughing. It’s over.",
          f: () => {
            if (hasTrait(child, 2)) {
              addLove(child, 4);
              return answer("calm", "What’s he laughing at?");
            }
            shiftTraits(child, 1);
            child.quake = 1;
            writeInBook(
              child,
              "Won’t sleep under a stone roof since the shaking.",
              0,
              "Afraid of ceilings now.",
            );
            return answer("afraid", "That’s what they said the first time, and then it did it again.");
          },
        },
        {
          t: "Go and see who’s hurt.",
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
                "There were two under the wall. We got them out. One of them was the cook who doesn’t like me.",
              );
            }
            shiftTraits(child, 1);
            addLove(child, -7);
            return answer("hurt", "I went. I wish you hadn’t sent me.");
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
      text: "Nurse died this morning. They’d already washed her when I got there. Her hands were wrong.",
      opts: [
        {
          t: "Sit down here. Tell me what she used to sing you.",
          f: () => {
            addLove(child, 13);
            shiftTraits(child, 0, -1, 0, 0, -1);
            return answer("hurt", "I only know the first half. I always fell asleep.");
          },
        },
        {
          t: "She’ll have a proper burial. A good one, with her name on it.",
          f: () => {
            addLove(child, 8);
            shiftTraits(child, 0, 0, -1, -1);
            writeInBook(
              child,
              "Went to a servant’s burial and stood at the front.",
              0,
              "Went to a servant’s burial and stood at the front, where a pharaoh’s child doesn’t stand.",
            );
            return answer("calm", "Can I choose what we put in with her?");
          },
        },
        {
          t: "She was old. You’ve got lessons.",
          f: () => {
            addLove(child, -14);
            shiftTraits(child, 0, 1, 0, 1, 1);
            recordDeed("scorn");
            return answer("hurt", "She was thirty-four.");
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
      text: "Mother hasn’t got up in three days. They keep changing the water by her bed. Nobody will look at me.",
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
            return answer("hurt", "She’s so hot. She squeezed my hand, though. Twice.");
          },
        },
        {
          t: "You mustn’t go in. You’ll catch it.",
          f: () => {
            addLove(child, -4);
            shiftLoyalty("family", -7);
            shiftTraits(child, 1);
            return answer("afraid", "Then who’s with her?");
          },
        },
        {
          t: "I’ve sent for the doctor. Ask him anything you like.",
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
                ? "I asked him how the heat gets in. He said nobody ever asked him that."
                : "He talks to the wall when he talks to me.",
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
            ? "I’ve been in the fields since the new moon. Really in them. I haven’t told the tutor. I want to stay until harvest. I eat with them and I sleep where they sleep."
            : "I’ve been down at the stone yard. They let me hold the wedge. I know I’m your " +
              (child.f ? "daughter" : "son") +
              ". I just want to be good at something that doesn’t come with a chair.",
        opts: [
          {
            t: "Then stay until the work’s done. All of it, bread included.",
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
                "Look. No, look. I broke it on the bread! They all cheered. The old one says I’m one of them now, I’ve got the teeth for it.",
              );
            },
          },
          {
            t: "One day a week. The rest you owe to me.",
            f: () => {
              shiftTraits(child, 0, 0, 0, -1, hasTrait(child, 4) ? -1 : 1);
              addLove(child, 3);
              return answer(
                hasTrait(child, 4) ? "calm" : "hurt",
                hasTrait(child, 4) ? "All right. Which day?" : "They don’t get to pick a day.",
              );
            },
          },
          {
            t: "You’re a pharaoh’s child. Wash your hands.",
            f: () => {
              shiftTraits(child, 0, 1, 0, 1, 1);
              addLove(child, -10);
              addFavour(child, 4);
              return answer("angry", "They wash too, you know.");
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
      text: "I went to the brewery! Did you know it’s just barley? They let it sprout on purpose, and cook some of it, and drown it, and wait. The brewer says bread and beer is all there is, and everything else is decoration.",
      opts: [
        {
          t: "He’s right. If those two stop, so do we.",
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
            return answer("calm", "He says you can hear if a city’s all right by listening at the bakery.");
          },
        },
        {
          t: "Did you drink any?",
          f: () => {
            addLove(child, 9);
            shiftTraits(child, -1);
            return answer("pleased", "Only the bottom of the jar. The bottom is mostly porridge.");
          },
        },
        {
          t: "What were you doing in a brewery?",
          f: () => {
            addLove(child, -6);
            shiftTraits(child, 0, 0, 0, 1, 1);
            return answer("hurt", "Learning.");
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
      text: "They showed me your tomb today. They’re already painting it. There’s a picture of you with no face yet.",
      opts: [
        {
          t: "Which picture did you like best?",
          f: () => {
            shiftTraits(child, -1, 0, -1);
            addLove(child, 9);
            return answer("calm", "The one where you’re fishing. You’ve never been fishing.");
          },
        },
        {
          t: "You’ll have one too, some day.",
          f: () => {
            shiftTraits(child, hasTrait(child, 0) ? 0 : 1, 0, -1);
            return answer(
              hasTrait(child, 0) ? "calm" : "afraid",
              hasTrait(child, 0)
                ? "I want mine near yours. But not so near that you talk all night."
                : "I don’t want one.",
            );
          },
        },
        {
          t: "Don’t go there again.",
          f: () => {
            addLove(child, -5);
            shiftTraits(child, 0, 0, 1, 0, 1);
            return answer("hurt", "I only wanted to see where you’d be.");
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
      text: "I’ve got a friend. His name’s Bek and he lives under the big boat at the harbour. He can hold his breath longer than anybody. The steward says he’s got to go.",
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
            return answer("pleased", "He’s never had goose. He’s going to be sick.");
          },
        },
        {
          t: "Find out what he wants.",
          f: () => {
            shiftTraits(child, 0, 0, 0, 1, 0);
            addLove(child, -3);
            return answer(hasTrait(child, 4) ? "calm" : "hurt", "He wants to know what I want.");
          },
        },
        {
          t: "The steward’s right.",
          f: () => {
            shiftTraits(child, 0, 1, 0, 1, 1);
            addLove(child, -11);
            return answer("hurt", "The boat’s gone now too. I went to look.");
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
      text: "I saw it. You said I wasn’t to watch, and I watched from the roof. He looked up. I think he saw me.",
      opts: [
        {
          t: "I should have told you myself. Come here.",
          f: () => {
            addLove(child, 10);
            shiftTraits(child, 0, -1, 0, -1, -1);
            return answer("hurt", "Did he do it? The thing you said he did?");
          },
        },
        {
          t: "Good. Now you know what it costs.",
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
              clever ? "I didn’t want to know." : "It was quicker than I thought.",
            );
          },
        },
        {
          t: "You saw nothing.",
          f: () => {
            addLove(child, -7);
            shiftTraits(child, 1, 0, 0, 0, 1);
            recordDeed("lie");
            return answer("hurt", "All right. I saw nothing.");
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
      text: "You weren’t supposed to look under there. It’s only bread. It’s in case it stops again.",
      opts: [
        {
          t: "It won’t stop again. I swear it.",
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
            return answer("afraid", "Then it won’t matter if I keep it.");
          },
        },
        {
          t: "Come to the granary. We’ll count it together, every month.",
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
            return answer("calm", "What do we do when it gets down to here?");
          },
        },
        {
          t: "Pray that it doesn’t.",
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
            return answer("calm", "I do. I did all last night. Is it my fault if I fell asleep?");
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
          "You laughed at everything " + child2.n + " said tonight. I said something too. I said it twice.",
        opts: [
          {
            t: "Say it again now. I’m listening.",
            f: () => {
              addLove(child, 9);
              shiftTraits(child, 0, -1, 0, 0, -1);
              return answer("hurt", "It isn’t funny any more.");
            },
          },
          {
            t: child2.n + " is funny. You’re other things.",
            f: () => {
              const x = hasTrait(child, 1);
              addLove(child, x ? 6 : -5);
              shiftTraits(child, 0, x ? -1 : 1);
              return answer(x ? "calm" : "angry", x ? "Like what?" : "What things?");
            },
          },
          {
            t: "Then be quicker.",
            f: () => {
              addLove(child, -9);
              addLove(child2, 3);
              shiftTraits(child, -1, 1);
              shiftLoyalty("family", -3);
              writeInBook(child, "Doesn’t speak to " + child2.n + " at table.");
              return answer("angry", "I’ll be first. You’ll see.");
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
      text: "Something in my sandal. It’s gone all the way up my leg. It feels like it’s ringing.",
      opts: [
        {
          t: "Get the doctor. Now. Run.",
          f: () => {
            if (random() < 0.55 + state.doc.skill * 0.42) {
              addLove(child, 7);
              writeInBook(child, "Stung by a scorpion. " + state.doc.n + " cut it and it healed.");
              state.doc.book.push("Saved " + child.n + " from a scorpion.");
              return answer("calm", "He sucked it out and spat in the pot. He’s braver than the general.");
            }
            return childDies(child, "a scorpion");
          },
        },
        {
          t: "Get the priest. There’s a spell for it.",
          f: () => {
            if (random() < 0.62) {
              shiftTraits(child, 0, 0, -1);
              addLove(child, 5);
              writeInBook(child, "Stung by a scorpion. The priests sang over it all night, and it healed.");
              return answer("calm", "They sang all night. I think it left because it wanted to sleep.");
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
        who: "queen",
        mood: "afraid",
        text:
          child.n +
          " has got the fever. " +
          (child2 ? child2.n + " won’t leave the door. " : "") +
          "I need you to decide something, and I need you not to take long.",
        opts: [
          {
            t: "Send for " + state.doc.n + ". I’ll do whatever he says.",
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
                  "It broke before dawn. " +
                    HeShe(child) +
                    "’s asking for beer. I’ve never been so happy to say no.",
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
                  "We slept on the floor there. On the third night " +
                    heShe(child) +
                    " asked where the ceiling went.",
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
                            " lived. " +
                            child2.n +
                            " was in the corridor the whole time, you know. Behind the jar.",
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
            "I don’t want it. The throne. I’ve tried to want it. I want to shave my head and carry the lamp, and know which door to open in the morning.",
          work:
            "I don’t want your chair. I was happy with the " +
            (child.work || "farmers") +
            ". I was tired every night and I knew why.",
          house:
            "I don’t want to be pharaoh. I want to find out why people die of things. There are books in the House of Life that nobody’s opened since Khufu.",
          away: "I don’t want it. I’ve watched what it does to you. Let somebody else have it.",
        }[about],
        opts: [
          {
            t: "Then go. With my blessing.",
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
              return answer("pleased", "You’re not angry? I had a whole speech.");
            },
          },
          {
            t: "Stay a year. If you still feel this way, we’ll talk.",
            f: () => {
              addLove(child, 4);
              shiftTraits(child, 0, 0, 0, 0, hasTrait(child, 4) ? -1 : 0);
              child.did = child.did.filter((item) => item !== "throne");
              return answer("calm", "A year. I’ll count it.");
            },
          },
          {
            t: "No. You were born to this, and you’ll do it.",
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
      text: "I’m all right! I’m fine. I only told the ambassador what everybody’s thinking. He’s got a very small boat for such a big hat.",
      opts: [
        {
          t: "Drink this water. We’ll fix the ambassador tomorrow.",
          f: () => {
            addLove(child, 7);
            shiftLoyalty("gov", -3);
            return answer("pleased", "You’re a good father. You’re a very tall father.");
          },
        },
        {
          t: "Tomorrow you’ll go to him and say sorry, on your own.",
          f: () => {
            shiftTraits(child, 0, -1, 0, 0, -1);
            addFavour(child, 4);
            addLove(child, -2);
            return answer("hurt", "On my own? With this head?");
          },
        },
        {
          t: "He does have a big hat.",
          f: () => {
            addLove(child, 12);
            shiftTraits(child, 0, 1);
            shiftLoyalty("gov", -5);
            giveNickname(child, "who asked about the hat");
            return answer("pleased", "I knew it! I knew you thought so!");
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
