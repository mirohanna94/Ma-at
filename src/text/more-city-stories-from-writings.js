// The last seven stories for a stay in a city, in the same shape as city-stories-from-writings.js.
// What each one rests on is in ideas/events-from-history/sixty-more.md. The people and what they say are made up.

export const MORE_CITY_STORIES = {
  // The victory stela of Piye, about 730 BC: he looked at the hungry horses before he looked at anybody else.
  horses: {
    truths: ["gave", "sold", "raced"],
    cast: {
      a: ["Keeper of your stables", { f: 0 }],
      b: ["Lives beside the stables", { f: 1 }],
      c: ["Sleeps in the straw with your horses", { f: 0, young: true }],
    },
    who: "scribe",
    mood: "hurt",
    text: "You stopped at your stables on the way up from the boat, Pharaoh, and the horses are so thin that one of them couldn’t get up. We send grain for them every month. I saw you put your hand on its neck. There were people along the wall too, and they’re as thin as the horses, and they noticed which of the two you went to first. I’ve brought the keeper.",
    asks: [
      {
        t: "Where did their grain go, {a}?",
        who: "a",
        mood: { gave: "hurt", other: "afraid" },
        text: {
          gave: {
            any: "Over the wall, Pharaoh. The people there had nothing after the flood came late, and every morning their children stood and watched me fill the troughs. I gave away a little, and then I gave more. I thought that the horses could stand it for longer than they have.",
            guarded:
              "It was used, my lord. I didn’t sell any of it, and I didn’t eat it. If I tell you who had it, then you might go and ask them for it back, so I’d like to leave it at that.",
          },
          sold: {
            any: "It’s the damp, Pharaoh. A lot of it went bad in the bins, and I had to throw it out. I should have written to you about it, but I kept hoping that the next boat would bring better.",
            timid:
              "I sold it, my lord. The brewer pays well, and I only meant to do it for one month, because I owed him. But I still owed him the month after. I can’t look at them when I go in there.",
          },
          raced:
            "They’ve had every grain of it, Pharaoh, and you can count the sacks. I couldn’t understand it myself. They eat and eat, and they get thinner, and in the mornings they’re wet, as if they’d been out in the rain. I’m ashamed to say that I sleep in the town.",
        },
      },
      {
        t: "You were at the wall, {b}. What did you see?",
        who: "b",
        text: {
          gave: "I saw you stroke a horse, Pharaoh, and I thought that it was a kind thing to do. Then I looked at my sister’s boy, and he was looking at your hand. We’ve been living on what that horse didn’t get. I’d have told you so there, but nobody asked us anything.",
          sold: "I saw that you were angry, Pharaoh, and I was glad of it, until I understood that it was about the horses. The brewer’s cart comes here at every new moon, and it goes away heavy. We’ve asked him to sell us some. He says that it isn’t for people like us, it’s for beer.",
          raced:
            "I don’t sleep well, Pharaoh, because I’m hungry, so I hear things. Your horses go out when the moon’s up, and there are young men shouting and laughing, and somebody holds the bets. They come back before it gets light. One of the young men has the leader’s own cloak.",
        },
      },
      {
        t: "Which of them do you love best, {c}?",
        who: "c",
        text: {
          gave: "The one that couldn’t get up, Pharaoh. I’ve been giving her my bread. The keeper caught me doing it, and he didn’t shout. He sat down in the straw, and he said that he’d got it all wrong, and that whoever he fed, somebody else was hungry.",
          sold: "The one that you put your hand on, Pharaoh. She eats the straw out of my bed. I told the keeper that she’d die, and he said that horses do. But he went outside afterwards, and he was out there for a long time.",
          raced:
            "The grey one, Pharaoh. She always wins. They come for her nearly every night, and they told me that they’d put me in the river if I talked. Her legs shake when she hears them at the gate. I think that I’d rather be in the river.",
        },
      },
    ],
    decide: [
      {
        t: "Grain for the horses, and as much again for the people.",
        cost: { grain: 4 },
        who: "b",
        mood: "pleased",
        text: "For both, Pharaoh? Then I’ll go and tell them now, before they’ve gone in. They were saying at the wall that you’d forgotten us. I said it as well. I’ll have to tell them that I was wrong, and I’ll enjoy it.",
        deed: ["You fed the hungry horses and the hungry street beside them", { bread: 3, mercy: 1 }],
        later: "both",
      },
      {
        t: "Feed the horses first. Egypt’s borders need them.",
        who: "a",
        mood: "calm",
        text: "It’ll be done, Pharaoh. I’ll have to put somebody at the wall when we fill the troughs, though. They’re not bad people. They just stand there, and it’s hard to carry a full sack past them.",
        deed: ["You fed your horses while the street beside them went hungry", { soldiers: 2, bread: -3 }],
        later: "first",
      },
      {
        t: "You starved them, {a}. {c} will keep my stables now.",
        who: "c",
        mood: "afraid",
        text: "Me, Pharaoh? I’m fourteen. I know what they eat, and I know what each of them is afraid of. I don’t know how to write it down for the scribes. But I suppose that nobody read what he wrote, either.",
        deed: ["You sent away the man who’d let your horses starve", { justice: 2 }],
        later: "boy",
      },
    ],
    later: {
      both: {
        who: "b",
        mood: "calm",
        text: {
          gave: "They’re all fat, Pharaoh, on both sides of the wall. The keeper still counts out two shares every morning, and he’s so careful about it that people laugh at him. When the mare had her foal, the whole street went in to see it. My sister’s boy says that it’s partly his, because of the bread.",
          sold: "The people’s half came for a month, Pharaoh, and then it was a little less, and then it stopped. The keeper told us that you’d changed your mind. I didn’t believe him. I’ve seen the brewer’s cart again. The horses are looking well, so I expect he thought that you’d only look at those.",
          raced:
            "We’re all eating, Pharaoh. It’s made the men strong enough to stay up at night, and they went and stood in the road, forty of them, when the young gentlemen came for the horses. Nobody was hurt. The one in the leader’s cloak had to walk home, and he’d never seen that part of the city before.",
        },
        opts: [
          {
            only: ["sold"],
            t: "I didn’t change my mind. He’ll pay it back, sack by sack.",
            text: "Then I’d like to be the one who counts the sacks, Pharaoh. I can’t write, but I can make a mark on the wall for each of them, and I promise you that I won’t miss any.",
            deed: ["You made a keeper pay back what he’d stolen from a hungry street", { justice: 3 }],
          },
        ],
      },
      first: {
        who: { gave: "a", other: "b" },
        mood: "hurt",
        text: {
          gave: "The horses are strong again, Pharaoh, and I did as you told me. There were two small graves behind the wall at the end of the flood. I dug one of them. Nobody there has blamed me for it, and I wish that they would. I’d like to be sent to other work, if you can find me some.",
          sold: "Your horses are fat, Pharaoh. I’ve come to tell you that we’ve moved away from the wall, those of us who are left. It was the smell of the grain that we couldn’t bear. The keeper has built himself another room.",
          raced:
            "They fed them twice as much, Pharaoh, and the young men were delighted, because the horses ran twice as fast. The grey one fell in the dark. We ate her. I’m telling you so that you’ll hear it from us. It was the first time that we’d had meat since you came.",
        },
      },
      boy: {
        who: "c",
        mood: { gave: "hurt", other: "calm" },
        text: {
          gave: "The horses are well, Pharaoh, but there’s something that I should have said on that day. The old keeper hadn’t taken anything for himself. He’d given it to the people at the wall. I thought that you knew. He carries bricks now, and he comes on his day off to look at the mare.",
          sold: "They’re well, Pharaoh, all eleven of them. The brewer came to see me, and he was very friendly, and he offered me a pair of sandals. I said that I’d ask the horses. He hasn’t been back. I’ve had to learn to count, and it’s harder than horses are.",
          raced:
            "They’re well, Pharaoh. I moved my bed, so that it’s against the gate now. The young men came, and I told them that you’d given the horses to me to look after, and that they’d have to climb over me. One of them did. But the others were ashamed, and they pulled him back.",
        },
        opts: [
          {
            only: ["gave"],
            t: "Fetch him back. You’ll keep them together.",
            text: "I was hoping that you’d say that, Pharaoh. He knows about hooves, and I don’t. I’ll go and get him today. He’ll say that he doesn’t deserve it, but I’ll tell him that the mare isn’t eating. That isn’t true, but he’ll run.",
            deed: [
              "You gave a keeper back the place that he’d lost for feeding people",
              { mercy: 2, truth: 1 },
            ],
          },
        ],
      },
    },
  },

  // The stela of Ikhernofret, about 1860 BC: at the feast at Abydos he struck down the enemies of Osiris.
  enemies: {
    cities: [6],
    truths: ["grudge", "death", "names"],
    cast: {
      a: ["Speaks for the street that plays the enemies", { f: 1 }],
      b: ["Defends the god’s boat at the feast", { f: 0 }],
      c: ["Was struck down last year", { f: 0, young: true }],
    },
    who: "a",
    mood: "angry",
    text: "We won’t do it this year, Pharaoh. At the feast somebody has to be the enemies of Osiris, and run at his boat, and be beaten back, and it’s always our street. It was our grandfathers as well. They’re meant to be playing. But the sticks have been getting heavier, and I’ve washed the blood out of too many shirts. So he can have his feast with nobody to fight.",
    asks: [
      {
        t: "Do your men hit harder than they should, {b}?",
        who: "b",
        mood: { grudge: "angry", other: "hurt" },
        text: {
          grudge: {
            any: "It’s a battle for the god, Pharaoh, and not a dance. Perhaps some of us remember that a net was stolen, or whose goat was in whose field. If a man’s been a bad neighbour for a whole year, then I don’t see why he should be hit gently.",
            open: "Yes, Pharaoh. I’d like to say that it’s the drums. But I look for one of them. He married the girl that I’d asked, and I get one day a year when I’m allowed to hit him, and people cheer.",
          },
          death: {
            any: "One of mine did, Pharaoh. I’d told him to pull his blows. There was a man who didn’t get up when the drums stopped, and we thought that he was playing it well. The priests said that we shouldn’t speak of it, because nobody can die at the feast of Osiris.",
            guarded:
              "There’s always some bruising, my lord. Last year there was more than that. I was told by the temple what I should say about it if anybody asked me, and I find that I don’t want to say it.",
          },
          names:
            "We hardly touch them, Pharaoh. I’ve got a stick here that I use, and you can feel how light it is. I don’t think that it’s the sticks. My own boy won’t play with the children from that street. I asked him why, and he said that they’re the enemies. It isn’t even the season for it.",
        },
      },
      {
        t: "What happened to you last year, {c}?",
        who: "c",
        mood: "hurt",
        text: {
          grudge:
            "I fell down when I was supposed to, Pharaoh, and somebody stood over me and went on. I could hear him saying something about a net. I’ve never stolen a net. I think that he meant my cousin. We look alike from behind.",
          death:
            "I only broke my hand, Pharaoh. My uncle was beside me. When it was over, everybody got up and laughed and went to the beer, and I shook him, because I thought that he was teasing me. She hasn’t told you that. We were asked not to.",
          names:
            "Nothing happened to me at the feast, Pharaoh. I like the feast. It’s the day after that I don’t like, and all the others. I went to ask for work at the harbour, and they asked me which street I was from, and one of them said, “We don’t need any enemies.” They were only joking.",
        },
      },
      {
        t: "What would make you play it again, {a}?",
        who: "a",
        text: {
          grudge:
            "I’d want to choose who hits us, Pharaoh. That’s all. There are five men on that boat who’ve got something against somebody in our street, and everybody knows which five they are. If they were rowing, then they couldn’t be holding sticks.",
          death: {
            any: "Somebody could say his name, Pharaoh. My brother died there. They took him home by the back way, so that the feast wouldn’t be spoiled. If he’d been on the god’s side when he fell, then he’d have had a stone put up for him.",
            guarded:
              "I can’t think of anything, Pharaoh. I had a brother who liked to do it. He practised falling over, and he made the children laugh with it. I’d rather not go into why he isn’t here.",
          },
          names:
            "One year off, Pharaoh. I’d like my daughters to stand at the side for once, in clean dresses, and shout for the god along with everybody else. We love him too. I don’t think that people have ever thought about that.",
        },
      },
    ],
    decide: [
      {
        t: "Let the great houses play the enemies this year.",
        who: "b",
        mood: "afraid",
        text: "The great houses, Pharaoh? They’d have to run through the mud, and fall over in it. And I’d have to hit them. I’ll go and tell them. I think that I’ll tell them from outside the door.",
        deed: ["You made the great houses play the enemies of Osiris", { justice: 3, wealth: -1 }],
        later: "houses",
      },
      {
        t: "Play it once more, with sticks of reed. I’ll pay you all.",
        cost: { gold: 1 },
        who: "a",
        mood: "calm",
        text: "Reeds, Pharaoh? They’d break on the first blow, and it would look very silly. No, let them look silly. We’ll take the gold, and we’ll do it. But I’ll go along the boat first and feel every stick with my own hands.",
        deed: [
          "You paid a poor street to play the enemies, and took away the heavy sticks",
          { gods: 1, mercy: 1 },
        ],
        later: "reeds",
      },
      {
        t: "I’ll run with the enemies myself.",
        who: "a",
        mood: "afraid",
        text: "With us, Pharaoh? They won’t know what to do. You’re meant to be on the boat, beside the god. Well, you’ll need to know how to fall. You turn your shoulder in, and you keep your teeth together. I’ll show you.",
        deed: ["You ran with the enemies of Osiris, and fell in the mud with them", { mercy: 2, gods: -1 }],
        later: "ran",
      },
    ],
    later: {
      houses: {
        who: "b",
        mood: "calm",
        text: {
          grudge:
            "It was the best feast that anybody can remember, Pharaoh. The great houses ran very badly, and one of them lost a sandal, and people were weeping with laughter. The street has asked to have its part back. It turns out that they didn’t like how much we were laughing at somebody else.",
          death:
            "The great houses played it, Pharaoh, and we hit them so softly that you could hear the river. Then the woman from the street walked out in front of the boat, and she said her brother’s name. The priests looked at the ground. After a while somebody on the boat said it too, and then we all did.",
          names:
            "Her daughters stood at the side in clean dresses, Pharaoh, and they shouted until they’d got no voices left. The great houses were very stiff about it. But my boy was standing by those girls. He came home and asked me who the enemies are now, and I didn’t know what to tell him.",
        },
      },
      reeds: {
        who: { death: "a", other: "c" },
        mood: { grudge: "calm", other: "hurt" },
        text: {
          grudge:
            "They all broke, Pharaoh, just as she’d said. The one who’s got a quarrel with my cousin stood there with half a reed in his hand, and he looked so foolish that my cousin started to laugh, and then he did. They’ve gone fishing together since. I still get blamed for the net.",
          death:
            "We did it, Pharaoh, and nobody was hurt, and we’ve spent the gold on roofs. When I fell I lay there next to the place where my brother had been, and I stayed down for a bit longer than you’re meant to. They held the boat for me. I don’t think that it was in the plan.",
          names:
            "The gold came, Pharaoh, and the reeds were fine, and now they say at the harbour that we’re paid for it, so it must be what we are. I know that you meant it kindly. I’ve moved to the other end of the city. I tell people that I’m from upstream.",
        },
        opts: [
          {
            only: ["names"],
            t: "Tell them your street. I’ll give it another name.",
            text: "Could it be something to do with the boat, Pharaoh? The street of those who row for Osiris. We’d have to row then, wouldn’t we? I’d like that. I’ve never seen it from up there.",
            deed: [
              "You gave the street of the enemies a new name and a place in the god’s boat",
              { mercy: 2, gods: 1 },
            ],
          },
        ],
      },
      ran: {
        who: { grudge: "b", other: "a" },
        mood: "calm",
        text: {
          grudge:
            "I keep going back to it, Pharaoh. There was somebody in front of me with his back turned, and I’d lifted my stick, and I meant it. Then he looked round, and it was you. I haven’t slept well since. I went to see the man I’d been looking for, and I told him about it, and he gave me a drink.",
          death:
            "People still talk about it, Pharaoh. You went down in the mud beside me, and you asked me in a whisper which place had been my brother’s. The priests were shocked. But they’ve let us put up a stone for him, a small one, and it says that he fell at the feast of Osiris. It doesn’t say on which side.",
          names:
            "It’s become a great honour to be an enemy, Pharaoh, since you were one. We’ve had people from the good streets asking if there’s room. I tell them that it’s a very old part, and that it belongs to our family. I never thought I’d hear myself say that.",
        },
      },
    },
  },

  // The Kubban Stela, about 1277 BC: half of the gold-washers died of thirst on the road, until a well was dug.
  goldroad: {
    cities: [7, 8],
    truths: ["knows", "guess", "father"],
    cast: {
      a: ["Says that he knows where to dig", { f: 0, young: true }],
      b: ["Lost her husband on the dry road", { f: 1 }],
      c: ["Leads donkeys in the desert", { f: 0, old: 1 }],
    },
    who: "a",
    text: "There’s gold nine days out from here, Pharaoh, and everybody knows about it, and nobody goes, because there’s no water on the road. Half of the last crew died of thirst, and their donkeys with them. But I know a place on the sixth day where you’d only have to dig. The last man who told you that is still out there, I know. I’m asking you to listen to me all the same.",
    asks: [
      {
        t: "How do you know that there’s water, {a}?",
        who: "a",
        mood: { guess: "afraid", other: "calm" },
        text: {
          knows:
            "I went out there with goats when I was small, Pharaoh. There’s a dip in the ground, with white stones on one side, and in the mornings the wasps go down into a crack there. Wasps drink. I’ve told that to four officials, and you’re the first person who hasn’t looked at my feet.",
          guess: {
            any: "I can feel it, Pharaoh. It’s a gift, and my grandfather had it as well. I walk over the ground, and it comes up through my heels. I’d need to be paid something before we go, because I have debts here, and I wouldn’t like to leave them.",
            timid:
              "I don’t know it for certain, my lord. I’ve looked at a lot of ground, and I think that it’s likely there. I said that I knew because nobody ever sends a man who only thinks so.",
          },
          father: {
            any: "I just know, Pharaoh. The last man had worked it out, and he told me about it before he went. He was sure. He only took too few men, and nobody went after him. If somebody had gone after him, we’d have the well by now.",
            open: "I don’t, Pharaoh. My father did. He’s the last man who told you so. He said that the water was on the sixth day, and I think that he got there. I want to dig in that place, but I’d be lying if I told you that it’s only for the water.",
          },
        },
      },
      {
        t: "You lost somebody on that road, {b}. Would you try again?",
        who: "b",
        mood: "hurt",
        text: {
          knows:
            "I’d have said no, Pharaoh. But he came to see me before he came to you, and he didn’t tell me that it was safe. He asked me what my husband had been carrying, and how much of it was water. Nobody from the palace ever asked me that.",
          guess:
            "I’ve heard that speech before, Pharaoh, about the heels. It was a different man then, and it was his thumbs. My husband laughed about it at supper, and then he went, because it was three months’ grain. I’ve still got the grain jar.",
          father:
            "I know that boy, Pharaoh. His mother sets out a bowl every night, for somebody who’s been gone for two years. He’s not a liar. But I’d want you to ask him whose bones he expects to find out there, before you give him forty men.",
        },
      },
      {
        t: "What does the desert say, {c}?",
        who: "c",
        text: {
          knows:
            "It doesn’t say much, Pharaoh. But my old donkey pulls to the left on the sixth day, every time, and I’ve always beaten her for it. When he told me about the white stones, I went out and said sorry to her.",
          guess:
            "I’ve been along that road eleven times, Pharaoh, and I took him with me once, for two days. He asked me which way was north. He’s a nice lad, and he sings well. I wouldn’t follow him to a river.",
          father:
            "I was with his father as far as the fourth day, Pharaoh. I turned back, because I’d counted the skins. He gave me his ring to take home, and I’ve never had the courage to do it. It’s here. I didn’t know that the boy would be standing next to me.",
        },
      },
    ],
    decide: [
      {
        t: "Take forty men, and water enough to come back.",
        cost: { grain: 4 },
        who: "a",
        mood: "pleased",
        text: "Enough to come back, Pharaoh? They’ve never said that part before. I’ll load it myself. For every skin that we take to drink, I’ll bury another one on the way, and we’ll mark the places.",
        deed: ["You sent men to dig for water on the road to the gold", { bread: 1, wealth: 1 }],
        later: "dig",
      },
      {
        t: "Go with {c} and two donkeys, and look first.",
        who: "c",
        mood: "calm",
        text: "Three of us, if you count me, and two who’ve got sense. We’ll leave tonight, Pharaoh, while it’s cool. If I say that we turn round, then we turn round, and I’d like him to hear you say so.",
        deed: ["You sent a careful old man ahead to look for the water", { truth: 2 }],
        later: "look",
      },
      {
        t: "That road is closed. No gold is worth it.",
        who: "b",
        mood: "calm",
        text: "Thank you, Pharaoh. I’ve waited for a long time to hear somebody say that. I only wish that it had been said while there were still people who needed to hear it. I’ll go and tell the others. There are thirty-one of us.",
        deed: [
          "You closed the dry road to the gold, because of the men who’d died on it",
          { mercy: 3, wealth: -1 },
        ],
        later: "closed",
      },
    ],
    later: {
      dig: {
        who: { guess: "c", other: "a" },
        mood: { guess: "hurt", other: "calm" },
        text: {
          knows:
            "It’s sweet, Pharaoh! We went down twelve cubits, and on the ninth day the man at the bottom started to shout, and we thought that it had fallen in on him. He was standing in it. We’ve built a wall round it. The donkeys got there before us in the end, all of them, by themselves.",
          guess:
            "We dug in four places, Pharaoh. In the fifth he stopped singing. I had them all turn round then, because you’d given us the water to do it with, and that’s why I can tell you that thirty-eight came home. He was one of the two who didn’t. He’d gone back for his shovel.",
          father:
            "My father was there, Pharaoh. He was sitting against a rock, and he’d dug down eleven cubits by himself. We buried him, and then we went on in his hole, and the water came up at twelve. I don’t know how to think about that. The men have named the well after him.",
        },
        opts: [
          {
            only: ["father"],
            t: "Then his name will be carved there, in stone.",
            text: "He’d have been embarrassed, Pharaoh, and very pleased. Could it say that he was right? You needn’t put any more than that. My mother’s stopped putting the bowl out.",
            deed: [
              "You had the name of a lost man carved beside the well that he’d nearly dug",
              { kin: 2, truth: 1 },
            ],
          },
        ],
      },
      look: {
        who: "c",
        mood: { guess: "calm", other: "pleased" },
        text: {
          knows:
            "There’s water, Pharaoh. We only had our hands and one shovel, but we got down to where the sand is wet. You can squeeze it in a cloth and drink it. It’ll want a proper crew. I’ve told him that he can walk in front now.",
          guess:
            "There’s nothing there, Pharaoh. On the third day he told me that he couldn’t feel anything in his heels, and that he never had. I said that I knew. He cried a bit, and then he was better company. He’s working for me now. He’s good with the donkeys, because he sings to them.",
          father:
            "We found him, Pharaoh, by the hole that he’d been digging. I gave the boy the ring there, and I told him how I’d turned round. He didn’t speak to me for a day. Then he asked me what his father had talked about on the road. The sand’s damp there, by the way. He was nearly right.",
        },
      },
      closed: {
        who: "b",
        mood: { knows: "hurt", other: "calm" },
        text: {
          knows:
            "He went by himself, Pharaoh, that young man, and he came back. He brought me water from the desert in a little jar, to show me that he hadn’t been lying. I’ve got it on the shelf. I was so sure that I was right to be glad. If they’d dug there two years ago, my husband would have drunk from it.",
          guess:
            "It’s been quiet, Pharaoh, and that’s what we wanted. The young man with the heels has gone to Memphis, and I hear he’s finding lost cats there. We’ve put a stone at the start of the road with the thirty-one names on it. People leave water in front of it, in cups.",
          father:
            "I went to see that boy’s mother, Pharaoh, after you’d closed the road. I told her that nobody would be coming back along it now, hers or mine. I thought that she’d hate me for it. She took the bowl in from the step, and then she put it down in front of me, and we ate.",
        },
        opts: [
          {
            only: ["knows"],
            t: "Then open the road, and dig where he says.",
            cost: { grain: 2 },
            text: "I’ll tell him, Pharaoh. I’ll walk out with them as far as the first night, I think. I’d like to see them all fill their skins. I’d like to count them, and to have somebody listen to me when I tell them that it isn’t enough.",
            deed: ["You changed your mind and had a well dug on the dry road", { truth: 2, mercy: 1 }],
          },
        ],
      },
    },
  },

  // The Dream Book, about 1220 BC: looking out of a window is good, and seeing your own bed on fire is bad.
  dream: {
    truths: ["bought", "guilt", "sight"],
    cast: {
      a: ["Judge who hasn’t sat for a month", { f: 0, old: 1 }],
      b: ["Reader of dreams", { f: 1 }],
      c: ["Has waited a month for her case", { f: 1, young: true }],
    },
    who: "c",
    mood: "angry",
    text: "The judge here hasn’t heard a single case for a month, Pharaoh, because he had a dream. The reader of dreams looked it up in her book, and she told him to wait until the bad days have gone by. There are sixty of us sitting on his steps. My uncle’s in my house, and he says that it’s his, and I can’t get him out until a judge says so.",
    asks: [
      {
        t: "What did you dream, {a}?",
        who: "a",
        mood: { bought: "afraid", other: "hurt" },
        text: {
          bought:
            "I was looking out of a window, Pharaoh, and there was a green field, and I felt very well. I told the reader about it only because it was so pleasant. She went quite pale. She says that it’s one of the worst there is. I’d never have known.",
          guilt: {
            any: "My bed was on fire, Pharaoh, and there was a man sitting on the end of it, and he didn’t mind the fire at all. I knew him. I sent him to the quarries in the year of the low flood. He asked me if I was sure. That’s all that he ever says.",
            guarded:
              "It was only a dream about a fire, my lord. The reader has it all written down. There was somebody in it. I’d rather not say who, because I’ve only just begun to wonder about him when I’m awake.",
          },
          sight: {
            any: "I don’t remember it very well, Pharaoh. There was a fire, or perhaps it was a flood. Whatever it was, the reader says that I should keep out of the court until the new moon, and I thought it best to listen to her.",
            open: "There wasn’t any dream, Pharaoh. I can’t see the papers any more. It’s been getting darker since the harvest. I read a woman’s case out wrong, and I was the only one there who didn’t know it. I needed a reason to stay at home.",
          },
        },
      },
      {
        t: "What does your book say about it, {b}?",
        who: "b",
        mood: { bought: "afraid", other: "calm" },
        text: {
          bought: {
            any: "It’s a very old book, Pharaoh, and it isn’t easy to read. A window can mean several things. For a judge it’s bad. I’d show you the line, but the papyrus is so thin there that I don’t like to unroll it.",
            timid:
              "It says that a window’s good, my lord. It’s in the good column. A man with a house came to see me, and he said that he only needed one month without a judge, and he put three rings on my table. I’ve still got them. I haven’t dared to wear them.",
          },
          guilt:
            "A bed on fire is bad, Pharaoh. It’s written in red. I’ve told him what it says there, and I’ve told him to put bread and herbs and beer on his face, as the book tells you to. But I also told him to go and find out what became of the man at the quarry. He hasn’t mentioned that to you, has he?",
          sight:
            "He asked me to say that it was bad, Pharaoh, whatever he told me. He’s been kind to my family. So I looked for a bad one, and I read it to him, and he thanked me, and then he walked into my door. I’m not a doctor. But I didn’t need the book for that one.",
        },
      },
      {
        t: "Who is glad that the court is shut, {c}?",
        who: "c",
        text: {
          bought:
            "My uncle is, Pharaoh. He’s having the roof done. He told me that he hoped the judge would get plenty of sleep. I thought that it was an odd thing to say, because I hadn’t told him why the court was shut, and nobody else had either.",
          guilt:
            "Nobody that I know of, Pharaoh. My uncle’s as angry as I am, because he thinks that he’d win. People here like the judge. They say that he’s only ever been wrong once, and that he’s the only one who still talks about it.",
          sight:
            "I don’t think that anybody is, Pharaoh. I took him some figs, to see if I could make him feel sorry for me. He thanked me by my mother’s name, and she’s been dead since the spring. I thought that he was being cruel. He isn’t a cruel man, though.",
        },
      },
    ],
    decide: [
      {
        t: "Open your court tomorrow, {a}, whatever you dreamed.",
        who: "a",
        mood: "afraid",
        text: "Tomorrow, Pharaoh? Yes. If you order it, then it isn’t my doing, and I suppose that the dream will have to take it up with you. I’ll have the steps swept. They’ve been living on them.",
        deed: ["You ordered a judge back to his court in spite of a bad dream", { justice: 2, gods: -1 }],
        later: "open",
      },
      {
        t: "Give me the book, {b}. I’ll read the dreams here.",
        who: "b",
        mood: { bought: "afraid", other: "calm" },
        text: "It was my grandmother’s, Pharaoh. You’ll find that the good ones are on the one side, and the bad ones are on the other, and that nearly everybody comes to me with something that isn’t in it. But it’s yours, if you want it.",
        deed: ["You took the book of dreams away from its reader", { justice: 1, gods: -2 }],
        later: "book",
      },
      {
        t: "Rest, {a}. I’ll hear the sixty cases myself.",
        who: "c",
        mood: "pleased",
        text: "All sixty of us, Pharaoh? Then I’d better tell you that one of them’s about a duck, and that he’s been practising it on us for a month. I’ll put them in order for you. I won’t put myself first. Well, I’ll be third.",
        deed: ["You sat on a judge’s steps and heard sixty cases yourself", { justice: 3 }],
        later: "sixty",
      },
    ],
    later: {
      open: {
        who: { bought: "c", other: "a" },
        mood: { sight: "hurt", other: "calm" },
        text: {
          bought:
            "I’ve got my house back, Pharaoh, and it has a new roof. My uncle went to the reader of dreams afterwards, and he shouted at her in the street, and he asked for his three rings. He did it in front of about forty people. She’s left the city. The judge says that he’s dreaming about the window again.",
          guilt:
            "I opened the court, Pharaoh, and the first thing that I did was to send to the quarries. He was still alive. I’d been wrong about him. He’s come home, and he sat at the back while I read it out. I asked him if he wanted to say anything, and he asked me if I was sure. I’ve slept since then.",
          sight:
            "I did as I was told, Pharaoh. I sat, and I gave the young woman’s house to her uncle, because I couldn’t read the paper that she’d handed to me, and I was ashamed to say so. She told me that it was signed. I held it up to the light. It was only then that everybody understood.",
        },
        opts: [
          {
            only: ["sight"],
            t: "Give her the house. She can be your eyes from now on.",
            text: "She reads very well, Pharaoh, and rather fast. I’d have asked her, but I didn’t think that she’d ever want to stand in that room with me again. If I can hear what’s written, then I can still judge it. I’m sure about that much.",
            deed: [
              "You put a wrong judgement right, and gave a blind judge somebody to read to him",
              { justice: 2, mercy: 2 },
            ],
          },
        ],
      },
      book: {
        who: "b",
        mood: { bought: "afraid", other: "calm" },
        text: {
          bought:
            "I wanted to tell you before somebody else did, Pharaoh. I was paid to say that the window was bad. You’ll have seen it by now, in the good column. I’ve given back the rings. People still come and tell me their dreams, and now I just ask them what they think. They’re usually right.",
          guilt:
            "They still come, Pharaoh, and I tell them what I remember of it. The judge came too. He said that he’d gone to the quarries, and that the man was dead, and that he’s paying the family now. He asked me what the book says about that. I said that you had it. But I don’t think that it’s in there.",
          sight:
            "I’m managing without it, Pharaoh. I know most of it by heart. The judge gave up his chair, and he told them why, and they gave him a feast. He comes and sits with me in the afternoons. He’s started to have real dreams, and he sees everything in them, right down to the leaves.",
        },
        opts: [
          {
            only: ["guilt", "sight"],
            t: "Then you should have your grandmother’s book back.",
            text: "Thank you, Pharaoh. Did you look yourself up in it? Everybody does. I won’t ask you what you found. But if it was in red, then you put bread and herbs on your face, and some beer, and you tell somebody about it.",
            deed: ["You gave a reader of dreams her book back", { mercy: 1, gods: 2 }],
          },
        ],
      },
      sixty: {
        who: "c",
        mood: "calm",
        text: {
          bought:
            "I’m still in my house, Pharaoh. I’ve found out about the dream since then. My uncle had paid the reader to make it a bad one. If you hadn’t sat down on those steps, he’d have been through the whole house by the new moon. The judge was so angry when he heard it that he’s sat every day since, even on the feasts.",
          guilt:
            "People still tell each other who was heard before whom, Pharaoh. The man with the duck has had a little one carved over his door. The judge used the time to go to the quarries, and he brought somebody home with him, a very thin man. They don’t say much. They play senet on the steps where we used to sit.",
          sight:
            "The judge came and sat behind you on the second day, Pharaoh. I don’t know if you noticed. He listened to all of it with his eyes shut. Then he told me that he could have judged every one of them, if somebody had read them out to him. So I read them to him now. I’m paid for it, and I’m learning the law.",
        },
      },
    },
  },

  // Setne and the book of Thoth, about 250 BC: a prince and a dead man play a board game for a magic book.
  boardgame: {
    cities: [1, 4, 6],
    truths: ["robbed", "hermit", "own"],
    cast: {
      a: ["Came home from the tombs with a gold ring", { f: 1, young: true }],
      b: ["Her mother", { f: 1 }],
      c: ["Medjay who watches the tombs", { f: 0 }],
    },
    who: "b",
    mood: "afraid",
    text: "My daughter was out among the tombs last night, Pharaoh, and she came home with this. It’s a man’s ring, and it’s old, and it’s gold. I asked her where she’d got it. She says that she won it, and she won’t tell me who from. She sat down in front of the senet board, and she’s been looking at it ever since. We’re not thieves. I brought it here before I could start to think about what it’s worth.",
    asks: [
      {
        t: "Who did you play against, {a}?",
        who: "a",
        mood: { robbed: "afraid", other: "calm" },
        text: {
          robbed: {
            any: "Nobody, Pharaoh. I said it because it sounded better. There’s a tomb with its door broken in, and a board was lying there with the pieces still on it. It was his turn. I moved for him, and then I moved for me, and I won, and the ring was just there on the floor.",
            timid:
              "I’m not allowed to say, my lord. There were men there, with a lamp and a rope. I hid behind a senet board that somebody had thrown out. They dropped the ring, and they said what they’d do to anybody who’d seen them. I haven’t told my mother.",
          },
          hermit: {
            any: "The dead man, Pharaoh. He lives in the third tomb along. He’s got a beard, and he’s very polite, and he cheats. He said that he hadn’t played with anybody for eleven years. He bet the ring, and I bet my sandals.",
            guarded:
              "I promised that I wouldn’t tell, Pharaoh. He said that if people knew about him, he’d have to stop being dead. I’ve probably said too much now.",
          },
          own: "My father, Pharaoh. We always used to play on the night of the new moon. He was winning when he got ill, and we never finished it. So I took the board up there, and I played both sides, properly. I didn’t let him lose. It’s his ring. He’d said that it was for whoever won.",
        },
      },
      {
        t: "Do you know the ring, {b}?",
        who: "b",
        mood: { own: "hurt", other: "calm" },
        text: {
          robbed:
            "No, Pharaoh. There’s a name inside it, but I can’t read. The goldsmith at the corner looked at it for me, and he went very quiet, and he asked if there was any more where that came from. I didn’t like the way he asked it. That’s when I came to you.",
          hermit:
            "I’ve seen it before, Pharaoh, and it’s been bothering me. There was a clerk in our street who wore one like that. He walked out one evening, when I was newly married, and they never found him. His wife had a stone put up. She brings bread to it every feast.",
          own: "I put that ring on his finger myself, Pharaoh, before they closed the door. I didn’t recognise it when she held it out to me, or I told myself that I didn’t. If she’s got it, then the door’s open. I don’t want to think about how she got it off him.",
        },
      },
      {
        t: "What have you seen up there, {c}?",
        who: "c",
        text: {
          robbed:
            "There’s a rope mark on the edge of the cliff, Pharaoh, and it’s new. I was meant to have two men with me, and I’ve been alone since the harvest. If the girl was up there last night, then she was much nearer to them than I was.",
          hermit: {
            any: "It’s haunted, Pharaoh. The other men won’t go near the third tomb. There’s a light in it, and somebody laughs. I leave some bread there in the evenings, out of respect. It’s always gone, and once there was a note to say that it had been a bit dry.",
            guarded:
              "Nothing that does any harm, my lord. I walk past the third tomb, and I make plenty of noise first. I’ve been there for nine years. Nobody has ever asked me about it before.",
          },
          own: "I saw her go in, Pharaoh, and I should have stopped her. It’s a poor man’s tomb, and the door’s only stacked bricks. She took them down one by one, and she put them all back afterwards. I sat outside to keep the jackals away. She was talking the whole time.",
        },
      },
    ],
    decide: [
      {
        t: "It goes back tonight. I’ll walk up there with you.",
        who: "a",
        mood: "calm",
        text: "With me, Pharaoh? You’ll need a stick, because of the loose stones, and you can’t talk on the last part. I’ll carry the ring. I think that it ought to be me who gives it to him.",
        deed: ["You walked up to the tombs at night with a girl, to give back a ring", { kin: 2, gods: 1 }],
        later: "walk",
      },
      {
        t: "The Medjay will take it back. She stays at home.",
        who: "c",
        mood: "calm",
        text: "I’ll see to it, Pharaoh. I’ll put it where it belongs, and I’ll close up whatever’s open. She’s looking at me as if I were the one who’d taken something. Well, I’ve got daughters.",
        deed: ["You had the Medjay put back what a girl had taken from a tomb", { gods: 2, kin: -1 }],
        later: "medjay",
      },
      {
        t: "Set out the board, {a}. I’ll play you for it.",
        who: "a",
        mood: "pleased",
        text: "You’ll lose, Pharaoh. I’m not being rude, I only think that somebody should tell you. If I win, then I take it back up there by myself. If you win, then you have to go. You can be the dark ones. He always was.",
        deed: ["You played senet with a girl for a dead man’s ring", { kin: 2, justice: -1 }],
        later: "played",
      },
    ],
    later: {
      walk: {
        who: { robbed: "c", other: "a" },
        mood: "calm",
        text: {
          robbed:
            "We’ve got them, Pharaoh, all three. When they saw your lamp on the path that night, they left their rope behind, and it had a boatman’s knot in it. The goldsmith was the fourth. The girl showed me the hole that she’d been hiding in. I couldn’t have got my arm in there.",
          hermit:
            "He came home, Pharaoh! You asked him if he’d finished being dead, and he said that he’d think about it. He thought about it for two months. His wife hit him with a loaf, and then she gave it to him. I still play with him, but it’s in the kitchen now, and he cheats more, because of the light.",
          own: "I finished the bricks, Pharaoh, after you’d gone down. Mother came with me at the next new moon. She doesn’t know how to play, so I moved the pieces for him, and she told me what he’d have said. She’s very good at it. I’d forgotten that he used to hum.",
        },
      },
      medjay: {
        who: { own: "b", other: "c" },
        mood: "hurt",
        text: {
          robbed:
            "I put it back, Pharaoh, and I closed the door, and a month later they opened it again. This time they took everything, and they left nothing to put back. If I’d listened to the girl, I’d have known that there were four of them. She’d told her mother that she had something to say to me. I’d said that it could wait.",
          hermit:
            "I put the ring in the third tomb, Pharaoh, and I told the dead man that the girl wouldn’t be coming any more. I shouldn’t have known that he was there, but I did, and now you know it as well. The light’s gone out since. I still leave the bread. It isn’t being eaten.",
          own: "He did it very decently, Pharaoh. He used good mortar, and it’ll never come open again. But she doesn’t play any more. The board’s on the shelf, with the pieces where they were. She told me that it had been his turn.",
        },
        opts: [
          {
            only: ["hermit"],
            t: "Then go in, and look. Take the girl’s mother.",
            text: "I went as far as the door last night, Pharaoh, and I called out. Somebody coughed. I’ll take her mother, and some soup. She used to live in the same street, so perhaps he’ll come out if it’s somebody who remembers him.",
            deed: ["You sent somebody to look for a man who’d been living among the dead", { mercy: 3 }],
          },
          {
            only: ["own"],
            t: "Bring the board to me. I’ll take his turn.",
            text: "You, Pharaoh? She’ll say that you’re sitting on the wrong side. He always had his back to the door. If you can bear it when somebody of her age beats you, then come. I’ll put the lamp out for you.",
            deed: ["You sat down to finish a game that a dead man had begun", { kin: 3 }],
          },
        ],
      },
      played: {
        who: "a",
        mood: { robbed: "afraid", other: "calm" },
        text: {
          robbed:
            "I won, Pharaoh, and so I had to go by myself. The men were there again. I ran, and I dropped the ring, and I’ve got a mark on my arm where one of them caught me. The Medjay heard me shout. He got two of them. My mother says that you shouldn’t have let me win. I told her that you didn’t let me.",
          hermit:
            "I took it back, Pharaoh, and I told him that I’d beaten you. He laughed so much that he had to sit down. Then he asked me what you’re like, and what the price of bread is, and if there’s still a sycamore by the well. He’s been asking about something every night. I think that he’s getting ready.",
          own: "I put it back on his finger, Pharaoh, and I told him that I’d won against you, and how you’d thrown a five when you needed a one. I haven’t been up there since. It isn’t that I don’t want to. I think that we’d finished.",
        },
      },
    },
  },

  // Visitors’ writing on Djoser’s monuments, about 1250 BC: two brothers came for a walk and wrote that they had.
  names: {
    cities: [1],
    truths: ["brother", "proud", "sold"],
    cast: {
      a: ["Young scribe with ink on his hands", { f: 0, young: true }],
      b: ["Sweeps the old monuments", { f: 1, old: 1 }],
      c: ["Takes visitors up the hill", { f: 0 }],
    },
    who: "b",
    mood: "angry",
    text: "Somebody’s written on Djoser’s wall, Pharaoh. I’ve swept that court for thirty years, and this morning there was fresh ink there. “I was here, and it was beautiful.” He’s put his name as well, so he was easy to find. It’s right beside a very old one, where a scribe says that he came for a walk with his brother. I’ve always been fond of that one.",
    asks: [
      {
        t: "Why did you write on it, {a}?",
        who: "a",
        mood: { proud: "calm", other: "hurt" },
        text: {
          brother: {
            any: "I didn’t only write my own, Pharaoh. If you look underneath, there’s another name. My brother can’t walk now, and he’d always wanted to see it. When I read the old one, about the two brothers, I thought that he could have been there too, if somebody wrote that he was.",
            guarded:
              "I liked the wall, my lord. I know that it was wrong, and I’ll clean it. But I’d ask you to leave the second name for as long as you can. I don’t want to talk about him.",
          },
          proud: {
            any: "Because I was there, Pharaoh. I’ll copy out other people’s letters for the whole of my life, and nobody will ever know that I did it. That wall has lasted for more than a thousand years. I thought that for once I’d write something on a thing that’s going to stay.",
            timid:
              "I don’t know, my lord. It was so quiet, and I had my pens with me. I’d written it before I’d thought about it. I tried to rub it off with my sleeve, and it only got bigger.",
          },
          sold: "I paid for it, Pharaoh. It’s two loaves for the ink and a loaf for the place, and he holds the lamp for you. I thought that it was allowed. He showed me where there was still some room, and he told me that the best places go quickly.",
        },
      },
      {
        t: "You keep that court, {b}. What does it matter?",
        who: "b",
        text: {
          brother:
            "It’s Djoser’s, Pharaoh, and it isn’t ours to write on. That’s what I shouted at him. Then he started to clean it, and he did the top name first, and when he got to the second one he stopped. I told him to leave it until you’d come. I couldn’t have said why.",
          proud:
            "It matters to me, Pharaoh. I know each of those stones. The old names were wrong too, once, and I expect that somebody with a broom was furious about it. I’ve thought about that. But they were good writers, and this boy can’t spell “beautiful”.",
          sold: "There were four of them last month, Pharaoh, and nine this month, and they’re all in the same black ink, in a neat line. I thought at first that it was a class from the school. Then I noticed that they’d been put exactly where I don’t sweep on a market day. Somebody knows my week.",
        },
      },
      {
        t: "You brought him up there, {c}. Did you see it?",
        who: "c",
        mood: { sold: "afraid", other: "calm" },
        text: {
          brother:
            "I saw him stand there for a long time, Pharaoh, and move his lips. He asked me how many steps there were, and which way the light came in, and what it smelled of. I thought that he was writing a book. He told me that it was so that he could tell it to somebody properly.",
          proud:
            "I turned my back for a moment, Pharaoh, and there he was, up on a stone, with his tongue between his teeth. I’ve brought hundreds of people up there. They all go quiet, and then they all want to touch something. I tell them to breathe in instead. Mostly that works.",
          sold: {
            any: "I must have been looking the other way, Pharaoh. There are a lot of people to keep an eye on. I can’t think where he’d have got the ink. If anybody’s been telling visitors that it’s allowed, I’d like to know who that is.",
            open: "Yes, Pharaoh, and I held the lamp. I’ve got five children, and they only pay me to walk up the hill and down again. Nobody buys a walk. But they’ll pay anything so as not to be forgotten.",
          },
        },
      },
    ],
    decide: [
      {
        t: "Wash it off, {a}, with your own hands.",
        who: "a",
        mood: "hurt",
        text: "Yes, Pharaoh. I’ll need soft cloth and some water, and she’ll have to show me how, so that I don’t hurt the stone. She says that she’ll stand there while I do it. I’d expected that.",
        deed: ["You had a young scribe wash his name off an old wall", { truth: 1, justice: 1 }],
        later: "washed",
      },
      {
        t: "Leave it. He came, and he found it beautiful.",
        who: "b",
        mood: "hurt",
        text: "As you wish, Pharaoh. I’ll sweep round it. But you’ll have told everybody with a pen that they may, you know. I’ve only got the one broom.",
        deed: ["You let a young scribe’s name stay on Djoser’s wall", { mercy: 2, gods: -1 }],
        later: "stays",
      },
      {
        t: "Build a new wall at the gate, for anybody’s name.",
        cost: { stone: 1 },
        who: "c",
        mood: "pleased",
        text: "A wall that’s only for that, Pharaoh? They’ll come from Thebes for it. I can tell them that Djoser has his, and this one’s for the rest of us. I’ll need a ladder. People always want to be higher up than somebody else.",
        deed: ["You built a wall where anybody could write that they had been there", { kin: 1, truth: 1 }],
        later: "wall",
      },
    ],
    later: {
      washed: {
        who: "b",
        mood: { brother: "hurt", other: "calm" },
        text: {
          brother:
            "He washed off his own name, Pharaoh, and then he asked me to do the other, because he couldn’t. I said that I would. I’ve been meaning to tell you that I didn’t. It’s very small, and it’s low down, and I’ve told my broom not to see it. His brother died at the new moon.",
          proud:
            "It took him four days, Pharaoh, and by the end of it he knew that wall as well as I do. He’s come back every week since then. He’s copying all the old names, so that they won’t be lost when the ink goes. He asked if he could put his own at the end of the copy. I said that he could, if he spelled it properly.",
          sold: "He washed it off, Pharaoh, and while he was doing it two more people came up the hill with their loaves, and asked him if that place was free now. The guide has gone. He went to Saqqara’s other side, I hear, and he’s selling the shade there.",
        },
        opts: [
          {
            only: ["brother"],
            t: "Then I haven’t seen it either.",
            text: "Thank you, Pharaoh. I thought that you might say that. He came up with me last week, and he sat down on the ground beside it, and he told it about the steps, and the light, and what it smells of there.",
            deed: ["You let a dead boy’s name stay hidden on an old wall", { mercy: 2, kin: 1 }],
          },
        ],
      },
      stays: {
        who: { brother: "a", other: "b" },
        mood: { brother: "calm", other: "angry" },
        text: {
          brother:
            "My brother saw it, Pharaoh. When I told him that you’d let it stay, he said that he wanted to check my spelling. Four of us carried him up there on a door. He found a mistake, and he put it right with his own hand. So now he really was there, and what I wrote is true.",
          proud:
            "There are a hundred and six now, Pharaoh. Some of them are quite rude. One of them has corrected the boy’s spelling, and somebody else has corrected that one. The boy comes and helps me to scrub on feast days. He says that his looked better when it was alone.",
          sold: "There’s no more room on that wall, Pharaoh, so he’s started on the next one. He tells them that you’ve given your blessing. He’s even got a price for writing over somebody. Last week it was the two brothers. I got there in time, but only because it was raining.",
        },
        opts: [
          {
            only: ["sold", "proud"],
            t: "It stops now. The Medjay will watch that court with you.",
            text: "I’d like that, Pharaoh. I’m getting too old to shout. Could he be somebody who likes sweeping? I don’t mean to be ungrateful. But if he’s going to stand there all day, he may as well hold something.",
            deed: ["You put a Medjay beside an old woman, to guard Djoser’s walls", { justice: 2, gods: 1 }],
          },
        ],
      },
      wall: {
        who: { brother: "a", other: "c" },
        mood: "calm",
        text: {
          brother:
            "I wrote his name on the new wall, Pharaoh, quite near the top. People have started to do that. It isn’t mostly the ones who’ve been there who are written on it. It’s mothers, and babies, and somebody’s dog. I read him the new ones every evening. He says that he’s in very good company.",
          proud:
            "It’s nearly full, Pharaoh. The young scribe sits beside it with his pens, and he writes for the people who can’t. He does forty names in a day, and he doesn’t copy letters any more. He told me that he’s never got round to putting up his own. He’s waiting for a good place.",
          sold: "They’ve been very good for me, Pharaoh, your wall and your gate. I don’t take loaves for the ink now, since it’s free. I only take them for the ladder. The old woman checks my bag for pens when I go in. She found one last week, and I truly don’t know how it had got there.",
        },
      },
    },
  },

  // Taharqa’s running stela, about 685 BC: soldiers raced by night from Memphis to the Fayum and back.
  race: {
    cities: [1],
    truths: ["hurt", "bet", "scared"],
    cast: {
      a: ["Fastest runner of the company", { f: 0 }],
      b: ["Officer of the runners", { f: 0 }],
      c: ["Water-carrier’s son", { f: 0, young: true }],
    },
    who: "b",
    text: "My men run every day, Pharaoh, and they’ve asked if you’d let them race while you’re here. They’d go from Memphis to the Fayum and back again, and they’d do it at night, because of the heat. It’s two days’ walk each way for anybody else. The whole city has already bet on our best man. And there’s a boy here who carries the water, and he says that he wants to run too. I’ve told him that it’s for soldiers.",
    asks: [
      {
        t: "Are you ready to win it, {a}?",
        who: "a",
        mood: { bet: "afraid", other: "hurt" },
        text: {
          hurt: {
            any: "I’m always ready, Pharaoh. It’s nothing, I’m only standing like this because I’ve been running already. My foot’s warm. You’d be warm too. They’ve got my name on the walls down there, you know, and my mother has bet her bed.",
            timid:
              "There’s something wrong in my foot, my lord. It clicked, about nine days ago, and it hasn’t stopped hurting since. I’ve bound it up tight. Please don’t tell the officer, because he’s told everybody about me.",
          },
          bet: {
            any: "Whatever happens, Pharaoh, I’ll have run as well as I could on that night. That’s all that anybody can promise you. The road’s very dark, and a man can put his foot down wrong. I’d hate it if people thought any less of me.",
            open: "I’m not going to win it, Pharaoh. I’ve been told not to. My officer has bet against me, and he wrote down my brother’s name for the front line, and he said that he could always cross it out again afterwards.",
          },
          scared:
            "I can run it, Pharaoh. I’ve won it twice. But last time there was a man behind me, a friend of mine, and he called out to me to wait for him. I thought that he was playing a trick, so I ran faster. They found him in the morning. I hear him now, whenever I’m in front.",
        },
      },
      {
        t: "Why do you want this race, {b}?",
        who: "b",
        text: {
          hurt: "Because of him, Pharaoh. You’ve never seen anything like it. I was a runner too, and I was never half as good. He’s been a bit slow in the mornings this week. I expect that he’s saving himself. He’d tell me if there was anything wrong.",
          bet: "It’s for the men, Pharaoh. It’s good for them. I’ve no interest in who comes in first. I may have put down a little something, as everybody has. If you want my advice, I wouldn’t bet on the favourite, but I couldn’t tell you why.",
          scared:
            "A man died last time, Pharaoh. They won’t talk about it, but none of them has run properly since then. I thought that if you were there, and there were lamps on the road, they might get over it. Perhaps it’s me who needs to get over it. I was the one who said that they could go.",
        },
      },
      {
        t: "And why should I let you run, {c}?",
        who: "c",
        text: {
          hurt: "I already do, Pharaoh. I run beside them every day with the water, and I have to get there before they do, or it’s no use to them. I’ve got two full skins on my back when I do it. And he isn’t well, whatever he’s told you. He’s stopped drinking when I’m looking at his foot.",
          bet: "Because nobody’s told me to lose, Pharaoh. I carry water into the officer’s tent, and people talk in front of me as if I were the jar. I don’t want to get anybody into trouble. I just think that there should be one person in it who’s really trying.",
          scared:
            "I know the road, Pharaoh. I’m the one who found him, that friend of his. I was bringing the water up in the morning. I thought that if I ran at the back, with the skins, then nobody would have to call out and not be heard. I don’t need to be in the race for that. But I’d like to be.",
        },
      },
    ],
    decide: [
      {
        t: "Run, all of you, and the boy too. I’ll ride alongside.",
        who: "c",
        mood: "pleased",
        text: "Me too, Pharaoh? I’ll have to tell my father that he’s carrying the water himself tonight. If you’re riding, could you go near the back sometimes? Everybody always looks at the front.",
        deed: [
          "You rode through the night beside your runners, and let a water-carrier’s son run with them",
          { soldiers: 2, kin: 1 },
        ],
        later: "ride",
      },
      {
        t: "Everybody runs but {a}. He’ll sit with me and watch.",
        who: "a",
        mood: { hurt: "angry", other: "calm" },
        text: "Sit, Pharaoh, in front of all those people? They’ll say that I was afraid, or that I’d been paid. Well, let them say it. I don’t know how one watches a race. I’ve only ever seen the road.",
        deed: ["You kept the best runner out of the race, against his will", { mercy: 2, soldiers: -1 }],
        later: "sat",
      },
      {
        t: "No race. But the feast and the prizes are for all of you.",
        cost: { wine: 1, grain: 1 },
        who: "b",
        mood: "calm",
        text: "Prizes for not running, Pharaoh? I’ll have to think how to explain that to them. They’ll eat the feast, I can promise you that. But I don’t think they’ll look at each other very much while they’re doing it.",
        deed: ["You gave your runners a feast in place of a race", { bread: 1, soldiers: -1 }],
        later: "feast",
      },
    ],
    later: {
      ride: {
        who: { hurt: "a", bet: "c", scared: "a" },
        mood: { hurt: "hurt", other: "calm" },
        text: {
          hurt: "I won it, Pharaoh, and you saw me do it. You didn’t see my foot afterwards. The bone had been cracked the whole time, and now it’s set crooked, and I won’t run again. They still buy me beer. I teach the water boy in the mornings. He’s faster than I was, and I haven’t made up my mind how I feel about it.",
          bet: "I came in third, Pharaoh! He was meant to lose, and I think that you know that by now. But you were riding next to him in the dark, and you never said a word, and somewhere after the Fayum he just started to run. The officer lost his house. He crossed the brother’s name out himself, in front of everybody.",
          scared:
            "Somebody called out behind me, Pharaoh, on the way back, and I stopped. It was only the boy, and he wanted to know if I needed water. We went on together after that, and four men passed us. I’ve never come in fifth before. I slept that night, and I’ve slept ever since.",
        },
        opts: [
          {
            only: ["hurt"],
            t: "Then you’ll train all my runners, for as long as you like.",
            text: "I’d thought that you’d forget about me, Pharaoh, once I’d stopped winning. People do, and I would have. The first thing that I’ll teach them is to say so when something hurts. I’ll take my sandal off and show them.",
            deed: [
              "You made a runner who’d been ruined by the race the teacher of the others",
              { soldiers: 2, mercy: 1 },
            ],
          },
        ],
      },
      sat: {
        who: "a",
        mood: "calm",
        text: {
          hurt: "I was so angry with you that night, Pharaoh, that I could hardly see the road. The doctor says that if I’d run on that foot, it would have broken right through. I ran yesterday, only as far as the canal. The boy held my sandals. He’d come in second in the race, and he told me that I’d have beaten him. He’s a bad liar.",
          bet: "You didn’t know it, Pharaoh, or perhaps you did, but you got me out of something that night. If I wasn’t in the race, then I couldn’t lose it for anybody. The officer came looking for me afterwards. I told him that he’d have to take it up with you. My brother’s home. He grows onions, badly.",
          scared:
            "I’d never seen them come in, Pharaoh. When you’re the first, you never do. You only see an empty road. They came round the bend in the dark, holding on to each other, and the last two were singing. I told you about my friend then. I hadn’t told anybody else that I’d heard him.",
        },
      },
      feast: {
        who: "b",
        mood: { bet: "angry", other: "calm" },
        text: {
          hurt: "They were disappointed, Pharaoh, and then the best of them fell over on the way to get more bread. We looked at his foot. He’d been hiding it from me for nine days. I’ve been their officer for six years, and I’d thought that they told me things. I ask them every morning now, and I look at how they’re standing.",
          bet: "The men ran it anyway, Pharaoh, a month after you’d left. I couldn’t stop them. It was the water boy who won, and nobody had thought to bet on him, so nobody was paid. I’d rather not say what I lost. My best runner laughed at me. I don’t know what he’d been told about it.",
          scared:
            "It was very quiet, that feast, Pharaoh. Then somebody poured a cup for the man who’d died last time, and he put it at the empty place, and they all began to talk about him. They hadn’t done it before. They’ve asked me if they could walk that road together this year, and not race. I’m going with them.",
        },
      },
    },
  },
};
