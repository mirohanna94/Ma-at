// Words for papyrus: the crews who make it, the scribes who use it, and what goes missing when there isn't any.
export const PAPYRUS_NOTES = {
  made: "{city} has made {made} papyrus. It’s on its way to the palace by boat.",
  good: "The crew of {city} has made papyrus for long enough to be good at it. The sheets are smooth now, and there are more of them.",
  best: "{city} has become known for its papyrus. Scribes in other cities have begun to ask for it by name.",
  sold: "The palace had more papyrus than its scribes could use, so the temples bought {spare} of it for their schoolboys. It brought in {gold} gold.",
  soldAbroad:
    "The palace had more papyrus than its scribes could use, so {spare} papyrus went abroad on a ship from Byblos. It brought in {gold} gold.",
  counting:
    "There’s papyrus again, and your scribes are back at the doors of the stores, writing everything down.",
  nothingGone: "Your scribes have counted the stores again, and hardly anything was missing.",
  priest:
    "Your scribes say that the treasury’s gold doesn’t match what was written down, and that the high priest’s house was the last to sign for any. Your spymaster could find out more.",
};

// The part of the workers' wall for the people who make it.
export const PAPYRUS_SHOP = {
  empty: "Nobody makes papyrus. Your scribes need 100 rolls each season to keep count of the stores.",
  left: [
    "The palace has none left, so your stores are only guessed at.",
    "The palace has enough for one season",
    "The palace has enough for {seasons} seasons",
  ],
  coming: "{things} on the way to the palace, {when}",
  gain: "+{things} a season",
  // What it will buy. On a phone these have to fit on two short lines beside the signs on a scroll.
  fewer: "Your scribes need 100 a season",
  scribes: "Your scribes use 100, the rest is spare",
  cedar: "Spare rolls buy {cedar} cedar beams",
  gold: "Too rough to trade for cedar",
};

export const LOW = {
  open: "I opened the chest of new papyrus this morning, Pharaoh, and I could see the bottom of it. Your father had it filled before he died, and nobody has thought about it since, because it has always been there. What’s left will last us {when}, and after that I don’t know what we’ll write on.",
  openAgain:
    "I’ve come about the papyrus again, Pharaoh. My wife tells me that I ask for it in my sleep, so I’m sorry to do it when I’m awake as well, but what’s left in the chest will only last us {when}.",
  when: ["until the season turns", "one more season", "two more seasons"],
  use: {
    t: "What do we use so much of it for?",
    text: "For everything that goes into a store or comes out of it, Pharaoh. One man measures the grain, another writes it down, and a third puts his name to it that he saw them do it. When a sack goes missing, we can tell which week it went in and who had the door. Without that we’d only have the man at the door, and what he told us.",
  },
  who: {
    t: "Who makes it?",
    text: "The people of Hermopolis make the best of it, Pharaoh. They cut the reeds green, lay the strips across each other and press them, and then the sheets dry in the sun. It has to be done beside the water where the reeds were cut, because a dry reed is no use to anybody. Another city could learn it, but I’ve written on what beginners make, and the ink goes through.",
  },
  send: "Have the crew from Hermopolis make some.",
  sent: "I’ll write to them today, Pharaoh, and I’ll use the back of something old to do it. Nothing will reach us before next season, because the sheets have to dry and then the boat has to get here. They’ll go on making it until you give them something else to do.",
  buy: "Buy some from the temples.",
  bought:
    "They’ll be glad to sell it, Pharaoh, and they’ll be gladder that you had to ask. It will last us two seasons. After that we’ll be where we are this morning, unless somebody has started to make it.",
  pots: "Then write on broken pots, as schoolboys do.",
  potsAnswer:
    "We can do that for the small things, Pharaoh, and we do already. But I can’t roll up a pot, and I’ve got a whole room of them where nobody can find last year. If it comes to that, then you’ll have to forgive me when you ask how much grain there is and I answer you with “about”.",
  later: "I’ll choose somebody myself, when I give my orders.",
  laterAnswer:
    "Then you’ll find it with the work of the specialists, Pharaoh, below the other orders. Anybody can be put to it, though it will be some years before they’re as good as Hermopolis.",
};

export const GONE = {
  open: "That was the last sheet, Pharaoh, and I’ve used it to write down that it was the last. From today, when I tell you how much grain or gold there is, it’s only what the storekeepers have told me, and they’ve already begun to give me round numbers. I’ve put a mark in front of each one, like this, ~, so that nobody takes it for a real count.",
  coming:
    " There’s more on its way to us, I know. I only hope that everybody who works at the stores is as honest as I’d like to think until it gets here.",
  far: {
    t: "How far wrong could the numbers be?",
    text: "Not by much this season, Pharaoh, because most of us still remember what was there. They’ll be further out with every season that goes by. I’d like to tell you that they’ll be wrong in both directions.",
  },
  taken: {
    t: "Would we know if somebody took something?",
    text: "He’d know, Pharaoh, and that’s all. I don’t say that anybody is taking anything. But people who’ve worked for thirty years beside a full store with a scribe at the door will notice, sooner or later, that he isn’t there.",
  },
};

export const RECOUNT = {
  keeper: "Keeper of the palace stores",
  captain: "Captain of a grain boat",
  open: "The papyrus came, Pharaoh, and we’ve counted everything again, down to the lamp oil. It took nine days. There ought to be more than there is: {lost} went out of your stores while nobody was writing. It didn’t go all at once. I think that somebody took a little, and waited to see whether anybody would say anything, and then took a little more.",
  key: {
    t: "Who had the key to the stores?",
    keeper:
      "{keeper} had it, Pharaoh, and nobody else did. He brought me the numbers himself at the end of every month, which he’d never done before, and they always agreed with the month before. I remember thinking how helpful he was.",
    captain:
      "{keeper} had it, Pharaoh. He asked me for papyrus twice, and when I had none he cut a notch in the doorpost for every load that was brought to him. I’ve counted the notches, and they agree with what’s in the store. So whatever is missing never came through his door.",
    many: "{keeper} had it, Pharaoh, and he says that he sometimes lent it. I asked him to whom, and he started to count on his fingers, and after a while he needed the other hand.",
  },
  boat: {
    t: "How does the grain get here?",
    keeper:
      "{captain} brings it down the river, Pharaoh. I wrote to the farms and asked what they’d given him, and it agrees with what he says he landed, to the sack. He asked whether he could have that in writing, because nobody had ever said it to him before.",
    captain:
      "{captain} brings it down the river, Pharaoh, and he’s had the work for nine years. I wrote to the farms, and they gave him more every month than he ever landed here. He says that it’s the damp, and that grain gets smaller on the water. I’ve asked other captains about that.",
    many: "{captain} brings it down the river, Pharaoh, and what he landed agrees with what the farms gave him. He did say that there are always people with baskets on the quay now. He thought that somebody had told them they could be there.",
  },
  kitchen: {
    t: "What do they say about it in the kitchens?",
    keeper:
      "They say that {keeper}’s daughter was married after the harvest, Pharaoh, and that there was beef for eighty people. A storekeeper doesn’t eat badly. But I’ve worked here for longer than he has, and I’ve never been able to give anybody beef.",
    captain:
      "They say that {captain} has bought himself a second boat, Pharaoh, and that he’s given it your name. They all supposed that it was a present from you.",
    many: "They stopped talking when I came in, Pharaoh. Then the baker’s wife told me that there wasn’t anybody in the palace who hadn’t taken a basket home, apart from me, and that they’d wondered about it.",
  },
  blameKeeper: "It was {keeper}. Bring him here.",
  blameCaptain: "It was {captain}. Bring him here.",
  blameNobody: "It was too many people to punish. Lock the doors and start counting.",
  guilty: {
    keeper:
      "Yes, my lord. The first time was a mistake in the counting, and I waited for somebody to find it, and I didn’t sleep for a week. Nobody found it. The second time I slept perfectly well. I’ve thought about that more than about anything else, since your scribe came back to the door with his papyrus.",
    captain:
      "I told your scribe that it was the damp, my lord, and he wrote it down, and then he looked at me for so long that I knew he’d been asking other people. A few sacks from every load went to a man I know at Memphis. I did it for the boat. I’ve wanted a second boat since I was a boy.",
  },
  whyNow: {
    t: "Did you think that I’d never find out?",
    keeper:
      "I thought that you’d never look, my lord. It isn’t the same thing. If I’d believed that you would stand at that door yourself for one morning, then I don’t think I’d have touched any of it.",
    captain:
      "I thought that everybody was doing it, my lord. When there’s nobody on the quay with a pen, you begin to believe that nobody minds. I know that it’s your grain. It didn’t feel like anybody’s.",
  },
  back: "Give back what you still have, and find other work.",
  backAnswer:
    "I still have about half of it, my lord. I’ll bring it before dark, and I’ll carry it in by the front, where they can all see me. I didn’t expect to be walking home afterwards.",
  mine: "You’ll dig in the desert until it’s paid for.",
  mineAnswer:
    "Then I’d ask that somebody goes to tell my wife, my lord, before she hears it from the neighbours. I won’t say that it’s more than I deserve, because everybody is listening, and they know better.",
  innocent: {
    keeper:
      "I didn’t take it, Pharaoh. I’ve had that key for twenty-two years, and my father had it before me, and I’ve gone home every night with nothing in my hands so that people would see that there was nothing in them. If you think that it was me, then please come and look at the store with me, and tell me how.",
    captain:
      "It wasn’t me, Pharaoh. I bring what the farms give me, and I stand there while it’s carried off, and then I sleep on the boat because I haven’t got a house. You can take the boat to pieces if you like. I’d only ask you to let me do it, because I know how it goes back together.",
  },
  sure: "I’ve made up my mind. You’ll lose your post.",
  sureAnswer:
    "Then I’ll leave it with somebody who’ll look after it, Pharaoh. There’s nothing else I can say, because I’ve told you the truth and there isn’t any more of it.",
  sorry: "I believe you. Go back to your work.",
  sorryAnswer:
    "Thank you, Pharaoh. I’ll go back. I expect that they’ll look at me differently now, because I was sent for, and nobody ever hears the end of a thing like that. But I’ll go back.",
  nobodyTrue:
    "Then I’ll have it read out in the kitchens, Pharaoh, that you know about it and that you’ve decided not to know. I think that you’re right. If you’d punished all of them, then I’d have been cooking your supper, and we’d both have been sorry.",
  nobodyFalse:
    "If that’s what you think, Pharaoh, then I’ll have the locks changed and put a man at each door with a pen. I’m not certain about it myself. When everybody takes a little, somebody always talks.",
};

export const LATER = {
  basket:
    "Something odd has been happening at the stores, Pharaoh. In the mornings there have been baskets outside the door, with grain in them, and nobody has seen who leaves them there. The baker’s wife told me that a few people had taken more than they needed, and that it had begun to bother them. It comes to {grain} grain so far.",
  basketAsk: {
    t: "Do we know whose baskets they are?",
    text: "I know three of them by the handles, Pharaoh. I’ve been careful not to write it down.",
  },
  keepIt: "Put it in the store, and don’t ask.",
  keptIt: "That’s what I’ve been doing, Pharaoh. I’ll go on doing it, now that I’m allowed to.",
  giveIt: "Leave it at the door for whoever is hungry.",
  gaveIt:
    "Then I’ll put the baskets out again tonight, Pharaoh, full this time. I’d like to see their faces, but I think it would spoil it if I went to look.",
  wrong:
    "I have to tell you something, Pharaoh, and I’ve put it off since the last new moon. We’ve been counting every day since {blamed} lost his post, and it went on. So I sat up in the dark for three nights with a lamp under a pot. It was never {blamed}. {truth} {blamed} is loading bricks for a man at the harbour now, and people there call him a thief to his face.",
  truthKeeper: "It was {keeper}, who had the key, and he’s admitted it.",
  truthCaptain:
    "It was {captain}, who was landing less grain than the farms had given him, and he’s admitted it.",
  truthMany:
    "It was the kitchens, and the stables, and the boys who sweep, all taking a little each, and they’ve admitted it.",
  hisWords: {
    t: "What does {blamed} say?",
    text: "I went to see him before I came here, Pharaoh, because I thought that he should hear it first. He put down his bricks and said that he was glad for my sake, because it must have been hard on somebody who likes things to add up. I’d have liked it better if he’d shouted.",
  },
  restore: "Give him his post back, and say in front of everybody that I was wrong.",
  restored:
    "He came, Pharaoh. When you said it he looked at the floor, and then he asked whether he could have the same hook for his cloak. Someone had already moved off it. People have been talking about nothing else, and I don’t think that it’s done you any harm.",
  pay: "Send him gold, and say nothing about it.",
  paid: "He sent back a message, Pharaoh. He says that it’s a great deal of gold, and that he’ll keep it, because his children eat. He’d hoped that there would be a letter with it.",
  leave: "It’s done now. Leave it as it is.",
  left: "Then I’ll write down what happened, Pharaoh, all of it, because I’ve got the papyrus to do it now. I’m sorry. I can’t write it any other way.",
  escaped:
    "It hasn’t stopped, Pharaoh. We changed the locks as you said, and there’s been somebody at each door with a pen, so this time we know where it goes. It was one man after all. {truth} He took another {grain} grain while we were all being careful not to accuse anybody.",
  punishNow: "Take his post from him, and whatever he has left.",
  punished:
    "He gave it up without any trouble, Pharaoh. He said that he’d been waiting for it since the day I opened the new papyrus, and that he’d almost begun to hope he was mistaken about you.",
  letGo: "He’s had his chance to be ashamed. Give him another.",
  wentFree:
    "I’ll tell him, Pharaoh. I’ll also tell him that I’ll be the one at his door, every morning, until one of us is dead. I think that he’ll mind that more.",
  family:
    "{blamed}’s wife has been to the kitchens, Pharaoh. She didn’t ask for anything. She only wanted to know whether he’d been in the desert long enough yet to have paid for it, because nobody had told her how it’s counted. I said that I’d find out. I’ve worked it out, and it comes to eleven years.",
  bringBack: "Then it’s long enough. Bring him home.",
  broughtBack:
    "He was thinner than I expected, Pharaoh, and very brown. He won’t go near the stores, even to walk past them. His wife sent me some bread, and I’ve eaten it, and I’ve written it down as a gift.",
  stay: "He stole from people who were hungry. Let him finish.",
  stayed:
    "I’ll tell her the number, Pharaoh, since that’s what she asked for. I don’t think she believed me when I said that it would be large.",
  boats:
    "You’ll remember {blamed}, Pharaoh, who gave back what he’d taken and went home. He’s been mending nets with his brother. He came to me last night to say that somebody at the quay had offered him a share in something, a few sacks at a time, and he told me the man’s name. He said that he’d rather you heard it from him.",
  thank: "Thank him, and find him some honest work here.",
  thanked:
    "I’ve put him on the quay with a stick to count the boats, Pharaoh. He told me that nobody could cheat him there, because he’d already thought of all of it himself.",
  watch: "Have the other man watched, and leave {blamed} to his nets.",
  watched:
    "The other man left on a boat before it was light, Pharaoh. Your grain is all here. I’ve counted it twice, because I can.",
};
