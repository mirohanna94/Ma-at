// Words for copper goods: what the coppersmiths make when it isn't weapons, and the people who come to court about it.
export const GOODS_NOTES = {
  made: {
    homes:
      "The coppersmiths of {city} have made bowls, razors and mirrors out of {copper} copper, and boats are taking them to every city.",
    tools:
      "The coppersmiths of {city} have made chisels and saws out of {copper} copper for the people who build and carve for you.",
    temples:
      "The coppersmiths of {city} have made doors and vessels for the temples out of {copper} copper, with your name on them.",
    abroad:
      "The coppersmiths of {city} have made plates out of {copper} copper, and they’ve been sold abroad for {gold} gold.",
  },
  good: "The coppersmiths of {city} have stopped burning their fingers. People have begun to ask for their work by name.",
  best: "{city} has become known for its copper. It’s said that a bowl from there rings for as long as you can hold your breath.",
};

// The part of the stones in the court for the people who make these things.
export const GOODS_SHOP = {
  empty: "All of your copper is for weapons, because nobody makes anything else out of it.",
  gain: {
    homes: "+bowls and mirrors from {things}",
    tools: "+tools from {things}",
    temples: "+doors and vessels from {things}",
    abroad: "+plates to sell, from {things}",
  },
  tools: "Good tools help your builders, stonecutters and carvers do {more}% more",
  share: "They share the copper with the people who make your weapons",
  what: "What should the copper be made into?",
  makes: {
    homes: ["Bowls and mirrors", "For people’s homes. People everywhere will be happier"],
    tools: ["Tools", "Your builders, stonecutters and carvers get more done, until the tools wear out"],
    temples: ["Doors and vessels for temples", "The priests will be pleased, and so will the gods"],
    abroad: ["Plates to sell abroad", "Brings in gold, and more of it if your merchants do the selling"],
  },
};

const SMITH = "Master of the coppersmiths";

export const MIRROR = {
  smith: SMITH,
  open: "This is the first one that came out right, Pharaoh, so I’ve brought it to you. It’s a mirror. You pour it thick, and you hammer it, and then somebody sits and rubs it with ash and oil for nine days until there’s a face in it. A woman called Tameri did the rubbing. On the ninth day she stopped and looked at it for a long time, and then she asked me who that was. She’d never seen herself, Pharaoh, except in the river, and the river moves.",
  asks: [
    {
      t: "What did you tell her?",
      text: "I told her that it was Tameri, Pharaoh. She said that she’d thought she looked more like her mother. Then she did her hair, and gave it back to me, and went on rubbing.",
    },
    {
      t: "Who will buy the others?",
      text: "At first it’ll be people who’ve got one already, Pharaoh. A mirror costs what a man like me earns in a month. But if you keep on sending us copper then we’ll be making them for people who’ve never thought of owning one, and I’d like to see that. I’d like to be standing there.",
    },
  ],
  well: "Hang it up beside the well, where anybody can look.",
  wellAnswer:
    "Beside the well? There’ll be no water fetched before noon, Pharaoh. I’ll fix it to the wall with a big nail, because I know my neighbours, and I’ll put it low enough for the children.",
  hers: "It belongs to the woman who made it shine.",
  hersAnswer:
    "To Tameri? She’ll think that I stole it, Pharaoh. You’ll have to let somebody write it down. I’m glad, though. I was going to feel bad every time I walked past her, and I walk past her all day.",
  keep: "I’ll keep it here, in the palace.",
  keepAnswer:
    "Then I’ll polish it once more before I go, Pharaoh, because I’ve had my thumb on it. Don’t let anybody clean it with sand. They always think that sand will be all right.",
};

export const LATER_MIRROR = {
  well: {
    role: "Old man from {city}",
    open: "It’s about the mirror by the well, Pharaoh. I’d been going past it for a month with my eyes on my feet, because I’m past the age for that sort of thing. Then my grandson turned my head round. I hadn’t seen my face since I was married, and that was in somebody else’s mirror, and I had all of my hair. Do you know who was looking at me? It was my father. He’s been dead for thirty years. I said good morning to him before I could stop myself.",
    first: "What did he look like?",
    firstAnswer:
      "Tired, Pharaoh, and pleased about something. I never saw him look pleased when I was a boy. So now I don’t know whether it’s his face that I’m seeing or mine. I go there most mornings, before the women come, and we don’t say much.",
    second: "Then nobody is ever to take that mirror down.",
    secondAnswer:
      "I’ll tell them so, Pharaoh. There was a man who offered the smith a goat for it last week, and I think that I may have hit him with my stick.",
  },
  hers: {
    role: "Woman from {city}",
    open: "I’m Tameri, Pharaoh. You gave me a mirror, and I’ve come to tell you what I did with it, before somebody else tells you. I had it for a month and I looked at it every night. Then my sister was going to be married, and I lent it to her, and after that everybody wanted it. So now when a girl is married she gets it for the day, and she pays me with an egg. I’ve got eleven hens, Pharaoh. I don’t know if that’s allowed.",
    first: "What do the girls say when they see themselves?",
    firstAnswer:
      "Most of them don’t say anything, Pharaoh. They touch their nose. One of them cried because she was pretty, and nobody had ever told her, and she said that it would have been useful to know.",
    second: "You own it, so you can do as you like with it.",
    secondAnswer:
      "Then I’ll put it up to two eggs, Pharaoh. No, I won’t. But I’ll go home and say that you said I could, and I’ll enjoy that nearly as much.",
  },
  keep: {
    role: "Your child, {age}",
    open: "I found the mirror that you’ve got. I was looking in it and doing faces, and I did your face, the one for when somebody’s talking and you want them to stop. I did it so well that I got frightened. Can I ask you something? When you’re doing that one, are you really cross, or are you only doing it?",
    first: "Mostly I’m only doing it.",
    firstAnswer:
      "I knew it. I’m going to practise it, then, for when I need it. You mustn’t tell the others that it isn’t real, because it works on them. It worked on me until just now.",
    second: "Show me the face.",
    secondAnswer:
      "There. ... Why are you laughing? You’re not supposed to laugh, you’re supposed to stop talking. All right. Now you do me.",
  },
};

export const CHISELS = {
  role: "Scribe of the tools at {city}",
  open: "I give out your copper chisels in the morning, Pharaoh, and I take them back when they’re blunt, and I weigh them both times. A chisel loses a little when it’s sharpened, and I allow for that. But every one that comes back from a stonecutter called Pasen has lost three times as much as the others. Somebody is filing them. It’s only a few crumbs a day, and it’s been going on since the flood. I put all of it together on my scale last night, and it comes to a good knife.",
  asks: [
    {
      t: "Does he work badly?",
      text: "No, Pharaoh, and that’s what kept me awake. He’s the first there in the morning. I thought for a while that he might be wearing them out faster because he works harder, and I’d have liked to be able to write that down. So I tried it for myself, on the same stone, for a whole day. My hands still hurt, and the chisel weighed what it should.",
    },
    {
      t: "What does he do with it?",
      text: "I followed him, Pharaoh, and I’m not proud of it. He takes it to a woman at the market who melts it and gives him barley. He’s got six children, and a brother’s three as well since the winter. The ration for a stonecutter doesn’t know anything about the brother’s three.",
    },
  ],
  punish: "He’s been stealing from me. Take him off the work.",
  punishAnswer:
    "I’ll tell him in the morning, Pharaoh, before I’ve given the chisels out, so that he doesn’t have to hand one back in front of everybody. I expect that the others will be very careful with theirs for a while. They’ll be careful with me as well.",
  feed: "Give him grain for nine children, and weigh the next one yourself.",
  feedAnswer:
    "For nine. I’ll write it as a mistake in the ration, Pharaoh, because then it’s my mistake and nobody has to say the other word. And I’ll weigh his next one twice. I hope that it’s heavy. I’ve never hoped that about a chisel before.",
  quiet: "Let him know that you weigh them, and say nothing more.",
  quietAnswer:
    "I could leave the scale out where he can see it, Pharaoh, with his name next to it. He can’t read, but he knows what his name looks like. Then it’s up to him.",
};

export const LATER_CHISELS = {
  punish: {
    role: "Scribe of the tools at {city}",
    open: "The chisels all come back at the right weight now, Pharaoh, and I thought that I’d be pleased. But the work goes more slowly. It turns out that when a stone was going to split, it was Pasen who heard it first, and he’d hold up his hand and everybody would stop. Nobody holds up their hand now. We’ve lost two good blocks, and yesterday a man’s foot. They haven’t said a word to me about it. They only put the chisels down on my table very gently.",
    first: "Send for him, and give him his place back.",
    firstAnswer:
      "I was hoping for that, Pharaoh, so I’ve already asked where he is. He’s been carrying water for a brickmaker. I’ll go myself. I don’t know what I’m going to say, but I think that I’ll take the scale off the table first.",
    second: "A thief is a thief, even if he has good ears.",
    secondAnswer:
      "Yes, Pharaoh. That’s what the rule says, and I’m the one who wrote it out for them. I’ll tell the others to listen harder.",
  },
  feed: {
    role: "Stonecutter from {city}",
    open: "My name’s Pasen, Pharaoh. I was told that there’d been a mistake in my ration, and that it was the scribe’s mistake, and that man has never made one in his life. So I sat down and thought about it, and I got very hot. This is a knife. It’s made from what I took. I bought it back from the woman at the market, bit by bit, and I had it made up so that it would be one thing and I could hand it to you.",
    first: "Keep it. You’ll need a knife with nine children.",
    firstAnswer:
      "I can’t keep it, Pharaoh, my wife would ask where it came from, and then I’d have to tell her all of it. ... I’ll tell her all of it. All right. Then it can be the bread knife, and everybody can have a look at it.",
    second: "Give it to the scribe, and let him weigh it.",
    secondAnswer:
      "He’ll like that, Pharaoh. He’ll put it on the scale and he won’t look up, and then he’ll say that it’s correct. I’d sooner have that from him than have a man put his arm round me.",
  },
  quiet: {
    role: "Scribe of the tools at {city}",
    open: "I left the scale out, Pharaoh, the way we said. For three days Pasen’s chisels came back as light as before. On the fourth day it was heavier than when I’d given it to him. I weighed it four times. He’d fixed a crumb of copper back on to the end of it, with resin, and he’d done it very badly. I don’t know what to write. There isn’t a column for a chisel that gets heavier.",
    first: "Write that it was correct.",
    firstAnswer:
      "I’ll do that, Pharaoh. And the next one too, because I think that there are going to be a lot of them. At that speed he’ll have paid it back in about two years. I’ve decided not to notice the resin.",
    second: "Ask him why he needed it.",
    secondAnswer:
      "I did ask, in the end, Pharaoh, and it took him a long time to say it. He’s feeding his dead brother’s children. I had it in my own lists that the brother was dead, and I’d crossed out the ration, and I’d never once thought about who was going to eat with whom.",
  },
};

export const CHEAP = {
  role: "Trader from across the river",
  open: "I hear that you’re always short of copper, Pharaoh, so I’ve brought you some. It’s good and old, and I can let you have it for half of what it costs to dig. There are bowls, and a jug, and some of it’s already in pieces, as you can see. It’s from a house that’s being cleared out. The people there don’t need it any more. I’d only ask that your smiths melt it soon, because it takes up a lot of room.",
  asks: [
    {
      t: "There’s a name on this jug.",
      text: "Is there? I can’t read, Pharaoh. It’ll be the name of whoever had it. People do put their names on things, and then they die, and then somebody has to do something with the jug. It’ll come off in the fire. They always come off in the fire.",
    },
    {
      t: "Whose house was it?",
      text: "It was an old family, Pharaoh. Very quiet people. I never met them. I deal with a man who deals with a man, and I’ve found that everybody sleeps better if it stays like that. It’s on the west side. ... Everything’s on the west side somewhere, isn’t it, if you’re standing far enough east.",
    },
  ],
  buy: "I’ll take it. Copper is copper.",
  buySub: "Costs 1 gold, and brings 3 copper",
  buyAnswer:
    "That’s how I see it too, Pharaoh. I’ll have it carried to {city} tonight. There’s no need to write anything down for me, I’ve got a very good memory. If I come across any more old families, I’ll think of you first.",
  trace: "This came out of a tomb. You’re going to show the Medjay which one.",
  traceAnswer:
    "A tomb? I’m as surprised as you are, Pharaoh. ... I’ll have to think about where it was. No, there’s no need to call anybody else in. It’s come back to me. I can see it quite clearly.",
  away: "Take it away, and don’t come back.",
  awayAnswer:
    "I’m going, Pharaoh. I’d thought that you’d want to have the first look at it, that’s all. There are plenty of people who’d like a bowl and don’t read.",
};

export const LATER_CHEAP = {
  buy: {
    role: "Widow from {city}",
    open: "I bought a bowl, Pharaoh, from the new ones that your smiths have been making. It’s a good bowl. But when I hold it to the light I can see writing on the inside, very faint, where it hasn’t all gone in the fire. I had my nephew read it to me. It says that it was given to a woman called Iset by her husband, so that she’d have something to drink from over there. I’ve been eating my lentils out of it, Pharaoh. I don’t know what to do. I can’t eat, and I can’t throw it away.",
    first: "It was my doing. I’ll have bread and beer taken to her tomb.",
    firstAnswer:
      "Then she’ll have something to drink again, and she’ll know who it was from. Thank you, Pharaoh. I’d have been angrier if you’d told me that you didn’t know. I’ll take her the bowl myself, if somebody will show me where she lives. I mean, where she is.",
    second: "Your nephew reads badly. It’s only a scratch.",
    secondAnswer:
      "He’s the best in his class, Pharaoh. ... But I expect that you’re right. It’s an old habit that we have, reading things. I’ll put a cloth over it.",
  },
  trace: {
    role: "Captain of the Medjay",
    open: "The trader took us to it, Pharaoh. He walked us straight there in the dark without a lamp, which I thought was interesting. There’s a hole under the back wall that a boy could get through. They’d left the coffins alone, and they’d taken everything that was copper, down to the hinges. We waited beside it for two nights, and we caught four men coming back for the rest. Two of them cut tombs for a living, Pharaoh, and one of the two had helped to cut this one.",
    first: "Why would a man rob a tomb that he’d made?",
    firstAnswer:
      "I asked him that, Pharaoh. He said that he’d been paid for the work in grain, and the grain was eaten by the winter, and he’d gone on thinking about what was lying in there behind a wall that he could have taken down in his sleep. He asked after the plaster. He wanted to know if it had held.",
    second: "Put back everything that was hers, and close it.",
    secondAnswer:
      "It’s being done, Pharaoh. The jug’s gone back beside her with the name to the front. I’ve had the wall made twice as thick. I’d like to say that nobody will ever get through it, but the men who built it for me were all looking at it very carefully.",
  },
};

export const FETCH = {
  open: "I need copper, Pharaoh, and I need it now, not when the donkeys next feel like walking. My men have got sticks with the ends burned hard. And I went home last night, and my wife gave me my supper in a copper bowl, and I sat there and looked at it and thought, that’s two spears. There’s a bowl like that in every street in Egypt, because you put it there. Let me send people round to fetch them.",
  asks: [
    {
      t: "How many men would it arm?",
      text: "About {men}, Pharaoh. They won’t be pretty, because it’s thin stuff and it’s been hammered twice. But a man who’s holding something that was made to be a spear stands in a different way from a man who’s holding a stick. The other side can see it.",
    },
    {
      t: "What does your wife say about it?",
      text: "She said that I could have the bowl when I’d finished washing it, Pharaoh. And then she asked whose bowls we’d be taking first, and whether it would be the ones from the big houses or the ones from the small houses. I said that I’d ask you.",
    },
  ],
  take: "Send them to every house, and take what there is.",
  takeAnswer:
    "They’ll start tonight, Pharaoh. I’ll tell them to knock. There’s bound to be some shouting, but it’s better that they shout at us now than that they shout for us later on.",
  ask: "Ask for them. Nobody is to be made to give one up.",
  askAnswer:
    "Ask? I’ve never done it like that, Pharaoh. I’ll put a basket down in front of each temple and see what’s in it in the morning. My wife’s bowl can go in first, so that it isn’t lonely.",
  no: "No. I gave them those bowls, and I won’t take them back.",
  noAnswer:
    "Then we’ll use sticks, Pharaoh. They’re good sticks. I’ll tell the men that people at home have still got something to eat out of, and I hope that it warms them up as much as it does you.",
};

// What is said in the towns, shown over them on the map. The first is by the game's designer.
export const TOWNS_SAY = {
  taken: {
    others:
      "They stand in line with all their copper plates and finery. Your name is mentioned, and not kindly.",
    warriors:
      "Nobody had to knock here. They’d put their plates out on the road before the soldiers came, and the old men said that it was about time.",
  },
  kept: {
    warriors:
      "They’ve heard that you wouldn’t ask for the bowls. Somebody here has a son in the army, and he’s carrying a stick.",
  },
};

export const LATER_FETCH = {
  take: {
    role: "Woman from {city}",
    open: "Your soldiers came for my mirror, Pharaoh. He was a polite boy, and he had a list. I told him that it was my mother’s, and he said that they’d been told people would say that. It was true, though. It was her mirror before you ever sent any. He asked me if I wanted to look in it once more before he took it. I said no, and I’ve been sorry about that every day. I only want to know one thing. Did somebody at least get to be alive because of it?",
    first: "Yes. There are men at home tonight because of it.",
    firstAnswer:
      "Good. Then I’ll think of it like that. I’ll think that there’s a man somewhere who’s eating his supper with his boots off, and he doesn’t know that it’s because of my mother. She’d have asked him if he’d washed his hands.",
    second: "I don’t know. Let my smiths make you another one.",
    secondAnswer:
      "You could have said yes, Pharaoh, and I’d have believed you. I’ll take the mirror. It won’t have her in it. But I like it better that you didn’t know than I would have liked it if you’d told me something nice.",
  },
  ask: {
    role: "Priest from {city}",
    open: "I looked after one of the baskets, Pharaoh, so I saw who came. The first night there was only the commander’s bowl in it. On the second night somebody put in a razor. Then an old woman came who can hardly walk, and she’d brought a needle. One needle. She put it in as if it were heavy. After that they couldn’t get to the basket, there were so many of them. I’ve never seen people so pleased to be giving something away.",
    first: "Did you keep the needle?",
    firstAnswer:
      "I did, Pharaoh. I’m supposed to say that I gave it to the smiths. I’ve got it here, inside my collar. I thought that if anybody ever tells me what people are like, I’ll be able to take it out and look at it.",
    second: "When this is over, they’ll get back what they gave.",
    secondAnswer:
      "I’ll write it down for them, Pharaoh. Some of them won’t want it. A man told me that he’d put in his bowl so that his son would have a spear, and that he’d be happy to drink out of his hands until the boy came home.",
  },
};

export const BEATEN = {
  smith: SMITH,
  open: "I’ve come to ask for something that isn’t my business, Pharaoh. There’s a store beside the barracks, and it’s full of spears. I know them, because my people made most of them. They’ve been standing there with nobody to frighten, and they’re turning green. Let me have some of them back. I can have a spear in the fire and out again as a razor before you’ve finished your breakfast, and there’s a whole street of men in {city} who’d be grateful for a shave.",
  asks: [
    {
      t: "What does the commander say?",
      text: "He says that the day after I’ve melted them somebody will come over the hill, Pharaoh. And he may be right. I can’t prove to him that nobody’s coming. But he’s been saying it for as long as I’ve known him, and in all that time I’ve been shaving with a piece of flint.",
    },
    {
      t: "Doesn’t it trouble you to melt your own work?",
      text: "I made the first of those when my son was born, Pharaoh, and I remember that I couldn’t stop thinking about where the point was going to go. I never think about where a bowl’s going to go. So no, it doesn’t trouble me. I’d sleep better.",
    },
  ],
  half: "Take half of them, and make things for people’s homes.",
  halfAnswer:
    "Half! I’d have been happy with ten, Pharaoh. I’ll take the green ones first, so that the commander has less to cry about. He can come and choose himself a bowl.",
  all: "Take them all. Nobody is coming.",
  allAnswer:
    "All of them? ... I’ll do it, Pharaoh, and I’ll do it gladly. I’ll only say that my hand shook a little when you said that nobody’s coming. I’m going to leave one over my own door.",
  none: "They stay where they are, green or not.",
  noneAnswer:
    "Then let me send a boy to oil them, Pharaoh. If they’ve got to stand there, they may as well be spears.",
};

export const LATER_BEATEN = {
  role: SMITH,
  open: "I’ve brought you a razor, Pharaoh, and I want you to look at it closely. You see that line, down near the handle? That’s the edge of the old spear. I could have beaten it out, but when I showed people, they asked me to leave it in. Now they all want the ones with the line. There’s a barber in {city} who tells everybody that he’s holding them down with a weapon of war. They sit much more still.",
  first: "I’ll use it myself tomorrow morning.",
  firstAnswer: "Then I’d go carefully round the chin, Pharaoh. It remembers what it was.",
  second: "What did the commander say?",
  secondAnswer:
    "He came by to complain, Pharaoh, and he stayed the whole afternoon. He picked up every bowl and told me which year’s spears it had been. Then he bought one. He said that it was so that he’d know where to find it if he needed it.",
};

export const SCHOOL = {
  smith: SMITH,
  open: "My son’s at the school for scribes, Pharaoh. I’m the first in my family to have a son who writes, and I had him read to me from what he’d been copying out. He didn’t want to. It was about people’s trades. It says, I’ve seen the coppersmith at the mouth of his furnace, and his fingers are like the claws of a crocodile, and he stinks worse than fish eggs. He read all of it to me, Pharaoh, right to the end. Then he asked me if he could go out.",
  asks: [
    {
      t: "Who wrote it?",
      text: "Some father, Pharaoh, a very long time ago, who was taking his own boy to the school. I asked the teacher. He was frightening the boy, so that he’d work hard. It goes through all of us, the potter and the barber and the man who washes clothes. Everybody’s miserable except the scribe. They’ve all copied it out, every scribe that you’ve got. I looked at your vizier when I came in, and he looked at my hands.",
    },
    {
      t: "Is any of it true?",
      text: "The hands are true, Pharaoh. You can look at them if you like. And I can’t smell myself, so I’ll have to take his word for the rest. But he saw me at the mouth of my furnace, and he never asked me what I was making.",
    },
  ],
  strike: "They’ll stop teaching it. I’ll have it taken out of the schools.",
  strikeAnswer:
    "You can do that? ... I didn’t think that you’d do that, Pharaoh. I only wanted to say it to somebody. It’s eight hundred years old, the teacher says. He’s going to look at me as if I’d burned down a temple.",
  visit: "Let the whole class come and spend a day at your furnace.",
  visitAnswer:
    "The whole class? In their white clothes? I’ll have to hide the good tongs, Pharaoh. All right. Let them come early, when it’s being lit, because that’s the best part of it. I’ll tell my boy that it was your idea, and then he can be ashamed of you.",
  boy: "What did you say to him when he’d finished reading?",
  boyAnswer:
    "I said that he reads beautifully, Pharaoh. And he does. I couldn’t follow all of it, but he never stopped once to look for his place. ... I suppose that I should go and tell him that again. I don’t think that he heard me the first time.",
};

export const LATER_SCHOOL = {
  strike: {
    role: "Teacher from {city}",
    open: "We’ve stopped teaching it, Pharaoh, as you ordered. I had the boys wash it off their boards. And now they all know it by heart. They never did before. I used to beat them and they still couldn’t get past the barber. Since it was forbidden I hear it from behind every wall, and they’ve added to it. There’s a part about a teacher now. I won’t say what he smells of.",
    first: "Teach it again, then, with their part as well.",
    firstAnswer:
      "With the teacher in it? ... It isn’t badly written, Pharaoh, I’ll say that. Whoever made it up knows where to put a verb. Very well. If I’m going to be in it for eight hundred years, then I’m going to correct the spelling.",
    second: "Forbid that as well.",
    secondAnswer:
      "Then they’ll learn that by heart too, Pharaoh. I’ve been wondering whether you could forbid arithmetic.",
  },
  visit: {
    role: SMITH,
    open: "They came, Pharaoh, twenty of them, and they stood as far back as the wall would let them. Then I poured. You’ve seen it, so you know. It comes out like a piece of the sun, and it runs, and nobody can say anything. I let each of them pull the bellows until he couldn’t. My boy did it twice. Afterwards the teacher had them write about what they’d seen, and mine’s brought me his. He’s put, I have seen the coppersmith at the mouth of his furnace. And then he’s put what I was making.",
    first: "What does the rest of it say?",
    firstAnswer:
      "I had him read it to me four times, Pharaoh, so I know it. It says, his fingers are like the claws of the crocodile, and he picks up fire with them. He’s left in the part about the smell. He said that it was only fair.",
    second: "Have it copied, and let the schools use that one too.",
    secondAnswer:
      "In the schools? With my boy’s name on it? ... I’m all right, Pharaoh. It’s the smoke. It gets into your eyes, and then it comes out again when you’re indoors.",
  },
};
