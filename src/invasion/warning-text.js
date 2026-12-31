// What is said when an enemy is first seen, in the council that follows, and by the ones who are afraid at home.
// {foe}, {city}, {chief}, {god}, {leader}, {he}, {him} and {his} are filled in by names.js. He is the leader of the city.

export const WARNING = {
  // Senu's people see them two seasons before they arrive.
  eyes: "I have something that can’t wait until supper, Pharaoh. A man of mine who sells salt at the wells has come in from {road}, and he walked for nine nights to do it. {Foe} are moving. They aren’t herding and they aren’t trading, because they’ve left the usual path, and he followed them until he was sure of where they were going. They mean to come to {city}. He thinks that they’ll need the rest of this season and most of the next.",
  // The pharaoh’s own riders, who have been out beyond the wells.
  riders:
    "I’m sorry about the sand, my lord. I came straight in, and the horse is in your stable, and I think that she’ll live. We were four days beyond the last well on {road} when we saw smoke in the morning, a long line of it, where nobody has any reason to cook. {Foe} are moving, and they’re coming to {city}. The other rider has stayed to watch them. On foot they’ll need the rest of this season and most of the next.",
  // The border only sees them when they are close.
  border:
    "I’ve run from the last watchtower on {road}, my lord. We saw dust there for three days, and we argued about whether it was the wind, and on the fourth day we could see people under it. They’re {foe}, and the captain believes that they’ll be at {city} before the season turns. He asks what you want him to do, because there are only eleven of us in the tower.",
};

export const WHO_ARE_THEY = {
  t: "Tell me what you know about them.",
  libya:
    "They’re Meshwesh, from beyond the last wells. Your fathers fought them, and afterwards your fathers gave land to the ones who were left, so half of the Delta has an uncle among them. Some of the people who’ll be standing on the wall at {city} are going to know some of the people who are standing under it.",
  kush: "They’re from above the second cataract. When your fathers ruled there they taught them to build in stone and to pray to Amun, and they’ve gone on doing both. They know our roads as well as we do, because it was their grandfathers who were made to build them.",
  coast:
    "They live in the towns along the sea, on the way to Gaza. Their grandfathers came there in ships, and burned everything between there and the river, and it was only at the river mouth that anybody stopped them. Since then they’ve been farmers and traders, but nobody has ever heard of them selling the swords.",
};

// Only what was seen. What it means is for the pharaoh to work out, and it is always true.
export const WHAT_WAS_SEEN = {
  t: "What do they want from us?",
  hunger:
    "I can only tell you what was seen. There are old women with them, and small children riding on the donkeys, and the cattle are so thin that you could hang a cloak on them. They stop at every well until it’s empty. People don’t bring a grandmother along to rob somebody. But they’re carrying spears as well, and there are a great many of them.",
  gold: "I can only tell you what was seen. There are no women with them and no children, and every man has an empty sack tied across his back. At one of the wells they asked a trader how much gold there was on {god} at {city}, and whether it was true that the temple doors were only wood.",
  grudge:
    "I can only tell you what was seen. There are no women with them, and they haven’t robbed anybody on the way, although they’ve passed people who were worth robbing. In every village they ask whether anybody there has a son in your army. When somebody says yes, they ask for his name, and they thank them, and they go on.",
};

export const HOW_MANY = {
  t: "How many of them are there?",
  counted:
    "He counted their fires on two nights and got the same number both times, so I’d trust it. {weighed}",
  riders:
    "We rode round them in the night, my lord, and I counted the fires, and then we rode round the other way and he counted them, and we didn’t tell each other until we’d both finished. It came to the same. {weighed}",
  guessed:
    "The captain told me to say that they’re {guess}, my lord. But he counted them through the dust, and he’d been awake for three nights when he did it, so I’d be easier in my mind if somebody counted them again.",
};

export const FIRST_ORDERS = {
  talk: {
    t: "Send somebody out to ask them what they want.",
    riders:
      "I can take that back myself, my lord, as soon as there’s a horse who’s had some sleep. I’ll hold up a green branch, and I’ll stay further away from them than an arrow goes. If their chief is willing to come and talk, he can sit behind me. I don’t suppose that he’ll like it.",
    eyes: "I’ll send a man who has their language, with a green branch in his hand, so that they’ll see the branch before they see him. If their chief is willing to come here and talk, then he can walk beside my man and nobody will touch him. You’ll have an answer within the month, Pharaoh, unless they keep the messenger.",
    border:
      "I’ll take that back with me tonight, my lord. The captain has a man who used to trade with them, and he’ll go out with a green branch in his hand, so that they’ll see the branch before they see him. If their chief is willing to come and talk, we’ll bring him to you ourselves.",
  },
  fight: {
    t: "We’ve nothing to say to them. Send for {general}.",
    riders:
      "I’ll tell him on my way to the water, my lord. And I’ll go out again tonight. As long as one of us is near them, they can’t turn left or right without your hearing about it.",
    eyes: "{general} is already in the courtyard, Pharaoh, because the horses heard about it before I’d finished washing my feet. I’ll keep a man near their camp for as long as he can stand it.",
    border:
      "Then I’ll tell the captain that there’s an army behind us, my lord. He’ll be glad. He’d told us that there would be, but he said it in the voice that he uses for the new men.",
  },
  hide: {
    t: "Nobody else is to hear of this yet.",
    sub: "{city} won’t know that it has to get ready",
    riders:
      "Nobody will hear it from me, my lord. But people saw how I came in, and they saw the horse. I’d be surprised if they aren’t asking each other about it by now.",
    eyes: "There’s a whole city that would want to know it, Pharaoh. I’ll say nothing to anybody, since you’ve asked me not to. But news like this can walk about without being carried, and I’d sooner that they heard it from you than from the first farmer who comes in with his bed on his back.",
    border:
      "I won’t tell anybody, my lord. But I was asked about it at every landing on the way here, because of the way that I was running, and I’m not good at making things up.",
  },
};

export const COUNCIL = {
  ready:
    "So {foe} are coming to {city}, Pharaoh. If it were today, I’d call us {us}, and that’s with everybody whom I could bring. Give me more men this season and I’ll give you a better answer. What I need from you now is where you want us to stand. We can go out and meet them on open ground, or we can wait for them behind the wall.",
  empty:
    "So {foe} are coming to {city}, Pharaoh, and I have to tell you that there’s nobody in the barracks except for the cook and me. I can’t drill men whom I haven’t got. If you put people there this season, then I can make something of them before it begins. And I need to know where you’ll want them to stand, because we can meet the enemy on open ground, or we can wait for them behind the wall.",
  inside: {
    t: "If you were them, how would you take {city}?",
    text: "I wouldn’t climb anything, Pharaoh. I’d find somebody inside who was afraid for his children, or who hadn’t been paid, and I’d promise him that nobody in his street would be hurt. A wall is as thick as you like until somebody opens it for you. So if you hear anything about the gate at {city}, and it seems too small to bother me with, then I’d like to be bothered with it.",
  },
  choose: {
    t: "Which would you choose?",
    brave:
      "I’d go out to them, Pharaoh, and I know that you expected me to say so. Behind a wall we’d be safer, but I’d have to stand there and watch them burn what those people have planted, and the men whose fields they were would be standing next to me.",
    timid:
      "I’d stay behind the wall. I’ve been in the open with an enemy coming at me, Pharaoh, and there’s nowhere to put your back. We’d lose the fields outside, and I’d be sorry about it, but you can plant a field again.",
    any: "It depends on how many men I have when they come, Pharaoh. If we’re the stronger, I’d go out and finish it in a morning. If we’re the weaker, then I’d like something in front of me that doesn’t get tired.",
  },
  cousins: {
    t: "Your own family came from there, Yuput.",
    guarded:
      "My grandfather’s did, Pharaoh. I was wondering which of you would be the first to mention it, and I’d hoped that it wouldn’t be you. I was born in the Delta and I’ve bled for Egypt in three places. If there’s something more that you’d like me to swear to, then tell me what it is.",
    timid:
      "They did, Pharaoh, and I haven’t slept since I heard of it. My mother has a brother there whom I’ve never met, and I keep thinking that I won’t know which one he is. I’ll do what I have to. I’d only ask you not to make me be the one who counts them afterwards.",
    any: "They did, Pharaoh, and it has never been a secret. My grandfather came over those same wells with a spear in his hand, and your grandfather beat him, and then gave him a field and told him to stay. He used to say that it was the best battle he ever lost. I’ll fight them because this is my home. But I can talk to them as well, if you’d rather, and I’d know when they were lying.",
  },
  open: {
    t: "Go out and meet them on open ground.",
    unlike: "very timid",
    sub: "If you win, there is more to bring home. The city’s fields are left alone",
    text: "Then I’ll find a place with the sun behind us. The people at {city} will be able to watch it from the roofs, Pharaoh, and that’s a good thing for as long as we’re winning.",
  },
  walls: {
    t: "Wait for them behind the wall.",
    unlike: "very brave",
    sub: "Makes you stronger, if the people there are with you. The fields outside will burn",
    text: "I’ll have the gate mended and the water jars filled. We’ll lose what’s growing outside, Pharaoh, and somebody will have to tell the farmers so. I’d be grateful if it weren’t me.",
  },
  shelter: {
    t: "Bring the villagers inside with their animals, and then shut the gate.",
    sub: "Costs 5 grain. The same wall, and the people will remember it",
    text: "There’ll be goats on the temple steps, Pharaoh, and the priests will write to you about it. But a farmer whose children are behind the same wall as he is will stand on it for longer than any soldier of mine. I’ll begin with the villages that are furthest out.",
  },
};

// The leader of the city finds out alone, because it was kept secret.
export const FOUND_OUT = {
  open: "I’m writing this myself, Pharaoh, because I don’t want my scribe to read it. People have been coming in from the villages since the new moon with their beds on their backs. They tell me that there’s an army in the desert, and when I ask them who told them so, they point at it. You can see the dust from my roof. I’ve heard nothing from you. Did you know?",
  how: {
    t: "What have you told your people?",
    text: "I’ve told them that if there were anything to be afraid of, then you would have sent word to me. I said it from the steps, in front of everybody. I should like to know whether it was true when I said it.",
  },
  truth: {
    t: "I knew. I should have told you. Get your people ready.",
    text: "Then I’ll go back out to the steps and say it again differently. ... I’m angry with you, Pharaoh, and I think that you’d expect me to be. But there’s still time to fill the jars and mend the gate, and I’d rather spend it on that.",
  },
  lie: {
    t: "There is nothing to be afraid of.",
    unlike: "open",
    text: "I’ve read your answer to them, Pharaoh, just as you wrote it. They listened very politely. Then most of them went home and began to bury their pots.",
  },
};

// One of the children asks about it at home.
export const CHILD_ASKS = {
  timid:
    "I heard the guards talking about {foe}, and they stopped when they saw me, and that’s how I know that it’s bad. How far is it from {city} to here? I tried to work it out with my fingers on the map in the long room, and it’s only four fingers.",
  brave:
    "Everybody’s talking about {foe}. I’ve decided that if they come here, then I’ll take the big spear from the wall in the long room, and stand on the stairs, because it’s narrow there and they’d have to come one at a time. I’ve tried it already. I can lift it if I start with the heavy end.",
  any: "Are they bad people, the ones who are coming? The cook says that they are. But the man who brings the milk says that his grandmother was one of them, and he’s nice, and he always lets me stroke the donkey.",
  options: [
    {
      t: "They’re a long way away, and there’s an army in between.",
      timid:
        "And a river. I’d forgotten about the river. ... Is the army looking the right way? They always look towards us when they’re standing in rows.",
      any: "I know that. I only wanted to hear what you’d say. The nurse said the same thing, but she said it much too quickly.",
      love: 4,
    },
    {
      t: "I’m afraid of them too, a little.",
      timid:
        "Are you? You don’t look it. ... Then it’s all right to be afraid and just go on having supper. I didn’t know that anybody did that.",
      any: "I didn’t know that you could be. I won’t tell anybody. I think that I like you better like this than when you’re sitting on the big chair.",
      love: 7,
    },
    {
      t: "That isn’t something for a child to worry about.",
      timid: "But I already am worrying about it. ... I’ll do it in my room.",
      any: "That’s what people always say when it’s something bad.",
      love: -4,
    },
  ],
};
