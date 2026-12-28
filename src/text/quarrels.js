// Two crews at the same work who can't bear each other, because of the priests at home. {rich} is the city whose priest is
// harder on people, {plain} is the other one. {me} is the city of whoever is speaking, and {them} is the other crew's.

export const REASONS = ["gold", "harsh", "singers"];

// The first time that a foreman comes. He blames the others, and he doesn't know what's really behind it.
export const COMPLAINT = [
  "I wouldn’t bother you with this, Pharaoh, if I thought that it would stop. The people from {them} laughed at our banner when we carried it past. I told mine to leave it alone, and they did, for two days. Now neither lot will take a rope if the other lot has touched it, and you can see it in the work.",
  "It’s about the people from {them}, Pharaoh. They’ve moved their fires to the other side of the path, and when we say good morning they look at the ground. Somebody hid our water jars last week. It sounds like nothing when I say it to you, but two hundred people have stopped sleeping well, and they’re lifting heavy things.",
];

export const OTHER_SIDE = {
  t: "What does the foreman from {them} say?",
  text: "He’ll have told you that we started it, Pharaoh. We didn’t laugh at their banner. One of our boys laughed at something else, at the wrong moment, and by the evening it had turned into a story about their god. I’ve offered to say sorry for it. They sent the bread back.",
};

export const WHAT_IS_BEHIND_IT = {
  t: "People don’t hate each other over a banner. What’s behind it?",
  text: "I’ve asked them that, Pharaoh, and they look at each other, and then somebody says that everybody knows what {them} is like. I don’t think that they’ll tell me, because I’m the one who writes down the hours. They might tell you, if you came and sat with them.",
};

export const BANNER_TORN =
  "They’ve torn our banner down, Pharaoh. I found it this morning in the ditch, with the pole broken in two. I can’t tell you who did it, and I can’t tell you that we did nothing to them before it, because I’ve been told three different things. But my people carried that in front of their fathers’ coffins, and I don’t know how much longer they’ll listen to me.";

export const SOMEBODY_DIED = {
  one: "A man is dead, Pharaoh. He was one of ours. There was a fight in the dark by the water jars, and when they brought a lamp he was lying there, and everybody had stepped back from him. {me} wants to know who did it, and {them} says that he fell. Both cities have sent people to your gate, and they’re standing on different sides of the road.",
  two: "Two men are dead, Pharaoh, one of ours and one of theirs. It began with a song. Somebody sang about our god, and somebody threw a stone, and it was dark. I’d known mine since he was born. Both cities have sent people to your gate, and they’re standing on different sides of the road.",
};

export const WAYS = {
  move: "I’ll send one of the crews somewhere else.",
  moveSub: "Nobody will call it wavering",
  moveAsk:
    "That would stop it, Pharaoh. But whoever you move will believe that you’ve taken the other side, and they’ll have told their whole city about it before they’ve even unpacked. Which of us is it going to be?",
  moveOne: "{city} goes home to its fields.",
  moveMyself: "Leave it with me. I’ll move the banners myself.",
  moveMyselfSub: "Open Workers before the season ends",
  movedOut:
    "Then we’ll pack up tonight, Pharaoh. I’ll tell them that you had your reasons. I’d find it easier if you’d told me what they were.",
  movedOther:
    "Thank you, Pharaoh. They’ll say that you’ve been listening to us, and I suppose that you have. The work ought to go better now, although nobody’s singing yet.",
  movedLater:
    "Then I’ll tell them that you’re thinking about it, Pharaoh. I hope that it won’t take very long.",

  eat: "From tonight, both crews eat from the same pots.",
  eatSub: "It may bring them together, or it may not",
  eatWell:
    "I didn’t think that it would work, Pharaoh. For three nights they ate with their backs to each other. Then somebody from {them} asked how we make the onions taste like that, and one of our women told him that he’d never be able to do it, and showed him. They’re not friends. But they’re arguing about onions now, and I can live with that.",
  eatBadly:
    "We tried it, Pharaoh. They sat down on two sides of one fire, and somebody said a prayer, and somebody else laughed in the middle of it. The pots are broken. I think that it’s worse now, because before this they could at least pretend that they hadn’t heard each other.",

  leave: "They’re grown men. They can settle it themselves.",
  left: "I’ll tell them that you said so, Pharaoh. I only hope that they settle it with words.",

  visit: "I’ll go there and sit with them.",
  visitSub: "It takes a month, and you hear both sides",
};

export const SITE_VISIT = {
  arrive:
    "They’ve made room for you at both fires, my lord, and each of them is watching to see which one you go to first. Nobody has told them that you’d go to both.",
  fire: "Sit down with the people from {city}.",
  secondFire: "Now sit with the people from {city}.",
  // At the fire of the city with the kinder priest, about the other one.
  atPlain: {
    gold: "You want to know what’s wrong with them? They live for pleasure over there, Pharaoh. Their priest drinks out of a gold cup, and he has a man whose only work is to carry his chair. My cousin went to that gate in the hungry month with a baby, and they told her to come back when she had something to bring. And that lot sing about how beautiful their temple is. They don’t respect people who work. How am I supposed to share a rope with that?",
    harsh:
      "They’re frightened of their own temple, Pharaoh, and they’ve made up their minds that it’s a virtue. Over there, if you come late with your loaf, then you’re beaten for it. A boy of theirs dropped a stone last week, and they hit him before we did, and they were proud that they’d been quicker. They look at the way that we do things and call it weakness. I don’t want my son to learn that from them.",
    singers:
      "It’s the singing, Pharaoh. People from {rich} have been coming to our city for months, very friendly, with their drums and their god, and now half of our street goes to them. My mother cries about it. And then we come here to get away from it, and who’s put beside us, singing the same songs? They know what they’re doing. They smile when they do it.",
  },
  // At the other fire.
  atRich: {
    gold: "They spit when our god goes past, Pharaoh. I’m not making it up. Our priest has made that temple the most beautiful thing on the river, and I helped to carry the cedar for it. When I was a child we had nothing, but we had that to look at. They come from a place where the god lives in a shed, and they’re proud of the shed. They tell my people that gold is a sin. I’d like to know who paid for their bread.",
    harsh:
      "They’ve got no order over there, Pharaoh. Anybody can walk into their temple with mud on his feet. Their priest gives the god’s own grain to people who’ve never done a day’s work for it. We were brought up to do a thing properly or to be sorry afterwards. When we say that to them, they laugh, and they ask whether our priest has given us permission to breathe.",
    singers:
      "We’ve done nothing to them, Pharaoh. We sing in the evenings because we’ve always sung in the evenings. If some of their people like our god better than their own, then I’d ask their priest about it and not me. They turned over our drum, and there was a child sitting behind it. After that I stopped being sorry.",
  },
  understood: {
    gold: "I’ve sat at both fires with you now, my lord, and I don’t think that it’s about the men at all. It’s about two priests. In {rich} the temple gets richer while people stand outside it, and in {plain} they’ve been told that anybody who loves a beautiful thing is a thief. The men here have only carried it with them. What would you like to do?",
    harsh:
      "I don’t think that it’s about the men, my lord. In {rich} they’re ruled by fear, and in {plain} they’re not, and each of them has to believe that the other is wrong, or else ask why they live the way that they do. It comes from the two priests. What would you like to do?",
    singers:
      "So it isn’t really about the men, my lord. {rich} is winning over {plain}, one street at a time, and the people here know that they may not have a temple of their own to go home to. I’d fight about that too, I think. What would you like to do?",
  },
  priestGives: "The priest at {rich} will open the temple’s store to anybody who’s hungry.",
  priestGivesSub: "The priests won’t like it, and the quarrel loses its cause",
  priestGave:
    "I’ll write it down as an order, my lord, so that nobody can take it for a suggestion. He’ll say that the gold was for the god. But I watched them when you said it, and somebody at that fire put his hand over his face.",
  priestSoftens: "The priest at {rich} is to beat nobody again, and I’ll ask the people whether it’s kept.",
  priestSoftensSub: "The priests won’t like it, and the quarrel loses its cause",
  priestSoftened:
    "I’ll see that it’s read out in front of the temple, my lord, and not only inside it. They went very quiet at that fire when they heard. I don’t think that they’d ever thought of it as something that somebody could stop.",
  singersStop: "Nobody from {rich} will sing in {plain} for a year.",
  singersStopSub: "It slows down the people who are winning the city over",
  singersStopped:
    "I’ll send it to both cities, my lord. {plain} will call it justice, and {rich} will say that you’ve forbidden people to sing, which is true. But the drum has been put away tonight, and nobody told them to do it.",
  bothPriests: "Bring both priests here, and let them eat at these fires.",
  bothPriestsSub: "If they’re reasonable people, it may end it",
  bothCame:
    "They came, my lord, and neither of them wanted to sit down first. Then an old man asked them both to bless the same pot, because he was hungry and didn’t see why he should wait. I don’t think that they like each other any better. But everybody saw them do it, and the men have stopped using their names as a reason.",
  bothFought:
    "They came, my lord, and it would have been better if they hadn’t. One of them asked whether the food was clean. The other one said that it was cleaner than the hands that had blessed it. They were both very calm. The men listened to every word, and now they know exactly how to say it.",
  goBack: "I’ve heard enough. Take me home.",
  wentBack:
    "Then I’ll have the boat made ready, my lord. They’ll be glad that somebody came. I’m not sure that it will be enough.",
};

export const JUDGE = {
  guilty: "Find whoever did it, and let him answer for it with his life.",
  guiltySub: "One city gets justice, and the other loses a son",
  found:
    "They gave him up in the end, Pharaoh. He’s nineteen. He said that he’d only wanted them to stop. My people say that it’s justice, and I expect it is. We’ll take our dead man home now, and I don’t think that you should put us next to {them} again.",
  pay: "I’ll feed both families for as long as they live.",
  payCost: 4,
  paid: "I’ll tell them, Pharaoh. It won’t bring anybody back, but his wife was asking me who would plough, and now I’ve got something to say to her. We’re going home. I think that it’s better if we aren’t here for a while.",
  foremen: "You were their foremen. You’ll both go home, and neither of you will lead a crew again.",
  dismissed:
    "Yes, Pharaoh. I’ve been waiting for you to say it. I should have come to you a month before I did. I’ll walk home with them, and I’ll go and see his mother before I see my own family.",
};

export const QUARREL_NOTES = {
  dead: "{number} died in a fight between the crews from {one} and {other}. Both have gone home.",
  calm: "The crews from {one} and {other} are working side by side again.",
  apart: "The crews from {one} and {other} have been separated. They’ll both have told it at home by now.",
};
