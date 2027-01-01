// Every word about the pharaoh's palette and the crowns.
export const EXTRA = {
  title: "A little extra gold for",
  painters: ["The painters", "{gold} now, and again at every new year"],
  jewellers: ["The jewellers", "{gold} now, and again at every new year"],
  stopped: "There was no gold left over this year for the {half} in the artisans’ workshop.",
};

export const COLOUR_NAMES = {
  geese: "the colours of the marsh",
  jewels: "the jewellers’ colours",
  palace: "the colours of the old palace",
  tomb: "the tomb painters’ colours",
  coffins: "the coffin makers’ colours",
  tiles: "the colours of the oldest pyramid",
  boats: "the colours of the old pots",
  garden: "the colours of the garden",
  feathers: "the colours of the feathered coffins",
  tent: "the colours of the tent",
};

export const PAINTER = {
  role: "The royal painter",
  first:
    "You’ve been sending us gold that nobody made you send, Pharaoh, so I’ve brought you what it was spent on. We went and looked at what people painted before us, and we copied it on to boards, and there are boards all over the workshop now. I’ve brought you two. They’re the ones that made me think of you, and I didn’t ask myself why. Choose one, and we’ll paint your house like that, and dye the cloth to match, so that people who can’t read your name will still know whose house it is.",
  again:
    "The pharaoh before you chose {old}, and they’re still on every wall here. They’ve lasted well. But you’ve been walking past somebody else’s choice since the day you were crowned, so I’ve brought two boards that made me think of you, and I’d like to know which one is yours.",
  asks: [
    {
      t: "Why these two?",
      text: "Because I’ve watched you, Pharaoh. You walk past my ladder every morning. I can’t say it better than that. If I could, I wouldn’t need the paint.",
    },
    {
      t: "Which one would you choose?",
      text: "I’ve had blue under my fingernails since I was nine years old, Pharaoh, and my wife says that she can find me in the dark by the smell of it. So don’t ask me. I’d choose whichever has the least blue in it, and then I’d miss it.",
    },
    {
      t: "Why can’t I have all the colours?",
      text: "You can, Pharaoh. My son painted a board like that when he was six. We’ve hung it up at home, and I look at it every day, because I’m his father.",
    },
    {
      t: "Who will ever see it, besides my family?",
      text: "Everybody who carries something to your door, to begin with. And cloth travels. If there’s a town that’s fond of you, then somebody there will ask me for a few lengths of it to hang up by the river, and I won’t be able to stop them, because I’ll be too proud.",
    },
  ],
  // What is said about each board, and what the painter answers when it's chosen.
  boards: {
    geese: [
      "The one with the geese.",
      "Grey, green and brown, from a tomb older than the great pyramids",
      "My apprentice cried when he saw those geese, Pharaoh. He’d walked for nine days, and he’d expected something bigger. They’re quiet colours, and you won’t notice them on the first morning. But the man who mixed them had really looked at a goose, and in a few weeks you’ll begin to see it.",
    ],
    jewels: [
      "The one like a necklace.",
      "Deep blue, turquoise, red and gold",
      "That’s the jewellers’ board, and they’ll never let me forget it. They get their blue from a stone that comes on a donkey from the end of the world. We bake ours out of sand and copper, and one batch in three comes out grey, and then nobody in the workshop speaks until supper. From where you’ll be standing, Pharaoh, you won’t be able to tell.",
    ],
    palace: [
      "The one with the spirals.",
      "Pale blue and soft red, from a palace that has fallen in",
      "There’s a pharaoh’s house across the river, or there was. The roof is lying on the floor now, with the painted side up, and the goats walk about on it. I lay down next to his bedroom to copy that piece. It’s a house for somebody who slept well, Pharaoh. I hope that it helps.",
    ],
    tomb: [
      "The white one with the stars.",
      "Every colour we have, on white",
      "My family has painted tombs for longer than anybody can count. One of them painted a queen’s, and he wasn’t supposed to say what was in it, so he only told his son, and his son only told his. I’ve never seen it. If I’ve got the green wrong, there’s one person who’d know, and she isn’t going to complain.",
    ],
    coffins: [
      "The yellow one.",
      "Yellow like gold, with red and green in every corner",
      "Everybody in Thebes wants to be buried in that yellow now, Pharaoh, because it’s as near to gold as a brush can get. I didn’t know whether to bring it. But then I thought, why should people have to wait until they’re dead? I’ll do the high parts myself, because whoever grinds the yellow mustn’t lick their fingers, and I have two boys who lick their fingers.",
    ],
    tiles: [
      "The one like water.",
      "Blue-green and white, from under the oldest pyramid of all",
      "There are rooms down there that are covered in little tiles, thousands of them, and every one came out of the fire a different blue. I don’t believe that they meant it to happen. I think they opened the oven, and looked, and decided not to say anything. We’ll have to work hard, Pharaoh, to be that careless.",
    ],
    boats: [
      "The one with the boats.",
      "Dark red on the colour of clay, from before there were pharaohs",
      "A farmer dug up a pot behind his house, and it had that on it. He wanted to know who had ruled when it was made, and I asked everybody, and nobody had. There wasn’t any pharaoh yet, and somebody sat down and painted a boat with twenty oars. I’ve put in all twenty. You can count them.",
    ],
    garden: [
      "The one with the lotus flowers.",
      "Green, white and a little purple, from a city that people don’t talk about",
      "I’m not going to say where I saw that, Pharaoh, because the man who built the place isn’t supposed to have existed. There’s only sand and broken walls there now. But they’d made flowers out of glass and clay, and they’re all still open. It’s the only garden I know that doesn’t need a gardener.",
    ],
    feathers: [
      "The dark one.",
      "Black-green and red, from coffins that are painted like wings",
      "My grandmother’s people were buried in those. There were strangers ruling in the north then, and there wasn’t much gold in Thebes, or much of anything. So they painted wings round their dead with what they had, and it came out dark. It makes me stand up straighter, Pharaoh. You may find that people talk more quietly in the corridors.",
    ],
    tent: [
      "The one with the zigzags.",
      "Wine red and orange, from a ceiling that is painted like a tent",
      "A steward had his tomb painted like that, so that he could lie under a tent for ever, with the flap open and guests on their way. You can’t be sad under it. I’ve tried, when my mother-in-law was ill. We’ll begin where you eat, Pharaoh, and you’d better tell the kitchens that there will be more people.",
    ],
  },
  // When somebody from the house has painted it already.
  sawIt:
    "I’ve seen what was done to your walls while we were busy, Pharaoh. I walked past it yesterday with my eyes shut, and I had to be led. The colours are right, I’ll say that. Somebody chose well. But one of the birds has three legs. We’ve got the pigments now, and the time, and I’d like to ask you, as politely as I can, to let us do it again.",
  whoDidIt: {
    t: "The man who did it worked hard.",
    text: "I know he did, Pharaoh. I went to see him. He told me that he’d done the last wall by lamplight, because he didn’t want you to wake up to half of it. I’ve asked him to grind for us. He’s got good wrists, and he shouldn’t be left alone with a brush.",
  },
  properly: "Do it again, and do it properly.",
  another: "Yes, but I’d like the other one this time.",
  likesIt: "I like it as it is.",
  leftIt:
    "Then it stays, Pharaoh, and I’ll tell the others that it was meant. I may ask for the other staircase, from now on.",
  keep: "Leave the walls as they are.",
  kept: "Then I’ll wrap the boards up again, Pharaoh. They’ll keep. Send some gold again next year and I’ll take it that you’re still thinking.",
};

// Somebody from the house, who comes to every new pharaoh. He does it for nothing, and it's never quite straight.
export const HOUSE_PAINTER = {
  role: "The man who whitewashes the kitchens",
  first:
    "I do the kitchens, Pharaoh, and the wall behind the ovens every spring. I’ve been looking at the front of your house, and there’s nothing on it that says who lives here. I’m not a painter. But I’ve got brushes, and I’ve got whatever is left at the bottom of other people’s pots, and I’ve seen some fine things on walls in my life and tried to remember them. If you tell me which of these two you like, I’ll do my best.",
  again:
    "I do the kitchens, Pharaoh. The pharaoh before you had {old} on these walls, and I thought that you might like your own. I’m not a painter. But I’ve got brushes, and I’ve got whatever is left at the bottom of other people’s pots. If you tell me which of these two you like, I’ll do my best.",
  asks: [
    {
      t: "Will it look like the real ones?",
      text: "From the river it will, Pharaoh, if you’re in a boat, and the boat is moving.",
    },
    {
      t: "Who does it properly?",
      text: "The painters in the artisans’ workshop. They’d want gold for it, and more than once, and then they’d want to be left alone for a year. When you see what they do, you understand it. I had to sit down once in front of a duck.",
    },
  ],
  answers: {
    geese:
      "I like that one too. I can do the back of a goose and I can do the front of a goose, and I’ll have to see what happens where they meet.",
    jewels:
      "That’s a lot of blue, Pharaoh, and blue is what people don’t leave in their pots. I’ll put chalk in it. It may come out more like the sky than like the stone.",
    palace: "Spirals. All right. I’ll start each one in the middle and stop when I meet the next one.",
    tomb: "That one has every colour in it, so if I run out of one I can go on with another. I’ll count the stars’ points as I go, but I can’t promise you five.",
    coffins:
      "That’s the yellow that they put on coffins. I can’t get that, but there’s a bank of yellow earth behind the donkey sheds, and I’ve always thought that it was too good for donkeys.",
    tiles:
      "I’ll never get that blue. But I’ve noticed, Pharaoh, that if you look at any wall for long enough in the sun, and then shut your eyes, it’s blue.",
    boats:
      "I can do boats. My brother has one. It hasn’t got that many oars, and it’s got a hole in it, but I know what it ought to look like.",
    garden:
      "Flowers are good, because nobody can tell you that a flower is wrong. I’ll mix the purple out of grape skins, and I’ll do that part last, in case it smells.",
    feathers:
      "That’s mostly soot, Pharaoh, and I’ve got more soot than anybody in Egypt. I’ve been scraping it off your ceilings for twenty years. I knew that it would be good for something.",
    tent: "Up and down, up and down, all the way round the house. I’ll need somebody to tell me when I’m back at the beginning.",
  },
  kept: "That’s all right, Pharaoh. White is good too. I do a very good white.",
};

export const COLOUR_NOTES = {
  chosen: "The painters have begun to paint the palace in {colour}. They’re the pharaoh’s own now.",
  hung: "People in {city} have hung cloth in {colour} along the river, because the pharaoh chose them. Nobody asked them to.",
  down: "The cloth in {colour} is gone from the river front at {city}. Nobody will say who took it down.",
};

// In the window about a city.
export const ON_THE_QUAY = {
  yours: "Cloth in your own colours hangs along the river here.",
  old: "They still hang {colour}, which a pharaoh before you chose.",
};

export const CROWN_NAMES = {
  vulture: "The crown of the great wife",
  blue: "The blue crown",
  circlet: "The circlet of flowers",
  double: "The two crowns",
  band: "The oldest crown",
};

export const JEWELLER = {
  role: "Master jeweller",
  // What the jeweller has thought of, and what is said when it's ordered.
  asks: {
    vulture: [
      "I’ve been looking at your wife, Pharaoh. Please don’t have me beaten before I’ve finished. I was looking at how she holds her head, because I’d like to make something for it. It would be a vulture in beaten gold, with the wings coming down behind her ears, and two feathers standing on top as long as my arm. I haven’t made one before, and neither has anybody else who’s alive.",
      "I’ll need to measure her. My wife will do that part, with a piece of string, and she’ll talk the whole time.",
    ],
    blue: [
      "A pharaoh used to have a blue crown to go to war in, or to go and look at one. It isn’t metal, whatever people think. It’s leather, stretched over a frame while it’s wet, and there are hundreds of little gold rings sewn on to it. I’ve worked out how many, and how long it would take, and my eyes are still good enough. In five years they may not be.",
      "Then I’ll go to the tanner today, before he sells the good hide to a sandal maker.",
    ],
    circlet: [
      "I’d like to make something small, Pharaoh. It’s a thin band of gold with flowers on it, and each flower has five petals of red and blue stone, and there’s a cobra in the middle that is no longer than my thumb. It weighs almost nothing. I’d only like to know that I can do it, and then I’d like somebody to wear it who runs about.",
      "I’ll begin with the cobra, because if the cobra is no good, then the rest of it doesn’t matter.",
    ],
    double: [
      "There’s the white one for the south, and the red one for the north, and somebody has to make them so that the one sits inside the other and neither of them falls off when you look down. My teacher told me how his teacher did it. I’d like to try, before I’m the only one who has been told.",
      "Good. I’ll want you to sit for me, Pharaoh, and look down, and up, and down again. It’s very dull, and I’m sorry.",
    ],
  },
  order: "Make it.",
  orderSub: "Costs {gold} gold",
  notNow: "Not this year.",
  notNowAnswer:
    "Then I’ll keep the drawing. I’ve pinned it over my bench, where the lamp smoke gets at it, so I’d ask you not to wait too long.",
  questions: {
    vulture: [
      {
        t: "Why a vulture?",
        text: "Because she stands over her young with her wings out, Pharaoh, and lets the sun burn her instead of them. That’s what they told me when I was learning, anyway. I went out and watched one for a day, and mostly it ate.",
      },
    ],
    blue: [
      {
        t: "What happened to the old ones?",
        text: "Nobody knows, Pharaoh. There’s a blue crown on every wall between here and Aswan, and I’ve never met anybody who has held one. I think that they got old and the leather cracked, and somebody was told to throw them away, and didn’t like to say so.",
      },
    ],
    circlet: [
      {
        t: "Who is it for?",
        text: "That’s for you to say. When I drew it I was thinking of my own daughter, who would have lost it in a canal by the evening.",
      },
    ],
    double: [
      {
        t: "Is it heavy?",
        text: "It has to be a little heavy, so that you remember that it’s there. But I’ll make the white part out of felt, so it’ll be more hot than heavy.",
      },
    ],
  },
  // Brought to the pharaoh a few months later.
  done: {
    vulture:
      "It’s finished, Pharaoh, and it’s in the next room, on {wife}’s head. She wouldn’t give it back. She’s been standing in front of the water basin since I put it on her, and she’s only spoken once, and that was to tell me to be quiet.",
    blue: "Here it is, Pharaoh. I counted the rings again last night, and there are four hundred and six. Try it on, and don’t bend down for anything. If you drop something, somebody will pick it up. That’s what the crown is for, as far as I can tell.",
    circlet:
      "I made the flowers, and then I made them again, because the first ones looked like money. The cobra came out right on the first morning, Pharaoh. I’ve never told anybody how, because I don’t know.",
    double:
      "They hold together. I put them on my nephew and told him to climb a palm tree, and they only came apart when he did. So you’re safe with them, Pharaoh, as long as you stay out of trees.",
  },
  // The circlet goes to one of the daughters.
  giveGirl: "Put it on {girl}.",
  gaveGirl:
    "It’s a little loose, Pharaoh, and I’ve left it so, because heads grow. She asked me whether the cobra bites. I told her that it only bites people who lose it.",
  doneOpts: [
    "Let everybody see her.",
    "Put it in the room with the others.",
    "It’s the finest thing in the house.",
  ],
  doneAnswers: [
    "They’ve seen her. The whole kitchen came out to look, Pharaoh, and something is burning.",
    "I’ve put a stand for it there already, and a lamp next to it. If you go in at night, take a moment before you light the lamp. You can see the gold before you can see anything else.",
    "I’d rather that you told my apprentices that, Pharaoh. They think that I shout for no reason.",
  ],
};

export const CROWN_NOTES = {
  made: "The jewellers have finished {crown}.",
  given: "The pharaoh has put the crown of the great wife on {wife}’s head.",
  givenGirl: "The pharaoh has given {girl} the circlet of flowers.",
  melted: "The jewellers’ fire was lit, and {crowns} went into it. The gold bought grain.",
};

// The room with the crowns.
export const ROOM = {
  look: "Go to the room where the crowns are kept.",
  title: "The crowns",
  about: "Tap one to go up to it.",
  few: "These two were here before you.",
  many: "The oldest stand at the back.",
  back: "Step back",
  nobodys:
    "Nobody remembers whose it was. Two of the stones have fallen out, and somebody has polished away the name on the inside.",
  fathers: "Your father wore it on the day he was crowned, and complained about his neck for a week.",
  theFathers: "The father of {ruler} wore it.",
  putOn: "Wear it",
  takeOff: "Take it off",
  yours: "You’re wearing it.",
  leave: "Leave the room",
  next: "The next one",
  last: "The one before",
  made: "Made in year {year} of {ruler}’s reign.",
  // What it looks like, by the taste of the pharaoh who had it made.
  tastes: {
    soldier:
      "There are arrowheads all the way round it. {ruler} tried one with a thumb and sent it back to be sharpened.",
    priest:
      "It’s silver, because {ruler} was told that the bones of the gods are silver, and asked for the same.",
    splendid:
      "{ruler} looked at the drawing and asked whether there was room for more stones, and there was.",
    plain: "The jeweller showed {ruler} nine drawings, and this was the one with nothing on it.",
  },
  worn: "It’s {wife}’s, and she sends for it in the morning.",
  wornGirl: "It’s {girl}’s. She’s told every evening to bring it back.",
  onStand: "Nobody is wearing it.",
  give: "Put it on {wife}’s head",
  given: "{wife} wears it now.",
  melt: "Have it broken up",
  meltSub: "It would give {gold} gold",
  sure: "Break it up for good?",
  sureInherited: "It isn’t yours alone. The priests will hear of it. Break it up for good?",
  yes: "Yes, put it in the fire",
  no: "No, leave it on its stand",
  goneBread: "The stand is empty. {ruler} had it broken up in a hungry year, and people ate.",
  goneGold: "The stand is empty. {ruler} had it broken up for the gold.",
};

// In a hungry year.
export const HUNGRY = {
  choice: "Take nobody’s, and break up the crowns for grain ships",
  sub: "{gold} gold from the fire, and {price} for the ships",
  gladly:
    "Your wife had hers off before I’d finished asking, Pharaoh. She put it in my hands herself, and she said that it had always given her a headache. I don’t think that’s true. The jeweller asked to light the fire himself, and he told me to stand outside while he did it. The ships will be here by the full moon.",
  grudging:
    "Your wife asked me whether there wasn’t anything else in this house that could be sold first, Pharaoh, and she looked at me while she said it. Then she took hers off and left it on the floor. The jeweller put them in the fire himself, one after another, and he didn’t say a word to anybody. The ships will be here by the full moon.",
  nobody:
    "The jeweller asked to light the fire himself, Pharaoh. He put them in one after another, and when I said that he could make others he told me that he’d be dead by then. The ships will be here by the full moon.",
};

// Some months later somebody comes who ate that bread.
export const ATE = {
  role: "Farmer’s widow",
  text: "I won’t take long, Pharaoh. I have three children, and in the hungry year I had already decided which of them would get my share. Then a boat came. The man on it said that the bread was made out of a crown, and my youngest looked for bits of gold in hers. I’ve walked here to see whose head it had been on.",
  asks: [
    {
      t: "Did she find any gold?",
      text: "She found a small stone and bit on it, and lost a tooth that was loose anyway. She has kept it. She tells everybody that it came from the crown, and I’ve never put her right.",
    },
  ],
  opts: [
    "It was only gold. Go home to them.",
    "Let her see the empty stands.",
    "Give her bread for the way.",
  ],
  answers: [
    "That’s easily said by somebody who has had some. But I’ll tell them that you said it, Pharaoh, because it’s a good thing to have said.",
    "So that’s where it stood. You’ve left the stand there, and somebody has dusted it. I thought that you’d have put something else on it by now.",
    "I had thought that it would be ordinary bread, and it is. I’m glad. I don’t know what I would have done with the other kind.",
  ],
};

// The pharaoh has put on a crown that somebody else had made. Those who know it recognise it, and nobody else does.
export const OLD_CROWN = {
  vizier: {
    text: "That isn’t new, Pharaoh. I’ve walked past it in that room for years, so I’d know it anywhere. But the hall is full this morning, and most of them have never been close enough to a crown to tell one from another. Somebody is going to ask me where it came from, and I’d like to give the same answer that you give.",
    honour: "Tell them whose it was, and that I wear it to honour them.",
    honourNobody: "Tell them that it’s the oldest one we have.",
    honoured:
      "Then I’ll say it loudly, Pharaoh, so that I only have to say it once. The old ones will like it. Some of them will cry, and they’ll tell you that it’s the incense.",
    claim: "Tell them that I had it made.",
    claimSub: "Somebody may know better",
    claimed:
      "I’ll say that, Pharaoh. I’ll say it quickly, and then I’ll talk about the harvest. Most of them will go home and tell their children about it. I only hope that nobody is standing near the front who used to polish it.",
    silent: "Don’t tell them anything.",
    wasSilent:
      "Then they’ll tell each other, Pharaoh, and in a month we’ll find out which story they liked best.",
  },
  // Somebody who has never been near a crown before.
  potter: {
    role: "Potter",
    text: "I saw you go by at the river, Pharaoh, and I saw the crown. I was so close that I could have touched the man who was in front of me, who was quite close. My wife says that times can’t be as bad as I tell her they are, if the pharaoh is having crowns made. So I’ve come to ask, because I’ve already told my children that there won’t be any new sandals this year.",
    better: "Times are getting better. Buy the sandals.",
    betterAnswer:
      "I’ll tell her that she was right, then. She’ll want to know exactly how you said it, so I’m going to say it to myself all the way home.",
    wait: "Wait another year with the sandals.",
    waitAnswer:
      "That’s what I thought. I won’t tell her about the crown again. I’ll tell her that it was a hat.",
  },
  // And somebody who has.
  polisher: {
    role: "Old polisher of crowns",
    text: "I polished the crowns in this house for thirty years, Pharaoh, until my hands began to shake. There’s a dent in that one over the left ear, because I dropped it when I was eleven, and I’ve never told anybody. So when it went by on your head, and the man next to me said that it was new, I laughed so much that I had to sit down. He asked me why, and I haven’t told him. I have a grandson who needs work.",
    work: "Your grandson can start tomorrow, polishing crowns.",
    workAnswer:
      "He’s a careful boy. He’s much more careful than I was. And I’m old, Pharaoh, and I forget things. By tonight I won’t remember what was so funny.",
    pay: "Take this, and go home.",
    paid: "This is more than I got for the thirty years. I’ll go home, Pharaoh. But I’d like you to know that I would have settled for the boy.",
    dare: "Tell whoever you like. It’s an old crown.",
    dared:
      "Then I’ll tell the man who stood next to me, because he’s been worrying about it. He has a stall at the landing place, Pharaoh, so I expect that everybody will know by the evening.",
    // When the pharaoh has said openly whose it was.
    honest:
      "I heard your vizier say how old that crown is, Pharaoh, and I came as fast as I can walk now. I polished it for thirty years. There’s a dent in it over the left ear, because I dropped it when I was eleven, and I’ve never told anybody. I thought that I ought to tell somebody before I die, and you’re the only one who can feel it.",
    forgive: "I can feel it. I’ll leave it there.",
    forgiven: "Thank you, Pharaoh. I used to lie awake about that. Sixty years, and it was only a dent.",
    mend: "I’ll have it mended.",
    mended:
      "That’s right, that’s what should be done. Only ask them to go gently, Pharaoh. The gold is thin there. I know, because I made it thin.",
  },
  noteHonour: "The pharaoh wears an old crown again, and everybody was told how old it is.",
  noteClaim: "People have seen the pharaoh in a crown, and they’ve been told that it’s new.",
  noteFound: "Everybody at the landing place knows now that the pharaoh’s new crown is an old one.",
};

// Said to the jeweller when there isn't enough gold for a new crown.
export const WEAR_OLD = {
  t: "There’s no gold for it. I’ll wear one of the old ones.",
  answer:
    "Then let me clean it before you do, Pharaoh. Somebody has been polishing the outside of those for a hundred years, and nobody has ever looked inside.",
};
