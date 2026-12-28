// More things that a city's leader can't decide alone. Each city has these besides the `case` in cities.js, and they
// come in any order, at most one a year, and only once. The leader may be anybody by then, so nothing here is about their own family.
// An answer is [what you say, how the leader takes it, how the people take it, what the leader says].
export const CITY_PROBLEMS = {
  bub: [
    {
      t: "A farmer killed a cat, Pharaoh. His cart went over it in the dark, and he came here himself and told us so. By the evening there were two hundred people outside his house. I’ve locked him in my own storeroom to keep him alive, and they know that he’s there.",
      ask: [
        [
          "What does the goddess ask for?",
          "It depends on which of her priests you talk to. One says that she wants his life, and another says that she’d like a gold cat as long as my arm. The oldest of them told me that she has a great many cats, and that he has never known her to count them.",
        ],
        [
          "What does the farmer say?",
          "He asked me whether somebody had buried it properly. He’d wrapped it in his own shirt before he came. I hadn’t looked until then, Pharaoh, and it was true, he was standing there without one.",
        ],
      ],
      a: [
        [
          "He’ll walk behind it to its grave, and I’ll walk with him.",
          4,
          13,
          "The whole city came out to look at you, Pharaoh, and nobody threw anything. By the time that we reached the grave they were lending him a shirt.",
        ],
        [
          "Send him away from here at night, for good.",
          2,
          -4,
          "He’ll be on the river before the moon’s up. I’ll have to tell them something in the morning, and I expect that it will be a long morning.",
        ],
        [
          "Give him to them.",
          -8,
          -12,
          "They were quick about it, Pharaoh. Some of them have been to see me since then, one at a time, and none of them can remember having been there.",
        ],
      ],
    },
    {
      t: "The festival begins at the new moon, Pharaoh, and seven hundred thousand jars of wine wouldn’t be enough for it, or so they tell me. Last year three people drowned coming home. The mothers have asked me to forbid the boats, and the boatmen have asked me what a festival is without them.",
      ask: [
        [
          "How did they drown?",
          "They were standing up to sing, Pharaoh. The women stand up in the boats when they pass a town, and shout to the people on the bank, and dance, and they’ve done it since before anybody wrote it down. It was one boat, and there were forty in it.",
        ],
        [
          "What would the goddess say?",
          "She’s the lady of drunkenness, among other things. I did ask the priestess, and she said that Bastet likes to see people come to her singing, and that she’d like it a good deal more if they arrived.",
        ],
      ],
      a: [
        [
          "Twenty to a boat, and one of them sober.",
          3,
          11,
          "They’ve drawn lots for who has to be the sober ones, Pharaoh, and I’ve never heard such crying. But everybody came home this year.",
        ],
        [
          "No boats. They can walk.",
          -4,
          -9,
          "They walked, Pharaoh, and they sang about you the whole way. I’d rather not tell you the words.",
        ],
        [
          "It’s a festival. Leave it alone.",
          5,
          1,
          "Then I’ll tell the boatmen, and I’ll put some men along the bank with ropes, and I won’t say that you told me to.",
        ],
      ],
    },
  ],
  mem: [
    {
      t: "The Apis bull has died, Pharaoh, and we’ve found the new one. He has the white mark on his forehead and every other sign that he should have. The trouble is that he belongs to a widow, and that he’s the only animal she owns, and that she has said no.",
      ask: [
        [
          "Did you tell her that he’s a god?",
          "I did, Pharaoh, and she said that she’d thought so herself for some time. She says that he comes when she calls him, and that he has never once stepped on a duckling, and that she doesn’t see why he should have to move to town because of it.",
        ],
        [
          "How does she live?",
          "He pulls her plough, and he pulls her neighbours’ ploughs as well, and they pay her in barley for it. If he goes, then there’s nothing left on that farm but her and the ducks.",
        ],
      ],
      a: [
        [
          "Bring her too. She’ll be the one who feeds him.",
          2,
          14,
          "She has moved into the temple, Pharaoh, and she has told the priests that they’ve been cutting his hay too long. I believe that they’re afraid of her. He’s never looked better.",
        ],
        [
          "Give her four oxen for him.",
          5,
          6,
          "She took them, Pharaoh, and she counted their legs. She comes on feast days, and stands at the back, and he turns his head round to look for her.",
        ],
        [
          "Take him. He belongs to Egypt.",
          7,
          -12,
          "It took eleven men to do it. He called out for her all the way along the road, and people came to their doors, and it wasn’t what they’d expected a god to sound like.",
        ],
      ],
    },
    {
      t: "They’ve been taking stone from the old pyramids, Pharaoh. It isn’t thieves who do it. It’s respectable people who are building walls for their goats. I’ve got a list here of forty houses, and one of them has the name of a pharaoh in the kitchen, upside down.",
      ask: [
        [
          "How long has this been going on?",
          "Since before my grandfather’s time, I’m afraid. They only take what has fallen already, or that’s what they say. I’ve noticed that rather more of it seems to fall in the years when people are building.",
        ],
        [
          "Who has the name in the kitchen?",
          "He’s a baker, Pharaoh, and he can’t read. I read it out to him. He went quite white, and he has been leaving the first loaf of the day in front of it ever since, so I believe that the old pharaoh is eating better now than he has for a thousand years.",
        ],
      ],
      a: [
        [
          "They can keep what they have. Nobody takes any more.",
          2,
          9,
          "I’ve put a man up there to watch, Pharaoh. The baker has asked whether he may turn the stone the right way up, and I’ve told him that he may.",
        ],
        [
          "Every stone goes back.",
          6,
          -10,
          "They’re carrying it all up the hill again, Pharaoh, and there are goats everywhere. I never knew that there were so many goats in Men-nefer.",
        ],
        [
          "It’s good stone. Send me some of it.",
          -9,
          -5,
          "If that’s what you want, Pharaoh. I’ll have it cut on the other side, so that you won’t have to see whose it was.",
        ],
      ],
    },
  ],
  her: [
    {
      t: "A ship is lying at my gate, Pharaoh, and it has been there for five days. The captain says that he’s carrying wine for the priests at Waset. I had one jar opened, and there were spearheads in it. The priests have now written to me to ask why their wine is late.",
      ask: [
        [
          "What does the captain say about the spears?",
          "He says that he was as surprised as I was. He said it very well, too, and I might have believed him if he hadn’t gone on to tell me that there were three hundred and twenty of them, when we’d only opened the one jar.",
        ],
        [
          "What could the priests want them for?",
          "They have a great deal of gold down there, Pharaoh, and gold has to be guarded, and it may be nothing more than that. But a man who only wants to guard his door doesn’t usually hide the lock.",
        ],
      ],
      a: [
        [
          "Keep the spears, and send them the jars.",
          6,
          4,
          "I’ve sent the jars on empty, Pharaoh, with a polite letter that says we were sorry to find they’d leaked. I don’t think that we’ll hear from them about it.",
        ],
        [
          "Let it through, and send a man after it.",
          2,
          0,
          "He went aboard as a cook, Pharaoh. I hope that he learns something useful, because I’ve tasted what he cooks.",
        ],
        [
          "Let it through. It isn’t our affair.",
          -8,
          -3,
          "Then I’ll open the gate. I’ve kept it for a good many years, Pharaoh, and this is the first time that I’ve wondered what for.",
        ],
      ],
    },
    {
      t: "The great canal is filling with sand, Pharaoh. Either everybody digs for forty days, or the lower fields will be dry by next year. The people who live along the top of it say that they have all the water they need, and that it’s for the people at the bottom to come up here and dig.",
      ask: [
        [
          "Can the people at the bottom do it alone?",
          "There are ninety of them, and it needs four hundred. They’ve begun already, though. They walk up here before it’s light and walk home after dark, and the ones at the top sit on the bank and tell them that they’re doing it wrong.",
        ],
        [
          "Who dug it the last time?",
          "Everybody did, Pharaoh, because the leader here in those days got down into the mud first. There’s a song about it, and it’s mostly about how he looked when he came out.",
        ],
      ],
      a: [
        [
          "Everybody digs. I’ll begin.",
          4,
          14,
          "You were in there up to your knees, Pharaoh, and they stood and stared at you, and then I heard them all go home to fetch their baskets. There’s going to be another song.",
        ],
        [
          "Whoever doesn’t dig pays the ones who do.",
          6,
          4,
          "Half of them are digging and the other half are complaining about what it costs, so I’d say that you’ve been fair to everybody.",
        ],
        [
          "Let the lower fields go.",
          -5,
          -13,
          "There are ninety people who’ll have to be told, Pharaoh. I’ll wait until tonight, when they come up out of the water.",
        ],
      ],
    },
  ],
  hrm: [
    {
      t: "A scribe has found a mistake in the calendar, Pharaoh. He says that somebody lost a day about two hundred years ago, and that ever since then we’ve been holding every festival in Egypt on the wrong one. He’s quite right. I’ve checked it, and I haven’t slept since.",
      ask: [
        [
          "What happens if we change it?",
          "Everybody would have to do one day twice. The debts that fall due on that day would fall due two times, and so would the wages, and a woman has already asked me whether her baby would be older or younger. I told her that I’d write to her.",
        ],
        [
          "Who else knows about it?",
          "There’s the scribe, and me, and now you. And I suppose that Thoth must know it, since he made the days in the first place. I’ve been wondering whether he has been waiting all this time for one of us to notice.",
        ],
      ],
      a: [
        [
          "Put the day back, and make it a holiday.",
          8,
          12,
          "A day that nobody has ever used before! They don’t know what to do with it, Pharaoh. I went for a walk, and I found the whole city out walking too, and looking very pleased with itself.",
        ],
        [
          "Write it down, and tell nobody.",
          -2,
          0,
          "I’ve written it all down and put it away very carefully, Pharaoh. Somebody will find it in another two hundred years, and I’ve left a note to say that we’re sorry.",
        ],
        [
          "The scribe has made the mistake.",
          -12,
          -4,
          "I’ll have to tell him so, then. He’ll go through the whole of it again to find out where he went wrong, and he won’t find it, and I don’t think that he’ll ever stop looking.",
        ],
      ],
    },
    {
      t: "A woman has come to our school dressed as a boy, Pharaoh. She has been here for two years, and nobody knew it until the summer, when she fell in the river and they pulled her out. She writes better than anybody else we have. Her teacher wants her sent home, and I’ve been putting off the answer.",
      ask: [
        [
          "Why did she do it?",
          "Her father was a scribe, and his eyes failed him, so she did his work for him at night and he put his name to it. When he died, there was all that writing in her and nowhere to put it. That’s how she said it to me, Pharaoh, and I wrote it down.",
        ],
        [
          "What do the other pupils say?",
          "They’re angry about it. I thought at first that they were angry with her, but it turns out that they’re angry with the teacher. She has been helping most of them with their numbers.",
        ],
      ],
      a: [
        [
          "She stays, under her own name.",
          7,
          11,
          "I asked her what name I should write in the book, Pharaoh, and she took the pen out of my hand and wrote it there herself. It’s the best line on the page.",
        ],
        [
          "Send her to me. I need good scribes.",
          -3,
          7,
          "I’ll be sorry to lose her, Pharaoh, and so will nineteen boys who can’t divide. She’ll find every mistake that your people have ever made, so I’d warn them.",
        ],
        [
          "Send her home.",
          -9,
          -8,
          "She said that she’d expected it, and she thanked me for the two years. After she’d gone, we found that she had mended all of the torn scrolls in the back room.",
        ],
      ],
    },
  ],
  wst: [
    {
      t: "The men who cut the royal tombs have sat down behind the temple, Pharaoh, and they won’t move. They haven’t been paid for two months. They say that they aren’t hungry for themselves, and then their children come and sit down next to them, and nobody says anything at all.",
      ask: [
        [
          "Why haven’t they been paid?",
          "The grain left the store, and it never arrived. There are three officials between the one place and the other, and I’ve talked to each of them. Every one of them was very upset about it, and every one of them has a new roof.",
        ],
        [
          "What exactly are they asking for?",
          "They want their wages, and they want you to know about it. They were quite clear that it was two things. One of them said to me, “Write to the pharaoh, our good lord,” and I’ve been trying to find the right moment, so I’m glad that you’ve come.",
        ],
      ],
      a: [
        [
          "Pay them, and take it out of three new roofs.",
          -6,
          15,
          "It has been done, Pharaoh. The three of them are up there this morning, taking the roofs off with their own hands, and I’ve never seen so many people stop to admire a view.",
        ],
        [
          "Pay them, and ask no more about it.",
          6,
          6,
          "They’ve taken their grain and gone back up the hill, Pharaoh. They thanked me very politely. The old one said that he’d see me again in two months.",
        ],
        [
          "Tell them to go back to work first.",
          3,
          -14,
          "I told them, Pharaoh, and they listened to the end. Then one of them moved over to make room, and asked me whether I’d like to sit down as well.",
        ],
      ],
    },
    {
      t: "The god has made a judgement, Pharaoh, and I don’t like it. They carried him out into the street, and somebody asked him who had stolen five shirts, and he leaned towards a man named Petjau. I was watching the priests’ shoulders. Petjau had quarrelled with one of them the week before.",
      ask: [
        [
          "What does Petjau say to it?",
          "He said, “It’s false, he’s in the wrong,” and he said it to the god, in front of everybody. Then he went and asked the god of the next village, and that one leaned towards him as well. I ought to tell you that the two gods are carried by brothers.",
        ],
        [
          "Has anybody found the shirts?",
          "A washerman has five shirts that he can’t account for, and he came to me about them of his own free will, because he was worried. He’d brought them back from the wrong house. I’d thought that this would be the end of it, but it seems that a god can’t be mistaken.",
        ],
      ],
      a: [
        [
          "Have him carried again, by other men.",
          -3,
          12,
          "The god changed his mind, Pharaoh. He leaned the other way so hard that they nearly dropped him. The priests are saying that it was a different question.",
        ],
        [
          "Pay for the shirts, and let Petjau go.",
          4,
          5,
          "Then it’s settled, and the god hasn’t been wrong and Petjau hasn’t been punished. I think that everybody knows what happened, but they’ve all agreed not to say it.",
        ],
        [
          "The god has spoken.",
          5,
          -11,
          "He took his hundred blows, Pharaoh, and he counted them out loud. When it was over he bowed to the god, very low, and he smiled at the man who was holding up the front.",
        ],
      ],
    },
  ],
  sai: [
    {
      t: "The Libyan families in the marshes have a new law, Pharaoh, or they say that it’s an old one. A man of theirs hurt a man of ours, and they’ve sent us thirty cows for it. The man who was hurt says that he can’t walk behind a plough on thirty cows. He wants it done to the other man, the same as it was to him.",
      ask: [
        [
          "How was he hurt?",
          "It was a fight about a boundary, and it broke his leg in two places. Both of them had been drinking, and both of them had moved the stone. I’ve been out there to look, and the stone is now standing in a pond.",
        ],
        [
          "Are thirty cows a fair price?",
          "It’s more cows than he has ever seen, Pharaoh. The other family can’t have many left. They brought them here on foot, through the water, and an old woman was walking in front, and she told me the name of every one of them before she’d let go of the rope.",
        ],
      ],
      a: [
        [
          "He takes the cows, and they plough for him until he walks.",
          7,
          11,
          "They came the next morning, Pharaoh, three of them, with their own plough. He sat in the shade with his leg up and shouted at them. I heard today that he has asked them to stay for supper.",
        ],
        [
          "One law for everybody. A leg for a leg.",
          -6,
          -7,
          "It’s been done. So now there are two fields that nobody can plough, Pharaoh, and they’ve taken their cows home, and there wasn’t anybody at the market yesterday.",
        ],
        [
          "Leave them to settle it themselves.",
          3,
          -5,
          "I’ll tell them so. I expect that they will settle it, Pharaoh, on some dark night, and that I’ll hear about it afterwards from both sides.",
        ],
      ],
    },
    {
      t: "Neith’s temple has a linen that’s only made for the goddess, Pharaoh, and you could draw the whole of it through a ring. A piece of it was sold in the market last week. The woman who wove it doesn’t deny it. She says that she made it at home, out of her own thread, with her own hands, and she’d like to know which part of that belonged to the temple.",
      ask: [
        [
          "What does the temple say?",
          "They say that the pattern is theirs, and that she learned it from them. She says that her great-grandmother taught it to them, when they were all still wearing wool. I looked it up, Pharaoh, and I’m sorry to say that she’s right about the wool.",
        ],
        [
          "Who bought it?",
          "It was a bride, for her wedding. She’d saved for it since she was nine. She brought it back to us as soon as she heard, and put it on my table, and asked whether the goddess would be angry with her. She had folded it so carefully that I didn’t like to touch it.",
        ],
      ],
      a: [
        [
          "Let her weave it for both, and let the bride have hers.",
          3,
          14,
          "She has eleven orders already, Pharaoh. The temple says that it cheapens the goddess. I saw the bride go by, and I don’t think that Neith would have said so.",
        ],
        [
          "The temple buys it, at the price that she asks.",
          5,
          3,
          "She named her price, and I had to ask her to say it again. They’ve paid it, and they’ve asked her very politely whether she’d like to come and work for them.",
        ],
        [
          "It belongs to the goddess. Take it, and her loom.",
          -2,
          -14,
          "We’ve got it all here in the store, Pharaoh. I had thought that somebody else would be able to use the loom. They all say that there’s something wrong with it.",
        ],
      ],
    },
  ],
  abd: [
    {
      t: "A man here sells places in the procession, Pharaoh. If you pay him, then you can stand where Osiris will pass, and he’ll be sure to look at you. A blind woman gave him everything that she had. She came all the way from the Delta on foot for it, and he’d put her facing a wall.",
      ask: [
        [
          "How did she find out?",
          "A child told her. He was only trying to be helpful, and he said that she’d see better if she turned round. She laughed, Pharaoh. She said that it made no difference to her, but that she’d been a little surprised at how quiet the god was.",
        ],
        [
          "What does the man say for himself?",
          "He says that she couldn’t have told one place from another, so nobody was harmed by it. I’ve heard a good many things said in this city over open graves, and I don’t think that any of them ever made me so angry.",
        ],
      ],
      a: [
        [
          "She’ll walk beside the god, with her hand on the boat.",
          5,
          15,
          "She walked the whole way with him, Pharaoh, and people held up their children to see her. When I asked her what it had been like, she told me that the boat needs oil on the left side.",
        ],
        [
          "He pays back everybody he ever cheated.",
          3,
          8,
          "There’s a line of people outside his house, Pharaoh, and it goes down to the river. He keeps saying that he can’t remember them, and they all remember him very well.",
        ],
        [
          "People should be more careful.",
          -7,
          -9,
          "I’ll tell her what you said. She has started for home already, but she doesn’t walk quickly, so I should be able to catch up with her.",
        ],
      ],
    },
    {
      t: "There’s a man who wants to be buried here, Pharaoh, and he isn’t dead. He has brought his coffin with him, and he sleeps in it, outside my gate, so that nobody can take his place. He used to be a tax collector. The families of the people on both sides have come to me and asked if he could be put somewhere else.",
      ask: [
        [
          "What do they have against him?",
          "He took their fathers’ oxen in the bad year, and he took the door off one house because there was nothing else in it. They say that they could stand to have him near them while they’re alive, but that it’s a long time to be dead next to somebody.",
        ],
        [
          "Why has he come here?",
          "He’s frightened, Pharaoh. He asked me how heavy a feather was. I told him that I’d never held the one that he was thinking of, and he said that he’d collected so many things by weight that he couldn’t believe he had never thought about it before.",
        ],
      ],
      a: [
        [
          "He can lie here when he’s given it all back.",
          5,
          12,
          "He has gone, Pharaoh, and he took the coffin with him on a cart, full of grain. He says that it will take him two years to go round them all. He looked better than I’ve ever seen him.",
        ],
        [
          "Everybody has a right to lie here.",
          6,
          -5,
          "I believe that too, Pharaoh, and I’ve told the families so. They’ve asked for a wall. I think that I’ll let them have it, and make it a low one.",
        ],
        [
          "Send him away.",
          -3,
          3,
          "He went without any argument. He left the coffin, because he couldn’t carry it by himself, and none of us has liked to move it.",
        ],
      ],
    },
  ],
  edf: [
    {
      t: "The old soldiers here were promised land when the last war ended, Pharaoh, and it was the pharaoh before the last one who promised it. They have it in writing. The land that they were promised is at the bottom of the river. It moved a year later, and they’ve been coming to this house every spring for twenty-six years to ask about it.",
      ask: [
        [
          "How many of them are left?",
          "There were sixty, and now there are nine. They still come in step. This spring one of them was carried, and he gave the salute from the stretcher, and I found that I’d stood up without meaning to.",
        ],
        [
          "What have they been told until now?",
          "We’ve told them every year that it was being looked into. I found the notes, Pharaoh, in four different people’s writing. The first one says, “Tell them next year.” Nobody ever wrote down anything else.",
        ],
      ],
      a: [
        [
          "Give them royal land, beside the temple.",
          8,
          14,
          "I took them out there to see it, Pharaoh, and they walked right round the edge without saying a word. Then the oldest one took off his sandals and stood in the middle of it, and he’s been there since noon.",
        ],
        [
          "Feed them from my table for as long as they live.",
          4,
          7,
          "They’ve accepted it, and they asked me to thank you. One of them wanted to know whether the bread would keep to its place, or whether it moved about.",
        ],
        [
          "I can’t pay for another pharaoh’s promises.",
          -9,
          -12,
          "I told them, Pharaoh. They thanked me for giving them an answer at last. They saluted, and turned round, and went down the hill in step, and I think that I’d rather they had shouted.",
        ],
      ],
    },
    {
      t: "Every year we act out how Horus beat Seth, Pharaoh, and somebody has to be Seth. He’s dressed up as a hippopotamus, and they hunt him with spears made of reeds. It has been the same man for eighteen years. He has come to me and said that he’d like to win.",
      ask: [
        [
          "Is he serious?",
          "He was so serious that he’d put on the head to tell me about it. He says that the children in his street throw things at him all year, and that his own daughter cried and told him that he ought to stop being wicked. He sells onions, Pharaoh. He’s the gentlest man in Djeba.",
        ],
        [
          "What would happen if he did win?",
          "The priests say that the sun wouldn’t come up. I asked them whether it had ever been tried, and they told me that it had not, and I didn’t like how interested the youngest of them looked.",
        ],
      ],
      a: [
        [
          "Let him be Horus this year, and find another Seth.",
          3,
          13,
          "I wish that you could have seen it, Pharaoh. He was a terrible Horus. He helped Seth up out of the water. His daughter sat on somebody’s shoulders and screamed until she had no voice left.",
        ],
        [
          "He loses, and then you all feast him as a hero.",
          6,
          8,
          "We carried him through the streets, Pharaoh, with the head on. The children wanted to ride on him. He says that he’ll do it for another eighteen years.",
        ],
        [
          "Seth loses. That’s how it goes.",
          4,
          -6,
          "He nodded when I told him. He was very good this year, Pharaoh. He roared so well that some of the people in front moved back, and nobody clapped.",
        ],
      ],
    },
  ],
  ele: [
    {
      t: "We measure the river here for the whole of Egypt, Pharaoh, and the tax is set by what we find. This morning somebody offered my measurer a gold ring if he’d write it down one hand lower than it was. He has brought me the ring. He has also brought me a letter which shows that somebody has been paying for that hand since before he was born.",
      ask: [
        [
          "Who has been paying?",
          "Half of the great houses in the valley, Pharaoh. They take turns. If the river is low then the tax is low, and so every year they’ve had a bad flood on paper and a good one in the fields. The letter has a list of whose turn it is, and it’s very neatly done.",
        ],
        [
          "Who has lost by it?",
          "You have. And there’s everybody who was too poor to be on the list, because when you’re short of grain, it’s to their doors that the collectors go back. The measurer’s own mother lost her cow that way. He didn’t know why until this morning.",
        ],
      ],
      a: [
        [
          "Read the true number out loud, every year, in every market.",
          -4,
          15,
          "We did it from the steps this evening, Pharaoh. I’ve never heard a number cheered before. I should think that there are some very quiet suppers in the valley tonight.",
        ],
        [
          "Keep the letter, and let them know that I have it.",
          7,
          -2,
          "I’ve written to each of them, only to ask after their health. I’ve had nine answers already, and every one of them came with a present for you.",
        ],
        [
          "Put it back where you found it.",
          4,
          -9,
          "Then I’ll put the letter away, Pharaoh, and give the ring back. I don’t know what I ought to say to the measurer. He’s waiting outside, and he looked so proud.",
        ],
      ],
    },
    {
      t: "An embassy has come from far to the south, Pharaoh, from beyond Kush, and they’ve brought you a present. It’s a dancer, and he’s no taller than my belt, and they mean you to keep him. They say that your forefathers used to beg for one. He speaks a language that nobody here has ever heard, and he hasn’t eaten since he came.",
      ask: [
        [
          "Is there really nobody who can talk to him?",
          "There’s a boatman’s wife who comes from very far up, and she knew four or five of his words. She asked him what he wanted, and he drew it for her in the sand. It was a tree, Pharaoh, with a house underneath it, and there were some people standing in front of the house, and he’d counted them.",
        ],
        [
          "What will the embassy say if I refuse him?",
          "They’d be ashamed. They walked for eight months to bring him to you, and they were kind to him on the way, in how they understood it. They told me that they’d tied him to the mast at night so that he wouldn’t fall in the water.",
        ],
      ],
      a: [
        [
          "Send him home, with gifts for them all.",
          3,
          13,
          "I had the boatman’s wife tell him. He didn’t believe it, Pharaoh, so she drew it for him, the boat and the tree. Then he danced. Nobody had asked him to, and I don’t expect that I’ll see anything like it again.",
        ],
        [
          "Ask him what he wants, and give him time to answer.",
          2,
          8,
          "He’s staying with the boatman’s family for now. He’s eating again, and he has taught the children a word, and they won’t tell any of us what it means.",
        ],
        [
          "Bring him to the palace. He’s a wonder.",
          7,
          -8,
          "He’ll be put in the best cabin, Pharaoh, with a man on each side of him as your forefathers ordered, so that he can’t fall into the river. I looked in on him just now, and he was drawing the tree.",
        ],
      ],
    },
  ],
};

// These could happen anywhere, and come up among a city’s own. Each one then stays away for a few reigns.
// {city} is where you are.
export const ANY_CITY = [
  {
    t: "We have a physician here, Pharaoh, and last winter he had a man in his house with a fever. The man died. Now the family say that he did it on purpose, because he had quarrelled with them about a wall. The physician says that he did everything that’s in the book, and that the book was wrong.",
    ask: [
      [
        "What did the book tell him to do?",
        "It said to give honey and beer, and to say certain words over him four times. The physician admits that he only said them three times, because the man had asked him to stop. He hasn’t been able to sleep for thinking about the fourth.",
      ],
      [
        "Has he lost others?",
        "He has lost some and he has saved a good many, Pharaoh. He saved the brother of the man who’s accusing him, two years ago, in the same bed. I did mention it to the family. They said that this was how they knew that he could have done it if he’d wanted to.",
      ],
    ],
    a: [
      [
        "He did what he could. Let him go back to work.",
        5,
        8,
        "There were three people waiting at his door when he got home, Pharaoh, and one of them was the brother. He has begun to write a new page for the book.",
      ],
      [
        "He can look after the widow and her children for a year.",
        3,
        6,
        "He’d been doing it already, Pharaoh. He had only been afraid to say so, in case it looked as if he was guilty.",
      ],
      [
        "He may not treat anybody again.",
        -4,
        -12,
        "He has shut his door, Pharaoh. They’ve been leaving their sick on the step at night all the same, and I hear that somebody has been going out to them in the dark.",
      ],
    ],
  },
  {
    t: "There’s a well in the middle of {city} that both ends of the city have always used, Pharaoh, and it’s failing. There’s enough in it for one end or for the other. They’ve begun to come at night to fill every jar they own, and in the morning there’s only mud. Yesterday two women fought over what was left, and they’re sisters.",
    ask: [
      [
        "Can another one be dug?",
        "There’s an old man who says that he knows where the water is. He walks about with his eyes shut until his feet are cold. He has found two wells like that in his life, and also my cellar, which didn’t need finding.",
      ],
      [
        "Which end needs it more?",
        "The one end is poorer, and the other has the potters, who’d have to stop work without it. I’ve tried putting the two of them on a scale, Pharaoh, and I find that the scale mostly tells me which of them I had dinner with last.",
      ],
    ],
    a: [
      [
        "Lock it at night, and share it by the jar. Dig where the old man says.",
        5,
        13,
        "He was right, Pharaoh, although we had to go down so far that he’d begun to doubt it himself. The sisters carried the first jar home between them.",
      ],
      [
        "The potters can bring theirs from the river.",
        -3,
        5,
        "They’re doing it, Pharaoh, and they’re complaining at every step. But they’ve made themselves some very good jars for it.",
      ],
      [
        "Whoever pays for the rope gets the water.",
        4,
        -14,
        "It was paid for within the hour, Pharaoh. There’s a boy who stands beside the well now, and he watches the others drink. I have to go past there to get home.",
      ],
    ],
  },
  {
    t: "A man came back to {city} last month, Pharaoh, after eleven years. Everybody had thought that he was dead. He’d been taken on the road and sold, and he walked home. His wife has been married to somebody else for six years, and they have a little boy. All three of them are sitting in my hall, and they’re being so polite to each other that I can’t bear it.",
    ask: [
      [
        "What does the wife want?",
        "She said that she’d mourned for him properly, and that she’d meant it. Then she said that she didn’t know how to stop being married to either of them. She asked me whether there was a rule. I looked, Pharaoh, and there isn’t one that would help her.",
      ],
      [
        "What does he want?",
        "He told me that he’d thought about the door of that house on every day of the eleven years. When he got there, it had been painted, and there was a small boy sitting in front of it who asked him if he was lost. He says that the boy gave him some water.",
      ],
    ],
    a: [
      [
        "Let her choose, and give the other one a house nearby.",
        3,
        12,
        "She has chosen to stay where she is, Pharaoh. But he’s living across the street, and the boy goes over every evening to be told about the road. The two men have begun to mend the roof together.",
      ],
      [
        "The first marriage stands.",
        4,
        -6,
        "She has gone back to him, Pharaoh. She took down the new door and hung the old one. The boy goes from the one house to the other, and he carries his own cup.",
      ],
      [
        "He has been dead for eleven years. He should stay so.",
        0,
        -10,
        "He took it very quietly, Pharaoh. He asked whether he could sit in front of the house for one more evening, and in the morning he’d gone. He had left the boy his sandals.",
      ],
    ],
  },
  {
    t: "They’ve caught a boy who was stealing from the graves outside {city}, Pharaoh. He’s ten. He didn’t take any gold, because there isn’t any there. He took the food that people leave out for their dead, and he took it every night, and he has told us that he always said thank you.",
    ask: [
      [
        "Where are his parents?",
        "They’re in one of the graves, Pharaoh. That was how he knew about the bread. The first time that he took any, it was some that he’d brought there himself.",
      ],
      [
        "Who has complained about him?",
        "It was only one family. The rest of them had noticed, and I think that some had begun to leave a little more. One old woman has told me that her husband never had much of an appetite, and that she’d been so pleased to see the plate empty.",
      ],
    ],
    a: [
      [
        "He’ll keep the graves, and eat what’s left there by right.",
        4,
        14,
        "He sweeps them every morning, Pharaoh, and he knows everybody’s name. The old woman has started to ask him whether her husband liked the figs.",
      ],
      [
        "Find a family that will take him.",
        5,
        9,
        "I had four of them at my door by the evening, Pharaoh. He asked each of them what they usually had for supper, and then he took a long time to make up his mind.",
      ],
      [
        "He’s a thief. Punish him like one.",
        -6,
        -15,
        "It has been done, Pharaoh. Nobody has left any bread out there since then. They say that they don’t like to, now.",
      ],
    ],
  },
  {
    t: "Two brothers have inherited one boat, Pharaoh. The one wants to sell it, and the other wants to fish from it. They couldn’t agree, so last night the first one sawed it in half. He has brought me his half. It’s in my courtyard, and he’d like you to know that he took the smaller piece.",
    ask: [
      [
        "What had their father wanted?",
        "He told them on the last day that they should share it, and he was a man who didn’t explain himself. I believe that he was thinking about the fishing. He’d fished from it with his own brother for thirty years, and the two of them never spoke a word to each other the whole time.",
      ],
      [
        "What does the other brother say?",
        "He hasn’t said anything. He got into his half this morning, Pharaoh, and he pushed off from the bank, and we all watched him. He went further than I’d have thought.",
      ],
    ],
    a: [
      [
        "They’ll mend it together, and neither of them eats until it floats.",
        4,
        11,
        "It leaks, Pharaoh, and so one of them has to fish while the other one bails. They shout at each other from morning until night. Their mother says that it’s the first time they’ve talked for years.",
      ],
      [
        "The one who sawed it pays his brother for a new one.",
        4,
        6,
        "He’s paying it off in fish, which he has to buy from his brother. I had to have it explained to me twice, Pharaoh, but they both seem to be content.",
      ],
      [
        "Each of them has his half. The matter is closed.",
        -2,
        -4,
        "Then I’ll have it taken out of my courtyard. It’s become quite useful, though, Pharaoh. The hens have been laying in it.",
      ],
    ],
  },
  {
    t: "A stranger came to {city} and cured eleven people of the shaking sickness, Pharaoh, and he wouldn’t take any payment. Now they won’t listen to anybody else. The temple is empty in the mornings, and yesterday I gave an order, and a man asked me what the healer thought of it.",
    ask: [
      [
        "How does he cure them?",
        "He sits down beside them and asks them what they’re afraid of, and then he listens to the answer, and it can take him all night. That’s everything that he does. The temple physicians watched him do it, and they came away saying that anybody could have done that.",
      ],
      [
        "Does he speak against me?",
        "He doesn’t speak about you at all. I sent a man to listen to him for ten days, Pharaoh, and I had a full report. The man isn’t coming back to work for me. He says that he feels a great deal better.",
      ],
    ],
    a: [
      [
        "Ask him to teach the temple’s physicians.",
        3,
        12,
        "They went to him very stiffly, Pharaoh, and they sat in a row. He asked the oldest one what he was afraid of. I’m told that they were there until it was light.",
      ],
      [
        "Thank him, and ask him to go on to the next city.",
        6,
        1,
        "He has gone, Pharaoh, and half of the city walked with him as far as the bend. I’d thought that he might be angry about it, but he asked me how I’d been sleeping.",
      ],
      [
        "Lock him up. People should listen to their leaders.",
        2,
        -15,
        "We’ve locked him up, Pharaoh. The guard came to me this morning in tears, and said that he’d been afraid of his father all his life, and gave me back the key.",
      ],
    ],
  },
  {
    t: "There’s an old custom in {city}, Pharaoh, that anybody who holds on to the door of the temple can’t be touched. A man has been holding on to it for nine days. He owes money to nearly everybody. People have been bringing him his meals, and most of them are the same people that he owes the money to.",
    ask: [
      [
        "Why are they feeding him?",
        "They say that if he dies, they’ll never be paid. But I’ve been down there to look, Pharaoh, and they stay and talk to him. He’s very good company. I think that this may be how he came to owe so much of it in the first place.",
      ],
      [
        "How did he lose it all?",
        "He lent it. He’d borrow from one man in the morning, and by the evening he’d have given it to the next one who had a sad face. I’ve added it up, and he has kept nothing for himself except for a hat.",
      ],
    ],
    a: [
      [
        "Whoever he lent to must pay back whoever he owes.",
        6,
        12,
        "It turned out to be the same people, Pharaoh, all the way round. They worked it out among themselves on the temple steps, and at the end of it nobody owed anybody anything except for the hat.",
      ],
      [
        "He’ll work it off, a day for each of them.",
        5,
        6,
        "They’re quarrelling over who’s to have him first, Pharaoh. He has already been asked to two weddings.",
      ],
      [
        "A door is only a door. Take him off it.",
        -5,
        -13,
        "It took four men to open his hands. The priests are washing the door, Pharaoh, and I’ve noticed that people have begun to walk on the other side of the street from it.",
      ],
    ],
  },
  {
    t: "Somebody in {city} has been writing songs about me, Pharaoh, and they’re very good. That’s what I can’t forgive. I hear children singing them under my window. I found out this morning who it is, and it’s the woman who has been teaching my own household to sing for the last three years.",
    ask: [
      [
        "What do the songs say?",
        "There’s one about how I walk, and there’s one about the time that I fell off the platform at the harvest feast. The new one asks where the grain went in the spring. ... I was going to ask you to look past that one.",
      ],
      [
        "Where did the grain go in the spring?",
        "It was moved, Pharaoh. It was moved into my storehouse, to keep it dry, and then it was forgotten there. I had truly forgotten it. I remembered it when I heard the second verse.",
      ],
    ],
    a: [
      [
        "Give back the grain, and let her sing.",
        -4,
        15,
        "They came and fetched it this morning, Pharaoh, and they were singing. There’s a third verse now. I come out of it a good deal better than I’d expected, although I still fall off the platform.",
      ],
      [
        "Ask her for one about something else.",
        4,
        2,
        "She has written one about you, Pharaoh. I don’t think that it would be right for me to sing it to you. It’s very good.",
      ],
      [
        "No more songs.",
        8,
        -13,
        "It’s quiet under my window now. They hum, Pharaoh. They look straight at me and they hum, and I can’t have a person arrested for humming, because I’ve asked.",
      ],
    ],
  },
];
