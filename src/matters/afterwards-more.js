// What comes of it after the first time you hear back, for the god's answer, the husband who came home and the runaway.
// The keys work as they do in afterwards.js.
export const MORE_AFTERWARDS = {
  // ---- The god's answer
  "oracle.pays.did.then": {
    months: [4, 9],
    who: "bearer",
    mood: "calm",
    text: "I’m giving up my place under the god, my lord, because my knees are finished. The others wanted to know who should have it, and I said {caller}. They all looked at me as if I’d gone mad. But nobody’s going to be more careful with him than somebody whom he’s once caught. They’d like to hear what you think.",
    opts: [
      {
        t: "{caller} may carry him.",
        did: "You let {caller} carry the god who had named {him:caller}",
        tags: { mercy: 2, gods: 1 },
        text: "I’ll tell {him:caller} tonight, my lord. {He:caller}’ll say no the first time, and I’ll go back the next day.",
      },
      {
        t: "Not a thief. Choose somebody else.",
        did: "You wouldn’t have a thief carry the god",
        tags: { gods: 1, mercy: -1 },
        text: "As you say, my lord. I won’t tell {caller} that I asked. {He:caller} never expected it, and so {he:caller} hasn’t lost anything.",
      },
    ],
  },
  "oracle.pays.paid.0": {
    months: [3, 8],
    who: "owner",
    mood: "hurt",
    text: "I’ve paid {caller} back, my lord, and I’ve paid for the roof. Now nobody will let me ask the god anything, and my son’s to be married in the autumn. We’d always ask him about the day. I know what I did. I only wondered whether you’d ask him for us, since he can’t think badly of the boy.",
    opts: [
      {
        t: "I’ll ask him for your son.",
        did: "You asked the god about a wedding for {owner}",
        tags: { gods: 1, mercy: 2, kin: 1 },
        text: "You’re very good, my lord. If he steps back, would you ask him about another day? It’s a very large family, and they’re all free in the autumn.",
      },
      {
        t: "Let your son ask for himself.",
        did: "You told {owner}’s son to ask the god himself",
        tags: { justice: 1 },
        text: "Yes. That’s better, my lord, and I ought to have thought of it. I’ll stay at home that day, so that he needn’t be seen with me.",
      },
    ],
  },
  "oracle.pays.paid.1": {
    months: [2, 6],
    who: "bearer",
    mood: "afraid",
    text: "You told me to go on carrying him, my lord, and to say nothing. {owner} has come to me again. This time it’s a field, and there are two geese, and {he:owner} says that it worked so well before. I told {him:owner} that I’d think about it. I’m frightened, because I really did think about it.",
    opts: [
      {
        t: "Tell the high priest everything, today.",
        did: "You sent a bearer to confess that the god had been bought",
        tags: { truth: 2, gods: 1, justice: 1 },
        text: "He’ll have me thrown out into the road, my lord, and I’ll thank him for it. May I tell {caller} as well? I’d like to do that one first.",
      },
      {
        t: "Send {owner} home, and put down the poles.",
        did: "You told a bearer to stop carrying the god",
        tags: { mercy: 1, truth: -1 },
        text: "I’ll say that it’s my back, my lord. I’ve told so many lies about this that one more ought to feel like nothing, and it doesn’t.",
      },
    ],
  },
  "oracle.pays.stumbled.0": {
    months: [3, 8],
    who: "caller",
    mood: "calm",
    text: "{owner} came to my door, my lord, with the money in a bag, and couldn’t speak. I made {him:owner} sit down. I’d been planning for months what I’d say, and I only asked whether {he:owner} was hungry. I’ve got my tools again. They’ve mended that stone outside the baker’s too, and there’s a mark on it now, to show people where the god fell over.",
  },
  "oracle.pays.told.then": {
    months: [4, 9],
    who: "owner",
    mood: "hurt",
    text: "We’ve had a letter from {caller}, my lord, whom I had named by the god. {He:caller}’s in the south, and {he:caller}’s well. {He:caller} asks us to put flowers on the child’s grave at the festival, because there isn’t anybody else to do it. The whole street wants to go. I’d like to write back, and I don’t know what one says.",
    opts: [
      {
        t: "Say that you’re sorry, and that the house is still there.",
        did: "You helped a village to ask {caller} to come home",
        tags: { truth: 1, kin: 2, mercy: 1 },
        text: "In that order, my lord? Yes. I’d been trying to put something in front of it, and it doesn’t need anything.",
      },
      {
        t: "Say only that the flowers are there.",
        did: "You told {owner} what to write to {caller}",
        tags: { kin: 1 },
        text: "Then {he:caller} can decide what we mean by it. I’ll write it small, my lord, so that it doesn’t look as though we thought it was enough.",
      },
    ],
  },
  "oracle.clear.did.0": {
    months: [2, 7],
    who: "owner",
    mood: "calm",
    text: "{caller} told the whole village what {he:caller} had done, my lord, standing on the baker’s step. It was the bravest thing that I ever saw, and nobody knew whether to clap. {He:caller}’s given me back my {thing}. The children still follow {him:caller} about, but now they’re asking what it’s like to be spoken to by a god.",
  },
  "oracle.clear.did.1": {
    months: [4, 10],
    who: "bearer",
    mood: "calm",
    text: "I carry the god, my lord. I saw {caller} bury something before that festival, and I’ve never told anyone. I’ve seen {him:caller} since then, up on everybody’s roof in the heat, and never taking so much as an onion for it. I’d like to know whether I have to say what I saw. I’d rather not, if it’s the same to you.",
    opts: [
      {
        t: "You don’t. I know already.",
        did: "You told a bearer to let {caller} be",
        tags: { mercy: 2, truth: -1 },
        text: "Then there are three of us who know it, my lord, if one counts him. I’ll be able to look at {caller} now.",
      },
      {
        t: "The truth ought to come out.",
        did: "You had {caller}’s theft told after all",
        tags: { truth: 2, mercy: -1 },
        text: "Yes, my lord. I’ll go to {him:caller} first, and let {him:caller} be the one who says it. I owe {him:caller} that much, because {he:caller} mended my roof.",
      },
    ],
  },
  "oracle.ownerPays.any.0": {
    months: [3, 8],
    who: "priest",
    mood: "pleased",
    text: "They’ve begun to ask him things again in {caller}’s village, Pharaoh, since you told them that they might. The first to come forward was {caller}. {He:caller} asked whether the harvest would be good, in front of everybody, and he said yes. I was told that {he:caller} stood there for some time afterwards, and that people went and stood with {him:caller}.",
  },
  "oracle.ownerPays.any.1": {
    months: [3, 8],
    who: "vizier",
    text: "You told that village to bring its troubles to a judge, my lord, and not to the god. They’ve brought us forty-one. There’s a man who wants a judge to tell him whom to marry. I’ve had to borrow a scribe from the granary, and I’d like to know whether you still think that it was a good idea.",
    opts: [
      {
        t: "I do. Find them more scribes.",
        cost: { gold: 1 },
        did: "You paid for more judges for the villages",
        tags: { justice: 2 },
        text: "Then I’ll find them, my lord. I’ll begin with somebody who’s patient about weddings.",
      },
      {
        t: "Let them ask the god about weddings.",
        did: "You left weddings to the god",
        tags: { gods: 1, old: 1 },
        text: "That will bring it down to about nineteen, my lord. The high priest will be pleased, and I’ll be able to go home at night.",
      },
    ],
  },

  // ---- The husband who came home
  "husband.home.himself.0": {
    months: [3, 9],
    who: "wife",
    mood: "calm",
    text: "{caller} let me go back to {second}, my lord, and he did it so kindly that I’ve thought about him more since then than I did in all those {years} years. He eats with us on feast days. The children know who he is now. The little one asked him if he’d been dead, and he said that he had, for a while, and that he was better.",
  },
  "husband.home.himself.1": {
    months: [3, 8],
    who: "second",
    mood: "hurt",
    text: "I’ve stopped standing at the end of the lane, my lord. {wife} asked me to, because the children couldn’t sleep. {caller} brings them to me himself now, every third day, and he waits outside with his back turned until we’ve finished. I came here meaning to ask you for something, but I don’t think that there’s anything you could do.",
    opts: [
      {
        t: "I could let {wife} choose. I should have done that at first.",
        did: "You let {wife} choose between two husbands, late",
        tags: { mercy: 2, truth: 1, kin: 1 },
        text: "She’ll say that she won’t choose, my lord, because she couldn’t bear to do it to either of us. But I think that she’d like to have been asked. I’ll tell her.",
      },
      {
        t: "He’s doing what he can, and so are you.",
        did: "You left {wife}’s two husbands as they were",
        tags: { old: 1 },
        text: "Yes, my lord. I’d come to that myself, on the way here. I’m going to teach him how to mend the net. He’s been doing it wrongly, and it’s painful to watch.",
      },
    ],
  },
  "husband.choose.himself.then": {
    months: [4, 10],
    who: "wife",
    mood: "hurt",
    text: "{caller} is the ferryman now, my lord, and I expect that you’ve heard. My daughter fell in from the bank last week, and he was out of that boat before I’d finished screaming. I sat with her on one side, and {second} on the other, and he stood there dripping. I never told them who he is. Ought I to?",
    opts: [
      {
        t: "Yes. They should know who pulled her out.",
        did: "You told {wife} to tell her children about {caller}",
        tags: { truth: 2, kin: 1 },
        text: "Then I’ll do it on the boat, my lord, in the middle, where nobody can walk away until we’ve finished.",
      },
      {
        t: "Ask him what he’d like.",
        did: "You told {wife} to ask {caller} what he wanted",
        tags: { mercy: 2 },
        text: "Nobody has ever done that, my lord, have they? We’ve all asked each other, and we’ve asked you. I’ll go down and ask him now.",
      },
    ],
  },
  "husband.away.himself.0": {
    months: [2, 6],
    who: "caller",
    mood: "calm",
    text: "Your men found me at the second ferry, my lord, and they gave me a coat before they’d even told me what it was about. They said that {wife} had told you who I am. I made them say it twice. I don’t need the house, and I won’t trouble her. I only wanted to be somebody whom she’d known.",
  },
  "husband.away.himself.1": {
    months: [3, 8],
    who: "vizier",
    mood: "hurt",
    text: "A man has died at the second ferry, my lord. He told the people there that his name was {caller}, and that there wasn’t anybody to send word to. They’ve kept his things, in case that was wrong. There’s a belt and a pebble. I wondered whether you’d want {wife} to be told.",
    opts: [
      {
        t: "Tell her, and give him a tomb with his name on it.",
        cost: { gold: 1 },
        did: "You buried {caller} under his own name",
        tags: { kin: 2, truth: 1, gods: 1 },
        text: "I’ll go to her myself, my lord. I think that somebody should be there who doesn’t need to have it explained.",
      },
      {
        t: "Leave her in peace.",
        did: "You didn’t tell {wife} that {caller} had died",
        tags: { truth: -2, mercy: 1 },
        text: "Then I’ll have the things kept here, my lord. If she should ever come and ask, I’d like to have something to give her.",
      },
    ],
  },
  "husband.away.forgotten.0": {
    months: [3, 8],
    who: "caller",
    mood: "pleased",
    text: "I had a message on the road, my lord, and it was only three words long, “She remembered it.” I turned round. I’ve got work at the bakery at the end of her lane, and she comes in for bread because hers still burns. We talk about that one winter. {second} says that I may as well come in and sit down, since we’re letting the flies in.",
  },
  "husband.keep.any.0": {
    months: [3, 8],
    who: "wife",
    mood: "pleased",
    text: "You gave us our house back, my lord, and it took all of us to clean it. The man from {far} did the roof and {second} did the walls, and while they were up there they settled between them which of them was to do what. They told me about it afterwards. I’ve let them think that it was decided on the roof.",
  },

  // ---- The runaway
  "runaway.back.beaten.0": {
    months: [3, 8],
    who: "caller",
    mood: "hurt",
    text: "You took two of my people from me, my lord, and the rest walked out after them. I’ve been in that {place} by myself for a month. I dropped a jar last week, and I caught myself looking round to see who was going to hit me. I’m sixty years old. I’d like to ask {runner} something, if {he:runner}’d be willing to stand in the same room.",
    opts: [
      {
        t: "I’ll ask {him:runner}. It’s for {him:runner} to say.",
        did: "You let {runner} decide whether to see {caller}",
        tags: { mercy: 1, justice: 1 },
        text: "And if {he:runner} says no, then I’ll go home, my lord. I’ve burned the thing. I’d have liked {him:runner} to be told that, whatever {he:runner} says.",
      },
      {
        t: "No. You’ve been near {him:runner} for long enough.",
        did: "You kept {caller} away from {runner}",
        tags: { justice: 2, mercy: -1 },
        text: "Yes, my lord. I’d say the same if it were mine. I believe that I’ll sell the house, and that I won’t tell the buyer what the nail was for.",
      },
    ],
  },
  "runaway.back.beaten.1": {
    months: [1, 4],
    who: "medjay",
    mood: "angry",
    text: "All twelve of them went over the wall of that {place} last night, Pharaoh. {friend} was the first up the ladder, and {runner} was carried. {caller} wants them back by tomorrow. My men have found the tracks, and they’ve come to me, one at a time, to tell me that they can’t see any tracks. What are your orders?",
    opts: [
      {
        t: "I can’t see any tracks either.",
        did: "You let twelve people go free over a wall",
        tags: { mercy: 3, old: -1 },
        text: "Thank you, Pharaoh. There’s some bread missing from our post as well, about twelve loaves, and I can’t think where it went.",
      },
      {
        t: "Bring them all back.",
        did: "You had twelve people brought back to {caller}’s stick",
        tags: { mercy: -3, justice: -2, old: 1 },
        text: "I’ll do it, Pharaoh, because you’ve told me to. I’d ask you not to thank me for it when it’s done.",
      },
    ],
  },
  "runaway.back.stole.0": {
    months: [3, 9],
    who: "runner",
    mood: "calm",
    text: "{caller} told me that {he:caller}’d found the silver, my lord, and that it was over. I hadn’t eaten properly for weeks. {He:caller}’s moved it since then, and {he:caller} came and told me where. I asked {him:caller} why {he:caller} would do that. {He:caller} said that somebody ought to know, in case of fire.",
  },
  "runaway.back.saw.0": {
    months: [2, 6],
    who: "runner",
    mood: "calm",
    text: "They let me go in with them when they knocked on the door, my lord. {caller} looked at me, and I could see that {he:caller} had thought I was dead, and I think that {he:caller} was glad I wasn’t. I hadn’t expected that. The priests want me to count jars for them. They say that I’m good at noticing things.",
  },
  "runaway.here.any.then": {
    months: [4, 10],
    who: "runner",
    mood: "afraid",
    text: "There’s somebody in the wood store, my lord, and I’ve been taking them food. They came over your wall, and they won’t say why they ran. I know that I ought to have told the vizier. But I remembered what it’s like when somebody tells, so I thought that I’d tell you, because you were all right about it the last time.",
    opts: [
      {
        t: "Let them sleep, and we’ll ask them in the morning.",
        did: "You let somebody hide in your wood store",
        tags: { mercy: 2 },
        text: "I’ll say that it was you who said so, my lord, and they won’t believe me. I didn’t believe it either.",
      },
      {
        t: "Send for the Medjay. This isn’t a hiding place.",
        did: "You gave up somebody who’d hidden in your wood store",
        tags: { mercy: -2, old: 1 },
        text: "Then I’ll go and sit with them until they come, my lord. I’ve told them that nobody here would hurt them, and I’d like that part to be true.",
      },
    ],
  },
  "runaway.mine.any.0": {
    months: [2, 6],
    who: "runner",
    mood: "calm",
    text: "I’ve come home from the quarry, my lord. {caller} was standing in the road when I got there, and they’d all stopped work. I still cough, but it’s less. I wanted to see what you looked like, because I was too frightened to notice before. I’m not here to say anything else. I only wanted to have a look.",
  },
};
