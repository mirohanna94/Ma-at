// The people who come back about it months later.

export const AFTERWARDS = {
  settlersHarvest: {
    open: "You let us stay near {city}, Pharaoh, so I’ve brought you the first thing that we grew. It’s an onion. There were more of them, but the children found out that you can eat them raw. Your farmers came and stood at the edge of our field for a month and said nothing, and then one of them couldn’t bear it any longer, and he took the hoe out of my hand and showed me.",
    ask: {
      t: "Do your neighbours leave you in peace?",
      text: "One of them moves the marker stone at night, and I move it back in the morning. We’ve never spoken of it. When my wife was ill, though, it was his wife who came. So I think that the stone may just be something that he does.",
    },
    opts: [
      {
        t: "I’ll have the stone measured, and nobody will move it again.",
        text: "Thank you, Pharaoh. I’ll miss it a little. It was the only thing we did together.",
      },
      {
        t: "Send me your young men. {general} will teach them to stand in a row.",
        text: "They’ll be proud to. They’ll complain about the row. Where we come from, a man who stands still in a line is waiting for soup.",
      },
    ],
  },
  settlersSon: {
    open: "There’s somebody whom I’d like you to look at, Pharaoh. He’s from {chief}’s people, the ones whom you gave land to near {city}, and he’s been with me since the spring. Last night two men came over the wall of the horse yard, and he heard them and lay down across the gate, and they had to stop and think about it, and by then we were there. He talks like a Delta man now. He’s asked if he can have an Egyptian name.",
    ask: {
      t: "What do the other men make of him?",
      text: "They called him the Goat for the first month, Pharaoh, and he answered to it. Now they call him the Goat, and if anybody from another company does it, there’s a fight.",
    },
    opts: [
      {
        t: "Let him have the name of somebody who died at {city}.",
        text: "... There was a boy called Hori who was the first one off the wall. I’ll ask his mother. I think that she might say yes, if I took him along with me.",
      },
      {
        t: "He has a good name already. Tell him to keep it.",
        text: "I’ll tell him that it came from you, Pharaoh. He’ll be disappointed until about supper time, and then he’ll tell everybody.",
      },
    ],
  },
  heardThatYouPay: {
    open: "It’s about the gold that you gave to {foe}, Pharaoh. I don’t say that it was wrong, since nobody died of it. But I had a trader in yesterday who’d been at the wells, and he said that people out there have a new word for it. When a man has gone a whole year without any luck, they say to him that he should go and visit the pharaoh.",
    ask: {
      t: "Is somebody else getting ready to visit?",
      text: "Not that I’ve heard, Pharaoh, and I’ve had people listening. But I’d expect the next one to come sooner than he would have, and to ask for more. That’s how it goes with doors, too. It’s the second person who doesn’t knock.",
    },
    opts: [
      {
        t: "Build up the watchtowers, so that they’re seen sooner.",
        sub: "Costs 2 stone",
        text: "I’ll have it begun before the flood, Pharaoh, and I’ll see to it that there’s a fire on every one of them at night, whether there’s anybody up there or not.",
      },
      {
        t: "Then we’ll pay again. It’s cheaper than a war.",
        text: "It is, Pharaoh, the first few times. I’ll put some aside for it, and I’ll write something else on the lid.",
      },
    ],
  },
  bowFromChief: {
    open: "Something has come for you from beyond the border, Pharaoh, and the man who brought it wouldn’t sit down. It’s a bow. It’s from {chief}, whom you sent home with bread. He says that it was his father’s, and that it was the one he had with him at {city}. He says that he’s told his people the whole of it, even the part where he was on his knees, and that while he’s alive nobody of his will walk that way again.",
    ask: {
      t: "Can we believe him?",
      text: "I had somebody look at the string, Pharaoh. He’s taken it off, and it’s tied round the middle, and among his people that means that it won’t be used again on whoever it’s given to. So he believes it himself. He isn’t young, though, and he has sons.",
    },
    opts: [
      {
        t: "Hang it in the hall, where everybody can see it.",
        text: "I’ll put it across from your chair, Pharaoh. I think that people will ask about it, and it’s a better story than most of the ones on that wall.",
      },
      {
        t: "Send his sons something from me.",
        sub: "Costs 1 gold",
        text: "I’ve chosen two knives, with your name on them, and I had the edges left blunt. I thought that he’d understand it, and that the boys would complain.",
      },
    ],
  },
  leaderYouDoubted: {
    open: "I’ve come about the gate, Pharaoh, and I’ll only say this once. You had me kept here while {foe} came to my city, because somebody had told you that I’d eaten with them. I had. I’d tried to give them my father’s silver. I walk through {city} now, and people stop talking, because all that they know is that you didn’t trust me with my own door.",
    ask: {
      t: "Would you have told me, if I hadn’t asked?",
      text: "I think so. I hope so. I’d have waited until I could tell it as a thing that had worked, and since it never did work, perhaps I wouldn’t have. ... No. You’re right to ask me that.",
    },
    opts: [
      {
        t: "I was wrong. I’ll come and say so at {city}.",
        text: "In front of everybody? ... You don’t have to come, Pharaoh. If you’ll write it down, then I’ll have it read out from the steps, and I’ll stand next to it and look modest.",
      },
      {
        t: "I had a city to think of. I’d do the same again.",
        text: "I expect that you would. So would I, in that chair. I only wanted to have said it to you, and not to everybody at home again.",
      },
    ],
  },
  theBaker: {
    guilty:
      "I’m the one who told you about the supper at {leader2}’s house, my lord. It’s all come out now, and everybody at {city} knows that it was me. They’re very kind about it. They bow to me, my lord, and they’ve stopped complaining about the bread, even when it’s burnt, and nobody tells me anything any more.",
    innocent:
      "I’m the one who told you about the supper at {leader2}’s house, my lord, and I was wrong. I know that now. {He2} only wanted to pay them to go away. {He2} came to my oven afterwards and bought a loaf and didn’t say anything about it, and I’d rather {he2} had shouted.",
    ask: {
      t: "Would you do it again?",
      text: "I’ve thought about that, my lord, and I would, because I’d still have heard what I heard, and my house is still the second one from the gate. But I’d take my sister with me. It was a very long way to be frightened by myself.",
    },
    opts: [
      {
        t: "You did right to come. Bake for my house, if you’d like to.",
        unlike: "very guarded",
        text: "For the palace? ... I’d like that. I’d like to be somewhere where they’ll tell me that it’s burnt.",
      },
      {
        t: "Go home. It will be forgotten by the next harvest.",
        text: "That’s what my sister says, my lord. She says that by then somebody will have fallen into something, and they’ll all be talking about that.",
      },
    ],
  },
};
