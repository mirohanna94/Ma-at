// What is said about the pharaoh's horses, mostly by {keeper}, who looks after them. {herd}, {young} and {some} are numbers in
// words, and {city} is where their first owner lived.
export const KEEPER = "Keeper of the horses";

export const OFFER = {
  come: "I’ve brought you four horses, Pharaoh, and I didn’t steal them, whatever they told you at the gate. They belonged to an old man at Gaza who drove a chariot in his youth, and he’s dead now, and his sons keep goats. I’ve looked after these four since they could stand. I’d like to go on doing it, if you’ll buy them, because I don’t know how to do anything else.",
  how: {
    t: "What do they eat?",
    text: "They eat barley, Pharaoh, and there’s no use in my being delicate about it. A donkey can live on whatever he finds beside the road, but a horse that has to work needs grain every day, and in a bad year he’ll stand there and need it just the same. I’ve seen a rich man’s horses eat a whole village’s bread. If you can’t feed them then I’d sooner that you sent me away.",
  },
  use: {
    t: "What would I do with them?",
    text: "The great lords put them in front of a chariot, because it looks well. But the boys who water them have always ridden them down to the river when nobody was looking, and I was one of those. A man on a horse can go out to the last well and be home again before a man on foot has lost sight of the walls. I’ve often wondered why nobody has asked us to do it on purpose.",
  },
  buy: {
    t: "I’ll take the horses, and you with them.",
    text: "Then I’ll need a wall on the north side, Pharaoh, because of the wind, and somebody who can carry water and doesn’t shout. The grey one bites. She means it kindly, and she’ll do it to you as well.",
    note: "Four horses from Gaza have come to live in your stable.",
  },
  no: {
    t: "Egypt has mouths enough to feed.",
    text: "That’s an honest answer, Pharaoh, and the last lord whom I asked gave me a much longer one. I’ll try further up the river. If you ever change your mind, your trader knows where horses can be had.",
  },
};

export const READY = {
  come: "Four of the soldiers can stay on now, Pharaoh, even when the horse would rather that they didn’t. I began with nine. Two of them went back to their company, and the others are lying down. So these four are yours, and before I teach them anything else I need to know what you want them for, because it isn’t the same horse that runs fast and that runs all day.",
  change:
    "I can have them ready for something else by the new moon, Pharaoh. What would you like them to do?",
};

export const DUTIES = {
  scout: {
    t: "Send them far out, to see who’s coming.",
    sub: "You may hear of an enemy a season earlier",
    text: "Then they’ll go in twos, Pharaoh, out past the last wells, and one of them will always be on his way home to you. If anybody comes over that desert with more than a few goats, you’ll know it while they’re still a long way off. I’ll tell the riders to count twice and to come home once.",
    note: "Your riders have gone out past the last wells, to see who’s coming.",
  },
  border: {
    t: "Let them ride along the border.",
    sub: "A few riders do the work of a whole camp on foot",
    text: "That suits them, Pharaoh. A man on foot can guard the ground that he’s standing on. A man who rides past every well twice in a month is guarding all of it, because nobody ever knows when he’ll be there. You could let some of those poor men in the south go home to their fields.",
    note: "Your riders go up and down along the border, from one well to the next.",
  },
  home: {
    t: "Keep them near the cities and the fields.",
    sub: "They reach people before lions and crocodiles do",
    text: "Then they’ll sleep with their sandals on, Pharaoh. If there’s a lion at somebody’s gate, a boy can run to us, and we’ll be there before the boy has got his breath back. I think that people will like it. They don’t often see a horse unless somebody important is sitting behind it.",
    note: "Your riders stay near the cities, ready to go wherever somebody calls for them.",
  },
};

// When you ask for the keeper.
export const STABLE = {
  t: "Send for the keeper of the horses.",
  none: "There are {herd} horses in the stable, Pharaoh, and they’re well, but there’s nobody to sit on them. I can teach a man who already knows how to do what he’s told, and that means soldiers, and you haven’t got any at home. So I take the horses out one after another by myself, and it’s dark before I’ve finished.",
  learning:
    "There are {herd} horses, Pharaoh, and {riders} of the soldiers can ride by now. It goes faster when the company has been well trained, because then they fall off quietly and get on again. Give me a little longer.",
  well: "There are {herd} horses, Pharaoh, and {riders} men who ride them as if they’d been born up there. The grey one has stopped biting. I was so worried about it that I sat up with her, but it seems that she’s only happy.",
  hungry:
    "There are {herd} horses, Pharaoh, and you can count their ribs from the gate. I give them what there is. I’ve told the riders to go slowly, and nobody argued about it, because they can feel it as well.",
  young: " There are {young} young ones too, all legs, and nobody has sat on them yet.",
  duty: { t: "I want the riders to do something else." },
  fine: { t: "Look after them well." },
};

export const YOUNG = {
  come: "The young horses are old enough to carry somebody, Pharaoh, but nobody has told them so. There are {young} of them. I can do it slowly, with my hand on their necks and a good deal of talking, and that takes me until the next season. Or the soldiers can hold them and jump on, and it’s finished in a day, one way or the other. You ought to choose, because they’ll remember which it was.",
  slow: {
    t: "Do it slowly.",
    text: "I’d hoped so, Pharaoh. I’ll begin by standing in the field and doing nothing at all, until one of them comes over to see what’s wrong with me. It’s always the same one who comes first, and the others copy her.",
    note: "The young horses are learning slowly to carry a rider.",
    done: "The young horses carry their riders as if nobody had ever suggested anything else.",
  },
  fast: {
    t: "The soldiers can do it today.",
    text: "They did it, Pharaoh. There was a lot of laughing at the beginning. One horse went over the wall and broke her leg, so there’s one less than there was, and the rest of them will carry a man now. They stand very still while he gets on. I’ve never liked to see a young horse stand as still as that.",
    note: "The young horses were broken in a day, and one of them broke her leg.",
  },
  child: {
    t: "Let {child} help you with it.",
    text: "I’ll be glad of {child}, Pharaoh. A child doesn’t want anything from a horse except to be near it, and a horse can smell that. I’ll bring {child} home every night, and I can’t promise you anything about the clothes.",
    note: "{child} is helping to teach the young horses.",
  },
};

export const HUNGER = {
  come: "I don’t like to ask you this, Pharaoh. There isn’t enough grain for everybody this season, and I’ve got {herd} horses who don’t know that. When I carry the barley out to them, there are people at the wall, and they don’t say anything to me. They only look at the bucket. Tell me what I’m to do, and then I can tell them that it was you.",
  feed: {
    t: "Feed the horses. We can’t do without them.",
    unlike: "generous",
    text: "Then I’ll do it after dark, Pharaoh. It isn’t that I’m ashamed of the order. I’ve only noticed that it’s easier for everybody if they don’t have to watch.",
    note: "The horses were fed while people went hungry.",
    deed: "You fed your horses while people went hungry",
  },
  share: {
    t: "Give the people the barley. The horses can graze.",
    text: "There’s grass along the canals, Pharaoh, and I’ll walk them from one patch to the next. The old ones won’t get through it, and I know which they are. I gave the barley to the people at the wall myself. One of them wanted to know the name of the horse that it had belonged to.",
    note: "The horses’ barley went to people who had nothing. Some of the horses didn’t live through the season.",
    deed: "You gave your horses’ barley to hungry people",
  },
  eat: {
    t: "People can eat the horses.",
    unlike: "very grasping",
    text: "All of them, Pharaoh? ... No, I understood it the first time. I’d like to do it myself, so that there’s somebody there whom they know. Afterwards I’d be grateful if you could find me something else to do, and not with animals.",
    note: "The pharaoh’s horses were eaten. {keeper} has left the stable.",
    deed: "You gave hungry people your own horses to eat",
  },
};

export const NOTES = {
  foals: "Foals were born in your stable.",
  starved: "There was no grain for the horses, and some of them died.",
  bought: "The caravan brought {some} horses home for your stable.",
  taken: "{Some} of the enemy’s horses were caught after the battle, and they’re in your stable now.",
  forgotten: "Nobody has taught the soldiers to ride for a while, because there are no soldiers.",
};

// Months later.
export const LATER = {
  slow: "You told me to do it slowly, Pharaoh, so I thought that you’d like to hear about it. One of the young ones walked home alone last night, eleven hours over the sand, with a rider lying across her neck who’d been bitten by a snake. Nobody had taught her that. He’s going to live. He’s asked whether he could be the one who feeds her.",
  slowEnd: {
    t: "Give her whatever she likes to eat.",
    text: "She likes figs, Pharaoh, and I’m afraid that she’s going to find out what a pharaoh’s figs are like, and that I’ll hear about it for the rest of her life.",
  },
  fast: "One of the young horses threw his rider yesterday, Pharaoh, in front of the whole company, and then he stood there and shook. The man’s arm is broken. They want to have the horse killed, because they say that he’s wicked. I was there when they broke him, on that day when it had to go quickly, and I don’t think that he’s wicked.",
  fastKeep: {
    t: "Leave him with you, then, and start again.",
    text: "It takes twice as long the second time, Pharaoh, but I’ve got nothing else to do in the evenings. I told the man with the broken arm what you’d decided. He said that he’d have been frightened too.",
  },
  fastKill: {
    t: "A horse that throws soldiers is no use.",
    text: "No, Pharaoh. I’ll see to it. I only wanted somebody to have said out loud that it wasn’t his fault, before it was too late to matter.",
  },
  child:
    "I’ve come about {child}, Pharaoh. {childHe}’s got a horse that follows {childHim} about like a dog, and this morning the two of them were in the kitchen, and the cook has shut herself in the storeroom. I ought to be angry about it. But I’ve known soldiers who had horses for twenty years and were never followed anywhere.",
  childEnd: {
    t: "The horse is {child}’s, then. It sleeps outside.",
    text: "I’ll tell them both, Pharaoh. I think that one of them will listen.",
  },
};

// Riders who have seen an enemy. The rest of what they say is in invasion/warning-text.js.
export const RIDER = "Rider from beyond the last wells";
