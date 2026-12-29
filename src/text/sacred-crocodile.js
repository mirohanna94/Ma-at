// The crocodile who lives in the god's lake. He has stopped eating, one of his gold bracelets is gone, and people say that
// the god has turned away from the pharaoh. What really happened is one of four things:
//
//   tight     he outgrew the bracelet, and the woman who feeds him took it off because it was cutting into his leg
//   copper    the priest sold the gold ones and put gilded copper on him, and it has made him ill
//   another   the old crocodile died, and the temple put a young one in the lake and told nobody
//   cold      nothing is wrong. Crocodiles don't eat when the water's cold, and the bracelet is somewhere in the mud
//
// {town} is the town's name, and {keeper} the woman who feeds him.

export const ROLES = { priest: "Speaks for Sobek, at {town}", keeper: "Feeds the crocodile, at {town}" };

export const OPENING =
  "I’ve come from {town}, Pharaoh, about the one who lives in the god’s lake. He hasn’t eaten for nineteen days. He looks at the cakes and shuts his eyes. On the morning that it began, the gold bracelet was gone from his left front foot. They’re saying in the town that the god is angry, and that it isn’t with them. I’ve brought {keeper}, who feeds him. Nobody else can get near enough to take it.";

export const ASK_KEEPER = {
  t: "What have you got to say, {keeper}?",
  brave: {
    tight:
      "That I’ve fed him for twenty-two years, Pharaoh, since he was as long as my arm, and that he’s a good deal longer now. I’d never sell anything of his. You may turn out my house, if you like. But you might also ask how often anybody but me has looked at his feet.",
    copper:
      "That I didn’t take it, Pharaoh, and that I’d like somebody to look at the other one. It was heavy when I first washed it. I’ve told him so, and he said that I must be getting stronger. I’m fifty-one.",
    another:
      "I’ll say whatever I’m told to, Pharaoh, and I’ve been told to say that he’s not himself. I think that’s about as near to it as I can come, with the priest standing there.",
    cold: "That he does this, Pharaoh. He did it last year, and the year before that, and then it got warm and he ate a whole goose with the string on. But there’s a new priest now, and he’s never seen it, and he won’t be told by somebody with fish on her hands.",
  },
  timid: {
    tight:
      "I haven’t sold it, my lord. I haven’t. I know how it looks. I’d only ask you to be gentle with him when they put the new one on, because that foot’s sore. I mean that it might be sore. I don’t know why I said it.",
    copper:
      "I wash them every morning, my lord, the bracelets, with a cloth. The cloth used to come away clean. I don’t know what I’m trying to tell you. I only thought that somebody ought to hear about the cloth.",
    another:
      "Please don’t ask me about him, my lord. I used to call him from the step, and he’d come. I’ve been calling for nineteen days.",
    cold: "I don’t like to say anything against the priest, my lord. But my mother fed him before I did, and every winter she used to take her holiday, and I never knew her to come home early.",
  },
};

export const ASK_PRIEST = {
  t: "Who says that the god is angry with me?",
  text: "Nobody says it to me, Pharaoh. They stop talking when I come round the corner, and that’s how I know. A woman asked me whether it was true that he’d shut his eyes on the day that your name was read out. It isn’t true. He shuts them every day.",
  more: "Who else goes near him?",
  told: {
    tight: "I do, on feast days, but I stand at the tail end. {keeper} is the only one who touches his feet.",
    copper:
      "Only the two of us, Pharaoh. She washes him, and I have charge of the gold. I count it at every new moon. I counted it myself this time, too, so I can tell you that there’s no need for anybody else to.",
    another:
      "Nobody, Pharaoh, just at present. I’ve had a mat hung along that side of the lake, so that he won’t be stared at. The children used to come and call him Grandfather. I’ve asked them to stop until he’s feeling more like himself.",
    cold: "The children do, Pharaoh, I’m sorry to say. They lie on the wall and call him Grandfather. But I’ve only been there since the harvest, so I couldn’t tell you what’s usual.",
  },
};

export const LOOK = {
  t: "Show me the bracelet that he’s still got.",
  text: {
    tight:
      "I took it off him this morning, Pharaoh, while he was asleep, and it needed four men and a good deal of grease. You can see how it’s been hammered thinner, there, to make it longer. That was done in my teacher’s time, and I believe that it had been done once before.",
    copper:
      "It’s here, Pharaoh, although I’d rather you didn’t handle it. It’s very old gold, and old gold does sometimes go a little green on the inside, where it’s been against the skin.",
    another:
      "Here it is, Pharaoh. It went round his foot as this one goes round my knee, and you could put two fingers in as well. He must have lost some weight, I suppose, with not eating. It does fall off him now if he turns over quickly.",
    cold: "Here it is, Pharaoh. It’s scratched all over, because he drags himself up and down on the gravel, and there’s always some mud in the hinge. {keeper} says that the pin works loose. It’s a very simple sort of pin.",
  },
};

export const FIRST = {
  doctor: "My doctor will go and look at him.",
  doctorGoes:
    "At his teeth, Pharaoh? I only want to be sure that the doctor knows who it is that he’ll be visiting. Then we’ll go home and get the lake ready, and I’ll tell everybody that it was you who sent him.",
  spy: "Senu will send somebody to listen in the town.",
  spyGoes:
    "I’m sure that he’ll be welcome, Pharaoh. I’ll have a bed made up for him. Oh, I see. You mean that I’m not to know who he is.",
  blame: "{keeper} is to go to the quarry.",
  blamed:
    "I thought that you’d ask me one more question. No, it’s all right. Somebody has to rub his head before he’ll open his mouth, will you tell them that? Above the eyes, and not too fast.",
  gold: "I’ll give him a new bracelet.",
  given:
    "Of real gold, Pharaoh, and from your own hand? Then they’ll have to find something else to say about you at the well. I’ll read your name out to him when we put it on, and I’ll wait until his eyes are open.",
};

// What your man found, and what you can do about it. `then` is what you're told, and who by.
export const FOUND = {
  tight: {
    doctor:
      "I’ve been up to my elbows in a god, Pharaoh, and I’ve still got both of them. There’s a wound all the way round his left foot, as if he’d been tied with wire. It’s old, and it’s healing, because somebody’s been putting honey and grease on it every night. The bracelet had grown into him. She took it off. She has it under her bed, and she’s been too frightened to tell anybody, and he isn’t eating because it still hurts.",
    spy: "A man of mine sat with the goldsmith at {town} for two evenings, Pharaoh, and on the second the goldsmith began to cry. She’d brought him the bracelet and asked if he could make it wider. It had been cutting into the creature’s leg. He said that he couldn’t touch the god’s gold without the priest, and then he couldn’t tell the priest that he’d been asked. It’s been under her bed ever since.",
    opts: [
      {
        t: "She did right. Have it made wider, and thank her for it.",
        cost: { gold: 1 },
        text: "They cut a piece of new gold into it, Pharaoh, and she held his head while they put it on. The priest thanked her in front of everybody. He did it rather quietly, so an old man at the back shouted at him to do it again.",
        mood: "pleased",
        deed: ["You thanked the woman who took the god’s gold off him", { mercy: 2, truth: 1 }],
        later: "thanked",
      },
      {
        t: "Then he won’t wear any more gold. He’s a crocodile.",
        text: "I told them, Pharaoh. The priest said that he’d have to think about what a god is, if he isn’t wearing anything. She said that he’d been one before we ever gave him a bracelet. I left them talking about it, and he had a pen out.",
        deed: ["You took the gold off the god’s crocodile", { mercy: 2, gods: -1 }],
        later: "bare",
      },
      {
        t: "She should have told them. She can go on feeding him, but not alone.",
        text: "She asked me to say that it was fair, Pharaoh. They’ve given her a boy to teach. He’s nine and he’s not afraid of anything, and she told me that this is what she’ll have to teach him first.",
        deed: ["You kept the woman who feeds the crocodile", { justice: 1 }],
        later: "boy",
      },
    ],
  },
  copper: {
    doctor:
      "He’s being poisoned, Pharaoh, although I don’t think that anybody meant to. There’s a green sore under that bracelet, and he’s been licking it, if that’s what they do. It isn’t gold. It’s copper, with gold on it as thin as the skin on milk. The one that was lost had begun to show it, so I expect that somebody took it off him in a hurry. And the priest is the one who has charge of the gold.",
    spy: "There’s a new roof on the temple store at {town}, Pharaoh, and nobody can tell me who paid for it. A trader at the harbour can. He bought two gold bracelets last spring from a man with a shaved head, and they were as big as dog collars, so he remembers them. The ones on the crocodile are copper with a wash of gold. The priest did it, and then one of them turned green, and he needed a thief.",
    opts: [
      {
        t: "He’s not to be a priest any more. She’ll keep the gold as well as the crocodile.",
        text: "He took off the sash himself, Pharaoh, and folded it. He said that the rain had been coming in on the grain, and that he’d written three letters about it, and that the crocodile had never seemed to mind about the gold. I looked for the letters when I got home, and we do have them. There are three.",
        mood: "hurt",
        deed: ["You sent away a priest who sold the god’s gold", { justice: 2, truth: 1 }],
        later: "letters",
      },
      {
        t: "The roof can stay. He’ll earn the gold back, and he’ll do it by feeding the crocodile.",
        text: "He turned very white, Pharaoh. She’s told him that it’s quite safe as long as he doesn’t smell of fear, and he asked her how one goes about that, and she said that nobody’s ever come back to tell her.",
        mood: "pleased",
        deed: ["You made the priest feed the crocodile himself", { justice: 1, mercy: 1 }],
        later: "fed",
      },
      {
        t: "Nobody else is to know. But from now on he tells me whatever he hears.",
        text: "He understood that very quickly, Pharaoh. The crocodile will get real gold, and say nothing, and so will the priest, except to me. I asked him what I should tell {keeper}. He said that she already knew, and that this was the part that he couldn’t sleep for.",
        deed: ["You kept a priest’s secret, for a price", { truth: -2, gods: -1 }],
        later: "price",
      },
    ],
  },
  another: {
    doctor:
      "I’ve looked in his mouth, Pharaoh, and I don’t want to do it twice. They told me that he’s been in that lake since the priest’s grandfather was a boy. This one’s ten years old, or twelve, and he’s hardly worn his teeth. The old one died in his sleep. They put a young one from the river in his place the same night, and he doesn’t know what a cake is.",
    spy: "Nobody at {town} would say anything to my man, Pharaoh, so he went and looked at the ground. Nine men had carried something very heavy out of the back gate, and they’d stopped twice to rest. There’s a new grave behind the temple as long as a boat. The old crocodile died twenty days ago. They wrapped him in good linen and they all wept, and then they went and caught another, and told nobody.",
    opts: [
      {
        t: "Tell the town, and let them bury the old one properly.",
        text: "They came from three villages, Pharaoh. The children walked in front, because he’d been theirs, and somebody had baked the cakes that he liked. At the end they turned round and called the new one Grandfather, to see what would happen. He went under. But the priest says that he came up again to look.",
        mood: "pleased",
        deed: ["You gave the god’s crocodile a funeral", { truth: 2, gods: 2 }],
        later: "funeral",
      },
      {
        t: "Say nothing. The god has moved house, and that’s all.",
        text: "That’s how the priest put it as well, Pharaoh, nearly word for word. They’ve given the young one a bracelet that fits, and {keeper} is teaching him about cakes. She asked me who was going to be told that the old one was dead. I said that she had been.",
        deed: ["You kept quiet about the god’s crocodile", { truth: -1, gods: 1 }],
        later: "quiet",
      },
      {
        t: "Let the young one go back to the river. The lake can stay empty until the god fills it.",
        text: "He was gone before the gate was properly open, Pharaoh, and he had one of the ropes with him. The priest sits beside the empty lake now. He says that it’s very peaceful, and he says it several times a day.",
        deed: ["You let the god’s lake stand empty", { mercy: 1, truth: 1 }],
        later: "empty",
      },
    ],
  },
  cold: {
    doctor:
      "I’ve never been paid so much to say this, Pharaoh, but he’s cold. I put my hand on him at sunrise, and he was like a jar that’s stood out all night. They don’t eat when the water’s cold. They can’t. She’s been telling the priest so since it began. And I found the bracelet, because I stood on it. It was in the mud beside the step, with the pin still in it.",
    spy: "I had their book brought to me, Pharaoh, and I read it, since nobody there seems to have done it. It’s written down every winter for forty years. “He does not eat.” Then in the spring it says, “He eats.” The priest came at harvest and he never turned back that far. And the boys at {town} have the bracelet. They found it in the mud, and they’ve been taking turns to wear it on their heads, and they were afraid to say so.",
    opts: [
      {
        t: "Then tell them all that he’s cold.",
        text: "It was read out at the well, Pharaoh, and there was a silence, and then somebody said, “Well, so am I.” I don’t think that anybody will talk about the god’s anger before the spring. The priest has asked {keeper} what else he ought to know, and she’s making him a list.",
        mood: "pleased",
        deed: ["You told {town} that the god’s crocodile was only cold", { truth: 2 }],
        later: "warm",
      },
      {
        t: "Say that I’ve prayed for him, and that he’ll eat in the spring.",
        text: "They cheered when they heard it, Pharaoh. The priest cheered as well, I’m sorry to say, because he believes it. {keeper} looked at me for some time. She didn’t say a word, but she’s the one with the book.",
        deed: ["You promised that the god’s crocodile would eat in the spring", { gods: 1, truth: -2 }],
        folk: 4,
        later: "promise",
      },
      {
        t: "Build him a wall against the north wind.",
        cost: { stone: 2 },
        text: "It’s a good wall, Pharaoh, and it catches the sun all day. He found it before the masons had put their tools away, and now they can’t get them back. He still doesn’t eat. But he lies there with his mouth open, and she says that this is him being pleased.",
        mood: "pleased",
        deed: ["You built the god’s crocodile a wall against the wind", { gods: 2, mercy: 1 }],
        later: "wall",
      },
    ],
  },
};

// Months after you punished {keeper} without finding out. The priest or somebody else tells you what was true.
export const WRONG = {
  tight:
    "They emptied {keeper}’s house for the new woman, Pharaoh, and the bracelet was under the bed. There was a pot of honey beside it, and some cloth with blood on it. It wasn’t hers. It had grown into his foot, and she’d been sitting up with him at night. He’s healed now. He won’t come to the step for anybody, and I’ve been rubbing his head as she told us to, and I believe that I’m doing it too fast.",
  copper:
    "I can’t sleep, Pharaoh, and so I’ve come. {keeper} never touched it. I sold the gold to mend a roof, and I put copper on him, and when it turned green I threw one in the lake and let you think that it was her. I told myself that you’d find it out. You’re the pharaoh. I thought that you’d ask somebody.",
  another:
    "There’s something that you ought to have been told, Pharaoh, when you sent {keeper} away. The old one had died. We’d put a young one in his place, and she wanted us to say so, and I said that it would frighten people. The young one eats very well now. The children have found out, because he won’t answer to Grandfather. They’ve asked me where he is, and then they asked me where she is.",
  cold: "He ate this morning, Pharaoh, on the first warm day. He ate everything, and then he ate the basket. {keeper}’s sister was standing there, and she told me that he does it every spring, and that it’s in the book. So I read the book. And when they cleaned the lake they found his bracelet, in the mud beside the step, exactly where she used to sit.",
};
export const WRONG_ANSWERS = {
  back: "Bring her home, and I’ll say in front of the town that I was wrong.",
  came: "I came by the quarry road, Pharaoh, so she’s outside. I didn’t like to say so until I’d heard what you’d answer. She doesn’t want anything from you. She’d like to know if anybody has been cutting up the goose, because he can’t manage the bones.",
  quiet: "Let her come home, but say nothing about it.",
  quietCame: "Yes, Pharaoh. They’ll see her walking in at the gate, so I expect that they’ll say it for us.",
  leave: "The pharaoh has already judged it.",
  left: "Then I’ll go back and tell him, Pharaoh. I mean the one in the lake. I find that he’s the only one that I can say it to.",
};

// Months after you gave gold and asked nothing.
export const GOLD_LATER = {
  tight:
    "We put your bracelet on him, Pharaoh, on the other foot, because {keeper} stood in front of the sore one and wouldn’t move. So then it all came out. The old one had been cutting into him, and she’d taken it off. Yours has a hinge that lets out as he grows. She asked the goldsmith for it, and she used your name, and I hope that you don’t mind.",
  copper:
    "Your bracelet is the only real gold that he’s wearing, Pharaoh. I found that out when I put it beside the other. Mine floats, very nearly. I say “mine” because it was I who sold the old ones, for the sake of a roof, and I let you think it might be her. You gave us gold and never asked a question, and I’ve found that harder to bear than if you had.",
  another:
    "He’s eating, Pharaoh, and he wears your bracelet, and it fits him because we measured this one. The old one died on the night before it began. We ought to have told you, but you’d been so generous, and it seemed a poor moment. The children worked it out by themselves. They call this one Grandson.",
  cold: "He’s eating again, Pharaoh, now that it’s warm, and he has three bracelets. The old one was in the mud all the time. Everybody at {town} says that it was your gold that cured him. {keeper} says that it was the sun. But she says it kindly, and she puts yours on him first.",
};

// Months after you found out and decided.
export const LATER = {
  thanked: {
    who: "keeper",
    text: "They told me that I could come and tell you myself, Pharaoh. He’s well. He comes when I call, and he puts the foot up on the step without being asked, so that I can see it. I’ve been given a stool to sit on at the lake, with a back to it. Twenty-two years I’ve knelt there. I keep forgetting it’s mine, and I sweep round it.",
  },
  bare: {
    who: "priest",
    text: "I said that people wouldn’t come to look at a crocodile with nothing on, Pharaoh, and I was wrong. They come in the evening, when it’s cooler. They used to look at the gold and say what it must have cost. Now they look at him. It’s much quieter. I’ve had to write a new prayer, because the old one was mostly about the bracelets.",
  },
  boy: {
    who: "keeper",
    text: "It’s about the boy that you gave me to teach, Pharaoh. I wanted to complain of him, but I’ve walked a long way and I’ve been thinking, and I can’t remember what it was. He sings to him. I never thought of singing. Now he won’t open his mouth for me until I’ve done the second verse, and I’m not a singer.",
  },
  letters: {
    who: "keeper",
    text: "I’ve got the keys now, Pharaoh, and I thought that I’d be glad. The man that you sent away mended that roof very well. I stood under it last night, in the rain, and there wasn’t a drop on the grain. He’s keeping bees across the river. I went over with some goose, and he asked me how the foot was, and I don’t know why I should tell you that, except that somebody should have answered his letters.",
    ask: "Take him bread from me, and tell him that I’ve read them now.",
    reply:
      "All three? Then I’ll go tomorrow. I don’t think that he’ll say anything, Pharaoh. He’ll go and do something to the bees.",
  },
  fed: {
    who: "priest",
    text: "I’ve fed him every day since you ordered it, Pharaoh, and I have all my fingers. I was so frightened for the first month that I couldn’t remember the prayer, so I told him about my day instead. I’ve paid back half of the gold. When the other half’s paid I’ll be free to stop, and {keeper} has asked me why I’ve started paying more slowly.",
  },
  price: {
    who: "eyes",
    text: "That priest at {town} sends me a letter every month, Pharaoh, as he promised. They were useful to begin with. Now he tells me who has been unkind to whom, and what he dreamed. In this one he says that {keeper} has stopped washing the bracelets while he’s in the room. She waits until he’s gone out. He’s asked me whether that’s the sort of thing that you wanted to know.",
    ask: "Let him off. I’ve had what I paid for.",
    reply:
      "I’ll write and tell him so, Pharaoh. I expect that he’ll go on sending them. I don’t think that he’s got anybody else.",
  },
  funeral: {
    who: "keeper",
    text: "He comes when I call him now, Pharaoh, the young one. It took until last week. I’d been calling him by the old name and he wouldn’t have it, and then I sneezed, and he came right up on the step. So that’s his name. The priest writes it down as something longer. I still take a cake round to the back on feast days, and it’s always gone in the morning, and I don’t ask who’s had it.",
  },
  quiet: {
    who: "priest",
    text: "Nobody has ever said anything to us, Pharaoh. The new one eats, and he wears his gold, and people bring their children. But somebody’s been putting flowers behind the temple, on the bare ground there, every feast day, and not always the same person. I believe that they all know. I think that they’ve decided not to tell us, in case it upsets us.",
  },
  empty: {
    who: "priest",
    text: "I sat beside that lake for five months, Pharaoh, with nothing in it but the sky. I’d begun to think that you’d done it to teach me something. Then on the morning after the new moon there was a crocodile in it. He’d come up the ditch from the river by himself. He had a rope round his neck, and I knew the rope. {keeper} said, “Well, sit down then,” and she went to see about a cake.",
  },
  warm: {
    who: "keeper",
    text: "He ate, Pharaoh. I thought that you’d like to know the day, so I had it written in the book, and there’s a line underneath that says the pharaoh asked about it. That’s never been in there before. The priest has read the whole book now. He’s found out that in my mother’s time they had one who’d only eat if somebody was playing a drum, and he came and woke me up to tell me.",
  },
  promise: {
    who: "folk",
    text: "I’m from {town}, Pharaoh, and we all want to thank you, because he ate on the very first warm day, just as you’d promised. So now they’ve sent me with a few other things. There’s a cow that won’t stand up, and my aunt’s hip, and there’s a well. They thought that you could do them all at the same time.",
    ask: "I didn’t cure him. He eats every spring.",
    reply:
      "That’s what {keeper} said, and we were all rather sharp with her. Then I’d better go and tell her so. Could you do the hip at least, Pharaoh? She’s come with me. She’s sitting on your wall.",
    other: "I’ll pray for them.",
    otherReply:
      "I’ll tell them that, Pharaoh. They’ll be so pleased. They’ve begun a list, and I should say that we haven’t got to the end of our street yet.",
  },
  wall: {
    who: "priest",
    text: "It’s about the wall that you built for him, Pharaoh. The old people have found that it’s the warmest place in the town. They sit along the top of it from the morning until the afternoon, and he lies along the bottom, and nobody’s moved for most of the winter. I came to ask whether I ought to stop it. But I sat down with them for a moment, to see, and I’m afraid that was nine days ago.",
  },
};
