// What the spymaster's people see in the night, when you have somebody followed. For each kind of matter and each truth,
// one person gives something away (`who`), and only if they are the one who was followed. A report is evidence and never
// proof. Somebody who has got it wrong, or who lies, brings back the report that would fit another truth.
export const SPY = {
  opens: {
    any: "I heard that you’d sent them home, Pharaoh, so I’ve already told two of my people not to go to bed. They can’t be everywhere in one night, though. If they follow one person well, it’s worth more than following three of them badly.",
    grasping:
      "I thought that you might send for me, Pharaoh. It’s a cold night, and my people like to be paid for a cold night, but we needn’t talk about that now. Whom do you want followed?",
    timid:
      "You wanted me, Pharaoh? I haven’t done anything about those people yet. I wasn’t sure whether you’d want me to. I can have somebody followed, if that’s what you’d like, but only the one.",
  },
  follow: "Have {S} followed tonight.",
  ask: "What do you make of them yourself?",
  thinks: {
    any: "I only saw them come in, and I try not to have opinions about people until I’ve seen them when they think that they’re alone.",
    open: "Honestly, I don’t know, and I’d be wary of anybody who told you that they did. Everybody looks guilty walking up those steps. I do it myself.",
    guarded: "I’d rather not say. If I tell you what I think, you’ll hear it again in whatever I bring back.",
    harsh: "I think that one of them is lying, because one of them always is. Give me a night and a name.",
  },
  sent: "I’ll send somebody who’s good at standing still. You’ll know when he’s back, because he’ll scratch at your shutter. You might talk to the others while you wait.",
  nobody: "Nobody. Go to bed.",
  hear: "Hear what the spymaster has found out.",
  wakes:
    "I’m sorry to wake you, Pharaoh. It’s nearly light, and I thought that you’d want this before you go in to them. ",
  // Somebody good who has been told what happened to the last one says it anyway. Never says what happened, only that it did.
  brave:
    "I know what became of the one who had this work before me, Pharaoh, and I’m going to tell you the truth all the same. ",
  sure: "How sure are you of that?",
  sureSaid: {
    any: "My man was close enough to see it, and he hasn’t let me down before. But it was dark, and he was on his own, and I’d be happier if there’d been two of him.",
    open: "Less than I’d like to be. He saw what he saw, but it was across a yard, and he told me himself that he’d been cold and had looked away more than once. I’d use it to ask a question with. I wouldn’t use it to hang anybody.",
    guarded: "Quite sure. I wouldn’t have brought it to you otherwise.",
    timid:
      "I think so. That’s what I was told, at any rate. You won’t say in front of them that it came from me, will you?",
    grasping:
      "As sure as anybody can be for the price. I could be surer, if there were more nights and more people.",
  },
  thanks: "Thank you. That’ll be all.",
};

// Nothing to see, or nothing that they'd own up to having missed.
export const NOTHING = [
  "There isn’t much to tell. {S} had supper and quarrelled with nobody and put the lamp out early, and my man stood in the dark and listened to {him:S} snoring until his feet went numb.",
  "{S} sat up for a while and then went to bed. A neighbour’s dog came and sat beside my man for most of the night, and he says that it was the only one who behaved suspiciously.",
  "I’m afraid that it was a wasted night. {S} said {his:S} prayers and went to sleep. If {he:S} knows something, then {he:S} doesn’t lie awake over it.",
];

export const REPORTS = {
  thief: {
    greedy: {
      who: "accused",
      text: "{accused} went home the long way round, and stopped at a house by the harbour, and when {he:accused} came out {he:accused} was carrying less than when {he:accused} went in. My man asked there afterwards if they’d any {goods} to sell. They asked him how much he wanted.",
    },
    hungry: {
      who: "accused",
      text: "{accused} didn’t go home at first. {He:accused} went to somebody else’s house, a poor one, and they were waiting for {him:accused} there. My man watched through the gap in the door. {He:accused} gave them everything that {he:accused} was carrying and didn’t sit down to eat with them. When {he:accused} left, somebody kissed {his:accused} hand.",
    },
    framed: {
      who: "caller",
      text: "{caller} was in very good spirits. {He:caller} went back to {store} with {his:caller} own key, long after everybody had gone, and was inside for as long as it takes to eat a meal. My man couldn’t see what {he:caller} did there. {He:caller} came out brushing {his:caller} hands.",
    },
    other: {
      who: "accused",
      text: "{accused} walked up and down outside another house for half the night, and it was {fellow}’s. In the end {fellow} came out. My man could only hear a part of it, but he heard {accused} say, “I won’t go on doing this for you,” and then there was somebody crying.",
    },
    miscount: {
      who: "caller",
      text: "{caller} took a lamp and went over the lists again, all alone, and counted on {his:caller} fingers. Then {he:caller} stopped, and began again from the top, and stopped at the same place. {He:caller} sat there after that for a long time with {his:caller} head in {his:caller} hands.",
    },
    spite: {
      who: "caller",
      text: "{caller} had friends in, and they drank to something. My man was under the window. He heard {him:caller} say that {accused} would be gone by tomorrow, and that it had been a long time coming. Nobody said a word about any {goods}.",
    },
  },
  quarrel: {
    caller: {
      who: "other",
      text: "{other} went out after dark and stood looking at the {thing}. {He:other} had a knife with {him:other}, and my man was worried, but {he:other} only used it to scrape at a mark. {He:other} scraped at it for a good while. It must have been somebody’s mark, or {he:other} wouldn’t have minded it.",
    },
    other: {
      who: "caller",
      text: "{caller} dug something up behind the house. It was an old jar, the kind that barley’s sold in, and it had a seal on it that wasn’t {hers:caller}. {He:caller} broke it into small pieces and dropped them down the well, one at a time.",
    },
    both: {
      who: "other",
      text: "{other} went out and sat down with {his:other} back against the wall between the two houses. After a while my man noticed that {caller} was sitting on the far side of it, in the same place. Neither of them can have known. They were there until the moon went down.",
    },
    nobody: {
      who: "other",
      text: "{other} knocked at {caller}’s door in the middle of the night, and they talked in whispers. For two people who can’t stand each other, they took a great deal of care not to be heard. The name that my man caught was Khuy. He doesn’t know of anybody living there who’s called that.",
    },
  },
  short: {
    measure: {
      who: "captain",
      text: "{captain} borrowed a measuring jar from another boat and sat on the quay with it, filling it and emptying it. {He:captain} did it nine or ten times. Then {he:captain} looked up at our storehouse, and said something which my man won’t repeat to you.",
    },
    crew: {
      who: "sailor",
      text: "{sailor} went to a cookshop and ate as though somebody might take it away. He paid with a handful of {load}. The others from the boat were there as well, and they stopped talking when he put it down on the table.",
    },
    captain: {
      who: "captain",
      text: "{captain} sent the crew ashore, every one of them, and then a man came along the bank and went aboard without calling out. My man says that they were settling a debt. {He:captain} was heard to say that there’d be no more of it, now that you were counting sacks.",
    },
    sender: {
      who: "captain",
      text: "{captain} got a little drunk and told the whole beer house about it. {He:captain} says that the sacks felt light when they came aboard, and that {he:captain} said so at the time, and was shouted at for it. Nobody there believed {him:captain}. My man thought that he might.",
    },
  },
  will: {
    neglected: {
      who: "heir",
      text: "{heir} was up all night, but only from habit, I’d say. {He:heir} got up at every hour, as you do when there’s somebody ill in the house, and went to an empty bed and straightened the sheet. {He:heir} did it four times.",
    },
    lied: {
      who: "heir",
      text: "{heir} had a visitor, the old woman from next door, and they had words. My man heard her say, “{left} came to that door every week, and I watched you send {him:left} away from it.” Then {heir} shut the shutters.",
    },
    forged: {
      who: "heir",
      text: "{heir} burned some papyrus. My man got one corner of it out of the ashes, and it’s the same three neighbours’ marks, written over and over again, as though somebody had been practising.",
    },
    proud: {
      who: "left",
      text: "{left} walked all the way to {heir}’s house, and stood in front of it, and put up a hand to knock. Then {he:left} went home again. My man says that a lamp was burning in there the whole time, and that somebody was standing behind the door.",
    },
  },
  oracle: {
    did: {
      who: "caller",
      text: "{caller} went out to the ovens behind the street, twice, and looked round before {he:caller} did it. {He:caller} didn’t dig. {He:caller} only stood there and trod the earth down with {his:caller} foot. My man didn’t like to go and look while there were dogs about.",
    },
    paid: {
      who: "owner",
      text: "{owner} went to see {bearer}, who helps to carry the god, and there was a goose on the table between them. {bearer} was heard to say that he’d done what he was asked to do, and that he wasn’t going to swear to it as well. That would be two geese.",
    },
    stumbled: {
      who: "owner",
      text: "{owner} walked the road where the god was carried, alone, with a lamp. Outside the baker’s {he:owner} caught {his:owner} foot on a stone and nearly went down. Then {he:owner} went back and looked at it, and stayed looking at it for some time.",
    },
    told: {
      who: "owner",
      text: "{owner} had the neighbours in, and they went over the whole thing again. My man says that not one of them had seen {caller} do anything. They all said that it was just the sort of thing that {he:caller} would do.",
    },
  },
  husband: {
    himself: {
      who: "wife",
      text: "{wife} waited until {second} was asleep, and then she took a loaf and some onions and went out. She left them by the wall where {caller} was sleeping. My man says that she stood and looked at him, and that she called him something. It wasn’t his name. It was the kind of thing that you’d call a husband.",
    },
    stranger: {
      who: "caller",
      text: "{caller} spent the night in a beer house and asked the old men there about the family. He wanted to know what the children had been called, and whether there’d been a dog. He said it over to himself on the way back, as I do with a list.",
    },
    forgotten: {
      who: "wife",
      text: "{wife} got out an old mat and sat on it in the yard. She was trying out his name, my man says. She said it in different ways, as if one of them might sound right.",
    },
    friend: {
      who: "caller",
      text: "{caller} went down to the river and talked to somebody. My man couldn’t see anybody there. He heard him say, “I’ve made a mess of it, and she thinks that I’m you.” Then he said that he’d put it right in the morning, but he didn’t sound very sure of it.",
    },
  },
  runaway: {
    beaten: {
      who: "caller",
      text: "{caller} went back to the workshop in the dark and took something long down from beside the door. {He:caller} broke it across {his:caller} knee and put it in the fire. My man says that the others were awake, and that nobody made a sound.",
    },
    love: {
      who: "runner",
      text: "{runner} asked the guard whether a boat goes south tomorrow, and whether it stops at {his:runner} mother’s village. Then {he:runner} said that it didn’t matter, because {he:runner}’d been told that the burial was over. {He:runner} hasn’t told that to anybody in the hall.",
    },
    stole: {
      who: "runner",
      text: "{runner} talked in {his:runner} sleep, and my man was on the other side of the wall. It was about some rocks, and whether anybody had moved them. When {he:runner} woke up, {he:runner} asked the guard very sweetly how far it was to where they’d found {him:runner}.",
    },
    saw: {
      who: "caller",
      text: "{caller} had a cart brought round to the back at the darkest part of the night, and it went off full and came back empty. It’s a great deal of trouble to go to for a workshop that says that it has nothing to hide. There was a temple seal on one of the jars.",
    },
  },
  favour: {
    useless: {
      who: "relation",
      text: "{relation} went to one beer house and then to another, and owes money in both. My man rather liked {him:relation}. {He:relation} lent him a cloak, and then forgot whose it was.",
    },
    gifted: {
      who: "relation",
      text: "{relation} read until the lamp ran dry, and then went out and read by the light at the harbour. My man asked what it was. It was a list of everything that’s been done wrong at {place} for ten years, with the sums put right.",
    },
    unwilling: {
      who: "relation",
      text: "{relation} went down to look at the boats, and asked three different captains whether they needed somebody. They all told {him:relation} to come back when {he:relation}’d talked to the family. {He:relation} laughed at that, but not very much.",
    },
    planted: {
      who: "relation",
      text: "{relation} went to {official}’s house by the back way, and they sat over a list together. My man saw it for a moment, when the lamp was moved. It wasn’t about work. It was the names of the people whom you see, and on which days.",
    },
  },
  nobles: {
    caller: {
      who: "other",
      text: "{other} sent all the servants away and got out a box, and there was a roll of papyrus in it. {He:other} held it over the lamp, and then thought better of it, and put it away again. {He:other} did that twice. A person doesn’t do that with a letter from home.",
    },
    other: {
      who: "caller",
      text: "{caller} had a letter written to {his:caller} daughter, and my man knows the scribe. It says that she’s to tell anybody who asks that she can’t remember the speech at her wedding. It says so three times.",
    },
    both: {
      who: "other",
      text: "{other} was asking {his:other} steward how long it takes for new ink to look old. The steward said that you can rub it with a little earth and a cut onion. I looked into it, and it does work.",
    },
    plot: {
      who: "caller",
      text: "{caller} waited until everybody was quiet, and then {other} came to {him:caller}, and I’m told that they embraced. They sat together and shared a cup. My man heard one of them say, “When the lamp on the stairs goes out.” I don’t know what sort of quarrel this is, but I’d like you to sleep with somebody at your door.",
    },
  },
};

// Months later, it comes out that the report was wrong. You are never told for certain why.
export const WAS_WRONG = {
  text: "It’s about that night when you had somebody followed, my lord, before you gave your judgement. I’ve spoken to people who were there. What the spymaster told you isn’t what happened. I can’t say whether it was a mistake, or whether somebody had been paid for it to be one. I only thought that you should know, before you ask for it again.",
  ask: "Have the spymaster come to me.",
  says: {
    any: "I’ve heard what’s being said, Pharaoh. I told you what my man told me. If he was asleep behind a wall and made it up, then I’m the one who sent him, and I’m sorry for it. I haven’t used him since.",
    open: "It was wrong, Pharaoh. I went back over it myself, and I can’t make it fit. I ought to have told you how little he’d really seen, and I didn’t, because you looked so tired and so glad to have an answer.",
    guarded:
      "People say a good many things months afterwards, Pharaoh. I gave you what I had on the night. If you’d like to know who’s so eager for you to stop listening to me, then I could look into that as well.",
    timid:
      "I was afraid that you’d heard. I wasn’t certain of it, Pharaoh, and I should have said so. I thought that you’d be angry if I came back with nothing.",
    grasping:
      "I’m paid to bring you what people see, Pharaoh. I can’t be blamed for what they were looking at. ... Nobody gave me anything for it, if that’s what he’s been hinting.",
  },
  believe: "Everybody’s wrong sometimes. Be more careful.",
  believeSaid:
    "I will be. I’ll tell you what I don’t know, as well as what I do. It’ll make for shorter reports.",
  remember: "I’ll remember this.",
  rememberSaid: "Yes, Pharaoh. I should think that you will.",
  leave: "Let it be. It’s done.",
};

// On any evening, when there's no case to talk about.
export const EVENING = {
  arrive: {
    any: "I was told that you were still up, Pharaoh. I came by the garden, so nobody has seen me. Is there something that you’d like looked into, or is it only that you can’t sleep?",
  },
  heard: "What have you heard lately?",
  // The group at court who like you least, whether or not they're planning anything.
  cold: {
    priests:
      "At the temple they’ve begun to talk about how things were done in your father’s time. Nobody complains. They just sigh, and look at the ceiling. I’d go and see the high priest before somebody else asks him what’s the matter.",
    army: "The captains have stopped telling jokes about you. I know how that sounds. But they used to, all the time, and they were fond jokes. I noticed it because it had gone quiet.",
    gov: "The governors have been writing to one another a good deal. It’s mostly about canals, and I’ve read enough of it to be bored. But they never used to write to each other at all.",
    family:
      "I don’t like to bring you things from your own house. All I’ll say is that somebody here has been crying, and that it isn’t one of the children. I’d go and sit with your family for an evening.",
  },
  hungry:
    "I’ve a cousin in {city}, and he tells me that people there are saying your name in a way that I don’t care for. It isn’t about anything that you’ve done lately. They’re tired, and somebody has to be the reason.",
  quiet:
    "Very little, I’m glad to say. A man at the harbour is telling everybody that you’re as tall as a doorway. I’ve let him go on with it.",
  you: "What do you do when you’re not working?",
  youSaid: {
    any: "I keep pigeons. They all go out in the morning, and in the evening they all come back, and I count them. I find it very restful, after people.",
    open: "I sit with my sister, and I tell her that I work with the grain accounts. She thinks that I’m very dull. I’d give a great deal to be able to tell her that I’m not.",
    guarded:
      "I’m not sure that I’ve ever been asked that. ... I walk home by a different road every night. I suppose that isn’t the same thing.",
    grasping:
      "I look at houses. There’s one by the river with a blue door that I’ve nearly saved enough for. I’ve nearly saved enough for it for eleven years.",
    timid: "I check the bolts, Pharaoh. Then I go to bed and I lie there, and I think about the bolts.",
    devout:
      "I go to the temple, and I tell the god what I’ve listened to that day. He’s the only one I can tell all of it to. I do sometimes wonder what he does with it.",
  },
  follow: "Could you follow somebody for me?",
  followSaid:
    "I can, but it’s a month’s work to do it properly, and it isn’t a thing to arrange in the dark. Send for me at court, and tell me the name there.",
  night: "Good night. Go home by the garden.",
};
