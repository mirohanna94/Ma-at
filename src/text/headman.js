// Words for the feluccas and the headman who speaks for everybody on the river. He is gruff or kind by nature, and that says
// nothing about whether he likes the pharaoh.

export const RIVER_NOTES = {
  built:
    "{count} new feluccas are on the river. They were built from acacia and papyrus, with linen for the sails.",
  given: "The river people have built {count} more feluccas with the gold that they were given.",
  hired:
    "The fishermen’s feluccas carried goods this season, so there was less fish, and people ate more from the stores.",
  hiredAgain:
    "The fishermen’s feluccas have been carrying goods for season after season. There’s hardly any fish, and people are angry about it.",
  tooFew: "There aren’t enough feluccas left to fish from, so people ate more from the stores.",
  sankOne: "An old felucca has sunk this season.",
  sank: "{count} old feluccas have sunk this season.",
};

// In the workers' menu.
export const RIVER_BAND = {
  title: "Feluccas",
  about:
    "Fishermen need {fishing} of them, and the others carry your goods. What doesn’t fit goes by cedar boat or by donkey.",
  have: "There are {all} on the river, and {spare} of them can carry for you",
  tooFew: "There are only {all} on the river, and the fishermen need every one of them",
  full: "They were full last time, and some of your goods had to walk",
  hired: "The fishermen will carry for you as well when this season ends",
  making: "{count} new ones will be ready when this season ends",
  given: "The river people are building {count} with your gold",
  mended: "They were all mended this year",
  build: "Build {count} feluccas",
  buildTakes: "Takes {acacia}, {papyrus} and {linen}, and a season",
  mend: "Have them all mended",
  mendTakes: "Takes {acacia} and {linen}",
  hire: "Hire the fishermen for a season",
  hireTakes: "Costs {gold}, and there’ll be less fish",
  give: "Give the headman gold for {count} more",
  giveTakes: "Costs {gold}, and takes a season",
  stock: "You have {acacia}, {papyrus} and {linen}.",
};

export const ROLE = "Headman of the river";

export const MEET = {
  kind: "Pharaoh, I’m the one the fishermen send when they want something, so I’m sorry that you haven’t seen me before now. This season we carried goods for you on our feluccas, and I thought that you ought to know who does it. There are {all} on the river. We fish from {fishing}, and the other {spare} are yours to fill whenever a season ends.",
  rude: "So this is where it all goes. I’m headman of the river, Pharaoh, and it was my people who carried your goods this season, although I don’t suppose that anybody mentioned it. There are {all} feluccas on the river. We fish from {fishing}, because we like to eat. The other {spare} will carry for you when a season ends, and that’s how many there are, however loudly somebody shouts at us from the bank.",
  asks: [
    {
      t: "What are they made of?",
      kind: "Acacia, Pharaoh, cut short, because the tree won’t give you a long plank. We push papyrus into the joints to keep the water out, and the sail is linen. Forty logs, enough reed for two hundred rolls, and ten bolts of linen will make five of them, if we do them together and nobody wastes anything.",
      rude: "Wood, Pharaoh. Acacia, and it’s as hard as your doorstep, and it comes in bits as long as my arm. There’s papyrus in the joints and a linen sail on top. We build them five at a time because it’s not worth lighting the fire for one.",
    },
    {
      t: "What if I have more than you can carry?",
      kind: "Then it goes on your cedar boat, if she’s at home, because she holds as much as ten of ours. After that it’s donkeys, Pharaoh, and they need a whole season. You could also hire the fishermen, and they’d leave their nets for a while, but I wouldn’t ask that of them every season. People notice when there’s no fish.",
      rude: "Then it walks, Pharaoh. You’ve donkeys, haven’t you? Or your cedar boat can take it, since she holds as much as ten of ours and sits at Memphis looking pleased about it. You can hire the fishermen too, once in a while. Do it every season and there’ll be no fish, and it’s me that they’ll come and shout at.",
    },
    {
      t: "How long does a felucca last?",
      kind: "As long as somebody looks after her, Pharaoh. The papyrus rots and the planks move, so once a year they should all come out of the water and be mended. If they aren’t, they go down one after another, and never when they’re empty.",
      rude: "That depends on who’s looking after her. Mend her once a year and your grandson can fish from her. Leave her two years and she’ll be on the bottom, with somebody’s cousin.",
    },
  ],
  promise: "Tell me when they need mending, and I’ll see to it.",
  promised: {
    kind: "I will, Pharaoh. I’ve waited a long time for somebody to say that, and I’d brought two more arguments with me in case you didn’t.",
    rude: "People have said that to me before. ... All right, Pharaoh. I’ll tell you, and then we’ll both see what you do.",
  },
  gold: "Take this, and build some more for your people.",
  golden: {
    kind: "For us, Pharaoh? They’ll be on the water by next season, and I know three families who’ll want to name one after you. I’ll try to see that it isn’t the one that leaks.",
    rude: "What do you want for it? ... Nothing? Well. They’ll be on the water next season, Pharaoh. I’d a few things that I was going to say, and I’ll keep them for another day.",
  },
  order: "Carry what you’re given. That’s all I need from you.",
  ordered: {
    kind: "Yes, Pharaoh. We always have. I’d only hoped that we might talk about it.",
    rude: "There it is. I told them that I’d be home by noon. We’ll carry it, Pharaoh.",
  },
};

export const TOO_MUCH = {
  kind: "Some of your goods left the landings on donkeys this season, Pharaoh, because we had no room left for them. My people stood there and watched them go up the road, and it didn’t feel right. There are ways to do something about it, if you’d like that.",
  rude: "I passed your goods on the road, Pharaoh, on donkeys. I was in a boat, so I’d time to look at them. If you’re going to have half of Egypt weaving and chopping for you, you’ll want something to put it in, and I haven’t got any more feluccas in my sleeve.",
  asks: [
    {
      t: "What would you do in my place?",
      kind: "I’d build more, Pharaoh, if you’ve the wood, because then you have them for good. Hiring the fishermen is quick, but you’d be borrowing people’s supper. And a cedar boat takes the heavy things off our hands, if you can get the cedar.",
      rude: "I’d not have let it come to this. But since it has, build more. Hiring the fishermen will get you through a season, and then they’ll want their boats back. And get another of those cedar boats if you must, so that we needn’t carry copper. It makes them sit like ducks.",
    },
  ],
  hire: "Then the fishermen can carry for me this season.",
  hired: {
    kind: "I’ll tell them tonight, Pharaoh. They’ll be glad of the gold, and their wives will be glad that somebody knows where they are. Only don’t let it become a habit.",
    rude: "This season, then. I’ll hold you to that. It’s not me who’ll have to explain to them why there’s bread and onions again.",
  },
  gold: "Here’s gold. Have some more built.",
  wait: "I’ll build more when there’s wood for them.",
  waits: {
    kind: "Then I’ll keep a place for them on the bank, Pharaoh. Until then the donkeys will do it. They get there in the end.",
    rude: "Then I’ll tell the donkeys. They’ll be thrilled.",
  },
};

export const MENDING = {
  kind: "I thought that you’d want to hear this from me while it’s still small, Pharaoh. It’s a year since the feluccas were out of the water. I went along the bank yesterday and pushed my knife into the joints, and it went in too easily on more of them than I like. None has sunk. I’d be glad to keep it that way.",
  rude: "Do you ever go and look at anything, Pharaoh, or do you just wait until it floats past? It’s a year since anybody touched those feluccas. The papyrus is rotten, the sails are more hole than sail, and I’ve men out there with one hand on the rope and the other one bailing, while your linen sits up on a plank so that it won’t get its feet wet. I want them mended.",
  again: {
    kind: "I’m sorry to come back about the same thing, Pharaoh, but the feluccas haven’t been mended, and they’re past the time when I could promise you anything. When they go, they go quickly. I’ve started to put the best swimmers in the worst ones.",
    rude: "It’s me again. No, don’t get up. I told you that the feluccas needed mending and you gave me a lot of words, and I can’t hammer words into a hull. They’ll go down, Pharaoh, and you’ll say that it’s a tragedy, and I’ll say that it’s a week’s work and a few logs that nobody would pay for.",
  },
  asks: [
    {
      t: "What happens if I leave them?",
      kind: "This season, probably nothing, Pharaoh. After that they’ll start to go down, one here and one there, and each season it’ll be more of them. Whatever is on board goes too. I can’t tell you which ones. If I could, I’d tell the men.",
      rude: "They sink. It’s a boat, Pharaoh, there’s only the one thing it does when you leave it. Not all of them at once. One, and then another one, so that you can get used to it.",
    },
    {
      t: "What do you need for it?",
      kind: "Acacia for the planks that have gone and linen to patch the sails, and it isn’t much for so many. If your stores are empty, I can buy both with a little gold. I know a man who’s honest for most of the week.",
      rude: "A bit of acacia and a bit of linen. You’ve probably got more than that holding a door open somewhere. If you haven’t, give me gold, and I’ll find it.",
    },
  ],
  store: "Take what you need from my stores.",
  stored: {
    kind: "Thank you, Pharaoh. We’ll have them out of the water one after another, so that there’s always somebody to carry for you. I’ll go and tell the men with the good arms that they can stop bailing.",
    rude: "Good. ... I’d got myself ready for a longer argument, Pharaoh, and now I don’t know what to do with it. I’ll go and hit something with a hammer.",
  },
  gold: "Take gold, and buy what you need.",
  wait: "They’ll have to last a while longer.",
  waits: {
    kind: "Then I’ll tell the men to stay close to the bank, Pharaoh. I’ll come back and ask you again, if you don’t mind it. I’d mind it more if I hadn’t.",
    rude: "Will you come and tell them that, or shall I? ... No. I thought it’d be me.",
  },
  tone: "Mind how you speak to me.",
  minded:
    "How should I say it, Pharaoh? I can say that the feluccas are a little tired. I can say it with a bow, if you like, and they’ll sink just the same. I’ve buried two men who were too polite to mention a leak, so I stopped being polite. Do you want them mended or don’t you?",
  // After that, for the ones who still have something to say about his manners.
  beaten: "Take him out and beat him for his tone.",
  beat: "The headman was beaten in the yard, Pharaoh, and he said nothing while it was done, which is unusual for him. When it was over he put on his shirt and said that you wouldn’t be troubled by him any more. He bowed as well. I didn’t care for the bow.",
  laugh: "Nobody else here talks to me like that. Don’t stop.",
  laughed:
    "Stop? I wouldn’t know how to, Pharaoh. My wife’s been trying for thirty years. ... You’re not what I expected. Now, about those planks.",
};

// What somebody notices when he says nothing.
export const CLUE = {
  child:
    "We went down to the river this morning, and I counted the feluccas. They used to look like ducks, and now they look like ducks when only the top is showing. There was a boy in one of them with a bucket. He was throwing the water out of the boat and back into the river, and when I waved he didn’t have a hand to wave with. Is it a game?",
  scribe:
    "It’s probably nothing, Pharaoh, but I was at the landing when the papyrus came in, and the bottom rolls were wet. The feluccas are lying lower in the water than I remember. I asked the headman about it, and he said that it was the river that had come up. It hasn’t come up. We measure it.",
  ask: "Send for the headman of the river.",
  childDrop: "Yes, it’s a game that boatmen play.",
  childDropped: "I don’t think that he was winning.",
  scribeDrop: "Then dry the rolls. Boats sit in water.",
  scribeDropped: "Yes, Pharaoh. I’ll write down that they do.",
  // He has been asked now, so he has to answer.
  kind: "Since you ask me, Pharaoh, yes. They ought to have been out of the water some time ago, and they need planks and sails. I’d seen it. I should have come, I suppose, and I kept finding other things to do.",
  rude: "Oh, you’ve noticed. Yes, Pharaoh, they’re rotten. They’ve been rotten for a good while. I didn’t come and say so, because nobody had asked me, and I’ve learned what I get for things that nobody has asked me.",
  why: "Why didn’t you tell me?",
  because: {
    silenced:
      "I told you once, Pharaoh, and you had me beaten for how I said it. I went home and thought about it, and I couldn’t find another way to say it, so I left it out.",
    hired:
      "You’ve had the fishermen’s feluccas from them for season after season, Pharaoh, and there are children in my street who can’t remember what a perch looks like. When people came to me and said that the boats were rotten, I thought, well, then they’ll soon have an end to it.",
    people:
      "You should hear how they speak of you along the river, Pharaoh. I’m their headman and not yours. If I run to the palace each time that something creaks, they ask me whose man I am.",
  },
  mended: {
    kind: "I’ll begin tomorrow, Pharaoh. I didn’t think that you’d do it. I’ll have to tell them that, and they’ll want to know what I said to you, and I didn’t say anything.",
    rude: "Hm. Well, then I’ll need the wood by tomorrow, Pharaoh, before one of us changes his mind.",
  },
  leaves: "I’ll think about it.",
  left: "Yes, Pharaoh. So did I, and you can see how far it got us.",
};

// He has paid for it himself, and would rather that nobody knew.
export const SLIP = {
  open: "I’ve a small puzzle here, Pharaoh. The feluccas have all been mended, every one, with new sails, and I can’t find it anywhere in the books. We didn’t send any wood, and we didn’t send any linen. So I asked the headman of the river where it came from, and he went red and told me to count my own things. Then his wife said that they used to have a roof over the yard.",
  asks: [
    {
      t: "He took his own roof down?",
      mood: "pleased",
      text: "The beams were acacia, Pharaoh, and good ones. The sails are harder to explain, but I did notice that there was nothing on any of the beds. He made me promise not to tell you. I’d like to point out that I only promised to write down nothing that wasn’t true.",
    },
    {
      t: "Why would he do that?",
      mood: "calm",
      text: "I asked him that as well. He said that you’d had enough people at your door this year who wanted something, and that he’d looked at the feluccas and he’d looked at his roof, and it wasn’t raining.",
    },
  ],
  back: "Send him wood and linen for a better roof than he had.",
  backed:
    "He’ll be furious with me, Pharaoh, and I’m looking forward to it. I’ll say that it was sent to the wrong house. He won’t believe that either.",
  gold: "Send him gold, and say who it’s from.",
  golded: "He’ll try to send it back, Pharaoh. I’ll go myself, and I’ll walk away quickly.",
  visit: "Bring him here. I want to thank him where everybody can hear it.",
  visited: {
    kind: "There’s no need for this, Pharaoh. They’re good boats, and I’m fond of a few of them. My father took down a wall for your father once, and nobody ever found out about it, so I thought that it was simply what one did.",
    rude: "Who told you? It was the scribe. I’ll put him in the river. ... It’s a roof, Pharaoh. I never liked it. Could you ask them to stop looking at me like that?",
  },
  quiet: "Then let him keep his secret.",
  quieted:
    "Yes, Pharaoh. I’ll write that they were mended, and that nobody knows by whom. I expect that he’ll be pleased with that, and very cold.",
};

export const DROWNED = {
  // From the vizier, when the headman had said nothing.
  silent:
    "A felucca has gone down near {near}, Pharaoh{cargo}. There were {dead} drowned. It wasn’t the wind, and it wasn’t a bank of sand, because there were people on shore who saw it. They say that she simply filled up, and that the ones on board were too tired from bailing to swim.",
  silentMany:
    "We’ve lost {count} feluccas, Pharaoh, and the last of them went down near {near}{cargo}. There were {dead} drowned. It wasn’t the wind, and it wasn’t a bank of sand, because there were people on shore who saw it. They say that she simply filled up, and that the ones on board were too tired from bailing to swim.",
  cargo: ", with {lost} {thing} on board",
  // From the headman himself, when he had asked.
  told: {
    kind: "I’ve come from {near}, Pharaoh. One of the feluccas went down there{cargo}, and {dead} of my people drowned. I’m not going to say that I told you. I practised not saying it all the way here. But they were alive when I asked you for the wood.",
    rude: "{dead} drowned, Pharaoh, at {near}{cargo}. I stood in this room and I told you, and I wasn’t nice about it, and I thought afterwards that I’d been too rough. I hadn’t. I should have thrown something.",
  },
  asks: [
    {
      t: "Didn’t anybody see that this was coming?",
      mood: "hurt",
      text: "Everybody on the river saw it, Pharaoh. I’ve spoken to four people this morning, and each of them told me that the feluccas haven’t been mended for more than a year. When I asked them why nobody had said so to us, they looked at their feet, and one of them said that I should ask the headman.",
    },
    {
      t: "Who were they?",
      mood: "hurt",
      text: "Fishermen, Pharaoh, the kind who carry for us when a season ends. The youngest was fourteen. He’d only gone along because somebody had to hold the bucket.",
    },
  ],
  feed: "Feed the families of the ones who drowned.",
  fed: "I’ll see to it today, Pharaoh.",
  headmanFed: {
    kind: "Thank you, Pharaoh. I’ll carry it to them myself. It’s better than going there again with nothing in my hands.",
    rude: "That’s decent of you, Pharaoh. It’s late, and it’s decent.",
  },
  nothing: "People drown. It’s a river.",
  said: "It is, Pharaoh. I’ll go and tell them that they should have known.",
  headmanSaid: {
    kind: "Yes, Pharaoh. I’ll try to forget that you said that, because I have to go on working with you.",
    rude: "It’s a river. ... I’ve lived on it for fifty years, Pharaoh, and I needed you to tell me that.",
  },
  send: "Bring me the headman.",
  noHeadman: "I don’t need to hear from the headman.",
  noHeadmanSaid: "As you wish, Pharaoh. I’d only say that the others are as old as she was.",
  // The headman, when he's asked why he kept quiet.
  confront: {
    kind: "I know why I’m here, Pharaoh. I’ve been sitting with one of the mothers since last night. I knew that they were rotten. I didn’t tell you, and I’ve been trying to work out since then whom I thought that I was hurting.",
    rude: "Yes, I knew. You needn’t shout it, Pharaoh. I knew it, and I told the men to be careful, and I didn’t tell you. I’ve carried two of them up the bank, so if you’ve something to do to me, it’ll have to wait its turn behind that.",
  },
  could: {
    t: "What would have made you tell me?",
    brave:
      "If I’d thought that you’d listen, Pharaoh. That’s all. It isn’t a great deal to ask of somebody, and I could have tried it and found out. I’ll have to think about that one for a good while.",
    timid:
      "If I hadn’t been afraid of you, Pharaoh. I got as far as your gate with it. I stood there from morning until the heat came, and there was a guard who asked me what I wanted, and I said that I was lost.",
  },
  speak: "From now on you tell me everything, however you like to say it.",
  speaks: {
    kind: "Then I’ll begin now, Pharaoh. The others are no better than she was. There are at least four that I wouldn’t let my own son step into.",
    rude: "However I like? You’ll be sorry that you said that. Then I’ll begin now. The others are just as rotten, and you’re standing here talking to me.",
  },
  replace: "You’re not headman any longer. The river can choose another.",
  replaced:
    "They’ll take a while to agree on one, Pharaoh, because they never agree on anything. I’ll show him where the bad ones are. I’d like to do that much properly.",
  punish: "You let them drown. You’ll go to the quarry for it.",
  punished:
    "Yes, Pharaoh. I’d thought that it would be that. There are people outside who’ve come to ask you to be gentle with me, and I’d be grateful if you didn’t tell them that I agreed with you.",
};

// Months later.
export const RIVER_LATER = {
  mended: {
    kind: "I’ve brought you a fish, Pharaoh. It’s from the crew of the third felucca from the end. When we had her out of the water, we found a plank under the mast that you could have eaten with a spoon. They’d been sitting on it, all four of them. They’d like you to have the fish.",
    rude: "I’m only here to give you this, Pharaoh. It’s a fish. We found a plank in one of the feluccas that was so rotten that there were crabs living in it, and there’d been four men sitting on top of it all year. They wanted to come and thank you. I said that you were busy and I’d do it. So. That’s it done.",
    ask: {
      t: "Whose felucca was it?",
      kind: "My sister’s boys have her, Pharaoh. I didn’t tell you that when I asked for the wood. I thought that you might think it was only about them, and then I thought that perhaps it was.",
      rude: "Mine. ... Well, I wasn’t going to say so while I was asking, was I? You’d have thought that it was only about me.",
    },
    eat: "Tell them that I’ll have it tonight.",
    eaten: "I’ll tell them, Pharaoh. They’ll ask how you had it cooked.",
  },
  daughter: {
    role: "Daughter of the headman of the river",
    open: "They told me to leave the fish in the kitchen, Pharaoh, but I asked if I could see you. You had my father beaten. I don’t say that he was polite, because I live with him and he isn’t. But he used to complain about the feluccas from the morning until we put out the lamp, and now he doesn’t say anything about them. We thought that we’d like it. We don’t. I think that he’s waiting for something.",
    what: {
      t: "What is he waiting for?",
      mood: "afraid",
      text: "I don’t know, Pharaoh. He goes down to the bank in the evening and looks at them, and then he looks up the hill at your house, and then he comes home. My brother is out in one of them every day. My father knows that. That’s what I don’t understand.",
    },
    sorry: "Tell him that I was wrong, and that I want to hear him complain.",
    sorried:
      "In those words, Pharaoh? ... He won’t believe me. I’ll say them, and he’ll shout at me for making fun of him, and then I’ll know that he’s better.",
    keep: "He should have minded his tongue.",
    kept: "He’s minding it, Pharaoh. That was what I came to tell you.",
  },
  old: {
    role: "Once headman of the river",
    open: "You’ll have forgotten me, Pharaoh. I was headman until those people drowned. The new one asked me to show him the river, so I’ve been out with him every day, and I’ve told him which ones leak and who drinks and where the bottom comes up. He writes it down. I never wrote it down. I came to say that he’s good, and that he’ll tell you when something’s wrong, because I made him swear to it.",
    why: {
      t: "Why did you make him swear?",
      mood: "hurt",
      text: "There’s a woman in my street who sets out one bowl too many, Pharaoh. She does it every evening, and then she puts it back. I see it from my door. I told him to come and stand in my door for an evening, and after that he swore.",
    },
    thank: "Then you’ve done the river a service.",
    thanked: "It’s a small one, Pharaoh, and I owe it a larger one. But thank you. I’ll go home by the bank.",
    help: "Stay with him, and be paid for it.",
    helped:
      "Paid, for telling somebody what I know? I wish that I’d thought of doing that before, Pharaoh. I’ll take it, and I know whose bowl it’ll go into.",
  },
  roof: {
    kind: "You were asked to keep out of it, Pharaoh, and you didn’t, so here’s what you did. We’ve a new roof. It’s so good that my wife’s sister has moved in under it. I thought that you should know what your kindness has cost me.",
    rude: "That roof, Pharaoh. It doesn’t leak. My wife’s sister heard that it doesn’t leak, and now she lives with us. I’d the finest quiet house on the river, with stars in it. I hope that you’re satisfied.",
    smile: "Shall I have it taken down again?",
    smiled: "... Don’t tempt me, Pharaoh. No. Leave it. The children like her.",
  },
};
