// A temple asks for gold to mend a broken statue. The pharaoh can pay, or send masons and choose whose name goes on it.
// Who broke it is decided in secret: "fell" (nobody did), "own" (the priest, for the gold on it), "rival" (the newcomers
// who sing to another god) or "hungry" (people of the city, whom the temple had wronged).
import { note, recordDeed } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater } from "../rules/later.js";
import { is, lineFor } from "../rules/sliders.js";
import { state } from "../rules/state.js";
import { faith, kindness, shiftFollowing, shiftNewcomers, templePriest } from "./faith.js";
import { hearing } from "./hearing.js";

// Words that depend on what sort of person the priest is.
const byPriest = (lines) => (facts) => lineFor(templePriest(facts.city), lines);
const kindPriest = (facts) => kindness(templePriest(facts.city)) > 0;

// Who could have done it depends on what sort of people they are.
export function statueOdds(priest, newcomer) {
  return {
    fell: 3,
    own: is(priest, "grasping") ? 4 : 0.4,
    rival: is(newcomer, "harsh") || is(newcomer, "brave") ? 3 : 1,
    hungry: kindness(priest) < 0 ? 4 : 0.4,
  };
}

// Whose name is on it, and whose was there first. A real sphinx of Amenemhat III (Cairo CG 394) was renamed three times.
export const STATUE_NAMES = [
  { top: "Ramesses", under: "Amenemhat" },
  { top: "Merenptah", under: "Senusret" },
  { top: "Ramesses", under: "Senusret" },
];

// What every way of mending it has in common. `follow` is how the city's own god does out of it.
function settle(way, { did, tags, to, follow = 0, newcomers = 0, cityFeels = 4, months, later }) {
  return (facts) => {
    facts.way = way;
    doDeed(did(facts), tags, { to: { ...to, ["city" + facts.city]: cityFeels } });
    shiftFollowing(facts.city, follow);
    shiftNewcomers(facts.city, newcomers);
    faith().statue = { ...facts, reign: state.reign, king: state.king.n };
    comeBackLater(later, months, facts);
  };
}

const plan = {
  open: {
    who: "priest",
    mood: "hurt",
    text: byPriest({
      any: "I’ve come from {city} on the slowest boat in Egypt, Pharaoh, because I brought this with me and I wouldn’t let them stack anything on it. It’s a hand. It belongs to the great statue in our forecourt, the pharaoh kneeling with {god} in his arms. We found him on his side one morning, in four pieces. I’m asking you for the gold to mend him.",
      devout:
        "Pharaoh, {god} is lying on the ground at {city}, and I’ve slept beside {godHim} for eleven nights, because I couldn’t lift {godHim} and I wouldn’t leave {godHim}. It’s the great statue in our forecourt, the pharaoh kneeling with the god in his arms. It has broken into four pieces. I’m asking you for the gold to mend it.",
      grasping:
        "You’ll have heard about our loss at {city}, Pharaoh. The great statue in the forecourt has come down, the pharaoh kneeling with {god} in his arms, and it’s in four pieces. I’ve had the cost worked out, and I’ve brought it with me in writing, so that you needn’t trouble to send anybody to look.",
    }),
  },

  asks: {
    happened: {
      t: "How did it come down?",
      who: "priest",
      mood: (facts) => (facts.truth === "fell" ? "calm" : "afraid"),
      text: {
        fell: "I wish I knew, Pharaoh. There’s been a crack in the base for as long as I’ve served there, and the old priest told me that it was there in his time too. It was a still night, and I heard nothing. In the morning there he was.",
        own: "In the night, Pharaoh, and there was a wind. I believe that there was a wind. I was asleep, and nobody came to me until it was light. By then people had been all round it, so I don’t think there’s anything left on the ground that would tell you more than I can.",
        rival:
          "Somebody pushed him, Pharaoh. I can’t prove it to you, but I’ve swept that court for twenty years and he has never so much as leaned. I’ll say only that there are people in our city now who sing to {newGod}, and that they’d been told to move away from our gate the day before.",
        hungry:
          "I’d rather not say what I think, Pharaoh. There were people at the gate that evening, and there was shouting, and I had the gates shut. When we opened them in the morning he was down. I didn’t recognise anybody. I ought to have said that first.",
      },
    },
    whose: {
      t: "Which pharaoh is he?",
      who: "priest",
      text: "It says {top} on the front, Pharaoh, in letters as long as my arm. Everybody at {city} calls him that. Though there’s an old man who sells onions by the gate, and he says that his grandfather called him something else. I’ve never thought to ask him what.",
    },
    pay: {
      t: "Your temple has fields. Why can’t it pay for this?",
      who: "priest",
      mood: (facts) => (kindPriest(facts) ? "calm" : "angry"),
      text: (facts) =>
        kindPriest(facts)
          ? "It had grain too, Pharaoh, until the spring. Then the lower town ran out, and I opened the store, and I’m afraid that I didn’t keep a very good list. If you’re asking whether I’d sooner have a mended god or have those children fed, then I’d do the same again. But I’d like to have both."
          : "The fields are the god’s, Pharaoh, and so is what comes from them, and it’s all spoken for. We’re owed a great deal by the farmers there. They tell me that they can’t pay, and then I see them buying beer. If they’d paid what they owe, I wouldn’t have needed to come here.",
    },
    people: {
      t: "What do the people of {city} say about it?",
      who: "noble",
      mood: (facts) => (kindPriest(facts) ? "calm" : "hurt"),
      text: (facts) =>
        kindPriest(facts)
          ? {
              fell: "They’re sorry about it, Pharaoh, and they’re sorry for {priest}, who has been good to them. Some women have put a blanket over the god’s face so that {godHe} won’t have the sun in {godHis} eyes. I don’t think you’ll find anybody who wanted this.",
              rival:
                "They’re angry, Pharaoh, and I’ve had to put a man outside the house where the newcomers sing. {priest} went and stood in front of that door too, and told everybody to go home. I don’t know that I’d have done it, in that position.",
              any: "They’re puzzled, Pharaoh. Most of them have a good word for {priest}, and they can’t think why anybody would do it. But I’ve noticed that some of them stop talking when I come in, and they didn’t use to.",
            }
          : {
              hungry:
                "Very little, Pharaoh, and that’s what worries me. Nobody has asked me who did it. When something like this happens, everybody always has a cousin who saw somebody. This time I’ve got a whole city that was asleep.",
              any: "Some of them are frightened, Pharaoh, and some of them aren’t sorry. {priest} hasn’t made many friends there. A woman told me that the god had seen what went on in that temple and had tried to leave.",
            },
    },
    newcomer: {
      t: "Bring in the one who sings to {newGod}.",
      who: "singer",
      text: {
        rival: (facts) =>
          is(templePriest(facts.now), "harsh")
            ? "A god who can be broken by falling over isn’t much of a god, my lord. I’ve said so in the street, so I may as well say it here. {newGod} has never fallen over at {home}. Ask the people whom they’d sooner have in that court, now that there’s an empty place in it."
            : "I’m sorry that it’s broken, my lord. I’m sorry for whoever loved it. We only came to sing. But some of our young men are very eager, and I can’t tell you where every one of them was that night, because I’ve asked them and they gave me the same answer in the same words.",
        any: "I know what’s being said about us, my lord, and we didn’t touch it. Why would we? People were already coming to us. But since you’ve sent for me, I’ll ask you something. The stone’s good, and the place is empty. {newGod} could be cut out of the same block, and nobody would have to pay for a new one.",
      },
    },
  },

  look: {
    t: "I’ll go to {city} and look at it myself.",
    arrive:
      "There he is, my lord. I hadn’t expected him to be so big. They’ve cleared the court for you, but I can hear them all on the other side of the gate, so I don’t think that we’ll have long. You could look at two things properly.",
    spots: {
      base: {
        t: "Show me the base, where the names are.",
        does: (facts) => (facts.seenUnder = 1),
        text: "Put your hand here, my lord, under the name of {top}. Can you feel that there’s an edge? Somebody has filled in the old letters with plaster and cut new ones over them. It’s come away where he fell. The first name was {under}. He had this made, hundreds of years before {top} was born, and nobody has said his name in this court since.",
      },
      break: {
        t: "Show me where it broke.",
        text: {
          fell: "It’s brown inside the crack, my lord, and there’s a root in it as thick as my thumb. This has been coming for longer than anybody here has been alive. If somebody had looked at it once in the last hundred years, we wouldn’t be standing here.",
          own: "The break’s clean, my lord, and there are marks beside it, small and even, from a mason’s chisel. And look at the god’s face. There was gold on it. When a statue falls, the gold gets scratched. It doesn’t come off in one piece.",
          rival:
            "There’s a groove in the ground behind him, my lord, where somebody dug in a pole and leaned on it. There were several of them, by the footprints, and one was singing the time, I should think, because they all pushed at once.",
          hungry:
            "They used whatever they had, my lord. There’s a broken hoe here, and half a grindstone. A mason would have had him down in four blows, and this took a great many. I think they were crying, or very tired, because half of the blows missed.",
        },
      },
      store: {
        t: "Show me the temple’s own store.",
        text: {
          own: "It’s full, my lord. There’s oil here, and good linen, and a box that nobody has the key for until I say your name, and then somebody has it at once. It’s gold leaf, folded up small. Some of it still has the shape of an ear.",
          hungry:
            "It’s full of grain, my lord. And there’s a list on the wall, of fields that the temple has taken for debts since the last flood. There are nineteen. Somebody has scratched a line beside the names, on the outside of the door, one for each.",
          any: (facts) =>
            kindPriest(facts)
              ? "There’s nothing in it, my lord. I’ve never seen a temple store so clean. There’s one sack by the door, with a cup in it, and I’m told that anybody who’s hungry can come and use the cup."
              : "It’s fuller than I’d been told, my lord. I’ve found no gold, but there’s grain here for a year, and it was put away behind the mats, where I was meant not to notice it.",
        },
      },
    },
  },

  faced: {
    priest: {
      t: "I’ve seen it, {priest}. Is there anything that you’d like to tell me?",
      who: "priest",
      hides: ["own", "hungry"],
      breaks: {
        own: "I had it taken down, Pharaoh. The gold on the face was worth more than everything else we owned, and I thought that you’d mend him, and that he’d be finer than before, and nobody would have lost by it. I told the mason to be gentle. I went and stood outside while he did it.",
        hungry:
          "They came about the fields, Pharaoh. There were nineteen families. I’d taken the fields because they were in debt to the god, and it was all quite correct. They asked to speak to me, and I had the gates shut. I heard them go round to the forecourt. I knew what they were doing, and I didn’t go out, because I knew why.",
      },
      holds:
        "Only that I’m glad you came, Pharaoh, because now you’ve seen for yourself how bad it is. If somebody has been telling you things about me, then I’d ask you to remember that a priest who collects what is owed is never liked for it.",
      text: (facts) =>
        kindPriest(facts)
          ? "Only that I’m ashamed you had to see {godHim} like that, Pharaoh. I’d have washed {godHis} face, but we were told to touch nothing."
          : "You’ve seen a broken god and a temple that has been careful with its stores, Pharaoh. I don’t think that I need to apologise for the second one.",
    },
    newcomer: {
      t: "I’ve seen the ground behind that statue. Where were your people?",
      who: "singer",
      hides: ["rival"],
      breaks:
        "There were six of them, my lord, and the oldest is seventeen. They came to me at sunrise, and they were so proud. They thought {newGod} would be pleased. I didn’t tell anybody, and I’ve sung very badly ever since. If somebody has to answer for it, then I’m the one who taught them.",
      holds:
        "Asleep, my lord, and so was I. If you’ve found something, then I’d ask you who found it first, and how long they were alone with it. There are people in this city who’d dig a hole themselves if they could say afterwards that it was ours.",
      text: "In our own house with the door open, my lord, singing. You can ask the neighbours. They’ve complained to us about it often enough.",
    },
  },

  judge: {
    unsure:
      "They’re waiting for your word, my lord. If you pay the temple, they’ll mend it as they like. If you send your own masons, then somebody will have to tell them which name to cut, and I don’t think that you should leave that to the masons.",
    own: "So {priest} broke the god for the gold on {godHis} face, my lord, and then came and asked you for more. It’s still a broken statue, though, and a whole city has to walk past it. What shall I tell them?",
    rival:
      "So it was those boys, my lord. If you punish them, their temple at {home} will hear of it, and if you don’t, then everybody at {city} will. And he’s still lying there. What shall I tell them?",
    hungry:
      "So it was nineteen families who had lost their fields, my lord. If you only mend the statue, I think that they’ll be back. What shall I tell them?",
  },

  ways: {
    gold: {
      t: "Give the temple its gold, and let them mend it.",
      unlike: "very doubting",
      cost: { gold: 4 },
      does: settle("gold", {
        did: (facts) =>
          "You paid to mend the broken god at a temple" +
          (facts.known ? ", knowing what had been done there" : ""),
        tags: { gods: 2 },
        follow: 8,
        newcomers: -6,
        later: "statue-gold",
        months: [1, 2],
      }),
      who: "priest",
      mood: "pleased",
      text: byPriest({
        any: "Thank you, Pharaoh. I’ll take the hand home with me, and I’ll tell him on the way that it won’t be long. You’ll hear from me when he’s standing.",
        grasping:
          "That’s generous, Pharaoh, and it’s very nearly enough. I’ll see to all of it myself. There’s no need for anybody to come and count.",
      }),
    },
    mine: {
      t: "Send my own masons, and have them carve my name on it.",
      unlike: "very devout",
      cost: { stone: 4 },
      does: (facts) => {
        recordDeed("name");
        settle("mine", {
          did: () => "You put your own name on a broken god",
          tags: { old: -2, gods: -1 },
          to: { folk: 4, priests: -5 },
          follow: 3,
          later: "statue-mine",
          months: [1, 2],
        })(facts);
        note("A statue at a temple has your name on it now.", "odd");
      },
      who: "priest",
      mood: "hurt",
      text: "Your name, Pharaoh? Yes. It’s your stone. They’ll do the face again as well, I suppose, so that it matches. I was only thinking that people have been telling that face their troubles for a long time, and I’ll have to explain to them that it’s somebody else now.",
    },
    top: {
      t: "Send my masons, and let him be {top} again.",
      cost: { stone: 4 },
      does: (facts) => {
        recordDeed("restored", 1);
        settle("top", {
          did: () => "You mended an old pharaoh’s statue and left him his name",
          tags: { old: 2, gods: 1 },
          follow: 6,
          newcomers: -3,
          later: "statue-top",
          months: [1, 3],
        })(facts);
      },
      who: "priest",
      mood: "pleased",
      text: (facts) =>
        facts.seenUnder
          ? "I’ll tell them to fill in the plaster, then, Pharaoh, so that nobody else puts a finger there. It’s kinder, I think. People have loved him as {top}, and it isn’t their fault that he was somebody else."
          : "Then he’ll be just as he was, Pharaoh, and nobody could ask for more. There’s nothing in it for you, though, and I shall say so. I’ll tell them that you sent your own masons and that you didn’t ask for a single letter.",
    },
    under: {
      t: "Send my masons, and give him back his first name, {under}.",
      cost: { stone: 4 },
      when: (facts) => facts.seenUnder,
      does: (facts) => {
        recordDeed("restored", 1);
        settle("under", {
          did: () => "You gave a forgotten pharaoh his name back",
          tags: { truth: 2, old: 1, justice: 1 },
          follow: 4,
          later: "statue-under",
          months: [1, 3],
        })(facts);
      },
      who: "priest",
      mood: "afraid",
      text: "Take {top} off, Pharaoh? There are families who come a long way to see {top}. I don’t say that you’re wrong. If it had been my name under the plaster, I’d have been waiting for somebody to say that. But I’m the one who’ll have to stand beside him when they come.",
    },
    other: {
      t: "Let them carve {newGod} out of it.",
      unlike: "very devout",
      sub: "The singers from {home} will do the work",
      does: settle("other", {
        did: () => "You let one god be carved into another",
        tags: { gods: -1, old: -2 },
        follow: -16,
        newcomers: 22,
        later: "statue-other",
        months: [1, 2],
      }),
      who: "singer",
      mood: "pleased",
      text: "We’ll be careful with it, my lord. We’ll have to take a little off the face, and there’ll be enough stone at the back for {newGod}’s crown. I’ll ask them to save the pieces. I don’t know what one does with pieces of somebody else’s god, but I don’t think that one throws them in the river.",
    },
    leave: {
      t: "Leave him where he fell.",
      unlike: "very devout",
      does: settle("leave", {
        did: () => "You left a god lying on the ground",
        tags: { gods: -1 },
        cityFeels: -4,
        follow: -8,
        newcomers: 6,
        later: "statue-left",
        months: [1, 2],
      }),
      who: "priest",
      mood: "hurt",
      text: "Then I’ll take the hand back with me, Pharaoh. I’d thought that I would be able to tell them something. I’ll put it beside him, where it goes.",
    },
    pay: {
      t: "The temple will mend it from its own store.",
      when: (facts) => facts.known && facts.truth === "own",
      does: settle("own", {
        did: () => "You made a priest pay for the god who was broken for gold",
        tags: { justice: 2, truth: 1 },
        follow: -3,
        later: "statue-own",
        months: [2, 3],
      }),
      who: "priest",
      mood: "afraid",
      text: "From the store. Yes, Pharaoh. And I’ll have to put the gold back on {godHis} face myself, I suppose, with everybody looking. I’d thought of a great many things that you might say to me, and that wasn’t one of them. It’s worse than most of them.",
    },
    boys: {
      t: "The six who pushed him over will help to stand him up.",
      cost: { stone: 3 },
      when: (facts) => facts.known && facts.truth === "rival",
      does: settle("boys", {
        did: () => "You made the ones who broke a god mend him",
        tags: { justice: 2, mercy: 1 },
        follow: 6,
        newcomers: -5,
        later: "statue-boys",
        months: [2, 3],
      }),
      who: "singer",
      mood: "calm",
      text: "They’ll be glad, my lord, when they’ve finished being frightened. I’d been lying awake over what you’d do to them. They’re strong boys, and it will do them good to find out how much heavier a god is on the way up.",
    },
    fields: {
      t: "Mend him, and give the nineteen families their fields back.",
      unlike: "grasping",
      cost: { stone: 4 },
      when: (facts) => facts.known && facts.truth === "hungry",
      does: settle("fields", {
        did: () => "You gave nineteen families back the fields that a temple had taken",
        tags: { justice: 3, bread: 2, wealth: -1 },
        follow: 9,
        newcomers: -10,
        later: "statue-fields",
        months: [2, 3],
      }),
      who: "priest",
      mood: "hurt",
      text: "All nineteen, Pharaoh? It’s your right to say so. I’d like you to know that I never went to look at them, those fields. They came to me as a list. I think that if I’d gone to look, I might have found it harder.",
    },
  },
};

export function brokenStatue(facts, people) {
  return hearing(plan, facts, people);
}
