// How a talk with a child goes on after your first answer. Each list is what you can say next, and what the child says
// back. `then` names the list that follows. `ok` decides if you can say it at all.
// `later` brings the child back to you after some months: see events/later-family.js.
import { kingsFaith } from "../rules/nature.js";
import { state } from "../rules/state.js";

const line = (t, mood, say, love = 0, more = {}) => ({ t, mood, say, love, ...more });

// What the people really feel, for the children who go and listen to them.
const peopleAreUnhappy = () => {
  const living = state.cities.filter((city) => !city.dead && !city.held);
  return living.reduce((sum, city) => sum + city.folk, 0) / living.length < 45;
};
const killedSomebodyInnocent = () => state.deeds.some((deed) => deed.k === "false" && deed.r === state.reign);

export const FOLLOW_UPS = {
  // Talks, from child-talk.js
  riverAlways: [
    line(
      "Since I was your age. I used to lie awake and count the boats.",
      "pleased",
      "Then can we count them now, until I fall asleep? I’ve never got further than eleven by myself.",
      3,
    ),
    line(
      "No. I only began to hear it when I became pharaoh.",
      "calm",
      "Is that because you worry about it? If you do, you could wake me up, and then we’d both be awake.",
      4,
    ),
  ],
  riverBoat: [
    line(
      "Yes, but hold my hand, and don’t lean over the side.",
      "pleased",
      "I can see lamps on the other bank. There are people over there who are still awake. What are they doing so late?",
      3,
      { then: "riverLamps" },
    ),
    line(
      "We’ll watch from the bank, because the hippos come out at night.",
      "calm",
      "Then we’ll watch from here. But I’d like to go one day, when you think that I’m big enough.",
    ),
  ],
  riverLamps: [
    line(
      "They’re fishing. The fish come up to look at the light.",
      "pleased",
      "Could we bring a lamp of our own tomorrow, and see if they come up to look at us?",
      2,
    ),
    line(
      "I don’t know. We’ll go over there and ask them.",
      "pleased",
      "They were mending a net, and they didn’t know who you were until you’d already sat down. One of them gave me half of his bread, and he wouldn’t let me give it back.",
      4,
    ),
  ],
  noAnswer: [
    line(
      "He’s never answered me in words either, but I’ve never thought that I was alone.",
      "pleased",
      "Is that what it’s like? I thought that there would be a voice, so I’ve been waiting for the wrong thing.",
      5,
      { tr: [0, 0, -1], ok: () => kingsFaith() !== "doubting" },
    ),
    line(
      "I don’t know either. Some nights I only say the words because I’ve always said them.",
      "calm",
      "Does the high priest know that you do that? I won’t tell him. But I’m glad that it isn’t only me.",
      5,
      { ok: () => kingsFaith() !== "faithful" },
    ),
    line(
      "Go to sleep now. He has the whole of Egypt to listen to.",
      "calm",
      "Then I’ll say it quickly, so that he can get on to the others.",
      -1,
    ),
  ],
  stableSorry: [
    line(
      "Then go now, and I’ll wait here until you’ve done it.",
      "pleased",
      "I told him, and he didn’t say anything for a while. Then he asked me if it was true that I couldn’t read the word for river, and he showed me how to draw it in the sand.",
      4,
    ),
    line(
      "I’ll come with you, and stand at the back.",
      "calm",
      "They all looked at you and not at me, so it was easier. But I don’t think that he believed me, because you were there. I’m going to say it to him again tomorrow by myself.",
      3,
    ),
  ],
  stableRefused: [
    line(
      "How did he start it? Tell me what he said to you.",
      "calm",
      "He said that I read like somebody walking over hot stones. I do, a bit. But he shouldn’t have said it in front of everybody.",
      4,
      { then: "stableStones" },
    ),
    line(
      "I’m not asking you. You’ll go to him now.",
      "hurt",
      "I went and I said it, and he told me that he forgave me. But he had to say that, didn’t he? None of them think that he could have said no.",
      -3,
    ),
  ],
  stableStones: [
    line(
      "And you hit him in front of everybody.",
      "calm",
      "Yes. ... I’ll go to him. But I’m not going to tell him that he was right about my reading.",
      1,
      { tr: [0, -1] },
    ),
    line(
      "Then I’ll speak to him about it myself.",
      "afraid",
      "You won’t have him sent away, will you? He’s the only one who can tell which of the horses is going to bite.",
    ),
  ],
  stableCried: [
    line(
      "Then go and tell him what you’ve just told me.",
      "hurt",
      "I told him, and he said that it was all right, because his father hits him much harder than that. I didn’t know what to say. Can we do something about his father?",
      3,
      { then: "stableFather" },
    ),
    line("It gets easier when you’re older.", "hurt", "Does it? I don’t think that I want it to.", -3, {
      tr: [0, 1],
    }),
  ],
  stableFather: [
    line(
      "Yes. He can live at the stables from now on, if he wants to.",
      "pleased",
      "He says that he’ll come, if he can sleep next to the grey horse. I’m going to go and help him to carry his things.",
      5,
      { later: ["stableFather", 1, 3] },
    ),
    line(
      "No. What a man does in his own house isn’t my business.",
      "hurt",
      "But you’re the pharaoh. I thought that everything was your business.",
      -4,
    ),
  ],
  teachMe: [
    line(
      "Yes. Bring me what you’re reading every evening, after supper.",
      "pleased",
      "I’ve brought the one about the sailor and the snake. I already know how it ends, so when there’s a hard word I can guess it. Is that cheating?",
      4,
      { then: "teachGuess" },
    ),
    line(
      "I can’t, but I’ll speak to the tutor about the sighing.",
      "calm",
      "He’s stopped doing it. He shuts his eyes now instead, and I think that he’s sighing on the inside.",
    ),
  ],
  teachGuess: [
    line(
      "No. That’s how everybody learns to read.",
      "pleased",
      "Then I’ve been doing it properly all this time, and nobody told me!",
      2,
    ),
    line(
      "It is a little. Tomorrow we’ll read one that you don’t know.",
      "calm",
      "All right. But you have to read the first part to me, so that I know what kind of story it is.",
      1,
    ),
  ],
  gateSteward: [
    line(
      "What will you do when there are more people than there are loaves?",
      "calm",
      "I’d give it to the ones with little children first, and then I’d cut everything in half. After that I’d have to come and ask you.",
      3,
    ),
    line(
      "Take him my order, and stay there to see that he does it.",
      "calm",
      "He did it, but he counted every loaf out loud as he handed it over, so that they’d all know. I asked him to stop counting. Was I allowed to do that?",
      2,
      { then: "gateCounting" },
    ),
  ],
  gateCounting: [
    line(
      "Yes. Nobody should be made to feel ashamed of being hungry.",
      "pleased",
      "That’s what I thought, but I didn’t know how to say it. I’ll tell him tomorrow, in those words.",
      4,
      { tr: [0, 0, 0, -1] },
    ),
    line(
      "No. He has to answer for every loaf in the store.",
      "calm",
      "Then couldn’t he count them before he comes out to the gate? It would be the same number, and nobody would have to hear it.",
    ),
  ],
  gateHundred: [
    line(
      "And who goes without, when our own store is empty?",
      "angry",
      "I don’t know. You always ask me that as if there was an answer, and then you never tell me what it is.",
      -1,
    ),
    line(
      "You’re right about the goose. For a month, we’ll eat what they eat.",
      "pleased",
      "Does that mean everybody, even when there are guests? Then I’m going to tell the cook now, before somebody talks you out of it.",
      7,
      { tr: [0, 0, 0, -1] },
    ),
  ],
  storeMore: [
    line(
      "How much more? Go and ask at the granary, and come back with a number.",
      "calm",
      "I asked three people there, and they told me three different numbers. The oldest one says that nobody has measured the back room since before I was born. Should we measure it?",
      3,
      { then: "storeMeasure" },
    ),
    line(
      "In the good years, people would ask me why I was taking their grain.",
      "pleased",
      "Then you’d have to explain it to them. I could come with you, and when you got tired of explaining it, I’d do it.",
      4,
    ),
  ],
  storeMeasure: [
    line(
      "Yes. Take two scribes with you tomorrow, and do it properly.",
      "pleased",
      "There’s less in there than it says on the wall, but that’s only because of the mice. I’ve had the old number scraped off, and I wrote the new one there myself.",
      4,
      { later: ["granaryNumber", 6, 9] },
    ),
    line(
      "Leave it. They’d think that I didn’t trust them.",
      "calm",
      "But do you trust them? You don’t have to tell me, if you’d rather not.",
      -1,
    ),
  ],
  siblingSwear: [
    line(
      "I swear it by my own name.",
      "pleased",
      "Thank you. I won’t tell the others that you did it, unless one of them says it again.",
      4,
    ),
    line(
      "I shouldn’t swear to something when I can’t see the end of it.",
      "hurt",
      "So something might happen. I think that I’d rather know that than have you swear to it and be wrong.",
      -4,
    ),
  ],
  siblingEnough: [
    line(
      "Then you’ll still be my child, and you’ll still sit at this table.",
      "calm",
      "Would I sit next to you, or further down? I know that it doesn’t matter. I’d just like to know.",
      5,
    ),
    line(
      "Then somebody else will be pharaoh, and it’s better that you know it.",
      "hurt",
      "I do know it. I only wanted to hear whether you’d be sorry.",
      -2,
      { then: "siblingSorry" },
    ),
  ],
  siblingSorry: [
    line(
      "I’d be sorry for you, but I’d be a little glad for you too.",
      "calm",
      "Why would you be glad? ... Is it because of how tired you are? I hadn’t thought about that part.",
      6,
    ),
    line(
      "A pharaoh can’t be sorry about things like that.",
      "hurt",
      "Then I suppose that’s one more thing I’d have to learn.",
      -3,
    ),
  ],
  siblingTrue: [
    line(
      "I should have told you. I’m sorry that you heard it from them.",
      "hurt",
      "Will I be able to come home for the feasts? And who’s going to sit in my place while I’m not there?",
      6,
      { then: "siblingPlace" },
    ),
    line(
      "Nothing has been decided. I only said that it could be worse.",
      "hurt",
      "When people here say that nothing has been decided, it usually has been.",
      -1,
    ),
  ],
  siblingPlace: [
    line(
      "You’ll come home for every feast, and nobody will sit there.",
      "calm",
      "Then I think that I could bear it. Would you have that written down somewhere, so that they can’t forget?",
      4,
    ),
    line(
      "The priests will decide when you can come home.",
      "hurt",
      "Then I don’t think that it’ll be often.",
      -2,
    ),
  ],
  donkeysHome: [
    line(
      "Yes. Ask him what he’s going to do with the steward’s donkeys.",
      "pleased",
      "He’s going to keep the strong ones and sell the rest to pay for his nine days. He wanted me to thank you for him, and then he began to make a speech about it, and I had to sit down before he’d finished.",
      4,
    ),
    line(
      "Somebody else will do that. I want you to stay here.",
      "calm",
      "All right. But please tell whoever goes that the small one won’t cross water unless somebody walks in front of it.",
      -1,
    ),
  ],
  donkeysAll: [
    line(
      "It’s because the steward thought that nobody would stop him.",
      "calm",
      "And nobody did, for nine days. ... Is it happening to somebody else, in a place where the farmers don’t talk so well?",
      4,
      { tr: [0, 0, 0, -1] },
    ),
    line(
      "How many would you have given him?",
      "calm",
      "I’d have given him his own ones, and one more for the nine days. But I suppose that the steward could easily have paid for that, and then he’d have done it again.",
      2,
    ),
  ],
  whoToAsk: [
    line(
      "You’re right. Send for him, and I’ll hear him myself.",
      "pleased",
      "He’d already packed his things to go home. When I told him that you’d hear him, he sat down on the ground, and it was a long time before he could say anything at all.",
      9,
      { tr: [0, 0, 0, -1] },
    ),
    line(
      "He can ask the gods.",
      "hurt",
      "But they’d only tell him to ask you. The tutor says that’s what a pharaoh is for.",
      -1,
    ),
  ],
  khufuName: [
    line(
      "Once a year is enough, if you mean it when you say it.",
      "pleased",
      "Then I’ll do it on the first day of the year, because everybody’s awake then anyway. Will you say it with me?",
      3,
    ),
    line(
      "You could say mine one day, too.",
      "hurt",
      "But you’re here. ... Oh, you mean afterwards. I’d say yours every day, and nobody would need to remind me.",
      5,
    ),
  ],
  spearPacked: [
    line(
      "What have you packed?",
      "pleased",
      "A blanket, a knife, and some honey cakes for the men. I thought that if I brought them something to eat, they might not mind that I’m not any good at it yet.",
      4,
    ),
    line(
      "You can go in the morning. Tonight you’ll have supper with us.",
      "pleased",
      "All right, but I’m going to sleep with my sandals on, so that I’m ready.",
      2,
    ),
  ],
  spearOrdered: [
    line(
      "Then I order it, and I’ll be there on the first morning.",
      "calm",
      "If you come, could you stand somewhere where I can see you, but they can’t?",
      5,
    ),
    line(
      "I’m not going to order it. Tell me what you’re afraid of.",
      "hurt",
      "It isn’t the spear. It’s that they’re all so kind to me when I drop it. If I was anybody else, they’d laugh.",
      6,
      { then: "spearLaugh" },
    ),
  ],
  spearLaugh: [
    line(
      "Then I’ll tell them that they’re allowed to laugh.",
      "pleased",
      "Would you really tell them that? Then I’ll go. I’d much rather be laughed at than have them all look at the ground.",
      4,
      { tr: [-1] },
    ),
    line(
      "You could learn it here first, with nobody watching except me.",
      "pleased",
      "Then when I go down there, I’ll already know how to hold it. Can we start before anybody else is awake?",
      5,
    ),
  ],
  hungerFault: [
    line(
      "Do you think that I was wrong?",
      "hurt",
      "I think that you were. But I’ve been trying all day to think what I’d have done, and I don’t know that either.",
      4,
    ),
    line(
      "What did they say to you in the kitchen?",
      "hurt",
      "The cook said that it wasn’t for me to worry about, and then gave me the biggest piece on the dish. I couldn’t eat it.",
      2,
    ),
  ],
  hungerChoice: [
    line(
      "There wasn’t enough for everybody, and I had to choose who went without.",
      "hurt",
      "How do you choose something like that? Did you have to look at them while you did it?",
      3,
      { then: "hungerLook" },
    ),
    line(
      "It was, for the most part. Let them go on saying it.",
      "afraid",
      "But now I know that it’s not all of it. What am I supposed to say when somebody tells me again?",
      -3,
    ),
  ],
  hungerLook: [
    line(
      "No. I chose from a list, and I’ve thought about that ever since.",
      "calm",
      "I think that you should have to look at them. I’m not saying it to be unkind. I think that it would be harder, and it ought to be.",
      4,
    ),
    line("If I had looked at them, I could never have chosen.", "hurt", "Then maybe nobody should have.", -3),
  ],
  hungerGrain: [
    line(
      "It’s me. There was grain here, and I kept it back.",
      "hurt",
      "I know. I went down and looked before I came to you. I wanted to see if you’d say it.",
      9,
      { tr: [0, 0, 0, 0, -1] },
    ),
    line(
      "The cook has made a mistake.",
      "hurt",
      "I went down there and looked for myself, so I know that it isn’t a mistake. I won’t ask you about it again.",
      -6,
      { tr: [0, 0, 0, 0, 1] },
    ),
  ],
  marshRefused: [
    line(
      "I won’t make you. But tell me what happened, because I never asked you.",
      "hurt",
      "The boat went up in the air, and then I was in its mouth, and it was dark and it stank. Then it spat me out. That’s the part that they all tell, because they think it’s funny.",
      8,
      { then: "marshFunny" },
    ),
    line(
      "If you don’t go back, you’ll always be afraid of it.",
      "angry",
      "Then I’ll always be afraid of it. It’s only a marsh, and I can go round it.",
      -4,
    ),
  ],
  marshFunny: [
    line(
      "I don’t think that it’s funny.",
      "calm",
      "I know that you don’t. I’ve watched your face when they tell it, and you never laugh. I’ve been meaning to thank you for that.",
      6,
    ),
    line(
      "You might tell it better than they do.",
      "calm",
      "I might, because I was the only one inside it. ... I could do the noise, as well. They always get the noise wrong.",
      5,
      { tr: [-1] },
    ),
  ],
  marshScream: [
    line(
      "Soldiers scream in every battle. Nobody mentions it, because they were all doing it.",
      "calm",
      "Is that true? I’m going to ask one of them. If it is, then I’d like him to say so at supper, where the others can hear it.",
      4,
    ),
    line(
      "Who makes that noise at you? I want their names.",
      "calm",
      "I’m not going to tell you, because you’d punish them, and then they’d only do it where I couldn’t hear. I’d rather see to it myself.",
      1,
    ),
  ],
  lonely: [
    line(
      "Some of the time. It’s been better since I’ve had you to talk to.",
      "calm",
      "You could have told me that before. I’d have come and sat with you, even if you were only reading letters.",
      7,
    ),
    line(
      "A pharaoh gets used to it.",
      "hurt",
      "I don’t think that I would. If it’s ever my turn, I’d like to have one person near me who isn’t afraid of me.",
    ),
  ],
  whoseNames: [
    line(
      "Watch the ones who agree with you before you’ve finished speaking.",
      "calm",
      "There are a lot of those. I’ll start at supper tonight, and afterwards I’ll tell you how many I counted.",
      3,
    ),
    line(
      "I won’t give you names. You’ll have to find out for yourself.",
      "calm",
      "Then I’ll have to watch everybody, and I suppose that means you as well.",
    ),
  ],
  stillListening: [
    line(
      "Only that I’m proud of you. I should have said it before now.",
      "hurt",
      "You’ve never said it. I’m not complaining. I only want to remember that it was today.",
      8,
    ),
    line(
      "When you aren’t sure, wait until the morning before you decide.",
      "calm",
      "Is that what you do? I’ve seen the lamp burning in your room so late that I thought you decided everything at night.",
      3,
    ),
  ],
  songEnd: [
    line(
      "What was the last part about, where the people are running?",
      "pleased",
      "That’s when you come home in the boat, and everybody runs down to the river to look. I nearly left it out, because I thought that you’d say it was too soft.",
      5,
    ),
    line(
      "Is my nose really like that?",
      "pleased",
      "It is from the side. If somebody looks at you from the front, they can hardly tell.",
      4,
    ),
  ],
  songOnlyYou: [
    line(
      "Then sing it only to me, now.",
      "pleased",
      "Can you shut the door first? And you mustn’t laugh until I’ve finished, because there’s one part that’s meant to be sad.",
      9,
    ),
    line(
      "Sing it to them. You’ll be glad afterwards that you did.",
      "calm",
      "I did it. I forgot the second part, so I sang the first part twice, and the tutor was the only one who noticed.",
      3,
    ),
  ],
  songShort: [
    line(
      "You’re right. The governors can wait. Sing it to me now.",
      "pleased",
      "Really? But they’re just outside in the passage, so they’ll hear it too. ... I don’t mind. I’ll sing it as if they weren’t there.",
      13,
      { tr: [0, 0, 0, 0, -1], later: ["songHeard", 2, 5] },
    ),
    line(
      "Sing it to me tonight, then, after supper.",
      "hurt",
      "All right. But you said that last time as well, and then there was a letter from Men-nefer.",
      1,
    ),
  ],
  traitorWorse: [
    line(
      "So would I. I keep asking myself what I missed.",
      "hurt",
      "I’ve been doing that too. He carved a lion for me once, and it’s still next to my bed. I don’t know if I should keep it.",
      5,
      { then: "traitorLion" },
    ),
    line(
      "It’s always somebody close to you. Nobody else can get near enough.",
      "afraid",
      "Then who am I supposed to let near me? You can’t mean nobody.",
      -2,
      { tr: [0, 0, 0, 0, 1] },
    ),
  ],
  traitorLion: [
    line(
      "Keep it. He meant it when he gave it to you.",
      "calm",
      "Then I’ll keep it, but I’ll put it in the chest, so that I only see it when I want to.",
      5,
    ),
    line(
      "Put it in the fire.",
      "hurt",
      "I’ll do it, if you say so. But will you come with me? I don’t want to have to do it by myself.",
    ),
  ],
  traitorBoth: [
    line(
      "Somebody can be fond of you, and still want something else more.",
      "hurt",
      "What was it that he wanted more than us?",
      3,
      { then: "traitorWanted" },
    ),
    line(
      "You’ll understand it when you’re older.",
      "hurt",
      "I don’t think that you understand it either. You’d have told me if you did.",
      -3,
    ),
  ],
  traitorWanted: [
    line(
      "I never asked him. I was too angry.",
      "calm",
      "I’d have been too angry as well. But I wish that we knew, because then I’d notice it if I saw it in somebody else.",
      4,
    ),
    line(
      "This chair. That’s all that it ever is.",
      "calm",
      "But I’ve seen you sitting in it, and you never look as if you’re enjoying it. Didn’t he look?",
      2,
    ),
  ],

  // Scenes, from events/child-scenes.js
  bowmakersGirl: [
    line(
      "Yes. Find out what her name is, and get her something to eat.",
      "pleased",
      "Her name’s Tiy, and before she’d eat anything she asked me if her father was allowed to have some too. I told her that he was. She’s put the sandals down now.",
      4,
    ),
    line(
      "She ought to be with her father.",
      "hurt",
      "She sits up all night to make sure that he’s still breathing. I think that somebody else should do it for her, even if it’s only for one night.",
      0,
      { then: "bowmakersNight" },
    ),
  ],
  bowmakersNight: [
    line(
      "Then you two can take turns.",
      "pleased",
      "I’ll go first, because I’m not tired. I’ll wake her up if anything happens, and I promised her that I’d wake her if nothing does.",
      5,
    ),
    line(
      "I’ll have one of the servants sit with him.",
      "calm",
      "Then it should be somebody who won’t shout at him if he wakes up and doesn’t know where he is.",
      2,
    ),
  ],
  nameOnTheJars: [
    line(
      "Yes, it has. What would you like me to do about it?",
      "calm",
      "I don’t know yet, because the people who work in the vineyards have got children as well. I’m going to think about it, and when I’ve decided, I’ll come and tell you.",
      4,
    ),
    line("Nobody made him drink it.", "hurt", "Nobody stopped him either, and lots of people saw him.", -3),
  ],
  vineyardReasons: [
    line(
      "Tell me the best one anyway.",
      "hurt",
      "It was the bowmaker’s girl. She asked me if the pharaoh knew about it, and I said that you couldn’t know, because if you did, you’d have done something.",
      5,
    ),
    line(
      "What will the people who work there do now?",
      "calm",
      "I’ve already asked them. They’d like to grow figs on the same land, but it’ll be four years before there’s anything to pick. Could we feed them until then?",
      3,
      { then: "vineyardFigs" },
    ),
  ],
  vineyardFigs: [
    line(
      "Yes. I’ll have it written down today.",
      "pleased",
      "Then I’ll go and tell them myself. When a scribe comes they always think that it’s bad news.",
      4,
      { later: ["figTrees", 8, 11] },
    ),
    line(
      "They’ll have to look for work, as everybody else does.",
      "hurt",
      "But I told them that you’d help. I’ll have to go back now, and tell them that I was wrong about you.",
      -8,
    ),
  ],
  nightWatch: [
    line(
      "Yes, and every night after it, until you tell me to stop.",
      "hurt",
      "You don’t have to talk to me when you come. It’s only that it’s much harder when I’m the only one awake.",
      4,
    ),
    line(
      "Tonight I’d like you to try it by yourself.",
      "afraid",
      "I’ll try. Could you leave your door open, so that I can hear that there’s somebody there?",
    ),
  ],
  otherWays: [
    line(
      "Why are you telling me that?",
      "hurt",
      "I don’t know. ... I suppose that I’d like you to find them.",
      6,
      {
        tr: [0, 0, 0, 0, -1],
      },
    ),
    line(
      "Then I’ll have you watched.",
      "hurt",
      "I’m watched already. They all see me do it, and not one of them has ever said a word.",
      -3,
    ),
  ],
  fortyOne: [
    line(
      "Which was the worst day?",
      "calm",
      "The twelfth. There was a feast, and somebody put a cup in my hand, and I couldn’t think how to give it back. I held it for the whole evening, and nobody noticed that it was still full.",
      4,
    ),
    line(
      "Then I’ll come and ask you about it tomorrow.",
      "pleased",
      "You don’t have to come every day. But I’d like it very much if you came tomorrow.",
      5,
    ),
  ],
  untilAYear: [
    line(
      "Wait. Forty days is a long time. Sit down, and tell me about it.",
      "calm",
      "It was very long. I’ve been making marks on the wall behind my bed, where nobody would ask me what they were for. Would you like to see them?",
      12,
    ),
    { t: "Yes. Do that." },
  ],
  godsBreakfast: [
    line(
      "Yes. I’ll come and wake you myself.",
      "pleased",
      "I was already awake when you came. They let me carry the bread in, and the old priest told me that I walked as if I’d been doing it for years.",
      5,
    ),
    line(
      "That’s too early for me. Go with the priests.",
      "calm",
      "All right. I’ll tell him that you were asleep, but that you would have liked to come.",
      -1,
    ),
  ],
  somethingBreathing: [
    line(
      "I’ll go first. Hold on to my belt.",
      "pleased",
      "It was only the lamp keeper! He was asleep behind the curtain. He says that he’s been sleeping there for years, because his house is so noisy, and he begged us not to tell the high priest. We won’t, will we?",
      5,
      { then: "lampKeeper" },
    ),
    line(
      "You go first, and I’ll be right behind you.",
      "pleased",
      "I put out my hand and there was a curtain, and there was a man asleep behind it. I screamed, and then he screamed. It was only the lamp keeper. I’m not afraid of it any more.",
      4,
      { tr: [-1] },
    ),
  ],
  lampKeeper: [
    line(
      "No. He isn’t doing any harm there.",
      "pleased",
      "Good, because I’ve already left him my cloak. It’s very cold in there at night.",
      4,
    ),
    line(
      "We’ll have to. He’s meant to be keeping the lamps lit.",
      "hurt",
      "Then please don’t say that it was me who heard him.",
      -4,
    ),
  ],
  promisedTheGod: [
    line(
      "Then you must go. I was wrong to say it.",
      "pleased",
      "Thank you. I think that I’d have gone anyway, but I’d have felt bad about it, and now I won’t have to.",
      6,
    ),
    line(
      "He’ll understand if you don’t.",
      "hurt",
      "You don’t know that. He’s been by himself in the dark for a long time, and I told him that I would.",
      -3,
    ),
  ],
  shakingOutside: [
    line(
      "Then we’ll hold on to each other until it stops.",
      "calm",
      "All right. But can the others come out here too? The cook’s children are still in the house next to that wall.",
      4,
      { then: "shakingOthers" },
    ),
    line(
      "Out here there’s nothing that can fall on you.",
      "calm",
      "No, there’s only the sky. ... I know that it can’t. I just wanted to hear you say it.",
      3,
    ),
  ],
  shakingOthers: [
    line(
      "Yes. Go and call them.",
      "pleased",
      "They’ve all come, and they’ve brought their blankets. It’s quite nice out here, now that there are so many of us.",
      5,
      { tr: [0, 0, 0, -1] },
    ),
    line(
      "There isn’t room for everybody.",
      "hurt",
      "There’s room all the way down to the river. I can see it from here.",
      -5,
    ),
  ],
  gebLaughing: [
    line(
      "No. He laughs in his sleep, just as you do.",
      "pleased",
      "Do I laugh in my sleep? What am I laughing at? You have to tell me next time that I do it.",
      5,
    ),
    line(
      "I don’t know. I’ll ask the priests what he wants from us.",
      "afraid",
      "Could you ask them soon? I’d like to know before I have to go to bed.",
    ),
  ],
  nursesSong: [
    line(
      "Sing me the part that you know, and I’ll see if I know the rest.",
      "pleased",
      "You do know it! At least, you know the part with the crocodile. Did somebody sing it to you as well?",
      6,
      { then: "nursesSongOlder" },
    ),
    line(
      "Then you could make up an ending for it.",
      "hurt",
      "It wouldn’t be hers. But she used to change the words herself when I was sad, so perhaps she wouldn’t mind.",
      4,
    ),
  ],
  nursesSongOlder: [
    line(
      "My own nurse did. It must be older than either of them.",
      "pleased",
      "Then somebody in Egypt must still know the end of it. I’m going to ask every nurse that I meet.",
      4,
    ),
    line(
      "I can’t remember who it was.",
      "hurt",
      "I’m going to remember. I’ll say her name every time that I sing it.",
      3,
    ),
  ],
  nursesThings: [
    line(
      "Yes. What did she like?",
      "hurt",
      "She liked blue things, and the end of the loaf, and she was always talking about her brother in Abdju. Does he know? I don’t think that anybody has told him.",
      4,
      { then: "nursesBrother" },
    ),
    line(
      "Yes. Take whatever you want from the palace for her.",
      "calm",
      "Then I’ll give her my blue cup. She used to wash it more often than she needed to, so that she could hold it.",
      5,
    ),
  ],
  nursesBrother: [
    line(
      "Send a boat for him today, so that he can be here.",
      "calm",
      "He’s come, and when he’s listening to you he tilts his head just as she did. He asked me what she was like here, so I told him everything that I could think of.",
      6,
      { later: ["nursesSong", 3, 6] },
    ),
    line(
      "We can’t wait for him to get here.",
      "hurt",
      "Then could somebody write to him? I’ll tell them what to put. It should be from somebody who knew her.",
      -1,
    ),
  ],
  nurseWasYoung: [
    line(
      "I didn’t know that. I’m sorry. The lessons can wait.",
      "hurt",
      "Nobody knew. I only know because I asked her once, and she had to work it out on her fingers. Can I go back and sit with her?",
      11,
    ),
    line("Go to your lessons.", "angry", "I’ll go. But I won’t hear a word of them.", -4),
  ],
  whoIsWithMother: [
    line(
      "I’ll go in to her myself, and I’ll leave the door open for you.",
      "hurt",
      "Then tell her that I’m just outside. I’m going to sing, so that she can hear that I haven’t gone away.",
      7,
    ),
    line(
      "Her women are with her all the time.",
      "hurt",
      "I know that they are. But when I’m ill, she doesn’t send somebody. She comes.",
      -3,
    ),
  ],
  toldTheWall: [
    line(
      "What did he tell the wall?",
      "afraid",
      "He said that it was in the hands of the gods. He said the same thing about the gardener, and the gardener died. Is she going to die?",
      2,
      { then: "willSheDie" },
    ),
    line(
      "Doctors always talk like that. It doesn’t mean anything.",
      "hurt",
      "It means that there’s something he doesn’t want to tell me.",
      -2,
    ),
  ],
  willSheDie: [
    line(
      "I don’t know. But when I do, you’ll be the first person I tell.",
      "hurt",
      "Promise me that you’ll wake me up, even if it’s in the middle of the night.",
      7,
    ),
    line("No. She’ll be well again soon.", "hurt", "You looked at the wall as well when you said that.", -3),
  ],
  brokenTooth: [
    line(
      "Does it hurt?",
      "pleased",
      "Only when I breathe in. They told me to chew on a piece of willow, and that helped a bit. They say that you can come too, if you don’t mind what the bread’s like.",
      4,
    ),
    line("What do they say about me, when they forget that you’re there?", "calm", () =>
      peopleAreUnhappy()
        ? "They don’t often forget. But one of them said that you’d never carried anything heavier than a cup in your life. I waited for somebody to laugh, and nobody did, because they weren’t joking."
        : "They say that the bread comes when it’s meant to. I thought that they’d say more than that, but the oldest one told me that he’s known years when it didn’t, and that it’s a great deal to be able to say.",
    ),
  ],
  oneDayAWeek: [
    line(
      "Yes. Which one do you want?",
      "pleased",
      "The day that their bread is given out, because they sing on that day, and I’ve nearly learned all the words.",
      4,
    ),
    line(
      "No. Your tutor will choose it.",
      "hurt",
      "Then he’ll choose whichever day is the hottest, so that I’ll stop wanting to go.",
      -2,
    ),
  ],
  outsideTheBakery: [
    line("Then go and stand there tomorrow, and tell me what they say.", "calm", () =>
      peopleAreUnhappy()
        ? "I thought that they’d be shouting, but they weren’t. They were talking very quietly about whose children had stopped coming out to play, and when I came closer they talked about the weather."
        : "They were arguing about a wedding, and about a goat that somebody had borrowed and hadn’t brought back. Nobody said anything about bread at all, and the baker told me that’s how you know that things are all right.",
    ),
    line(
      "A pharaoh can’t go and stand outside a bakery.",
      "pleased",
      "You can’t, but I can. If I take off my sandals and carry a basket, nobody even looks at me.",
      3,
    ),
  ],
  fishingTrip: [
    line(
      "We’ll go tomorrow, all of us.",
      "pleased",
      "We caught two fish, and you fell in! I’ve been to see the painter, and he says that he’s painted a great many pharaohs fishing, and none of them has ever been wet. What should I tell him?",
      8,
      { then: "wetPharaoh" },
    ),
    line(
      "The painting makes it true. That’s what it’s for.",
      "hurt",
      "I know that it does for afterwards. But I meant now.",
      -3,
    ),
  ],
  wetPharaoh: [
    line(
      "Tell him to paint it as it happened.",
      "pleased",
      "He’s going to put it very low down in the corner, where the priests won’t think of looking. You and I will know that it’s there.",
      5,
    ),
    line(
      "Tell him to paint me dry.",
      "calm",
      "All right. But I’m going to ask him to put the two fish in, because those really were ours.",
      1,
    ),
  ],
  noTomb: [
    line(
      "I didn’t want one either, when I was your age.",
      "calm",
      "And do you want it now? Or do you just let them get on with it?",
      4,
    ),
    line(
      "Then we won’t talk about it until you want to.",
      "calm",
      "Can we go and look at the geese instead? I don’t want to think about it any more today.",
      4,
    ),
  ],
  whereToCome: [
    line(
      "Then we’ll go there together, and I’ll show you.",
      "hurt",
      "Is this the door that they’re going to close? Then I’ll put my hand on it here, at the side, and when you’re inside you’ll know where it was.",
      11,
      { tr: [0, 0, 0, 0, -1] },
    ),
    line(
      "You won’t have to come for a very long time.",
      "hurt",
      "I hope that it’s true. But you could have shown me anyway.",
    ),
  ],
  harbourSupper: [
    line(
      "Where are his mother and father?",
      "hurt",
      "He says that they went up the river to look for work, and that they’ll be back soon. But I asked the boatmen about it, and they told me that he’s been saying that since last year.",
      3,
      { then: "harbourParents" },
    ),
    line(
      "Give him some water, and don’t let him have any figs.",
      "pleased",
      "It’s too late for that. He’s asleep under the table with one in each hand.",
      3,
    ),
  ],
  harbourParents: [
    line(
      "Then he can stay here until they come.",
      "calm",
      "He says that he’d like to. But he wants to go down to the boat every morning, in case they come back and he isn’t there.",
      7,
      { later: ["bekParents", 3, 9] },
    ),
    line(
      "Then he’d better go and wait for them at the harbour.",
      "hurt",
      "I’ll take him back tonight, then. Can he have the rest of the goose to take with him?",
      -6,
    ),
  ],
  whatDoYouWant: [
    line(
      "And what did you tell him?",
      "pleased",
      "I said that I wanted somebody who’d tell me when I was being stupid, because nobody here ever does. He said that he could do that, and he started with my hat.",
      7,
    ),
    line(
      "Be careful. People will always want something from you.",
      "calm",
      "I know, and he does want something. He wants somebody to talk to at night, because it’s dark under the boat.",
    ),
  ],
  wasHeGuilty: [
    line("Yes. I’m sure.", "hurt", () =>
      killedSomebodyInnocent()
        ? "The guard at the stairs says that he told them he hadn’t done it, and that he went on saying it right until the end. I thought that you’d want to know, if nobody had told you."
        : "Then I suppose that it was fair. It didn’t look fair from the roof. He looked just like anybody.",
    ),
    line(
      "No, I’m not sure. I gave the order anyway.",
      "hurt",
      "Then why did you do it? You don’t have to tell me now. But I’d like you to tell me one day, when you’ve thought about it.",
      4,
      { tr: [0, -1, 0, 0, -1], later: ["whyYouOrderedIt", 3, 3] },
    ),
  ],
  lineOnTheWall: [
    line(
      "Then everybody eats less, and we begin with the palace.",
      "calm",
      "In that case I’m going to draw another line, higher up than that one, so that we’ll notice it before we get there.",
      4,
    ),
    line(
      "What would you do?",
      "calm",
      "I’d buy some from Byblos while we still had plenty. If you wait until you need it, then they all know that you need it, and they’ll ask for more.",
      4,
    ),
  ],
  hiddenBread: [
    line(
      "No, it can’t. I’ll find you a box with a lid, because of the mice.",
      "pleased",
      "Thank you. There’s a piece in there that I’ve been keeping for you as well, but you’re not to eat it unless you really have to.",
      8,
    ),
    line(
      "I want you to trust me about this.",
      "hurt",
      "I do trust you. But I trusted you last time as well, and it stopped.",
      -4,
    ),
  ],
  prayedForBread: [
    line(
      "No. None of it was ever because of you.",
      "hurt",
      "Are you sure? I thought that maybe nobody was doing it properly, and that if I did, it would stay.",
      9,
    ),
    line(
      "The gods can see that you’re trying.",
      "afraid",
      "Then I’ll do it standing up from now on, so that I can’t fall asleep.",
      0,
      { tr: [0, 0, -1] },
    ),
  ],
  funnyAtSupper: [
    line(
      "Then say it again tomorrow at supper, and I’ll be listening.",
      "pleased",
      "I said it, and you laughed before I’d got to the end, so I could tell that you’d been waiting for it. I didn’t mind. I liked it that you’d waited.",
      7,
    ),
    line(
      "Tell it to me anyway.",
      "calm",
      "I said that the ambassador was eating as if somebody might come and take the plate away. ... You see? You’d have had to be looking at him.",
      4,
    ),
  ],
  goodAtWhat: [
    line(
      "You saw that I wasn’t listening, and you came and told me to my face.",
      "pleased",
      "Is that something that you can be good at? I suppose that hardly anybody here does it. They just tell each other.",
      7,
    ),
    line("You’re good at waiting.", "hurt", "That’s only because I have to do it so often.", -4),
  ],
  ambassadorAlone: [
    line(
      "Yes. But come to me first, and we’ll work out what you’re going to say.",
      "pleased",
      "I said it just as we’d planned, and then he asked me if I really did think that the hat was too big. We hadn’t planned for that, so I told him the truth, and he laughed until he had to take it off.",
      6,
    ),
    line(
      "Yes, all by yourself.",
      "hurt",
      "I’ve been. He was very polite to me the whole time, and it was horrible. It would have been easier if he’d shouted.",
    ),
  ],
  blessingGiven: [
    line(
      "I’d like to hear one of them anyway.",
      "calm",
      "I was going to say that you’d always told me to find out what I was good for. I did what you told me, and this was what I found, so I didn’t see how you could be angry about it.",
      4,
    ),
    line(
      "I’m not angry. I’m only sorry that you lay awake over it.",
      "pleased",
      "I’m not sorry. I listened to the river, and by the time that it got light, I was sure.",
      4,
    ),
  ],

  // The cat, from cat.js. {cat} is filled in.
  catFathersDeath: [
    line(
      "No. I went and sat in the boat house until it was dark.",
      "hurt",
      "Could we go there now? We don’t have to tell anybody where we’re going.",
      9,
      { tr: [0, 0, 0, 0, -1] },
    ),
    line(
      "Yes, because I had to.",
      "hurt",
      "Didn’t anybody mind that you weren’t crying? I think that I’d have minded, if I was him.",
      -1,
    ),
  ],
  catPriestsRight: [
    line(
      "Yes. They’d be right about it.",
      "calm",
      "You took a long time to say it. But thank you for saying it.",
      2,
    ),
    line(
      "I hope that they are. I honestly don’t know.",
      "calm",
      "Then I’ll hope it too, and there’ll be two of us.",
      6,
    ),
  ],
  catNobodysFault: [
    line(
      "You can be angry with me for a while, if it helps.",
      "hurt",
      "I can’t be, because you didn’t do anything. I’ve tried it, and it doesn’t work.",
      5,
    ),
    line(
      "I think that you’re sad, and being angry is easier.",
      "hurt",
      "It was easier. I wish that you hadn’t told me, because now I can’t do it any more.",
      5,
      { tr: [0, -1] },
    ),
  ],
  catUncertainDays: [
    line(
      "I think about my father, and whether he can hear me.",
      "calm",
      "Do you talk to him? Then I’m going to tell {cat} about today, in case it works for cats as well.",
      6,
    ),
    line(
      "I try to think about the harvest instead.",
      "calm",
      "I do that too, with my lessons. It works for a little while, and then it comes back.",
      3,
    ),
  ],
  catSittingTogether: [
    line(
      "Of course. We’ll just sit.",
      "hurt",
      "{cat} always used to lie just there, where your foot is. ... I wasn’t going to tell anybody that I minded.",
      6,
    ),
    line(
      "Do you want to tell me about it?",
      "hurt",
      "No. ... It’s only that {cat} always knew when I’d had a bad day, and came and sat on my feet, and I never had to explain it.",
      4,
    ),
  ],
};
