// A small square in Thebes where people live who belong to no guild: the baker, the well, two men and a donkey, and a girl who
// draws. What you do there is remembered (state.thebes), and years later somebody tells you what became of it.

export const STREET_SIGNS = {
  bread: ["Fresh bread", "Go over to the ovens."],
  well: ["Women at the well", "Go over to the well."],
  fight: ["Two men shouting", "See what the shouting is about."],
  child: ["A girl drawing", "Look at what the girl is drawing."],
  grown: ["Somebody who knows you", "Somebody is waving at you."],
};

export const ARRIVE = {
  first:
    "Most of Thebes lives like this and belongs to no guild. Nobody was told that you were coming, so the children have seen you first.",
  still: "The square has got used to you being here. The children have gone back to chasing the goat.",
  dark: ["Stay until it’s dark, in a borrowed cloak.", "As nobody"],
  leave: "Leave the street.",
  later: "Another time.",
};

export const BAKER = {
  who: "Baker",
  hello:
    "You’re standing in the smoke, Pharaoh, so come round to this side. It’s emmer, and it’s only just out of the oven. Pull it apart before you put it in your mouth, or you’ll burn yourself and I’ll be blamed for it.",
  taste: "Taste the bread.",
  tasted:
    "Well? If something crunched, that’s the grindstone. It gets into every loaf in Egypt, and my father hadn’t a tooth left that met another one.",
  opinions: [
    ["It’s the best I’ve had this year.", "Then they’re feeding you badly up there."],
    ["It’s mostly sand.", "It’s a good deal of sand, but there’s bread in between."],
  ],
  sack: "I’ll tell you what would make it better, and that’s more of it. The sack gets lighter every month, Pharaoh, and I’m always told that it’s the same sack.",
  whoSays: "Who tells you that?",
  boy: "The boy who brings it from the granary. He’s a good boy, and he looks at his feet while he says it. So last week I laid a plank over a stone, with my sack on one end and my neighbour’s old one on the other, and mine went up in the air.",
  check: ["I’ll have the measures checked.", "The granary scribe will hear of it"],
  checking: "Would you? Then don’t say that it was me, Pharaoh. Say that it was the plank.",
  share: "Bring this street more grain, today.",
  sharing:
    "It’ll be gone before it’s dark, Pharaoh. Look at that, they’ve smelled it already, and I haven’t even lit the second oven.",
  afterShare:
    "I’ve had to hide one behind the oven for my own husband, Pharaoh. The small boy at the front has been round three times, and each time he tells me that he’s his brother.",
  afterCheck:
    "They came with a proper measure and two scribes to watch each other. I’ve never been so polite to anybody in my life. This is a real sack, Pharaoh. You can taste it, because I’ve stopped being careful.",
  checkedNote: "The grain measures of Thebes were checked, and a sack weighs what it should again.",
};

export const WELL = {
  who: "Woman at the well",
  hello:
    "We’d have swept if anybody had told us, Pharaoh. You’re welcome to some water, but you’ll have to wait behind her, because she’s been here since before the sun was up.",
  helloTwo:
    "We don’t know what to do with ourselves now that there’s no line, Pharaoh. We’ve started standing here on purpose.",
  food: {
    t: "Is there enough to eat?",
    good: "It’s been better since you opened the granary, Pharaoh. My youngest has stopped asking what’s for supper, because now there’s an answer.",
    sent: "We stood here and counted the sacks that went past on their way to {city}. I’m sure that they’re hungry in {city}, Pharaoh. We only counted them.",
    fair: "Nobody’s hungry, and nobody’s full. My mother would have called that a good year, but she’d seen some of the others.",
    bad: "I give the children theirs first, Pharaoh, and then I tell them that I ate while I was cooking. The eldest has begun to say that he ate at his friend’s house. He hasn’t got a friend with a house.",
  },
  me: {
    t: "What do they say about me?",
    god: "My cousin lived in the street that the priests wanted, so I’d ask somebody else, Pharaoh. She’s sleeping on my roof with five children, and there’s a boat turning round where her kitchen was.",
    keep: "That sixty families stood in front of you and you didn’t look away. I’ll be honest with you, we’d all laid bets, and I lost a very good pot.",
    waiting:
      "That half of a street is standing outside the leader’s house, and that they’re all waiting to hear what you’ll do. We’re waiting too, Pharaoh. We’ve just got more to carry.",
    loved:
      "Good things, mostly. My mother-in-law has named the new goat after you, and she doesn’t like many people. I wouldn’t let the goat hear you complain about it.",
    calm: "That you’re the pharaoh, and that the river comes up every year, and that neither of them asks us first. Nobody means it badly. You’re a long way off, that’s all, and the well’s just here.",
    hated:
      "I’ve got three children, Pharaoh, so I’m not going to answer that. You could look at how everybody else has suddenly found something to do with their jars.",
  },
  guilds: {
    t: "What about the guilds?",
    fading:
      "My brother was one of the {trade}, Pharaoh, and he was somebody then. Now he comes and stands here with us, because he can’t get used to the quiet over there.",
    half: "The {trade} are doing well, and don’t they let us know it. But there’s all that empty ground across the avenue, and a hundred children on it with nothing to do but throw things at mine.",
    good: "You can’t cross the road now without meeting somebody’s son from the {trade} in clean linen. We complain about it, Pharaoh, but we’ve all started washing ours.",
    learning:
      "There are children learning to be {trade} now, where it used to be goats. Come and ask me again in two years, Pharaoh, because at the moment it’s mostly noise.",
    none: "What guilds, Pharaoh? There are two big pieces of ground here with walls round them, and it’s goats in both. My son is nine and he’s good with his hands, and at the moment what he does with them is throw stones at the goats.",
  },
  need: {
    t: "What do you need most?",
    text: "Another well. You can see for yourself, Pharaoh. There are four hundred houses and one rope, so a girl who ought to be learning something stands here for half of every day with a jar on her head.",
    dig: "Then you’ll have another well.",
    dug: "They’ll start on it before you’ve got back to your boat, Pharaoh. I’ve told the smallest girls that they can go first when the water comes, and now they’re all standing in a line over there, and it’s only a mark on the ground.",
    note: "You had a second well dug for the people of Thebes.",
  },
};

// The donkey is either lame from before the sale, or was loaded with far too many bricks after it.
export const QUARREL = {
  next: "The woman next door",
  buyer: "The man with the brick",
  seller: "The man who sold the donkey",
  hello:
    "It’s about the donkey, Pharaoh. Yesterday it was only shouting, but today that one has picked up a brick, so I’d be glad if somebody stood between them.",
  brick: "Put the brick down, and tell me.",
  story:
    "I gave him two goats and a bed for that animal, Pharaoh. On the third day it lay down in the road, and it’s hardly stood up since. He knew. You can’t tell me that he didn’t know.",
  askSeller: "What do you say to that?",
  sellerSays:
    "It walked out of my yard on four good legs, Pharaoh, and half of the street saw it go. What he did with it afterwards is what I’d like to hear about, and I notice that he hasn’t told you.",
  askNext: "Who else saw it?",
  nextSays: {
    lame: "I’ve nothing against either of them, Pharaoh. But that donkey was limping a month ago, long before it was sold, because my daughter asked me why it walked like her grandfather.",
    bricks:
      "I’ve nothing against either of them, Pharaoh. But he came past here with it the day after he bought it, and there were so many bricks on its back that I only knew it for a donkey by the ears.",
  },
  look: "Look at the donkey yourself.",
  seen: {
    lame: "One hoof is swollen and hot. Higher up the leg the hair has grown back white in a ring, where somebody once kept it bandaged for a long time.",
    bricks:
      "The legs are sound. On both sides of its back the skin is rubbed raw, where a load has sat that was far too heavy for it.",
  },
  judge: {
    back: "Give him back what he paid.",
    stands: "The sale stands.",
    half: "Each of you bears half.",
  },
  // who answers, and what they say, by what was true
  answer: {
    back: {
      lame: [
        "seller",
        "I meant to tell him, Pharaoh. I meant to tell him on the day that I sold it, but by then he’d already brought the goats, and my wife liked the goats.",
      ],
      bricks: [
        "seller",
        "As you say, Pharaoh. He’ll have his goats back by tonight. I only hope that nobody ever sells him anything else that breathes.",
      ],
    },
    stands: {
      lame: [
        "buyer",
        "Then I’ve paid for a donkey that couldn’t walk, and everybody here knows it. They’re all looking at the ground, Pharaoh. You could ask yourself why.",
      ],
      bricks: [
        "buyer",
        "How many bricks is too many, then? I’m really asking, Pharaoh, because nobody has ever told me.",
      ],
    },
    half: {
      lame: [
        "next",
        "Neither of them’s happy, Pharaoh, so I think that it’ll hold. By the feast they’ll be drinking together, and telling it as if it had happened to somebody else.",
      ],
      bricks: [
        "next",
        "Neither of them’s happy, Pharaoh, so I think that it’ll hold. By the feast they’ll be drinking together, and telling it as if it had happened to somebody else.",
      ],
    },
  },
  after: {
    back: {
      lame: "He gave the goats back, and he carried the brick home for him as well. It’s been so quiet since then that I can hear my husband.",
      bricks:
        "He gave the goats back, Pharaoh, because you said so. But I saw those bricks, and so did everybody else, and nobody’s talking about it.",
    },
    stands: {
      lame: "The donkey’s still lying there. He brings it water every evening and he doesn’t look at anybody. I think that you were told wrong, Pharaoh.",
      bricks:
        "He’s asked my boy to help him count the bricks from now on. The donkey’s on its feet again, and it’s decided that it doesn’t like him.",
    },
    half: {
      lame: "They’ve agreed to share the donkey until it’s well, and now they’re arguing about which half eats.",
      bricks:
        "They’ve agreed to share the donkey until it’s well, and now they’re arguing about which half eats.",
    },
  },
};

export const GIRL = {
  who: "Girl who draws",
  hello: "Don’t stand on the goose!",
  ask: "Who taught you to draw?",
  answer:
    "Nobody. I look at them down at the river, and when I come home they’re still in my head, so I put them here before the wind gets them. The wind’s had four since this morning.",
  draw: "Draw one for me.",
  drawn:
    "Now? All right. Most people make all the feathers go the same way, because they’ve never looked at one. This is the big one who lives by the steps, and he’s angry with you because you’re standing in his place.",
  send: "Send her to the {trade}.",
  sendSub: "A place in their school",
  sent: "My mother says that they only take their own children. But if it’s you who asks them, then I don’t think they can say that. Do I have to go now? I haven’t done his feet.",
  pen: [
    "Give her the reed pen and ink that you sign your orders with, so that she can draw on more than dust.",
    "Your own pen",
  ],
  penned:
    "To keep? My brother’s going to say that it’s his. Could you tell him that it isn’t, while you’re still here, so that he hears it from you?",
  stop: "That’s enough drawing. Help your mother.",
  stopped:
    "She doesn’t answer you. She rubs out the goose with her foot, beginning with the head, and then she picks up a water jar that’s nearly as tall as she is.",
  after: {
    home: "The ground where she was drawing has been swept. She’s in the line at the well, and she’s looking at the river.",
    pen: "I’ve written on the wall, the step, the goat and my brother. I’m not allowed to do the door.",
    school:
      "I start tomorrow. I’ve shown everybody, and my mother has washed my dress twice, and she’s crying, but she says that it’s the onions.",
  },
};

// Eight years or more afterwards, in the square or at court. {you} is "you", or "your father", or "Ramesses".
export const GROWN = {
  who: "Woman who draws geese",
  whoHome: "Woman with a jar",
  square: "I’m the girl with the goose, Pharaoh. ",
  court:
    "You won’t know me, Pharaoh, but I was a girl in a street at Thebes, and I was drawing a goose in the dust when {you} came past. ",
  did: {
    artists:
      "The geese on the new gate of the temple are mine, and every one of their feathers goes its own way.",
    smiths:
      "I draw what they’re going to pour, so there isn’t a door in Thebes now that didn’t begin as lines of mine in the dust.",
    weavers: "There are geese along the hem of what you’re wearing, and I’m the one who put them there.",
    boatmen: "I paint the eyes on the ships, so when yours finds its way home, that’s partly me.",
    woodcutters:
      "I cut a goose into the end of every log, so that nobody can say it came out of somebody else’s wood.",
    winemakers: "I write the year on your jars, and when nobody’s looking I give the jar a goose.",
    scribes:
      "They told me that a girl couldn’t, so I wrote down exactly what they’d said, and I spelled it better than they had.",
    builders:
      "I mark the stones for them, so that each one knows its place, and there’s a goose on the back of every hundredth one that nobody will see until the wall comes down.",
    soldiers:
      "I paint their shields. They asked me for lions, and they got them, but the lions are being chased by something with a long neck.",
    merchants:
      "I draw what they’ve got to sell for people who don’t speak our language, and I’m told that they buy more geese in Byblos than they ever used to.",
    keepers:
      "I paint the lids for people who are gone, and when the family says that they liked the river, I put a goose by their feet.",
    physicians:
      "I draw the leaves, so that a healer in another city picks the right one, and I’m told that three people are alive because I took trouble with the edges.",
    canalmen:
      "I draw where the water will go before they dig, and it goes there, because I spent so long as a child looking at how it goes round a goose.",
    papyrusmakers:
      "I try out every new sheet to see how it takes the ink, so somewhere in your palace there’s an order with half a goose under it.",
    miners:
      "I draw the hills for them, so that they can find their way back, and the well in the third valley has a goose beside it on every map.",
    pen: "I wore your pen down to the wood, and then I taught this whole street to write their names with what was left of it.",
    other:
      "I never stopped drawing them, and now people pay me for it, which my brother still can’t believe.",
    home: "You told a girl here to stop drawing, Pharaoh. That’s her by the well, with the baby. No, she never did it again. I asked her once, and she said that she couldn’t remember what it was that she used to draw.",
  },
  byloaf:
    " The boy who came round three times for your bread trades with Byblos now, and he says that he still owes you for a supper.",
  bymeasure:
    " They found the man with the small measure in the end, and a sack has weighed the same ever since.",
  bywell: " And that’s your well. The girls who’d have stood in line for it can read.",
  byright:
    " Those two still tell everybody about the donkey, and the way they tell it they were always friends.",
  bywrong:
    " Nobody here has settled a quarrel in front of a pharaoh since the donkey, though. They do it at night.",
  brought:
    "I’ve brought you a picture. It’s the big one who lived by the steps, as I saw him that morning. He’s been dead for years, but I never forgot how angry he was.",
  hang: [
    "Hang it where I’ll see it every day.",
    "In the palace? Then I’ll have to tell my mother to sit down first. She kept the dress that I was wearing, you know, the one that she washed twice.",
  ],
  teach: [
    "Teach other children to look the way you do.",
    "I’ve been doing that already, Pharaoh, in the square, with a stick. But if you’re asking me to, then I can tell them that it isn’t a game, and their mothers will let them stay until it’s dark.",
  ],
  teachNote: "The girl who drew geese at Thebes teaches the children there now.",
  glad: "I’m glad that you kept drawing.",
  gladAnswer:
    "So am I. I thought that somebody ought to come and tell you, because I don’t suppose that you find out very often.",
  sorry: [
    "Send her a pen, and say that I was wrong.",
    "I’ll put it in her hand myself, Pharaoh. I don’t know whether she’ll use it. But she’s got a little girl now, and I’ve seen that one crouch down and look at things.",
  ],
  leave: "Thank you for telling me.",
};
