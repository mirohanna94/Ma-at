// Words for linen: the crews who weave it, who it's for, and the people who come to court about it.
export const LINEN_NOTES = {
  made: "{city} has woven {made} linen. It’s on its way to the palace by boat.",
  good: "The crew of {city} has been at the looms for long enough to be good at it. Their thread is finer now, and it breaks less often.",
  best: "{city} has become known for its linen. Brides in other cities have begun to ask where the cloth was woven.",
  sold: "A ship from Byblos took {spare} linen that the palace didn’t need. It brought in {gold} gold.",
  given:
    "The embalmers have had {spare} linen from the palace, to wrap people whose families couldn’t buy any.",
};

// The part of the workers' wall for the people who weave.
export const LINEN_SHOP = {
  empty: "Nobody weaves for the palace. New boats need linen for their sails.",
  have: "The palace has {things}",
  coming: "{things} on the way to the palace, {when}",
  gain: "+{things} a season",
  barley: "Half of the flax fields have no flax in them for now, so there’s less linen.",
  whoFor: "Who is the linen for?",
  goes: {
    palace: ["The palace", "Kept for sails and trade"],
    abroad: ["Ships abroad", "Sold for gold, except enough for one sail"],
    dead: ["The poor who die", "Given to wrap them, except enough for one sail"],
  },
};

export const FIRST = {
  weaver: "Head of the weaving house at {city}",
  open: "I’ve brought you the first of it myself, Pharaoh, because I wanted to see somebody unfold it. It took forty of us, and by the end we were working by lamplight, and there’s one corner where you can tell that it was late. We can go on and make you more. But the women have been asking me who it’s for, and I found that I didn’t know.",
  asks: [
    {
      t: "How is it made?",
      text: "We pull the flax out of the ground with our hands, Pharaoh, just after the flowers have gone, because if you cut it you lose the length. It lies in water until the stalk rots away from the thread. Then it’s beaten and combed and spun, and only after all that does anybody sit down at a loom. The young ones have the best eyes for spinning. I had them too, once.",
    },
    {
      t: "Why does it matter to them who it’s for?",
      text: "It doesn’t change the work, Pharaoh. But a woman sits at the same cloth for two months, and she thinks about something while she’s doing it. If it’s a sail, she thinks about the sea. I’d like to be able to tell them what to think about.",
    },
    {
      t: "What do poor people wrap their dead in now?",
      text: "In whatever they have, Pharaoh. Old sheets, mostly, and shirts that were torn up for it. My mother was wrapped in her own curtain, and she’d have laughed about it, because she never liked that curtain.",
    },
  ],
  palace: "It’s for the palace. Boats need sails.",
  palaceAnswer:
    "Then they’ll think about boats, Pharaoh. I’ll tell them to weave it close, because a sail that lets the wind through is only a very large shirt.",
  abroad: "Sell it. The princes abroad pay well for it.",
  abroadAnswer:
    "They do, Pharaoh, and they ought to. I’ll keep the best weavers on that. It’s a strange thing to think of, some prince in Byblos sitting down to supper in something that I’ve had my feet on.",
  dead: "Give it to the embalmers, for people who can’t afford any.",
  deadAnswer:
    "For anybody, Pharaoh? Ferrymen, and people like that? I didn’t expect you to say that, so you’ll have to forgive me a moment. I don’t think there’ll be any more corners like that one. Nobody’s going to hurry when it might be their neighbour.",
};

export const LATER_FIRST = {
  palace:
    "You asked for sails, Pharaoh, so I took two of my women down to the harbour to see one go up, because none of them had ever seen it from close by. One of them found her own mending in it, high up, and shouted it to the whole quay. Now they all want to go. It would cost us a day’s work.",
  abroad:
    "I’ve had a letter about your linen, Pharaoh, from a woman in Byblos whom I’ve never met. She weaves there too. She’d unpicked a piece of ours to see how we join the thread, and she wrote to ask whether she’d understood it, and she had. The overseer says that I shouldn’t answer, because it’s our trade that she’s asking for.",
  dead: "A man came to the weaving house with a basket of onions, Pharaoh. He’d walked for two days. His daughter was wrapped in our linen, and he wanted to see where it came from. He didn’t say much. He stood behind one of the looms until it was dark, and the woman didn’t like to stop. The others have asked whether people could be let in, one day in the month.",
  yes: {
    palace: "Let them all go, once, and see their sails.",
    abroad: "Answer her. She worked it out by herself.",
    dead: "Open the doors for them, one day in the month.",
  },
  no: {
    palace: "They have sails to weave.",
    abroad: "Don’t answer. Let her go on guessing.",
    dead: "It’s a place of work. Thank him, and keep the doors shut.",
  },
  yesAnswer: {
    palace:
      "Then I’ll have to find forty women something to sit on in a boat, Pharaoh, and I’ll be hearing about it until I die. Thank you. They’ll sing the whole way, I’m afraid.",
    abroad:
      "I hoped that you’d say that, Pharaoh, because I’ve already written it. I’ve asked her how they get that purple. I don’t suppose that she’ll tell me, but it’s only polite to ask.",
    dead: "I’ll put a bench there, Pharaoh. It’ll slow us down a little, and I don’t think that anybody will mind. I’ve still got one of the onions. I couldn’t cook it.",
  },
  noAnswer: {
    palace: "I’ll tell them, Pharaoh. They won’t complain about it. They’ll only be a little quieter.",
    abroad: "As you say, Pharaoh. I’ll put it away somewhere. I’d have liked to know about the purple.",
    dead: "I’ll tell them, Pharaoh. It’s only that they’d never met anybody before who’d been given any.",
  },
};

export const SAIL = {
  widow: "Widow of a ferryman",
  embalmer: "Embalmer",
  son: "Son of the ferryman",
  open: "My husband was a ferryman, my lord, and he died at the turn of the season. People told me that the pharaoh gives linen for the likes of us, so I took him to the embalmers with a quiet mind. When they gave him back to me I saw the end of a bandage, and there was a row of stitches in it that I know, because I sewed them. It’s off our old sail, that we sold two years ago. A sail isn’t a bad thing for him to have. But I’d like to know where the pharaoh’s linen went.",
  asks: [
    {
      t: "Who took him to the embalmers?",
      embalmer:
        "We did, my lord, my son and I together, and {embalmer} met us at the door and was very kind. He gave us a mark to put on a list, and said that it was for one bolt of new linen. My son can’t read, and no more can I. We thought it was very fine to be on a list.",
      weaver:
        "We did, my lord, my son and I together. {embalmer} took us to the shelf where the pharaoh’s linen is kept, so that we could see it. There were four pieces on it, and he said that there ought to have been ten.",
      son: "My son took him, my lord. He told me to stay at home, because he thought that I’d cried enough. He was gone until after dark, and when he came in he didn’t want anything to eat.",
    },
    {
      t: "Has this happened to anybody else?",
      embalmer:
        "There are four of us in my street who’ve buried somebody this year, my lord, and we’ve talked about it at the well. One had a curtain, and one had flour sacks with the baker’s mark on them. None of us had anything new.",
      weaver:
        "Some of them had new linen and some of them hadn’t, my lord. The woman beside me had it, but it only went round as far as his knees, and the rest was a shirt.",
      son: "I’ve asked all down my street, my lord. They all had linen, white, and so new that it was stiff. They let me touch it. It was only my husband who had a sail.",
    },
    {
      t: "What did the embalmer say when you asked him?",
      embalmer:
        "He said that it was the best linen in Egypt, my lord, and that grief does strange things to people’s eyes. I’ve been sewing sails for thirty years. There’s nothing the matter with my eyes.",
      weaver:
        "He was ashamed, my lord. He said that what the weaving house sends him gets shorter every month, and he fills up the rest with what he can find, because he can’t send somebody out half wrapped.",
      son: "He said that new linen had been signed for, my lord, and that he’d been brought the other cloth in its place and told that it was what the family wanted. Then he looked at my son, and my son looked at the floor.",
    },
  ],
  blameEmbalmer: "Send for the embalmer.",
  blameWeaver: "Send for the woman who runs the weaving house.",
  blameSon: "Send for your son. I’d like to hear it from him.",
  comfort: "I’ll send you new linen for him. Let the rest be.",
  comfortAnswer:
    "You’re kind, my lord. I’ll see that he gets it, though they’ll have to open everything again to do it. I’ll go home now. I expect that somebody knows what happened, and I’ll have to stop wondering who.",
  guilty: {
    embalmer:
      "I sold it, my lord. A captain gave me a price for the first bolt that I don’t earn in a year, and I thought that the dead don’t know what they’re wearing. I’ve told families for my whole life that they do know. I believe it, too. I can’t explain to you how I managed to think both.",
    weaver:
      "It’s true, Pharaoh. We were short, because the flax was poor, and I sent him what we had and wrote down what we should have had. I thought that I’d make it up next season, and then the next season was poor as well. I ought to have come to you. I was so proud of that first cloth.",
    son: "I owed for the boat, my lord. When he died they came to our door for it on the same day. So I signed for the linen, and I sold it, and I bought our old sail back for next to nothing. I told myself that he’d have liked it better. He might have. I’ve been trying to find out from his face, and I can’t see it any more.",
  },
  innocent: {
    embalmer:
      "I’ve never sold a thread of it, Pharaoh. You can come and count what’s on my shelf, and you can ask anybody whom I’ve buried. I know that they can’t answer. That’s why I’m careful. If you think that I’d do that to a ferryman, then I don’t know what I could say to you.",
    weaver:
      "We sent all of it, Pharaoh, every bolt that I put my name to, and I folded them myself. If I’d wanted to steal linen then I’ve had forty years to do it in. Please ask somebody else before you tell the women. They’ve been weaving it as if it was for their own.",
    son: "It wasn’t me, my lord. I wouldn’t. I carried him there on my back, because the donkey was lame, and I asked them for the good linen, and I said it twice. Mother, tell the pharaoh. You know that I said it twice.",
  },
  sure: "I don’t believe you. It was you, and you’ll pay for it.",
  sureAnswer:
    "Then I’ll pay, because you’re the pharaoh and you’ve said it. I won’t say that I did it. You’ll have to have one without the other.",
  sorry: "I believe you. I’m sorry that I had to ask.",
  sorryAnswer:
    "You did have to, I know that. I’d want somebody to ask, if it was mine. I hope that you find out who it was, and I hope it isn’t anybody that they’re fond of.",
  mercy: {
    embalmer: "You’ll wrap the poor for nothing from now on, with a scribe beside you.",
    weaver: "Next time, come and tell me. Now make up what’s missing.",
    son: "I’ll pay for the boat. You go and tell your mother.",
  },
  mercyAnswer: {
    embalmer:
      "For nothing, and with somebody watching. Yes, my lord. I’d thought that you’d take my hands for it. I’ll begin with the ferryman.",
    weaver:
      "I will, Pharaoh. I’d got it into my head that you’d give the work to somebody else, and I couldn’t have stood that. We’ll sit up for it. Nobody will have to be told why, because they all know already.",
    son: "She’s outside the door, my lord. She’s been there the whole time. I’d thought of a good many things that you might do to me, and I’d sooner have had any of them. I’ll go now.",
  },
  harsh: {
    embalmer: "You robbed the dead. You’ll go to the mines in the desert.",
    weaver: "You wrote down a lie. Somebody else will run the weaving house.",
    son: "You stole from your own father. You’ll work off every bolt.",
  },
  harshAnswer:
    "I thought that it might be that. I’d like it written down that I told you the truth when you asked me. It isn’t much, but I’d like it to be there beside the other thing.",
};

export const LATER_SAIL = {
  found: {
    embalmer: "It was {embalmer} after all, who’d been selling the pharaoh’s linen to a captain at the quay.",
    weaver:
      "The weaving house had been sending less than it wrote down, because the flax was poor and nobody dared to say so.",
    son: "It was the ferryman’s own son, who’d sold the linen to pay what they owed for the boat.",
  },
  wrong:
    "You’ll remember the ferryman who was wrapped in his own sail, Pharaoh. I’m sorry to bring him back to you. It’s come out who did it, and it wasn’t {blamed}. {found} {blamed} has been living with it all this time, and people cross the road.",
  restore: "Say in the market that I was wrong, and give {blamed} back what I took.",
  restored:
    "I had it read out twice, Pharaoh, because the first time there was a donkey. {blamed} came to hear it and stood at the back. I don’t think it’s mended. But somebody carried their basket home for them.",
  quietly: "Send some gold, and don’t speak of it.",
  quiet:
    "The gold came back this morning, Pharaoh, with every piece still in the cloth that we’d tied it in. It was tied more neatly than when we sent it.",
  still:
    "I’ve been keeping an eye on the pharaoh’s linen since that widow came, Pharaoh, although nobody told me to. {found} I haven’t said anything to anybody yet.",
  stop: "Then put a stop to it, and give back what can be given.",
  stopped:
    "It’s done, Pharaoh. About half of it was still there, folded up under a floor. I’ve sent it on to the embalmers. I went to tell the widow as well, and she asked me in, and I was there until the evening.",
  leave: "I said that I’d let it be. Let it be.",
  left: "Yes, Pharaoh. I’ll go on not saying anything. I’m getting quite good at it.",
  thanks: {
    embalmer:
      "I’ve come from the embalmers, my lord. {embalmer} did my husband again, from the beginning, and he let me sit there. He doesn’t talk while he works now. There’s a scribe on a stool who writes down every length, and people have started to ask for him, because they say that he’s the only one in Egypt whom you can be sure of.",
    weaver:
      "A parcel came to me, my lord, and it was linen, enough for him and for me as well when it’s my turn. There was a corner turned over and sewn down, and somebody had put his name in it, very small. They must have asked the whole harbour what he was called.",
    son: "He told me, my lord. It took him until it was nearly light. I was so angry that I went and mended a net, and when I’d finished it I wasn’t as angry. He’s got the ferry now. He takes people over for nothing if they’re going to bury somebody. I didn’t ask him to.",
  },
  thanked: "I’m glad. What was your husband’s name?",
  name: "He was called {husband}, my lord. Nobody of your kind has ever asked that. I’ll tell him that you did, and he won’t believe me.",
  gone: {
    embalmer:
      "They’ve taken {embalmer} away, my lord, as you said, and there’s nobody else at that end of the city who knows the work. Two families are waiting. It’s hot. I didn’t like the man, but I didn’t think of that when I came to you, and I don’t suppose that you did.",
    weaver:
      "I wanted to tell you that I’ve been to the weaving house, my lord, because I couldn’t get her out of my mind. The new one doesn’t let them talk. The linen’s all there now, every bolt. One of them told me that they used to sing.",
    son: "They’ve got my boy hauling stone for you, my lord. I asked for the truth and I got it, so I can’t complain. But the ferry’s tied up, and I’ve nobody to row it, and I’ve buried one of them this year already.",
  },
  relent: "You’re right. I’ll undo it.",
  relented:
    "I didn’t come here to ask you for that, my lord. I’d told myself on the way that I wouldn’t. Thank you. I’ll go before I say something foolish.",
  firm: "It was still theft. It stays as I said.",
  stayed: "Yes, my lord. I thought that you’d say so. I only wanted somebody to have told you.",
};

export const SHIP = {
  captain: "Captain of a ship from Byblos",
  open: "My prince sends you his greetings, great Pharaoh, and so does his wife, who sends rather more of them. She was given a dress of your linen, and she’s been sitting in the window in it ever since. Now her sisters have seen it. He’d like 30 bolts, and in return he’ll have cedar cut for you, as much as my ship can pull behind it. I’m to say that he’s in no hurry. He’s in a great hurry.",
  asks: [
    {
      t: "Why doesn’t he pay in gold, like everybody else?",
      text: "Because he’s got a mountain covered with trees, Pharaoh, and no gold mine. I think that it’s the better bargain for you. You can’t make a boat out of gold. I believe that somebody tried it once, for a god.",
    },
    {
      t: "How do I know that he’ll send it?",
      honest:
        "You don’t, Pharaoh. But I’ve carried things for him for eleven years, and he’s only ever been slow. My own brother is one of his woodcutters. If the cedar doesn’t come, then I can’t come here again either, and I’ve got a wife at Memphis.",
      cheat:
        "He’s given his word, Pharaoh. I’ve brought it to you just as he said it, and I’ve said it twice so that there’d be no mistake. What he does after that isn’t something that they tell a captain.",
    },
  ],
  send: "Take the linen, and bring me the cedar.",
  sendSub: "Costs {linen} linen. The cedar comes later",
  sent: "I’ll put it in my own cabin, Pharaoh, and sleep on the deck. The trees are felled in winter and they have to lie for a while, so don’t look for me too soon. When you do see me, I’ll be very slow, with half a forest behind me.",
  first: "Cedar first. Then he gets his linen.",
  firstAnswer:
    "He’ll walk up and down when he hears that, Pharaoh, and he’ll say that his father would never have stood for it. Then his wife will come in. I’ll see you when the wind changes.",
  no: "My linen isn’t for princesses in windows.",
  noAnswer:
    "I’ll tell him that it was all promised to somebody, Pharaoh. He’ll take that better, and it’s probably true. It’s a pity. I’d have liked to see her sisters.",
};

export const LATER_SHIP = {
  came: "Look out of the window, Pharaoh, and don’t laugh at how we’re sitting in the water. There’s {cedar} cedar behind me, all of it straight, and it smells so good that my men have been in a good mood for nine days. The prince says that he’s sorry it’s late. His wife says that it isn’t late at all, and that they’d like some more linen.",
  cameFirst:
    "There it is, Pharaoh, {cedar} cedar, and you haven’t given us a thread for it yet. The prince walked up and down for two days, just as I told you. I’m to stand here until I’ve got the linen in my arms.",
  take: "Tell him that it’s beautiful wood.",
  taken:
    "He knows that it is, Pharaoh, but he likes to hear it. I’ll tell him that you said it before I’d even tied up.",
  give: "Then here it is. He kept his word, and I’ll keep mine.",
  giveSub: "Costs {linen} linen. You keep the cedar",
  given:
    "Thank you, Pharaoh. I’ll tell you something now, which I didn’t dare to say before. Half of Byblos had bets on it that you wouldn’t.",
  keep: "I’ve changed my mind. Thank him for the wood.",
  kept: "I see, Pharaoh. I’ll have to think of how to say that to him, and I’ve only got nine days’ sailing to do it in. I don’t think that anybody will tow trees to Egypt again on somebody’s word.",
  nothing:
    "I’ve come back with an empty rope, Pharaoh, and I’d rather have drowned. The prince says that the linen was thinner than he’d been promised, and that he owes you nothing. I’ve seen it. She was wearing it when he said it, and it was perfect.",
  demand: "Go back and tell him that nobody from Egypt will ever trade with him again.",
  demandSub: "He may give in, or he may not",
  demanded:
    "I’ll say it in front of his wife, Pharaoh. It’ll do more good there. If I’m not back in three months, then he’s thrown me in the harbour, and you can have my donkey.",
  forget: "Then let him have it. I’ve learned what his word is worth.",
  forgotten:
    "So have I, Pharaoh, and I’ve worked for him for eleven years. If you ever need somebody who knows every harbour from here to there, I think I’m looking for a new prince.",
  gaveIn:
    "She made him do it, Pharaoh! I said what you told me to say, and she got up from the window and took the dress off, down to her shift, in front of everybody, and put it on the floor in front of him. There’s {cedar} cedar behind the boat. I think that he’d have cut down the whole mountain.",
  wouldnt:
    "He laughed, Pharaoh. He said that Egypt’s word used to frighten his grandfather, and that his grandfather was easily frightened. I came away. I’ve told every harbour on the way home what he did, though, and I noticed that they were all very interested.",
  good: "You’ve done well. Eat something.",
  ate: "I will, Pharaoh. I’ve had nothing but fish since Byblos, and I believe that the fish have begun to recognise me.",
};

export const FLAX = {
  headman: "Headman of a village near {city}",
  open: "I’ve got a hundred and ten people in my village, Pharaoh, and the best of our land is blue. It’s flax, for your weaving house, and it’s very pretty, and nobody can eat it. The store at the crossroads is nearly empty. I haven’t come to complain about the weavers, because two of them are my daughters. But I’d like to put barley in half of it, until people have eaten.",
  asks: [
    {
      t: "What do your daughters say?",
      text: "The older one says that I’m right, Pharaoh, and the younger one says that if there’s no flax she’ll be sent home, and then I’ll have to feed her as well. So I’ve got one of each. We don’t talk about it at supper. There isn’t a great deal of supper to talk at.",
    },
    {
      t: "How long would you need?",
      text: "Until a harvest has come in that we can keep, Pharaoh. A year, I’d say. You’d have half as much linen while it lasts. The ground would thank you for it as well, because flax takes a lot out of it.",
    },
  ],
  barley: "Sow your barley. Linen can wait.",
  barleySub: "Half as much linen for a year, and {grain} grain at once",
  barleyAnswer:
    "I’d thought of eleven more things to say to you, Pharaoh, and now I don’t need any of them. There’s some seed that we’d put aside for the flax ground, and I’ll send you what we don’t use. They’ll be sowing by the time I’m home. I told them to stand ready, in case.",
  feed: "Keep the flax, and I’ll send you grain from my own store.",
  feedAnswer:
    "Out of your own store, when it’s as low as they say it is? Then I’ll see to it that you get the best flax that ever stood in a field, Pharaoh. I’ll go and sit in it myself to keep the birds off.",
  no: "I need the linen. The flax stays.",
  noAnswer:
    "Yes, Pharaoh. I’ll tell them that I asked. They’ll want to know what your face was like when you said it, and I’ll say that you looked sorry. I hope that’s right.",
};

export const LATER_FLAX = {
  barley:
    "I’ve brought you a loaf, Pharaoh. It’s from the first of the barley, from the field that used to be blue. The women baked it at night so that it would be fresh, and then I sat on the wrong boat for a day, so it isn’t. Everybody in the village has touched it. My younger daughter says that you’re to know she’s still got her work, and that she was wrong, and that I’m not to go on about it.",
  eat: "Break it, and eat it with me.",
  ate: "With you, Pharaoh? Then I’ll have to remember everything about this, because they’ll make me tell it every winter until I’m dead. It’s a bit hard. You don’t have to finish it.",
  fed: "Your grain came, Pharaoh, and we shared it out by the number of mouths, and nobody cheated, which I’d like you to write down because it won’t happen again. The flax is as high as my chest. The women in the city say that they’ve never had thread like it.",
  fedAnswer: "Tell them that I’m proud of them.",
  told: "I’ll tell them, Pharaoh. I’ll tell the flax as well. I’ve got into the habit of talking to it.",
  burnt:
    "I’ve come to tell you before somebody else does, Pharaoh. The flax by the canal burned on the night of the new moon. I know who it was. They’re boys, the oldest one is fifteen, and his little sister died in the spring, because there wasn’t enough. I could have said that it was lightning. I thought about it for the whole way here.",
  forgive: "Tell them that I know, and that there’ll be barley there next year.",
  forgiven:
    "They’re outside, Pharaoh. I made them come with me, in case you wanted them. I’ll go and tell them that they can breathe. The oldest one hasn’t said a word since we left home, and I’d like to see whether he does now.",
  punish: "They burned the pharaoh’s field. They’ll be beaten for it.",
  punished:
    "Then I’ll do it myself, Pharaoh, because they know me. I’d sooner that you’d sent for me before the spring. That’s all. I know that I’m not supposed to say it.",
};
