// What the foreman says when a crew has finished its food before the season is over.
export const HUNGRY_CREWS = {
  site: "We’ve eaten the last of what you sent us, Pharaoh, and there’s a good deal of the season left. The walls are going up straight and nobody wants to stop, but I can’t ask them to lift stone on an empty stomach.",
  quarry:
    "I’ve come down from Aswan myself, Pharaoh, because I didn’t like to put this in a letter. The grain that you gave us is finished, and the people are cutting stone in that heat with nothing but onions inside them.",
  old: "We’ve run out of bread at the old temple, Pharaoh, and I’ve had to give people the afternoons off to go and look for some. A few of them say that it’s because of what we’re doing there. I told them that it’s because nobody sent any grain, but it would help me if some came.",
  vines:
    "The vineyard people have eaten what you sent, Pharaoh, and now they’ve started on the grapes. I can’t watch all of them at once, and I don’t like to shout at somebody for being hungry.",
  newFields:
    "The bread’s finished, Pharaoh, and it’s a strange thing to be hungry in a field that you’ve just sown. The families there have shared what they had with us, but they haven’t had a harvest yet either.",
  canals:
    "We’re halfway along the big canal, Pharaoh, and we’ve run out of bread. I thought that we’d planned it carefully, but people who dig in mud all day come back hungrier than I’d allowed for.",
  barracks:
    "The soldiers have finished their grain, Pharaoh. They’ve said nothing to me about it, because they think that it’s part of the training, but I’ve seen how slowly they pick up their shields in the afternoon.",
  copper:
    "The food at the copper mine will be gone in a few days, Pharaoh. The herders have sold us some goats, and I was glad of them, but I don’t think that they’ve got as many goats as we have people.",
  mine: "I’ve walked in from the gold mine, Pharaoh, with four days of desert behind me, to tell you that the food’s nearly gone. There’s nothing out there that anybody can eat, so if you don’t send any, we won’t have any.",
};

export const HUNGRY_QUESTION = "It should have lasted the season. What happened to it?";

// One of these is true each time.
export const WHERE_IT_WENT = [
  "They ate it, Pharaoh. They’ve worked longer days than I asked them to, and I let them have a second loaf in the evening because of it. If somebody has to answer for that, then it ought to be me.",
  "Some of them have been sending part of it home to their families. I found out about it a month ago, and I should have stopped it, but I’ve met some of the families.",
  "Part of it got wet on the way to us, and by the time that we opened the sacks it had gone green. We picked out what we could. I’ve kept one of the sacks, in case you wanted to see it.",
];

export const HUNGRY_ANSWERS = {
  give: "Send them more.",
  gave: "Thank you, Pharaoh. I’ll go back with the boat and share it out myself, and I’ll tell them who sent it.",
  refuse: "They’ll have to manage with what they had.",
  refuseSub: "They’ll get a quarter less done this season",
  refused:
    "Then I’ll tell them so, Pharaoh. They’ll go on working, because they’re good people, but you shouldn’t expect as much from them as before.",
  home: "Send them home to eat.",
  homeSub: "You lose this crew",
  sentHome:
    "They’ll be glad to see their families, Pharaoh, and I’ll be glad to see mine. The work will still be there if you want us back.",
};
