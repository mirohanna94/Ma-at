// Words for the cargo boats: their names, the part of the workers' wall that shows them, and what is said when one sinks.

// The first four carried soldiers under Ahmose and the pharaohs after him, or were taken from the names of such ships.
export const BOAT_NAMES = [
  "Wild Bull",
  "Northern",
  "Rising in Memphis",
  "Falcon",
  "Heron of the Reeds",
  "Beloved of Hapi",
  "Lady of the Sycamore",
  "Two Brothers",
];

export const BOAT_NOTES = {
  donkeys:
    "No boat had room for it, so donkeys are taking the {thing} to {city}. They need about a season to get there.",
  built: "A new cargo boat has gone down into the river at Memphis. They’ve named her the {boat}.",
  sank: "The {boat} has sunk near {city}, with everything that was on board.",
  sankInTime: "The {boat} has sunk near {city}. Her boatmen swam to the bank with some of what was on board.",
  raised: "Divers have brought up {found} {thing} from the {boat}.",
};

// In the workers' menu.
export const BAND = {
  title: "Cargo boats",
  about:
    "One of them carries as much as ten feluccas, and she takes your metal first. When no boat has room, donkeys do it. They need about a season. For the rest of her time she fetches stone from Aswan, thirty-six blocks at a time, because nothing else can carry so much weight.",
  none: "You have no cargo boat.",
  waitingPlain: "The {boat} is tied up at Memphis. She’s a small one, and carries as much as six feluccas",
  waiting: "The {boat} is tied up at Memphis",
  sailing: "The {boat} is carrying {things} to {city}",
  donkeys: "Donkeys are carrying {things} to {city}, {when}",
  fetching: "The {boat} is going to and fro with stone from Aswan",
  stone: "{things} waiting at Aswan for a boat.",
  building: "A new one is being built at Memphis, and she’ll be ready when this season ends.",
  inTheYard: "The boatmen are building a new one. They’ll need {time}.",
  yardWaits: "There’s a boat half built, and nobody is working on her. Send a crew of boatmen to finish her.",
  build: "Build another boat",
  needs: "Takes {cedar} and {linen}. The boatmen need two seasons, or one with two crews to help them",
  needsPlain: "Takes {cedar} and {linen}. It’ll take the carpenters three seasons",
  buildFromAcacia: "Build one from acacia",
  needsAcacia: "Takes {acacia} and {linen}. Your woodcutters know how to get timbers for her out of acacia",
  beingBuilt: "The carpenters at Memphis are building a new one. They’ll need {time}.",
  worn: "The boatmen say that the {boat} needs mending before she sails again.",
  waits: "The {boat} is staying at home until she’s mended.",
  mendWith: "Mend her with {wood}",
  mendTakes: "Takes {things}",
  unshaped: "Takes {things}, and a woodcutters’ guild to cut it into pieces that fit",
  letHerSail: "Let her sail as she is",
  letHerSailTakes: "She may not come home",
  torn: "The sail of the {boat} is torn. Each of her journeys takes a month longer.",
  newSail: "Give her a new sail",
  have: "You have {cedar} and {linen}.",
  boatmen:
    "You have no guild of boatmen at home. The carpenters can build you a boat, but they waste a third of the wood, and she’ll be smaller and easier to lose. Nobody will tell you when she needs mending, either.",
  where:
    "Traders fetch cedar from Byblos, if you send for it at court. The weavers of Sais send you linen while they’re at home.",
};

// The master of the boatmen, when a boat comes home that won't come home many times more.
export const WORN = {
  open: "The {boat} is home, Pharaoh, and everything on board is dry. I went under her floor with a lamp this morning, and I could see daylight through her side. She got here today. I wouldn’t like to promise you the next time. If you give me the wood, I’ll have her sound again before she’s needed.",
  again:
    "It’s the {boat} again, Pharaoh. She’s come home once more, and my men kissed the quay. The gap in her side is as wide as my thumb now. I know what you said the last time, and I said that I’d ask again, so I’m asking.",
  asks: [
    {
      t: "Which wood is better for it?",
      mood: "calm",
      text: "Neither of them, once it’s in and wet, Pharaoh. Cedar comes in long planks, so I’d only need a couple of beams. Acacia grows as crooked as an old man’s finger, so somebody has to cut it into hundreds of small pieces that fit each other, and my people can’t do that. Woodcutters can, if they’ve learned it in a guild. She’ll last just as long either way.",
    },
    {
      t: "How bad is she?",
      mood: "hurt",
      text: "I’ve seen worse boats sail for another two years, Pharaoh, and I’ve seen better ones go down the same week. I can tell you that she’s weak, and that every season makes her weaker. Which day it happens is between her and the river.",
    },
  ],
  cedar: "Mend her with cedar.",
  acacia: "Mend her with acacia.",
  mended: {
    cedar:
      "Two beams, and you won’t find the place afterwards, Pharaoh. I’ll have the old planks for my cooking fire, if nobody wants them. They burn beautifully.",
    acacia:
      "It’ll look like a mended pot, Pharaoh, but she’ll hold. My grandfather used to say that a boat of acacia is really four hundred small boats that have agreed to go the same way.",
  },
  // When nothing in the store would mend her.
  noWood: "I don’t have the wood. What can we do?",
  getWood: {
    none: "Then it has to come from Byblos, Pharaoh, and that’s eight months, if nobody robs them on the way. The prince there takes gold, and he takes papyrus if it’s the kind that a guild makes. He won’t look at the other sort.",
    coming:
      "There’s cedar on its way from Byblos already, Pharaoh, so I’d only ask you to let her wait for it. She’d be tied up until then, and somebody else would have to carry what she carries.",
    logs: " It’s a pity, because there’s acacia lying in your store. But it’s only logs, and we’ve no guild of woodcutters to make anything else out of it.",
  },
  sendPapyrus: "Send the guild’s papyrus to Byblos.",
  sendGold: "Send gold to Byblos.",
  sent: "I’ll tell the trader tonight, Pharaoh. And until the cedar’s here? I can keep her tied up, and then nobody drowns, but nothing gets carried either.",
  keep: "Keep her at home until there’s wood.",
  kept: "Thank you, Pharaoh. I’ll tie her up in the shade, so that she doesn’t dry out and open any further. Whatever she’d have carried will have to go some other way.",
  ready:
    "There’s wood for the {boat} now, Pharaoh. She’s been tied up all this time, and there are ducks living under her steering oar. I can begin on her in the morning, if you’ll let me have it.",
  herSail: "Is there anything else wrong with her?",
  sail: "Her sail’s in rags as well, Pharaoh. It won’t sink her, but it makes her slow. While I’ve got her out of the water, shall I ask for linen?",
  newSail: "Yes. Give her a new sail.",
  sailed:
    "Then she’ll come round the bend looking like a bride, Pharaoh, and I’ll have to tell my men to stop touching it.",
  oldSail: "The old one will do.",
  oldSailed: "It’ll do, Pharaoh. She’ll only be late.",
  risk: "She got home today. Let her sail as she is.",
  risked: [
    "Then I’ll put my best swimmers on her, Pharaoh, and I’ll look at her again when she’s back.",
    "Yes, Pharaoh. I’ll choose men without children for her, if I can find any.",
  ],
};

export const SUNK = {
  open: "I’ve bad news from the river, Pharaoh. The {boat} has gone down near {near}, on her way to {to}. There were {crew} men with her, and {dead} of them have drowned. The rest walked into {near} yesterday. She was carrying {lost} {thing}, and all of it’s on the bottom.",
  ruined:
    "I’ve bad news from the river, Pharaoh. The {boat} has gone down near {near}, on her way to {to}. There were {crew} men with her, and {dead} of them have drowned. The rest walked into {near} yesterday. She was carrying {lost} {thing}, and the river has spoiled all of it.",
  alsoSank: "There was {also} on board as well, and that went down with her.",
  alsoSpoiled: "There was {also} on board as well. Some of it floated ashore, but nobody can use it now.",
  openInTime:
    "I’ve bad news from the river, Pharaoh. The {boat} has gone down near {near}, on her way to {to}. There were {crew} men with her, and {dead} of them have drowned. She was carrying {aboard} {thing}. Her boatmen could feel that she was going, and they tied up what they could and swam to the bank with it, so {saved} {thing} is on its way again by donkey. The other {lost} {thing} is on the bottom.",
  ruinedInTime:
    "I’ve bad news from the river, Pharaoh. The {boat} has gone down near {near}, on her way to {to}. There were {crew} men with her, and {dead} of them have drowned. She was carrying {aboard} {thing}. Her boatmen could feel that she was going, and they got {saved} {thing} to the bank before she filled. Donkeys are taking that on. The river has spoiled the rest.",
  asks: [
    {
      t: "Who were the men who drowned?",
      mood: "hurt",
      text: "They were all from {home}, Pharaoh, as boat crews usually are, because a captain takes the people he knows. Two of them were a father and his son. I have the names here, and I asked for them to be written down before the goods were.",
    },
    {
      t: "What does it mean for {to}?",
      mood: "calm",
      text: "They’ll be sitting beside cold fires for a while, Pharaoh, because the next load hasn’t left yet. If there’s another boat, it can go on her. If there isn’t, it’ll go by donkey, and then they’ll be waiting for about a season.",
    },
  ],
  whoWaits: "What does it mean for the builders?",
  builders:
    "They’ll have to wait for their stone, Pharaoh. A donkey can carry one of those blocks, perhaps, and they need hundreds. A felucca would go straight to the bottom with a load like that. If there’s another boat, she’ll bring what she can. If there isn’t, it stays at Aswan until you’ve built one.",
  dive: "Send divers down for the {thing}.",
  dived:
    "There are fishermen at {near} who can stay under for longer than I’d like to watch, Pharaoh, and I’ll have them there by tomorrow. It’s deep in that place and they won’t see their own hands, so don’t count on all of it. You’ll hear in a month. That leaves the families of the {dead} who drowned.",
  leave: "Leave it where it is. I won’t lose anybody else for it.",
  left: "I’ll tell them, Pharaoh. The fishermen will go down for it by themselves, of course, once nobody’s looking, but at least nobody will have sent them. That leaves the families of the {dead} who drowned.",
  onlyFamilies: "What should I say to the families of the drowned?",
  onlyFamiliesSaid:
    "I’d hoped that you’d ask, Pharaoh, because they’ve been asking me. There are {dead} households in {home} with nobody to feed them, and it’s a long time until the harvest.",
  feed: "Feed their families for a year.",
  fed: "They’ll have it before the week is out, Pharaoh, and I’ll send it by road. I don’t think that they’d want to see a boat just now. The captain is outside. He lived, and he’s been standing by the door since this morning.",
  words: "Tell them that I grieve with them.",
  said: "I’ll go to {home} and say it myself, Pharaoh, so that it doesn’t come from a messenger. They’ll thank me for it. Then they’ll ask what they’re going to eat, and I’ll have to think of something. The captain is outside, too. He lived, and he’s been standing by the door since this morning.",
  nothing: "The river takes people. They knew that.",
  silence:
    "They did know it, Pharaoh. I’ll leave out that you said it. The captain is outside. He lived, and he’s been standing by the door since this morning.",
  hear: "Bring him in.",
  forgive: "Send him home. I don’t need to hear it.",
  forgiven:
    "He’ll be glad of that, Pharaoh, or he’ll look as if he is. I’d have liked to know what happened out there, but I dare say that somebody will tell us in the end.",
};

// The captain. `truth` is what happened, and he may say that it was the river when it wasn't.
export const CAPTAIN = {
  role: "Captain of the {boat}",
  timid: "Forgive my hands, my lord, they’ve been like this since that day and I can’t make them stop. ",
  brave: "",
  river:
    "There’s a stretch near {near} that I’ve gone down since I was nine years old, Pharaoh, and I know where every bank of sand lies in it. This year there was one more. We hit it with the current behind us, and she turned sideways and filled before I could get the sail down. I’ve thought about it every hour since, and I still don’t know what I’d have done differently.",
  old: "Her planks opened, Pharaoh. She’s been taking in water since the flood, and I’d had two boys doing nothing but bailing. I told the harbour at Memphis that she needed new wood, and I had a letter written about it, and they said that there wasn’t any cedar. So we went on bailing. Near {near} she just came apart under us, quite slowly, like a basket.",
  warned:
    "Her planks opened, Pharaoh. You’d been told that she needed mending, and I know you had, because I was the one who asked for you to be told. I took her out all the same. I had two boys who did nothing but bail, and near {near} they couldn’t keep up any more, and she came apart under us, quite slowly, like a basket.",
  night:
    "It was dark, Pharaoh. I could tell you that it was the river, and I practised saying it all the way here, but the men who drowned had mothers who’ll hear the truth from the others. We were two days late. I thought that I knew the river well enough to go on after sunset, and I was wrong, and I heard them shouting, and I couldn’t see where they were.",
  asks: {
    men: {
      t: "What do your men say?",
      river: {
        who: "crew",
        mood: "calm",
        text: "It was the middle of the day, Pharaoh, and I was at the front with the pole, because he always puts somebody there. I had it in the water when we struck. It went from deeper than I could reach to nothing at all, between one push and the next.",
      },
      old: {
        who: "crew",
        mood: "hurt",
        text: "I was one of the two who bailed, Pharaoh. We used to joke that we’d moved the whole river from the inside of that boat to the outside. He asked for new planks at every harbour we came to. I was standing next to him when they told him no.",
      },
      night: {
        who: "crew",
        mood: "afraid",
        text: "I don’t want to say anything against him, Pharaoh, because he pulled me out by the hair. But I’d been asleep, and there were stars when I came up. I’ve told you what I saw. I’d be grateful if you didn’t ask me what it means.",
      },
      unsure: {
        who: "crew",
        mood: "calm",
        text: "I was lying down behind the cargo, Pharaoh, so I didn’t see anything until I was in the water. After that I only thought about where the bank was. You’d have to ask the captain. He was the one who was steering.",
      },
    },
    lived: {
      t: "How is it that you’re alive?",
      mood: "hurt",
      text: "I can swim, Pharaoh, and most of them couldn’t. I went back in three times and brought out two. I’m told that people in {home} have been counting it the other way, by how many I didn’t bring. I do that as well.",
    },
    swear: {
      t: "Would you swear to that before Maat?",
      honest:
        "I would, Pharaoh, now, if somebody will show me where to put my hand. I’d be glad of it. Nobody at home has offered to let me.",
      liarDevout:
        "I’d ... I’d rather not swear by her, Pharaoh. It isn’t that it’s not true. It’s only that a man can be mistaken about a thing like that, and she’d know, and I’d have to meet the others there one day.",
      liar: "Of course, Pharaoh. By Maat, and by anybody else you like. It was the river, and I’ll say so as often as you want to hear it.",
    },
  },
  trust: "It was the river. You’ll sail for me again.",
  trusted:
    "I didn’t expect that, Pharaoh. I’d given my good sandals to my brother before I came. I’ll go to {home} first, to the houses of the men, and after that I’ll go wherever you send me.",
  dismiss: "You won’t take a boat out for me again.",
  dismissed:
    "No, Pharaoh. I don’t think that I’d have found it easy to get into one. I know somebody who needs a man to mend nets.",
  punish: "You’ll cut stone until you’ve paid for what you lost.",
  punished:
    "How long is that, Pharaoh? ... No, I see. I’d only ask that somebody tells my wife, and that it isn’t one of the families from {home} who does it.",
  mend: "Have my other boats looked at before they sail again.",
  mended:
    "Thank you, Pharaoh. Look under the floor, where the planks meet, because that’s where nobody looks. I don’t know what you’re going to do with me, but I’ll be able to think about that instead of about the others.",
};

export const DIVERS = {
  open: "The fishermen have finished at the wreck, Pharaoh. They brought up {found} {thing} and sent it on to {to}. The rest has sunk into the mud, and they say that it can stay there. They tied a rope to the boat herself and looked her over while they were at it.",
  drowned:
    "One of them didn’t come up, I’m sorry to say. He’d gone down eleven times that day, and he told the others that he’d seen where the rest of it was.",
  what: "What did they find out about the boat?",
  river:
    "There’s a new bank of sand right across the deep part, Pharaoh, as hard as a floor, and she’s lying with her side against it. Nobody could have seen it from above. The old men at {near} hadn’t heard of it either.",
  old: "They could push their fingers in between her planks, Pharaoh, and in one place a whole hand. The wood was as soft as bread. They were surprised that she’d got so far.",
  night:
    "All her lamps were out on the front of the boat, Pharaoh, with their wicks burnt down. People only hang them there after dark. And she’s nowhere near the deep part, where anybody would steer who could see it.",
  wrongly: "So the captain told me the truth, and I sent him to cut stone.",
  letGo:
    "I’ll send for him today, Pharaoh. It’s only been a month. He’ll have learned what the dust does to your chest, but he’ll come home, and I’ll have it read aloud in {home} that it wasn’t his fault.",
  lied: "So he lied to my face. Take his boat away from him.",
  removed:
    "It’s done, Pharaoh. I asked him about the lamps, and he sat down on the floor. I think that he’d been waiting for somebody to say it.",
  enough: "Thank them, and see that they’re paid.",
};

// What comes back three and nine months later.
export const LATER = {
  wife: {
    role: "Wife of the captain",
    open: "My husband was captain of the {boat}, Pharaoh, and you sent him to the quarry. I’ve walked there to see him. He says that it was a bank of sand, and he’s said so in his sleep since the day it happened, and a man doesn’t lie in his sleep. He isn’t a strong man. He knows about water. Could you tell me how much of it he still has to pay?",
    how: {
      t: "What does he say about me?",
      mood: "calm",
      text: "He says that you had to blame somebody, Pharaoh, and that he’d have done it too, if he’d been you. That’s the kind of man he is. I don’t say it. I only thought that you ought to know that one of us does.",
    },
    free: "He’s paid enough. Take him home.",
    freed:
      "I’d prepared so much more to say, Pharaoh. I’ll go now, before it gets hot. It’s four days, and he’ll want to know why I’m running.",
    pay: "Take him home, and take this for the months he lost.",
    paid: "He won’t know what to do with it, Pharaoh. But I will. There’s a small boat for sale at {near}, with hardly any leaks, and he’s going to pretend that he doesn’t want it.",
    keep: "He’ll stay until it’s paid.",
    kept: "Then I’ll move there, Pharaoh, and cook for him. People should live where their husbands are. I’ll tell him that you were busy, because he’d like that better.",
  },
  brother: {
    role: "Brother of a man who drowned",
    open: "I’m told that you put the captain of the {boat} to cutting stone, Pharaoh. My brother was one of the men who drowned. I went to the quarry to look at him, because I’d thought that it would help. He gave me his bread. I don’t know what to do about that, so I’ve come to ask you whether it’s been long enough.",
    free: "If you say that it’s enough, then it is.",
    freed:
      "I think I do say it, Pharaoh. I wouldn’t get into a boat with him. But my brother isn’t any less dead for each stone that he cuts, and I’ve watched him cut a good many.",
    keep: "No. He knew that it was dark.",
    kept: "Yes, Pharaoh. He did know that. I’ll go home, then, and I’ll tell our mother that somebody else remembers it as well.",
  },
  again: {
    role: "A boatman",
    open: "I’m the one who bails for the captain who lost the {boat}, Pharaoh, and I’d rather that he didn’t hear I’ve been here. You gave him another chance. He’s sailing after dark again. He says that you’re waiting for the goods, and that he won’t be late a second time. We’ve all got wives, so we drew straws for who’d come and tell you.",
    sure: {
      t: "Are you sure that it was dark the first time?",
      mood: "hurt",
      text: "I was in the water, Pharaoh, looking for the bank, and I couldn’t find it because there wasn’t any moon. I should have told you when you asked. He was standing next to me.",
    },
    stop: "Take the boat away from him.",
    stopped:
      "Thank you, Pharaoh. He’ll guess which of us it was, because I’m the one who can’t keep a secret. I think that he’ll be angry for a week, and after that I think he’ll sleep.",
    order: "Tell every captain that no boat of mine moves after sunset.",
    ordered:
      "Even if they’re late, Pharaoh? ... Then I’ll say it in just those words. There are captains who’ve wanted to hear that for twenty years, and they’ve never dared to ask.",
    leave: "Goods have to arrive. He knows the river.",
    left: "Yes, Pharaoh. That’s what he says too.",
  },
  poles: {
    open: "Do you remember the captain of the {boat}, Pharaoh, who found a bank of sand that nobody had known about? He’s been going up and down the river all this time with a boatload of poles. He puts one in wherever the water is less than a man’s height, and ties a red cloth to it. Nobody told him to. Other captains have started to do the same.",
    pay: "Give him people to help, and see that it’s done along the whole river.",
    paid: "He’ll be embarrassed, Pharaoh. He told me that he’d only meant to mark the one place. I’ll ask him to write down where the poles are as well, since the river will want to move them.",
    thank: "Tell him that I’ve heard about it.",
    thanked: "That’ll be enough for him, Pharaoh. I expect that he’ll put it on a pole.",
  },
  nets: {
    open: "I passed the man who used to be captain of the {boat}, Pharaoh. He’s mending nets on the dock at {near}. When a boat goes by he puts down the net and watches until it’s round the bend, and then he counts the people on it, out loud. The children have learned to do it with him. They think that it’s a game.",
    back: "Give him a boat again, if he wants one.",
    came: "I asked him this morning, Pharaoh, because I thought you might say that. He said no at once, and then he asked me which boat.",
    leave: "Let him mend his nets.",
    left: "Yes, Pharaoh. He’s good at it. I only thought that somebody should know that they’re being counted.",
  },
  fed: {
    role: "Widow of a boatman",
    open: "You sent us grain when the {boat} went down, Pharaoh, and I’ve come to say that we don’t need any more of it. My eldest has work at the ovens now. I’ve brought you back the empty sacks, because they’re good ones, and the man who delivered them wouldn’t tell me whom to give them to.",
    son: "What does your eldest want to be?",
    boat: "A boatman, Pharaoh. I’ve said no in every way that I know. I did wonder if you could forbid it. ... No. He’d only do it at night.",
    keep: "Keep the sacks.",
    kept: "I’ll make the little ones shirts out of them, Pharaoh. They’ll say that they’re wearing the palace, and nobody will believe them.",
  },
  unfed: {
    open: "I’m having trouble finding men for the boats at {home}, Pharaoh. They say that the {boat} went down with {dead} of their neighbours on board, and that nobody from the palace so much as carried a sack to the widows. They’ll sail for a merchant. They won’t sail for you.",
    pay: "Then carry it to them now, and say that it’s late.",
    paid: "I’ll say exactly that, Pharaoh. It’s a strange thing to be sent to say, and I believe that it’ll work better than anything clever would.",
    refuse: "Offer the men more, and they’ll come.",
    refused:
      "Some of them did, Pharaoh, at that price. They weren’t the ones that I’d have chosen. The good ones went on mending their roofs, and looked at me as if I were the weather.",
    nothing: "There’s nothing that I can give them. Sail with whoever will come.",
    sailed:
      "Then we’ll sail with fewer, Pharaoh, and slowly. I’ll tell them that you said there was nothing. They may even believe it, because they’ve seen the stores, and that’s better than what they believed yesterday.",
  },
};
