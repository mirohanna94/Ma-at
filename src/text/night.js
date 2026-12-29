// The night before a judgement: what is said when you send people home until morning, and by whoever is still awake.
// What the pharaoh's partner says about the case is in evening-talk.js, and what the spymaster hears is in night-spy.js.

export const GIVE_ME_A_NIGHT = {
  t: "Give me a night to think about it.",
  sub: "Talk it over at home. It takes no time",
};

// In the first hearing of a reign, whoever you're married to teaches it, just before you decide.
export const WHISPER = {
  text: "I’m sorry to come up behind you like this. You’ve got your jaw set the way you do when you’ve stopped listening, so I thought that somebody ought to say it. You don’t have to decide today. Tell them that you’d like a night to think, and then come and talk to me about it. I’ll be up.",
  yes: "You’re right. Give me a night.",
  no: "No, I know what I want to do.",
};

export const SEND_HOME = {
  locals: {
    text: "I’ll tell them, my lord. What would you like them to do until then? They look as if they’d stand here all night, if nobody told them otherwise.",
    t: "Return to your homes. I’ll send for you in the morning.",
  },
  nobles: {
    text: "I’ll tell them, my lord. They’ve come a long way, and they have more servants with them than I have at home. They could sleep on their boats, or you could ask them to stay with you.",
    stay: "You’re welcome to stay in my halls tonight.",
    boats: "Go back to your boats. I’ll send for you in the morning.",
  },
  wary: {
    text: "I’ll tell them, my lord. I’m afraid that there’s no use in offering them a bed. They’ve heard about the guest who was woken up here, and they’ve already told me, very politely, how comfortable their boats are.",
  },
  not: "No, wait. I’d like to hear a little more.",
};

// You, alone in your rooms. `signs` is what can be seen of the guests from there: the first line of each is all that an
// inattentive pharaoh will ever be told.
export const ROOM = {
  first:
    "They’ve all gone, and somebody has taken away the chair that you sat in. It’s dark, and you can hear the frogs. You won’t have to say anything until the morning.",
  again: [
    "You’re back in your own rooms. The oil in the lamp has gone down by the width of a finger.",
    "You’re back in your own rooms. A boat goes by on the river with nobody singing on it, so it must be late.",
    "You’re back in your own rooms. The guard outside coughs, so that you’ll know he’s awake.",
    "You’re back in your own rooms. Somebody has been in to turn down the bed, and has gone away again.",
  ],
  back: "There’s a scratch at the shutter, like a cat that wants to be let in. The spymaster’s man is back.",
};

export const GUEST_SIGNS = {
  plot: "Across the court, one lamp is burning in the guest rooms, and the two of them are sitting close to it.",
  quarrel: "Across the court, two lamps are burning in the guest rooms, as far apart as the walls allow.",
};

export const TO_BED = "Put out the lamp, and sleep.";

// What people at home have noticed about the guests. An innocent pair is noticed as well, so being told something
// proves nothing by itself.
export const ABOUT_GUESTS = {
  ask: "Have you met our guests?",
  partner: {
    plot: "I went past the hall when they were having their supper. They were laughing, the two of them. They had their heads together like boys behind a wall, and when they saw me one of them stood up and began to shout at the other one. I thought that it was odd. I suppose people do strange things when they’re tired.",
    quarrel:
      "I went past the hall when they were having their supper. They’d had the table moved so that they needn’t look at each other, and they were each asking the servant to pass on what they said. The poor boy was exhausted. I sent him to bed and carried the bread in myself.",
  },
  child: {
    plot: "They were nice to me. They asked me what I was learning, and which window was mine, and which one was yours. I said that yours was the one with the balcony. Was that all right? They’d stopped being angry with each other by then.",
    quarrel:
      "One of them told me that the other one was a snake, and then the other one told me that the first one was a donkey. I didn’t know what to say, so I told them about the cat. I think that it helped a bit.",
  },
};

// The child who is old enough to be told about it.
export const CHILD = {
  opens: {
    any: "You’ve got your thinking face on. Is it those people who were here today? I listened at the door for some of it, but then somebody needed the door.",
    guarded: "You don’t have to tell me about it. ... I did hear some of it, though. I was only passing.",
    harsh: "Why did you send them away? You’re the pharaoh. You could have just told them who was right.",
    timid:
      "Are they still angry? I don’t like it when people shout in there, because it comes up through the floor.",
  },
  ask: "What would you do, if you were me?",
  tell: "It’s a hard one. I’m not sure who’s telling me the truth.",
  tellAnswer: {
    any: "I thought that you always knew. ... I think I like it better that you don’t. How do you find out?",
    open: "Then why don’t you ask them that? I’d say, “I don’t know if you’re telling me the truth,” and I’d see what their hands did.",
    guarded: "I can usually tell. People look at you too much when they’re lying. I do it myself.",
  },
  rest: "It’s late. Go to bed, and don’t worry about it.",
  restAnswer: "I wasn’t worried. I only wanted to know. ... Good night, then.",
  good: "I think that you may be right.",
  goodAnswer: {
    any: "Really? You’re not only saying that? Then I want to come tomorrow and hear you say it.",
    guarded: "All right. ... Don’t tell them that it was me.",
  },
  doubt: "And if you were wrong about them, what would you say to them afterwards?",
  doubtAnswer: {
    gentle:
      "I’d say that I was sorry, and I’d let them be angry with me until they’d finished. Is that what you do?",
    harsh: "You can’t say sorry if you’re the pharaoh. Can you? ... Has it ever happened to you?",
    any: "I hadn’t thought of that. I’d want somebody to have told me before, I suppose. Is that why you’re still awake?",
  },
  sleep: "Good night. Thank you for thinking about it with me.",
};

// What a child would do, for each kind of matter. A harsh child and a gentle one don't agree.
export const CHILD_VIEWS = {
  thief: {
    any: "I’d want to know if anybody was hungry. If I took something from the kitchen, it’d be because I was hungry.",
    harsh:
      "I’d send the thief away. If you let one person do it, then I don’t see why everybody else has to ask.",
    guarded:
      "I’d look at the one who told you about it. When something gets broken here, it’s always the one who broke it who comes running first.",
  },
  quarrel: {
    any: "I’d make them share it. That’s what you always tell us to do, and it’s horrible, but it does work.",
    harsh: "I’d take it away from both of them, and then they’d be sorry that they’d ever asked.",
    gentle:
      "I’d ask them if they used to be friends. You don’t get that angry with somebody that you never liked.",
  },
  favour: {
    any: "I’d let them try it for a week. I was bad at the reed pen for a whole year, and nobody sent me home, because I live here.",
    harsh: "I’d say no. They only asked because of who their family is. ... I know. But I’ve got to be here.",
    guarded: "I’d ask why they want to be in this palace, and not in some other nice place with a roof.",
  },
  short: {
    any: "I’d go and count the sacks at the place where they started. It’s no good counting them at the end, because that’s only where you noticed.",
    harsh:
      "The captain was in charge of the boat, so it’s the captain’s fault. That’s what being in charge is for.",
    gentle: "Did anybody ask what the sailors had to eat? It’s nine days, and it’s a boat full of food.",
  },
  will: {
    any: "I’d want to know what their mother was like. If she was the sort of person who said things when she was cross, then perhaps she didn’t mean it.",
    gentle:
      "I’d give the other one something, even if it’s small. It isn’t about the things. It’s about being left out with everybody watching.",
    harsh: "She’s allowed to do what she likes with her own things. Aren’t you going to?",
  },
  oracle: {
    any: "I’d ask the men who carry him. He’s very heavy. I tried to lift the small one once, and he went where he liked.",
    devout:
      "The god said it. I don’t think that you’re allowed to say something else, even if you’re the pharaoh.",
    doubting: "He’s made of wood, though. Somebody was holding the other end of him.",
  },
  husband: {
    any: "I’d ask him something that only he’d know. Like what she sings when she thinks that nobody’s there.",
    gentle:
      "Somebody’s going to be sad whatever you do, aren’t they? I’d try to find out who’d be sad for longest.",
    harsh:
      "If she says that she doesn’t know him, then she doesn’t want him, and I’d send him away. It’s the same thing.",
  },
  runaway: {
    any: "I’d ask why. I ran away once. I only got as far as the ducks, but I had a very good reason.",
    gentle: "I wouldn’t send anybody back to a place that they had to climb over a wall to get out of.",
    harsh: "A promise is a promise. If you say that you’ll work for four years, then it’s four years.",
  },
  nobles: {
    any: "They’ve both got lots of land already. I’d give it to somebody who hasn’t got any, and then they’d both be quiet.",
    harsh: "I’d make them fight for it. ... You could make them play senet for it, then.",
    gentle: "I’d ask the daughter. It was her wedding, and everybody keeps talking about the grass.",
  },
};

// Your doorkeeper, when there are guests in the house.
export const DOOR = {
  ask: "Ask {name} who is on guard tonight.",
  opens: {
    warm: "I’m here myself, Pharaoh, and I’ve put my cousin on the stairs. I don’t sleep when there are strangers in the house. I’d rather be tired.",
    calm: "It’s the usual four, Pharaoh. They change over when the moon’s above the wall. Is there something that you’d like done differently?",
    cold: "They’re all where they’re supposed to be, as far as I know. I haven’t been round to look. It’s been a long day for us as well.",
  },
  bought: " There’s a new man on your stair. I was told that you’d asked for him.",
  sign: {
    plot: "Did either of the guests speak to you?",
    plotSaid:
      "They were both very friendly, Pharaoh. One of them asked me when the guard changes, because he didn’t want to be startled by the noise, and he’d brought me a jar of wine. I haven’t opened it. The two of them carried it over together.",
    quarrelSaid:
      "They each asked me for a bolt on the inside of the door, Pharaoh. They said that it was because of the other one. I found them a chair apiece to put against it.",
    cold: "They said good evening. More than most people do.",
  },
  post: {
    t: "Put a man outside each of their doors until morning.",
    warm: "I’ll do it now, Pharaoh, and I’ll take one of the doors myself. If anybody asks, I’ll say that it’s an honour that we give to important people.",
    cold: "Two more men, at this hour. I’ll wake somebody up.",
    sub: "They may take offence",
  },
  search: {
    t: "Have their rooms searched.",
    sub: "They will take offence, unless you’re right",
    plot: "We’ve looked, Pharaoh. I moved them out into the court and told them that there was a snake. There were two knives, sewn into the lining of a travelling cloak, and a drawing of this corridor with your door marked on it. They’re standing out there now, side by side, and they’re not quarrelling at all.",
    quarrel:
      "We’ve looked, Pharaoh. There were some clean clothes, and a great many letters about the {estate}, and a stuffed cloth lion that somebody’s child had put in for company. They both stood in the court and watched us do it. I don’t think that they’ll forget it.",
  },
  thanks: "Thank you. Go back to the door.",
};

export const SEIZE = {
  t: "Have one of my guests seized.",
  sub: "Settles it before morning",
  text: "I can do it now, Pharaoh, while the house is asleep. Whoever it is will have eaten your bread tonight, and people will talk about that part of it, whatever they’ve done. Which door shall I knock on?",
  one: "{name}’s.",
  both: "Both of them.",
  no: "Neither. Let them sleep.",
  bothPlot:
    "They’d got their sandals on, Pharaoh, and they were sitting in the dark. One of them had a knife, and the other had your corridor drawn on a piece of pot. They’d been told that you always ask your guests to stay. I’ve got them in the boathouse, with a man sitting on each of them.",
  bothWrong:
    "It’s done, Pharaoh. They’re both in the boathouse, and they’re both shouting, and it’s the first time that I’ve heard them agree. They say that they were asked here as guests. I didn’t know what to tell them.",
  release: "Let them go in the morning, and divide the {estate} between them.",
};

export const ATTACK = {
  // Loyal guards, or guards who had been told to watch.
  stopped: {
    text: "Stay where you are, Pharaoh. It’s all over. Your two guests came along the corridor in the dark, in their bare feet, with a knife each. My men were awake, and they let them get as far as the lamp. There never was a quarrel. They came here because everybody knows that you ask people to stay.",
    how: "How long had they been planning it?",
    howSaid:
      "Since they heard about the third time that you did it, Pharaoh. They said so quite openly. They’d thought of climbing the wall, and then somebody told them that they’d only have to disagree about something, and you’d open the door for them yourself.",
    kill: "Then you know what to do with them.",
    killSaid: "It’ll be done before it’s light, Pharaoh, and away from the house.",
    exile: "Put them on a boat, and let everybody see them go.",
    exileSaid:
      "I’ll send them down the middle of the river, Pharaoh, at noon, with their hands tied. I think that a good many people will decide that it’s a bad year for travelling.",
  },
  hurt: {
    text: "Don’t sit up, Pharaoh. It was your guests. The two of them got past the stairs, because the man there had shut his eyes, and one of them reached you before I did. It’s your arm, and it’s deep. They’re both dead. I found them laughing together in the hall this evening, and I didn’t think anything of it, and I’ll never stop being sorry for that.",
    ok: "Send for the doctor.",
  },
  note: {
    stopped: "Two nobles whom you’d asked to stay came to kill you in the night. Your guards were awake.",
    hurt: "Two nobles whom you’d asked to stay came to kill you in the night. You were wounded.",
  },
  // Said by the page at the end of the reign.
  died: "In the morning your two guests’ beds were empty, and the guard was asleep on the stairs. People remembered then that those two, who were supposed to hate each other, had sat up half the night beside one lamp.",
};

export const FLED = {
  text: "You had the one, Pharaoh, and the other has gone over the wall. We found the bed cold and the window open. There was a knife under the pillow. I don’t believe that either of them ever cared about a {estate}.",
  ok: "Then they came for me.",
};

// In the morning, to somebody who was followed.
export const CONFRONT = {
  t: "You were seen last night, {S}. Would you like to tell me about it?",
  breaks: [
    "You had me followed, my lord. ... Then there’s no use in my going on with this. {owns}",
    "I thought that I heard somebody behind me. I told myself that it was a dog. {owns}",
  ],
  holds: [
    "I went to bed, my lord, like everybody else. If somebody has told you something different, then I’d like to know what they were doing out at that hour.",
    "I expect that I was seen, my lord. I walked about for a while. I don’t sleep well before a judgement, and I shouldn’t think that many people do.",
  ],
  honest: [
    "Was I, my lord? Then you’ll know that I hardly slept. I haven’t anything to add to what I told you yesterday, but I’m glad that you went to the trouble.",
    "I’m sorry that somebody had to stand out there all night on my account, my lord. I’d have brought them something to eat, if I’d known.",
  ],
};

export const MORNING = {
  locals: [
    "They’ve all come back, my lord, and they were waiting at the gate before it was light. I don’t think that any of them slept. Do you want to ask them anything else, or have you made up your mind?",
    "Good morning, my lord. I’ve sent for them all again and had them stand where they stood yesterday, so that we can go on from where we stopped.",
  ],
  nobles: [
    "Good morning, my lord. They’ve both had breakfast, and neither of them left anything. They say that they’ve never slept better, and they’d like to know what you’ve decided.",
  ],
  boats: [
    "They’ve come up from their boats, my lord, and they’ve each brought more people with them than yesterday. Do you want to ask them anything else, or have you made up your mind?",
  ],
};

// Months later: a child who was asked what they'd do has had to settle something without you.
export const CHILD_JUDGES = {
  gentle:
    "I had to be the judge today. Two of the kitchen boys both wanted the same ball, and they came to me, because you were busy. I told them that I’d need a night to think about it, like you do. In the morning they’d made it up already. Is that supposed to happen?",
  harsh:
    "I had to be the judge today. One of the kitchen boys had taken the other one’s ball, and they came to me, because you were busy. I did what you did, that time when you couldn’t sleep. I sent him home. He cried all the way across the yard. Did yours cry?",
  proud: "It happens more often than you’d think. You did it well.",
  proudAnswer: "I didn’t do anything, though. ... Is that the trick?",
  think: "Did you ask him why he’d taken it?",
  thinkAnswer: "No. ... I could still ask him. He only lives behind the bakery. Will you come with me?",
  hard: "It’s part of it. You’ll get used to it.",
  hardAnswer: "All right. ... I don’t think that I want to get used to it very fast.",
};
