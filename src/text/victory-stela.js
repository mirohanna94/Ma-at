// The words about the victory stela: the stone that shows the pharaoh holding the enemy by the hair, and what people say
// about it later. The scenes are in src/events/victory-stela.js. {words} are filled in there.

// How each enemy is spoken of. The keys are the same as in src/invasion/enemies.js.
export const FOES = {
  kush: { home: "Kush", road: "the southern road" },
  libya: { home: "the western desert", road: "the western road" },
  coast: { home: "the coast", road: "the coast road" },
};

export const DRAWING = {
  open: "I’ve brought you the drawing for your victory stela, Pharaoh, because you’ve won and people will want to see it. It’s the one that we’ve always drawn. You have the mace up behind your head, and you’re holding him by the hair with your other hand, and he can’t get up. The only thing that I had to ask about was the man, because he ought to look as if he comes from {home}.",
  // The coast has many princes, so there are several of them, and Amun is in the picture.
  openCoast:
    "I’ve brought you the drawing for your victory stela, Pharaoh, because you’ve won and people will want to see it. It’s the one that we’ve always drawn. You have the mace up behind your head, and Amun is holding out a sword to you, and you’ve got them by the hair with your other hand and they can’t get up. There’s a whole handful of them, because the coast has so many princes that I didn’t like to leave anybody out.",
  led: {
    t: "It wasn’t like that. Most of it was dust.",
    text: "It always is, Pharaoh. My teacher carved one of these for a pharaoh who said the same, and he asked him whether he’d like the dust carved, and he didn’t. People will be looking at this from the road with a goose under one arm. They have to be able to see who won before they’ve gone past.",
  },
  sent: {
    t: "I was at home. Yuput won that battle.",
    text: "I know, Pharaoh, and so does everybody who saw the boats come back. The stone doesn’t say who was standing there. It’s how we write that Egypt won, in the same way that we draw a goose when we mean a son, and nobody thinks that the boy has feathers. But Yuput’s men can’t read, and they’ll see a picture of you. I can put his name on it, if you want it there.",
  },
  land: {
    t: "That man is alive. I gave him land.",
    text: "I heard about it, Pharaoh, and I’m told that his beans have come up. I can only say that nobody has ever asked me to carve a man being given a field, and I’m not sure that I’d know where to put his hands. If this goes up, he’ll see it, because he’ll be walking past it with his donkey.",
  },
  home: {
    t: "That man is alive. I sent him home with bread.",
    text: "Then he’ll hear about this from the first trader who goes that way, Pharaoh. I don’t think that he’ll be surprised, because they’ll have a stone somewhere with one of us on his knees. But I wanted you to have thought of it before I start cutting.",
  },
  child: {
    t: "Let {child} have a look at it.",
    text: "Is that you? Why are you holding his hair? If somebody had me by the hair, I’d bite them, and he’s only got to turn his head. Did he say sorry? I think that he looks as if he’s saying something, and that you aren’t listening.",
  },
  opts: {
    plain: {
      t: "Carve it the way that it’s always been.",
      sub: "Uses 200 blocks of stone",
    },
    general: {
      t: "Carve it, and write under it that Yuput led the men.",
      sub: "Uses 200 blocks of stone",
    },
    names: {
      t: "Carve it, with the names of our dead underneath.",
      sub: "Uses 300 blocks of stone",
    },
    none: { t: "I don’t want a stone for this." },
  },
  where: {
    plain:
      "Then I won’t change a line, Pharaoh. I’ve got a good slab that I’ve been keeping, with no flaws in it that I can find. Where is it going to stand?",
    general:
      "I’ll cut it as deep as the rest, Pharaoh, so that nobody can say it was added afterwards. I don’t know of another stone that has a commander’s name on it, so he’ll probably come and check the spelling. Where is it going to stand?",
    names:
      "It’ll have to be a taller stone, Pharaoh, and I’ll need somebody from the barracks who can tell me who they all were. I’d put them low down, where their families can reach. Where is it going to stand?",
  },
  none: "Then I’ll put the drawing away, Pharaoh. I’ll keep it, because somebody will want it one day, and it’ll only need a different name.",
};

export const PLACES = {
  thebes: {
    sub: "In front of Amun, who is said to have given you the victory",
    text: "Beside the god’s gate, then. The priests will want him to be shown handing you the mace, and I’ll tell them that he’s standing just outside the picture. I’ll go with it on the boat myself, so that nobody drops it.",
    textCoast:
      "Beside the god’s gate, then. The priests will be pleased, because he’s taller than you are in this one. I didn’t do it on purpose, Pharaoh, it’s the feathers. I’ll go with it on the boat myself, so that nobody drops it.",
  },
  border: {
    sub: "On {road}, where people from {home} go past",
    text: "Then they’ll be the ones who read it, Pharaoh. I’ll stand it at the bend, so that they have it in front of them for a good while before they reach it. The first Thutmoses did the same, and their stones are still there.",
  },
  battle: {
    sub: "Where they were beaten",
    text: "They’ll be glad of it, Pharaoh, because it was their own houses that you kept. I expect that every man there will be able to show you where he was standing that day, just outside the edge of the picture.",
  },
};

export const STELA_NOTES = {
  up: "Your victory stela was set up at {city}. You are holding the enemy by the hair.",
  none: "You won, and you wanted no stone about it.",
};

// Each story that comes back has two answers.
export const LATER_STELA = {
  border: {
    role: "Trader from {home}",
    open: "I go past your stone whenever I come to sell, Pharaoh, and I’d got used to it. But my son is six, and this was the first time that I’d brought him with me. He wanted to know who the man on his knees was, and I told him that it was nobody, only a picture. He looked at it for a while, and then he said that the man had hair like his grandfather. I haven’t come to complain, because the road is safe and your people pay what they say they’ll pay. I only thought that nobody might have told you what it looks like from our side.",
    first: "What did you say to him?",
    firstAnswer:
      "I said that his grandfather was at home with his feet up, Pharaoh, which is true. Then I bought him a honey cake, and he asked whether you’d been angry with the man for a long time. I didn’t know. I said that I’d ask you if I ever got the chance, and I didn’t think that I would.",
    second: "It’s there so that nobody tries it again.",
    secondAnswer:
      "Then it does what it’s for, Pharaoh, because he held my hand all the way to the market. I’ll tell you what I’ve told him, that we’re only here to sell things. But he’ll be a man in ten years, and he remembers everything that he sees.",
  },
  settler: {
    role: "{chief}",
    open: "I’ve been to see the stone, Pharaoh. My neighbour took me, and he was so embarrassed about it that he talked about goats the whole way there. I told him that the hair is wrong, because I’d cut mine off by then, and that you were standing a good deal further away. He asked me whether you’d hit me with that thing. I said no, you gave me a field, and I could see that he didn’t believe me, because he knows me but the other story is written in stone.",
    first: "Do you want me to have it taken down?",
    firstAnswer:
      "No, leave it where it is. My sons have been much more polite since they saw it. But I’d like to have something that I can show to people. If one of your scribes could write down that I’m alive, and that I have the field, and that it was you who gave it to me, I’d keep it in the house with the seed corn.",
    second: "It’s only how we say that we won.",
    secondAnswer:
      "I thought that it might be. We don’t carve things, because we’d have to carry them, but we have songs, and in the song about that day it’s you who’s on your knees. I’ve been singing it quietly. I’ll teach it to my neighbour, and then he’ll know both of them, and he can decide for himself.",
  },
  general: {
    role: "",
    proud:
      "I took some of the men to see your stone, Pharaoh, because they’d asked me about it. They thought that it was very like you. One of them wanted to know which part of the picture was us, and I looked for a while, and then I told him that we must be behind you. He said that in that case we’d been a long way behind, because you were at home. I told him to be quiet. I’d like you to know that I didn’t tell him that he was wrong.",
    easy: "I took some of the men to see your stone, Pharaoh, because they’d asked me about it. They thought that it was very like you. One of them asked why you’d gone all that way and left your shirt at home, and they were still laughing about it when we got back to the boats. I don’t mind it. My father fought for thirty years, and he isn’t on any of them either. But the men do look for themselves, and I thought that somebody ought to tell you.",
    first: "Have your name put on it, and theirs.",
    firstAnswer:
      "Mine doesn’t matter so much, Pharaoh. Put the name of the company, because then every one of them can say that it’s him. I’ll go and tell them tonight, before they’ve had too much to drink to remember it.",
    second: "Everybody knows that it was you.",
    secondAnswer:
      "Everybody does now, Pharaoh. I was thinking of the people who’ll be looking at it when nobody’s left who was there. But I’ve heard your answer, and I’ll pass it on as kindly as I can.",
  },
  names: {
    role: "Mother of a soldier",
    open: "My son’s name is on your stone, Pharaoh, and I can’t read, so I asked a man to show me which one it was. I’ve been going there every morning since the river went down, and I put my hand on it and tell him what we’re having for supper. Then last week there was another woman with her hand on the same place. We both said that he was ours. We fetched a scribe, and he says that it’s her boy, and that mine is two lines further down. So I’ve been talking to hers all this time.",
    first: "What did the two of you do?",
    firstAnswer:
      "She asked me what I’d told him, so I told her, and she said that he’d never liked lentils. Then we both sat down, because we couldn’t stand up any more. She’s from the other side of the river, and I’d never have met her. We go together now, and I do hers first, because he’s used to me.",
    second: "Have a small picture cut beside each name.",
    secondAnswer:
      "So that we’d all know which is which? He was always whistling, Pharaoh, but I don’t suppose that you can carve that. Give him a dog. He had a dog. And let the other woman choose for hers, because I’ve said enough to him already.",
  },
  child: {
    role: "Teacher of the palace children",
    open: "I have to tell you about something that happened in the garden, Pharaoh, because you’ll see the scratch on the gardener’s boy. {child} has been to look at your stone. This morning I found {child} holding him by the hair, with a soup ladle up in the air, and with one heel off the ground, exactly as it is in the carving. The boy says that he’d agreed to it. But he’d understood that they were going to take turns.",
    first: "Then they’ll take turns, and I’ll watch.",
    firstAnswer:
      "I’ll fetch them both, Pharaoh. I ought to warn you that the gardener’s boy is the bigger of the two, and that he’s been looking at the ladle. I think that they’ll both have learned something by supper, and I’ll have a wet cloth ready.",
    second: "Tell {child} that the man on the stone was a real man.",
    secondAnswer:
      "I did say something of the kind, Pharaoh, and I was asked what his name was. I didn’t know, and I was told that I ought to find out, because it was rude to have him up there without one. I’ve been asking in the barracks. Nobody there knows either, and one or two of them have gone very quiet about it.",
  },
};
