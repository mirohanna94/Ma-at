// What is said when somebody who leads soldiers is told to go, and answers that he's taking them with him. {Leader} is the
// person, and {he}, {him} and {his} follow whoever it is. Lines that name a slider are for somebody at that end of it.

export const DEFIES = {
  first: {
    dismiss: "So I’m to go home and sit in the shade, am I?",
    exile: "You’re throwing me out of Egypt?",
    execute: "You’d have me killed, in front of my own men?",
  },
  any: "Then I’ll be taking half of your army with me, Pharaoh. I’ve eaten with those men every night, and I’ve buried their brothers, and most of them couldn’t tell you the colour of your eyes. You can stand here and watch who walks behind me.",
  harsh:
    "Then I’ll take half of your army when I go, and you’re welcome to come and stop me. You bought them their spears, Pharaoh, and that’s all that you ever did. I taught them who to point them at, and I can teach them again before supper.",
  generous:
    "Then I’m afraid that I shan’t be going by myself, Pharaoh. When their children were ill it was my door that they knocked on, and when the bread was late it was my bread that they ate. I never asked them for anything back. I’ll ask them today, and I think that you’ll lose half of your army by it.",
  grasping:
    "Then I’m taking what’s mine, Pharaoh, and that’s half of your army. Do you think that they live on what comes from your granary? I’ve been paying them out of my own chest since the flood, and a man remembers whose hand the gold was in.",
  timid:
    "I didn’t want to say this, Pharaoh, and my hands are shaking, as you can see. But there are men down there who’ve told me that where I go, they’ll go, and I believe them. I think that it’s half of your army. Please don’t make me find out.",
  asks: {
    mine: {
      t: "Those are my soldiers.",
      any: "They’re Egypt’s soldiers, Pharaoh, and Egypt is a long word for a man who’s hungry. When did you last sit down with them? I’m not asking you to shame you. I only want you to count the days, because they have.",
    },
    where: {
      t: "Where do you think you’d take them?",
      kush: "Up the river. The king in Napata gives land to anybody who brings his own spears, and he doesn’t ask what you did before.",
      libya:
        "West, to the Meshwesh. They’ve always got room by the fire for people whom you’ve thrown out, Pharaoh. It’s half of what they’re made of.",
      coast:
        "Along the coast road. There are forty little kings there, and every one of them is afraid of the next one, and every one of them pays.",
    },
  },
  ask: { t: "Then go and ask them. I’ll wait." },
  self: {
    t: "No. I’ll go down and ask them myself.",
    sub: "They’ll remember whether they’ve seen you before",
  },
  selfAway: {
    t: "No. I’ll write to them myself, and he can carry it.",
    sub: "They’ll remember whether they’ve met you",
  },
  chains: { t: "Hold him. He isn’t to reach the door.", sub: "His men will hear of it" },
  back: {
    t: "Sit down. I spoke too soon, and you’ll keep your place.",
    sub: "Everybody in the room will have heard",
  },
  backed:
    "Thank you, Pharaoh. I’ll sit, then. I think that we understand each other better than we did this morning, and I’ll see to it that nobody in the camp hears how close it was. They’ll only hear that you changed your mind.",
};

export const WAITING = {
  here: "{He} has gone down the steps, Pharaoh, and I can see the whole yard from here. All of them have stood up. {He}’s talking to them now, and {he} isn’t shouting, which I’d have preferred. Nobody has moved yet, on one side or the other, and I can’t tell you what it means.",
  selfHere:
    "They were sitting in the shade with their bowls when you came down, and they stood up, all of them, and {leader} stood up on the cart where everybody could see {him}. {He} said what {he} had to say, and then you did. You asked them where they wanted to be tomorrow. Nobody has answered. Somebody at the back has put down his bowl.",
  chains:
    "They took {him} by the arms before {he} got to the door, Pharaoh, and {he} let them. But one of the kitchen boys has run down to the camp already, and I couldn’t stop him. It’s gone very quiet down there. It was noisy a moment ago.",
  away: "{Leader} went straight down to {his} boat, Pharaoh, and it’s been six days. I’ve had a man standing on the roof since then, looking up the river, and he hasn’t seen anything but fishermen. No runner has come from {city}, and no boat. If it had gone well somebody would have told us, and if it had gone badly, I think that somebody would have told us that as well.",
  wait: "Wait.",
};

// {memory} is something you did on one of your visits to them: see camp-text.js.
export const KILLED = {
  open: "{He} asked who was coming with {him}, Pharaoh, and nobody got up. So {he} asked again and began to say names, and the men whose names they were looked at the ground. Then somebody said that you were the one who {memory}, and that he’d never seen {leader} do it. {Leader} called him a dog and drew a sword on him. We killed {him} there, Pharaoh. A lot of us did it at once, so that it wouldn’t be any one man who had. We said that {he} was a traitor to you, and I believe that {he} was. The men would like to hear it from you.",
  asks: [
    {
      t: "What did {he} say, at the end?",
      text: "{He} wasn’t angry any more, Pharaoh. {He} looked surprised. {He} said, “But I fed you,” and there’s a man in my company who hasn’t been able to eat since then, because it was true.",
    },
    {
      t: "Would any of you have gone?",
      text: "Some of them thought about it, Pharaoh. I’d be lying if I said that they hadn’t. A year or two ago I think that most of us would have been in the boats before {he} had finished talking.",
    },
  ],
  right: {
    t: "You did right, and I’ll come and tell them so myself.",
    text: "They’d washed the ground before you came, Pharaoh, but you stood on the place all the same, and they saw that you knew which place it was. I think that they’ll sleep tonight. I don’t know that I shall.",
  },
  sorry: {
    t: "I sent {him} away. I never asked anybody to kill {him}.",
    text: "No, Pharaoh. You didn’t. I’ll tell them that you said so, and I’ll tell them that you weren’t shouting when you said it. They thought that they were doing something for you, and they’ll be a while working out what it was that they did.",
  },
  bury: {
    t: "Bury {him} properly. {He} led you for a long time.",
    sub: "Costs 1 gold",
    text: "We’ll carry {him} ourselves, Pharaoh. There were some who wanted to ask you for that and didn’t dare. They’ve wrapped {his} sword up with {him}, and they’ve cleaned it first.",
  },
};

export const ALONE = {
  open: "{He} stood there and asked who was coming, Pharaoh, and nobody said yes and nobody said no. We looked at our feet. After a while {he} got into the boat by {himself}, and {he} sat with {his} back to us. Nobody tried to stop {him}, and I thought that you ought to know that as well, because I was one of the men who didn’t.",
  asks: [
    {
      t: "Why didn’t anybody go?",
      text: "I don’t think that it was for your sake, Pharaoh, if you’ll let me say so. We don’t know you very well. But it’s a long way to go behind one man, and most of us have mothers here.",
    },
  ],
  stay: {
    t: "Then I’d better come and let you know me.",
    text: "They’d like that, Pharaoh, although not one of them will say it to you. If you do come, come in the evening, when they’ve eaten. They’re no good to talk to before that.",
  },
  enough: {
    t: "You stayed. That’s enough for me.",
    text: "I’ll tell them, Pharaoh. I’ll say it just as you said it.",
  },
};

export const SPLIT = {
  open: "I’ve counted twice, Pharaoh. {Gone} men have gone with {leader}, and {stayed} of us are still here. It wasn’t done in anger. {He} asked, and they began to get up, one here and two there, and they went round the camp saying goodbye to people. There were brothers who went one each way. They took their spears with them, and some of them left their shields, and I don’t know if that was meant as a kindness.",
  all: "They’ve gone, Pharaoh. All of them. {He} hardly had to ask, because their bundles were tied already. {Gone} men walked down to the boats behind {leader}, and the last of them put out the cooking fires before he left, so that nothing would burn. There’s nobody in that camp now but an old man and a dog, and the dog is upset.",
  asks: [
    {
      t: "What made them go with {him}?",
      text: "{He} was there, Pharaoh. That’s what they said to me when I asked them. They didn’t say that {he} was good, or that you were bad. When their bread was late, or one of them died, {he} was there, and they looked up and saw {him}.",
    },
    {
      t: "Where are they going?",
      kush: "Up the river to Kush, Pharaoh. The king there feeds anybody who comes with a spear.",
      libya:
        "Into the west, Pharaoh, to the Meshwesh. They asked for all of our water skins, and we gave them.",
      coast: "Along the coast road, Pharaoh, to whichever king will pay for them.",
    },
  ],
  // While the boats are seen to leave.
  sang: {
    text: "The boatman who took them has told me how it was, Pharaoh. They got in without a word, one after another, and nobody looked at the ones on the bank. When they were out in the middle of the river somebody began to sing, and then all of them did, and the men who had stayed behind knew the song as well.",
    ask: "Did those on the bank sing?",
    answer:
      "He says that they moved their lips, Pharaoh. He’s an honest man, and he wouldn’t swear that he’d heard anything.",
    end: "Thank you for telling me.",
  },
  let: {
    t: "Let them go. I won’t have Egyptians killing Egyptians.",
    text: "Then I’ll call the runners back, Pharaoh. Some of the men who stayed had been told to sharpen their spears, and I’ve seldom seen people so glad to put something down.",
  },
  pardon: {
    t: "Send after them. Whoever comes home within the month is forgiven.",
    text: "I’ll send somebody whom they know, Pharaoh, and I’ll send him without a weapon. I can’t promise you that anybody will turn round while the others are looking. But they’ll have heard it, and it’s a long walk, and there are the nights.",
  },
  chase: {
    t: "Go after them, and bring them back.",
    sub: "This will be a battle, against men who were yours this morning",
  },
  battle:
    "We’ve caught up with them, Pharaoh, at a bend in the river. {Leader} has them drawn up in a line, and they’ve done it very well, because it’s what we taught them. Our men can see faces that they know.",
  caught:
    "It’s over, Pharaoh. When the line broke, most of them sat down where they were, and they threw their spears towards us and not at us. {Leader} is dead. I’ve got {back} of them here who’d like to come home, and they’re asking me what you’ll do with them, and I said that I’d ask you.",
  caughtOpts: [
    [
      "They may come home. It’s finished.",
      "Then I’ll take them back to their beds, Pharaoh. The others have been sleeping with the empty places next to them.",
    ],
    [
      "Give them another place, a long way from here, and another captain.",
      "That’s wiser than I’d have thought of, Pharaoh. They’ll be ashamed for a year, and nobody there will know what it’s about.",
    ],
  ],
  beaten:
    "We couldn’t do it, Pharaoh. I gave the order twice. The men went forward, and they got close enough to hear their own names being called, and after that I didn’t have a line any more. {Leader} could have finished us, and {he} let us walk away. {He} told me to give you {his} greetings.",
};

export const CHAINED = {
  held: "Nobody came, Pharaoh. The men heard of it, and some of them walked up as far as the gate, and they stood there until it was dark and then went back to their bowls. {Leader} is downstairs. {He} keeps asking me what the noise is, and I’ve had to tell {him} that there isn’t any.",
  heldOpts: {
    exile: [
      "Put {him} on a boat out of Egypt tonight, before anybody is awake.",
      "It’s done, Pharaoh. {He} asked whether anybody had come down to the water, and the boatman told {him} yes, because he’s a kind man.",
    ],
    kill: [
      "{He} raised an army against me. {He}’ll die for it.",
      "It was done before sunrise, Pharaoh, and the men know about it. They haven’t said anything. They cleaned their spears all morning, and nobody had told them to.",
    ],
  },
  freed:
    "They came for {him}, Pharaoh. I’ve never heard anything like it. They didn’t shout, they only walked, and your guards looked at how many there were and stepped to one side. They broke the door and carried {him} out. And then they went on walking, down to the boats. {Gone} of them. Two of your guards went as well.",
  freedAnswer: ["Count who’s left, and shut the gate.", "It won’t take me long to count them, Pharaoh."],
};

// ---- Before it comes to that ----

export const THREAT = {
  noble:
    "I’ve sailed here to say this to your face, Pharaoh, because it isn’t something for a letter. You’ve put {men} soldiers in {city}, and I’ve looked after them for you, and I’ve never complained about it. But a city that keeps an army ought to keep its own taxes. I’d like ours to stay at home this year. I think that the men would like it too.",
  general:
    "I’ve been your commander for a good while now, Pharaoh, and I’ve {men} men at Thebes who get up when I tell them to and lie down when I tell them to. I think that a man in my place should have more to show for it than a new belt every flood. I want forty deben of gold. I’d rather that you gave it to me than that I had to explain to them why you hadn’t.",
  asks: [
    {
      t: "Is that a threat?",
      any: "It’s arithmetic, Pharaoh. There are the men, and there’s the distance between them and you, and there’s me in the middle. I’m not asking you to be frightened. I’m asking you to count.",
      open: "Yes, I suppose that it is, Pharaoh. I practised saying it another way on the road here, and it still came out as one.",
      timid:
        "No, Pharaoh. No, I wouldn’t call it that. I only thought that you’d want to know how things stood, before they stood any worse.",
    },
    {
      t: "Do the men know that you’re here?",
      any: "They know that I’ve gone to speak for them, Pharaoh. They didn’t ask what I’d say.",
      guarded: "Some of them do, and some of them don’t. I’d sooner that you didn’t know which, Pharaoh.",
    },
    {
      t: "What happens if I say no?",
      any: "Then I’ll go home, Pharaoh, and we’ll both lie awake. I haven’t thought further than that, and I don’t think that you want me to.",
      harsh: "Then you’ll find out what your soldiers think of you, Pharaoh. I already know.",
    },
  ],
  give: {
    noble: ["{City} can keep its taxes this year.", "It sends nothing at the next harvest"],
    general: ["You’ll have your gold.", "Costs 4 gold"],
    text: "I knew that we’d be able to talk to each other, Pharaoh. I’ll tell the men that you’re a reasonable person. I’ll tell them how I found it out.",
  },
  move: {
    t: "No. And your soldiers are leaving for {other} in the morning.",
    sub: "If they still do what I say",
    go: "They went, Pharaoh. They were slow about it, and a few of them looked back at {leader} from the boats, but they went. {He} stood on the quay with {his} arms folded until the last boat was round the bend, and I saw {him} count them.",
    refuse:
      "The boats were ready at sunrise, Pharaoh, and they’re still ready. The men have told me, very politely, that they’ll go when {leader} says so. I asked {leader}, and {he} said that {he} hadn’t heard of any order. I’ve let the boatmen go home.",
  },
  no: {
    t: "No. Go home.",
    text: "I will, Pharaoh. I’ll tell them that I asked.",
  },
  finish: {
    t: "You don’t lead anybody any more. Get out of Egypt.",
    sub: "{He} has {men} soldiers who may see it differently",
  },
};

// ---- What comes back later ----

export const LATER = {
  cameBack: {
    role: "Soldier who went away",
    open: "I went with {leader}, Pharaoh. I’ve walked for nineteen nights to say so, because I didn’t want anybody else to say it for me. We were promised land, and what we got was a hole in the ground with a mat over it, and I’m older than the man who gives me my orders there. There are twelve more of us behind the brick kilns, and they’re waiting to see whether I come out again.",
    asks: [
      {
        t: "Why did you go?",
        text: "My friend stood up, Pharaoh, and so I stood up. I’ve had a great deal of time to think of a better reason, and I haven’t found one.",
      },
      {
        t: "What is {leader} doing?",
        text: "{He} drills us every day, and {he} looks north the whole time. {He} doesn’t say your name. I think that {he} means to come back, Pharaoh, and I don’t mean the way that I have.",
      },
    ],
    take: {
      t: "Go and fetch the twelve. You’re soldiers of mine.",
      text: "They won’t believe me, Pharaoh. I’ll have to bring out somebody’s bread to prove it.",
    },
    work: {
      t: "You can stay in Egypt, but you won’t carry a spear again.",
      text: "That’s fair, Pharaoh. My father was a farmer, and I ran away to be a soldier so that I wouldn’t have to be one. He’ll laugh for a week.",
    },
    beat: {
      t: "Beat them, all thirteen, where the others can see it.",
      text: "He took it without a sound, Pharaoh, and so did the others. The men watched it, as you’d said. I don’t know what it is that they learned from it.",
    },
  },
  letter: {
    open: "To the pharaoh, from {leader}, who used to be of {city}. The king here has given me a house with a tree. I have {gone} men, and they are well, although they complain about the bread, as they did in your time. I wake in the night and think that I can hear the river, and it is only the wind in that tree. I will come home with all of them if you give me your word that nobody will be punished for it. If you do not, I will come home anyway.",
    asks: [
      {
        who: "vizier",
        t: "Can I believe this?",
        any: "I believe the part about the tree, Pharaoh. The rest of it was written by somebody who wants something, and he’s told us himself what he’ll do if he doesn’t get it.",
      },
    ],
    home: {
      t: "You have my word. Come home, all of you.",
      text: "The letter has gone, Pharaoh, with your seal on it. I put it in the hand of a man who knows the way, and he said that he’d never carried anything so light that weighed so much.",
    },
    men: {
      t: "Write to the men, and not to {him}. There’s bread for each one who comes.",
      sub: "Costs 4 grain",
      text: "I’ll have it read out by the wells, Pharaoh, where people have to stand and wait. {He} can’t stop them from drinking.",
    },
    no: {
      t: "Burn it.",
      text: "It’s burned, Pharaoh. I noticed that it was good papyrus. Somebody over there means to go on writing letters.",
    },
    homeCame:
      "{Leader} came home as {he}’d said, Pharaoh, with {back} men walking behind {him}, and {he} gave me {his} sword with the handle towards me. {He}’s asked for nothing but a field. The men have gone back to their old camp, and they’ve found that somebody kept their pots.",
    menCame:
      "They’ve been coming in all week, Pharaoh, by twos and threes, mostly after dark. I make it {back} so far. The first ones asked for bread, and the later ones asked whether it was true that the first ones had been given any.",
    fine: "Good. Let them sleep.",
  },
  returns: {
    open: "{Leader} is coming home, Pharaoh, and {he} hasn’t asked. A shepherd saw them on {road}, walking in step, with our own standards in front. {He} has the {gone} men who left with {him}, and the ones whom {he}’s been given since then. They’re going to {city}. They’ll be there tomorrow, and they know every door in it.",
    asks: [
      {
        t: "What does {he} want?",
        text: "{He}’s told the villages that {he} only wants what was {his}, Pharaoh. {He}’s paid for everything that they’ve eaten on the way, and people have been coming out to look at {him}. That worries me more than the spears do.",
      },
    ],
    fight: { t: "Then we’ll meet {him} there.", sub: "This will be a battle" },
    talk: {
      t: "Open the gate, and give {him} {city} back.",
      text: "{He} walked in through the gate as if {he}’d been out for the morning, Pharaoh, and people had put lamps in their windows. {He} sent you a jar of honey. I’ve had somebody taste it.",
    },
    battle:
      "That’s our own standard in front of them, Pharaoh, and that’s {leader} beside it, looking for you. {He}’s taught them to stand the way that {he} taught us.",
    won: "They broke at the third try, Pharaoh, and {leader} stayed where {he} was when they ran, and that was the end of {him}. Some of our men had carried {him} on their shoulders once. They carried {him} again this evening, and I let them.",
    wonAnswer: "Let them.",
    lost: "{He} has {city}, Pharaoh. It was over before noon. {He} opened your stores and gave away the grain in the street, a sack to each door, and {he} let our men go home with their boots on. The people are calling {him} their leader again, and {he}’s sent to say that {he}’ll be loyal to you, in {his} own way, if you’re loyal to {him}.",
    lostGeneral:
      "{He} beat us, Pharaoh, and then {he} did what {he}’d come for. {He} opened your stores at {city} and took the gold and all the grain that {he} could carry, and {he} let our men go home. They’re on their way out of Egypt again. {He} was singing.",
    lostAnswer: "Leave me alone for a while.",
  },
  child: {
    role: "Child of {leader}",
    open: "They told me that I wouldn’t be let in, Pharaoh, and I’ve been let in, so now I’ve forgotten what I was going to say. You sent my father away, and his own soldiers killed him. I’m not here to shout. My mother would like his ring, and nobody will tell her who has it.",
    openF:
      "They told me that I wouldn’t be let in, Pharaoh, and I’ve been let in, so now I’ve forgotten what I was going to say. You sent my mother away, and her own soldiers killed her. I’m not here to shout. My father would like her ring, and nobody will tell him who has it.",
    asks: [
      {
        t: "What do they say about it at home?",
        text: "They’ve stopped saying it when I come in, Pharaoh. My grandmother says that a man who feeds dogs shouldn’t be surprised. I didn’t like that, because I know some of those soldiers, and one of them taught me to swim.",
      },
    ],
    find: {
      t: "Somebody down there has it. I’ll go and ask them for it.",
      text: "A man came up to you before you’d finished the question, Pharaoh, and he had it on a string round his neck, inside his shirt. He said that he hadn’t stolen it. He’d been waiting for somebody to come.",
    },
    gold: {
      t: "Take this home with you.",
      sub: "Costs 1 gold",
      text: "Thank you, Pharaoh. I’ll say that you were kind. I think that she’d still rather have had the ring.",
    },
    no: { t: "That is what happens to traitors.", text: "Yes, Pharaoh. That’s what they told me you’d say." },
  },
};

// When it happened at court, and the city needs somebody.
export const SUCCEEDED = {
  text: "{leader} is leading {city} now, Pharaoh. I asked the elders there for a name, and it’s the one that they gave me, because there wasn’t time to ask for three. The soldiers have been told whom they answer to. You may like to sail there and see how they took it.",
  answer: "I’ll do that.",
};

export const STANDOFF_NOTES = {
  killed: "{Leader} tried to take the soldiers of {city} with {him}, and they killed {him} as a traitor.",
  alone: "{Leader} was sent away, and asked the soldiers of {city} to come. Nobody did.",
  split: "{Leader} was sent away from {city}, and {gone} soldiers went too.",
  chained: "{Leader} was put in chains, and the soldiers of {city} stayed in their camp.",
  backed: "You told {leader} to go, and then you told {him} to stay.",
  threat: "{Leader} came to you to talk about how many soldiers {he} has.",
};
