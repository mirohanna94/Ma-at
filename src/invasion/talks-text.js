// The chief of the enemy, talking to the pharaoh before anybody has fought. What he says he wants isn't always what he wants.

export const CHIEF_ARRIVES = {
  // True, and he says so.
  hunger:
    "I’m {chief}, and I lead the people whom your soldiers have been counting from behind the rocks. It hasn’t rained on our side for three years. We ate the calves first, and then we ate the cows that they came from, and since the winter we’ve been eating what we’d kept to plant. I have some hundreds of people who are walking towards your fields, because they can see from the hills that the fields are green. I couldn’t stop them now if I wished to. I’d have to be able to tell them where else to go.",
  // He is hungry, but too proud to say it.
  proud:
    "I’m {chief}, and I was told that the pharaoh wished to look at me. Here I am. My people are strong, and there are a great many of them, and we go where we please. We’re not asking you for anything. I’ll say only that if somebody were to offer us grain, as one ruler does to another when they’re neighbours, then I wouldn’t think it an insult. And then I believe that we’d find it pleased us to go somewhere else.",
  // He says that he is hungry, and he wants the gold.
  false:
    "I’m {chief}, great pharaoh, and I come to you with my heart in my hands. We’re a poor people and a peaceful one, and we’ve been unlucky with the rain. My men are only carrying spears because of the lions. If you were to send us grain, out of your great kindness, and if your people at {city} would leave the gate open so that we could come in and collect it, then we’d bless your name and be gone by evening.",
  gold: "I’m {chief}. I’ll save us both some time, because I’ve been told that people talk for a long while in this room. Your army can only stand in one place, and I can go to any place that I like. {city} has a rich temple and an old gate. I’d take a payment to go home, and you’d find that it was less than a new gate and a new god would cost you.",
  grudge:
    "You sent your army into my country, and I wasn’t asked whether it could come. They took our gold home with them, and they left us the dead. I’m {chief}, and I’ve brought the brothers of those men with me, and I’ve promised them {city}. I came in here because I wanted to see who it was that had sent for so much gold, and hadn’t come to fetch it in person.",
  grudgeLed:
    "We’ve seen each other before, although you may not remember it, because you were on a hill and I was under it. You led your army into my country, and you took our gold home, and you left us the dead. I’m {chief}, and I’ve brought the brothers of those men with me, and I’ve promised them {city}. They asked me to look at your face, and to come back and tell them whether you’d slept.",
  killed:
    "My brother led our people here before me, and you beat him, and there’s no shame in that. But then you had him killed on his knees, when it was already over. A man came home and told his wife how it was done, and he told his sons, and now they’ve all come with me. I’m {chief}. I’m not here to ask you for anything. I wanted you to know why, before it begins.",
};

export const CHILDREN = {
  t: "How many children are with you?",
  hunger:
    "There were more than two hundred when we left the last well. Two of them are mine, and they’re outside with the donkeys now, because I was told that it wasn’t fitting to bring them in. ... I haven’t counted them since the new moon. I’ve been putting it off.",
  proud:
    "That’s a strange thing to ask me. ... There were more than two hundred. You’ll have been told that they’re thin. They come from thin families.",
  false:
    "A great many, great pharaoh, a great many. I couldn’t tell you how many, because I leave that sort of thing to the women. They’re a little way behind us on the road. They may be more than a little way.",
  gold: "None, Pharaoh. What would I want with children at a thing like this? They’re at home, and they’re fed, and I mean to bring them something.",
  grudge:
    "None. The youngest who’s with me is fourteen, and he told me that he was seventeen. He’s here for his father. I sent him home twice, and he came back by a different road.",
};

export const IF_I_REFUSE = {
  t: "And if I say no?",
  hunger:
    "Then I’ll go back and tell them, and they’ll come anyway, and your soldiers will do what soldiers do. I’ve thought about it for a whole month of walking, Pharaoh, and we die less quickly your way than we do if we go home. I’d like you to understand that it isn’t meant as a threat.",
  proud:
    "Then you’ll have said no, and I’ll have asked. ... No, I haven’t asked. I said that we weren’t asking. We’ll come to {city}, and it will be a pity for everybody.",
  false:
    "Oh, I’d weep, great pharaoh, and I’d go back and tell my poor people. But they’re hot-headed, and I couldn’t answer for what they might do at {city} on the way home. It’s not even on the way home.",
  gold: "Then I’ll take it from {city} myself, and I’ll take the head of {god} as well, for my trouble. I’ve had that sort of gold in my hands before. It’s always thinner than it looks, but it’s a god’s face, so people pay well to get it back.",
  grudge:
    "I didn’t come here so that you could say yes. But I’ll say this once, because there are people at {city} who never did us any harm. If they open the gate, then nobody inside will be touched. If they shut it, I can’t promise you anything, because I won’t be able to hold them back.",
};

export const SWEAR = {
  t: "Swear to me that you’ll keep your word.",
  honest: {
    devout:
      "I’ll swear by your gods and then by mine, so that somebody is certain to hear it. If I take what you give me and still come against you, then may my own well turn to salt, and may my sons drink from it.",
    any: "I’ll swear by whatever you put in front of me. But where I come from, a man who has eaten your bread can’t lift his hand against you for a year and a day. If you want to be sure of me, then don’t make me swear. Give me something to eat.",
  },
  false: {
    doubting:
      "By Amun, by Ptah, by any of them that you like, great pharaoh. You only have to tell me the names, and I’ll swear by all of them together. I find that it’s no trouble at all.",
    any: "I swear it, of course, great pharaoh, and I’m surprised that you need me to. On my father’s life. ... He’s dead, but I swear it on the life that he had.",
  },
  grudge:
    "I’ll swear to one thing, which is that I’ll do what I’ve told you I’ll do. You’re the one who came to somebody’s house without being asked.",
};

export const ANSWERS = {
  terms: {
    t: "Perhaps there’s something that we can agree on.",
    any: "Then tell me what you have in mind, and tell me slowly, because I’ll have to repeat it to a great many people, and they’ll ask me what your face was doing.",
    grudge:
      "I told them that you’d say that. They laughed, and I was glad to hear it, because they hadn’t laughed since we left home. Go on. I’ll listen, so that I can say I did.",
  },
  grain: {
    t: "I’ll give you grain, and you’ll go home.",
    unlike: "very brave",
    hunger:
      "... How much of it can we carry, do you think? I’m sorry. That isn’t what I meant to say. I had something ready to say if you agreed, and I’ve forgotten it, because I didn’t think that you would. We’ll go home by the north road, where there’s some water. Nobody will touch your fields, and if anybody does then I’ll bring him to you myself.",
    proud:
      "I accept it, as a present from a neighbour. ... You didn’t make me ask. I noticed that, Pharaoh, and I’ll tell my sons about it, though I won’t tell anybody else.",
    false:
      "Such kindness! I’ll have it loaded at once. My people will sing about you tonight, great pharaoh, and I’ll go to them now, before they hear about it from somebody else.",
    gold: "Grain. Well, I won’t say no to bread, and I’ll take it with me. But it’s heavy, and my men have come a long way with empty sacks, Pharaoh, and they were hoping for something smaller.",
    grudge:
      "Keep your bread. Do you think that there’s somebody at home who’s only hungry? I’ll see you at {city}.",
  },
  gold: {
    t: "I’ll give you gold, and you’ll go home.",
    unlike: "very brave",
    hunger:
      "I’ll take it, Pharaoh, and I’ll thank you for it, and I’ll have to find somebody who’ll sell us grain for it. There’s a man on the coast who will, if I don’t let him see how thin the donkeys are. We’ll go that way. You won’t see us again.",
    gold: "There, and it hasn’t taken us until supper. We’ll be gone in the morning. You’re a sensible person, and I’ll say so to everybody I meet.",
    grudge:
      "Is it the same gold? ... It is. I know that mark, because my father cut it. ... I’ll take it home to them, Pharaoh. I don’t know whether it will be enough, but nobody has ever given anything back to us before, and I’d like to see their faces.",
    killed:
      "What would I buy with it? Tell me what it costs to have him stand up again, and I’ll tell you whether you’ve brought enough.",
  },
  land: {
    t: "There’s empty land near {city}. Settle there, and farm it, and keep my peace.",
    hunger:
      "On this side of the hills? With the river? ... My father told me that your people did this once, a long time ago, and I thought it was a story that he’d made up so that we’d go on walking. We’ll dig for you, and we’ll stand on your wall, and our children will talk the way that you do. I’ll go and tell them. I don’t know how I’m going to say it.",
    false:
      "Land! Beside {city}! Great pharaoh, I couldn’t have dreamed of being so near to it. We’ll camp there tonight, just under the wall, so as not to be a trouble to anybody.",
    gold: "I’m to dig in a field? With these hands? ... No, no, don’t take it back, let me think. Near the city, you said. How near? ... Very well. We’ll put our tents there for a while, and see how we like it.",
    grudge:
      "I have land. There are graves in it now. I’m not going to come and live in the house of whoever dug them.",
  },
  refuse: {
    t: "No. If you come to {city}, you’ll find us waiting.",
    hunger:
      "Then I’ll tell them. ... I had hoped that you’d be somebody who shouted, Pharaoh. It’s harder to be angry with you like this. If you see my two when it begins, they’re the ones with the grey donkey.",
    any: "Good. I’d sooner have a plain answer than a slow one. Then we’ll see each other at {city}, and one of us will be sorry about today.",
  },
  seize: {
    t: "Take him. Let us see how they fight without a chief.",
    unlike: "open",
    sub: "He came because you promised that nobody would touch him",
    text: "I walked in here beside your own messenger. He had a green branch in his hand. ... Look at him, Pharaoh. He can’t look at me. Do you suppose that anybody is going to walk behind that branch again?",
  },
};
ANSWERS.grain.killed = ANSWERS.grain.grudge;
ANSWERS.land.proud = ANSWERS.land.hunger;
ANSWERS.land.killed = ANSWERS.land.grudge;
ANSWERS.gold.proud = ANSWERS.gold.hunger;
ANSWERS.gold.false = ANSWERS.gold.gold;
ANSWERS.refuse.proud = ANSWERS.refuse.gold = ANSWERS.refuse.any;

// What becomes of it after he has gone.
export const NEWS = {
  gone: "{Foe} turned back before they reached {city}.",
  settled: "{Foe} put down their tents on empty land near {city}, by your leave.",
  seized: "You had {chief} seized, who came to you under a green branch.",
  brother:
    "It’s about {foe}, Pharaoh. When they heard what had been done to {old}, they sat down for a whole day, and I thought that it had worked. Then they got up again. He has a brother called {chief}, and he has cut his hair off and walked past every fire, and {result}",
  angrier:
    "every one of them has stood up behind him. There are some with them now who had been on their way home. They look like {n}, and I’d call them angry.",
  fewer:
    "about a third of them have stayed sitting. They’re going home in small groups, at night, so that he won’t see it. I’d call the ones who are left {n}.",
};

// They took what they were given, and they haven't gone.
export const UNEASY = {
  returned:
    "You’ll remember that {foe} went home with your {paid}, Pharaoh. They’ve got as far as the second well, and they’ve been sitting there for nine days. The well is good, but it isn’t that good. I’ve seen a great many people go home, and none of them stopped on the way to sharpen something.",
  within:
    "I went to look at how {foe} are getting on beside {city}, Pharaoh, because I like to see a new field. You gave them hoes. The hoes are still tied up in the bundle that they came in. I walked all round the tents and I counted the cooking pots, and I didn’t hear a child anywhere.",
  ready: {
    t: "Have {general} get ready, quietly.",
    text: "I’ll go to him now, Pharaoh, and I’ll go by the kitchens. If I’m wrong, then he’ll have missed a night’s sleep. I’d be glad to be wrong.",
  },
  trust: {
    t: "They gave me their word. Leave them alone.",
    text: "They did, Pharaoh. I was listening when they gave it. I’ll go home, then, and I hope that you’ll never have to think about this conversation again.",
  },
};
