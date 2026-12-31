// What people say when they come to ask for water, from a town that can't become more than a village without it, and when it has
// come. {town} is where they live, and {seasons} how long the digging takes.
export const THIRST = {
  mine: {
    who: "Water-carrier from {town}",
    f: 1,
    text: "I carry water to {town}, Pharaoh, and so do my two girls. We go down to the river with the donkeys and it takes us three days to come home, and by then the donkeys have drunk a third of it. I’m not here to say that we’re dying, because we aren’t. But my sister wanted to bring her family out to us, and I had to tell her not to come, because I couldn’t think who would carry for them.",
    asks: [
      {
        t: "What would you do with more water?",
        text: "I’d grow onions, Pharaoh. Everybody laughs at me when I say it. But we’ve eaten bread and dried fish for so long that I dreamt about an onion, and when I woke up I was angry with my husband because he hadn’t brought me one.",
      },
      {
        t: "Is there water under the sand?",
        text: "The old men say so, Pharaoh. They showed me a place where a bush stays green right through the summer. We’ve dug there with our hands as deep as I’m tall, and the sand at the bottom was cold.",
      },
    ],
  },
  stop: {
    who: "Gardener from {town}",
    f: 0,
    old: 1,
    text: "I was a gardener before I followed my son out to {town}, Pharaoh, and I’ve got nothing to do there. The one well gives enough for the donkeys, and people drink after them. So nobody stays. A caravan comes in, and the traders look at our children, who’ve never climbed a tree, and in the morning they move on. I’d dearly love to have a bit of wet ground there, and I think that they’d stop and look at it.",
    asks: [
      {
        t: "What do you eat out there?",
        text: "We eat whatever the caravans sell us, Pharaoh, at the price that they’ve thought of on the way. They know very well that we can’t walk to another market.",
      },
      {
        t: "Would anything grow in that soil?",
        text: "Anything would, Pharaoh, if it could drink. I spat out a melon seed beside the trough last year, and it came up. A donkey ate it before I’d finished showing it to people.",
      },
    ],
  },
  fort: {
    who: "Midwife from {town}",
    f: 1,
    old: 1,
    text: "I’ve brought nineteen children into the world at {town}, Pharaoh, and for each of them I had to ask the soldiers for a jar out of their own share. They gave it to me every time, and they never said a word, but I saw how they looked into the jar afterwards. The water comes with the supplies, and if the supplies are late then nobody washes. We’d like to have some ground there that’s wet, and something green on it. Two of my mothers have gone home to the river already.",
    asks: [
      {
        t: "Do the soldiers want this too?",
        text: "They told me to say that they were managing, Pharaoh. Then the sergeant came after me as far as the gate, and he asked me whether I could mention figs.",
      },
      {
        t: "What if an enemy comes to drink there?",
        text: "He’d have to come past our wall to reach it, Pharaoh. And at the moment, if he sat down in front of that wall and waited, we’d be thirsty long before he was.",
      },
    ],
  },
};

// Said first, if somebody from the same town has been here before.
export const ASKED_BEFORE = {
  food: "The grain that you sent us is finished, Pharaoh, and we were glad of it, and nobody at {town} has forgotten who it came from. But we still can’t grow any of our own.",
  no: "You told us that we’d have to manage, Pharaoh, and we’ve managed. There are as many of us at {town} as there were then. There’ll never be more, as long as every jar has to be carried there.",
};

export const WATER = {
  dig: "I’ll send people to dig for water.",
  digSub: "Costs {grain} grain and {gold} gold. It takes {seasons} seasons",
  digAnswer:
    "I’ll show them where to start, Pharaoh. I’ll walk home in front of them, and I don’t think that I’ll feel my feet at all.",
  canal: "I’ll have a canal dug to you.",
  canalAgain: "I’ll have your canal finished.",
  canalAfter: "It would branch off {road}, and there’s no water in that yet",
  canalWaits: "Everybody who could dig is working on {road}",
  canalAnswer:
    "A canal, Pharaoh? All the way out to us? I came to ask you for a jar and you’ve given me the river. We’ll start digging from our end as soon as I’m home, and my neighbours can laugh at me until they see the others coming the other way.",
  food: "I’ll send you food for now.",
  foodSub: "Costs {grain} grain",
  foodAnswer:
    "Thank you, Pharaoh. It’ll be eaten slowly, and the children will have theirs first. May I come back, if we’re still carrying water next year?",
  no: "You’ll have to manage.",
  noAnswer: "Then we’ll manage, Pharaoh. I only thought that you’d want to know what it’s like.",
};

// Where there's rock between the town and the river.
export const NO_CANAL = {
  t: "Could we dig a canal to you?",
  text: "People have tried, Pharaoh. There’s rock between us and the river, all the way, and it broke every hoe that they took up there. My uncle still has the handle of his. Whatever water we’ll ever have is underneath us.",
};

/** The canal has got there, and the same person comes back. */
export const CANAL_CAME = {
  text: "It came in the evening, Pharaoh. We’d dug the last of it ourselves, and we stood there and nothing happened, and then somebody’s dog barked at something brown that was coming along the bottom. The children ran beside it the whole way to {town}. There are people sowing barley now where I used to rest the donkeys, and a boat came yesterday, a very small one. I’d never seen a boat from my own door.",
  options: [
    {
      t: "Then you’ll never have to carry a jar again.",
      text: "I went down with one the next morning all the same, Pharaoh. I stood there with it on my shoulder, and it took me a while to think of what else I could do with a morning.",
      deed: "You had a canal dug to {town}, so that nobody has to carry water there",
      tags: { mercy: 1 },
    },
    {
      t: "Keep the mud out of it, and it’ll last longer than we will.",
      text: "We’ve shared it out already, Pharaoh, so many steps for each house, and there’s been one fight about it. I think that means that we’re a real town now.",
      deed: "You told the people of {town} to look after their canal",
      tags: { justice: 1 },
    },
  ],
};

/** Months of digging later, the same person comes back. */
export const WATER_CAME = {
  text: "They found it, Pharaoh. They had gone down so far that we couldn’t see the man at the bottom any more, and then he shouted, and he came up wet to the knees. Nobody at {town} went to bed that night. There’s a pool now, and a well beside it, and we’ve planted what we could. People have already written home to say that there’s room. They’ve asked me to find out what the well should be called.",
  mine: {
    t: "Let it have my name.",
    text: "I’ll have it cut into the stone, Pharaoh, at the height where people bend down to drink. They’ll read it every morning, those of them who can, and they’ll tell it to the others.",
  },
  theirs: {
    t: "Name it after the man at the bottom.",
    text: "He’ll be so ashamed that he won’t come out of his house, Pharaoh, and his mother won’t talk about anything else until she dies. Thank you. I’ll tell them myself.",
  },
};
export const WATER_DEEDS = {
  dig: "You had people dig for water at {town}",
  canal: "You had a canal begun to {town}",
  food: "You sent food to {town}",
  no: "You told {town} to manage without water",
  mine: "You gave your own name to the well at {town}",
  theirs: "You named the well at {town} after the man who dug it",
};
