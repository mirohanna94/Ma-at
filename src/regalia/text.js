// Every word about the pharaoh's colour and the crowns.
export const EXTRA = {
  title: "A little extra gold for",
  painters: ["The painters", "{gold} now, and again at every new year"],
  jewellers: ["The jewellers", "{gold} now, and again at every new year"],
  stopped: "There was no gold left over this year for the {half} in the artisans’ workshop.",
};

export const COLOUR_NAMES = {
  blue: "blue",
  green: "green",
  red: "red",
  yellow: "yellow",
  purple: "purple",
};

export const PAINTER = {
  role: "The royal painter",
  first:
    "You’ve been sending us gold that nobody made you send, Pharaoh, so I’ve brought you what it was spent on. These are five pots, and there’s nothing in them but colour. I’d like you to choose the one that is yours. We’ll paint your house with it, and dye the cloth to match, so that people who can’t read your name will still know whose house it is.",
  again:
    "I mixed the {old} for the pharaoh before you, and it’s still on every wall here. It has lasted well. But you’ve been walking past somebody else’s colour since the day you were crowned, so I’ve brought the five pots again, and I’d like to know which one is yours.",
  asks: [
    {
      t: "Which one would you choose?",
      text: "I’ve had blue under my fingernails since I was nine years old, Pharaoh, and my wife says that she can find me in the dark by the smell of it. So don’t ask me. I’d choose blue to paint with, and any of the others to look at.",
    },
    {
      t: "Who will ever see it, besides my family?",
      text: "Everybody who carries something to your door, to begin with. And cloth travels. If there’s a town that’s fond of you, then somebody there will ask me for a few lengths of it to hang up by the river, and I won’t be able to stop them, because I’ll be too proud.",
    },
  ],
  // What is said about each pot, and what the painter answers when it's chosen.
  pots: {
    blue: [
      "Blue.",
      "Sand, copper and ash, baked for a day and a night",
      "Nobody digs this out of the ground, Pharaoh. We make it in the fire, and one batch in three comes out grey, and then nobody in the workshop speaks until supper. I’ll start with the doorposts.",
    ],
    green: [
      "Green.",
      "Ground from the stone that copper comes out of",
      "It’s the colour of everything that comes up after the flood, so nobody will ever have to ask you what you mean by it. It darkens as it gets older. I’m telling you now, so that you don’t send for me in ten years and ask what I did wrong.",
    ],
    red: [
      "Red.",
      "Red earth, from the desert behind Aswan",
      "You know what the priests will say. It’s the colour of the desert, and of Seth, and scribes use it for bad days. But soldiers like to stand under it, and it doesn’t fade, Pharaoh. There’s red on walls that were painted before anybody had thought of the pyramids.",
    ],
    yellow: [
      "Yellow.",
      "A poisonous stone that shines, brought from far away",
      "It’s as near to gold as a brush can get. I’ll do the high parts myself, because whoever grinds it mustn’t lick their fingers, and I have two boys who lick their fingers.",
    ],
    purple: [
      "Purple.",
      "Red root over blue leaf, and dyed twice",
      "I hoped that you’d pick that one, and I was afraid of it too. There’s no stone in the world that gives it. We have to dye the cloth blue, and dry it, and dye it again in red, and I’ll have to find a way to lay it on plaster that nobody has shown me. Give me a few weeks before you look closely.",
    ],
  },
  keep: "Leave the walls as they are.",
  kept: "Then I’ll put the lids back on, Pharaoh. They keep for a long time, if nobody opens them to look. Send some gold again next year and I’ll take it that you’re still thinking.",
  keepOld: "Keep the {old}. I grew up with it.",
  keptOld:
    "I hoped that you might say that. There are some places by the stairs where children’s hands have worn it away, and I think that two of the hands were yours. I’ll touch it up everywhere else.",
};

export const COLOUR_NOTES = {
  chosen: "The painters have begun to paint the palace {colour}. It’s the pharaoh’s own colour now.",
  hung: "People in {city} have hung {colour} cloth along the river, because it’s the pharaoh’s colour. Nobody asked them to.",
  down: "The {colour} cloth is gone from the river front at {city}. Nobody will say who took it down.",
};

// In the window about a city.
export const ON_THE_QUAY = {
  yours: "Your {colour} hangs along the river here.",
  old: "They still hang the {colour} of a pharaoh who ruled before you.",
};

export const CROWN_NAMES = {
  vulture: "The crown of the great wife",
  blue: "The blue crown",
  circlet: "The circlet of flowers",
  double: "The two crowns",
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
  melted: "The jewellers’ fire was lit, and {crowns} went into it. The gold bought grain.",
};

// The room with the crowns.
export const ROOM = {
  look: "Go to the room where the crowns are kept.",
  title: "The crowns",
  leave: "Leave the room",
  next: "The next one",
  last: "The one before",
  made: "Made in year {year} of {ruler}’s reign.",
  worn: "It’s {wife}’s, and she sends for it in the morning.",
  onStand: "Nobody is wearing it.",
  give: "Put it on {wife}’s head",
  given: "{wife} wears it now.",
  melt: "Have it broken up",
  meltSub: "It would give {gold} gold",
  sure: "Break it up for good?",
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
