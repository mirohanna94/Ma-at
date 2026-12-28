// The towns that come up by themselves when Egypt is doing well: their names, what the map says about them, and the
// people they send to court. The pharaoh can't visit these towns, so what they say is the only way to hear from them.

// `land` is the farming area whose cities decide how the town does, and `needs` how content those cities must be before
// anybody settles there. `landmark` is said when the thing the town is known for is finished.
export const SETTLEMENTS = {
  buto: {
    n: "Buto",
    land: "delta",
    needs: 56,
    landmark: "Buto has finished the shrine of the cobra goddess",
  },
  mendes: {
    n: "Mendes",
    land: "delta",
    needs: 50,
    landmark: "Mendes has set two stone rams before its temple",
  },
  busiris: { n: "Busiris", land: "delta", needs: 53, landmark: "Busiris has raised the pillar of Osiris" },
  heliopolis: {
    n: "Heliopolis",
    land: "delta",
    needs: 58,
    landmark: "The obelisks of Heliopolis have new gold on them",
  },
  crocodilopolis: {
    n: "Crocodilopolis",
    land: "middle",
    needs: 51,
    landmark: "Crocodilopolis has dug a lake for its crocodiles",
  },
  hardai: { n: "Hardai", land: "middle", needs: 57, landmark: "Hardai has carved its great black jackal" },
  nekheb: {
    n: "Nekheb",
    land: "thebes",
    needs: 51,
    landmark: "Nekheb has finished the shrine of the vulture goddess",
  },
  ombos: {
    n: "Ombos",
    land: "thebes",
    needs: 57,
    landmark: "Ombos has built its temple on a terrace of its own",
  },
};

export const SETTLEMENT_NEWS = {
  settled: (name) => "Families are building houses at " + name,
  resettled: (name) => "People have come back to " + name,
  townGrows: (name) => name + " has become a real town",
  townFades: (name) => "Families are leaving " + name,
  townEmpty: (name) => "Nobody lives at " + name + " any more",
  townCheers: (name) => "They’re cheering for you at " + name,
};

// People from the towns. Questions about what to build cost nothing and change nothing but the town itself (`built` is
// what then stands there). The other scenes ask for something from the stores, and giving it pleases the common people.
//
//   town     only somebody from that town says it, otherwise anybody can. {town} is where they're from
//   when     only then, see src/events/settlement-visitors.js
//   later    what the same person says some months afterwards
export const SETTLEMENT_VISITS = {
  open: {
    from: { f: 0 },
    text: "There’s an open place in the middle of {town}, Pharaoh, where the first families used to keep their goats, and now that there are houses on every side of it we can’t agree on what it ought to be. My neighbours talked about it for so many evenings that in the end they gave me a loaf for the journey and told me to ask you.",
    asks: [
      {
        t: "What do the people there want?",
        text: "The women want a well, because they walk to the river four times a day and they’ve shown me what the jars do to their shoulders. The old men want trees that they can sit under. My brother-in-law wants a market, but he’s the only one among us who has anything to sell.",
      },
    ],
    opts: [
      {
        t: "Dig a well there.",
        built: "well",
        text: "Then I’ll go to the women first when I get home, Pharaoh, and I expect that I’ll be fed very well this week. I’ll let the old men hear about it from somebody else.",
        later:
          "We dug where you told us to, Pharaoh, and we found water at eleven cubits, and it’s sweet. The women don’t have to walk to the river any more. But it seems that the river was where they told each other everything, so now they stay at the well until noon and do it there, and we all eat later than we used to.",
      },
      {
        t: "Plant trees there.",
        built: "garden",
        text: "The old men will be very happy, Pharaoh, although some of them must know that they won’t live to sit in the shade. I think that they’ll want to plant them all the same.",
        later:
          "The trees have taken, Pharaoh, all but one. The old men guard them from the goats with sticks, and they’ve divided the night into watches, as they did when they were soldiers. None of the trees is higher than my knee yet, but they carry their stools out every evening and sit beside them anyway.",
      },
      {
        t: "Make it a market.",
        built: "market",
        text: "My brother-in-law is going to be unbearable, Pharaoh. But there are boats that go past us with nobody to trade with, and perhaps they’d stop for a market.",
        later:
          "We have the market now, Pharaoh, and boats do stop for it, just as we’d hoped. My brother-in-law was the first to put up a stall. Since then three families have come who grow better onions than he does, and he’s asked me to find out from you whether it’s too late for a well.",
      },
    ],
  },
  temple: {
    from: { f: 1 },
    text: "We’ve finished the front of our temple at {town}, Pharaoh, and there’s a space left beside the door where nobody planned anything. The priest says that something ought to stand there, and that it should be the pharaoh who says what, so I’ve come to ask, because I had to bring my weaving to the city in any case.",
    asks: [
      {
        t: "What would the priest like to see there?",
        text: "He says that he’ll be glad of anything that you choose, Pharaoh. But then he goes out and stands in the empty space, and he’s begun to pull up the weeds and leave the flowers, so I believe that he’s hoping for a garden.",
      },
      {
        t: "And what would you like?",
        text: "I weave linen, Pharaoh, so I’d like to see flags, and I’d like to be the one who’s asked to make them. I don’t think that I should be the one who decides.",
      },
    ],
    opts: [
      {
        t: "Put a statue of me there.",
        built: "statue",
        text: "Then we’ll have you there every day, Pharaoh. I’ll look at you carefully before I go, if you’ll allow it, because the mason is sure to ask me.",
        later:
          "Your statue is standing beside the door, Pharaoh. The mason had never seen you, so he asked those of us who had, and we found that we didn’t all remember the same nose. My mother stops in front of it every morning and tells it what flour costs now. She says that you listen very patiently.",
      },
      {
        t: "Tall flags, that can be seen from the river.",
        built: "flags",
        text: "I’ll start on the red one as soon as I’m home, Pharaoh. I’ve got the thread for it already. I bought it last year, and I couldn’t have told you why.",
        later:
          "The flags are up, Pharaoh, and they can be seen from as far as the bend in the river. The boatmen turn in to ask us which feast it is. We were ashamed to keep telling them that there wasn’t one, so now we give them some beer before they go on, and I’m afraid that they’ve begun to look forward to it.",
      },
      {
        t: "Give the god a garden.",
        built: "garden",
        text: "I’ll tell the priest tonight, Pharaoh. I think that he’ll go very quiet, and then he’ll go and look for his spade.",
        later:
          "The priest has planted lettuces and cornflowers beside the temple door, Pharaoh, and he waters them himself before the morning rites. The god gets the first of everything. The rest is left out for whoever needs it, and my neighbour’s children seem to need it before anybody else is awake.",
      },
    ],
  },
  store: {
    when: "goodYear",
    from: { f: 0 },
    text: "Something has happened at {town} that hasn’t happened to us before, Pharaoh. We’ve eaten, and we’ve paid what we owed, and we’ve put the seed aside, and there’s still grain left over. It’s standing in jars in everybody’s house and I’ve got four of them under my bed. We’d like to do something sensible with it, but nobody among us has had any practice.",
    asks: [
      {
        t: "What do your neighbours say?",
        text: "They say that somebody should ask, Pharaoh, and then they look at me, because I’m the one who can’t get into his bed. There’s a man who’d brew all of it. There’s a woman whose father was a scribe, and she’d teach the children if somebody fed her. And my wife says that a bad year always comes.",
      },
    ],
    opts: [
      {
        t: "Build stores, and keep it for a bad year.",
        built: "stores",
        text: "My wife will be pleased to hear that you agree with her, Pharaoh, and so will I be, because it means that we’ll sleep lying down again.",
        later:
          "The stores are built, Pharaoh, and they’re full to the little door at the top. The mice found them in three days, and then the cats found the mice, and we’ve no idea where all those cats have come from. But my wife walks past the stores every evening on her way home and puts her hand on the wall.",
      },
      {
        t: "Brew it, and build a house to drink it in.",
        built: "beerHouse",
        text: "I’ll be the most welcome man in {town} when I bring that answer home, Pharaoh. I only hope that my wife is asleep when I get there.",
        later:
          "The beer house is open every evening, Pharaoh. People who had a quarrel used to carry it about with them for years, and now they sit down there and settle it before dark. I ought to tell you that the beer house is also where most of the quarrels begin, but we think that on the whole we’ve come out even.",
      },
      {
        t: "Feed the teacher with it, and build a school.",
        built: "school",
        text: "She’ll cry when I tell her, Pharaoh. She’s kept her father’s writing board wrapped in a cloth all these years, and she takes it out for us at feasts so that we can look at it.",
        later:
          "There are eleven children in our school, Pharaoh, and they sit in the yard and shout their letters so loudly that the ferrymen have learned some of them. My daughter can write her name. She’s written it on our door, and on the wall beside the oven, and on the donkey.",
      },
    ],
  },
  feast: {
    from: { f: 1, old: 1 },
    text: "Every town that I ever heard of has a feast of its own, Pharaoh, and ours is too new to have one. We’d like you to name the day, because if I name it then my sister will say that it should have been another, and if she names it I’ll say the same.",
    asks: [
      {
        t: "What would you do on the day?",
        text: "We’d carry the god round the houses and stop at every door, so that nobody could say they’d been missed. Then we’d eat. I’ve been told that in the big cities there’s also music, but we have only the one man with a flute, and he knows two songs.",
      },
    ],
    opts: [
      {
        t: "The day the river begins to rise.",
        text: "That’s a good day, Pharaoh. Everybody will be down at the bank looking at the water in any case, so we won’t have to go round and fetch them.",
        later:
          "We held our feast on the day that the water turned, Pharaoh, as you told us to. The god was carried round to every door, and when we got to the bank the river had already covered the first step, and people cheered as if he’d done it for us in that minute. The man with the flute played both of his songs, and then he played them again.",
      },
      {
        t: "The day the last sheaf comes in.",
        text: "They’ll be tired that day, Pharaoh, but I suppose there’s no better kind of tired to be. I’ll tell my sister that it was your idea and not mine.",
        later:
          "We had our feast on the evening of the last sheaf, Pharaoh. My sister and I carried the front of the litter between us, and we didn’t quarrel until we’d put it down. Half of the men fell asleep before the bread was cut, so there was more for the children, and now they ask me every day how long it is until the next one.",
      },
      {
        t: "The day the first house was built.",
        text: "That was my house, Pharaoh. I don’t think that you could have known that. My sister’s going to say that I told you.",
        later:
          "They held the feast at my door, Pharaoh, because mine was the first house. There were nights when we first came that I lay there and listened to the wind, and I thought that we’d made a mistake. This time I couldn’t hear the wind at all for the noise. My sister had to admit that it was a good day to choose.",
      },
    ],
  },
  buto: {
    town: "buto",
    from: { f: 0, old: 1 },
    text: "You’ll know that Buto stands on two hills, Pharaoh, with a wet place in between. We’re building one temple for both, and it can have only one door, and the people on each hill say that it must face them, because their hill was settled first. We’ve been laying the same four rows of brick since the spring and taking them up again at night.",
    asks: [
      {
        t: "Which hill was really settled first?",
        text: "Mine was, Pharaoh. I should tell you that the man who came with me lives on the other one, and that he’s waiting outside so that he can say the same to you.",
      },
    ],
    opts: [
      {
        t: "Let the door face the river, and neither hill.",
        text: "Then we’ll both have to walk round to it, Pharaoh, and the walk is just as long from either side. I can’t find anything to complain of in that, and I’ll be thinking about it all the way home.",
        later:
          "The temple is finished, Pharaoh, and its door looks at the water. Both hills walk round to it in the morning and meet in front of it, and people who hadn’t spoken since my father’s time have started to say good morning. My granddaughter has said rather more than that to a boy from the other hill. We’re building them a house in the wet place.",
      },
      {
        t: "Give it two doors.",
        text: "Two doors. We’ve had forty people arguing about this since the spring, Pharaoh, and not one of us thought of it. I’d be grateful if you didn’t tell anybody that.",
        later:
          "There are two doors now, Pharaoh, one for each hill, and the bricks stay where we put them. The priest says that there’s a draught between the two that blows out his lamp. So he’s hung a curtain in the middle, and now each hill believes that the goddess is on their side of it.",
      },
      {
        t: "Let your hill have it, since you came first.",
        text: "I hardly know what to say, Pharaoh. I’d got ready to argue. I’ll let my friend come in now, if you don’t mind, because I’d like it to be you who tells him.",
        later:
          "The door faces our hill, Pharaoh, as you ordered, and I was glad of it for about a month. Then I noticed that the people from the other hill had stopped coming. So we’ve cut a second door on their side. I wanted you to hear that from me and not from somebody else.",
      },
    ],
  },
  crocodilopolis: {
    town: "crocodilopolis",
    from: { f: 0 },
    text: "The crocodile that lives in the god’s lake has eaten a goose, Pharaoh. It was the tax scribe’s goose, and he’s asked the temple to pay for it. The temple says that whatever goes into the lake is an offering, and that they’ve already thanked him for it in the evening prayers. We need somebody to tell us which of them is right, because he hasn’t finished counting our grain and he’s in a terrible mood.",
    asks: [
      {
        t: "How did the goose come to be in the lake?",
        text: "It went in to swim, Pharaoh. There are people who say that the scribe’s own boy was chasing it, and the boy says so too, but only when his father’s not in the room.",
      },
    ],
    opts: [
      {
        t: "The temple has to pay for the goose.",
        text: "I’ll tell them, Pharaoh. They’ll say that the god has never had to pay for his dinner before. But they have forty geese of their own, and one of them bites.",
        later:
          "The temple paid for the goose with a goose, Pharaoh, and they chose the one that bites. The scribe has finished our count much faster than he did last year, because he doesn’t like to leave it alone in the house with his wife. He says that he’s satisfied.",
      },
      {
        t: "It was an offering, then.",
        text: "He won’t like it, Pharaoh. But my mother always said that an offering isn’t worth anything unless you’d rather have kept it, and he’d certainly rather have kept it.",
        later:
          "The scribe was angry for a month about his goose, Pharaoh. Then his wife had a son, after nine years with only the one, and now he tells everybody that the god took notice. He brought another goose to the lake last week, and he threw it in himself. We’ve all started to look after our geese more carefully.",
      },
      {
        t: "Give him a goose from my own yard, and let him finish the count.",
        text: "From your own yard, Pharaoh? He’ll never dare to eat it. I think that he’ll build it a house.",
        later:
          "He did build a house for it, Pharaoh, with a step. Your goose walks through our streets as if it had been sent to inspect us, and nobody has the courage to chase it off the vegetables. The scribe bows to it in the morning. He thinks that we haven’t seen him do it.",
      },
    ],
  },
  ombos: {
    town: "ombos",
    from: { f: 1 },
    text: "We have two gods at Ombos, my lord, the falcon and the crocodile, and they live in one temple and have never given us any trouble. It’s their boatmen who quarrel. Both gods are carried on the river on the same day, and last year the two boats met at the landing and neither of them would give way, so they stayed there until it was dark and the children had to be taken home.",
    asks: [
      {
        t: "Who went first in your grandmother’s time?",
        text: "She said that it was the crocodile, because it was his river. But her husband rowed for the crocodile, my lord, and my other grandfather rowed for the falcon, and at our house we didn’t talk about it during meals.",
      },
    ],
    opts: [
      {
        t: "The falcon goes first.",
        text: "He does see further, my lord. I’ll tell the crocodile’s men that they’ll have the better view of the falcon’s boat that way, and I’ll tell them from the bank.",
        later:
          "The falcon went first this year, my lord, as you decided, and he was so far ahead that his men had tied up and begun on the beer before the crocodile’s boat came round. Then the crocodile’s men found that they had the whole river to themselves, with everybody looking only at them. They’ve asked if they can be second every year.",
      },
      {
        t: "The crocodile goes first.",
        text: "My grandmother would have liked you, my lord. It’s his water, after all, and the falcon can always go over the top.",
        later:
          "The crocodile’s boat went first, my lord, and it was going very well until it ran on to the sand below the landing. The falcon’s men threw them a rope and pulled them off. They haven’t mentioned it once since then, and my husband says that he’s never known them to be so cruel.",
      },
      {
        t: "Tie the two boats together, side by side.",
        text: "With twenty men on each, and all of them rowing at once? I’d like you to come and see that, my lord. I’m going to stand well back.",
        later:
          "They went round in a circle, my lord. The falcon’s men rowed harder on their side, and so did the crocodile’s men on theirs, and then they saw everybody on the bank laughing, and somebody on the boats began to laugh as well. By the time they reached the landing they were singing. Nobody at Ombos wants it done any other way now.",
      },
    ],
  },

  seed: {
    from: { f: 0 },
    text: "I’m ashamed to be asking you for this, Pharaoh, because we’ve done well at {town} and I’d hoped that the first time you heard our name it would be for something better. The mice got into our seed grain. We had it in good jars, but one of the lids was cracked, and by the time that somebody noticed, there wasn’t enough left to sow half of our land.",
    asks: [
      {
        t: "What will you do without it?",
        text: "We’ll sow what we have, Pharaoh, and we’ll divide it so that every house gets a strip. Nobody will starve, I think. But the newest families have the farthest fields, and they’d be the ones to go back to where they came from.",
      },
    ],
    give: { grain: 4 },
    yes: {
      t: "Take seed from my stores.",
      text: "I’ll carry the first sack home on my own back, Pharaoh, so that they see me coming with it. They were sure that I’d come home with nothing, and two of them have wagered on it.",
    },
    no: "Then I thank you for hearing me, Pharaoh. I’ll tell them that you had others to think of as well, and we’ll begin with the nearest fields.",
    deed: "You gave seed to {town}",
    later:
      "We sowed every field, Pharaoh, the far ones as well, and it’s come up so thick that the children can hide in it. I’ve brought you the first handful. It isn’t much to look at beside what you have in your stores, but it’s your own seed that came home to you.",
  },
  wedding: {
    from: { f: 1 },
    text: "Eleven couples are going to be married at {town} on the same day, Pharaoh. We didn’t plan it like that, but so many young people have come to live with us that somebody’s always getting married, and the bakers begged us to do it all at once. We have bread for everybody. It’s the wine that we haven’t got, and my daughter is one of the eleven, so I said that I’d go and ask.",
    asks: [
      {
        t: "Whom is your daughter marrying?",
        text: "He’s a potter, Pharaoh, and he’s from a good family, as far as I can find out from a man who says almost nothing. He made her a bowl. She’s had the bowl for a year and she won’t let anybody eat out of it.",
      },
    ],
    give: { wine: 1 },
    yes: {
      t: "Let them have wine from the palace.",
      text: "Oh, that’s kind of you, Pharaoh. My daughter’s going to say that I shouldn’t have asked, and then she’ll tell everybody that I did. We’ll drink the first cup to you before we drink to any of them.",
    },
    no: "It was a great deal to ask, Pharaoh, and I knew it when I set out. We have beer. They’re young, and I don’t think that they’ll be looking into their cups.",
    deed: "You sent wine to the weddings at {town}",
    later:
      "You wouldn’t know me, Pharaoh, because the last time that I stood here I was only somebody’s mother. I’m going to be a grandmother, and so are six of the others, and the bakers say that they’ve learned nothing, since now it will all happen at once again. If it’s a boy they’d like to name him after you.",
  },
  ferry: {
    from: { f: 0 },
    text: "Our ferry at {town} has sunk, Pharaoh. Nobody was hurt, except for the ferryman’s feelings. It was an old boat, and it was carrying a wedding chest, two oxen and an uncle, and it went down so slowly that everybody had time to walk off it. But half our fields are on the other bank, and we’ve nobody who can build a boat of that size.",
    asks: [
      {
        t: "How do you get across now?",
        text: "On bundles of reeds, Pharaoh, or we hold on to an ox and let him swim. I came over like that this morning. I waited outside until I’d dried.",
      },
    ],
    give: { gold: 1 },
    yes: {
      t: "I’ll pay a boatbuilder to go to you.",
      text: "Then we’ll have a real boat, Pharaoh. The ferryman hasn’t left his house since it happened, and I’m going to knock on his door before I go to my own.",
    },
    no: "I understand, Pharaoh. The oxen don’t mind it, and we’ll see what we can do with the pieces when the water’s low.",
    deed: "You bought a ferry for {town}",
    later:
      "The new ferry has been going for months now, Pharaoh, and it hasn’t let in a drop. The ferryman washes it every evening. He’s painted your name on the front so that it goes across first, and he won’t take uncles any more unless they sit down.",
  },
  mendes: {
    town: "mendes",
    from: { f: 1, old: 1 },
    text: "The ram of our god has died, Pharaoh, and the priests of Mendes have looked everywhere for another with the right marks. They found him in my flock. I have five ewes and one ram, and he’s the reason that there are any lambs. The priests say that it’s a great honour to me, and I do believe them. But I’m a widow, and I don’t know what I’m going to do in the spring.",
    asks: [
      {
        t: "What did the priests offer you for him?",
        text: "They offered me a place at the front on feast days, Pharaoh, so that I can see him. I said that I’d like that very much. And then I stood there, because I thought that perhaps they’d go on speaking.",
      },
    ],
    give: { gold: 1 },
    yes: {
      t: "Buy this woman the best ram in the Delta.",
      text: "The best one, Pharaoh? I’d only hoped for one that was young. I’ll name him after you, if that’s allowed, and if it isn’t then I’ll do it quietly.",
    },
    no: "It’s as you say, Pharaoh. A god’s a god, and I’ve been told that he’s eating well. I’ll ask my cousin whether he can lend me his.",
    deed: "You gave a widow at Mendes a new ram",
    later:
      "I have nine lambs, Pharaoh, and four of them are twins. The new ram has a dreadful temper, and he’s knocked down my fence and also my cousin. On feast days I sit at the front and look at the old one in his gold collar, and I think that he knows me. Then I go home to the other one and I shout at him, and I’m very well.",
  },
  busiris: {
    town: "busiris",
    from: { f: 0 },
    text: "On the last day of the feast we pull up the pillar of Osiris with ropes, Pharaoh, so that he stands again and everything goes on. Last year a rope broke when the pillar was halfway up. It came down on the table with the beer, and nobody was under it, thanks be to the god, but the old people didn’t like it, and they’ve been waiting all year for something to go wrong.",
    asks: [
      {
        t: "And has anything gone wrong?",
        text: "My neighbour’s cow went lame, Pharaoh, and there was a very bad smell for a week that nobody could explain. It’s no worse than any other year. But when people are listening for something, they always hear it.",
      },
    ],
    give: { gold: 1 },
    yes: {
      t: "Send them new ropes, the kind that my ships use.",
      text: "Ship’s rope, Pharaoh! We’ll be able to pull him up and the temple after him. I’ll ask the old people to hold the ends themselves, and then they’ll feel how strong it is.",
    },
    no: "Then we’ll plait the old ones double, Pharaoh, and we’ll put the beer somewhere else.",
    deed: "You sent ship’s ropes to Busiris",
    later:
      "He stood up in one pull, Pharaoh, straight as a palm tree, with a hundred of us on the ropes and all the old people in front. There wasn’t a sound for a moment. Then my grandfather, who hasn’t been satisfied with anything since before I was born, said that it had been done properly.",
  },
  heliopolis: {
    town: "heliopolis",
    from: { f: 0 },
    text: "I’ve come from Heliopolis with a confession, Pharaoh, and I’ve been asked to make it for the whole town. When we built our houses we needed doorsteps, and there were good flat stones lying in the court of the sun, all round the old obelisks. We thought that nobody was using them. Now the priests have come back to live there, and they walk about in the sand and look at our doors.",
    asks: [
      {
        t: "Have you got one of those doorsteps yourself?",
        text: "I have, Pharaoh. It’s got half of a pharaoh’s name on it, and the baker has the other half. I’ve been stepping over it since the priests came, but I don’t think that this makes it any better.",
      },
    ],
    give: { stone: 4 },
    yes: {
      t: "Pave the court again with stone of mine. Keep your doorsteps.",
      text: "We’d all got ready to carry them back, Pharaoh, and my wife had already washed ours. I’ll tell the priests that new stone is coming, and I’ll tell the baker that he can use his front door again.",
    },
    no: "Then we’ll take up the doorsteps and carry them back, Pharaoh. It’s only right. The baker’s is very heavy, and he’s hoping that everybody else will forget that he has it.",
    deed: "You paved the court of the sun at Heliopolis",
    later:
      "The court is paved again, Pharaoh, and in the morning the light runs across it as far as the obelisks before it touches anything else. The whole town got up to see it. The priests haven’t said anything more about the doorsteps, although one of them did stop at my door last week and read me what mine says.",
  },
  hardai: {
    town: "hardai",
    from: { f: 1 },
    text: "My grandmother used to tell me where everything was at Hardai, Pharaoh, which house had the fig tree and which one had the bad dog. She told it to us somewhere else, because Panehsy’s soldiers burned the town and she carried my mother out of it. Now some of us have gone back. We’ve found her doorstep, and the root of the fig tree. We have the walls up on thirty houses, and we have nothing to put in the ground.",
    asks: [
      {
        t: "Is your grandmother still alive?",
        text: "No, Pharaoh. She died in the year before we went back.",
      },
      {
        t: "Who else has come with you?",
        text: "Children and grandchildren, mostly. There’s one old man who remembers it himself. He goes from house to house and corrects us, and so far he’s made us move two walls.",
      },
    ],
    give: { grain: 4 },
    yes: {
      t: "You’ll have what you need for the first year.",
      text: "I had a speech ready, Pharaoh, in case you said no. I don’t have one for this. We’ll sow the field behind her house first.",
    },
    no: "We didn’t come back because we thought that it would be easy, Pharaoh. We’ll find it somewhere.",
    deed: "You fed the families who went home to Hardai",
    later:
      "The fig tree has come up again from the root, Pharaoh, and it has seven leaves on it. We’ve had our first harvest, and we’ve had the first child born at Hardai since the fire. The old man says that the house she was born in is a cubit too far to the left. But he came to see her every day until we told him her name, and it was his wife’s.",
  },
  nekheb: {
    town: "nekheb",
    from: { f: 0 },
    text: "In the cliff behind Nekheb there’s the tomb of a ship’s captain, my lord, who fought for the pharaoh that drove out the foreigners. He had all of it carved on his wall, how many men he took and how often he was given gold for it. The door has fallen in, and now the sand’s blowing over the writing. Our children climb up there in the evenings and read it to each other, and they’ve asked me to do something.",
    asks: [
      {
        t: "Can your children read?",
        text: "Two of them can, my lord, and the rest know it by heart. My son does the voice of the captain. When they come to the part where he’s dragged through the water with his prisoner on his back, they all have to lie down on the floor.",
      },
    ],
    give: { stone: 4 },
    yes: {
      t: "Take stone, and give the captain a new door.",
      text: "I’ll set it myself, my lord, and I’ll make it so that a child can still open it. I don’t think that the captain would want it to be too quiet up there.",
    },
    no: "We’ll hang a mat over it, my lord, and we’ll sweep it out when the wind’s been bad. They won’t mind, as long as they can get in.",
    deed: "You gave the old captain’s tomb at Nekheb a door",
    later:
      "The captain has his door, my lord, and the sand stays outside. The children have added something. Down in the corner, where there was no writing, they’ve scratched in very small letters that the pharaoh heard about it and sent the stone. I told them that they mustn’t write in tombs, and then I went up in the evening and read it twice.",
  },
};

export const CHEERING =
  "They’re cheering for you at {town}, and the boatmen have carried the story up and down the river.";
