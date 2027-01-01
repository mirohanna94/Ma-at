// Words for stone carving: what the crews make, and the people who come to court about it.
export const STATUE_NOTES = {
  noStone:
    "The carvers of {city} have no stone to work on. They’ve been sharpening the same chisels for a month.",
  good: "The crew of {city} has been carving for long enough to be good at it. They’ve stopped measuring everything twice.",
  best: "{city} has become known for its carvers. People say that you can tell their work by the hands.",
  done: {
    pharaoh: "The statue of you is finished at {city}, and it’s waiting to be told where to go.",
    giant:
      "The giant is finished at {city}. Everybody has come to look at it, and nobody knows where to stand.",
    god: "The sphinx is finished at {city}, and it’s waiting to be told where to go.",
    names:
      "The stone with the names of the dead is finished at {city}, and it’s waiting to be told where to go.",
  },
};

// The part of the stones in the court for the people who carve.
export const STATUE_SHOP = {
  empty: "Nobody carves for the palace.",
  begins: {
    pharaoh: "They’ll begin a statue of you",
    giant: "They’ll begin a giant statue of you",
    god: "They’ll begin a sphinx",
    names: "They’ll begin a stone with names",
  },
  going: {
    pharaoh: "A statue of you",
    giant: "A giant statue of you",
    god: "A sphinx",
    names: "A stone with names",
  },
  left: "{what}, ready in {seasons} seasons",
  lastOne: "{what}, ready this season",
  noStone: "They can’t go on, because there’s no stone in the store.",
  what: "What should the carvers make next?",
  makes: {
    pharaoh: [
      "A statue of you",
      "80 blocks. Twice as tall as a person, and quickly made. A city that hates you may pull it down",
    ],
    giant: [
      "A giant statue of you",
      "600 blocks, and it takes years. Eight times as tall as a person. Only a big boat can take it to another city",
    ],
    god: [
      "A sphinx for a temple",
      "200 blocks. The priests will be pleased, and so will the god of that city",
    ],
    names: ["The names of the dead", "100 blocks. For people whose families could never pay for a stone"],
  },
};

const CARVER = "Master of the stone carvers";

export const FACE = {
  carver: CARVER,
  open: "They’ve got the shape of you out of the stone, Pharaoh, down as far as the shoulders, and now I have to do the face. I’ve been standing at the back of this room for three mornings, looking at you, and I expect that somebody told you about it. What I need to know is which face you’d like. It’s going to be looking at people for a very long time.",
  asks: [
    {
      t: "What do pharaohs usually choose?",
      text: "They usually choose to be about twenty, Pharaoh, and to have slept well. I’ve carved three of them and I could have used the same drawing. But there was one a long time ago who had himself made just as he was, with bags under his eyes and a mouth like a man who has had bad news. My teacher took me to see it when I was a boy. I’ve forgotten all of the others.",
    },
    {
      t: "What do you see when you look at me?",
      text: "I see where the light falls, Pharaoh, and that’s an honest answer. You’ve got a line here, between the eyes, and it’s deeper on one side. I don’t think that it was there when you were crowned. I’d like to carve it, if I’m allowed to say so, because it would take the shadow very well in the evening.",
    },
  ],
  opts: {
    true: "Carve me the way that I look today.",
    young: "Make me young, and make me strong.",
    before: "Give me the face of the pharaoh before me.",
  },
  answers: {
    true: "With the line? Then I’ll need you to sit for me, Pharaoh, a little while each morning, and I’d ask you not to try to look like anything. People always try. It takes about four days before they get bored, and that’s when I start.",
    young:
      "I can do that without looking up, Pharaoh. I’ll give you good shoulders as well. Everybody will know who it is, because we write the name underneath.",
    before:
      "I still have the drawings, Pharaoh. The two of you have the same ears, so it won’t be difficult. People will come round the corner and think for a moment that nothing has changed, and I suppose that’s what it’s for.",
  },
};

export const LATER_FACE = {
  true: {
    role: "Woman from {city}",
    open: "I sell onions beside your statue, Pharaoh, so I see it all day, and I wanted to tell you something about it. The old pharaohs along that road all look as if they’ve never had to wait for anything. Yours looks tired. At first people didn’t like it. Then my neighbour, who had lost her boy, sat down in front of it one evening and talked to it for an hour, and now there’s nearly always somebody there. I thought that you’d want to know that they talk to you.",
    first: "What do they say to me?",
    firstAnswer:
      "Mostly what they’d say to anybody who was still up, Pharaoh. That the roof leaks, and that the daughter’s husband is no good. One man only comes to tell you what the river’s doing. I don’t listen on purpose. But I’ve started to leave a space beside my onions, so that they can sit down.",
    second: "Have a bench put there, in the shade.",
    secondAnswer:
      "A bench? They’ll never leave, Pharaoh. My neighbour will be there from breakfast. All right, I’ll tell them, and I’ll say that it came from you, because then nobody will dare to put a basket on it.",
  },
  young: {
    role: "Your child, {age}",
    open: "I went to look at your statue, and there was a man there who was telling people about it, and he said that it was you. I said that it wasn’t. He said that it was written underneath, and I said that I know what you look like, because I live with you. Then everybody laughed and I didn’t know why. Who is it really?",
    first: "It’s me, when I was younger than you remember.",
    firstAnswer:
      "Did you have arms like that? What happened to them? I’m not being rude, I only want to know if it’s going to happen to me as well. I think that I like you better now. You wouldn’t fit through the door like that.",
    second: "It’s who people need me to be.",
    secondAnswer:
      "Oh. So it’s like when you do your voice, when there are visitors. I won’t tell anybody. But I think that they should make a small one next to it, with your real face, so that people know who to ask for.",
  },
  before: {
    role: "Old servant",
    open: "I carried the fan for the pharaoh before you, Pharaoh, for nineteen years, so you’ll forgive me if I made a fool of myself. I came into {city} with the sun in my eyes and I saw the statue, and I’d put my bag down and got on to my knees before I read the name. It’s a very good likeness. I stayed where I was for a bit. It takes me a while to get up, and I wasn’t in a hurry.",
    first: "What would {before} have said about it?",
    firstAnswer:
      "That the nose was too big, Pharaoh. It was always the nose. And then, when nobody else was in the room, that it was kind of you. I think that I’m allowed to say that, because I was usually the one who was still in the room.",
    second: "Go and see it whenever you like. I’ll have you taken there.",
    secondAnswer:
      "By boat? I’d like that, Pharaoh. I’ll bring the old fan, if nobody minds. There’s no shade on that side in the afternoon, and I never did like to see it.",
  },
};

export const CRACK = {
  carver: CARVER,
  open: "I’d like you to hear this from me, Pharaoh, and not from the boy who saw it first. There’s a crack. It was inside the stone the whole time, and we’ve cut down to it, and now it runs from the left shoulder nearly to the elbow. It isn’t anybody’s fault, although I’ve been looking for somebody. If I hit it wrong the arm will come off. If I don’t hit it at all, then it isn’t finished. What do you want me to do?",
  asks: [
    {
      t: "Couldn’t you have known?",
      text: "You knock on it, Pharaoh, and you listen. A good stone rings and a bad one sounds like a pot with a chip in it. I knocked on this one all over before we took it, and it rang. They leave the big ones lying in the quarry at Elephantine when it happens to them, and I’ve walked past those and thought that the men must have been careless. I don’t think that any more.",
    },
    {
      t: "Would anybody see it?",
      text: "Not from the road, Pharaoh. I would. And whoever washes it would, because the water stays in there after the rest has dried. In fifty years, with the sun on it every day, I couldn’t tell you. Plaster and stone don’t get old in the same way.",
    },
  ],
  plaster: "Fill it, paint it, and tell nobody.",
  plasterAnswer:
    "We’ve got a man who’s very good at that, Pharaoh. When he’s finished you could look for it all day. I’ll tell the others that it was only a scratch, and they’ll say yes, of course, a scratch, and then we’ll all be a little too cheerful until supper.",
  again: "Cut it back until you reach good stone.",
  againAnswer:
    "Then it’ll be a smaller statue, Pharaoh, and we’ll be at it until next year. But I’ll be able to put my hand on any part of it. I was hoping that you’d say that, and I was hoping that you wouldn’t, because I’m the one who has to go and tell them.",
  openly: "Put a wooden key across it, and let people see the mend.",
  openAnswer:
    "Out in the open? We do that to a cracked block in a wall, Pharaoh, where it’ll be covered up. I’ve never done it on a shoulder. I’ll use acacia, and I’ll cut it so that it fits like a drawer. If people are going to see it, then I’d like them to see that somebody took trouble.",
};

export const LATER_CRACK = {
  plaster: {
    role: "Priest from {city}",
    open: "It happened in the middle of the procession, Pharaoh. The singers had just stopped, so it was quiet, and the arm came off. It didn’t break anything, it only lay there in the road with the hand open. There was plaster in it, and a bit of straw. Then a child picked up one of the fingers and gave it back to the statue, and I’m afraid that people began to laugh. I wondered whether you had known.",
    first: "Yes. I told them to hide it.",
    firstAnswer:
      "Thank you, Pharaoh. The master carver has been telling everybody that it was his doing. He came to me at night to say so, and he’s a bad liar, he kept looking at the arm. I’ll tell him that he can stop. And I’ll tell the people that you said it yourself. They’ll still laugh, but it’ll be a different kind.",
    second: "The carver must have hidden it from me.",
    secondAnswer:
      "That’s what he says too, Pharaoh. He says it in the same words. I’ll let it be known, then, and he’ll lose his place, and I’ll go on wondering why a man would bring you such careful drawings of a crack that he was hiding.",
  },
  again: {
    role: CARVER,
    open: "It’s about the statue that we had to cut back, Pharaoh. There’s been a small shaking of the ground at {city}, enough to spill the milk, and two of the old statues on that road have come down on their faces. Yours hasn’t moved. I went to put my hand on it. The men who complained the most about starting again have been taking their wives to see it, and I’ve heard three different people say that it was their idea.",
    first: "Whose idea was it?",
    firstAnswer:
      "Yours, Pharaoh. But I’d leave it, if you don’t mind. They were very tired that year, and they’ve only just begun to like each other again.",
    second: "Mend the two that fell as well.",
    secondAnswer:
      "One of them has nobody’s name left on it, Pharaoh. I don’t know who we’d be mending. I’ll do that one first, then, before somebody makes a doorstep out of it.",
  },
  openly: {
    role: "Bone setter from {city}",
    open: "I set bones, Pharaoh. People come to me with an arm that has gone the wrong way, and they’re ashamed of it, I don’t know why, but they always are. And now they stop at your statue on the road, and they see that you’ve got a piece of wood in your shoulder, and that you’re still sitting up straight. A man showed me his own arm yesterday without being asked. I’ve come to say thank you, and to look at the join, if you’ll let me tell you about it. It’s beautiful work.",
    first: "Tell the carver that. I didn’t cut it.",
    firstAnswer:
      "I did, Pharaoh. We talked until it was dark. He wanted to know how I get two halves to hold when they don’t want to, and I wanted to know the same. He’s coming to watch me do a wrist.",
    second: "What can I give you for your work?",
    secondAnswer:
      "Clean linen, Pharaoh, and some honey. I never have enough of either. And nobody’s ever asked me that before, so I may have said the wrong thing, and I’ll probably think of something better on the way home.",
  },
};

export const WHERE = {
  carver: CARVER,
  open: {
    pharaoh:
      "It’s done, Pharaoh. We’ve rubbed it with sand and then with finer sand, and last night I couldn’t find anything else to do to it, so I sat down. It’s lying on a sledge with straw round the nose. Now somebody has to tell us where it’s going. The boatmen would like it to be somewhere near.",
    god: "The sphinx is finished, Pharaoh. One of the young ones has given it a slight smile, and I was going to have him take it off, and then I left it. It’s lying on a sledge, and the oxen are eating the straw that we packed it in. Which temple is it going to?",
    names:
      "All of the names are on it, Pharaoh. We had them read to us out loud, twice, by people who knew them, because you can’t rub a letter out. There was a very small one near the end, and nobody said anything while we did that. Where should it stand?",
  },
  why: {
    pharaoh: {
      least: "They like you least there. If that gets worse, they may pull it down",
      most: "They like you there already, and they’ll be proud of it",
      home: "The city where it was carved",
    },
    god: {
      least: "The god there has been given least",
      most: "The priests there have the most to say at court",
      home: "The city where it was carved",
    },
    names: {
      least: "Life is hardest there",
      most: "Life is good there, and they’ll look after it",
      home: "The city where it was carved",
    },
  },
  answers: {
    pharaoh: {
      least:
        "{city}, Pharaoh? I’ll send it there. I’ll ask them to put it up by day, with people watching, because if it goes up in the night they’ll say that you were afraid to. After that I suppose that it depends on you more than on us. We’ve given it a good thick neck.",
      most: "They’ll come down to the quay for it, Pharaoh. They’ll want to carry it themselves and they’ll get in the way, and somebody’s grandfather will tell everybody how it was done in his day.",
      home: "It’s staying? They’ll be pleased, Pharaoh, and they’ll pretend that it’s only because of the boatmen. They’ve got used to having you in the yard. One of them says good morning to it.",
    },
    god: {
      least:
        "I’ll tell them to get the road swept, Pharaoh. I don’t think that they’ve had anything new at {city} since my father’s time, and they’ll want to know what they did right.",
      most: "It’ll be in good company at {city}, Pharaoh. I’ll have it set down gently, because the priests there will all be standing round to tell us how.",
      home: "Then we’ll see it on our way to work, Pharaoh. The boy who did the smile is going to be impossible.",
    },
    names: {
      least:
        "I’ll take that one there myself, Pharaoh. When they’ve had as much trouble as they have at {city}, they ought not to have to get it from a boatman.",
      most: "There’s a wide place in the road at {city}, Pharaoh, with a tree. I’d put it there. Children will climb on it, and I don’t think that anybody on it would mind.",
      home: "They’ll like that, Pharaoh. There’s a woman who has been bringing us beer while we worked, and she never said why, and then we got to the fourth line and she sat down.",
    },
  },
};

export const FLAKE = {
  overseer: "Overseer of the yard",
  open: "I found this on the floor of the yard, Pharaoh, among the chips. They draw on the flakes when they ought to be eating. Mostly it’s cats. This one’s you. You can tell from the crown, and from, well, the rest of it. He hasn’t shaved you. You’ve got your mouth open, and I think that you’re meant to be asleep. I know whose hand it is. He’s nineteen, and he’s the best that we’ve got. I wasn’t sure whether to bring it, and then I thought that somebody else would.",
  asks: [
    {
      t: "Is it a good likeness?",
      text: "I’d rather not answer that, Pharaoh. I’ll only say that when I turned it over I knew who it was before I saw the crown.",
    },
    {
      t: "Who else has seen it?",
      text: "Everybody, Pharaoh. It’s been going round for a week. I was the last to know about it, and I found that a little hurtful.",
    },
  ],
  keep: "I’m keeping it. Tell him that the chin is wrong.",
  keepAnswer:
    "The chin, Pharaoh? I’ll tell him. He’s been sitting outside the gate since this morning with his things packed. I don’t think that he’ll hear the part about the chin for some time.",
  hire: "Let him carve my face on the next one.",
  hireAnswer:
    "Him? He’s never been allowed near a face, Pharaoh. The master’s going to need to lie down. But he’s looked at you, I’ll say that, and most of them have only looked at each other’s drawings.",
  punish: "Nobody laughs at the pharaoh. Take his chisel away.",
  punishAnswer:
    "For how long, Pharaoh? Oh. I see. I’ll do it tonight. I’ll have the floor swept as well, so that there aren’t any others. There are a great many cats.",
};

export const LATER_FLAKE = {
  keep: {
    role: "Young carver",
    open: "I don’t know if I’m allowed to be here, Pharaoh, but the overseer said that you’d told me the chin was wrong, and I’ve been thinking about it for months. You were right. I’ve done it again. I did it from memory, from the feast, when you’d finished talking and you thought that nobody was looking. You can break it if you want to. I’ve only drawn cats since then, otherwise.",
    first: "It’s better than the big one.",
    firstAnswer:
      "It’s only as long as my hand, Pharaoh, and it’s on a piece that was going to be thrown away. Nobody will ever, no, I’m going to stop talking. Thank you. I’m going to go and tell my mother, and then I’m going to be sick.",
    second: "Draw my family for me, just as they are.",
    secondAnswer:
      "All of them? With the cat? I’ll need them not to know, Pharaoh, because when people know, they do something with their necks. I’ll sit in the corner. People don’t notice me, I’ve always been lucky like that.",
  },
  hire: {
    role: CARVER,
    open: "I was angry with you about the boy, Pharaoh, and I think that you ought to know that, because I hid it quite well. Forty years I’ve done the faces. Then I watched him do yours. He didn’t draw it on first. He walked round the stone all morning and I thought that he was wasting time, and then he started with the mouth. Nobody starts with the mouth. I’ve told him that he can do the faces from now on. My eyes aren’t what they were, and I’ve known it for a while.",
    first: "Then teach him everything else that you know.",
    firstAnswer:
      "I’ve begun, Pharaoh. He’s terrible at feet. I can’t tell you how glad I was when I found that out.",
    second: "I want both of your names on the next one.",
    secondAnswer:
      "On the back, where the wall covers it, that’s where we’ve always put them, Pharaoh, and we never told anybody. Oh, you mean where people can see. I’d need to think about how to spell him.",
  },
  punish: {
    role: "Overseer of the yard",
    open: "You’ll have seen that the work’s been going slowly, Pharaoh. It isn’t that they refuse. They’re very polite. But nobody draws any more, not even cats, and it turns out that that’s how they were learning. The boy’s carrying water at the brickfield. His old bench is still there with nobody at it, and somebody puts a clean flake on it every morning. I take it away and the next day there’s another one. I don’t know what you’d like me to do about the flakes.",
    first: "Give him back his chisel.",
    firstAnswer:
      "I’ll go myself, Pharaoh. I’ll go now, if that’s all right, before it gets dark. I’ve had it in my own bag all this time. I told them that I’d thrown it in the river.",
    second: "Find out who puts them there.",
    secondAnswer:
      "I know who does it, Pharaoh. It’s everybody. I’ve got a list, and it’s just the list of who works there. I think that I’m on it as well, because of what I did last week.",
  },
};

export const SAND = {
  carver: CARVER,
  open: "We were clearing sand behind the yard at {city}, Pharaoh, to make room for the sledge, and there’s somebody under it. It’s a statue, twice as big as anything that we could cut now, and it’s perfect. It’s lying on its side as if it had gone to bed. There’s a name on the belt, and I had the scribe look, and he’s never heard of it. He says that it’s very old. I’m only a carver, but I can tell you that it would take us two weeks to change a name, and three years to make one like that.",
  asks: [
    {
      t: "Has that been done before?",
      text: "All the time, Pharaoh. Half of the great Ramesses along the river had somebody else’s name on them first. You can feel it with your thumb, there’s a dip in the stone where the old one was cut away. My teacher used to make us close our eyes and find it.",
    },
    {
      t: "What does the old name say?",
      text: "The scribe can only read some of it, Pharaoh, because it’s spelled in an old way. There’s the sun in it, and something about being loved. That isn’t much help, because they all say that.",
    },
  ],
  mine: "Put my name on it.",
  mineAnswer:
    "I’ll have the belt done first, Pharaoh, and then the back. It’ll be the finest one that you have. I’ll do the cutting away myself. I wouldn’t like to ask one of the young ones to do that part, because they’ll want theirs left alone one day.",
  theirs: "Stand it up, and leave the name as it is.",
  theirsAnswer:
    "With your people doing all the pulling, Pharaoh, and somebody else’s name on it? They’ll ask me why, and I’ll say that you told me to, and then I’ll stand there and enjoy it. I’d like to be on the rope for that one.",
  both: "Leave the old name, and cut a line under it to say that I raised it.",
  bothAnswer:
    "There’s room for that on the base, Pharaoh, if I keep it short. “Found lying down, and stood up again.” I think that I’d be happy with that on my own, when it comes to it.",
};

export const LATER_SAND = {
  mine: {
    role: "Teacher of scribes at {city}",
    open: "I take my pupils to read what’s on the statues, Pharaoh, because it gets them out of the room. Yesterday one of the little ones put her finger on the belt of your big one and said that there was somebody underneath. I told her that there wasn’t. Then she read it to me. She’d got nearly all of it, by touch, and it was a name. The others all had a turn. I couldn’t think of what to say to them, and I still can’t, so I’ve walked here to ask you.",
    first: "Tell them that it’s true, and teach them that name too.",
    firstAnswer:
      "Then they’ll know two pharaohs from one statue, Pharaoh, and they’ll think that they found one of them. I believe that they did. I’ll have them write it out a hundred times. They’ll complain, and that way it’ll last.",
    second: "Have the mason cut it deeper, so that nobody can feel it.",
    secondAnswer:
      "I’ll tell him, Pharaoh. It won’t make any difference to those twelve, they’ve all got it by heart now. She was singing it on the way home. I’m sorry, I should have started with that.",
  },
  theirs: {
    role: "Priest of the dead at {city}",
    open: "Somebody has been leaving bread in front of the statue that you raised, Pharaoh, the one with the old name. I kept watch, because I thought that it was a joke. It’s a different person every day. They’ve decided that he must have been good, since you put him back on his feet and didn’t want anything for it. An old man told me the whole story of that pharaoh’s life, with a war in it, and a lion. We don’t know anything about him at all. Should I put a stop to it?",
    first: "Let them. He’s waited long enough for his supper.",
    firstAnswer:
      "Yes, Pharaoh. I’ll say the words over it properly, then, so that it reaches him. I’ll leave out the lion. Well, I’ll leave it out at first.",
    second: "Tell them that nobody knows who he was.",
    secondAnswer:
      "I did tell one of them that, Pharaoh. She said that somebody must have known once, and she gave me the bread to hold while she did up her sandal. I think that they know. I don’t think that they mind.",
  },
};

export const NAME = {
  role: "Woman from {city}",
  open: "They’re cutting names on a stone, Pharaoh, for people who had nobody to do it for them, and I went to give them my husband’s. The man with the list asked me how he died, and I told him the truth. They beat him, because he’d taken two sacks from the temple store, and he didn’t get well after it. So the man wrote him down and then he crossed him out again. There’s a boy on that stone who fell off a roof because he was drunk. I’m not saying anything about the boy.",
  asks: [
    {
      t: "Did he take the sacks?",
      text: "Yes, Pharaoh. It was the year when there wasn’t any. I’ve still got one of the sacks, I made it into a shirt for my son, and I didn’t think about it until I saw him walking past the temple in it.",
    },
    {
      t: "What happens if his name isn’t there?",
      text: "Then nobody says it, Pharaoh, once I’m gone. I say it every morning at the moment, when I get the fire going. I’m not old. But I’ve got a cough, and I’ve started to count.",
    },
  ],
  in: "Put him on it, with the others.",
  inAnswer:
    "Just the name, Pharaoh? They won’t put what he did? No. Thank you. I’ll go and tell the man with the list. I’m going to ask him to spell it for me, because I’d like to know which one it is when I come past.",
  out: "The stone is for people who did no wrong.",
  outAnswer:
    "Then it’ll be a small stone, Pharaoh. I’m sorry. I didn’t walk all this way to say that. I’ll scratch him on the wall at home, near the oven, where it’s warm.",
  both: "Put him on it, and write next to it that there was no bread that year.",
  bothAnswer:
    "That would be about all of us, Pharaoh, and not only about him. Will they let you write that, on something for the road? Of course they will, you’re the one who, yes. He’d have liked that. He’d have said that it was too many words.",
};

export const LATER_NAME = {
  in: {
    role: "Keeper of the temple store at {city}",
    open: "I’m the one whose store it was, Pharaoh. I found his name on the stone, sixth from the top. I’d reported him, you see. I counted the sacks and there were two missing, and I was proud of how quickly I’d noticed. I didn’t know that they’d beat him like that. I’ve been walking home the other way for years so that I wouldn’t meet his wife. Now he’s on the road as well, and I’ve run out of ways to go home.",
    first: "Then stop there, and say his name.",
    firstAnswer:
      "Out loud, Pharaoh? Yes. She was there, the last time that I went past. She was cleaning the dust out of the letters with a straw. I’ll take a straw.",
    second: "You counted what you were told to count.",
    secondAnswer:
      "I’ve said that to myself, Pharaoh, and it’s true, and it has never once helped. I think that I’ll ask her if she needs anything carried. I’m good at sacks.",
  },
  out: {
    role: CARVER,
    open: "Something odd has happened to the stone with the names, Pharaoh. There’s one on it that we didn’t cut. It’s right at the bottom, near the ground, and it’s all crooked, and whoever did it had used a nail and must have been lying on their stomach. It’s the man who took the sacks. I could have it off in an hour. I went out there with my chisel and I had a look at it, and then I thought that I’d walk over here first.",
    first: "Leave it where it is.",
    firstAnswer:
      "I hoped so, Pharaoh. I’d like to go over it once, only to make it straighter, so that it lasts as long as the others. I’ll do it at night. I don’t want his boy to think that anybody has caught him.",
    second: "Take it off again.",
    secondAnswer:
      "I’ll send somebody, Pharaoh. I’d rather not do it myself. It’s bad work, that name, there isn’t a straight line in it. But it must have taken him all night.",
  },
};
