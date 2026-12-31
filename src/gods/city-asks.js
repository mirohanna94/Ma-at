// A city that has been won over asks for the other god. Nobody has done anything horrible. The secret truth is why they
// want it: "love" (they do love the new god), "bread" (they were fed when nobody else fed them) or "fear" (they've been
// told that their bad years are a punishment).
import { doDeed } from "../rules/feelings.js";
import { comeBackLater } from "../rules/later.js";
import { is } from "../rules/sliders.js";
import {
  cityTurns,
  faithOf,
  kindness,
  newcomersLeave,
  shiftFollowing,
  shiftNewcomers,
  templePriest,
} from "./faith.js";
import { hearing } from "./hearing.js";
import { keepPriest } from "./keep-priest.js";

export function askingOdds(priest, newcomer) {
  return {
    love: is(newcomer, "devout") ? 4 : 2,
    bread: is(newcomer, "generous") ? 4 : 1,
    fear: is(newcomer, "harsh") ? 4 : 0.5,
  };
}

const kindPriest = (facts) => kindness(templePriest(facts.city)) > 0;

const plan = {
  open: {
    who: "noble",
    mood: "calm",
    text: "I have an odd thing to ask you, Pharaoh, and I’ve been putting it off since the flood. It’s about {god}. We’ve always had {god} at {city}. But people go to {newGod} now, more of them every month, and last week they came to my door, very politely, and asked whether the big temple could be {newHis}. There’s nobody left in it but {priest}.",
  },

  asks: {
    why: {
      t: "What has {newGod} done for them that {god} hasn’t?",
      who: "folk",
      mood: { love: "pleased", bread: "calm", fear: "afraid" },
      text: {
        love: "I don’t know that I can explain it, Pharaoh. I went the first time because my neighbour was going. They sang, and I found that I was crying, and nobody looked at me. I’ve been going to {god} for forty years, and I’ve always felt that I was in the way.",
        bread:
          "They fed us, Pharaoh. In the bad month, when the temple store was shut, they had a pot on the fire and the door open, and they asked my little girl what her name was. I don’t say that I understand everything they teach. But I know who was there.",
        fear: "It’s so that it will stop, Pharaoh. My brother’s field went to salt, and my cousin lost her baby. They told us that it was because we’d been praying to a god who can’t hear, and that it would go on until we changed. We don’t want anybody else to die of it.",
      },
    },
    priest: {
      t: "{priest}, how did you lose a whole city?",
      who: "priest",
      mood: "hurt",
      text: (facts) =>
        kindPriest(facts)
          ? "A little at a time, Pharaoh. First it was the young ones, and I thought that they’d come back when they were married. I don’t believe that I did anything wrong. I’ve been over it. I was good to them, and they were fond of me, and they went. I’d find it easier if I’d been wicked."
          : "They were never very easy to keep, Pharaoh. They’d come late, and they’d bring the smallest loaf. I told them so. I told them so every week. And one morning I came out to tell them, and there was nobody there. I said it anyway, and it sounded different in an empty room.",
    },
    singer: {
      t: "Let me hear whoever brought {newGod} to {city}.",
      who: "singer",
      text: {
        love: "I came with one bag and a drum, my lord. My own temple told me that I’d be back in a month. I haven’t done anything clever. I sang every evening, and I learned people’s names. If you say no, I’ll go on doing that, because I don’t know how to do anything else.",
        bread:
          "We fed them, my lord, and I won’t pretend that we didn’t know what would come of it. The grain’s from {home}. I ought to tell you that it was only promised for as long as they were deciding. I’ve written to ask what happens after that, and I haven’t had an answer.",
        fear: "I told them the truth, my lord. A city that prays to the wrong god will suffer for it, and they’ve suffered. If it happens that their fields recover next year, then they’ll know why. If it happens that they don’t, then somebody among them will still be praying to {god} in secret.",
      },
    },
    old: {
      t: "Is there anybody who’d be sorry?",
      who: "noble",
      mood: "hurt",
      text: "There’s my father, Pharaoh. He’s blind, and he’s been led to {god}’s gate every morning for as long as I can remember. I haven’t told him what I’ve come here to ask. There are perhaps two hundred like him. They don’t come to meetings, so nobody’s counted them.",
    },
  },

  look: {
    t: "I’ll go to {city} and see both temples.",
    arrive:
      "They don’t know that it’s you, my lord, or they’re pretending very kindly. It’s nearly evening, so the singing will begin soon. We’ve time for two things.",
    spots: {
      big: {
        t: "Sit in {god}’s temple for a while.",
        text: "{priest} is lighting all of the lamps, my lord, one after another, for the two of us and an old man who’s asleep. It takes nearly an hour. I counted a hundred and twelve of them. I asked who they were for, and I was told that you never know.",
      },
      small: {
        t: "Go to the house where they sing.",
        text: {
          love: "There’s no room to sit, my lord. A fisherman has given me his place. They sing very badly and very loudly, and nobody seems to have noticed. I can’t see anybody giving out bread, and nobody has asked me for anything. I’d rather like to stay until the end.",
          bread:
            "They’re singing with one eye on the kitchen, my lord. I don’t say it unkindly, because it smells very good. When the pot came out, the song got a good deal faster. I looked at the sacks behind the door, and there are four left. There’s a mark on the wall for each one that’s gone.",
          fear: "Nobody’s smiling, my lord. They’re singing as though somebody were counting the mistakes. There’s a list by the door, of the families who still go to {god}, and next to each name somebody has written down what has gone wrong for them.",
        },
      },
      children: {
        t: "Ask the children.",
        who: "folk",
        mood: "pleased",
        text: {
          love: "I like {newGod} best because you’re allowed to bang things. My grandfather likes {god} because it’s quiet. He says that when I’m old I’ll want it to be quiet. Can’t we have one for when I’m old?",
          bread:
            "{newGod} is the one with the soup. {god} is the one with the big door. My brother says that they’re both the same one, and that he’s just got two houses.",
          fear: "You’ve got to sing or the river will come and get your baby. My sister doesn’t know the words yet, so I sing hers as well. I do hers first, in case I fall asleep.",
        },
      },
    },
  },

  faced: {
    singer: {
      t: "I’ve seen what you do here. What happens once the city’s yours?",
      who: "singer",
      hides: ["bread", "fear"],
      breaks: {
        bread:
          "Then the grain stops, my lord. I had the letter yesterday. They need it for the next city. I’ve been feeding these people for a year, and I’ve been trying to work out how I’m going to tell them that it was an invitation, and not a promise.",
        fear: "I hope that it will stop, my lord. I was told to say it to them. It works very quickly. But a woman came to me last night and asked me which of her children she’d lost for which mistake, and I found that I couldn’t say it. I don’t think that a god would ask me to.",
      },
      holds:
        "Then they’ll have what they’ve asked for, my lord. I don’t see that anybody has been forced. The doors were open the whole time.",
      text: "I hadn’t thought about it as mine, my lord. I suppose that I’d need somebody to help me with all of those lamps. Do you think that {priest} would show me how it’s done?",
    },
  },

  judge: {
    unsure:
      "Nobody’s angry, my lord, which makes it harder. If you say yes, then a god who was there before your family had a name will have nowhere to live. If you say no, then you’ll be telling a whole city whom to love. What shall I write?",
    bread:
      "So they were fed until they agreed, my lord, and it will stop as soon as they have. It was real bread, though, and nobody else had given them any. What shall I write?",
    fear: "So they’ve been frightened into it, my lord. They still want it, and I think that they want it more than anybody I’ve ever seen want anything. What shall I write?",
  },

  ways: {
    turn: {
      t: "Let {newGod} have the temple.",
      unlike: "very devout",
      sub: "The city changes its god",
      does: (facts) => {
        doDeed(
          "You let a city choose another god",
          { mercy: 1, old: -2, gods: -1 },
          { to: { ["city" + facts.city]: 8, ["city" + facts.now]: 10, folk: 3, priests: -6 } },
        );
        facts.otherGuest = facts.guest;
        facts.guest = keepPriest(facts.city);
        cityTurns(facts.city);
        comeBackLater("god-box", [1, 2], facts);
      },
      who: "noble",
      mood: "pleased",
      text: "I’ll tell them tonight, Pharaoh. There’ll be a great deal of noise. I think that I’ll go to my father’s house first, and shut the windows, and tell him before he hears it.",
    },
    both: {
      t: "{newGod} may have the hall, and {god} keeps the room at the back.",
      cost: { stone: 2 },
      does: (facts) => {
        doDeed(
          "You put two gods in one temple",
          { mercy: 1, old: -1, gods: 1 },
          { to: { ["city" + facts.city]: 4, ["city" + facts.now]: 5, priests: -2 } },
        );
        shiftNewcomers(facts.city, -25);
        shiftFollowing(facts.city, 6);
        faithOf(facts.city).shares = facts.now;
        comeBackLater("god-both", [2, 3], facts);
      },
      who: "priest",
      mood: "afraid",
      text: "The room at the back has always been {godHis}, Pharaoh. The hall was only ever for the people. So I suppose that nobody has lost anything, if one looks at it like that. I’m going to try to look at it like that.",
    },
    stay: {
      t: "{god} was there first, and {god} stays.",
      unlike: "very gentle",
      sub: "The singers go back to {home}",
      does: (facts) => {
        newcomersLeave(facts.city);
        doDeed(
          "You told a city that it couldn’t choose its god",
          { old: 2, gods: 1, mercy: -2 },
          { to: { ["city" + facts.city]: -8, ["city" + facts.now]: -10, folk: -3, priests: 6 } },
        );
        shiftFollowing(facts.city, 4);
        comeBackLater("god-hidden", [2, 4], facts);
      },
      who: "noble",
      mood: "hurt",
      text: "Then that’s what I’ll tell them, Pharaoh. They’ll do as you say. They’ll come to the big temple, and they’ll stand where they’re put. I only wonder how one finds out what they’re singing, when nobody’s moving their lips.",
    },
    feed: {
      t: "Open {god}’s temple to them, and feed them there. Ask me again in a year.",
      unlike: "very grasping",
      cost: { grain: 6 },
      does: (facts) => {
        doDeed("You had a temple opened and its people fed", { bread: 3, gods: 1 });
        shiftFollowing(facts.city, facts.truth === "bread" ? 26 : 14);
        shiftNewcomers(facts.city, facts.truth === "bread" ? -40 : -20);
        comeBackLater("god-fed", [3, 5], facts);
      },
      who: "priest",
      mood: "calm",
      text: "Feed them, Pharaoh? In the hall? They’ll put their cups down on the god’s own table. I’m sorry. I heard myself say that. I’ll go and find out how many cups we have.",
    },
  },
};

export const cityAsks = (facts, people) => hearing(plan, facts, people);
