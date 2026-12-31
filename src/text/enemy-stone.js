// The words about the stones that an enemy puts up after beating you, with the pharaoh on the ground. The scenes are in
// src/events/enemy-stone.js, which fills in the {words}. Lines with `you` and `before` depend on whether it was the pharaoh who
// rules now who lost, or an earlier one, whose name is {king}.

// The keys are the same as in src/invasion/enemies.js.
export const STONE_LANDS = {
  kush: {
    home: "Kush",
    ruler: "king",
    title: "King in Kush",
    where: "beside the river road, two days below Napata",
    keeper: "Minds goats beside the road",
    beside: "the goats like the shade",
    people:
      "The old men take their grandchildren to see it, Pharaoh, and the children pat the snake for luck, so it’s been rubbed quite smooth. I didn’t pat it myself. I did think about it.",
  },
  libya: {
    home: "the western desert",
    ruler: "chief",
    title: "Chief of the Meshwesh",
    where: "at the last well, nine days out",
    keeper: "Draws water at the last well",
    beside: "it keeps the water skins cool",
    people:
      "They hang their water skins on it, Pharaoh, because it’s the only thing out there that stands up straight. They’ve never had a stone before, and I don’t think that they’re sure what you’re supposed to do with one. But they all know who it is.",
  },
  coast: {
    home: "the coast",
    ruler: "prince",
    title: "Prince of the coast",
    where: "outside the gate of Gaza",
    keeper: "Sells figs outside the gate of Gaza",
    beside: "my awning’s tied to the corner of it",
    people:
      "People tell each other to meet beside it, Pharaoh. They say that they’ll be at the pharaoh’s feet at noon, and they laugh, because it’s {his} feet that are in the air. There’s a man who sells figs there, and he does very well.",
  },
};

export const RUMOUR = {
  role: "Trader with donkeys",
  you: "I’ve just come back from {home}, Pharaoh, and I’ve been awake for three nights, wondering whether to tell you this. There’s a stone {where}. They put it up after the battle, and it’s a good one, taller than I am. Their {ruler} is standing up in it, and there’s somebody in front of him, face down, kissing the ground, with the snake on {his} forehead. My wife said that you’d hear about it from somebody, and that you’d want to know why it hadn’t been me.",
  before:
    "I’ve just come back from {home}, Pharaoh, and I’ve been awake for three nights, wondering whether to tell you this. There’s a stone {where}. They put it up after they’d beaten {king}. Their {ruler} is standing up in it, and {king} is in front of him, face down, kissing the ground, with the snake still on {his} forehead. I expect that nobody here ever spoke about it. My wife said that somebody ought to.",
  long: {
    t: "How long has it been there?",
    text: "Since the year after the battle, I should think, because there’s a path worn round it. I must have gone past it four or five times without looking up. It was my donkey who stopped.",
  },
  people: { t: "What do people there do when they see it?" },
  home: {
    t: "But I wasn’t there. I was at home.",
    text: "They know that, Pharaoh. I said it to a man who was sitting beside it, and he told me that they could hardly have carved Yuput, because nobody would have known who he was.",
  },
  go: {
    t: "Take me there.",
    sub: "Takes a month",
    text: "You, Pharaoh? Then you’ll have to leave the crown here, and most of the people, and ride on something that isn’t clean. If anybody asks, I’ll say that you’re my cousin and that you’ve never been any use with animals.",
    note: "You went to {home} with a trader, to find a stone.",
  },
  send: {
    t: "Yuput will take some men and break it.",
    text: "I’ll take forty men and as many hammers, Pharaoh, and we’ll be home again before they’ve decided what to do about it. Some of mine were in that battle. I won’t have to ask twice who wants to come.",
    note: "Yuput went to {home}, and broke a stone that showed {whom} on the ground.",
  },
  leave: {
    t: "Leave it. It’s only a stone.",
    text: "Then I’ll go round by the other road from now on, Pharaoh, because I didn’t like the way that it looked at me. It’ll still be there if you change your mind. That’s the trouble with stone.",
  },
};

// Years later, if it was left alone, a child of yours has heard about it.
export const CHILD_HEARD = {
  you: "Is it true that there’s a stone {where} with you lying on the ground in it? The boys in the garden said so, and I said that it was a lie, and then their father came and told them to stop, and he looked so worried that I think that it’s true.",
  before:
    "Is it true that there’s a stone {where} with {king} lying on the ground in it? The boys in the garden said so, and I said that it was a lie, and then their father came and told them to stop, and he looked so worried that I think that it’s true.",
  go: {
    t: "It’s true. I’m going to go and find it.",
    sub: "Takes a month",
    text: "Can I come? ... I didn’t think so. Then will you bring me a piece? Not the piece with the face.",
  },
  yes: {
    t: "It’s true. We lost, and they were proud of it.",
    text: "Oh. I thought that we always won, because of the walls. I’ve just been thinking about all the walls. ... I won’t tell the boys. I’ll say that I asked you, and that you told me, and that it’s none of their business.",
  },
  no: {
    t: "There’s no such stone.",
    text: "Good. I’ll tell them that you said so. ... Their father’s been there, though. He told them what the shoes were like.",
  },
};

// Somebody who lives beside it, and doesn't know who's asking.
export const FOUND = {
  open: "You can sit down here if you like, because {beside}, and nobody minds. Most people only stop for a moment. They look at the big one, and then they look at the one on the ground, and then they ask me how far it is to the next water. You’ve been looking at the one on the ground this whole time. Are you all right?",
  who: {
    t: "Who’s that, on the ground?",
    you: "That’s the pharaoh. {He} came here with an army to take what was ours, and {he} lost, and {he} lay down in front of everybody and asked if {he} could go home. My uncle saw it. I ought to say that my uncle has also seen a fish with a beard.",
    before:
      "That’s one of the pharaohs. {king}, I think they said. {He} came here with an army to take what was ours, and {he} lost, and {he} lay down in front of everybody and asked if {he} could go home. My uncle saw it. I ought to say that my uncle has also seen a fish with a beard.",
  },
  true: {
    t: "Did it really happen like that?",
    text: "I don’t suppose so. My father was in it, and he told me that it was mostly dust, and that he never saw a pharaoh at all. He said that he spent the whole morning looking for his other sandal. But nobody was going to carve that, were they?",
  },
  writing: {
    t: "What does the writing say, along the bottom?",
    text: "My mother thinks that it’s the names of our dead. Somebody told her so once. She comes here every year on the day, and she puts her hand on it, about there, where she’s been told that my brother is. I’ve learned to read a little since then. It’s a list of cattle. I’ve never found the right day to tell her.",
  },
};

export const ENDINGS = {
  break: {
    t: "Give me a hammer.",
    text: "What do you want a ... Oh. It’s the nose. I’ve sat beside that nose for years, and I never thought that I’d see it get up and walk about. I’m not going to stop you, my lord, because I can see your men behind the wall. But would you leave the bottom part? Only the writing. My mother can’t manage many more surprises, and I’d be the one who had to tell her.",
    textBefore:
      "What do you want a ... Oh. You’re one of them. You’ve got the same nose. I’ve sat beside that nose for years. I’m not going to stop you, my lord, because I can see your men behind the wall. But would you leave the bottom part? Only the writing. My mother can’t manage many more surprises, and I’d be the one who had to tell her.",
    keep: {
      t: "The bottom part can stay where it is.",
      text: "Then start at the top, my lord, and mind your feet. ... You’ve done that before. ... No? Well, you’ve a good arm. I’ll sweep up when you’ve gone. I’m going to tell her that it was the wind, and that it went round the names.",
    },
    all: {
      t: "All of it. I want nothing left.",
      text: "Yes, my lord. ... I’ll tell her that the road’s closed. I can probably say that for a year or two, and after that I’ll have to think of something else.",
    },
    note: "You found the stone in {home} that showed {whom} on the ground, and you broke it with your own hands.",
  },
  turn: {
    t: "My carver’s going to change it. {Whom} will be the one standing.",
    sub: "The people who were there will know",
    text: "So it’s you. I did wonder. ... Then ours will be on the ground, and you’ll be up there, and it’ll be the same stone. I’ll have to learn the story again from the other end. My father would have enjoyed that. He’d have wanted to know which of you had his sandal.",
    textBefore:
      "So you’re one of them. I did wonder. ... Then ours will be on the ground, and yours will be up there, and it’ll be the same stone. I’ll have to learn the story again from the other end. My father would have enjoyed that. He’d have wanted to know which of them had his sandal.",
    note: "The stone in {home} was carved again, so that Egypt has won.",
  },
  take: {
    t: "Tie some ropes round it. It’s coming home with me.",
    sub: "It will stand at Thebes, where everybody can see it",
    text: "You want to keep it? If somebody had made a picture of me like that, I’d put it down a well. ... It’s you, isn’t it? You needn’t tell me. I only want to know, because I’m going to be telling people about this for the rest of my life, and I’d like to get it right.",
    textBefore:
      "You want to keep it? If somebody had made a picture of my family like that, I’d put it down a well. ... That’s one of yours, isn’t it? You needn’t tell me. I only want to know, because I’m going to be telling people about this for the rest of my life, and I’d like to get it right.",
    note: "You brought home the stone that shows {whom} on the ground, and stood it up at Thebes.",
  },
  leave: {
    t: "I only wanted to see it. Leave it as it is.",
    text: "People always say that the one on the ground looks sorry. I think that it’s only somebody who’s tired. ... Have some water before you go, because it’s a long way to anywhere. You look a bit like that one, you know. It’s just around the nose. I shouldn’t worry about it.",
    note: "You went all the way to {home} to look at a stone, and you left it standing.",
  },
};

// The army finds it on the way back from a war that was won.
export const ARMY_FINDS = {
  text: "There’s one more thing, Pharaoh. The men found a stone {where}, with {whom} on the ground in it. They’d gone to fetch their hammers before I got there. I’ve told them that nobody’s to touch it until I’ve heard from you, and there are thirty of them sitting round it now, waiting, and I’ve never seen them so quiet.",
  break: {
    t: "Tell them that they can begin.",
    text: "They’ll be pleased, Pharaoh. I’ll let the older ones go first, because some of them were there the last time. I’d like to have a turn at it myself, if you’ve no objection.",
    note: "The army broke the stone in {home} that showed {whom} on the ground.",
  },
  take: {
    t: "Bring it home.",
    sub: "It will stand at Thebes, where everybody can see it",
    text: "Home, Pharaoh? ... Yes. I’ll find a sledge for it. The men will want to know why, and I’m going to tell them that you’ll explain it, because I don’t believe that I could.",
  },
  leave: {
    t: "Leave it alone. We’ve won, and that’s enough.",
    text: "I’ll tell them, Pharaoh. They’ll do as I say. But I think that I’d better be the last one to leave.",
  },
};

export const VISIT_STONE = {
  you: "Go and look at the stone with you on the ground in it.",
  before: "Go and look at the stone with {king} on the ground in it.",
};

// What comes of it months later. Each has two answers.
export const LATER_STONE = {
  pieces: {
    role: "Sells small things at fairs",
    open: "I sell pieces of the famous stone from {home}, Pharaoh, the one that was broken. You’ve heard of it, I expect. This is a bit of the arm, and this is a bit of the sky, which is cheaper. I’ve sold forty of the snake since the flood. I know what you’re going to say. There was only one snake, and it wasn’t a big one.",
    first: "Is any of it real?",
    firstAnswer:
      "This one is, because I picked it up myself, beside the road, with a woman shouting at me. It’s got nothing on it. Nobody ever wants it. They hold it, and they give it back, and then they buy a snake. You can have it, Pharaoh, if you’d like one that’s true.",
    second: "Find something else to sell.",
    secondAnswer:
      "I thought that you might say that. I’ve got some teeth from the crocodile that ate a tax collector. I’ve got about sixty of those.",
  },
  mother: {
    open: "To the person with the hammer. My mother went on the day, the same as she always does, and I went with her and talked the whole way so that she wouldn’t look up. She asked me what had become of the top, and I said that there’d been a wind. She put her hand on the writing and stood there for a long time. Then she said that it was much better without those two men, because she’d never liked having to push past them. She’s sent you a cheese. I haven’t told her who you are.",
    first: "Ask what her son was called, and have his name cut into it.",
    firstAnswer:
      "I’ve sent the best hand that we have, Pharaoh, and he’ll put it where she already thinks it is. His name was Tamo. He was nineteen, and the letter says that he owed everybody money.",
    second: "Eat the cheese, and say that it was very good.",
    secondAnswer:
      "It’s an extremely strong cheese, Pharaoh. I’ve had it moved to the end of the garden, and the gardener has asked whether it could go further. But I’ll write that you finished it.",
  },
  swept: {
    open: "To the person with the hammer. I told my mother that the road was closed, and she sat down and waited for it to open. She waited for two days. So I took her there in the end, and she felt about on the ground with her hand until she’d found a piece with some writing on it, and she’s got it in her bed with her now. It’s part of a cow. I thought that you ought to know that somebody has it, because you’d said that you wanted nothing left.",
    first: "Ask what her son was called, and set up a stone with his name.",
    firstAnswer:
      "I’ll send a man with a stone, Pharaoh, a small one that can stand in a house. His name was Tamo. He was nineteen, and the letter says that he owed everybody money.",
    second: "She can keep it.",
    secondAnswer:
      "I’ll write that, Pharaoh. I don’t suppose that anybody was going to try and take it from her, but it may be a comfort to have it from you.",
  },
  soldier: {
    role: "Fought in {home}",
    open: "I was in that battle, Pharaoh, the one in {home}. I was past there again last month, with some donkeys, and I saw the stone, and it says that we won. I read it twice. Then I sat down on the ground and tried to remember it that way, because it would be nice. But I’ve still got the leg. I don’t see how I’d have come by the leg.",
    first: "You’re right. I’ll have it cut away.",
    firstAnswer:
      "I didn’t come here to have anything taken down. But I’d be glad. There were eleven of us in my tent, and I’m the only one who goes past that stone, and I’d started to feel that I’d have to agree with it.",
    second: "One day everybody will remember it that way.",
    secondAnswer:
      "I expect that they will, Pharaoh. There aren’t many of us left to say anything else. I only wanted to tell it to somebody once, the way that it was, so that it had been said.",
  },
  home: {
    open: "It’s about the stone that you brought home, Pharaoh. I pass it on my way to the barracks, and I’ve been trying not to. Some of the young ones salute it by mistake, because they see a big man with a stick. The old ones stop and look at the one on the ground, and then they go very quiet. A priest asked me yesterday whether it was a punishment. I said that I’d ask.",
    first: "It’s there so that we look at it before we go to war again.",
    firstAnswer:
      "Then it works, Pharaoh, because I had a plan in my hand yesterday when I went past it, and I went back and counted the men again. I was two hundred short. I’d rather have found that out from a stone.",
    second: "You’re right. Take it round the back and break it up.",
    secondAnswer:
      "I’ll do it tonight, Pharaoh, when there’s nobody about. I’ll keep one corner of it, if you don’t mind, and put it somewhere that only I can see.",
  },
  ruler: {
    open: "I’m told that a stranger sat for a whole afternoon in front of our stone, Pharaoh, and drank some water, and went away again, and that he had a remarkable nose. My men wanted to know why nobody had seized you. I said that I couldn’t have done it, because I’d been trying to think whether I would have gone all that way to look at such a thing, and then left it standing. I don’t believe that I would. I’ve come to have a look at somebody who did.",
    first: "Would you take it down, if I asked you?",
    firstAnswer:
      "No. My people paid for it, and not with cattle. But I could plant something in front of it. There’s a kind of thorn that grows very fast, and in ten years nobody would be able to say what was behind it. I’d like to do that. We wouldn’t have to tell anyone.",
    second: "You won. I wanted to see what that looked like.",
    secondAnswer:
      "It looks better in the stone. I lost two cousins that day, and I’m standing there with my chest out like a pigeon. Come again, and come in by the front, and I’ll give you something better than water.",
  },
};

// The stone that goes up in a city of yours while the enemy has it.
export const CITY_STONE = {
  drawn:
    "They’ve put up a stone in {city}, Pharaoh, in front of {god}’s gate. Somebody has drawn it for me on the back of a fish bill, and I’ve thought about whether to show you. Their {ruler} is standing up in it. You’re the one with the snake on your forehead, on the ground, kissing his shadow.",
  who: {
    t: "Who carved it?",
    text: "One of ours, Pharaoh. Nobody from {home} would have got the feet right. I expect that they stood behind him while he did it. But I’ve looked at it closely, and he’s given their {ruler} two left hands. I don’t think that anybody there has noticed yet.",
  },
  believe: {
    t: "Do the people there believe it?",
    text: "They were there, Pharaoh, so they know how it was. But it’s on the way to the well, and they have to walk past it twice a day with a jar on their heads. After a while I think that you’d stop arguing with a thing like that.",
  },
  promise: {
    t: "When we have the city back, I’ll break it myself.",
    text: "I’ll see that they hear that, Pharaoh. It’ll go in with the bread. They’ll like to have something to look at it and think.",
  },
  keep: {
    t: "Put the drawing where I can see it.",
    text: "Beside the bed, Pharaoh, or beside the door? ... I’ll put it beside the door. I don’t think that anybody should wake up to it.",
  },
  up: "The enemy put up a stone at {city}. You are on the ground in it.",
  back: {
    any: "There’s still the stone, Pharaoh. We’ve swept the streets and hung the doors, and nobody has said a word about it, but everybody walks round it as if it were hot. I thought that it had better be you who decides.",
    promised:
      "There’s still the stone, Pharaoh. You sent word that you’d break it yourself, and people have remembered it. Nobody has laid a finger on it. They’ve only been sweeping round it and looking at the river, to see whether you were coming.",
    settled:
      "There’s a stone outside with you on the ground in it, Pharaoh, and I’m the one who’s standing up. I was very pleased with it at the time. But now I hold the city in your name, and your tax men have to walk past it to get to me, and one of them asked me yesterday which of us he was supposed to be working for.",
  },
  tried: {
    t: "Has nobody done anything to it?",
    text: "Somebody has, Pharaoh, but you’d have to get down on your knees to see it. Low down at the side there’s a second one of you, about as long as a finger, done with a nail. You’re standing up in that one. We never found out who it was, and we stopped asking when we noticed that there were four more round the back.",
  },
  carver: {
    t: "And the man who carved it?",
    text: "He hasn’t come out of his house since they left, Pharaoh. His wife says that he was given the choice between his hands and the stone. I believe her. He’s sent to say that he’ll carve anything you like, and that he doesn’t want to be paid.",
  },
  break: {
    t: "Fetch a hammer for everybody who wants a turn.",
    text: "They stood in a line for it, Pharaoh, all the way down to the landing. The baker’s grandmother had two turns, and nobody dared to say anything. By the evening there was nothing left that you couldn’t have put in a basket. They’ve asked for the pieces, because the road to the well has always needed mending.",
    promised:
      "They’d kept the biggest hammer for you, Pharaoh, and they cheered so loudly at the first blow that nobody heard the second. After that they stood in a line for it, all the way down to the landing, and the baker’s grandmother had two turns. They’re going to mend the road to the well with the pieces.",
    settled:
      "I’ll strike the first blow myself, Pharaoh. ... There. I’d no idea that it would feel so good. My wife always said that he’d made me look fat.",
    note: "The enemy’s stone at {city} was broken to pieces, and everybody had a turn.",
  },
  turn: {
    t: "Have the same man carve it again, with me standing.",
    unlike: "open",
    sub: "Uses 100 blocks of stone",
    text: "He came out for that, Pharaoh. He’s been at it since it was light, and he hasn’t stopped for food. He asked me to tell you that the {ruler} had two left hands, and that he’d done it on purpose. He’d like that to be known.",
    note: "The enemy’s stone at {city} was carved again. You are the one standing now.",
  },
  leave: {
    t: "Leave it standing. I don’t want this to be forgotten.",
    text: "Then we’ll go on walking round it, Pharaoh. Some people will see why you’ve done it, and some of them lost a son under that wall, and I’m not going to try to explain it to those.",
    note: "You left the enemy’s stone standing at {city}, so that nobody forgets.",
  },
  years: {
    role: "Teacher at {city}",
    open: "I take my pupils to the enemy’s stone every year, my lord, and I have them tell me what they can see. This year a girl of seven said that it was a picture of a wall that nobody had mended. I hadn’t told her that. I asked about, and it seems that people have been going up on the wall in the evenings with a basket of clay, whenever they see a crack in it, and that they’ve been doing it for years. Nobody ever gave an order.",
    first: "Then the stone stays where it is.",
    firstAnswer:
      "I’d hoped that you’d say so, my lord. I’ll tell the girl. She’ll want to know if she can carve something on the back of it, and I’m going to have to say no, and I don’t think that she’ll listen.",
    second: "It’s done its work. Let the children break it.",
    secondAnswer:
      "All of them, my lord? With hammers? ... I’ll need some more grown people, and a good deal of cloth for the fingers. They’ll remember it when they’re ninety. I think that I will too.",
  },
};
