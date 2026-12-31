// What happens while you live with your soldiers. Each scene is what somebody there says, questions that you can ask, and
// what you do about it. `you` and `his` are what the men think of you and of whoever leads them afterwards, `remember` is
// what they'll say about you one day, `nature` is what kind of men it makes of them (character.js), and `later` is what
// comes back. {leader} leads them, and {he}, {him} and {his} are
// the leader's. A question with sliders in it is answered by the leader.

export const CAMP = {
  place: ["The soldiers’ camp", "They’ll remember that you came"],
  role: "Soldier at {city}",
  all: "I’ll spend all of my time here with them.",
  allSub: "Nowhere else this month",
  some: "I’ll stay for a week.",
  arrive: {
    stranger:
      "Get up, get up, it’s the pharaoh. I’m sorry, Pharaoh, nobody told us that you were coming, and half of them don’t know you by sight. They thought that you’d be taller. You can have {leader}’s tent, because it’s the only one that doesn’t leak, or you can have a mat with the rest of us.",
    known:
      "We heard that it was your boat, Pharaoh, and there’s a mat ready for you in the same place as last time. One of the new boys has been sleeping on it to keep it warm, and he’s been told what happens if he snores.",
    his: "Good evening, Pharaoh. {Leader} said that you might come one day, and that we were to be polite. There’s room by the wall over there. The men will come and talk to you when they’ve finished eating. I should think that some of them will.",
  },
  go: { mat: "A mat will do.", tent: "I’ll take the tent." },
  tentSays:
    "I’ll have your things carried over, Pharaoh. {Leader} will sleep outside with us, and {he}’ll tell you that {he} doesn’t mind.",
  matSays: "Then you’d better have the end by the fire, Pharaoh. The other end belongs to the goat.",
  next: "Stay with them.",
  leave: "It’s time for me to go.",
};

// The end of "you were the one who ..."
export const MEMORIES = {
  any: "had stood in the line with us",
  supper: "had eaten out of our pot and asked for more",
  boy: "had let a boy go home to his mother",
  bread: "had seen that our bread was short and put it right",
  watch: "had stood the night watch and never said who it was until morning",
  fall: "had been knocked flat in the dust and laughed",
  hand: "had held a man’s arm while the doctor cut it",
  quarrel: "had made us shoot and stand together until we stopped fighting",
  water: "had carried the water, and drunk last",
  grave: "had dug a soldier’s grave with us",
};

export const CAMP_SCENES = {
  supper: {
    mood: "calm",
    open: "There’s lentils tonight, Pharaoh, and onions, and something that the cook calls duck. We all eat out of the one pot here, and it goes round, and whoever gets it last has to wash it. I don’t know what we ought to do about you. Nobody has ever had to think about it before.",
    asks: [
      {
        t: "Is it always like this?",
        text: "It’s better than it is at home for some of us, Pharaoh. There’s a man over there who’d never eaten twice in one day until he came here. He still hides a piece of bread in his shirt every night, and we all pretend not to know.",
      },
    ],
    opts: [
      {
        t: "Pass me the pot when it’s my turn.",
        nature: { brothers: 5 },
        you: 7,
        remember: "supper",
        mood: "pleased",
        text: "You got it last, Pharaoh, and there was a silence, because nobody knew who was going to say it. And then you washed it. They’ve been arguing ever since about whether you’d done it before, because you left a lentil on the side.",
        then: {
          mood: "calm",
          text: "There’s one of the older men who’d like to ask you something, Pharaoh, and he’s sent me, because he says that I’ve got the face for it. He wants to know whether it’s true that you’ll send us to Kush. He has a son who’s getting married at the harvest.",
          opts: [
            {
              t: "I don’t know yet. When I do, you’ll hear it from me.",
              you: 4,
              deed: ["You told your soldiers that you didn’t know", { truth: 2 }],
              text: "I’ll tell him that, Pharaoh. He’ll be glad of it, I think. The last time that he asked anybody he was told no, and they left the next morning.",
            },
            {
              t: "No. He’ll be at the wedding.",
              you: 5,
              later: ["wedding-in-the-camp", [3, 6]],
              text: "He’s crying, Pharaoh, but he’s doing it with his back to you, so I’d leave him. He says that he’ll name the first one after you.",
            },
            {
              t: "He’ll go where he’s sent, like everybody else.",
              you: -3,
              mood: "hurt",
              text: "Yes, Pharaoh. He knows that. I think that he only wanted to have asked.",
            },
          ],
        },
      },
      {
        t: "Tonight you’ll eat what I eat. Bring it all from my boat.",
        nature: { paid: 4 },
        sub: "Costs 2 grain",
        grain: 2,
        you: 6,
        mood: "pleased",
        text: "There were figs, Pharaoh. I’d heard about figs like those. Three of them have been sick already, and they say that it was worth it. They won’t stop asking whether you have that every night, and I didn’t know what I was supposed to say.",
      },
      {
        t: "I’ll eat in my tent. They’ll talk more easily without me.",
        you: 1,
        his: 2,
        text: "They did talk, Pharaoh, and that’s true. {Leader} came and sat in the place that we’d left for you.",
      },
    ],
  },

  boy: {
    mood: "afraid",
    open: "I’ve got a boy here, Pharaoh, and I’d like you to look at him before {leader} does. He ran home two nights ago, and I found him on the road, and he was walking back towards us, not away. He’s sixteen. If a man runs, he’s beaten in front of everybody, and I’ve never had to ask before whether it counts if he’s turned round.",
    asks: [
      {
        t: "Why did he run?",
        text: "His mother’s ill, Pharaoh. Somebody from his street told him so at the well. He says that he sat with her for one evening and she told him to go back before he was missed. I asked what she has, and he told me, and I don’t think that she’ll be there at the flood.",
      },
      {
        t: "What do the others think?",
        text: "Half of them would have done the same, Pharaoh, and the other half have done it already and weren’t caught. But there’s nobody who wants to stand next to a man who may not be there in the morning, and that’s the trouble with it.",
      },
    ],
    opts: [
      {
        t: "Give him bread for the road, and let him go back to her until it’s over.",
        nature: { brothers: 5 },
        you: 7,
        remember: "boy",
        later: ["boy-who-ran-comes-back", [2, 5]],
        deed: ["You let a soldier go home to his mother", { mercy: 2, kin: 2 }],
        mood: "pleased",
        text: "He didn’t believe me, Pharaoh, and he asked me to say it again. He’s gone. The men saw him walk out through the front gate with a loaf under each arm, and nobody has said a word about it, but it’s the good kind of quiet.",
      },
      {
        t: "Beat him. The others have to be able to count on him.",
        nature: { vicious: 6 },
        you: -4,
        his: 1,
        deed: ["You had a boy beaten for going home", { justice: 1, mercy: -2 }],
        mood: "hurt",
        text: "It’s done, Pharaoh. I did it myself, so that it would be somebody who didn’t like doing it. He thanked me, and I wish that he hadn’t. The men know that you’re serious, and it’s true that nobody will run this month.",
      },
      {
        t: "Ask the men who stand next to him. It’s their backs that he left.",
        nature: { brothers: 6 },
        you: 4,
        deed: ["You let the soldiers judge one of their own", { justice: 2 }],
        text: "They talked for longer than I’d expected, Pharaoh. They want him to dig the ditches for a month, and one of them is going to walk home with him on the rest days, so that he doesn’t have to run. I’d never have thought of that. I don’t think that you would have either, if you’ll let me say so.",
      },
    ],
  },

  bread: {
    notUnder: ["keepsPay", "loots", "cruel"], // because none of them would have done this
    mood: "calm",
    open: "I wasn’t going to say anything, Pharaoh, but you’ve been eating with us, so you’ve seen it. It’s ten loaves for each man, and it’s been eight since the flood. {Leader} has been making up the difference from {his} own house. {He} never talks about it. One of the bakers told us.",
    asks: [
      {
        t: "Where are the other two?",
        text: "I’m not a scribe, Pharaoh. The sacks have the right mark on them when they get here, and they’re lighter than the mark says. Somebody between your granary and our oven has a fat donkey.",
      },
      {
        who: "leader",
        t: "Ask {leader} why {he} didn’t tell me.",
        any: "I wrote to the granary twice about it, Pharaoh, and the second time they sent me my own letter back. The men were hungry that week, and not in a month’s time, so I sent for my own grain. I’d have told you if you’d asked me.",
        grasping:
          "Because it’s all written down, Pharaoh, every loaf of it, and I meant to show you the whole sum at once. I’m not a rich man who gives things away. I’m a man who’s owed for two hundred sacks.",
        guarded:
          "I thought that you knew, Pharaoh. I thought that it was you who’d done it, to see what I would do. I’m not saying that I was right. I’m saying that it’s what I thought.",
        generous:
          "It’s only bread, Pharaoh. My children eat too much of it as it is. I didn’t want to make trouble for some clerk who has a family of his own to feed.",
      },
    ],
    opts: [
      {
        t: "Pay {leader} back, and tell the men that it’s from me from now on.",
        sub: "Costs 2 gold",
        gold: 2,
        you: 7,
        his: -4,
        remember: "bread",
        text: "I read it out to them, Pharaoh, and they cheered, and then they all looked round to see whether {leader} was cheering. {He} was. {He} was a little late with it.",
      },
      {
        t: "Open the next sacks here, in front of everybody, and weigh them.",
        nature: { paid: 3 },
        you: 5,
        remember: "bread",
        later: ["light-sacks", [1, 3]],
        deed: ["You had the soldiers’ grain weighed in front of them", { justice: 2, bread: 1 }],
        text: "They were a tenth short, Pharaoh, every one of them, and there was sand at the bottom of two. The man who’d brought them went the colour of the sand. We’ve written down his name and the name of whoever he got them from, and I’ll send you word of where it leads.",
      },
      {
        t: "Then you’ve been well looked after. Thank {leader} for me.",
        you: -3,
        his: 5,
        mood: "hurt",
        text: "I’ll do that, Pharaoh. I’ll tell the men that you know about it. They’d been wondering whether you did.",
      },
    ],
  },

  watch: {
    mood: "calm",
    open: "Who’s that? You’re late, whoever you are, and I’ve been standing here since the moon came up. You can take the end by the wall. Don’t lean on it, because it’s wet. You’re new, aren’t you? Have you seen the pharaoh yet?",
    asks: [
      {
        t: "What do you think of the pharaoh?",
        clue: {
          you: "He’s all right. No, I mean it. I’d thought that he’d come and look at us like cattle, and he sits there and listens, and he asked Pawah about his feet. I wouldn’t want him to hear me say it. I’d walk a long way for that one.",
          even: "I don’t know. He’s here, isn’t he? That’s something. But he’ll be gone again when the moon’s changed, and it’s {leader} who’ll be shouting at us in the morning. Ask me in a year.",
          his: "He’s the pharaoh. The sun comes up because of him, they say. But if you’re asking me who I’d follow out of a burning house, I’d look round for {leader}, and so would you, when you’ve been here for a bit.",
        },
        clueHer: 1,
      },
      {
        t: "What’s the worst thing about it here?",
        text: "The nights when nothing happens. You stand here and look at the dark, and after a while you start to see your own house in it. Somebody’s left the lamp on, and they’re all sitting there, and there’s a place on the bench.",
      },
    ],
    opts: [
      {
        t: "Say nothing, and stand the watch with him until it’s light.",
        you: 8,
        remember: "watch",
        mood: "afraid",
        text: "Oh, no. Oh, no, Pharaoh. I told you not to lean on the wall. I told you about my wife’s mother! You stood there for six hours and you let me go on talking, and now it’s light and I can see who you are, and I’ll never be able to look at you again. They’ll never believe me either.",
      },
      {
        t: "I’m the pharaoh.",
        you: 2,
        mood: "afraid",
        text: "I beg your pardon, Pharaoh. I beg your pardon. I didn’t see. Everything’s quiet here, Pharaoh, and there’s nothing to report, and I’ve got no complaints about anything.",
      },
      {
        t: "Go and sleep. I’ll stand here for the rest of it.",
        you: 5,
        remember: "watch",
        text: "Will you? You’re a good lad. I’ll do the same for you one night. If {leader} comes, cough twice, and tell {him} that I’m behind the tents.",
      },
    ],
  },

  fall: {
    mood: "afraid",
    open: "Are you hurt, Pharaoh? Don’t get up too quickly. You said that we weren’t to hold back when you stood in the line, and I told them that you didn’t mean it, and he’s only been here for a month, and he thought that you did. He’s gone white. I think that he’s going to be sick. He’s knocked down the pharaoh.",
    opts: [
      {
        t: "Laugh, and ask him to show me how he did it.",
        you: 8,
        remember: "fall",
        mood: "pleased",
        text: "He showed you, Pharaoh, and then he had to show you again, and the third time it was you who put him on his back, and I’ve never heard a noise like the one that they made. I believe that he let you. If he did, he’s cleverer than he looks.",
        then: {
          mood: "calm",
          text: "He’d like to know what he should tell his father, Pharaoh. He says that if he writes home that he knocked down the pharaoh, his father will come and fetch him.",
          opts: [
            {
              t: "Tell him that I’ll sign the letter.",
              you: 4,
              text: "He’s gone to look for papyrus, Pharaoh. He can’t write, so I suppose that he’ll be looking for a scribe after that.",
            },
            {
              t: "Tell him to say that I slipped.",
              you: 2,
              text: "He says that he can’t lie to his father, Pharaoh, but that he’ll say that the ground was uneven.",
            },
          ],
        },
      },
      {
        t: "Get up, say nothing, and stand in the line again.",
        you: 4,
        remember: "any",
        text: "Nobody spoke for a while, Pharaoh, and then somebody moved over to make room for you, and they went on. Your nose has stopped bleeding. I don’t think that they’d noticed until now that you’re about the same size as the rest of us.",
      },
      {
        t: "Nobody lays a hand on the pharaoh. Take him away.",
        unlike: "very gentle",
        nature: { vicious: 4 },
        you: -8,
        his: 4,
        deed: ["You punished a soldier for doing what you’d told him to", { justice: -2, mercy: -1 }],
        mood: "hurt",
        text: "Yes, Pharaoh. We’ll take him away. They’ve all put their sticks down now, and I don’t think that anybody else will want to stand opposite you. You’ll be quite safe.",
      },
    ],
  },

  hand: {
    mood: "afraid",
    open: "I’m sorry to wake you, Pharaoh. One of the men cut his hand on a spear four days ago, and he hid it, because he thought that he’d be sent home. It’s gone black to the wrist. The doctor says that it has to come off tonight, and that three men have to hold him. We’ve got two. The others have all found something to do.",
    asks: [
      {
        t: "Will he live?",
        text: "The doctor says that it’s an ailment that he’ll fight with, Pharaoh, and that’s better than the other thing he could have said. He’s young. He keeps asking who’s going to do up his sandals.",
      },
    ],
    opts: [
      {
        t: "I’ll hold him.",
        nature: { brothers: 6 },
        you: 9,
        remember: "hand",
        later: ["man-with-one-hand", [3, 7]],
        mood: "hurt",
        text: "You held him by the shoulders, Pharaoh, and you talked to him the whole time about your boat, and how many oars it has, and he got every one of the numbers wrong and you corrected him. He’s asleep now. The men are all awake. They’re sitting outside, and they stood up when you came out, and nobody had told them to.",
        then: {
          mood: "calm",
          text: "He’ll wake up in the morning, Pharaoh, and he’ll ask what’s to become of him. We can’t keep a man who can’t hold a shield. I’d like to have something to tell him.",
          opts: [
            {
              t: "He’ll have a field, and somebody to plough it for him.",
              sub: "Costs 1 gold",
              gold: 1,
              you: 5,
              deed: ["You gave land to a soldier who’d lost his hand", { mercy: 2, soldiers: 2 }],
              text: "I’ll be there when he wakes up, Pharaoh. I want to be the one who says it.",
            },
            {
              t: "Can he count? Let him look after the stores here.",
              you: 5,
              text: "He can count better than he could last night, Pharaoh. You taught him. I’ll have the keys on his mat before he opens his eyes.",
            },
            {
              t: "He’ll go home to his family. He’s done enough.",
              you: 0,
              text: "Yes, Pharaoh. There’s a boat on the sixth day. I’ll do up his sandals for him.",
            },
          ],
        },
      },
      {
        t: "Send for my own doctor, and wake whoever is hiding.",
        you: 4,
        text: "Your doctor came, Pharaoh, and he brought something for the man to drink first, and that made a difference. I found six of them behind the bread oven. They weren’t hiding from you. They’re his friends.",
      },
      {
        t: "I can’t help him by watching. Tell me how it went in the morning.",
        you: -4,
        mood: "hurt",
        text: "I’ll do that, Pharaoh. {Leader} is holding him.",
        his: 5,
      },
    ],
  },

  quarrel: {
    both: 1, // only where there are spears and bows
    mood: "angry",
    open: "It’s the archers, Pharaoh. They say that they’ve won by the time that we get there, and that all we do is walk about on the people whom they’ve already killed. So somebody put a fish in their quivers, and it was there for three days. Now there’s a man with a broken nose, and they won’t sit at the same fires, and we’re supposed to stand in front of them.",
    asks: [
      {
        t: "What do the archers say?",
        text: "They say that a spearman is somebody who couldn’t count to three, Pharaoh, and so they gave him a thing with one end. I laughed when I heard it, to be honest with you. Then I remembered which one I am.",
      },
      {
        t: "Whose fish was it?",
        text: "I’d rather not say, Pharaoh. It was a good fish. It was mine.",
      },
    ],
    opts: [
      {
        t: "From tomorrow they change places. Spearmen shoot, and archers stand in the line.",
        nature: { brothers: 8 },
        you: 7,
        remember: "quarrel",
        mood: "pleased",
        text: "Nobody hit anything, Pharaoh, all morning, and one of them shot the cook’s hat. And the archers found out what it’s like to stand still while somebody runs at you. They’re sitting at the same fires. They’re all complaining, but they’re complaining about you, and they’re doing it together.",
        skill: 0.05,
      },
      {
        t: "Whoever threw the first punch goes without beer, on both sides.",
        you: 2,
        deed: ["You punished both sides of a soldiers’ quarrel", { justice: 1 }],
        text: "That’s fair, Pharaoh, and they said so. It’s stopped. I don’t say that it’s over. Somebody’s been asking the cook when there’ll be fish.",
      },
      {
        t: "Let {leader} see to it.",
        you: -2,
        his: 4,
        text: "{He} came and stood between the two fires and didn’t say anything, Pharaoh, until they’d all stopped talking. And then {he} said good night. I don’t know how {he} does that.",
      },
    ],
  },

  water: {
    mood: "calm",
    open: "We walk out to the third well and back this week, Pharaoh, in the heat, with everything on our backs. {Leader} makes us do it twice a year. You’ll want the donkey, I expect. There’s only one, and it carries the water, but we could put some of the skins on the men.",
    asks: [
      {
        t: "What’s the use of it?",
        text: "You find out who drinks everything before noon, Pharaoh. There are always some. And you find out who gives him a mouthful in the evening, and that’s worth more to know than how well he throws.",
      },
    ],
    opts: [
      {
        t: "Leave the donkey alone. I’ll carry my own, and a skin for somebody else.",
        nature: { brothers: 5 },
        you: 8,
        remember: "water",
        mood: "pleased",
        text: "You were the last to drink, Pharaoh. I’d been watching for it, and so had everybody else, and I lost two loaves over it. Your feet are bleeding, and I’d like to have them looked at, but I’d wait until the men have gone to sleep, because they’re proud of them.",
      },
      {
        t: "I’ll walk with you, and I’ll drink when I’m thirsty.",
        you: 4,
        text: "That’s how most of us did it the first time, Pharaoh. You’d finished yours by noon. That big man from the second company gave you some of his, and I don’t think that he’s ever going to wash the cup.",
      },
      {
        t: "I’ll ride, and see how they do.",
        you: -2,
        his: 2,
        text: "They did well, Pharaoh. They had more to carry than usual. {Leader} walked.",
      },
    ],
  },

  grave: {
    mood: "hurt",
    open: "One of the men died this morning, Pharaoh. It was a fever, and it took three days. He’d been with us since the beginning. He has a mother in {city} and nobody else. We’re burying him out by the road when it’s cooler, and I only wanted you to know, in case you saw people walking about with spades.",
    asks: [
      {
        t: "What was his name?",
        text: "Hori, Pharaoh. There were three of them here, so we called him Hori who sings. He couldn’t, not at all. He’d want me to tell you that.",
      },
      {
        t: "What does a soldier’s mother get?",
        text: "She gets his mat and his bowl, Pharaoh, and whatever we can find in our bags. {Leader} usually puts something in.",
      },
    ],
    opts: [
      {
        t: "Give me one of the spades.",
        nature: { brothers: 6 },
        you: 9,
        remember: "grave",
        deed: ["You dug a soldier’s grave", { kin: 1, soldiers: 2, gods: 1 }],
        mood: "hurt",
        text: "It’s hard ground, Pharaoh, and it took all of us until dark. When he was in it, nobody knew what to say, and then somebody began one of his songs, and he did it as badly as Hori used to, and we all had to stop digging for a while.",
        then: {
          mood: "hurt",
          text: "Somebody has to go and tell his mother, Pharaoh. I’ve done it before. It’s only that I’m not good at it.",
          opts: [
            {
              t: "I’ll go to her myself.",
              you: 5,
              later: ["mother-of-the-singer", [3, 6]],
              deed: ["You told a soldier’s mother that her son had died", { kin: 2, truth: 1 }],
              text: "She lives behind the potters, Pharaoh, the door with the blue on it. I’ll walk with you as far as the corner. She’ll know when she sees us, so you won’t have to begin.",
            },
            {
              t: "Tell her that she’ll have his bread for as long as she lives.",
              sub: "Costs 1 grain",
              grain: 1,
              you: 4,
              text: "I’ll tell her that, Pharaoh. I’ll tell her that first, and then I’ll tell her why.",
            },
          ],
        },
      },
      {
        t: "Have a stone cut for him, with his name on it.",
        sub: "Takes 1 stone",
        stone: 1,
        you: 6,
        deed: ["You had a common soldier’s name cut in stone", { gods: 1, soldiers: 2 }],
        text: "A stone, Pharaoh? For one of us? None of us can read it, but we’ve all been to look at where it’s going to be. They’ve asked me whether it can say “who sings”.",
      },
      {
        t: "Then let me know when it’s done.",
        you: -3,
        his: 3,
        text: "It’s done, Pharaoh. {Leader} said a few words. {He}’d known him.",
      },
    ],
  },

  thief: {
    mood: "angry",
    open: "We’ve caught a man in the stores, Pharaoh. He isn’t one of ours. He came over the wall for flour, and there was a boy on guard, and he pushed him, and the boy hit his head. He’s awake now, but he doesn’t know what day it is. The others have got the man out by the fire. They’d like to know whether you’re going to bed soon.",
    asks: [
      {
        t: "Who is he?",
        text: "He’s a shepherd, he says. His sheep died, and he’d walked for four days, and he smelled bread. I’m not saying that he’s lying, Pharaoh. I’m saying that the boy is nineteen, and he’s just asked me twice where his mother is.",
      },
      {
        t: "What do they want to do to him?",
        text: "I didn’t ask, Pharaoh. They’d stopped talking about it when I got there. They were only standing round him, and one of them was putting his ring in his pocket so that it wouldn’t get scratched.",
      },
    ],
    opts: [
      {
        t: "I’m going to bed now.",
        you: 3,
        nature: { vicious: 12 },
        deed: ["You let your soldiers do as they liked with a thief", { mercy: -3, justice: -2 }],
        mood: "calm",
        text: "Good night, Pharaoh. Nobody will ever come over that wall again, I can promise you that. They were very pleased with themselves this morning. I noticed that they didn’t look at each other much.",
      },
      {
        t: "He’ll sit with the boy until he’s well, and do his work for him.",
        you: 5,
        nature: { brothers: 7 },
        deed: ["You made a thief look after the boy he had hurt", { mercy: 2, justice: 2 }],
        text: "They didn’t like it, Pharaoh, for about two days. Then the boy remembered what day it was, and it was the shepherd who came running to tell us, and he was crying so much that nobody could understand him. He’s still here. He’s very good with the donkey.",
      },
      {
        t: "Tie him up. In the morning I’ll hear him, and I’ll hear the boy.",
        you: 2,
        nature: { vicious: -4 },
        deed: ["You judged a thief in the soldiers’ camp by daylight", { justice: 2 }],
        text: "It’s different in the daylight, Pharaoh. I’d never thought about it before. They all came to listen, and they’d brought their sticks with them, and by noon most of them were leaning on them.",
      },
    ],
  },

  counting: {
    mood: "calm",
    open: "They’ve been doing sums, Pharaoh, and that’s never a good sign. There’s a man here whose cousin fought for a prince in Libya for one summer, and he came home with a gold ring and a second wife. They’ve worked out what each of them has cost you since he was trained, and what he’d be worth over there. They asked me to say that it’s only a sum.",
    asks: [
      {
        t: "Would they go?",
        text: "Some would talk about it until they were old, Pharaoh. One or two would go. But that isn’t what worries me. A man who knows his price starts to wonder every morning whether he’s getting it.",
      },
    ],
    opts: [
      {
        t: "Then let’s make the sum come out better. Give them this.",
        sub: "Costs 2 gold",
        gold: 2,
        you: 5,
        nature: { paid: 10 },
        pays: 1,
        mood: "pleased",
        text: "You put it into their hands yourself, Pharaoh, so there was nobody in between, and they noticed that. They’d fight anybody for you tonight. I’d only say that they’ve already begun on the next sum, and it starts where this one ended.",
      },
      {
        t: "What did the cousin’s friends get, the ones who didn’t come home?",
        you: 4,
        nature: { brothers: 6, paid: -5 },
        text: "Nobody had asked him that, Pharaoh. They went and did. It turns out that there’d been nine of them, and that he’d taken the ring off one of the others. They’ve been quiet since, and somebody’s rubbed out the sum.",
      },
      {
        t: "Whoever is best with a spear this month gets a gold ring from me.",
        sub: "Costs 1 gold",
        gold: 1,
        you: 3,
        nature: { vicious: 5, paid: 5 },
        skill: 0.05,
        text: "They’ve never worked so hard, Pharaoh, and there are three broken arms, and two of those weren’t accidents. A man from the second company won it. He sleeps with his hand under him.",
      },
    ],
  },
};

// The leader, when the men are more theirs than yours, on finding you there. Which line depends on what they're like.
export const LEADER_ASKS = {
  any: "You’ve been sitting with my men, Pharaoh. I’m glad of it, of course, and I’ve told them to be glad of it too. I only wondered whether you’d come to look at them or to look at me.",
  open: "I’ll ask you straight out, Pharaoh, because I’m no good at the other way. Have I done something? People don’t come and sleep on our mats for the sake of the mats.",
  guarded:
    "I hope that you’re comfortable, Pharaoh. I’ve been told what you talked about last night, and the night before. I don’t ask them to tell me. They just do.",
  harsh:
    "They get up later when you’re here, Pharaoh. They think that it’s a feast. I’ll have to be twice as hard on them when you’ve gone, and they’ll remember that it was me and not you.",
  opts: [
    {
      t: "They’re my soldiers. I came to see them.",
      you: 2,
      bond: -5,
      text: "Yes, Pharaoh. So they are. I’ll tell them to stand up straighter.",
    },
    {
      t: "I came to learn how you do it. They’d follow you anywhere.",
      his: 3,
      bond: 8,
      text: "It isn’t difficult, Pharaoh. You only have to be there every day, including the days when there isn’t any reason to be. I’ve sometimes thought that it’s the only thing I’m good at. Thank you for saying it.",
    },
    {
      t: "I came because I’ve heard that they’d follow you further than me.",
      you: 1,
      bond: -2,
      text: "Who told you that, Pharaoh? No, I don’t want to know. Well. You’re here now, and they’ve seen you, and that’s the right way to answer it. I’d rather have you here than have your spies here.",
    },
  ],
};

// How it felt when you left. It's what somebody saw, and it isn't always right.
export const CLUES = {
  you: [
    "They walked with you as far as the water, Pharaoh, and nobody had told them to. {Leader} walked behind them. When the boat turned I could still hear them, and it was your name.",
    "I listened to them while your bags were being carried down, Pharaoh. They were arguing about which of them you’d spoken to most. I don’t think that I heard {leader}’s name once.",
  ],
  even: [
    "They stood up when you left, Pharaoh, and they stood up again when {leader} came past. I counted, and it took them about the same time.",
    "They like you, Pharaoh. I’m sure of that much. But I asked one of them whom he’d follow if he had to choose, and he laughed, and then he said that he had to see to the fire.",
  ],
  his: [
    "They were very polite when you left, Pharaoh. I’ve been in enough camps to be worried by it. Before we’d untied the boat they were all standing round {leader}, and somebody had made {him} laugh.",
    "One of the men carried your bag down to the water, Pharaoh, and I thanked him, and he said that {leader} had told him to do it. I thought that you’d want to know that he’d waited to be told.",
  ],
  answer: "Let’s go home.",
};

export const CAMP_NOTES = {
  month: "You lived for a month in the soldiers’ camp at {city}.",
  week: "You spent a week in the soldiers’ camp at {city}.",
};

export const CAMP_LATER = {
  wedding: {
    role: "Soldier with a married son",
    kept: "It was last week, Pharaoh, and I was there. I danced until my knee went. I’d like you to have this. It’s only honey cake, and it’s been in my bag for two days, but my son’s wife said that the man who’d let me come ought to have a piece of it.",
    asks: [
      {
        t: "And how is she?",
        text: "She’s cleverer than he is, Pharaoh, and he knows it, and he’s pleased about it. I couldn’t have asked for more than that.",
      },
    ],
    broken:
      "They were married last week, Pharaoh. I heard about it from somebody who’d been there. I was abroad with the army, because you’d sent us. I’m not complaining. I only thought that one of us ought to say it, because you’d said that I’d be there.",
    eat: {
      t: "Sit down, and we’ll share it.",
      text: "They’ll never believe this either, Pharaoh. I’m running out of people who believe me.",
    },
    sorry: {
      t: "I gave you my word, and I broke it. I’m sorry.",
      text: "I didn’t expect that, Pharaoh. I’d got an answer ready for the other things that you might say. I’ll tell them that you said so.",
    },
    war: { t: "There was a war.", text: "There was, Pharaoh. I was in it." },
  },
  boy: {
    role: "Boy who ran home",
    back: "She died on the ninth day, Pharaoh, and I was there, and I’ve buried her. I’ve come back. I came here first, because I wanted you to see that I had. I’ve brought my brother with me. He’s big for his age, and he says that if there’s a pharaoh who lets people go home, then he’d like to be a soldier too.",
    asks: [
      {
        t: "Did she say anything about it?",
        text: "She said that you must have had a mother, Pharaoh. She thought about it for a whole afternoon, what sort of person she must have been.",
      },
    ],
    both: {
      t: "I’ll take you both.",
      text: "Thank you, Pharaoh. He’ll eat a lot. I ought to have said that first.",
    },
    brother: {
      t: "You, yes. Your brother can come when he’s older.",
      text: "He’ll be angry, Pharaoh, but he’ll be alive. I think that’s what she’d have said. I’ll tell him that it’s an order.",
    },
    gone: "You’ll remember the boy who ran home to his mother, Pharaoh, and you gave him bread for the road. She’s been dead for a month, and he hasn’t come back. Somebody saw him selling fish at the quay. The men know about it. Two others have asked whether they could go home for a while as well.",
    goneOpts: [
      {
        t: "Leave him alone. He’s got somebody else to feed now, I expect.",
        you: 2,
        text: "He has, Pharaoh. There are three small ones. I didn’t want to say so in case it sounded as if I was asking.",
      },
      {
        t: "Fetch him. I trusted him in front of everybody.",
        you: -1,
        text: "We’ll go in the morning, Pharaoh. I don’t think that he’ll run this time. I think that he’s been waiting for us to come.",
      },
    ],
  },
  sacks: {
    open: "I’ve followed the light sacks for you, Pharaoh, all the way back from the camp. The boatman got them from the porter, and the porter got them from a clerk at the granary called Amennakht, and he’s been selling the difference to a brewer. He has eleven years of it written down, very neatly. I’ve never known anybody to steal and keep such good accounts of it.",
    asks: [
      {
        t: "What does he say for himself?",
        text: "He says that his father did it before him, Pharaoh, and that he thought it was part of the wages. I believe him. I don’t say that it helps.",
      },
    ],
    pay: {
      t: "He’ll pay it all back to the soldiers, and he’ll carry the sacks to them himself.",
      text: "He’s sixty, Pharaoh, and he’s never lifted one. They’ll enjoy it for the first week. After that I should think that one of them will start to help him.",
    },
    keep: {
      t: "Eleven years of good accounts? Have him write out how all the others do it.",
      text: "He asked whether he’d be forgiven, Pharaoh, and I said that it depended on how long the list was. He’s asked for more papyrus.",
    },
  },
  hand: {
    role: "Soldier who lost his hand",
    open: "You held my shoulders, Pharaoh. I don’t suppose that I looked my best. I’ve learned to do my sandals up with one hand and my teeth, and I came to show you, because you’re the only one who knows that I asked about it. And there’s another thing. I hear more than I used to, now that nobody thinks of me as a soldier.",
    asks: [
      {
        t: "Does it still hurt?",
        text: "The hand does, Pharaoh, the one that isn’t there. It itches at night. The doctor says that he’s heard of it before, and he doesn’t know what to do either.",
      },
    ],
    hear: { t: "What do you hear?" },
    his: "They talk about you kindly, Pharaoh, those who’ve met you. But when they talk about what they’d do if things went badly, it’s {leader} whom they talk about. I didn’t like telling you that. You’d have held on if I’d wanted to stop, so I haven’t stopped.",
    you: "I hear that there are men in that camp who’d knock down anybody who said a word against you, Pharaoh, and that includes {leader}. I don’t think that {he} knows it. I’m not sure that you ought to be pleased. It’s a dangerous thing to leave lying about.",
    even: "They don’t agree, Pharaoh. There’s your end of the fire and {leader}’s end of the fire, and there are some who move from one to the other when the wind changes. I sit in the middle, because it’s warmer.",
    thanks: {
      t: "Thank you. Come and tell me when it changes.",
      text: "I will, Pharaoh. I’m a storekeeper with one hand. I can go anywhere.",
    },
  },
  mother: {
    role: "Mother of a soldier who died",
    open: "You came to my door, Pharaoh. My neighbours still don’t believe it, although they were all standing behind it at the time. I didn’t give you anything to drink, and I’ve thought about that every day since. So I’ve walked here, and I’ve brought the beer with me.",
    asks: [
      {
        t: "How do you manage, without him?",
        text: "His friends come, Pharaoh. There’s one on every rest day, and they think that I don’t know that they take turns. They mend things that aren’t broken. And they sing, because they’ve heard that he did, and not one of them can.",
      },
    ],
    drink: {
      t: "Drink it with her.",
      text: "It’s stronger than you’d thought, isn’t it, Pharaoh? He always said so too. There. Now I’ve done it, and I can sleep.",
    },
    stay: {
      t: "Stay in the palace. There’s a room for you.",
      text: "No, Pharaoh, but it was good of you to ask. If I weren’t at home on the rest day they’d think that something had happened to me, and there’d be thirty of them at the door.",
    },
  },
};
