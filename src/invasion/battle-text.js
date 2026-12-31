// The day that the enemy arrives, and what comes after it if you win.

export const ARRIVAL = {
  open: "They’re here, Pharaoh. They came over the hill behind {city} at first light, and they’ve stopped, because they can see us. I’ve put our men where you wanted them, with the sun behind us and the city behind that. Nobody has thrown anything yet. It’s so quiet that you can hear their donkeys.",
  walls:
    "They’re here, Pharaoh. They’ve been burning the fields round {city} since last night, and the smoke is coming in over the wall, and the farmers are standing up there watching it. The gate is shut and the jars are full. They’ve cut down a palm tree, and they’re taking the branches off it, so I don’t think that they’ve come to talk.",
  shelter:
    "They’re here, Pharaoh. They went through the villages last night, and found the doors open and nobody at home, not even a hen. Everybody is inside {city} with us. There’s a goat in the armoury. They’ve lit the fields, but I’ve got farmers up on that wall with hoes in their hands, and I wouldn’t care to be the first one up the ladder.",
  secret:
    "They’re outside {city}, Pharaoh, and the people there hadn’t been told anything. They thought that the dust was a caravan, and some of the children ran out to meet it. We’ve got the gate shut now. I don’t know if we’ve got all of the children.",
  within:
    "They’ve broken their word, Pharaoh. You let them put up their tents beside {city}, and last night they took their spears out of the bedding, and by the time that anybody shouted they were already past the wall. They’re in the streets by the market. We’re holding the end by the river.",
  returned:
    "They took your {paid} home with them as far as the second well, Pharaoh, and then they turned round. They’re outside {city} this morning. One of them has shouted up to ask whether you’ve got any more of it.",
};

export const AT_THE_WALL = {
  see: {
    t: "How many are they, now that you can see them?",
    text: "I’ve been up on the wall to look, Pharaoh. {matched} If you’re asking me whether we’ll win, then I’d say that I’ve won with less and I’ve lost with more. What the men want to know is whether you’ll be here.",
  },
  people: {
    t: "What are the people in the city saying?",
    with: "They’re bringing us water, and an old woman has given me her door to put against the gate. She said that she could manage without one. They’re with us, Pharaoh. I’ve been in cities where they weren’t, and you can feel it on the back of your neck.",
    against:
      "They’re not saying much, and they stop saying it when I walk past. I asked for water, and somebody pointed to where it was. I don’t think that they’d help {foe}, Pharaoh. But I don’t think that they’ll get in their way for your sake, either.",
  },
};

export const LAST_CHOICE = {
  lead: { t: "I’ll stand with them myself.", unlike: "timid", sub: "You may be hurt" },
  send: { t: "Lead them for me, {general}." },
  leave: {
    t: "Put the people on boats. Let them have {city}.",
    unlike: "very brave",
    sub: "Everybody lives. The city is lost",
  },
  pay: { t: "Ask what they’d take to go away now." },
};

export const PRICE = {
  gold: "{chief} is standing under the wall with his arms folded, Pharaoh, and he says that it would have been cheaper to ask him before he’d walked here. He wants {price} gold, and he wants it let down in a basket.",
  hunger:
    "{chief} says that he’ll take {price} grain, Pharaoh, and that they’ll go tonight. His voice wasn’t steady when he said it. There are women sitting on the ground behind him, and they’ve all turned to look at the gate.",
  grudge:
    "I asked him, Pharaoh, and he didn’t answer me. He only pointed at the men who are standing behind him, one after another, and said a name for each of them. I believe that they were the names of the ones who didn’t come home.",
  pay: "Pay it.",
  paid: "They’ve gone, Pharaoh. The men are glad to be alive, and they aren’t looking at each other much. Some of them had already said goodbye to somebody.",
};

export const BATTLE = {
  self: "You can see their faces from here, Pharaoh, and they can see yours. {chief} has come out in front of them with a feather in his hair. I believe that he’s waiting for you to begin.",
  sent: "{general} has sent a boy from {city}, Pharaoh. They’re standing opposite each other now, near enough to shout, and he asks how you want it done.",
  opened:
    " And somebody has let them in, Pharaoh. The bar was up when they came to the gate, and nobody had broken it.",
};

export const WON = {
  self: "They’ve run, Pharaoh. They dropped the sacks and the water skins, and some of them dropped their shoes. The people of {city} are down on the field now, and they’ve been telling each other that they saw you, and each time that they tell it you’re standing a little nearer to the enemy. We lost {dead}. I’ll have their names for you by tonight.",
  sent: "It’s over, Pharaoh, and {city} is still yours. They ran when the sun was at its highest, and they dropped whatever they were carrying. We lost {dead}, and I’ll have their names for you by tonight. There was a boy there from the barracks who had never been outside Memphis, and he asked me afterwards if it was always as loud as that.",
  left: {
    t: "What did they leave behind?",
    hunger:
      "Their families, Pharaoh. When the men broke, there were women and children sitting by the baggage who couldn’t run, and they’re still sitting there. We’ve looked into the sacks. There isn’t anything in them to eat. There was a sort of bread in one, but I think that it was made of grass.",
    gold: "Four hundred empty sacks, and a cart. The cart was full of other people’s doors, Pharaoh, with the bronze still on them. They must have stopped at a few places on the way here that we haven’t heard from.",
    grudge:
      "Nothing that’s worth having. There were small stones in their pouches, one or two in each, and we couldn’t think what they were for. Then one of them told us. Each stone is from a grave.",
  },
};

export const PRISONER = {
  open: "You’ve won, Pharaoh, and I’m on my knees, because your men put me there and it seemed foolish to keep getting up. There are some hundreds of us left. They’re sitting in the sun in your cattle yard, and they’re waiting for me to come out and tell them what you said.",
  brother:
    "You’ve won, Pharaoh. You had my brother taken when he came to talk to you, and now you have me as well, so there’s nobody left in our family for you to send for. There are some hundreds of us in your cattle yard. They’re waiting for one of us to come out.",
  ask: {
    t: "What would you have done with me?",
    gentle:
      "I’ve been asking myself that since this morning. I’d have fed you, I think, and shown you to everybody, and then I’d have sent you home, because I’d have been afraid of whoever came after you.",
    harsh:
      "I’d have killed you, Pharaoh, and I’d have done it slowly enough for it to be talked about. I don’t say so to be brave. You asked me, and I’m too tired to think of something better.",
    guarded:
      "I think that you’d prefer it if I didn’t know. If I say that I’d have been kind, then you won’t believe me, and if I say that I wouldn’t, then you will.",
    any: "I’d have asked what somebody would pay for you. That’s all. It’s what we do with everybody, and most people get home again.",
  },
  why: {
    t: "Why did you come?",
    hunger:
      "We were hungry. I know that it sounds like very little to have a war about. But you can hear it at night, Pharaoh, when there are so many children, and there’s nothing that a chief can say to it.",
    gold: "Because you have so much of it, and it only stands there. I’ve seen your temples from the outside all my life. ... My men didn’t believe that we’d ever get in, you know. They came because I was so sure.",
    grudge:
      "You know why. You were there, or you sent somebody. I told my mother that I’d bring his name back with something beside it, and now I’ll have to think of what to say to her.",
  },
  land: {
    t: "There’s land near {city} that nobody works. It’s yours if you keep my peace.",
    unlike: "very harsh",
    sub: "They stay, and they work",
    hunger:
      "You’d do that now? After this? ... I can’t answer you, Pharaoh. Give me a moment. There’s a woman out there with a boy who has stopped asking for food, and I’d like to be the one who tells her.",
    any: "You beat me in the morning, and in the afternoon you want me for a neighbour. My grandfather told me about people like you. ... Some of us will stay. The others will go home, and I won’t ask them which they are until they’ve eaten.",
  },
  home: {
    t: "Give them bread for the road, and let them go home.",
    unlike: "harsh",
    sub: "Costs 3 grain",
    text: "Is there something that I have to do for it? ... Nothing. Then I’ll have to tell them that, and they won’t believe me until they’re past the last watchtower. I’ll remember this, Pharaoh. I’m not certain that I’ll enjoy remembering it, but I will.",
  },
  mine: {
    t: "They wanted gold. Let them dig for it.",
    unlike: "gentle, very generous",
    sub: "Brings 6 gold. Many of them will die there",
    text: "In the eastern desert. I’ve heard about it. ... You’ll let me go with them, I hope, and not keep me here to be looked at. I told them that I’d take them to the gold, and I’d like to have been telling the truth.",
  },
  kill: {
    t: "Kill him, and let the others go home and tell it.",
    unlike: "gentle",
    text: "Then let me stand up for it. ... No? Well, it was worth asking. They’re watching through the slats of the gate, Pharaoh. You ought to know that, before you do it. There are two of them who are my sons.",
  },
};

export const LOST = {
  leader:
    "They have {city}, Pharaoh. I got out through the drain below the brewery with nine others, and I’ve come straight here, so I must ask you to forgive the smell. We lost {dead}. Your soldiers did what they could. The last thing that I saw was one of {foe} sitting in my chair, with his feet on the table, asking my cook what there was for supper.",
  leaderLeft:
    "They have {city}, Pharaoh. We were on the river by the time that they came through the gate, and nobody was hurt, and I want to begin by thanking you for that. I counted the boats. Then we looked back, and we could see people walking about in our houses with lamps. A child near me asked who had let them in, and I found that I couldn’t say it.",
  doorkeeper:
    "I kept the door of the temple at {city}, my lord, and I’m here because there’s nobody else to come. They have the city. {leader} let them in. I saw {him} standing beside the gate with a lamp, so that they wouldn’t trip on the step. We’ve lost {dead}. I’ve been saying it to people the whole way up the river, and nobody has believed me yet about the lamp.",
  god: {
    t: "What happened to {god}?",
    statue:
      "They knew just where to go. They put ropes on the golden {god} that you gave us, and when that wouldn’t move, they went at the neck with axes, and it took them from noon until dark. I could hear it from where I was hiding. In the end the head came away crooked, and they rolled it down the temple steps, laughing. The rest is still standing there. You can see all the places where they missed.",
    shrine:
      "They broke the doors of the shrine and carried {god} out into the sun, where only the priests are ever meant to look. They tore the gold off with their knives, and what was underneath was only wood, and it was very old. A priest asked if he could have it back. They gave it to him. He’s carrying it about in a basket, and he won’t put it down.",
  },
  left: {
    t: "Who is still there?",
    hunger:
      "Most of them, because they’d nowhere to go. {Foe} have moved into the houses beside theirs. I’m told that they ate the whole of the first night without speaking, and that some of them were sick, and began again. They haven’t killed anybody since. They just won’t leave.",
    gold: "Everybody who didn’t have a boat. {Foe} are going from house to house, and they take the floor up. They aren’t staying, I think, because they’ve kept their donkeys loaded. They’ll go when there’s nothing left to carry.",
    grudge:
      "The old people, mostly, and those who wouldn’t leave them. {chief} has had the names of his dead written on the wall beside the gate, in our own writing, and he makes one of our scribes read them out each morning. He told us that he’ll go home when the pharaoh has heard them.",
  },
  back: {
    t: "We’ll take it back. You’ll sleep here until then.",
    text: "Thank you, Pharaoh. I’d like something to do in the meantime, if there’s anything. I keep getting up at the hour when I used to open the gate.",
  },
  blame: {
    t: "Why are you here, and not there?",
    unlike: "very gentle",
    text: "I’ve asked myself that at every bend in the river. I thought that somebody ought to tell you who had been inside it, and not only who had been in front of it. ... I’ll find somewhere to stay in the town.",
  },
};
