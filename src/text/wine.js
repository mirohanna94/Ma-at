// Words for the wine: what is written on the jars, who it's for, and the people who come to court about it.
export const WINE_NOTES = {
  made: "The vineyards gave {wine} jars of {how}.",
  how: { 1: "thin wine", 2: "good wine", 3: "very good wine" },
  sold: "A ship took 50 jars marked “{name}”. It brought in {gold} gold.",
  temples: "The priests poured 50 jars out for the gods. They were marked “{name}”.",
  people: "50 jars marked “{name}” were opened outside the palace, and people came with their own cups.",
  vinegar: "The jars marked “{name}” have turned to vinegar. The cooks are pleased, and nobody else is.",
};

const HOW_GOOD = { 0: "wine", 1: "wine", 2: "good wine", 3: "very good wine" };
export const NO_LABEL = "no label";
// What is written on a jar, which isn't always true.
export const nameOfLot = ({ by, nth, said, marked }) =>
  by ? `Year ${nth} of ${by}, ${marked || HOW_GOOD[said]}` : NO_LABEL;

// The part of the stone for what the trades make.
export const WINE_SHOP = {
  title: "What the jars in your cellar say",
  nothing: "There isn’t a jar in your cellar",
  lot: "{jars} jars",
  whoFor: "Who is the wine for?",
  goes: {
    cellar: [
      "The cellar",
      "Kept. Good wine is worth more every year, and thin wine turns to vinegar after four",
    ],
    temples: ["The temples", "50 jars a season are poured for the gods, and the priests like you better"],
    people: ["The people", "50 jars a season are opened for anybody who comes"],
    abroad: ["Ships abroad", "50 jars a season are sold. Buyers go by the label"],
  },
};

export const LABEL = {
  vintner: "Chief vintner",
  open: {
    1: "The jars are shut and the clay has dried, Pharaoh, and there’s a scribe standing in my yard with his brush wet. He writes the year, and the vineyard, and my name. Then he writes how good it is. So I’ve got to tell you. It’s thin. It’s not bad, you could give it to somebody who was thirsty. The grapes were small this year, and I walked up and down looking at them, but it didn’t make them any bigger. What do you want him to write?",
    2: "The jars are shut and the clay has dried, Pharaoh, and there’s a scribe standing in my yard with his brush wet. He writes the year, and the vineyard, and my name. Then he writes how good it is. It’s good. I’ve had a cup of it every evening to be sure. It isn’t the kind that people make songs about, and I’ve only made that kind once. What do you want him to write?",
    3: "The jars are shut and the clay has dried, Pharaoh, and there’s a scribe standing in my yard with his brush wet. He writes the year, and the vineyard, and my name. Then he writes how good it is. I’ve brought you some, because I’d like you to say it and not me. I’ve been doing this since I was nine, and I had to go and sit down on a basket. What do you want him to write?",
  },
  asks: [
    {
      t: "Who reads what’s written on a jar?",
      text: "Whoever opens it, Pharaoh. That might be you, next month. It might be some priest, or a man in Byblos who’s paid for it. The good ones go to the back of the cellar, and then it’s somebody who hasn’t been born, with a lamp, and all he’ll know about any of us is that one line.",
    },
    {
      t: "What happens between the treading and the jar?",
      text: "It boils, Pharaoh, with no fire under it. You can put your ear to the clay and hear it. We leave a little hole in the stopper so that it can breathe out, because if you don’t then it finds its own way, and I’ve picked bits of jar out of a ceiling. When it goes quiet we close the hole. That’s the last that anybody hears from it for years.",
    },
  ],
  truth: {
    1: "Write that it’s wine, and leave it at that.",
    2: "Write that it’s good wine.",
    3: "Write that it’s very good wine.",
  },
  truthAnswer: {
    1: "“Wine.” Yes. That’s fair, Pharaoh. My father used to say that you can tell an honest cellar because there’s something in it that’s only called wine. I’ll have my name put on it as well. It isn’t the grapes’ fault, and I don’t suppose that it’s mine.",
    2: "Then he’ll write it just like that, Pharaoh, and somebody will pour it out one day and nod. I like to think about the nod.",
    3: "He’d better write it slowly, then. I’ll hold the lamp for him myself, Pharaoh. I’m not going to be able to sleep, and I may as well be of use.",
  },
  boast: "Write “very good wine” on it.",
  boastAnswer:
    "On this one, Pharaoh? Well. It’s your wine. He’ll write whatever I tell him to, he’s never tasted it. It’s only that my name comes straight after. Could he leave a little space in between?",
  names: "Write the names of the people who trod it.",
  marked: "trodden by {names} and their friends",
  namesAnswer:
    "All of them? There were eleven, Pharaoh, and one of them only fell in. I don’t think that anybody’s ever written their names on anything. The scribe’s going to need smaller letters. I’ll tell them tonight, and I don’t expect that they’ll believe me.",
};

export const LATER_LABEL = {
  priest: "Priest from Bubastis",
  boast:
    "We opened some of your jars for the feast of the goddess, Pharaoh. The label said that it was very good wine, so the high table had it, and everybody took a mouthful at the same moment. Nobody said a word. Then an old lady at the end asked in a loud voice whether somebody had washed the cups in it. I laughed, I’m sorry to say, and then I thought that I had better come and tell you. Was it a mistake of the scribe’s?",
  admit: "No. I told him to write that.",
  admitted:
    "I see. I didn’t think that you’d say so, Pharaoh. I had an answer ready for the other thing. Well, I’ll tell them that the jars were meant for the kitchen, which is true enough now. And I’ll tell the old lady that she was right. She’ll be impossible about it.",
  blame: "It must have been the vintner.",
  blamed:
    "His name is on it, yes. I did see that. I’ll have the goddess’s house buy from somebody else, then, and I’ll let it be known why. It’s a pity. He came to the feast. He was sitting quite near me, and he’d gone a very strange colour.",
  merchant: "Wine merchant from Byblos",
  truth: {
    1: "I bought a few jars from this country, great Pharaoh, from a man who had them from a man. One said “good wine” and it was terrible. One said “very good wine” and I gave it to my donkey. And then there was one that only said “wine”, with your name on it, and it was exactly that. I’ve been selling wine for thirty years and I’ve never been told the truth by a jar. I’d like to buy whatever’s next to it.",
    2: "Somebody in my harbour opened a jar of yours, great Pharaoh. It said “good wine” and they passed it round, and it was good, and they started to argue about where they could get more. You don’t know how rare that is. I’ve got jars at home that say things about themselves that would make you blush. I’d like to buy some, and I’ll buy them without tasting.",
    3: "I was at a wedding in Byblos, great Pharaoh, and they opened a jar with your name on it. It said “very good wine”, and all jars say that. My wife’s brother drank it and he stopped talking, and I’ve known him for twenty years. I’ve come eight days by sea because of that. I’d like to buy some, and I won’t insult you by asking for less than you want.",
  },
  sell: "You can have fifty jars.",
  sold: "And I’ll leave the label on, great Pharaoh, just as it is. I’ll tell them that it means what it says. They won’t believe me until the second cup.",
  keep: "They aren’t for sale. But come and drink one with me.",
  kept: "Here? With you? I’m only a merchant, great Pharaoh, and I’ve got salt all over me. Well, nobody at home will ever believe it. I won’t tell them. No, I will, I’ll tell everybody.",
  mother: "Mother of a treader",
  names:
    "They tell me that my son’s name is written on something in your house, Pharaoh. I can’t read. I asked him to draw it for me in the dust, but he can’t write either, so he only told me how many birds there are in it. I don’t want anything. I thought that if I could see it once, then I’d know what he looks like.",
  show: "Come down with me. I’ll hold the lamp.",
  shown:
    "That’s it? That one there? It’s got two birds, he was right. It’s longer than I thought. Look, they’ve given him feet at the end, walking. He never could keep still. Would you mind if I put my finger on it, Pharaoh? I won’t press.",
  give: "Give her the whole jar to take home.",
  given:
    "I can’t carry that, Pharaoh. No, wait, yes I can. We won’t drink it, so don’t think that we will. I’ll put it where you can see it from the door. People are going to come round, and I’m going to have to sweep.",
};

export const BIRTH = {
  open: "I went down to the cellar because it was hot, and I was reading the jars, and there’s one from the year when I was born. It says “{label}”. It’s been down there the whole time that I’ve been up here. It’s exactly as old as I am, and nobody’s ever opened it. Can we see what I’m like?",
  asks: [
    {
      t: "What do you think that it’ll be like?",
      text: "I think it’ll be a bit cross, because it’s been in the dark. But then it’ll get better when you talk to it. I shook it, only a little, and it made a noise. I didn’t shake the others, so I don’t know if they all do that.",
    },
  ],
  drink: "Bring two cups. We’ll find out.",
  drinkAnswer:
    "It’s, um. It’s got a lot of taste in it. Is it supposed to do that at the back? You have the rest of mine. No, wait, I want to finish it, because it’s my one. Can I keep the jar? I’m going to put things in it.",
  keep: "Leave it shut. We’ll open it on the day you marry.",
  keepAnswer:
    "That’s ages. What if I don’t like who it is? Then we can open it anyway, can’t we, so that it isn’t wasted. I’m going to put a mark on it so that nobody drinks it by mistake. I’ll do a frog.",
  pour: "Let’s pour it out for the river, to thank it for you.",
  pourAnswer:
    "All of it? In the river? Then the fish will be a bit like me. I’ll carry it, and I won’t drop it, you don’t need to hold your hands out like that. Do I say something, or does it know?",
};

export const LATER_BIRTH = {
  cellarer: "Keeper of the cellar",
  frog: "I don’t want to make trouble for anybody, Pharaoh. But there was one jar in the third row with a frog drawn on it, and this morning there were eleven. They’re all of the best ones. I asked, and I was told that they’re being kept for a wedding. I’d like to know how large a wedding it’s going to be.",
  allow: "Leave the frogs. It’s going to be a big wedding.",
  allowed:
    "As you say, Pharaoh. I’ll write it down as frogs, then. They’re not bad. The one on the end has got a crown on.",
  scrub: "One frog was agreed. Wash off the other ten.",
  scrubbed:
    "I’ll do it tonight, when there’s nobody about, Pharaoh. I’ve been keeping accounts with that child for years, and I’ve never once come out ahead.",
};

export const BEFORE = {
  open: "I have the keys to the cellar, Pharaoh, and I had them under {by} too. There are {jars} jars down there that still have that name on them. “{label}”, it says. I haven’t let anybody touch them since the funeral. I wasn’t told to do that. It’s only that every time I went to fetch one, I fetched a different one. So I thought that I’d ask you what they’re for.",
  asks: [
    {
      t: "Did {by} ever come down there?",
      text: "At the end, Pharaoh, a few times, late, and without the fan bearers. We’d sit on the step. I was told once which row to leave alone, and when I asked why, the answer was that somebody would want it one day and would come down here in a bad mood looking for it. So I’ve been leaving a lamp on.",
    },
    {
      t: "Is it still any good?",
      text: "I can’t tell you that without opening one, Pharaoh, and that’s the trouble with it. It sounds right when you knock. My own opinion is that it’s better than it was, and that it’s had less to put up with than we have.",
    },
  ],
  drink: "Bring some up tonight, and call the family.",
  drinkAnswer:
    "All of them, Pharaoh? Even the ones who aren’t speaking? Yes, perhaps those most of all. I’ll wipe the jars, but I won’t wipe off the writing.",
  tomb: "Take some to the tomb, and pour it there.",
  tombAnswer:
    "I’ll carry it up myself, Pharaoh. I know that there’s a priest who does it, but he pours too fast. It ought to go in slowly, the way that you’d do it for somebody who was going to say when.",
  keep: "Leave the lamp on. It’s for whoever comes after me.",
  keepAnswer:
    "I hoped that it might be that, Pharaoh, and I had no right to hope anything. I’ll show my daughter which row it is. She’ll have the keys after me. You could come and sit on the step, if you wanted. Nobody will ask you what you’re doing there.",
};

export const LATER_BEFORE = {
  drink:
    "I’ve been putting the cups away from that night with the old wine, and I found one that was still full. It was next to the empty chair at the end. I asked who had been sitting there, and nobody had. One of the children had filled it, and then told everybody very seriously not to knock it over. What should I do with it? I don’t like to throw it out, and I don’t like to drink it either.",
  leaveCup: "Leave it where it is until it’s dry.",
  leftCup:
    "Then I’ll tell the servants. They’ll think that I’ve lost my mind, and they’ll be very careful with it. I’m glad you said that. I’d already moved my own chair a little, so that I could see it.",
  drinkCup: "Give it to me. I’ll drink to them both.",
  drankCup:
    "Both? Oh. Yes, I see. Leave me the last of it, then. It’s gone quite warm, hasn’t it, from standing in the sun. It tastes as if somebody had been holding it.",
  tomb: "I poured it, Pharaoh, and I took my time. The sand drank it straight away, and I heard it go down, so I said something out loud, I don’t know what, about the weather. There was a boy up there who guards the path. He asked me whose tomb it was, and I told him, and he’d never heard the name. He’s about nine. He asked what the wine was like.",
  tell: "Go back sometimes, and tell him who it was.",
  told: "I’d like that, Pharaoh. I don’t know any of the great things, you’d want a priest for those. But I know what was said on the step. I’ll start with that, and he can get the battles from somebody else.",
  carve: "Have the name cut deeper, where he can see it.",
  carved:
    "I’ll tell the masons, Pharaoh. He can’t read, that boy, but he’s got a finger, and he’s got nothing to do all day. He’ll have it by heart before the paint’s dry.",
};

export const AIR = {
  treader: "Treader",
  open: "It’s about my brother, Pharaoh. The new wine was boiling in its jars, down in the closed room, and the boy who looks after them didn’t come up, so another man went to fetch him. Then he didn’t come up. My brother held his breath and he got the boy out. He went back in for the other one, and that’s where they are. Nobody hurt them. There isn’t a mark on them. The lamp had gone out, and it had oil in it.",
  asks: [
    {
      t: "What do people say that it was?",
      text: "The old ones say that the god breathes in there, Pharaoh, while the wine is being made, and that there’s only enough breath for him. I don’t know about that. I know that it’s worse near the floor. The boy’s small, and he went down first.",
    },
    {
      t: "Has it happened before?",
      text: "My grandfather used to send a duck in, Pharaoh. We always thought that it was a joke of his. We’ve got ducks. Nobody sent one.",
    },
  ],
  holes: "Break holes in the walls of that room, low down.",
  holesAnswer:
    "The vintner’s going to say that the heat will get in and spoil it, Pharaoh. I’ll tell him that you said so. I’ve got a hammer. I’d like it to be me that does it, if nobody minds.",
  lamp: "Nobody goes in without a lamp and a rope. If it goes out, they pull.",
  lampAnswer:
    "And somebody who stays outside and holds the other end. Yes. That would have done it, Pharaoh. It’s only a rope. We tie up the donkeys with better rope than that.",
  work: "It’s a sad thing, but the wine can’t wait.",
  workAnswer:
    "No, Pharaoh. They said that you’d say that. I’ll go in his place, then, because it’s paid by the jar.",
};

export const LATER_AIR = {
  holes:
    "I’ve been asked to say that I was wrong, Pharaoh, about the holes in that wall. I told everybody that we would lose the lot. We lost some of it, and what’s left isn’t any worse for having had a bit of air. And I can hear them in there now, from my house. They’ve started to sing while they do it. They never used to sing in that room, and I never asked myself why.",
  sing: "Then break holes in every vat room in Egypt.",
  sang: "I’ll send word to the other vineyards, Pharaoh. They won’t like it, coming from me, so I’ll say that it came from you, and then in a year or two they’ll all tell us that they’d thought of it first.",
  thank: "It was a treader who asked for them. Tell him what you told me.",
  thanked:
    "I did mean to, Pharaoh. I got as far as his door and I talked about the weather. I’ll go back. It’s his brother that I ought to have been listening to, only I never knew that he had anything to say.",
  lamp: "The lamp went out again last week, Pharaoh, so we pulled. He came out backwards, swearing, with his face all scraped, and he wanted to know which of us had done it. Then he looked at the lamp. He sat down on the ground, and he’s a big man, and he asked for his mother. We’ve still got the rope. Some of the lads have asked whether they could each have a bit of it, to wear.",
  cut: "Let them have it, and buy a new one.",
  cutUp:
    "I’ll cut one for my brother’s wife as well, Pharaoh. She won’t know what to do with it. I don’t either, I just keep it on.",
  use: "No. Hang it by the door, where they need it.",
  hung: "You’re right, Pharaoh. It’s only any good if it’s long. I’ll hang it at the height of a boy’s hand.",
  work: "Two more, Pharaoh. The vintner sent me, because he didn’t like to come himself. The one who told you about his brother was one of them. He’d gone in first every day since then, so that nobody else would have to. The rest won’t go down there now, and I’m not going to make them. There’s wine in that room that nobody will fetch.",
  close: "Wall it up, with the wine in it, and feed their families.",
  closed:
    "I’ll put their names on the wall, Pharaoh. The treaders will build it themselves, they’ve already brought the bricks. I think that they’d started before I came to ask you.",
  send: "Send soldiers down for it.",
  sent: "Then I’ll need to tell them to hold their breath, Pharaoh. And I’ll have to tell them why.",
};
