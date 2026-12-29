// What the men say about whoever leads them, once they trust you enough, or are angry enough, and what comes of it. {leader}
// leads them, and {he}, {him} and {his} are the leader's. A question with sliders in it is answered by the leader. The words
// under `wrong` are for a man who blames somebody who has done nothing.

export const COMPLAINTS = {
  keepsPay: {
    mood: "angry",
    open: "Can I say something about {leader}, Pharaoh, and you won’t tell {him} who said it? We don’t get what we’re owed. The oil and the cloth come up on the boat, and we carry them to {his} store ourselves, so we know how much there is. And then on the last day of the month {he} tells us that the boat was half empty. We carried it, Pharaoh. We know what it weighed.",
    asks: [
      {
        t: "Do the others say so too?",
        text: "Ask any of them, Pharaoh. Ask that one, or the one with the bad leg. They’ll look round first to see where {leader} is, and then they’ll tell you the same thing, down to the number of jars. We’ve all counted them. There isn’t much else to do in the evenings.",
        wrong:
          "Some of them would, Pharaoh. One or two. The others say that they’ve had theirs, and that I had mine and drank it. I did drink some of it. That isn’t the same as having had it.",
      },
      {
        t: "How do you know that I pay you at all?",
        text: "Because the boatmen drink with us, Pharaoh, and they’ve seen your seal on the jars. We’ve never thought that it was you. Well. Some of us did, for the first year.",
      },
      {
        who: "leader",
        t: "Ask {leader} how the men are paid.",
        any: "On the last day of the month, Pharaoh, all of them in one line, and I stand there until the last one has had his. Has somebody said something? There’s always somebody.",
        grasping:
          "They’re paid what’s left when everything has been paid for, Pharaoh. There’s the rope, and the boatmen, and my own trouble. Nobody ever asks what it costs to look after them.",
        guarded: "As they always have been, Pharaoh. May I ask who wanted to know?",
        open: "Come and watch it, Pharaoh. I mean it. I’ve nothing to hide from you, and it’d do them good to see you there.",
      },
    ],
    confront: {
      t: "Fetch {leader}. You’ll be paid tonight, in front of me.",
      mends:
        "{He} opened the store {himself}, Pharaoh, and there was so much in it that {he} couldn’t get the door to swing. Everybody has been paid for the whole year. {He} stood there and handed it out, and {he} said every man’s name, and I didn’t know that {he} knew them. I think that {he} was ashamed. I hope so, because {he}’s still here tomorrow and you aren’t.",
      wrong:
        "{He} brought the list, Pharaoh, and every man’s mark is on it, for every month, and mine is there too. I’d forgotten that I’d made it. {He} didn’t shout at me. {He} asked whether things were bad at home. I wish that {he} had shouted.",
    },
  },
  cruel: {
    mood: "hurt",
    open: "You’ll have seen that Neferu doesn’t turn round when you call him, Pharaoh. It’s because he can’t hear on that side any more. {Leader} hit him with the handle of a spear, because his sandal had come undone. I’m not saying that a camp doesn’t need somebody hard. I’m saying that the boys have started to hit the donkeys, and each other, and there was a farmer last week who only wanted to walk past.",
    asks: [
      {
        t: "Were they like this before {leader} came?",
        text: "No, Pharaoh. They were loud, and they stole onions. Now they’re quiet, and I find that I sleep nearer to the door. You can make a man into anything if you do it to him every day. I can feel it in myself, to tell you the truth. I enjoyed it, with the farmer. I didn’t use to be somebody who’d enjoy it.",
      },
      {
        t: "Has anybody told {him} to stop?",
        text: "One man did, Pharaoh, and {he} thanked him for being honest. Then {he} made the rest of us stand in the sun until we’d explained to him why he was wrong. We explained it to him for quite a long time.",
      },
      {
        who: "leader",
        t: "Ask {leader} about the man who can’t hear.",
        any: "He’ll never go into a battle with his sandal undone, Pharaoh, and he has one good ear to be grateful with. I had worse done to me.",
        guarded:
          "He fell, Pharaoh. I’ve told them that he fell. I’m surprised that somebody remembers it differently.",
        harsh:
          "Good soldiers are made of frightened boys, Pharaoh, and there’s only one way to do it. You like them well enough when they win.",
      },
    ],
    confront: {
      t: "Fetch {leader}. This stops tonight.",
      mends:
        "I don’t know what you said to {him}, Pharaoh, because you sent the rest of us out. But {he} came to where Neferu sleeps, and {he} went round to the side that he can hear on, and {he} said something, and Neferu nodded. {He} hasn’t picked up the stick since. {He} keeps putting {his} hand out for it.",
    },
  },
  loots: {
    mood: "calm",
    open: "I’m older than most of them, Pharaoh, so I’ll be the one to spoil it. They love {leader}. {He} lets them take whatever they like from the farms along the road, a goat, or a jar, or somebody’s good door, and {he} has a share of it and looks the other way. They’ve never eaten so well. I’ve eaten it too. But I grew up in a house by a road like that.",
    asks: [
      {
        t: "Don’t the farmers come and complain?",
        text: "They did at first, Pharaoh, and they were asked which of the men it was, and the men were all standing there. Now they put something out on the step in the evening, so that nobody needs to come inside. The boys think that it’s because they’re liked.",
      },
      {
        t: "What would the men say if {he} had to go?",
        text: "They’d hate it, Pharaoh, and they’d hate you for a while as well. {He}’s made them into something, and it isn’t soldiers, but it’s very comfortable. I’d still do it. You asked me, so I’m telling you.",
      },
      {
        who: "leader",
        t: "Ask {leader} where the goats come from.",
        any: "From people who are glad to be safe, Pharaoh. They give us a little, and nobody burns their houses down. I’ve never had to ask twice.",
        grasping:
          "From Egypt, Pharaoh, like everything else. It costs you nothing, and they’d walk into a fire for me. I thought that you’d be pleased.",
        guarded: "I believe that there’s a man who sells them, Pharaoh. I could try to find out his name.",
      },
    ],
    confront: {
      t: "Fetch {leader}. From tonight they’ll eat what I send them.",
      mends:
        "{He} told them, Pharaoh, and {he} said that it came from you, and I suppose that it did. They’ve taken two doors back, and most of a goat. Nobody’s singing tonight. But an old woman on the road gave me good evening when I went by, and it’s a long time since anybody there had looked up.",
    },
  },
  cares: {
    mood: "pleased",
    open: "You haven’t asked, Pharaoh, but I’d like to say something about {leader}, because people only ever come to you with the bad things. {He} eats last. I’ve been in four camps, and I’ve never seen that before. When there was fever here {he} sat up with the ones who had it, and {he} caught it {himself}, and {he} was sick on {his} own sandals and told us that it was an inspection.",
    asks: [
      {
        t: "Is there nothing wrong with {him}?",
        text: "{He} can’t tell a joke, Pharaoh. {He} begins with the end of it. And {he}’s too slow to punish anybody, some of them say so. But I’ve noticed that the ones who say it are the ones who’d have been punished.",
      },
      {
        who: "leader",
        t: "Tell {leader} what they’ve said.",
        any: "They exaggerate, Pharaoh. I eat last because I like the burnt bits, and I’ve told them so.",
        brave:
          "I ask them to stand in front of spears, Pharaoh. The least that I can do is to see that they’ve had their supper.",
        guarded:
          "I’d rather that they hadn’t told you, Pharaoh. Somebody always finds a use for a thing like that.",
      },
    ],
    glad: {
      t: "Then you’re in good hands.",
      text: "We are, Pharaoh. I only wanted somebody to know it, in case it’s ever written down who was here.",
    },
    jealous: {
      t: "I hope that you’d say as much for me.",
      text: "I’d like to, Pharaoh. You’ll have to come more often, so that I have something to say.",
    },
  },
};

// What you can do about a complaint, and what the soldier answers.
export const ANSWERS = {
  go: "Then {leader} won’t be leading you any longer.",
  goSub: "{Leader} loses {his} place",
  count: {
    t: "Say nothing about this. I’ll find out for myself.",
    text: "That’s fair, Pharaoh. You’ve only got my word for it. I’ll go on carrying things and looking stupid.",
  },
  camp: {
    t: "There’s never been a camp that didn’t complain.",
    text: "No, Pharaoh. I don’t suppose that there has. I won’t bring it up again.",
  },
};

// A month or two later, from the person whom you sent to find out.
export const FOUND_OUT = {
  keepsPay:
    "I’ve had a man counting jars at {city}, Pharaoh, and he carried them in himself so that nobody would look at him. For every ten that you send, the soldiers see six. The other four go out again at night through the back of {leader}’s store, and they’re sold two villages up the river. The men have been telling the truth, and they’ve been telling it for a long time.",
  cruel:
    "I sent somebody to {city} to mend tents, Pharaoh, and he’s come back with a broken finger. It’s all true about {leader}. He says that the beatings aren’t even the worst part. The worst part is that the men have begun to laugh at them.",
  loots:
    "I sent a man to walk the road near {city} dressed as a farmer, Pharaoh, and he came home without his cloak or his donkey. It was all done very cheerfully. He says that the soldiers would do anything for {leader}, and that he’s never been so frightened of people who were being so friendly.",
  wrong:
    "We counted everything at {city}, Pharaoh, twice, and there isn’t a jar missing. {Leader} pays them to the day. The man who complained to you owes something to nearly everybody in the camp, and I think that he’d hoped you might be easier to ask than they are.",
  opts: {
    go: "Then {leader} must go.",
    warn: "Write to {him}. {He} has until the next boat to put it right.",
    warned:
      "I’ve sent it with your seal on it, Pharaoh. The boatman says that {he} read it standing up, and then sat down and read it again. We’ll know by the next boat whether {he} believed you.",
    leave: "Leave it as it is.",
    left: "Yes, Pharaoh. The men will find out that you know. They always do find that out.",
    good: "I’m glad that I asked. Let {him} be.",
    goodText:
      "I’ll do that, Pharaoh. I haven’t told {him} that we were counting. I think that {he} knew, though, because everything had been put out in rows for us.",
  },
};

// Some of those who promised to do better don't.
export const AGAIN = {
  open: "You told us to come if it began again, Pharaoh, or if you didn’t, then we thought that you’d meant it. It’s {leader}. It was all right for a while, and everybody was surprised. Then it was nearly all right. The men have asked me to say that they’re not angry with you. They only wondered whether you’d been told.",
  asks: [
    {
      t: "When did it begin again?",
      text: "It’s hard to say, Pharaoh. It’s like damp. You don’t see it come in. You just find one day that everything you own is wet.",
    },
  ],
  leave: {
    t: "Be patient with {him}.",
    text: "Yes, Pharaoh. I’ll tell them that you said so. I’ll choose a good moment for it.",
  },
};

// Somebody whom the men can't stand is told to go, and asks for half of the army.
export const GLAD = {
  open: "{He} said that {he}’d take half of us along, Pharaoh, and {he} turned round to see who was coming, and somebody had already packed {his} bag. It was very neatly done. They’d even found {his} other sandal. {He} looked at it for a while, and then {he} picked it up and walked down to the river, and nobody said anything until {he} was past the last tent, and then I’ve never heard such a noise in my life.",
  execute:
    "{He} called to us, Pharaoh, all of us, by our companies, and {he} said that we wouldn’t stand there and let it happen. We stood there. I’d thought that I would be glad, and I was, but it was quieter than I’d expected. Then they began to sing, and I went and sat somewhere else for a while.",
  asks: [
    {
      t: "Why did nobody come to me sooner?",
      text: "And say what, Pharaoh? You put {him} there. We weren’t sure that you didn’t like it.",
    },
    {
      t: "Whom would you want instead?",
      text: "Somebody who eats with us, Pharaoh. That’s what most of them said when I asked. One of them said that he wanted you, but he’d been drinking.",
    },
  ],
  store: {
    t: "Open {his} store, and share out what’s in it.",
    text: "There was a year of our pay in it, Pharaoh, with the dust still on it, and some of it had our names on. There’s a man here who’s going to buy back his father’s field. They’re drinking to you out there, and they’re doing it with {leader}’s wine.",
  },
  keep: {
    t: "Seal {his} store, and send what’s in it to me.",
    sub: "Brings {gold} gold",
    text: "To you, Pharaoh? Yes. It’s all yours, of course. They carried it in, so they’ll know the way to carry it out again. I’ll tell them.",
  },
  sorry: {
    t: "I should have seen it. That was my fault.",
    text: "You came in the end, Pharaoh. The one before you never did. I’ll tell them that you said it, and I’ll have to say it three times, because they won’t believe me.",
  },
  home: {
    t: "Go back to your fires. It’s over.",
    text: "Yes, Pharaoh. They’ve already got one going. I think that it’s {his} chair.",
  },
};

// Some weeks after you've sent away somebody whom they liked. `why` depends on what that person was really like.
export const MISSED = {
  role: "Soldier at {city}",
  cares:
    "They’ve sent me to ask you something, Pharaoh, and I’d like to say first that nobody is refusing to do anything. They only want to know what {old} did. {He} knew the names of our children. There’s a mat that nobody sleeps on, and it isn’t even {his}, it’s just the one that {he} used to sit on when {he} came round in the evening.",
  loots:
    "The men aren’t happy, Pharaoh, and I said that I’d tell you. There was always meat when {old} was here, and nobody asked where they’d been. Now there’s lentils and somebody who counts us. I know what it was. I’m only telling you that they’d have {him} back tomorrow.",
  plain:
    "They’d got used to {old}, Pharaoh. I don’t say that {he} was the best, but we knew when {he} was angry and when {he} was only loud. The new one says good morning, and we all look at each other to find out what it means.",
  asks: [
    {
      t: "How long will it last?",
      text: "Until the new one does something stupid and laughs about it, Pharaoh. Or until there’s a battle. It’s usually one of those.",
    },
  ],
  truth: {
    t: "We wanted different things for Egypt, and only one of us can be pharaoh.",
    text: "That’s what I thought, Pharaoh. I’ll tell them that it wasn’t anything {he}’d done. They won’t like it, but they’ll stop making up something worse.",
  },
  order: {
    t: "I don’t explain that to soldiers.",
    text: "No, Pharaoh. I’ll tell them that I asked.",
  },
  sit: {
    t: "Send them wine tonight, and tell them that I miss a good commander too.",
    sub: "Costs 1 gold",
    text: "They’ll drink it, Pharaoh, and they’ll be sorry for themselves, and somebody will do {his} walk. I’d call that a good evening. Thank you.",
  },
};

export const LEADER_NOTES = {
  glad: "You sent {leader} away, and the soldiers at {city} packed {his} bag.",
  missed: "The soldiers at {city} had liked {leader}, and they don’t understand why {he} had to go.",
  farms: "The farms near {city} have stopped putting food out on the step for the soldiers.",
  mended: "{Leader} has promised to treat the soldiers at {city} better from now on.",
};
