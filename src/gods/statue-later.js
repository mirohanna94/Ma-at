// What comes of the broken statue, one, three and nine months later, and when the next pharaoh finds your name on it.
import { recordDeed } from "../rules/chronicle.js";
import { writeInBook } from "../rules/family.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { faith, homeOfGod, newcomersLeave, shiftFollowing, shiftNewcomers, templePriest } from "./faith.js";
import { choice, line } from "./hearing.js";

// Nobody comes back from a city that's gone, or to speak for a god who has been sent away.
const stillThere = (facts) => !state.cities[facts.city].dead && homeOfGod(facts.city) === facts.old;
const next = (name, months) => (facts) => comeBackLater(name, months, facts);
const follow = (change) => (facts) => shiftFollowing(facts.city, change);
const deed = (did, tags, to) => () => doDeed(did, tags, { to });
const all =
  (...acts) =>
  (facts) =>
    acts.forEach((act) => act(facts));

const back = (who, mood, text, answers) => (facts) =>
  stillThere(facts)
    ? line(
        facts,
        who,
        mood,
        text,
        answers.map((answer) => choice(facts, answer)),
      )
    : null;

// If people broke it because the temple had wronged them, and nobody found that out, mending it has changed nothing.
const unlessAngry = (name, months) => (facts) =>
  comeBackLater(facts.truth === "hungry" && !facts.known ? "statue-again" : name, months, facts);

const grasping = (facts) => is(templePriest(facts.city), "grasping");

// The child who asks. The heir if there is one at home, because it matters most what the heir learns.
function whoAsks() {
  const heir = state.kids[state.heir];
  const asks = (child) => child && child.at === "home" && child.age >= 7;
  return asks(heir) ? heir : state.kids.find(asks);
}

onLater({
  // ---- The temple had the gold
  "statue-gold": (facts) =>
    (grasping(facts)
      ? back(
          "noble",
          "calm",
          "I’ve been to see the statue that you paid for, Pharaoh. He’s standing, and he shines, and everybody says how fine he is. I put my hand on him, which I suppose I shouldn’t have. He was warm, and a little soft. I also noticed that {priest} has a new roof.",
          [
            {
              t: "Scrape a piece off and bring it to me.",
              who: "noble",
              mood: "angry",
              text: "I have it here, Pharaoh, because I thought you’d ask. It’s beeswax with yellow paint on it, and the gold over that is so thin that I breathed on it and lost some. I haven’t said anything to anybody.",
              opts: [
                {
                  t: "Then {he}’ll sell that roof, and do it again properly.",
                  does: all(
                    deed("You made a priest sell a new roof to mend a god", { justice: 2, truth: 1 }),
                    follow(4),
                    next("statue-envy", [4, 7]),
                  ),
                  who: "noble",
                  mood: "pleased",
                  text: "I’ll tell {him} today, Pharaoh. I’ll wait until it looks like rain.",
                },
                {
                  t: "Say nothing. I want to see what {he} does.",
                  does: next("statue-wax", [2, 3]),
                  who: "noble",
                  text: "Very well, Pharaoh. The hot months are coming, so I don’t think that you’ll have to wait for long.",
                },
              ],
            },
            {
              t: "A temple needs a good roof too.",
              does: next("statue-wax", [2, 3]),
              who: "noble",
              mood: "hurt",
              text: "It isn’t the temple’s roof, Pharaoh. But I’ll tell people that you know about it, since you do.",
            },
          ],
        )
      : back(
          "priest",
          "pleased",
          "He’s standing, Pharaoh. I’ve brought you the list of what everything cost, down to the rope, and I’ve brought you what was left over. It isn’t much. The goldsmith wouldn’t take anything for the hands, because he said that his mother used to hold on to them.",
          [
            {
              t: "Keep what’s left, and feed whoever comes to see him.",
              unlike: "very grasping",
              does: all(
                deed("You let a temple feed people with what was left of its gold", { bread: 2, gods: 1 }),
                follow(7),
                unlessAngry("statue-envy", [3, 5]),
              ),
              who: "priest",
              mood: "pleased",
              text: "Then I’ll put the table out in front of him, Pharaoh, where they can see who’s looking after them. I mean him, and I mean you as well.",
            },
            {
              t: "I’ll take it back, and thank you for counting.",
              does: all(() => (state.gold += 1), unlessAngry("statue-envy", [3, 5])),
              who: "priest",
              text: "It’s all there, Pharaoh. I counted it three times, because I’d never held so much, and I was afraid that I’d begin to like it.",
            },
          ],
        ))(facts),

  "statue-wax": back(
    "noble",
    "angry",
    "It was {god}’s feast day at {city}, Pharaoh, and it was the hottest day of the year. They’d brought everybody into the court. The gold began to move while they were singing. Then the face came away and slid down the front of him, and underneath it was wax, and people began to shout. They aren’t shouting at the god. They want to know where your gold went.",
    [
      {
        t: "Ask {priest} that, in front of all of them.",
        unlike: "very guarded",
        does: all(
          deed("You made a priest answer to a crowd for a god made of wax", { truth: 2, justice: 2 }),
          follow(-4),
          (facts) => shiftNewcomers(facts.city, 8),
        ),
        who: "noble",
        text: "{He} told them, Pharaoh. It took a long time, because {he} kept starting again. When it was over an old woman went up and wiped the wax off the god’s feet with her skirt, and then other people began to help. The ones who sing to {newGod} stood at the gate and watched, and some of our people went home with them.",
      },
      {
        t: "Send more gold tonight, and say that the heat did it.",
        unlike: "open",
        cost: { gold: 3 },
        does: (facts) => {
          recordDeed("lie");
          doDeed(
            "You sent new gold to a temple whose god had melted",
            { gods: 1 },
            {
              lie: {
                witnesses: ["gov"],
                tags: { truth: -3, justice: -2 },
                found: "You covered up a priest’s theft",
              },
            },
          );
          shiftFollowing(facts.city, 2);
        },
        who: "noble",
        mood: "hurt",
        text: "I’ll say it, Pharaoh. The heat did do it. I only wish that they’d stop asking me what the wax was for.",
      },
    ],
  ),

  "statue-envy": back(
    "singer",
    "angry",
    "You gave gold for {god}, my lord, and all of {city} has been to look. I’ve had a letter from our temple at {home}. They want to know what {newGod} has done wrong. {newHis} roof leaks, and the people who come to us are the ones with least, and we feed them out of our own bowls. Nobody has ever asked us what we need.",
    [
      {
        t: "What do you need?",
        who: "singer",
        text: "I hadn’t expected you to ask that, my lord. I’d prepared something to say if you sent me away. We need bread for the winter, and somebody to mend the roof. And I think we’d like it if you came past once and stopped.",
        opts: [
          {
            t: "You’ll have the bread, and a carpenter.",
            unlike: "very grasping",
            cost: { grain: 5 },
            does: all(
              deed("You fed people who sing to another city’s god", { bread: 2, mercy: 1 }, { priests: -4 }),
              (facts) => shiftNewcomers(facts.city, 10),
              next("statue-envy-home", [2, 4]),
            ),
            who: "singer",
            mood: "pleased",
            text: "Then I’ll write to {home} and say that you’re a fair person, my lord. I ought to warn you that {priest} won’t think so. I saw {him} counting the sacks before I’d even put them down.",
          },
          {
            t: "{city} has a god already. You’re a guest there.",
            does: (facts) => shiftNewcomers(facts.city, -4),
            who: "singer",
            mood: "hurt",
            text: "We’ve been told that before, my lord, but always by people who were afraid of us. I’ll pass it on. I expect that somebody at {home} will be angrier about it than I am.",
          },
        ],
      },
      {
        t: "Take your letter and your singers back to {home}.",
        does: (facts) => {
          newcomersLeave(facts.city);
          doDeed(
            "You sent away people who sang to another city’s god",
            { mercy: -1, old: 1 },
            { to: { ["city" + facts.now]: -10, priests: 3 } },
          );
        },
        who: "singer",
        mood: "hurt",
        text: "All of us, my lord? There are some who were born at {city}, and only began to sing last year. I don’t know what I’ll tell them about where home is.",
      },
    ],
  ),
  "statue-envy-home": back(
    "priest",
    "angry",
    "I’ve come about the bread that you sent to the singers, Pharaoh. I had {godHim} mended, and I thought that you’d chosen. Now people come to {god} in the morning because it’s what their mothers did, and go to {newGod} in the evening because there’s supper. I asked one of them which god he believed in. He said that he believed in both until the bread ran out.",
    [
      {
        t: "Then set out a supper of your own.",
        does: all(follow(8), (facts) => shiftNewcomers(facts.city, -8)),
        who: "priest",
        text: "With what, Pharaoh? No, I know with what. I’ve been saving some honey for the feast. I suppose that a god who has honey, and lets people go hungry until the feast, has only himself to blame.",
      },
      {
        t: "Is it so bad, if they’re fed twice?",
        unlike: "very devout",
        does: all(deed("You didn’t mind which god fed people", { bread: 1, gods: -1 }), follow(-4)),
        who: "priest",
        mood: "hurt",
        text: "Not for them, Pharaoh. I’m glad for them. But I wash {godHim} every morning, and I talk to {godHim}, and lately I’ve found that I’m telling {godHim} not to worry.",
      },
    ],
  ),

  // ---- Broken again, because nobody asked why
  "statue-again": back(
    "noble",
    "afraid",
    "He’s down again, Pharaoh. The statue at {city}. They did it in daylight this time, and they didn’t run away. They’re sitting on the pieces. There are nineteen families, and they say that the temple took their fields for debts, and that you sent somebody all the way there to mend a stone and never asked one of them how they were.",
    [
      {
        t: "They’re right. Give them their fields back.",
        unlike: "very grasping",
        does: all(
          deed("You gave nineteen families back the fields that a temple had taken", {
            justice: 3,
            bread: 2,
          }),
          follow(4),
          next("statue-fields", [2, 3]),
        ),
        who: "noble",
        mood: "pleased",
        text: "I read it out to them, Pharaoh. There was a silence, and then one of the men asked me whether they had to get up now. I said that I supposed so. They’ve begun fitting the pieces together. They aren’t very good at it.",
      },
      {
        t: "Take them away. He’s a god, and they knew it.",
        unlike: "gentle",
        does: all(
          () => recordDeed("crush"),
          deed(
            "You punished nineteen families for breaking a god",
            { mercy: -3, justice: -1, gods: 1 },
            { folk: -5 },
          ),
          follow(-14),
          (facts) => shiftNewcomers(facts.city, 16),
        ),
        who: "noble",
        mood: "hurt",
        text: "It’s done, Pharaoh. They went quietly. The court’s empty now, and it has been empty every day since. If you’re looking for the people who used to come, they’re all at the house where they sing to {newGod}.",
      },
    ],
  ),

  // ---- Your name is on it
  "statue-mine": back(
    "priest",
    "afraid",
    "He’s finished, Pharaoh, and he’s very like you. I have to tell you about something, and I don’t know if you’ll be pleased. A woman brought him an onion. The next day there were eleven people. They’re asking him for things. They don’t ask {god}, whom he’s holding. They’re asking you.",
    [
      {
        t: "What are they asking me for?",
        who: "priest",
        text: "Mostly for rain on somebody else’s roof, Pharaoh. But there’s a man who comes every evening and asks you to make his son walk. He doesn’t ask me to write it down or send it. He thinks that you can hear him.",
        opts: [
          {
            t: "Send my doctor to the boy.",
            unlike: "harsh",
            does: all(
              deed("You answered a prayer that was meant for a statue", { mercy: 3, kin: 1 }),
              unlessAngry("statue-scratched", [2, 4]),
              (facts) => (facts.answered = 1),
            ),
            who: "priest",
            mood: "afraid",
            text: "I will, Pharaoh. You do see what will happen? If the boy walks, there’ll be a thousand people at that statue by the next moon. If he doesn’t, then his father will only think that he brought the wrong onions.",
          },
          {
            t: "Tell them that I’m only a man, and that they should ask {god}.",
            does: all(
              deed("You told people that you couldn’t answer their prayers", { truth: 2, gods: 1 }),
              follow(6),
              unlessAngry("statue-scratched", [2, 4]),
            ),
            who: "priest",
            mood: "pleased",
            text: "I didn’t think that I’d ever hear a pharaoh say it. I’ll tell them, although I’ll have to find a careful way to put it, because it isn’t what’s written on the wall behind me.",
          },
        ],
      },
      {
        t: "Let them. A pharaoh is a god as well.",
        unlike: "devout",
        does: all(
          deed("You let people pray to your statue", { gods: -2 }, { folk: 4, priests: -5 }),
          follow(-8),
          unlessAngry("statue-scratched", [2, 4]),
        ),
        who: "priest",
        mood: "hurt",
        text: "Yes, Pharaoh. So it says. I’ve moved the god’s own table a little to one side, so that they won’t trip over it on their way to you.",
      },
    ],
  ),
  "statue-scratched": back(
    "noble",
    "afraid",
    "Somebody has been at your statue in the night, Pharaoh. They haven’t broken anything. They’ve cut a name into the base, low down, and it isn’t yours. It says {under}. Nobody here has heard of him. The letters are beautiful, and they’re very old-fashioned, so I think that it must have been somebody who can read what was there before.",
    [
      {
        t: "Find out who it was.",
        who: "noble",
        text: "It wasn’t hard, Pharaoh. He came and told me. He’s one of your own masons, and he’s nearly seventy. He says that he cut your name as well as he knew how, and then he couldn’t sleep. He wants to know who’ll do it for him, when somebody scrapes him off.",
        opts: [
          {
            t: "Leave both names there, and send him home to bed.",
            unlike: "very harsh",
            does: all(
              deed("You shared your statue with a forgotten pharaoh", { truth: 2, mercy: 2, old: 2 }),
              (facts) => (faith().statue = { ...faith().statue, ...facts, shared: 1 }),
              next("statue-child", [4, 7]),
            ),
            who: "noble",
            mood: "pleased",
            text: "I told him, Pharaoh. He asked me whether he might straighten one of the letters first. He’d done it in the dark.",
          },
          {
            t: "He’ll cut it out again, while I watch.",
            unlike: "very gentle",
            does: all(
              deed("You made an old mason cut a dead man’s name out again", { mercy: -2, old: -2 }),
              next("statue-child", [4, 7]),
            ),
            who: "noble",
            mood: "hurt",
            text: "He did it, Pharaoh, and he did it well. He asked you which way you’d like the scratches to go. I don’t think that he was being rude. I think he wanted it to be neat.",
          },
        ],
      },
      {
        t: "Plaster over it, and post a guard.",
        does: next("statue-child", [4, 7]),
        who: "noble",
        text: "It’s covered, Pharaoh. The guard tells me that people stop and ask him what’s underneath, and that he’s been telling them, because he didn’t know that it was a secret.",
      },
    ],
  ),

  // ---- The name everybody knew
  "statue-top": back(
    "priest",
    "pleased",
    (facts) =>
      facts.seenUnder
        ? "A family has come from three days up the river, Pharaoh, to see {top} standing again. They say that he was their grandfather’s grandfather. I’ve heard that from eleven families since the flood. They brought him a duck. Then the smallest girl put her finger in the place where the plaster’s new, and asked me what was under it."
        : "Your masons have found something, Pharaoh. When they cleaned the base, there was another name under {top}’s. It says {under}. He was here first, and he paid for all of it, and somebody filled him in with plaster. The masons have put down their tools. They want to know what they’re supposed to do about him.",
    [
      {
        t: "Tell people about {under}, and leave {top} where he is.",
        does: all(
          deed("You let people hear of a pharaoh who had been plastered over", { truth: 2, old: 1 }),
          follow(3),
          unlessAngry("statue-child", [4, 7]),
        ),
        who: "priest",
        mood: "pleased",
        text: "I’ve begun already, Pharaoh. I tell them that there are two of them in there. They like it. An old man told me that it was the same in his house, when his wife’s mother moved in.",
      },
      {
        t: "Give {under} his name back after all.",
        unlike: "very guarded",
        cost: { stone: 1 },
        does: all(
          deed("You gave a forgotten pharaoh his name back", { truth: 2, justice: 1, old: 1 }),
          unlessAngry("statue-under", [2, 4]),
        ),
        who: "priest",
        mood: "afraid",
        text: "Then I’ll go and stand in front of it when the families of {top} arrive, Pharaoh. I’ve had a good life.",
      },
      {
        t: "Fill it in. Nobody needs to know.",
        unlike: "very open",
        does: all(
          deed("You had a forgotten pharaoh plastered over again", { truth: -2, old: -1 }),
          unlessAngry("statue-child", [4, 7]),
        ),
        who: "priest",
        mood: "hurt",
        text: "Yes, Pharaoh. I’ll mix it myself. I read his name aloud first, once, while nobody was there. I hope that was all right.",
      },
    ],
  ),

  // ---- The first name
  "statue-under": back(
    "noble",
    "angry",
    "There’s been trouble at the statue, Pharaoh. A family who say that they come from {top} arrived for the feast with their children and their grandmother, and found that he’d become {under}. They stood in the gate and wouldn’t let anybody by. The grandmother says that you’ve killed him. She says that a man dies when nobody can read his name, and that you’re the one who had it scraped away.",
    [
      {
        t: "She’s right. Let {top} have a wall of his own, near by.",
        cost: { stone: 2 },
        does: all(
          deed("You found room for two dead pharaohs", { old: 3, justice: 1 }),
          follow(6),
          unlessAngry("statue-child", [4, 7]),
        ),
        who: "noble",
        mood: "pleased",
        text: "She went to inspect the wall, Pharaoh. She says that it’s in a draught, but that he always liked fresh air. I don’t know how she’d know. He’s been dead for longer than my house has been standing.",
      },
      {
        t: "Tell her that {top} did the same to {under}.",
        does: all(
          deed("You told a family what their pharaoh had done", { truth: 2, kin: -1 }),
          unlessAngry("statue-child", [4, 7]),
        ),
        who: "noble",
        mood: "hurt",
        text: "I told her, Pharaoh, and I showed her the plaster. She thought about it for some time. Then she asked me who was going to tell {under}’s family, and whether they’d had to wait long.",
      },
    ],
  ),

  // ---- What your own children learn from it
  "statue-child": (facts) => {
    const child = whoAsks();
    if (!child || !stillThere(facts)) {
      return null;
    }
    const learns = (tags, love, did, book) => () => {
      doDeed(did, tags);
      child.love = Math.max(0, Math.min(100, child.love + love));
      writeInBook(child, book);
    };
    const mine = facts.way === "mine";
    return line(
      facts,
      "kid" + state.kids.indexOf(child),
      "calm",
      mine
        ? "I went to {city} with my teacher, and I saw you there, only you were made of stone. My teacher said that it used to be somebody else, and before that it was somebody else again. So when I’m grown up, will it be me?"
        : "We went to see the statue at {city}, the one that you had mended. My teacher let me read the names. I looked everywhere for yours, and I couldn’t find it. Did you forget to put it on?",
      (mine
        ? [
            {
              t: "I hope that you’ll leave me there.",
              does: learns(
                { kin: 1 },
                3,
                "You asked your child to leave you your name",
                "Was asked to leave a name where it is, and promised to.",
              ),
              mood: "calm",
              text: "I will. I’d know that it was you, because they’ve got your ears right. But did the other one have somebody to ask? The one who was there first?",
              opts: [
                {
                  t: "No. I don’t think that anybody asked for him.",
                  mood: "hurt",
                  text: "Then I’m going to learn his name as well. It isn’t much to remember. It’s only one name.",
                },
                {
                  t: "That was a long time ago.",
                  mood: "calm",
                  text: "It’ll be a long time ago for you too, though, one day. Won’t it?",
                },
              ],
            },
            {
              t: "Yes. That’s what it is to be pharaoh.",
              does: learns(
                { old: -1 },
                1,
                "You taught your child to put a new name over an old one",
                "Learned that a name can be taken off a statue. Has been looking at a good many statues since.",
              ),
              mood: "pleased",
              text: "Then I’ll need a bigger one. Do I have to wait until you’re dead, or can they start on the feet?",
            },
          ]
        : [
            {
              t: "I left it off. He made it, and I only mended it.",
              does: learns(
                { truth: 1, kin: 1, old: 1 },
                5,
                "You told your child why your name wasn’t on a statue",
                "Asked why a name was missing from a statue, and thought about the answer for two days.",
              ),
              mood: "calm",
              text: "But then nobody will know that it was you. I could tell people, if you like. I wouldn’t make a fuss. I’d just say it while we were walking past.",
            },
            {
              t: "I wish now that I’d put it there.",
              does: learns(
                { truth: 1 },
                2,
                "You told your child that you’d wanted your name on a statue",
                "Offered to carve a name on a statue with a kitchen knife. Was thanked, and told no.",
              ),
              mood: "pleased",
              text: "I’ve got a knife. It would only be small, at the back, where the priest doesn’t sweep. You could hold the lamp.",
            },
          ]
      ).map((answer) => choice(facts, answer)),
    );
  },

  // ---- One god carved into another
  "statue-other": back(
    "priest",
    "hurt",
    "{newGod} is standing in my court, Pharaoh, on {god}’s feet. They kept the feet. I want to tell you what I saw last night, and then you can tell me what I ought to have done. After the singers had gone home, some of our old people came in with lamps. They sat down in front of {newHim} and they sang to {god}. They were singing to the feet.",
    [
      {
        t: "Let them sing to whatever they like.",
        unlike: "very harsh",
        does: all(
          deed("You let old people go on singing to a god who’d been carved away", { mercy: 2, kin: 1 }),
          follow(6),
          next("statue-pieces", [5, 8]),
        ),
        who: "priest",
        mood: "pleased",
        text: "I hoped that you’d say so, Pharaoh, because I’d already joined in. The singer from {home} came back for a forgotten shawl and found us. I thought that there would be trouble. There was only a great deal of politeness.",
      },
      {
        t: "There’s one god in that court now. Lock the gate at night.",
        unlike: "very gentle, very devout",
        does: all(
          deed("You locked old people out of their own god’s court", { mercy: -2, gods: -1, old: -1 }),
          follow(-8),
          (facts) => shiftNewcomers(facts.city, 6),
          next("statue-pieces", [5, 8]),
        ),
        who: "priest",
        mood: "hurt",
        text: "I’ve locked it, Pharaoh. They come anyway, and sit against the outside of the wall. If you lay your hand on the stone from my side, you can feel that they’re leaning on it.",
      },
    ],
  ),
  "statue-pieces": back(
    "noble",
    "calm",
    "I’ve found out what became of the pieces, Pharaoh, the ones that they took off when they made {god} into {newGod}. I was having supper with a fisherman, and there was a stone nose on the shelf beside the salt. His neighbour has an ear. I think that there’s some of {godHim} in every house in the lower town, and that everybody believes theirs is the only one.",
    [
      {
        t: "Leave them where they are. It’s a good place for a god.",
        does: all(
          deed("You let people keep the pieces of their god", { kin: 2, gods: 1, mercy: 1 }),
          follow(10),
          (facts) => shiftNewcomers(facts.city, -8),
        ),
        who: "noble",
        mood: "pleased",
        text: "I didn’t say a word, Pharaoh. When I left, he asked me whether I’d noticed anything unusual, and I told him that the fish was very good.",
      },
      {
        t: "Gather them, and bury them with honour in the temple.",
        unlike: "very doubting",
        does: all(
          deed("You buried the pieces of a god with honour", { gods: 2, old: 1, kin: -1 }),
          follow(-3),
        ),
        who: "noble",
        text: "They brought them, Pharaoh, wrapped up like bread. Nobody complained. There were enough pieces for two noses, so I think that somebody has kept the real one and given us a bit of their doorstep.",
      },
    ],
  ),

  // ---- Left where he fell
  "statue-left": back(
    "noble",
    "calm",
    "You’d better know what’s happening with that statue you left lying at {city}, Pharaoh. The children climb on him. Then the women began to take a little of the dust from him, to put in milk for a sick baby. And now I’ve seen a man with a hammer, selling pieces of the knee.",
    [
      {
        t: "Stop the man with the hammer, and let the rest go on.",
        does: all(
          deed("You stopped a man who was selling pieces of a god", { gods: 1, justice: 1 }),
          next("statue-crooked", [2, 4]),
        ),
        who: "noble",
        text: "I took the hammer away, Pharaoh. The women had nearly got to him before I did, so I believe that he was glad to see me.",
      },
      {
        t: "Put a rope round him. Nobody is to touch him.",
        does: all(follow(-4), next("statue-crooked", [2, 4])),
        who: "noble",
        mood: "hurt",
        text: "There’s a rope, Pharaoh. The children have asked me what he did.",
      },
    ],
  ),
  "statue-crooked": back(
    "priest",
    "afraid",
    "They’ve mended him, Pharaoh. The people have. I didn’t give them leave, and I didn’t know. They did it in a single night with rope and mud and somebody’s door. He leans, and one of his arms is on the wrong way round, and they’ve painted eyes on him. He looks astonished. I don’t know what the god thinks. I came out in the morning, and I’m afraid that I laughed until I had to sit down.",
    [
      {
        t: "Leave him exactly as he is.",
        does: all(
          deed(
            "You left a god the way that people had mended him",
            { kin: 2, mercy: 1, old: -1 },
            { folk: 4 },
          ),
          follow(14),
          (facts) => shiftNewcomers(facts.city, -14),
          next("statue-crooked-feast", [5, 8]),
        ),
        who: "priest",
        mood: "pleased",
        text: "I was hoping so, Pharaoh. There were more people in the court this morning than I’ve seen in ten years. They all wanted to show me which part was theirs.",
      },
      {
        t: "Send my masons to do it properly.",
        cost: { stone: 3 },
        does: all(deed("You had a crooked god made straight", { gods: 1, old: 1 }), follow(-2)),
        who: "priest",
        text: "He’s straight now, Pharaoh, and very fine. They’ve given the door back to the man who lent it. He told me that he’d got used to not having one.",
      },
    ],
  ),
  "statue-crooked-feast": back(
    "priest",
    "pleased",
    "It was the crooked god’s feast, Pharaoh. That’s what they call him now. People came from four villages, and somebody had made small ones out of clay, all leaning the same way. A learned man came from Memphis and told us that it was a disgrace, and that {god} has never had an arm like that. A woman said that perhaps {godHe} had never been asked.",
    [
      {
        t: "Did you agree with her?",
        does: follow(6),
        who: "priest",
        text: "I’ve served {god} since I was seven, Pharaoh. I know all of {godHis} names, and I know which foot {godHe} puts first. And I’d never seen anybody run to {godHim} before. So I said that the soup was getting cold, and I took the learned man in to supper.",
      },
      {
        t: "Bring me one of the clay ones.",
        who: "priest",
        mood: "pleased",
        text: "I have it here, Pharaoh. You’ll need to put something under the left side, or he’ll fall over. We all do.",
      },
    ],
  ),

  // ---- When you found out who had done it
  "statue-own": back(
    "noble",
    "calm",
    "{priest} has finished putting the gold back, Pharaoh. {He} did it on a ladder in front of everybody, and it took two months. In the first week people came to jeer. After that they came to hold the ladder. I don’t want to tell you that {he}’s forgiven, because {he} isn’t, but somebody brought {him} a cushion.",
    [
      {
        t: "Let {him} stay on as priest, then.",
        unlike: "very harsh",
        does: all(deed("You kept a priest who had paid for what they did", { mercy: 2 }), follow(5)),
        who: "noble",
        text: "I’ll tell {him}, Pharaoh. {He}’s been packing and unpacking the same box for a week.",
      },
      {
        t: "{He} can go home, now that it’s done.",
        does: all(deed("You sent a dishonest priest home", { justice: 1 }), next("statue-own-box", [3, 5])),
        who: "noble",
        mood: "hurt",
        text: "Then I’ll see that {he} has a boat, Pharaoh. There were two people on the quay, which is two more than {he} was expecting.",
      },
    ],
  ),
  "statue-own-box": back(
    "noble",
    "calm",
    "A box has come from {priest}, Pharaoh, and it’s addressed to the god. There’s a piece of gold in it, about as big as a fingernail, and a letter. It says that {he} found this in the hem of a robe, and that {he}’s had it for a month without telling anybody, and that {he} would like it to be known that it was a very long month.",
    [
      {
        t: "Put it on the god’s face, where it came from.",
        does: follow(3),
        who: "noble",
        text: "It’s gone on just under the eye, Pharaoh. If the light’s behind you it looks as though he’s been crying, and I’ve heard people say so. I didn’t tell them that it was a mistake.",
      },
      {
        t: "Send it back. {He}’ll need it more than the god does.",
        unlike: "very harsh",
        does: deed("You let a dishonest priest keep the last of the gold", { mercy: 2 }),
        who: "noble",
        mood: "pleased",
        text: "That isn’t what {he} was expecting either, Pharaoh. I almost wish I could see the box being opened.",
      },
    ],
  ),
  "statue-boys": back(
    "singer",
    "pleased",
    "He’s standing, my lord, and nobody was hurt, although one of the boys has lost a toenail and shows it to everybody. I thought you’d like to know something. They used to run past that court with their fingers in their ears. Now I can’t get them to come away. They stand there and tell strangers which stone was the heaviest. I’m beginning to worry about whose god they’ve got.",
    [
      {
        t: "Can’t they have both?",
        does: all(
          deed("You told a singer that somebody could love two gods", { mercy: 1, old: -1 }),
          follow(5),
        ),
        who: "singer",
        text: "I asked the oldest one the same thing, my lord. He said that {newGod} has his voice and {god} has his back. I’ve been trying to find something wrong with that since the new moon.",
      },
      {
        t: "Then you’ve lost six singers, and it’s fair.",
        does: all(follow(8), (facts) => shiftNewcomers(facts.city, -6)),
        who: "singer",
        mood: "hurt",
        text: "I suppose that it is, my lord. Two of them couldn’t sing in any case.",
      },
    ],
  ),
  "statue-fields": back(
    "folk",
    "pleased",
    "We’re from the nineteen families at {city}, Pharaoh. We’ve brought the first of the barley from our own fields. We meant to bring it all to you, and then on the way out we went past the god, and we thought about it. So half of it’s with him. We had broken his arm, after all. The priest saw us, and came out, and carried a sheaf. Nobody spoke to {him}. But nobody told {him} to put it down.",
    [
      {
        t: "Will you ever forgive {him}?",
        does: follow(4),
        who: "folk",
        text: "My wife says not, Pharaoh. She says that a person who can take a field from a list can do anything. But she was the one who showed {him} how to hold the sheaf, because {he} had it upside down and the grain was falling out.",
      },
      {
        t: "Take my half home with you, and eat it.",
        unlike: "very grasping",
        does: all(
          deed("You sent nineteen families home with their own barley", { bread: 2, kin: 1 }),
          follow(3),
        ),
        who: "folk",
        mood: "pleased",
        text: "We’ll have to go home the long way round, then, Pharaoh, or he’ll see that we’ve still got it and he’ll want to know why.",
      },
    ],
  ),
});

// A later pharaoh finds the last one's name on the statue. It can go on for as many reigns as they like.
export function heirMeetsStatue() {
  const { statue } = faith();
  if (!statue || statue.way !== "mine" || statue.reign >= state.reign || !stillThere(statue)) {
    return null;
  }
  // The guest has long gone, and a new priest may be there by now.
  const facts = { ...statue, before: statue.king };
  const settled = (way) => () => {
    faith().statue = { ...statue, way, reign: state.reign, king: state.king.n };
  };
  faith().statue = { ...statue, reign: state.reign };
  return line(
    facts,
    "noble",
    "calm",
    statue.shared
      ? "There’s a statue at {city} that I ought to ask you about, Pharaoh. {before} mended it, and there are two names on it, {before} and {under}. The mason who’s looking after it is a young man, and he says that there’s room for a third underneath. He asked me whether he should start."
      : "There’s a statue at {city} that I ought to ask you about, Pharaoh. It has {before}’s name on it, and {before}’s face. The masons have come to me, all of them, with their tools already sharpened. I asked them who’d sent them, and they said that nobody had. They said that it’s what one does.",
    [
      {
        t: "Leave {before} there.",
        does: () => {
          recordDeed("left", 1);
          doDeed("You left the last pharaoh’s name on a statue", { kin: 2, old: 1 });
          settled("top")();
        },
        who: "noble",
        mood: "pleased",
        text: "They didn’t know what to do, Pharaoh. One of them asked me whether they’d done something wrong. I told them that they might clean him, since they’d brought the water.",
      },
      {
        t: "It’s my turn. Put me there.",
        cost: { stone: 2 },
        does: () => {
          recordDeed("name");
          doDeed("You put your name over the last pharaoh’s", { kin: -2, old: -1 }, { to: { folk: 2 } });
          settled("mine")();
        },
        who: "noble",
        mood: "calm",
        text: "They’ve begun, Pharaoh. The face doesn’t need much. You have the same chin. I saw one of them put the old name in his pocket, the flake of it that came away, and I didn’t ask him what it was for.",
      },
      {
        t: "Take all of us off, and give it back to {under}, who made it.",
        unlike: "very guarded",
        cost: { stone: 2 },
        does: () => {
          recordDeed("restored", 1);
          doDeed("You gave a statue back to the pharaoh who had made it", { truth: 3, old: 2, kin: -1 });
          settled("under")();
        },
        who: "noble",
        mood: "pleased",
        text: "I had to ask an old scribe how to spell him, Pharaoh. When it was done, the oldest of the masons read the name out loud, and then he stood there as though he was waiting for somebody to answer.",
      },
    ].map((answer) => choice(facts, answer)),
  );
}
