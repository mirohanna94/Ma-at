// What is said when a pharaoh's wife has taken the throne, or when the husband whom she married afterwards wants an heir of his
// own, and when a child is adopted. `f` is as in marriage.js, and `dead` is the pharaoh whom she had killed.

// ---- The page that opens the new reign

export const TAKES_IT = {
  wife: (f) => [
    `You are ${f.new} now. Yesterday you were the wife of ${f.dead}, and you ate at the far end of his table. You closed his eyes yourself. You’d told them that somebody had to do it, and nobody else came forward.`,
    `${f.brother} stood behind you while they put the crowns on, with his bow still in his hand, and the whole court found that it had always admired you.`,
  ],
  husband: (f) => [
    `You are ${f.new} now. Yesterday you were the husband of ${f.dead}, and people asked you to pass things on to her. Everybody remembers how she came to the throne herself, so nobody at court is as shocked as they’re pretending to be.`,
    `Your ${f.boy} ${f.child} was brought in through the front door this morning. ${f.He} had never used it before.`,
  ],
};

// What became of the other wife's child on that night. It depends on how gentle she is.
export const FATE = {
  kept: (f) =>
    `${f.second} had pushed a chest against her door. You told the archers to leave it where it was. ${f.child} is alive, in the rooms on the garden side, because you found that you couldn’t give the order.`,
  oasis: (f) =>
    `You had ${f.second} and ${f.child} put on donkeys before it was light, with water for nine days, and sent to the oasis at Kharga. You told yourself that it was a kindness. It may even have been one.`,
  dead: (f) =>
    `${f.child} was in the way. That’s how your brother put it, and you didn’t ask him to put it differently. ${f.second} has gone home to her family, and she hasn’t said one word to anybody.`,
  none: (f) =>
    `${f.second} had gone down the garden stairs before anybody got to her door. Her family sent word that she’s with them, and that they’ve nothing more to say.`,
};

// ---- Her reign

export const BOY = {
  kept: (f) =>
    `You sent for me, Pharaoh. I’ve left ${f.child} with the nurse, because if you’re going to say something terrible then I’d rather that ${f.he} wasn’t holding on to my dress. I haven’t slept since that night. I keep thinking that somebody will tell you it was a mistake to leave us here. What are you going to do with ${f.him}?`,
  why: "Why didn’t you run when you could?",
  whyText: (f) =>
    `With a child on my arm, and your brother’s men at the harbour? And I’ll tell you something foolish. You fixed my hair once, or you looked at me as if you’d have liked to. I thought that anybody who’d been as unhappy in this house as you were wouldn’t do it to somebody else.`,
  adopt: (f) =>
    `${f.He}’ll be my own child, and ${f.he}’ll come after me. You’ll stay, and you’ll be ${f.his} mother too.`,
  adoptText: (f) =>
    `Yours. You’d do that? I’m saying yes. I don’t know whether I’m saying it because I’m afraid of you. I think that you know what that’s like.`,
  home: (f) => `Take ${f.him} home to your family, and bring ${f.him} up to be nobody in particular.`,
  homeText: (f) =>
    `Nobody in particular. That’s the best thing that you could have wished ${f.him}. We’ll go tonight, before you’ve had time to think about it. I’ll teach ${f.him} to weave.`,
  stay: "Nothing. You can both stay as you are.",
  stayText: (f) =>
    `As we are. Then I’ll go on pushing the chest against the door, Pharaoh, if you don’t mind. It’s got to be a habit.`,
  oasis: (f) =>
    `A man has come in from the oasis with a letter, my lord, and it’s from ${f.second}. She says that they arrived, and that there are more dates than she’d have believed, and that ${f.child} has learned to say “donkey”. She asks for nothing. She only says that she thought you might be wondering, and that if you weren’t, then I was to burn it.`,
  oasisSend: "Send them cloth, oil, and somebody who can teach.",
  oasisSendText: "I’ll send the teacher who talks too much, my lord. They’ll be glad of him out there.",
  oasisBurn: "I wasn’t wondering. Burn it.",
  oasisBurnText:
    "Yes, my lord. ... It’s very good papyrus, for an oasis. She must have carried it all that way in case she’d be allowed to write.",
  dead: (f) =>
    `It’s done, and you’ve got what we came for, so I wish that you’d eat something. You’ve been standing outside that room again. There’s nothing in there. I had it swept. I’d do it again for you, but I’d ask you not to look at me in the way that you did at breakfast, as if I’d thought of it by myself.`,
  deadOwn: "No. It was my order, and I’ll carry it.",
  deadOwnText:
    "Then carry it, but put it down when you eat. I’ve commanded men for six years, and the ones who couldn’t do that all died of something small.",
  deadBlame: "You could have said no to me.",
  deadBlameText:
    "To you? On that night? I don’t think that you saw your own face. But you can say that it was me, if it helps. I’m only a captain of archers. Nobody’s going to weigh my heart in front of a crowd.",
};

export const ALONE = {
  first: (f) =>
    `I’ll say this as carefully as I can, my lord. Nobody doubts that you can rule. You’ve had the tax lists corrected twice, and people are afraid of you in the right way. But you sit up there by yourself, and there’s nobody beside you, and nobody after you. There was a woman who ruled alone more than a hundred years ago, whose name was Tausret, and she was good at it too. When she’d gone, the throne went to a man whom nobody had ever heard of, and he put his own picture over hers in her own tomb.`,
  again: (f) =>
    `It’s about who comes after you, my lord. I know. But three governors have written to me this month to ask, and they’ve all used the same words, so I think that they must have met. I’d sleep better if there were a name that I could give them.`,
  why: "Why does it have to be a husband? No pharaoh was ever asked to find himself one.",
  whyText:
    "It doesn’t have to be, my lord, and I said the same to them, although not quite so well. A husband would quiet them for a year or two. A child would quiet them for good. You could have the second without the first, if you took somebody else’s and brought it up.",
  alone: "I got rid of one husband so that nobody could put me aside. I’ll rule alone.",
  aloneText:
    "Yes, my lord. I’ll write to the governors. I’ll tell them that you’re married to the Two Lands, and they’ll think it over for quite a while before they notice that it isn’t an answer.",
};

export const SUITORS = {
  text: () =>
    `I’ve three names for you, my lord. I should say that each of them was told how your last husband died, because I didn’t think it was right to leave it out. There were seven names before that.`,
  back: "Tell me about the others again.",
  not: "None of them. I’ll stay as I am.",
  notText: "I’ll tell them gently, my lord. I expect that one or two of them will be relieved.",
  take: (name) => `Marry ${name}.`,
  officer: {
    label: () => "An officer from the southern forts",
    text: (f) =>
      `${f.name} is one of the commander’s officers, my lord. The army would be delighted. He says very little, and he’s built his own boat. When I told him about your last husband he asked only one question, which was whether the guard had been changed since.`,
  },
  governor: {
    label: (f) => `Brother to the leader of ${f.city}`,
    text: (f) =>
      `${f.name} is a younger brother in the house that leads ${f.city}, my lord. He’s clever, and he knows it, and he’s kind to his secretary, which I always look for. The governors would feel that they’d got something. He asked me who’d be sitting nearer to you at table, he or the vizier.`,
  },
  harpist: {
    label: () => "Plays the harp at the harbour temple",
    text: (f) =>
      `${f.name} plays the harp, my lord, and he’s nobody at all. I put him on the list because you stopped to listen to him twice, and you were late for the grain counters both times. The people would sing about it. The court would laugh, although not where you could hear.`,
  },
  wedding: {
    any: (f) =>
      `I’m told that we’re married. I signed something. I’d like to say one thing tonight, and then I won’t say it again. I know what happened to the last one. I’m not asking you about it. I’d only like to be told, if I ever begin to do whatever it was that he did.`,
    guarded: (f) =>
      `It was a very fine ceremony, and I thought that you did it well. I’ve had my bed put on the side by the window. I hope that you don’t mind. I sleep better when I can see the door.`,
    brave: (f) =>
      `Your brother shook my hand today, and he went on holding it for rather a long time, and he smiled at me. I smiled back. I expect that we understand each other. Now, is there anything to eat? Nobody feeds the husband at these things.`,
  },
  promise: "He put me aside for somebody else, a little at a time. Don’t do that.",
  promiseText:
    "No. I can see that it would be a bad idea. I think that it was a bad idea even before the archers.",
  joke: "You’re quite safe. I only do it when I’m bored.",
  jokeText:
    "That’s a joke. It is a joke, isn’t it? You’ve got a very still face, did you know that? I expect that I’ll learn to read it.",
};

export const WANTS_HEIR = {
  text: (f) =>
    `I’ve been trying to find a good way of saying this, and I’ve decided that there isn’t one. I’d like a child. I know that you can’t. I’ve known since before we were married, and I thought that I wouldn’t mind. But I held the gardener’s baby this morning while he got a stone out of his shoe, and I didn’t want to give it back.`,
  textHeir: (f) =>
    `I’ve been trying to find a good way of saying this. ${f.heir} is a fine child, and I’ve got nothing to say against ${f.heirHim}. But ${f.heirHe} isn’t mine, and ${f.heirHe} isn’t yours either, and when I die there won’t be anybody in the world who has my father’s chin. I’d like a child of my own. I thought that I wouldn’t mind, and it turns out that I do.`,
  known: "Do you know that somebody once said that to me, in this room?",
  knownText:
    "He said it to you. Yes, I know. I’ve thought about that more than about anything else. I nearly didn’t tell you. Then I thought that not telling you was how it began, the last time.",
  adopt: "Then let’s take a child who needs somebody, you and I together.",
  adoptText:
    "Somebody else’s. I’d thought that you’d shout. I don’t know if it’s the same. But I didn’t know whose the gardener’s baby was either, if it comes to that, until he told me.",
  allow:
    "Then have one, with a woman who’s willing. Bring it here, and I’ll love it. I’ll show you how it should have been done.",
  allowText:
    "You’d do that? After what it did to you? No, I can see that it’s because of what it did to you. I don’t know what to say. I’d prepared for nearly everything, and I’d hidden the fruit knife.",
  no: "No. I’ll never be put through that again.",
  noText: "No. I thought that you might say so. I’m sorry that I asked. Shall I put the lamp out?",
};

export const HIS_CHILD = {
  text: (f) =>
    `This is ${f.child}. I’ve carried ${f.him} the whole way from the harbour, because I didn’t trust anybody else to do it, and my arm’s gone to sleep. ${f.His} mother didn’t want to come to the palace. She said to tell you that she isn’t anybody’s rival, and that ${f.he} likes to be sung to. You said that you’d love ${f.him}. You needn’t do it all today.`,
  hold: (f) => `Give ${f.him} to me.`,
  holdText: (f) =>
    `There. Mind ${f.his} head. ${f.He}’s looking at the crown. I don’t think that anybody’s ever looked at it before as if they only wanted to put it in their mouth.`,
  far: "Put the cradle on your side of the palace.",
  farText: (f) =>
    `On my side. Yes. I understand. I’ll go round by the garden with ${f.him}, so that you won’t be woken.`,
};

export const HIS_SIGNS = {
  sandals: (f) =>
    `I’m sorry that I’m late. I went for a walk by the harbour, and I met somebody whom I used to know, and we got talking. No, you wouldn’t know the name. Is there any of the fish left?`,
  sandalsSee:
    "He has gone for a walk by the harbour on nine evenings out of ten, and he’s come home with somebody else’s thread sewn into his hem.",
  who: "Who is she?",
  whoOpen: (f) =>
    `She mends nets. There. I’ve been saying it in my head for weeks, and it’s much shorter aloud. I didn’t tell you, because I was afraid of what you’d do. I’m not ashamed of that. I think that anybody would be.`,
  whoGuarded: "She? I don’t know what you mean. It was a man I was at school with. He’s in rope.",
  calm: "I’m not going to hurt her, or you. I’d only like not to be lied to.",
  calmText:
    "I believe you. I think that I do. You must see that it’s harder for me than it would be for another man, because I know which stairs they came up.",
  threat: "You know what happened to the last one.",
  threatText:
    "Yes. I think about it every night, when you blow the lamp out. I’m glad that we’ve finally talked about it.",
  quiet: "Pass him the fish, and say nothing.",
  child: (f) =>
    `I’ve found out where your husband walks to, my lord. There’s a house behind the rope makers with a blue door. A woman lives there who mends nets, and she’s got a child of about a year old. I got close enough to see the ears. I don’t think that there can be two families in Egypt with those ears.`,
  bring: "Have them both brought here, kindly, and given rooms.",
  bringText: (f) =>
    `Kindly. I’ll say that word to the men twice, my lord. ... They’re here. He was standing in the courtyard when they came in, and he sat down on the edge of the well. He’d thought that I was coming about something else.`,
  sendOff: "Have the woman and the child put on a boat to Kush.",
  sendOffText:
    "They’ve gone. He went to the house this evening and he knocked for a long time. Then he came home and asked what there was for supper. I didn’t like how quietly he asked it, my lord.",
  watch: "Leave them alone, and keep watching.",
  watchText: "Yes, my lord. I’ve taken the room across the street. It smells of tar.",
  letter: (f) =>
    `I’ve got something here that he wrote, my lord. It was folded inside a harp string, so that somebody could take it to the barracks. He says that the lady will be alone after the feast. He says that he’s not a cruel man, and that he only wants to be the one who’s still there in the morning. He says, “She did it to him, so she’ll be expecting it, so be quick.”`,
};

export const HIS_MEND = {
  t: "You’re afraid of me, aren’t you?",
  text: {
    any: "Yes. Every day. I thought that it would wear off. It’s a strange way to be fond of somebody.",
    guarded: "Afraid? No. Why? Should I be?",
  },
  oath: "I’ll have your name carved beside mine, so that nobody can say that you were never here.",
  oathSub: () => "The priests won’t like it",
  oathText: {
    works:
      "Beside it, and not underneath? He isn’t on any of your walls. I’ve looked. I’d thought that there would be a place all ready, where I’d be left out as well. I’d like that very much.",
    not: "On a wall. You had his name on walls, before. I’ve seen where it was. They did it very neatly.",
  },
  truth: "I had him killed, and I’ve been sorry on every night since. I won’t do it again.",
  truthText: {
    works:
      "Nobody’s ever heard you say it, have they? I can tell, because you looked surprised. I’m not a priest, and I can’t do anything about it. But I’m glad that I know which one of you I’m married to.",
    not: "I see. Thank you for telling me. I hadn’t known for certain that it was you who gave the order. I’d let myself hope that it was the brother.",
  },
  gift: "Choose your own guards for our door. All of them.",
  giftSub: "Costs 4 gold",
  giftText: {
    works:
      "Mine? Then if I wake up at night I’ll know the man who’s coughing. I didn’t know how tired I was until you said it.",
    not: "And who’ll choose the ones who guard the guards? No, it’s a kind thought. I’ll pick some.",
  },
  leave: "It can wait. Sleep well.",
};

export const HIS_WARM = {
  text: () =>
    `I slept the whole night through, did you know that? I only noticed when I’d woken up. I’d moved my bed away from the window a week ago, too, because of the draught, and I’d forgotten all about seeing the door. I thought that I ought to tell you.`,
  a: "I noticed. You snore when you aren’t frightened.",
  aText: "Then you must have had a very quiet year. I’m sorry about the ones to come.",
  b: "I’m glad that it was you.",
  bText:
    "Out of seven names? I heard about that. I was fourth. I’d like it carved somewhere that I was fourth.",
};

// ---- Adopting

export const ADOPT = {
  text: () =>
    `Then we’ll need a contract and two witnesses, my lord, and that’s all. It’s been done by stable masters, so it can be done by a pharaoh. I’ve asked where there’s a child who needs somebody, and whom somebody would be willing to give up. Would you like to meet one of them?`,
  not: "Not today.",
  notText: "There’s no hurry, my lord. I’ll see that they’re all fed until you’ve made up your mind.",
  street: {
    label: (f) => `${f.child}, from a street in Thebes`,
    sub: (f) => `${f.age} years old. An orphan who carries water`,
  },
  city: {
    label: (f) => `${f.child}, from ${f.city}`,
    sub: (f) => `${f.age} years old. The youngest of the ruling house there`,
  },
  boy: {
    label: (f) => `${f.child}, ${f.second}’s ${f.boy}`,
    sub: (f) => `Your husband’s ${f.boy}. ${f.where}`,
  },
  streetSays: {
    any: () =>
      `Are you the pharaoh? The man said that you would be. He made me wash twice. I carry water up from the river to the brewers, and it’s eleven jars a day, and I’ve only ever broken one. If this is about the jar, I’ve told them already that it was a goat.`,
    timid: () =>
      `I didn’t do anything. The man said that I wasn’t in trouble, but people always say that at the beginning. I carry water for the brewers. Somebody else is doing it today. Will they let me have it back afterwards?`,
    guarded: () =>
      `I’m quite well, thank you. I carry water. I’ve got somewhere to sleep. What did you want to know it for?`,
  },
  citySays: {
    any: (f) =>
      `I had a speech, Pharaoh, and my mother made me say it all the way here on the boat. It’s about how honoured ${f.city} is. Do you want to hear it? There are four of us at home, and I’m the last, so nobody’s ever asked me to make a speech before.`,
    timid: (f) =>
      `Good morning, Pharaoh. ${f.city} is honoured. That’s the beginning of it. I had the rest of it on the boat, and I think that I was sick on it.`,
    guarded: (f) =>
      `Good morning, Pharaoh. I’ve been told that I’m not to say how I feel about it until you’ve decided. So I’m honoured.`,
  },
  family: "Who looks after you at the moment?",
  familyStreet:
    "I do. My mother went to the west when the sickness was here. There’s a woman at the brewery who leaves the end of the bread on the wall, and she pretends that she’s forgotten it. I think that she’s forgotten it every day for two years.",
  familyCity:
    "My nurse, and my brothers, when they remember. My father said that it was the greatest thing that could happen to our house. My mother said so as well. Then she went to see about the ropes on the boat for quite a long time.",
  want: "What would you like most in the world?",
  wantText: {
    any: "A dog. Not a hunting one. Just one that would wait for me.",
    generous:
      "Could the others come too? There are three of them who sleep where I sleep. I mean, they needn’t come. Could somebody take them some bread?",
    grasping:
      "One of those rings. I wouldn’t wear it. I’d only keep it, and then if things went wrong again I’d have it.",
    brave:
      "To see what’s past the end of the river. Everybody says that there isn’t anything, and none of them has been.",
  },
  take: "Come and live here. You’d be my child, and this would be your house.",
  took: {
    any: "For how long? ... Oh. You mean for all of it.",
    guarded: "All right. I’ll keep my sandals by the door, though, if nobody minds.",
  },
  tookLast: "Show me which door.",
  other: "Thank you for coming to see me. I’d like to meet somebody else.",
  askBoy: (f) =>
    `Then I’ll have ${f.him} brought to you, my lord, and ${f.his} mother with ${f.him}, because I don’t think that anybody could carry ${f.him} away from her. The people will talk about this for a hundred years. I couldn’t tell you what they’ll say.`,
  askBoyLast: "Let them talk.",
};

export const ADOPTED_LATER = {
  bed: (f) =>
    `I wanted to ask you something about ${f.child}. ${f.He} still hasn’t unpacked. There’s a bundle under the bed with a cup in it, and some bread, and the good sandals, and ${f.he} ties it up again every night. The maids wanted to put it all away. I told them to leave it. I thought that you might like to say something to ${f.him}, or not say something. I wasn’t sure which.`,
  bedSay: (f) => `I’ll tell ${f.him} that nobody’s going to send ${f.him} back.`,
  bedSaid: (f) =>
    `${f.He} thanked you very politely, and then ${f.he} went and checked the bundle. But this morning the cup was on the shelf. It was only the cup. I didn’t say a word about it.`,
  bedGive: (f) => `Put a better pair of sandals in the bundle, and don’t tell ${f.him}.`,
  bedGave: (f) =>
    `${f.He} found them. ${f.He} came and stood in my door with one on each hand, and asked who else knew. I said that you did. ${f.He} thought about it for a while. The bundle’s still there, but ${f.he}’s stopped tying it so tightly.`,
  bedLeave: "Have it unpacked. This is a palace.",
  bedLeft: (f) =>
    `It’s been done. ${f.He} didn’t make any fuss. There’s a new bundle now, and it took the maids a week to find out where.`,
  woman: (f) =>
    `I’m sorry to trouble you, Pharaoh. They’ve let me in as far as this, and I didn’t think that they would, so I’ve still got my apron on. I’m from the brewery at Thebes. I only wanted to know if ${f.child} is eating. ${f.He} never did like the crust. I used to leave it out on the wall, you see, and I’ve gone on doing it, and now it’s only the birds.`,
  womanStay: (f) => `Come and bake here, where ${f.he} can find it.`,
  womanStays: (f) =>
    `Here? In the palace? I’d need my own peel. I couldn’t work with somebody else’s. ... Would I be allowed to tell ${f.him} that I hadn’t really forgotten it?`,
  womanGold: "Give her something for all the bread.",
  womanPaid: (f) =>
    `That’s far too much for crusts. I’ll take it, because I’d be a fool not to. But you didn’t say, Pharaoh. Is ${f.he} eating?`,
  womanNo: (f) => `${f.He} has another life now. It’s better if ${f.he} doesn’t see you.`,
  womanGoes: "Yes, Pharaoh. I expect that you’re right. I’ll stop leaving it out.",
  father: (f) =>
    `Life, prosperity and health to you, Pharaoh. I’ve brought ${f.child}’s winter cloak, which was left behind. And as I happened to be here, there’s the matter of the canal at ${f.city}. I thought that, now that we’re family, it wouldn’t have to go through the governor.`,
  fatherYes: "I’ll have the canal seen to.",
  fatherYesText: (f) =>
    `I knew that we’d understand each other. It’s a great thing to have a child so well placed. I’ll look in again after the harvest.`,
  fatherNo: (f) => `${f.child} isn’t a door that you can use.`,
  fatherNoText: (f) =>
    `No. No, I see. My wife said that you’d say that. She’s outside with the cloak. It isn’t cold enough for one yet. She only wanted to see ${f.him}.`,
  fatherSee: (f) =>
    `Go and see ${f.him} first. Then come back and tell me whether you still want to talk about a canal.`,
  fatherSeeText: (f) =>
    `I went, Pharaoh. ${f.He} showed us ${f.his} room. ${f.He} was being the host, and ${f.he} gave us figs. I don’t remember what I was going to say about the canal.`,
  nurse: (f) =>
    `I look after ${f.child}, Pharaoh, and there’s something that I need to know. ${f.He} asks about everything, all day long. ${f.He} asked what the moon’s for. One day ${f.he} is going to ask me what happened to ${f.his} father. I’d like to know what I’m to say, because I’ll only get to say it for the first time once.`,
  nurseTruth: (f) => `Tell ${f.him} to come and ask me, and I’ll tell ${f.him} the truth.`,
  nurseTruthText: (f) =>
    `All of it? Then I’ll say that it’s a question for you. You’ve got a few years, Pharaoh. I’d start thinking about how it begins.`,
  nurseLie: "Say that he fell ill, and that it was quick.",
  nurseLieText: (f) =>
    `Yes, Pharaoh. It’s what I’d want to hear. There are about two hundred people in this palace, though, and every one of them will have to say the same thing, for ever.`,
  nurseSay: "What would you say?",
  nurseSayText: (f) =>
    `I’d say that the people who loved him hurt each other, and that none of it was ${f.his} fault. It’s true, as far as it goes. It’s what comes after it that I wouldn’t know how to say.`,
};

// What somebody who grew up like that remembers when they are crowned themselves.
export const REMEMBERS = {
  truth:
    "The woman who brought you up had your father killed. She told you so herself, when you asked, and she didn’t look away.",
  lie: "They told you that your father died of an illness, and that it was quick. You found out when you were eleven, from a gardener.",
  none: "Nobody ever told you how your father died. You noticed how quiet it went when you asked.",
  street:
    "You used to carry water to the brewers at Thebes, eleven jars a day. You still can’t watch somebody spill any.",
};
