// A priest is said to have done something horrible, and the city wants him gone, and his god with him. People who sing to
// another god are waiting. The secret truth: "guilty", "framed" (the newcomers' story, and it isn't true) or "hiding"
// (somebody else in the temple did it, and the priest is keeping quiet to protect them).
import { note, recordDeed } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater } from "../rules/later.js";
import { is, lineFor } from "../rules/sliders.js";
import {
  cityTurns,
  faithOf,
  kindness,
  newcomersLeave,
  newPriest,
  shiftFollowing,
  shiftNewcomers,
  templePriest,
} from "./faith.js";
import { hearing } from "./hearing.js";
import { keepPriest } from "./keep-priest.js";

// Priests really were accused of worse. One at Khnum's temple at Elephantine, about 1150 BC, was said to have burned a
// house, blinded two women, sold the god's calves and bribed his way into the god's procession (Papyrus Turin 1887).
export const CRIMES = {
  grain: {
    crime: "sold the temple’s grain to a trader in the hungry month",
    harm: "Two children in the lower town died in that month",
    victim: "Tamit",
    lost: "her two children",
    trace: "the trader’s mark on nine empty sacks",
    helper: "the boy who keeps the store",
  },
  oracle: {
    crime: "took gold to have the god name an innocent man as a thief",
    harm: "They beat him for it, and he died four days afterwards",
    victim: "Nebtu",
    lost: "her husband",
    trace: "a rope tied to the god’s carrying poles, on the inside, where a hand could pull it",
    helper: "the youngest of the men who carry the god",
  },
  house: {
    crime: "had a widow’s house set on fire, because she wouldn’t give up the land under it",
    harm: "Her son was asleep inside",
    victim: "Wia",
    lost: "her son",
    trace: "a jar of the temple’s own lamp oil, with the seal still on the neck",
    helper: "a doorkeeper who’s hardly more than a boy",
  },
};

export function crimeOdds(priest, newcomer) {
  return {
    guilty: kindness(priest) < 0 ? 5 : 0.7,
    framed: is(newcomer, "harsh") || is(newcomer, "grasping") ? 3 : 1,
    hiding: is(priest, "gentle") || is(priest, "guarded") ? 2 : 0.7,
  };
}

const byPriest = (lines) => (facts) => lineFor(templePriest(facts.city), lines);

const plan = {
  open: {
    who: "noble",
    mood: "angry",
    text: "I’ve come about {priest}, Pharaoh, the priest of {god}. {He} {crime}. {harm}. The whole of {city} knows about it. They’ve shut the temple gate from the outside, and {priest} is behind it. And it isn’t only {him} that they want to be rid of. They say that {god} was in the room the whole time, and did nothing. They want {newGod}.",
  },

  asks: {
    priest: {
      t: "Bring {priest} to me. What do you say to this?",
      who: "priest",
      does: (facts) => (facts.heardPriest = 1),
      mood: { guilty: "angry", framed: "hurt", hiding: "afraid" },
      text: {
        guilty: byPriest({
          any: "I say that I’ve looked after that temple for half of my life, Pharaoh, and that it doesn’t run on hymns. Things have to be decided. If somebody was hurt because of something that I decided, then I’m sorry for it, but I’d ask you who else was going to decide.",
          devout:
            "I’ve asked the god about it every night, Pharaoh, and he hasn’t answered. I thought at first that he was angry. Now I think that he’s waiting to hear me say it to somebody else.",
          grasping:
            "I say that it’s jealousy, Pharaoh. I’ve made that temple rich, and nobody minded when the roof was mended. Have they brought you anything in writing? I’d be surprised. I keep very good records, and I’d have noticed.",
        }),
        framed:
          "I’ve heard it told three ways, Pharaoh, and I’m worse in each of them. I didn’t do it. I went to {victim}’s house to say so, and she shut the door, and I don’t blame her. I’d known her since she was a girl. If I’d heard that about somebody, and if I’d lost what she has lost, I’d have shut the door too.",
        hiding:
          "I’m the priest there, Pharaoh, and it happened under my roof, so I’ll answer for it. I’d sooner not say more than that. You can ask me whether I did it, and I’ll tell you again that I’m the priest there.",
      },
    },
    wronged: {
      t: "Let me hear {victim}.",
      who: "folk",
      mood: "hurt",
      text: {
        framed:
          "I’m {victim}, my lord. I lost {lost}. I used to think it was only bad luck, and I could just about carry that. Then the ones who sing to {newGod} came and sat with me. They were kind, and they asked me whether I’d never wondered. I hadn’t. And now I can’t think about anything else.",
        hiding:
          "I’m {victim}, my lord. I lost {lost}. {priest} came to me the same night. {He} knelt down in my doorway and {he} wept, and {he} said that it was {his} fault. I’ve never understood it. {He} wept like a person who has only just found out.",
        any: "I’m {victim}, my lord. I lost {lost}. I went to the temple and asked {priest} about it, and {he} had me put out by the doorkeepers. {He} told me that the god had wanted it. So I’ve finished with that god. I washed his floor for eleven years.",
      },
    },
    god: {
      t: "{priest} did this, if anybody did. Why must {god} go too?",
      who: "folk",
      mood: "angry",
      text: (facts) =>
        faithOf(facts.city).follow > 50
          ? "Not everybody wants that, Pharaoh. My mother is at home, crying. But I’ve taken my children to {god} since they could walk, and told them that {godHe} sees everything. What am I to tell them now? Either {godHe} didn’t see it, or {godHe} did."
          : "Because {godHe}’s been false to us for years, Pharaoh, and this is only the end of it. We’ve prayed and we’ve paid, and it all went in at that gate and nothing came out. The ones who sing to {newGod} leave their door open. You can walk in and look at {newHim}.",
    },
    singer: {
      t: "Bring in whoever sings to {newGod}. What’s your part in this?",
      who: "singer",
      mood: { framed: "afraid", any: "calm" },
      text: {
        framed: (facts) =>
          is(templePriest(facts.now), "harsh")
            ? "We’ve told the truth about a bad priest, my lord, and that’s all. I was shown it in a dream. I told {victim} what I’d seen, because she had a right to know. If the people have decided that a god with a servant like that is no god, then I didn’t put it into their heads. I only asked them the question."
            : "I repeated something, my lord. One of ours had it from somebody at the quay. We told {victim}, and we thought that it would be a comfort to know. I’ve since tried to find the person at the quay. I’d be happier if you didn’t ask me how that went.",
        any: "We’ve been here for some time, my lord, singing, and mending what we could. We didn’t ask for this. On the night when they shut {priest} in, some of them came to our door with torches and asked us to lead them. I said that we don’t do that. I said that they could come in and sit down.",
      },
    },
    swear: {
      t: "{priest}, will you swear to it in front of {god}?",
      who: "priest",
      when: (facts) => facts.heardPriest,
      mood: { guilty: "afraid", any: "calm" },
      does: (facts) => {
        if (facts.truth === "guilty" && is(templePriest(facts.city), "devout")) {
          facts.known = 1;
        }
      },
      text: {
        guilty: (facts) =>
          is(templePriest(facts.city), "devout")
            ? "As {god} endures, I did not... No. I wash {godHim} every morning, Pharaoh. I can’t say that with {godHim} looking at me. I did it. I’ve known since the first night that somebody would ask me to swear, and I was hoping that it would be sooner."
            : "Certainly, Pharaoh. As {god} endures, and as you endure, I’ve done nothing that I’d be ashamed to tell {godHim}. There. I’ve said it to {godHis} face, and the roof is still up.",
        framed:
          "As {god} endures, and as you endure, whose power is worse than death, I didn’t do it, and I didn’t know of anybody who did. May I be sent to Kush if that’s false. Would you like me to say it outside, where they can hear? I’ve tried it through the gate, but they were singing.",
        hiding:
          "I’ll swear that I’m to blame, Pharaoh. As {god} endures, I’m to blame. You’ve asked me to swear that I did it, and I’ve noticed that those aren’t the same words. I’d be very grateful if you hadn’t noticed it too.",
      },
    },
  },

  look: {
    t: "I’ll go to {city} and see for myself.",
    arrive:
      "It’s quieter than I’d expected, my lord. They’ve let us through, but there are people sitting all along the wall, and they’re watching where you go. I think that we’ve time to look at two things before it gets dark.",
    spots: {
      temple: {
        t: "Search the temple.",
        text: {
          guilty:
            "I’ve found something, my lord. It was behind the god’s own shrine, under a mat, where nobody but the priest is allowed to go. It’s {trace}. Whoever put it there thought that a god is a good place to hide a thing, because nobody would dare to look behind one.",
          framed:
            "I’ve found {trace}, my lord, right in the middle of the floor, where I’d have fallen over it. The dust is thick everywhere in that room, because the gate has been shut for nine days. There’s dust under it. There isn’t any on top.",
          hiding:
            "I’ve found {trace}, my lord, but it wasn’t in the priest’s room. It was under a sleeping mat in the servants’ corridor, and somebody had wrapped it in a cloth. And there’s a bowl of soup outside that door, still warm, and {priest} is the only person who’s been in here to cook.",
        },
      },
      shrine: {
        t: "Go to the house where they sing to {newGod}.",
        text: {
          framed:
            "It’s a pleasant house, my lord, and they gave me something to eat. There are children learning a song. I asked them to sing it for me, and it’s about what {priest} did. It has six verses, and it rhymes. They tell me that they learned it at the new moon. Nobody had accused {priest} of anything until the full moon.",
          any: "It’s a pleasant house, my lord, and they gave me something to eat. There’s a queue for the bread, and nobody asks you which god you belong to until you’ve finished it. I must say that if I’d been hungry, I’d have learned the song as well.",
        },
      },
      street: {
        t: "Speak to the people sitting along the wall.",
        text: {
          guilty:
            "They all began to talk at once, my lord. {victim} isn’t the only one. There’s a man here whose brother went to complain about {priest} two years ago, and was told to be careful of the river. They’ve never said so before, because the only person whom you could complain to was {priest}.",
          framed:
            "They’re very sure of it, my lord. Everybody told me the same story, in nearly the same words, and when I asked who’d seen it, they each pointed to somebody else. I went all the way along the wall, and I ended with the man I’d started with.",
          hiding:
            "One old woman says that they’ve got it wrong, my lord. She lives opposite the temple. She heard {helper} running through the lane that night, sobbing, and then she heard {priest} say, “Go to bed. You were never here.” She hasn’t told the others, because she didn’t want to spoil it for them.",
        },
      },
    },
  },

  faced: {
    priest: {
      t: "I’ve been in your temple, {priest}. Tell me again what happened.",
      who: "priest",
      hides: ["guilty", "hiding"],
      breaks: {
        guilty:
          "Then you’ve found it, Pharaoh. I nearly threw it in the river. I did it. I told myself that it was for the temple, and I went on telling myself until {victim} came to the gate. She used to wash our floors. She asked me to look at her, and I looked at the floor, and it was very clean.",
        hiding:
          "It was {helper}, Pharaoh. I’d been told that something could go wrong, and I left it to somebody too young, because it was late and I was tired. So when I say that it’s my fault, I’m not lying to you. Please don’t give them the child. They’ve already decided on me, and I’m old enough.",
      },
      holds:
        "I’ve told you already, Pharaoh, and it won’t change if I say it again. If you found something in there, then I’d ask you to remember how many people have a key.",
      text: "I can only tell you the same thing, Pharaoh, because it’s the only thing that I know. I’ve begun to wish that it were a better story. The other one’s so much easier to believe.",
    },
    singer: {
      t: "I’ve heard what they say, and how they say it. Who began this story?",
      who: "singer",
      hides: ["framed"],
      breaks:
        "I did, my lord. I didn’t think that it would go so far. We’d been there for so long, and they’d eat our bread and then go home to {god}. I thought that if they only doubted {him} a little. Then {victim} thanked me. She held both of my hands. I’ve never been so frightened in my life.",
      holds:
        "The people did, my lord. We only gave them somewhere to say it. If the story sounds the same from everybody, then perhaps that’s because it’s true.",
      text: "I don’t know, my lord. By the time that it reached us, everybody had heard it. I’ll tell you something against myself, though. I was glad. I went and washed my hands afterwards, but I had been glad.",
    },
  },

  judge: {
    unsure:
      "They’ll want an answer before dark, my lord. A priest can be replaced, and it seems that a god can be too, although I’ve never seen anybody do it. If you let them choose their own god, then I think other cities will hear that it can be done.",
    guilty:
      "So it’s true, my lord. Then {priest} can’t stay, and nobody will argue with that. But the city’s asking for more than that. They want a god who didn’t watch. What shall I tell them?",
    framed:
      "So {priest} did nothing, my lord, and there’s a crowd outside who’d swear otherwise, and who’ve suffered enough to believe it. I don’t know which is harder, to tell them that they’re wrong, or to leave it. What shall I tell them?",
    hiding:
      "So {priest} has been standing in front of somebody younger, my lord. If you say so to the crowd, they’ll go and find that child. If you don’t, they’ll go on hating the wrong person. What shall I tell them?",
  },

  ways: {
    turn: {
      t: "Let {city} have {newGod}, and let {priest} go.",
      unlike: "very devout",
      sub: "The city changes its god",
      does: (facts) => {
        doDeed(
          "You let a city turn away from its god",
          { old: -2, gods: -1, justice: facts.truth === "guilty" ? 1 : 0 },
          { to: { ["city" + facts.city]: 8, ["city" + facts.now]: 10, folk: 2, priests: -6 } },
        );
        leaves(facts);
        cityTurns(facts.city);
        comeBackLater("god-box", [1, 2], facts);
      },
      who: "noble",
      mood: "pleased",
      text: "They heard me out in complete silence, Pharaoh, and then somebody began to sing, and it went all the way down to the river. I’ve never heard my own city make a sound like that. I ought to be glad. I went in and stood with {god} for a little while, since nobody else was going to.",
    },
    punish: {
      t: "{priest} will cut stone for the rest of {his} life. {god} stays.",
      unlike: "gentle",
      does: (facts) => {
        const right = facts.truth === "guilty";
        if (!right) {
          recordDeed("false");
        }
        doDeed(
          "You sent a priest to the quarries",
          { justice: right ? 2 : 1, mercy: -1 },
          { to: { ["city" + facts.city]: 4, priests: -4 } },
        );
        leaves(facts);
        newPriest(facts.city);
        shiftFollowing(facts.city, 4);
        shiftNewcomers(facts.city, -14);
        note("A priest was sent to cut stone, and somebody new has the temple.", "odd");
        comeBackLater(right ? "priest-new" : "priest-innocent", [2, 3], facts);
      },
      who: "noble",
      mood: "calm",
      text: "They cheered when I told them about {priest}, Pharaoh, and they stopped when I told them that {god} was staying. Some have gone home. Some of them have gone to sit with the singers. {victim} didn’t cheer at all. She asked me who’d be washing the floor.",
    },
    both: {
      t: "One temple, and both gods in it. Somebody new will look after {god}.",
      cost: { stone: 2 },
      does: (facts) => {
        doDeed(
          "You put two gods in one temple",
          { mercy: 1, old: -1, gods: 1 },
          { to: { ["city" + facts.city]: 3, ["city" + facts.now]: 5, priests: -2 } },
        );
        leaves(facts);
        newPriest(facts.city);
        shiftNewcomers(facts.city, -20);
        shiftFollowing(facts.city, 6);
        faithOf(facts.city).shares = facts.now;
        comeBackLater("god-both", [2, 3], facts);
      },
      who: "noble",
      mood: "afraid",
      text: "Both of them, Pharaoh? In one house? I’ve told them, and nobody shouted, because I don’t think that anybody had expected it. They’re measuring the hall. There’s already a discussion about who gets the side with the window.",
    },
    stand: {
      t: "{priest} stays, {god} stays, and the singers go back to {home}.",
      does: (facts) => {
        const right = facts.truth === "framed";
        doDeed(
          "You stood by a priest whom a whole city hated",
          { truth: right ? 2 : -1, justice: right ? 1 : -2, old: 1 },
          { to: { ["city" + facts.city]: -10, ["city" + facts.now]: -8, folk: -3, priests: 8 } },
        );
        newcomersLeave(facts.city);
        shiftFollowing(facts.city, right ? -4 : -14);
        comeBackLater(right ? "priest-cleared" : "priest-again", [2, 3], facts);
      },
      who: "noble",
      mood: "hurt",
      text: "I’ve opened the gate, Pharaoh. {priest} came out and swept the step, with all of them watching. The singers left on the evening boat. Half of the city went down to the quay with them, and they stood there until they couldn’t hear it any longer.",
    },
    child: {
      t: "Tell them that it was an accident, and that I’ve seen the proof.",
      unlike: "harsh",
      sub: "{priest} stays, and nobody else is named",
      when: (facts) => facts.known && facts.truth === "hiding",
      does: (facts) => {
        doDeed(
          "You gave your word to an angry city, and named nobody",
          { mercy: 3, kin: 1, truth: -1 },
          { to: { ["city" + facts.city]: -3, priests: 5 } },
        );
        shiftFollowing(facts.city, 3);
        shiftNewcomers(facts.city, -10);
        comeBackLater("priest-child", [3, 5], facts);
      },
      who: "noble",
      mood: "calm",
      text: "I told them, Pharaoh. Somebody asked who’d done it, and I said that you knew, and that it was enough. It isn’t enough. But {victim} stood up and said that if you’d gone all the way there and looked, then that was more than anybody else had done. So they went home.",
    },
  },
};

// Whoever loses the temple is kept, with the same face, for the stories that come later.
function leaves(facts) {
  facts.otherGuest = facts.guest;
  facts.guest = keepPriest(facts.city);
}

export const badPriest = (facts, people) => hearing(plan, facts, people);
