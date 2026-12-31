// What people say about the god they really pray to. {god} is theirs, {supposed} the one everybody thinks they pray to,
// {named} the one in their name, and {hint} is one of the lines in src/text/god-facets.js.

export const BELIEF_NOTES = {
  banned:
    "Nobody may pray to {god} any more. The masons are taking the name off the walls, and people stop talking when they go by.",
  allowed:
    "People may pray to {god} again. By the evening there were lamps in windows where nobody had seen one before.",
  oldTemple:
    "Behind the old pharaoh’s wall the men found {god}’s face, with the paint still on it. They asked whether they ought to go on, and they were told to.",
  raised:
    "The new pharaoh had a lamp lit for {god} on the first night. The queen mother is said to have smiled.",
};

export const TALK = {
  ask: "What do you pray for, when nobody’s listening?",
  // Says whom they pray to. For somebody who hides it, the reason they give belongs to the other god.
  claims:
    "I pray to {supposed}, Pharaoh, as everybody does here. {hint} I don’t know why I’ve told you that. I’m not usually asked.",
  tells:
    "Not to {supposed}, if you want the truth of it, Pharaoh, although I stand there with the others on feast days. It’s {god} whom I talk to. {hint}",
  name: "You were named after {named}.",
  nameMeant:
    "I was, Pharaoh, and in my case it took. My mother made a promise when I was coming, and I’ve been keeping it for her ever since.",
  nameOnly:
    "That was my parents’ idea, Pharaoh. They’d asked {named} for a child, and they thought that it would be rude not to mention it. I don’t think that it says very much about me.",
  heard: "You swore by {god}, and not by {supposed}.",
  slips:
    "I’ll tell you something, but you mustn’t repeat it. When it goes badly, it isn’t {supposed} whom I call for. {hint}",
  admits:
    "Did I say that? ... I’ve been careful about it for so many years, Pharaoh, that I’d begun to think it couldn’t get out by itself. Yes, it’s {god}. {hint} I’ve never let it keep me from my work, and I’d have told you if I’d known how you’d take it.",
  wronged:
    " And I’ve seen what’s been done to {godHim} since you were crowned. I went on bowing to you, because I didn’t know what else to do.",
  bannedToo:
    " I know that it isn’t allowed now. I’ve got a lamp and a small clay {god} in a flour jar, and every night I tell myself that I’ll break it.",
  shrine: {
    t: "Then {god} shall have a shrine here, and you’ll be able to stand in it.",
    text: "In front of people, Pharaoh? I’m not sure that I’ll know what to do with my face. ... My father used to take me out before it was light, so that the neighbours wouldn’t see where we were going. I wish that I could tell him about this.",
  },
  keep: {
    t: "It’s nobody’s business but yours. I won’t speak of it.",
    text: "Thank you, Pharaoh. I’d thought about what I would say if you ever found out, and I’d got quite a long speech ready, and there was nothing in it for this.",
  },
  hold: {
    t: "I’ll remember it. I’d like you to remember that I know.",
    text: "I understand you, Pharaoh. I think that I’d understood you before you’d finished. You’ll find me very willing this year.",
  },
  enough: "Thank you for telling me.",
};

export const BAN = {
  ask: "There’s a god to whom I want nobody to pray.",
  which:
    "That’s a heavy thing to say aloud in this room, Pharaoh. I’d ask you to say it only once. Which of them is it?",
  more: "None of those.",
  never: "I’ve changed my mind.",
  neverText: "Then I didn’t hear it, Pharaoh, and neither did they.",
  choose: "{god}.",
  sure: "People will put the lamp out when somebody knocks, Pharaoh, and light it again afterwards. You’ll have no {god} in the streets, and you won’t know any longer who is praying to {him}. There may be some of them in this palace. Is it still what you want?",
  yes: "Yes. Take the name off the walls.",
  yesText:
    "It’ll be done from tomorrow, Pharaoh. There was another who tried it with my own god, long before my grandfather’s grandfather was born, and he sent masons as far as the rapids with ladders. I only mention it because we’re both standing here, and he isn’t.",
  no: "No. Leave {him} where {he} is.",
  // What the spymaster finds, months later.
  lamps: {
    banned:
      "I’ve been walking about at night, Pharaoh, as you’d want me to. From the street, you’d say that nobody in Egypt had ever heard of {god}. But there’s a baker who puts one loaf in the wrong window every evening, and it’s always gone by morning, and nobody’s hungry in that street. I counted forty doors that it might have gone in at. What should I do about the baker?",
    leave: "Buy your bread there. That’s all.",
    leaveText: "It’s good bread, Pharaoh. I’d been wondering how I was going to give it up.",
    punish: "Take him, and whoever eats the loaf.",
    punishText:
      "It was a child who came for it, Pharaoh. I took the baker. ... The next evening there was a loaf in every window in the street, and I didn’t know which of them to knock at.",
    allowed:
      "I thought that you’d like to know who has come out, Pharaoh, now that people can pray to {god} again. There were two judges, and a captain, and the woman who washes your clothes. One of the judges had been sentencing people for it. He stood at the back, and nobody spoke to him, and then somebody passed him a lamp.",
    good: "Leave them in peace, the judge as well.",
    goodText: "Yes, Pharaoh. I believe that he’ll find it harder than being punished.",
  },
  allow: "Let people pray to {god} again.",
  allowText:
    "I’ll have it read out at the gates, Pharaoh. You’ll be surprised how many people never stopped. They’ll be surprised as well, when they see each other.",
};

// Months later.
export const LATER = {
  hesitated: {
    won: "We won, Pharaoh, and so nobody will say this to you except me. {n} was given the sign to begin, and he stood there and looked at it. A man beside him counted to sixty. Then he gave the order, in quite an ordinary voice. The soldiers say that he’d been talking to himself, and that the name he kept saying was {god}.",
    lost: "I’ve been to see some of those who came back, Pharaoh. They don’t say that they were beaten. They say that they were waiting. {n} had the sign to begin, and he stood there and did nothing for as long as it takes to count to sixty. The name that he was saying to himself was {god}.",
    why: "Why would he do that?",
    whyBanned:
      "You’ve forbidden people to pray to {god}, Pharaoh. I believe that he’s done as he was told, on the outside. A good many of his men are the same. They were waiting too, and I don’t think that they knew what for.",
    whyTemple:
      "Think of what has become of {god}’s house since you were crowned, Pharaoh, and of who sent the men to do it. He never said a word about it to you. I’ve been back through everything that I wrote down about him, and there’s nothing there. I ought to have wondered at that.",
    others: "Who else knows?",
    othersText:
      "Every soldier who stood near him, Pharaoh, and they’ve all told me that they saw nothing. I’ve never known so many men to be looking the other way at the same time.",
    call: "Bring him to me.",
    quiet: "Say nothing. I’ll put right what was done to {god}.",
    quietSub: "Costs 3 gold",
    quietText:
      "Then I’ll tell the masons to begin where he can see it from his window, Pharaoh. I don’t think that you’ll need to explain it to him.",
    leave: "He’s a soldier. He’ll do better next time.",
    leaveText: "As you wish, Pharaoh. I only hope that next time isn’t in front of our own gate.",
  },
  faced:
    "Sixty, was it? It felt longer than that. I’ve followed you for all of these years, Pharaoh, and I’d have told anybody that there was nothing you could do that would make me stop. Then I had my hand up to give the order, and I thought about {god}, and what {he} would see if {he} was looking. I wasn’t going to disobey you. I only couldn’t find my arm.",
  sorry: "I did {him} a wrong, and I did you one. It will be mended.",
  sorrySub: "Costs 3 gold",
  sorryText:
    "I don’t know what to say to you. Nobody has ever said that to me who was sitting higher than I was. You won’t have to count again, Pharaoh.",
  men: "Men died while you were looking for your arm.",
  menText:
    "I know how many. I know their names, and I went to their houses before I came here. I’ll serve you as I did before, Pharaoh. I’d ask you not to give me anything to choose between.",
  kept: "You never told anybody, Pharaoh. I’ve been waiting to hear it from somebody else, and I haven’t. So I thought that I’d bring you something in return. There are people here who think as I do, and they talk to me, and one of them has been offered a good deal of gold to say when you go out without a guard. He said no. I have the name of the man who offered.",
  keptAsk: "Who else thinks as you do?",
  keptAskText:
    "I’d rather not, Pharaoh. I told them that you were somebody who could keep a thing to himself, and I’d like to find out that I can as well.",
  keptThanks: "Give the name to my spymaster.",
  keptThanksText: "I already have, Pharaoh. I only wanted you to know where it came from.",
  held: "I’ve done everything that you’ve asked of me since that day, Pharaoh, and I expect that you’ve noticed. I wanted to tell you that you needn’t hold it over me any more. I’ve told them. I stood up at supper and said that it was {god}, and nobody put down his bread. My wife said that she’d known for eleven years.",
  heldGood: "I’m glad. I shouldn’t have used it.",
  heldGoodText:
    "No, Pharaoh, you shouldn’t. But I might never have said it otherwise, so I don’t quite know what I owe you.",
  heldCold: "Then I’ll have to find something else.",
  heldColdText: "I thought that you might say that. I told them that as well.",
};

// The great wife, and the child who may come after you.
export const HEIR = {
  sings:
    "I know a song that you don’t know. I’m not supposed to sing it when you’re here, but you were asleep. It goes round and round, and at the end you say {god}’s name into your hands, so that it doesn’t get out.",
  who: "Who taught you that?",
  whoText:
    "Mother did. We do it on the roof, when it’s nearly dark. She says that {god} is lonely now, because of the things that happened, and that when I’m pharaoh I can go and say sorry. Is it a bad song?",
  goTo: "It’s a good song. I’m going to talk to your mother.",
  hush: "I don’t want to hear it again.",
  hushText: "I can’t stop knowing it. ... I’ll sing it on the inside.",
  learn: "Teach it to me.",
  learnText:
    "You have to put your hands like this. No, like a cup. Now say it. You said it too loudly, but you’ll get better, I did.",
  her: "{Child} told you. I thought that it would be {child}. I haven’t lied to you about it. You never asked, and I watched you not asking. I was brought up with {god}, and I’ve stood behind you at every feast for Amun with my face as smooth as a plate. You did what you did to {him}, and I said nothing, because you’re the pharaoh. But {child} will be here when you and I are gone, and I wanted there to be somebody left who’d be kind to {him}.",
  herBefore: "How long has it been going on?",
  herBeforeText:
    "Since {child} could sit up. I didn’t plan it. I was singing to myself, and I looked down, and there was somebody singing it back to me, with all of the words wrong.",
  herWhy: "Why didn’t you come to me?",
  herWhyText:
    "Because you’d have been reasonable. You’d have explained to me about the stone, and the gold, and the priests, and I’d have ended by agreeing with you, and nothing would have been any different. So I went up to the roof instead.",
  let: "Go on teaching {child}. I’d like a pharaoh who is kind to somebody.",
  letText:
    "I had an answer ready for everything else that you might have said. Come up with us tonight. You needn’t sing. You can hold the lamp.",
  mend: "I’ll mend what I did to {god}, and {child} can watch it being done.",
  mendSub: "Costs 4 gold",
  mendText:
    "Not only for my sake? No, don’t tell me. I’d like to go on thinking that it’s partly for my sake.",
  stop: "It stops today. {Child} belongs to Egypt before you.",
  stopText:
    "Then I’ll stop. You’ll hear nothing from the roof any more. I only wonder what you think you’ll hear instead.",
  later: {
    let: "I’ve been meaning to tell you what {child} did, my lord. There was a woman at the gate with a small {god} hidden under her onions, and the guards had found it and were laughing at her. {Child} walked straight up to them, took it out of the man’s hand, and gave it back to her, and then said the words that go with it. All of them. They’d stopped laughing by then. It has been round the whole market.",
    stop: "I’ve found something under {child}’s bed, my lord, and I didn’t like to move it. It’s {god}, made out of river mud, with one arm longer than the other. There’s a bit of today’s bread in front of it. I looked at the dust, and somebody has been kneeling there every night for a long time. I put the lamp back where it was. What would you like me to have seen?",
    seen: "Nothing. You saw nothing.",
    seenText:
      "Then I saw nothing, my lord. It did seem to me that the arm might be mended with a little wet clay.",
    take: "Take it away.",
    takeText: "Yes, my lord. ... I’ll do it while there’s nobody in the room.",
    proud: "I’m glad that you told me.",
    proudText: "I thought that you’d like to have heard it from somebody who was there.",
  },
};

// Two gods with too many followers in one city. {own} is the city's god, {other} the one who has been growing.
export const QUARREL = {
  open: "I’ve come before it gets worse, Pharaoh, and it has been getting worse since the flood. It’s about {own} and {other}. We’ve always had some of each at {city}, and it never mattered. Now they won’t buy bread from each other. Last week somebody threw a stone at {own}’s procession, and it hit a boy who was carrying the lamp, and that night there were men in the street with sticks, looking for whoever had thrown it. They didn’t find him. I believe that they’ll find somebody next time.",
  asks: {
    own: {
      t: "Let me hear one of {own}’s people.",
      text: "I was carrying the pole when the stone came, Pharaoh. My father carried it, and his father. Nobody ever threw anything at them. I don’t mind what people do in their own houses. But they’ve started coming out of them, at the same hour as we do, and they sing louder when we go past, and they know that they’re doing it.",
    },
    other: {
      t: "Let me hear one of {other}’s people.",
      text: "I didn’t throw it, Pharaoh, and I know who did, and he’s fourteen years old. His mother went to the well that morning, and they told her that the well was {own}’s. It’s a well. She stood there with the jar on her head and didn’t know what to say to them. I’m not telling you that he was right. I’m telling you what came before the stone, because I don’t suppose that anybody else has.",
    },
    why: {
      t: "Why has it started now?",
      hungry:
        "Because there isn’t enough to eat, Pharaoh. When there’s bread, nobody asks whose god is whose. When there isn’t, it has to be somebody’s fault.",
      banned:
        "Because of the god whom you took away from us, Pharaoh. You can shut a temple in a day. The people who were inside it are all still here, and they’ve nowhere to go in the evenings except each other’s doorways.",
      any: "There are more of {other}’s people than there used to be, Pharaoh, and that’s really all. When there were ten of them, we were rather fond of them. Now they fill a street.",
    },
  },
  ways: {
    days: {
      t: "Each god has his own days for the street, and a feast that both of them eat at. I’ll pay for it.",
      sub: "Costs 6 grain and 1 gold",
      text: "I’ll seat them so that nobody can reach anybody, Pharaoh, at least until the second jar. ... It’s a good thought. If the boy with the lamp and the boy with the stone turn out to like the same kind of cake, I’ll write and tell you.",
    },
    medjay: {
      t: "I’ll send the Medjay to walk the streets until it’s quiet.",
      text: "It will be quiet, Pharaoh. I don’t doubt that. They’ll all go home and shut their doors, and each side will tell its children that you sent the sticks for the other one.",
    },
    own: {
      t: "The city is {own}’s. {other}’s people will keep it indoors.",
      text: "One side of the street will cheer you when I read that out, Pharaoh. I live in the middle of it, so I’ll have both in my ears.",
    },
    wait: {
      t: "They’re grown people. Let them settle it.",
      text: "Then I’ll go home and move my children to the back of the house, Pharaoh. I did tell you. I’d like somebody to write down that I told you.",
    },
  },
  later: {
    days: "You’ll want to hear about the feast, Pharaoh. It was dreadful until about midnight. Then an old woman on {other}’s side began to choke on a bone, and it was one of {own}’s men who got it out of her, and she was so angry with him about it that everybody laughed. They’ve been quarrelling about ordinary things ever since. I never thought that I’d be so glad to hear about a goat.",
    medjay:
      "It has been quiet at {city}, Pharaoh, and I thought that you ought to know what kind of quiet it is. There’s a line of white stones down the middle of the street now. Nobody saw who put them there. The children step over it without looking down, on the way to school, and they go in by different doors.",
    own: "I’ve found out where {other}’s people went, Pharaoh. There’s a dyer’s yard behind the wall, and they meet in it before dawn, among the vats, so that anybody who’s asked can say that he’s buying cloth. There are more of them than there were. I went in by mistake. They’d all got blue hands, and they looked at me, and somebody offered me a stool.",
    ask: {
      goat: "Whose goat was it?",
      goatText: "They’ve asked me to judge it, Pharaoh, and I’d rather have the stones back.",
      line: "Take up the stones, and sit both sides down at my table.",
      lineSub: "Costs 6 grain",
      lineText:
        "I’ll take up the first one myself, Pharaoh. I expect that somebody will put it back, and that I’ll take it up again.",
      leaveLine: "If it keeps them apart, leave it.",
      leaveLineText: "It does keep them apart, Pharaoh. I’ll say that for it.",
      yard: "Did you sit down?",
      yardText:
        "I did, Pharaoh. I’d walked a long way. They sang something, and I didn’t join in. I’d be obliged if you didn’t ask me what I thought of it.",
      yardOpen: "Give them the yard, and tell them that they can use the front gate.",
      yardOpenText:
        "They won’t believe me at first, Pharaoh. I think that I’ll go and stand in the gate, so that they can see it’s open.",
      yardShut: "Shut the yard.",
      yardShutText:
        "Yes, Pharaoh. There are eleven other yards in that street, and I’ll wait to hear about the next one.",
    },
  },
};
