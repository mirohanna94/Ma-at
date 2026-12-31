// What is said about the Medjay: how they treat people, what comes of it, and the school for scouts. Their chief's yearly
// business is in src/text/medjay.js. `{chief}` is his name, and `{city}`, `{foe}` and `{plotters}` are filled in by the scenes.

// ---- What the chief is told to do ----

export const WHICH_WAS_RIGHT = {
  open: "There’s something that I should have asked you before now, Pharaoh. In the hot months a man at Thebes took two ducks out of a widow’s yard, and one of my men caught him with the feathers still on his hands, and broke his arm. Another of my men says that he’d have made him pay for the ducks and walked him home. They’ve both asked me which of them was right. I told them that it isn’t for me to say how your law ought to feel to the people who live under it.",
  yours: {
    t: "What would you have done?",
    harsh:
      "I’d have broken it, Pharaoh. He’ll look at that arm whenever he walks past somebody’s ducks, and so will everybody who knows him. I’ve never met a thief who stopped because he’d been spoken to nicely.",
    gentle:
      "I’d have walked him home, Pharaoh, and I’d have looked in at the door when we got there. He has four children, and he can’t work with that arm until the harvest, so I know already whom I’ll be arresting this winter.",
    any: "I don’t know, Pharaoh, and that’s why I’ve brought it to you.",
  },
  hard: {
    t: "What happens if your men are hard on people?",
    text: "It gets quiet, and I’ll be proud of that for a year or so. Then I’ll begin to notice that nobody speaks to us. A woman who’s afraid of my men won’t come running when she sees a stranger on her neighbour’s roof. She’ll shut her door, and tell us in the morning that she was asleep.",
  },
  patient: {
    t: "And if they’re patient?",
    text: "Then people will tell us things, and the old women will bring them bread. But a thief knows a patient man when he sees one, Pharaoh, and he’ll tell his cousins. Somebody is going to lose ducks over it, and I don’t think that he’ll want to hear how polite my men were.",
  },
};

// The three orders. `again` is how it’s put when he has been told something else before.
export const ORDERS = {
  harsh: {
    t: "The one who broke his arm was right. I want people to be afraid of doing it.",
    again: "I want your men to be harder on people.",
    harsh:
      "Then I’ll tell them tonight, Pharaoh, and most of them will be glad to hear it. We’ll have the sticks cut before I go home. You’ll be able to leave a gold cup on a wall at Thebes by next summer, and find it there in the morning.",
    gentle:
      "I’ll tell them, Pharaoh, since it’s you who says it. I’d be lying if I said that I was looking forward to it. I’ve spent fifteen years teaching those men to keep their hands still, and I think that it’ll take them about a week to forget it.",
    guarded:
      "As you wish, Pharaoh. I’ll have to find the right moment to tell them. They’re very used to doing it the other way.",
  },
  kind: {
    t: "The other one was right. Nobody should have to be afraid of my Medjay.",
    again: "I want your men to be gentler with people.",
    gentle:
      "I’d hoped that you’d say so, Pharaoh, and I hadn’t expected it. I’ll go and see the man with the arm on my way home, and I’ll bring him something for the children. I can tell him that it was your idea.",
    harsh:
      "I’ll tell them, Pharaoh, and they’ll do it, because I’ll be standing behind them. But when a merchant comes to you to say that he’s been robbed twice in a month, I’d ask you to remember that I didn’t choose this.",
    guarded:
      "As you wish, Pharaoh. They’ll be as gentle as the people allow them to be. I’m sure that you won’t want to hear about every single case.",
  },
  own: {
    t: "You know your men, and you know the streets. Do as you think right.",
    again: "I’ve given you enough orders. Do as you think right.",
    any: "Then I’ll do it as I’ve always done it, Pharaoh, and I’ll answer for it. There aren’t many people who’d have left that to me. I hope that you’ll still be glad of it next year.",
  },
};

// ---- When he is sent for ----

export const SEND_FOR_HIM = {
  t: "Send for the chief of the Medjay.",
  sub: "He’ll be at court for the rest of the season",
  text: "He’s at Thebes, my lord, or somewhere in the sand behind it, but my messengers have always found him in the end. Usually it’s because he’s found them first. He’ll be in the outer court before you next sit down here.",
};

export const HE_COMES = {
  warm: "You sent word that I could speak to you, Pharaoh. I’ve been round the palace while I was waiting, and I hope that you don’t mind. There’s a loose bar on the kitchen window, and I’ve told the cook.",
  even: "I’m here, Pharaoh. My men can manage without me for a morning, or they’ll have to learn it.",
  cold: "You wanted me, Pharaoh. I’ll stand, if it’s the same to you. I’ve got men at home who are waiting to hear whether anybody here remembers them.",
};

// His answer when he’s asked how the streets are. What’s true comes first, and somebody guarded and harsh leaves out the second part.
export const HOW_ARE_THE_STREETS = {
  t: "How are the streets?",
  quiet:
    "They’re quiet, Pharaoh. The potters at Memphis leave their jars outside all night, and in the morning they’re still there. I’ve had men come to me and ask whether there was something else that they could be doing.",
  usual:
    "They’re much as they’ve always been. A goat goes missing, and somebody’s brother has it, and by the time that I’ve found out which brother, they’ve eaten it together. There’s nothing in that which ought to keep you awake.",
  thieves:
    "They’re bad, Pharaoh, and I won’t tell you otherwise. There are streets where the women go to the well four at a time. My men catch one thief and hear two others going over the wall behind them, and I think that some of them have stopped running from us.",
  afraid:
    " But I’ll tell you what I don’t like. When I walk down a street now, the children are called in. I had a dog follow me for half a morning last month, and I was so glad of the company that I gave it my lunch.",
  loved:
    " And people know our names. One of my men was married in the spring, and half of the street came, and he had to borrow cups from a man whom he’d arrested.",
  hides:
    " People have become very respectful, Pharaoh. They step off the path for us. I don’t think that you need to hear any more about it than that.",
};

export const WHAT_DO_PEOPLE_SAY = {
  t: "What do people tell your men?",
  nothing:
    "Nothing, Pharaoh. We knock, and they open the door as wide as a hand, and they’ve seen nobody and heard nothing. Last month there was a house on fire, and we asked the neighbour about it, and he said that he hadn’t noticed. He had soot on his face.",
  little:
    "They tell us about each other, for the most part. I know who waters his beer and who has let his mother’s tomb fall in. If there were something in it that you ought to hear, then I’d have come to you before you asked.",
  plot: "More than they mean to, Pharaoh. There’s a boy who sells onions outside the big houses, and he counts who goes in. He told my man that the same five people have been going in by the back door, after dark, and that not one of them carried a lamp. They belong to {plotters}. I can’t tell you what they talk about. But I’d have somebody look at them, if I were you, and I’d do it before the moon changes.",
};

export const GIVE_ORDERS = {
  t: "I have orders for your men.",
  text: "I’m listening, Pharaoh. I’ll say it to them tonight in the words that you use.",
  none: { t: "Not today. Let it be.", text: "As you like, Pharaoh. They’ll be glad to hear nothing, too." },
};

export const FEED_THEM = {
  t: "Take some grain home for your men.",
  text: "I’ll take it with me on the boat, Pharaoh, and I won’t say that it came from the stores. I’ll say that it came from you, because they’ll want to know that somebody thought of it without being asked.",
};

export const ANOTHER_CHIEF = {
  t: "I want your men to have another chief.",
  sure: "You’re sending me away, Pharaoh? ... I’ve no quarrel with it, because the staff was never mine. I’d only like to hear from you what I did, so that I can tell the one who comes after me not to do it.",
  because: {
    t: "What will your men think?",
    text: "They’ll think that it could be any of them next, Pharaoh, and they’ll be very careful for a while. They’ll choose the new one themselves, as they’ve always done. You won’t know what he’s like until he’s standing here, and nor will they.",
  },
  go: {
    t: "It’s time for somebody else. Go home and rest.",
    text: "Then I’ll go home, and I’ll sleep at night, and I don’t know what that’s like. I’ll leave my dog to whoever comes, because it won’t stop working only because I have.",
    note: "{chief} is no longer the chief of the Medjay. His men have chosen {next}.",
  },
  stay: { t: "No. Stay where you are.", text: "Then I’ll forget that you said it, Pharaoh, if I can." },
};

// ---- The school for scouts ----

export const SCHOOL = {
  t: "I want better scouts.",
  open: "I’ve got four old men at home who can look at a footprint and tell you whether its owner had eaten. They’re past walking all night, and when they die it’ll be gone, because nobody has ever written it down, and I don’t believe that it can be written down. Give me a yard with a wall round it and enough bread, Pharaoh, and they could teach it to twenty children. It would be years before they were any use to you.",
  learn: {
    t: "What would they learn?",
    text: "They’d learn to walk so that nobody knows they’ve been there, and to lie on a hill from morning until night without scratching. They’d learn what an army looks like from far away, which is only a sort of dirt in the sky. And they’d learn to come home and say what they saw, instead of what they think that you’d like to hear. That takes the longest.",
  },
  need: {
    t: "What would it do for Egypt?",
    text: "The men on the border see an enemy when they can already hear him. A good scout sees where he slept, five days further out. You’d have a season more to get ready, Pharaoh, and perhaps two. I can’t promise you that they’ll always look the right way.",
  },
  whom: "Then there’s only one more thing that I need from you, and it’s the hard one. Whose children do I take?",
  pupils: {
    desert: {
      t: "The children of the desert people. They can do half of it already.",
      sub: "They see the most",
      text: "They can, Pharaoh. I’ve seen a girl of six out there track a lizard. My men won’t like it, because they’ve spent their lives keeping an eye on those children’s fathers. And one day we’ll be asking them to watch their own uncles. But I’d choose them too.",
    },
    sons: {
      t: "Your own men’s sons.",
      sub: "Your Medjay will thank you for it",
      text: "They’ll kiss the ground when I tell them, Pharaoh. There isn’t one of them who hasn’t asked me what’s to become of his boy. Some of those boys couldn’t find their own feet in the dark, I’ll admit, but I don’t have to tell the fathers so today.",
    },
    thieves: {
      t: "The boys whom your men catch stealing.",
      sub: "Fewer thieves in the streets",
      text: "The thieves, Pharaoh? ... Well, they know how to be quiet, and they can all climb. I’ve one at home now who took the sandals off my feet while I was asleep. I’ll start with him. I only hope that I’ll still have a roof on the yard at the end of the year.",
    },
  },
  later: {
    t: "Not this year.",
    text: "They’re old men, Pharaoh, so don’t leave it for too long. But I’ll tell them that you listened to the end.",
  },
  building:
    "The walls are going up, Pharaoh. The old men sit in the shade and tell the bricklayers what they’re doing wrong. We’ll have children in it before the year is out.",
  grow: {
    t: "Make the scouts’ school larger.",
    2: "Then they could have a camp of their own out at the last well, Pharaoh, and take turns. At the moment they go out and look, and while they’re coming home to tell us about it, nobody’s looking.",
    3: "I never thought that I’d hear that. I’ll send the best of them out for a whole season at a time, with somebody at every well behind them to pass on the news. If a man in Kush so much as sharpens a spear, Pharaoh, you’ll know which hand he used.",
  },
  seen: {
    t: "What have your scouts seen?",
    march:
      "They’ve lain above {foe} for two nights, Pharaoh, and they agree about what they saw. {weighed} There’s one of them up there still.",
    grudge:
      "It’s quiet, Pharaoh, but it isn’t a good sort of quiet. They sat near a well where some of {foe} were watering their animals, and the talk was all about you. They haven’t forgotten what was done to them. Nobody was packing yet. I’d keep the walls mended.",
    quiet:
      "Goats, Pharaoh, and the people who belong to the goats, and a great deal of sky. One of them has drawn me every well between here and the sea, with a mark for whether the water’s sweet. I’ve hung it up over my bed.",
  },
};

export const SCHOOL_NOTES = {
  opened: "The scouts’ school across the river from Thebes has its first children.",
  grown: "The scouts’ school has grown, and its scouts go further out.",
  smaller: "There wasn’t enough grain for the scouts’ school, and some of the children were sent home.",
  shut: "There was no grain for the scouts’ school. The old Medjay locked the gate and went home.",
  begun: "A school for scouts is being built across the river from Thebes.",
};

// One of the first children of the school, months later.
export const PUPILS = {
  desert: {
    who: "Girl from the scouts’ school",
    open: "They said that I should tell you myself, Pharaoh. I was sent to the third well to see who comes there, and there were men with eleven oxen, and I know those oxen, because they come from the farms at Hermopolis. They’ve been stolen. And I know the men too. The one who was laughing is my uncle. He taught me how to find water.",
    ask: {
      t: "Did he see you?",
      text: "No. I was behind the stones, where he showed me to sit. He’d have been pleased with me, I think, if it hadn’t been him.",
    },
    fetch: {
      t: "You did right to tell me. My men will bring back the oxen, and your uncle with them.",
      text: "I knew that you’d have to. ... Can somebody else go and show them the way? I’ll draw it for them. I can draw it so that they can’t get lost.",
      deed: "You had a scout’s own uncle brought in for stealing oxen",
    },
    oxen: {
      t: "Go back and tell him that I want the oxen, and that I haven’t heard his name.",
      text: "He’ll bring them. He’ll be so ashamed that I found him, he’ll bring twelve. ... I didn’t think that you were allowed to do that.",
      deed: "You let a scout’s uncle bring back the oxen that he’d stolen",
    },
  },
  sons: {
    who: "Old Medjay who teaches the scouts",
    open: "I teach the boys to read the ground, Pharaoh, and I’ve been told to bring you this myself. One of them came home from the wells last month and reported forty men with spears. We sent people out, and they walked for six days, and there was nobody. When I asked him about it he cried, and said that he’d been afraid of the dark and hadn’t gone. He’d made it all up under a tree. He’s {chief}’s son.",
    ask: {
      t: "Does {chief} know?",
      text: "It was he who sent me here, Pharaoh. He said that he’d be too soft or too hard about it, and he couldn’t tell which. He’s sitting outside. I don’t think that he’s eaten.",
    },
    home: {
      t: "Send the boy home. I can’t use a scout who lies to me.",
      text: "That’s what I’d have said about anybody else’s son, Pharaoh. I’ll tell his father that you didn’t raise your voice.",
      deed: "You sent the chief’s own son home for a false report",
    },
    again: {
      t: "Take him out yourself, at night, until he isn’t afraid of it any more.",
      text: "I can do that. I was afraid of it myself, and nobody would believe it now. I’ll take him as far as the first well, and we’ll sit there and I’ll tell him what all the noises are. And after this he won’t ever dare to tell me anything that isn’t so.",
      deed: "You gave a frightened boy another chance to be a scout",
    },
  },
  thieves: {
    who: "Boy from the scouts’ school",
    open: "I’m to give you these back, and I’m to say that I’m sorry. They’re yours. It’s the gold cup from the room with the ducks on the wall, and somebody’s earring, and a pear. I came in over the kitchen roof last night. I wasn’t going to keep them! {chief} says that there are eleven guards on your house, and I told him that I could do it in one evening, and he said that I couldn’t.",
    ask: {
      t: "How did you get past them?",
      text: "There’s a bit when they all look at the gate, because the bread comes. And one of them sleeps standing up. I won’t say which. He’s got a nice face.",
    },
    show: {
      t: "Then walk round with my guards, and show them every place where you got in.",
      text: "All of them? ... There are six. Can I have the pear?",
      note: "A boy from the scouts’ school showed the palace guards how he’d got in, and they’ve closed every way that he used.",
    },
    punish: {
      t: "Nobody comes into my house at night and laughs about it. Ten strokes.",
      text: "But I brought it back. ... I’d thought that you’d be pleased. I thought that was what we were for.",
      deed: "You had a boy beaten who’d shown you how weak your guard was",
    },
  },
};

// ---- What hard men bring ----

export const THE_BOYS_HAND = {
  who: "Bread seller from Thebes",
  open: "I sell bread at Thebes, Pharaoh, and I’ve never been further than the next landing before. My son is eleven. A man in the market shouted that he’d taken a honey cake, and two of your Medjay held him against the wall and beat his hands with a stick until the man said that it was enough. That was before the new moon. He can’t close the right one. His father’s a carpenter, and he was going to be one too.",
  did: {
    t: "Had he taken it?",
    yes: "Yes, he had. He did it because his friends were watching. I’d have made him sweep that man’s floor until the flood, and I’d have boxed his ears as well. But I’d have stopped, Pharaoh. I’d have known when to stop.",
    no: "He told them that he hadn’t, and nobody asked him twice. The man from the market came to our door two days later. The cake had fallen down behind his sacks. He’d brought us a whole tray of them, and he couldn’t look at my son, and nor could I.",
  },
  chief: {
    t: "What did the chief of the Medjay say to you?",
    gentle:
      "He came to our house, and he sat on the floor, because we’ve only the one stool. He said that those were the orders now. Then he asked my son whether he’d show him what he’d been carving, and he stayed until it was dark.",
    any: "He said that there hasn’t been a thief in that market since. It’s true, there hasn’t. He said it quite kindly.",
  },
  help: {
    t: "My own doctor will look at his hand, and your family won’t go short.",
    sub: "Costs 3 grain",
    text: "I hadn’t come to ask for anything. I only wanted somebody to have been told about it. ... He’ll be frightened of the palace, Pharaoh. Could the doctor come without a stick? Some of them carry one, to walk with.",
    deed: "You looked after a boy whose hand your Medjay had broken",
  },
  men: {
    t: "The two who did it will answer for it, in front of the market.",
    text: "In front of everybody? They won’t have expected that. ... I don’t want their hands broken. I should like them to have to say his name.",
    deed: "You made two Medjay answer for what they’d done to a boy",
  },
  stop: {
    t: "Then my order was wrong, and it ends today.",
    text: "You’d change it because of us? ... I’ll tell them at home, but I don’t know that they’ll believe me. I’ll say that you said it standing up.",
    deed: "You took back a hard order because of a boy’s hand",
  },
  quiet: {
    t: "There’s no more stealing in that market. That’s what I asked for.",
    text: "Yes, Pharaoh. ... I’ll tell my husband that it was what you asked for.",
    deed: "You sent away a mother whose son your Medjay had crippled",
  },
};

export const THE_BOY_LATER = {
  help: "You’ll remember my son, Pharaoh, the one with the hand. Your doctor made him squeeze a lump of river clay every morning, and he hated it, and he can hold a cup now. He’ll never hold a chisel in that one. So he’s learned to do it with the other. He’s made you this, and I’m to tell you that it’s a duck.",
  helpEnd: "I can see that it’s a duck. Tell him that I’ll keep it.",
  helpNote: "There’s a small wooden duck on the table in the palace, made by a boy with his left hand.",
  men: "I thought that I should tell you what’s come of it, Pharaoh. Those two said the boy’s name in front of the whole market, as you ordered, and one of them wept. Since then my men stop and think before they lift a stick. That’s a good thing. But there was a fight at the harbour last week, and they stopped and thought about that as well, and somebody lost an eye.",
  menAsk: {
    t: "Do they blame me for it?",
    text: "Some of them do. They say that you gave the order and they carried the shame for it. The older ones say that it was about time.",
  },
  menEnd: {
    t: "I’d rather that they thought too long than not at all.",
    text: "I’ll tell them that you said that, Pharaoh. It’s something that they can hold on to.",
  },
  menBack: {
    t: "They’re to stop fights. That isn’t what I punished.",
    text: "No, Pharaoh. I’ll try to make them see where the one ends and the other begins. I’m not always sure of it myself.",
  },
};

// Nobody saw anything.
export const NOBODY_SAW = {
  open: "Somebody has been carrying grain out of the store at {city}, my lord, for four nights running, and it was a good deal of grain. There are eleven families who live in that street, and the door squeaks. We’ve asked every one of them. They all say that they were asleep. One old man told us so before we’d said what it was about.",
  why: {
    t: "Why would they keep that to themselves?",
    text: "I sat down with the old man afterwards, my lord, without any Medjay in the room. He told me that his neighbour went to them last year, to say that he’d seen a stolen goat, and that they kept him for three days, because they wanted to be sure that it wasn’t he who’d stolen it. He said that nobody in that street has seen a goat since.",
  },
  promise: {
    t: "Tell them that nobody who speaks will be touched, and that it’s my word.",
    text: "I’ll go there myself, my lord, and I’ll leave the Medjay at the harbour. It won’t bring back this grain. But it’s possible that next time somebody will wake up when the door squeaks.",
    deed: "You promised people that they could speak to the Medjay without being hurt",
  },
  press: {
    t: "Have them questioned again, one at a time, until somebody remembers.",
    text: "Somebody did remember, my lord, on the second day. We have half of the grain back, and a man who says that he took it. I’m fairly sure that he did. They’d stopped asking anybody else by then, so I can’t be quite sure.",
    deed: "You had a whole street questioned until somebody confessed",
  },
  leave: {
    t: "Mend the door, and leave them alone.",
    text: "It’ll be done, my lord. I’ve asked for it to go on squeaking.",
  },
};

// ---- What patient men bring ----

export const THREE_TIMES = {
  who: "Oil seller from Memphis",
  open: "I sell oil at Memphis, Pharaoh, and there’s a man called {thief} who has robbed me three times since the flood. I’m not guessing. Your Medjay have caught him every time. The first time they talked to him about it. The second time they talked to him for longer. The third time he was tired, so they helped him to carry the jar back, and then they walked him home so that he wouldn’t fall in the canal.",
  why: {
    t: "Did anybody ask him why he does it?",
    hungry:
      "They told me, because they’ve been in his house. He was a ferryman, and his back went, and there are five of them in one room. I know. My wife has started sending them bread. I’m not made of stone, Pharaoh, but I’m not made of oil either.",
    dice: "He plays dice, down behind the boatyard. He told them that he’d a sick mother, and they believed him, and one of them brought her some figs. I know his mother. She’s been dead since your father’s time. I went to the burial.",
  },
  hard: {
    t: "A year in the quarry will cure him of it.",
    text: "A year? ... Well, I came here to ask for something to be done, so I can’t complain that something’s been done. I expect that my wife will go on taking them the bread.",
    deed: "You sent a thief to the quarry whom the Medjay had let go three times",
  },
  work: {
    t: "Take him on. He can guard your oil at night, and I’ll pay his bread for a year.",
    sub: "Costs 2 grain",
    text: "You want me to give him the key? ... I suppose that he does know how people get in. My neighbours will talk about this until I die, Pharaoh. I’ll do it, but I’m going to count the jars.",
    deed: "You gave a thief the job of guarding what he’d stolen",
  },
  chief: {
    t: "The Medjay have been too soft. I’ll have them told so.",
    text: "I wouldn’t want them to be brutes about it. They’re nice lads. One of them mended my shutter. ... But if they could only be a little less nice to him than they are to me, that’d be a beginning.",
    deed: "You told the Medjay to be harder on thieves",
  },
};

export const THREE_TIMES_LATER = {
  hungry:
    "You’ll remember that you had me give a thief the key to my store, Pharaoh. I counted the jars every morning for two months, and one morning there was one too many. He’d found it floating by the quay and thought that it must be ours. I’ve stopped counting. His eldest girl is minding the shop today, so that I could come and tell you.",
  hungryEnd: "I’m glad that you came. Give her something from me.",
  hungryNote: "In Memphis they tell each other about the thief who was given the key.",
  dice: "You’ll remember that you had me give a thief the key to my store, Pharaoh. I went down this morning, and there was the key, hung up neatly on its nail, and that was all that there was. He’s taken nineteen jars, and my handcart to take them away on. Your Medjay are very upset. One of them had been teaching him to read.",
  diceFind: {
    t: "They can stop being upset, and find him.",
    text: "They’ve gone after him already, and I saw their faces, Pharaoh. I don’t think that they’ll be walking him home this time.",
  },
  dicePay: {
    t: "It was my idea, so I’ll pay for the oil.",
    sub: "Costs 3 grain",
    text: "I hadn’t expected that. ... I’ll tell you something, Pharaoh. I’d got used to him. He did a very good impression of my brother.",
    deed: "You paid for the oil when a thief whom you’d trusted ran off with it",
  },
};

// Somebody trusts them enough to say it.
export const SHE_HEARD = {
  who: "Washerwoman",
  open: "I wash linen for the big houses, Pharaoh, and I’d never have come here by myself. But there’s a Medjay on our corner who carries my basket up the steps every day, and I told him what I’d heard, and he said that you’d want to know it. I was hanging up sheets, and there were two men on the other side of them. One said that the night had been chosen. The other asked who was going to open the door. I know the marks on their linen. They belong to {plotters}.",
  sure: {
    t: "Could you have misheard them?",
    text: "I’ve thought about that all the way here. I’d like to have misheard them. But then one of them said that they’d better not talk outside, and I heard them go in, and nobody says that about a birthday.",
  },
  why: {
    t: "Weren’t you afraid to tell anybody?",
    text: "I’d have been afraid to tell most people. He’s different. He knows the names of all my children, and when he asks how they are he waits to hear it. If it had been the ones whom we used to have, I’d have picked up my basket and gone home.",
  },
  safe: {
    t: "You and your children will stay here in the palace until this is over.",
    text: "Here? ... I’ve got four sheets that belong to them, still wet. Should I iron them first? No. No, I suppose not.",
    deed: "You took in a washerwoman who’d warned you",
  },
  thank: {
    t: "Go home as if nothing had happened. I won’t forget it.",
    text: "I can do that. I’ll hang the rest of it out tomorrow, and I’ll sing, because I always do. I hope that they can’t hear in my voice that I know.",
  },
};

// ---- What people notice ----

export const STREET_NOTES = {
  afraid: "People step off the path now when the Medjay come, and call their children in.",
  easier: "The children run after the Medjay again and ask to hold their spears.",
  quiet: "The streets are so quiet that people leave their doors open at night.",
  thieves: "People have begun to put a second bar on their doors, because there are so many thieves about.",
  grain: [
    "Thieves got into the store at {city} at night and went off with the grain.",
    "A grain boat was tied up at {city} for one night, and in the morning it was lighter.",
    "Somebody dug through the back wall of the store at {city}. They’d swept up afterwards.",
  ],
  gold: [
    "Gold that was on its way from {city} never arrived. The donkeys came in without it.",
    "Somebody robbed the tax collector at {city} in the middle of the market, and nobody could say who it was.",
  ],
};

// ---- An enemy, seen by a scout from the school ----

export const SCOUT = "Scout from the school at Thebes";
export const SCOUT_SAYS = {
  warning: {
    2: "I’m one of the scouts from the school, my lord, and I’ve run since yesterday morning. Five days beyond the last well, near {road}, I found ground where a great many people had slept, and I stayed there and read it until I was sure. {Foe} are moving, and they’re coming to {city}. My friend is lying on a hill above them now. With all that they’re carrying, they’ll need the rest of this season and most of the next.",
    3: "I’m one of the scouts from the school, my lord. The news has come along the wells from one of us to the next, and I’m only the last of them, but I’ve got it word for word. {Foe} are gathering, far out, further than anybody used to look. They’re still filling their water skins. They mean to come to {city}, and they won’t be there for more than two whole seasons.",
  },
  howMany:
    "One of us counted the places where they’d slept, my lord, and the other counted their fires, and we didn’t tell each other until we’d both finished, because that’s how we’re taught. It came to the same. {weighed}",
  talk: "I’ll take that back to them, my lord. I’ll walk up in the middle of the day with a green branch, making as much noise as I can. We were never taught to do that, so I’ll have to practise it on the way.",
  fight:
    "I’ll tell him before I sleep, my lord. And I can draw him the ground that they’ll have to come over, with every stone on it that’s big enough to hide a man.",
  hide: "Nobody will hear it from me, my lord. But there are six of us along the wells who know it, and the well keepers can see from our faces that there’s something. I’d ask you not to leave it for too long.",
};
