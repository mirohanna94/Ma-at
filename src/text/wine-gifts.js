// What people say when the pharaoh brings them a jar of wine or some gold, what is known about them beforehand, and what is
// heard of it months later. {n} is whoever it was given to, {sir} is what they call the pharaoh, and {he}, {him} and {his} go
// by who they are.
export const GIVE = {
  t: "I’ve brought you something.",
  sub: "Wine from the cellar, or gold",
  opens: {
    priest:
      "For me, Pharaoh, or for the god? I ask because he usually gets it first, and I get to look at it.",
    general:
      "For me, Pharaoh? What have I done? Or is it for something that I’m about to do? You’d better tell me before I sit down.",
    governor:
      "For me, great lord? I’ve had two pharaohs before you, and one of them once gave me a fish. I’m sorry, I’ll be quiet. What is it?",
    noble:
      "Something for this house, Pharaoh? You ought to have told me, and I’d have had somebody sweep the step.",
  },
  wine: "A jar of wine. It says “{label}”.",
  wineSub: "Costs 1 wine",
  gold: "A gold ring, for you and not for your office.",
  goldSub: "Costs 2 gold",
  neither: "It can wait for another day.",
  neitherAnswer: "Then I’ll go on wondering about it, Pharaoh. I expect that you meant me to.",
};

// By what they make of wine, and then by who they are.
export const TAKES_WINE = {
  likes: {
    priest:
      "You’ve carried that up here yourself, Pharaoh? Let me see the writing. Oh, I know that hill. My uncle had a wall at the bottom of it, and we used to sit on it as boys and wait for somebody to drop a bunch. I won’t give this one to the god. I’ll tell him about it instead.",
    general:
      "Now, that’s a gift, Pharaoh. My father used to say that you can’t trust a man who gives you a sword, because he’s thinking about what you’ll do with it. Nobody ever gave anybody a jar of that and wanted something bad to happen. Have you got time? There’s a cup here somewhere, and I’ll wash it.",
    governor:
      "Oh, great lord. Is it one of the good ones? I can hear that it is. You tilt it, like this, and it moves as if it had all day. I’ll have to hide it from my brother-in-law. He can find a jar like this through a wall.",
    noble:
      "I tell everybody that I only keep wine for guests, Pharaoh, and there’s nobody here tonight but the two of us, so you’ll have to be the guest. Sit down. I’ve been wanting to talk to somebody who doesn’t want anything from me. ... You don’t, do you?",
  },
  thin: {
    priest:
      "That’s kind of you, Pharaoh. I’ll just try it. ... Yes. It’s wet. I’ll put it with the others that we use for washing the steps, if nobody minds.",
    general:
      "I’ll open it now, Pharaoh, and we’ll ... ah. Has somebody had this before me? No, no, it’s the thought. I’ve drunk out of ditches. I’ve drunk out of better ditches.",
    governor:
      "It’s, well, great lord, it’s certainly wine. I can see where it was going. I’ll keep it for when my wife’s family come.",
    noble:
      "From your own cellar, Pharaoh? Then I’m sorry for you. If this is what you drink up there, I’d better give you some of mine to take home.",
  },
  offended: {
    priest:
      "No, Pharaoh. I’ll ask you to take it away again, and I’ll try to believe that nobody had told you. I haven’t touched it since I was nineteen, and there’s a man in Thebes who walks with a stick because of what I was like before that.",
    general:
      "I don’t drink, Pharaoh. I’ve buried eleven men who did, and not one of them was killed by an enemy. If a captain of mine brought that to my tent, I’d send him home. I can’t send you home. But I’d like you to know that I thought of it.",
    governor:
      "I’m sure that it’s meant well, great lord. It’s only that I’ve spent twenty years telling people that I can’t be bought with a jar of wine, and now there’s a jar of wine on my table, and the door’s open, and that’s my clerk going past.",
    noble:
      "My father had a jar like that beside his bed, Pharaoh, and another one under it. I ran this house from when I was twelve. Would you mind taking it back to the boat before the servants see it?",
  },
  gold: {
    priest:
      "Wine. Yes. How thoughtful. Put it there, Pharaoh, next to the other ones. No, a little to the left, or they’ll fall. I sometimes wonder what a temple would have to do for somebody to bring it anything heavier.",
    general:
      "Very good, Pharaoh. The men will be glad of it. ... No, I like it well enough. It’s only that wine’s gone by the morning, and I’ve got a roof that lets the rain in and three daughters. I don’t know why I’m telling you that.",
    governor:
      "Thank you, great lord. I’ll put it down in the book, as I have to. One jar. What do you suppose that it’s worth? I’m only asking for the book.",
    noble:
      "Ah, wine, Pharaoh. We make our own here, you know. No, I’m very grateful. The last pharaoh’s father gave this house a collar, and it’s still talked about. But wine’s very nice too.",
  },
};

export const TAKES_GOLD = {
  likes: {
    priest:
      "It’s handsome, Pharaoh, and I’ll wear it when I have to stand next to people who have two. I’m not a man for rings. They catch on the curtain when I’m opening the god’s door.",
    general:
      "I’ll wear it, Pharaoh, and thank you. It’ll have to come off for the bow. I’d been hoping that it was something that we could sit down with, but I know that a ring lasts longer.",
    governor:
      "It’s very fine, great lord. I shan’t know which hand to put it on. I’ll be honest, I’d thought for a moment that you had a jar behind your back.",
  },
  offended: {
    priest:
      "It’s for me, and not for the temple? Then I’ll thank you, Pharaoh, and I’ll wear it on the days when I’m cross with you, so that I remember.",
    general:
      "That’s more than I’m used to, Pharaoh. I’ll wear it where they can see it. It does them good to know that you can end up with something other than a scar.",
    governor:
      "I’ll write it down, great lord, so that nobody can say that I didn’t. Then I’ll wear it, and I’ll be very hard on the next person who offers me one.",
  },
  gold: {
    priest:
      "Oh. Oh, now that’s a proper weight. The god will be so pleased for me, Pharaoh. I’ll say your name twice in the morning, and I’ll say it at the front, where people can hear.",
    general:
      "That’s real, isn’t it, Pharaoh? I’m not going to bite it in front of you. I’ll do it when you’ve gone. You’ve a better idea of what a man needs than all three of your scribes together, and they wrote to ask me.",
    governor:
      "Great lord! No, I couldn’t. I couldn’t possibly. It fits, look. I’ll have to think of a reason to point at things.",
  },
};

// The vizier has seen everybody eat. Somebody who gives little away can leave him guessing.
export const WHO_LIKES_IT = {
  t: "Who at court would be glad of some wine?",
  open: "It depends on whom you’re thinking of, my lord. I sit at the end of the table, where the lamps aren’t so good, and nobody remembers that I’m there. What would you like to know?",
  about: "What does {n} do with a cup?",
  knows: {
    likes:
      "Holds it up to the lamp first, my lord, and then doesn’t say anything for a while. At the harvest supper {n} asked the boy which jar it had come from, and then asked him his name, and then asked him whether there was any left.",
    offended:
      "Turns it over, my lord, as soon as he sits down, and puts his hand on it. The boys who pour know to go round him. A new one didn’t, last year, and {n} got up and left before the goose.",
    gold: "Drinks it, my lord, and looks at the cup. I’ve seen {n} turn one round to find the maker’s mark. When we had the plain clay ones out, he hardly stayed for the meat.",
  },
  guesses: {
    likes:
      "I couldn’t tell you, my lord. It’s empty at the end of the evening, but {n} sits beside a very large pot of lilies, and I’ve had my doubts about the lilies.",
    offended:
      "I couldn’t tell you, my lord. {n} lifts it when everybody else does, and I’ve never seen it go down. It may be that he’s careful. It may be that somebody told him about your grandfather’s cook.",
    gold: "I couldn’t tell you, my lord. {n} drinks what he’s given, and says that it’s very good, and says the same thing in the same voice about the bread.",
  },
  another: "And {n}?",
  enough: "That’s all that I wanted to know.",
};

// In somebody else's city, whoever carries the cups knows.
export const ASK_THE_CUPS = {
  t: "Ask the girl with the jug what they drink in this house.",
  likes:
    "Everything, Pharaoh, but slowly. When there’s a good one, we’re all told to go to bed, and we can hear {n} telling the cat about it.",
  offended:
    "I carry water, Pharaoh. It’s a nice jug, so people don’t ask. If a guest brings wine, {n} thanks them and goes very white, and I have to pour it out behind the stable. The donkeys like it there.",
  gold: "Whatever people bring, Pharaoh, and we’re to say who brought it and what it would have cost. {n} has a list. The ones at the bottom don’t get asked again.",
};

// ---- Months later ----

export const LATER = {
  servant: "Servant in {n}’s house",
  merchant: "Wine seller at the harbour",
  cook: "Cook in {n}’s house",

  likes:
    "{n} doesn’t know that I’ve come, Pharaoh. It’s about the wine that you sent. {He} said that it was too good for one person, so {he} asked the neighbours in, and there’s one of them that {he} hadn’t spoken to for six years, because of a wall. They sat out there until it got light. They’ve taken the wall down. I’m the one who has to look after the goats now that there isn’t a wall, and I wondered whether you had any more of it, or whether you had a gate.",
  likesGate: "Send them a gate.",
  likesGateAnswer:
    "A gate from the pharaoh, for goats. They’ll have it painted, you know, and then nobody will want it opened. Thank you. I’d better think of a way to say how I got it.",
  likesMore: "There’s another jar where that came from.",
  likesMoreAnswer:
    "Then I’ll carry it home on my back, Pharaoh, and I’ll sing the whole way, and I’ll tell the goats that it’s their own fault.",
  likesCount: "Has anybody else at court heard about it?",
  likesCounted:
    "All of them, Pharaoh. They’ve each worked out what they weren’t given. I don’t know who told them. It may have been the singing.",

  drinks:
    "I’m the cook at {n}’s, Pharaoh. You’ve been very kind to that house, and I’m not here to say that you haven’t. It’s only that {he} used to have one with {his} supper, and then {he} had one instead of {his} supper. Yesterday {he} came down to the kitchen to say how good the goose was, and we hadn’t cooked it yet. {He}’s fond of you for it. I’d nearly like it better if {he} weren’t.",
  drinksStop: "There’ll be no more from me. I’ll tell {him} why myself.",
  drinksStopAnswer:
    "{He}’ll be angry, Pharaoh, and {he}’ll say that somebody has been telling tales. I’ll say that it was me. I’ve got a sister I can go to. And then I think that {he}’ll eat something.",
  drinksGo: "{He}’s a grown {man}. Let {him} have it.",
  drinksGoAnswer:
    "Yes, Pharaoh. I only thought that somebody ought to say it once, out loud, in a room with a pharaoh in it.",
  sober:
    "I came to tell you that the goose got eaten, Pharaoh. All of it, and then {he} asked what the bones were for. It’s been three months. {He} says that {he} can hear the birds in the morning and that {he} doesn’t care for them. {He} asked me to bring you a cake. {He} made it. You needn’t eat it.",
  soberEat: "Give it here. I’ll eat it while you watch.",
  soberEatAnswer:
    "All of it, Pharaoh? I’ll tell {him}. I’ll tell {him} that you didn’t make a face, either, and I’ll say it quickly.",
  worse:
    "It’s {n}’s cook again, Pharaoh. {He} fell on the stairs, with a lamp. {He}’s all right, and the stairs are all right, but the boy who picked {him} up has burned his hands, and he’s the one who used to play the harp. {He} sits beside him all day now. {He} hasn’t had a cup since. I thought that you’d want to be told, because it was your name on the jar.",
  worsePay: "I’ll pay for the boy, for as long as he needs it.",
  worsePayAnswer:
    "He’ll want to know what he’s supposed to do for it, Pharaoh. He’s like that. I’ll say that he can teach somebody else where the strings are.",
  worseSay: "I never told anybody to drink on the stairs.",
  worseSayAnswer: "No, Pharaoh. I’ll tell him that, shall I, or shall I tell {n}?",

  offended:
    "I’ve brought your jar back, Pharaoh. {n} asked me to. It hasn’t been opened. I was told to put it down in front of you and to say nothing at all, but it’s a long way, and I’ve been carrying it since the morning, so I’m going to say it. {He} kept it for two nights. {He} had it on the table with a lamp behind it, and {he} sat there and looked at it, and on the second night {he} called us all in and asked us to sit there too.",
  offendedSorry: "I didn’t know. Tell {him} that I’m sorry, and that I’ll say it to {him} as well.",
  offendedSorryAnswer:
    "I’ll tell {him}, Pharaoh. I shouldn’t have said anything, so you’ll have found out some other way. Perhaps a fisherman told you. There are a lot of fishermen.",
  offendedRiver: "Then we’ll pour it into the river, you and I, so that it’s gone.",
  offendedRiverAnswer:
    "Now, Pharaoh? With me? Then I can say that I saw it go. That’ll be the first thing that {he} asks me. ... The fish are coming up to look. I hope that none of them has to be anywhere in the morning.",
  offendedKeep: "It’s a good jar. Put it back in the cellar.",
  offendedKeepAnswer:
    "In the cellar. Yes, Pharaoh. I’ll say that it was received. I think that’s the word that people use.",
  water:
    "{n} has sent you something, Pharaoh, and I wasn’t told that I couldn’t say what it is. It’s water. It comes from the well at the house where {he} was born, and you’re to have it cold. {He} says that it’s what {he} gives to people {he} means to go on knowing.",
  waterDrink: "Then I’ll drink it now, and you’ll have a cup with me.",
  waterDrinkAnswer:
    "It’s just water, isn’t it, Pharaoh? I’ve been carrying it for two days, and I’d started to think that it must be something else.",

  gold: "Great Pharaoh, I’ve got a jar here that I’d like to sell you, and I want to be honest with you before we begin. It’s got your name on it. I bought it last week, from the back door of a very good house, and I’m not going to say whose. {He} asked for gold, and {he} counted it twice. But I thought to myself, who’d want it more than the person who’s on it?",
  goldBuy: "I’ll buy it. Then I’ll send it to {n} again.",
  goldBuySub: "Costs 1 gold",
  goldBuyAnswer:
    "I never said that it was {n}, great Pharaoh! I never said the name. Again, you say? Then I’ll keep my shop open late, because I expect that I’ll be seeing it.",
  goldRing: "Keep it. And take {n} this, from me, with a word about roofs.",
  goldRingSub: "Costs 2 gold",
  goldRingAnswer:
    "It’s a ring. I’m to give this to a person who sells pharaohs’ wine at the back door? I’ve got into the wrong trade, great Pharaoh. I ought to have been offended by things.",
  goldLeave: "Sell it to whoever wants it, and tell them where it came from.",
  goldLeaveAnswer:
    "The whole harbour, great Pharaoh? By tomorrow? I can do it by tonight. Oh, {he}’ll go the colour of a brick.",
  jarAgain:
    "You’ll remember me, great Pharaoh, and you’ll remember this. It came back on the fourth day. Then I sold it to a captain, and he gave it to his wife’s father, and he gave it to {n}, for a favour. So that’s three times now that I’ve bought it. Nobody has ever opened it. I don’t think that there’s a jar in Egypt that has made so many people so happy.",
  jarOpen: "Open it. I want to know what’s in it.",
  jarOpenAnswer:
    "Shall we? I’ll use my knife. ... Well, that’s gone off, great Pharaoh. That’s been vinegar for a year. Don’t tell anybody, will you? I’ve got a buyer.",
  jarKeep: "Leave it shut, and let it go round again.",
  jarKeepAnswer:
    "You’re a wise pharaoh, and I’ll see you in the spring. I’ve started putting a little scratch on the bottom each time.",
};
