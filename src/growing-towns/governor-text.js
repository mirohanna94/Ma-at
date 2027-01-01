// What the people of a town far from any city say when it has grown too big to go on without somebody in charge: the story that
// makes them come, the people the pharaoh can choose from, and what is heard from them later. One story for each kind of town.
//
//   liked   the one whom the people there would choose
//   yours   somebody of the pharaoh's own, who has never lived there
//   ally    somebody from there who wants what the pharaoh wants, and isn't liked for it
//   priest  only where a god has a hold on the place
// {town} is the name of the town, and {name} the name of whoever was chosen.
export const STORIES = {
  mine: {
    who: "Keeper of the well at {town}",
    f: 1,
    mood: "afraid",
    text: "There are two men at {town} who each believe that they’re in charge of us, Pharaoh. The foreman wants every family down in the shafts for as long as the seam holds. The man who teaches the young ones says that we’re ruining good metal by hurrying, and he’s told them to put the furnaces out. Last month each of them sent his own donkeys to the river for water, and the drivers met on your road and fought until the jars were broken, so for two days there was hardly anything in my well. We need one person whom all of us have to obey, and we’d like you to choose.",
    asks: [
      {
        t: "Whom would the people choose?",
        text: "The teacher, Pharaoh. He knows the name of every child in the place, and when the west shaft came down it was he who went in with a lamp. But he’s never once asked how much we send you, and I think that you ought to know that before you decide.",
      },
      {
        t: "What happens if they go on quarrelling?",
        text: "Then the families who came last will go back to the river, Pharaoh. They ask me about the road when they come for water. They pretend that they’re asking for somebody else.",
      },
    ],
    people: {
      liked: {
        pick: "Let me hear the teacher.",
        role: "Teacher of the miners",
        old: 1,
        text: "I won’t tell you that I’d send you more than the foreman would, Pharaoh, because at first I’d send you less. I want the roofs held up with timber, and I want nobody under twelve below the ground. People will come and live in a place like that, and they’ll stay there when they’re old. The foreman can empty that hill in six years. I’d like my pupils’ children to have something left to dig.",
        ask: {
          t: "And if I need the gold now?",
          text: "Then I’m the wrong man, Pharaoh, and it’s better that we both know it today.",
        },
        yes: "Thank you, Pharaoh. I’ll begin with the timber. And I’ll go to the foreman’s house before I go to my own, because he has six children to feed and he’ll be sure that I’ve come to turn him out.",
      },
      ally: {
        pick: "Let me hear the foreman.",
        role: "Foreman of the shafts",
        text: "They don’t like me, Pharaoh, and I’ve stopped expecting it. I wake them before it’s light, because by noon a man can’t hold the stone he’s cutting. I count what goes into the baskets and what comes out of the furnace, and when the two don’t agree I go through people’s bedding. You built that road because you wanted what’s in the hill. I seem to be the only one out there who remembers it.",
        ask: {
          t: "What about the ones who died in the west shaft?",
          text: "There were three of them, Pharaoh, and one was my sister’s boy. I had told the teacher’s pupils to leave that wall alone, and they were told by somebody else that I only shout. I’d make sure that there’s one voice down there.",
        },
        yes: "Then the furnaces will be lit again by the time you’ve finished your supper, Pharaoh. I know what they’ll say about me when they hear it. They may say it as long as they carry something while they’re talking.",
      },
      yours: {
        pick: "I’ll send somebody from my own treasury.",
        role: "Scribe of the treasury",
        young: 1,
        text: "I’ve weighed what comes in from {town} for four years, Pharaoh, and I could tell you which week the foreman was ill. I’ve never seen the place. I’d take my own scales, and two men who can read, and I’d write to you every month. They won’t be glad to see me. But neither of the two who are quarrelling would have lost to the other, and I think that they could both live with that.",
        ask: {
          t: "Can you live in the desert?",
          text: "I’ve asked my wife that question, Pharaoh, and she’s asked me how long for. I told her that I’d find out this morning.",
        },
        yes: "I’ll leave with the next donkeys, Pharaoh. You’ll have the first letter within the month, and it’ll have numbers in it, even if they aren’t good ones.",
      },
      priest: {
        pick: "Let me hear {god}’s priestess.",
        role: "Priestess of {god}",
        f: 1,
        old: 1,
        text: "Before any of them go down they touch the doorpost of her shrine, Pharaoh, the teacher and the foreman as well, and the paint has worn off as high as a man can reach. They call her the Lady of the Good Colour, because she’s in the stone and lets herself be found. I’ve buried their dead and I’ve named their children, so they do what I ask of them. You should know that she’d be given her share before you were given yours.",
        // For a town whose people brought another god with them.
        otherGod:
          "Before any of them go down they touch the doorpost of the temple, Pharaoh, the teacher and the foreman as well, and the paint has worn off as high as a man can reach. When there was nothing out there but the shaft they carried {god} all the way on a donkey, wrapped in a blanket, because nobody wanted to be the first to die in a place where no god knew them. I’ve buried their dead since then and I’ve named their children, so they do what I ask of them. You should know that {god} would be given a share before you were given yours.",
        ask: {
          t: "What will become of the town when the seam is finished?",
          text: "People walk a long way to sleep beside a shrine and be told their dreams, Pharaoh. The gold brought us out there, but I’ve never thought that it was the gold that kept us.",
        },
        yes: "I’ll say so to {god} tonight, Pharaoh, although I expect that it’s known there already. And I’ll have both of those men carry {god} through the town together, one at each end, so that they have to walk at the same speed.",
      },
    },
  },
  stop: {
    who: "Innkeeper from {town}",
    f: 0,
    mood: "calm",
    text: "I’ve come to ask what we owe you, Pharaoh, because at {town} nobody knows. When there were only four houses beside the well we gave your tax man a jar of beer and he went away contented. Now there are caravans three deep at the trough, and I’ve seen more silver change hands in a morning than my father saw in his life. We’d like to pay what’s right. But everybody has worked out a different amount, and it’s always the neighbour who should be giving more. Somebody has to sit down with a scale and count it, and nobody will let it be me.",
    asks: [
      {
        t: "Why won’t they let it be you?",
        text: "Because I water my beer, Pharaoh. Everybody does it on that road. But I was foolish enough to say so.",
      },
      {
        t: "Whom do people trust?",
        text: "There’s a widow who dug the second well with her own two sons, Pharaoh, and never asked anything for the water. If she told them that the sun rose at noon, they’d start getting up later. The other one you’ll hear about is a dealer in hides, who has already paid you more than all the rest of us, and they can’t forgive him for it.",
      },
    ],
    people: {
      liked: {
        pick: "Let me hear the widow.",
        role: "Widow who dug the well",
        f: 1,
        old: 1,
        text: "I can’t read, Pharaoh, so you’d have to lend me somebody who can. But I know which of them had a good year, because I see how much they give the donkeys. I’d take a little from everybody, and nothing at all from anyone in their first year, since those are the ones who still might turn back. You’d get less than you could. But caravans go where they’re treated fairly, and they talk to each other all the way from Kush.",
        ask: {
          t: "Why did you never ask for anything for the water?",
          text: "My husband died of thirst two days from there, Pharaoh, on the old track, before you made the road. I didn’t want to be thinking about the price of it every time I let down the rope.",
        },
        yes: "Then I’ll need the scribe soon, Pharaoh, and a patient one if there is such a thing. I’ll go on drawing the water in the morning. They wouldn’t know where to find me otherwise.",
      },
      ally: {
        pick: "Let me hear the dealer in hides.",
        role: "Dealer in hides",
        text: "I paid you a tenth of everything last year, Pharaoh, and nobody asked me to. My neighbours think that I did it so as to sit where I’m sitting now, and they’re right. That town exists because your soldiers walk up and down that road. If the money for them stops then so do they, and in one summer we’d have thieves at the trough. I’ve explained it to everybody, and they’ve begun to cross the street when they see me.",
        ask: {
          t: "What would you do with those who won’t pay?",
          text: "I’d keep their donkeys until they did, Pharaoh. A man will hide his silver from you for years, but he can’t hide a donkey that wants its dinner.",
        },
        yes: "You won’t be sorry, Pharaoh. They’ll be sorry, but only until they see the wall that I’m going to build them with it.",
      },
      yours: {
        pick: "I’ll send one of my own scribes.",
        role: "Scribe of the harbours",
        text: "I’ve counted cargo at the harbours for eleven years, Pharaoh, and merchants are the same whether they come by water or by sand. They open the sack at the top. I’d have every load tipped out on a mat and written down before it leaves. It would take some of the pleasure out of the place, I admit. They’d dislike me by the end of the first week, but they’d know to the grain what they owe, and so would you.",
        ask: {
          t: "What if they simply go round the town?",
          text: "There isn’t any water if they go round, Pharaoh. I looked at the map before I came in.",
        },
        yes: "Then I’ll take my mats and my scales, Pharaoh. I’d be grateful if you let me have two of the Medjay for the first month, and after that I hope that they’ll only be bored.",
      },
    },
  },
  fort: {
    who: "Sergeant of the border guard at {town}",
    f: 0,
    mood: "afraid",
    text: "I have to report something that we did, Pharaoh, and nobody else would bring it. There’s a village a day’s walk from {town}, our own people, who keep goats. We’d had no grain boat for five weeks. Some of the men went out at night with their spears, and they came home in the morning with forty goats, and our children ate meat and everybody sang. I sang too. Then the goatherds came and stood in front of our gate, and they didn’t shout or throw anything. They stood there all day. We’ve got so used to having enemies that we went and found some, and we need somebody over us who’ll stop it from happening again.",
    asks: [
      {
        t: "Was anybody hurt?",
        text: "One of the herdsmen lost an eye, Pharaoh. He’s about as old as my son. He was one of those who stood at the gate.",
      },
      {
        t: "Who led them?",
        text: "Our captain did, Pharaoh. I ought to tell you that there isn’t a man on that wall who wouldn’t follow him again tomorrow. When there was no bread he was the last to eat, and we all saw it.",
      },
    ],
    people: {
      liked: {
        pick: "Bring me the captain who led them.",
        role: "Captain at the border",
        text: "I did it, Pharaoh, and I won’t say that somebody else told me to. I had two hundred people behind me with nothing in their bowls, and I thought about them, and I didn’t think any further than that. I’ve sent back the goats that were left. If you make me governor they’ll do what I say, because they always have, and what I’ll say first is that every house gives a tenth of its bread to that village until the boy is grown.",
        ask: {
          t: "And if the grain is late again?",
          text: "Then I’ll come to you myself, Pharaoh, and I’ll be very hard to send away. I should have done that the first time.",
        },
        yes: "I didn’t expect to leave this room with more than I brought into it, Pharaoh. I’ll go by way of the village. I want them to hear it from me, and they can shout this time if they’d like to.",
      },
      ally: {
        pick: "Did nobody speak against it?",
        role: "Old archer from the wall",
        old: 1,
        text: "I barred the gate that night, Pharaoh, and they lifted me out of the way as if I’d been a stool. Since then nobody has sat beside me at supper. I served under two pharaohs before you. When soldiers start to feed themselves they find out how easy it is, and in ten years’ time you’d have a chief out there with a fort that you paid for. I’d have the spears locked up at sunset and counted. They’d hate it, and you’d sleep better.",
        ask: {
          t: "Why should they obey you, if they moved you like a stool?",
          text: "Because I’d have your name behind me, Pharaoh. That night I only had my back.",
        },
        yes: "Then I’ll want a strong lock, Pharaoh, and somebody younger to stand next to me while I turn the key. I’m too old to be liked in any case. It takes years, and I haven’t got them.",
      },
      yours: {
        pick: "I’ll send an officer of my own.",
        role: "Officer of the royal guard",
        young: 1,
        text: "I’d bring twenty men who’ve never been hungry out there, Pharaoh, and that’s the whole of my advantage. I’ve no friends on that wall and nobody on it has ever saved my life, so I could punish the ones who used their spears without lying awake. I’d drill the rest until they were too tired to think of goats. They’ll call me the pharaoh’s boy, I expect, but I’ve been called that before, and by better soldiers.",
        ask: {
          t: "Whom would you punish?",
          text: "The one who took the boy’s eye, Pharaoh, and the captain who let it come to that. The others I’d send to build the goatherds a wall.",
        },
        yes: "We can be on the road tomorrow, Pharaoh. I’d ask you for one thing only, which is that the grain boat gets there before I do.",
      },
    },
  },
  canal: {
    who: "Farmer from {town}",
    f: 1,
    mood: "hurt",
    text: "It’s about the water gate, Pharaoh. When you gave us the canal there was enough for everyone, and whoever got up first in the morning opened the gate. Now {town} has more fields than you could walk round in a day. My brother-in-law has the ones nearest the water, and he’s had the gate open all night, and at the far end they’ve watched their barley go yellow with the canal in plain sight. Two families who shared an ox for ten years have sawn the yoke in half. One person should hold the key to that gate, and I don’t think that it should be anybody who’s already shouting.",
    asks: [
      {
        t: "Which end of the canal are your own fields at?",
        text: "In the middle, Pharaoh, so both ends come and tell me about the other. I’ve started going to bed when it gets dark so that my lamp isn’t burning.",
      },
      {
        t: "Whom do they listen to?",
        text: "There’s an old man who walks the banks every morning and stops up the rat holes, Pharaoh, and nobody has ever paid him for it. They’d take it from him. My brother-in-law thinks that it should be him, and he’ll tell you so himself, because he’s come too.",
      },
    ],
    people: {
      liked: {
        pick: "Let me hear the old man from the banks.",
        role: "Old man who minds the banks",
        old: 1,
        text: "I’d open it for the far end first, Pharaoh, while it’s cool, because water has a long way to go and half of it is lost before it gets there. The near fields can have what’s left, and there’s always plenty left. I’ve worked that out by walking up and down. I wouldn’t press anybody about the grain tax in the first year or two. People plant more when they aren’t frightened, and I’d sooner bring you a small sack every year than one big one.",
        ask: {
          t: "What will you do when the near end complains?",
          text: "I’ll ask them to walk down with me and look at the barley, Pharaoh. It’s hard to shout at anybody about water while you’re standing in their field.",
        },
        yes: "I’ll wear the key round my neck, Pharaoh, and then I can’t put it down somewhere and forget it. My wife will tell you that that’s the real danger.",
      },
      ally: {
        pick: "Let me hear the brother-in-law.",
        role: "Farmer with the near fields",
        text: "I had the gate open all night and I’ll say so to your face, Pharaoh. My land gives twice what theirs does for the same water, so where do you want it to go? You dug that canal to fill your stores. Let me put the best land under water first, and lay the poor strips at the end together, and let those people work for wages instead of praying over sand. I’d fill you two more boats every harvest. They call me greedy, but I’ve never yet asked them for bread.",
        ask: {
          t: "Would they get any say in it?",
          text: "They’d get paid, Pharaoh. I know it’s not what they’ll answer if you ask them. Ask them again after the first bad flood.",
        },
        yes: "You’ll see it at the first harvest, Pharaoh. I only hope that somebody tells my wife’s sister gently, because I have to eat at her house.",
      },
      yours: {
        pick: "I’ll send my overseer of canals.",
        role: "Overseer of canals",
        text: "I measured the ground for that canal myself, Pharaoh, so I know to a hand how much water is in it. I’d cut a mark into the stone of the gate, and each field would get so many marks by the clock, and it would be written on a wall where everybody can see it. There’s a tax that goes with so many marks as well. They’ll say that I’ve never pulled a weed in my life. It’s true, but the water won’t mind.",
        ask: {
          t: "And if they open the gate at night?",
          text: "Then the mark will be wet in the morning, Pharaoh, and I get up very early.",
        },
        yes: "I’ll take the cord and the measuring rod, Pharaoh, and a chisel for the gate. In my experience people fight much less about a number that they can go and look at.",
      },
    },
  },
  wood: {
    who: "Mother of three from {town}",
    f: 1,
    mood: "hurt",
    text: "When a child is born at {town} we plant a tree, Pharaoh, and it’s the child’s. Nobody ever wrote that down. Last week I came home and my daughter was sitting on a stump. She’s five, and it was hers, and it was only as thick as my leg. The sawyers said that they’d been short of one trunk for your boats and they couldn’t tell it from the others. They were ashamed, I think, but the next day they took another one. There are too many of us now to know whose tree is whose. Somebody has to say which ones may be cut, and we’ll never agree on it by ourselves.",
    asks: [
      {
        t: "How long does a tree need?",
        text: "Six years until it’s worth sawing, Pharaoh, and ten until anybody would call it a good one. A sawyer needs a morning. That’s the whole trouble, if you think about it.",
      },
      {
        t: "Whom would the people choose?",
        text: "There’s a woman who carries the water out to the young ones, Pharaoh, and she knows them all apart. The sawyers would rather have their own master. He’s come as well. He walked behind me the whole way here, and he carried my youngest when she got tired, so I can’t even be properly angry with him.",
      },
    ],
    people: {
      liked: {
        pick: "Let me hear the woman who waters the trees.",
        role: "Woman who waters the young trees",
        f: 1,
        old: 1,
        text: "I’ve got four hundred that are younger than my grandson, Pharaoh, and I go round them with a yoke and two jars from the time it gets light. I’d put a red thread on every tree that may be cut, and I’d put it there myself. You’d wait for your timber some years. I won’t say that you wouldn’t. But when I came out here there were a hundred trees and you could see through them from one side to the other, and now children get lost in there.",
        ask: {
          t: "What if a boat has to be built in a hurry?",
          text: "Then I’ll walk round once more and look for one that’s crooked, Pharaoh. There’s always one that won’t ever be happy.",
        },
        yes: "I’ll need a great deal of red thread, Pharaoh. And I’ll plant the little girl a new one tonight, and I’ll tell her that you asked about it.",
      },
      ally: {
        pick: "Let me hear the master of the sawyers.",
        role: "Master of the sawyers",
        text: "I cut that child’s tree, Pharaoh. It wasn’t one of my men, whatever you’ve been told. Your boatbuilder had sent to us three times for one more rib, and I looked round, and it was straight. I’d do it by rows. You cut one row and you plant that row again, and next year you take the row behind it, and nobody gives a tree a name. It would look like a field of barley. They hate the idea. But you’d know in advance how many trunks you’d get, every year, for as long as anybody lives there.",
        ask: {
          t: "What did you say to the girl?",
          text: "I made her a horse out of what was left, Pharaoh. She won’t touch it. Her mother says that she sleeps beside it, though.",
        },
        yes: "Then the first row goes down when I get back, Pharaoh, and it’ll be planted again before the sap’s dry. They can shout at me while they’re digging the holes.",
      },
      yours: {
        pick: "I’ll send somebody from my own boatyard.",
        role: "Shipwright from the royal boatyard",
        young: 1,
        text: "I’ve built with their timber for six years, Pharaoh, and I’ve never seen where it comes from. Half of it reaches us too short, or it’s split because somebody sawed it green, and I burn it to keep warm. If I were there I’d leave more trees standing, and it wouldn’t be out of kindness. I’d only take the ones that I can use. They won’t like having somebody from the river tell them what a tree is for.",
        ask: {
          t: "And the children’s trees?",
          text: "I hadn’t heard about those until I sat down beside that little girl outside, Pharaoh. I’d have to ask her which ones they are.",
        },
        yes: "I’ll take my own saw, Pharaoh. My father made it. I’ll let them try it, and I expect that we’ll get on after that.",
      },
      priest: {
        pick: "Let me hear {god}’s priestess.",
        role: "Priestess of {god}",
        f: 1,
        old: 1,
        text: "They call her the Lady of the Sycamore, Pharaoh, and she leans out of the tree and gives the dead something to drink. So people out there already ask me before they lay an axe to an old one. I’d keep a part of the wood for her, round the shrine, and no saw would go into it. The rest could be cut when I’d said the words. It would be slower. But I’ve never known anybody steal a trunk that had been prayed over.",
        // For a town whose people brought another god with them.
        otherGod:
          "The first thing that we had out there was {god}, in a niche cut into the biggest tree, Pharaoh, because there wasn’t a wall yet to put one in. There’s a temple now, and the niche is still there, and the bark has grown round it like a hand. So people already ask me before they lay an axe to an old tree. I’d keep a part of the wood for {god}, and no saw would go into it. The rest could be cut when I’d said the words. It would be slower. But I’ve never known anybody steal a trunk that had been prayed over.",
        ask: {
          t: "How much of the wood would you keep?",
          text: "As much as my voice reaches from the door, Pharaoh. I’ve got a cough this winter, so it’s a good time to agree on it.",
        },
        yes: "Then I’ll walk round it with a cord on the first day of the month, Pharaoh, and everybody will come and hold a piece of the cord. Somebody will bring beer. That’s how we’ve settled most things.",
      },
    },
  },
};

// Some months later. Whoever the people would have chosen comes to court if it wasn't them. When it was, the one who wanted
// what the pharaoh wants comes instead.
export const PASSED_OVER = {
  mine: {
    text: "I’ve stopped teaching, Pharaoh. I wanted to tell you that myself. Since {name} came I’ve watched them send my pupils down before they can tell sound rock from bad, and when I say so I’m reminded that I wasn’t chosen. Eleven families have asked me to take them somewhere else, and I’ve told them to wait until I’d spoken to you.",
    stay: {
      t: "Go back. Nobody works below until you’ve seen the roof.",
      text: "Will you put your seal on that, Pharaoh? They’d believe me, but {name} would like to see the seal. Then I’ll go back tonight, and I’ll tell the eleven families that they can unpack.",
    },
    go: {
      t: "Then take them, and go.",
      text: "Yes, Pharaoh. I’ll leave my lamps for whoever comes after me. I’ve marked which walls not to touch, and I hope that somebody will read it to them.",
    },
  },
  stop: {
    text: "I’ve still got the rope, Pharaoh, but there’s a man sitting beside my well now, and he writes down who drinks. {name} put him there. A caravan from Kush looked at him last week, and looked at me, and filled their skins and said that they’d try the old track next time. My husband died on the old track. I can’t stand there and watch them go down it.",
    stay: {
      t: "Water is free on my road. Tell them so.",
      text: "I hoped that you’d say that, Pharaoh. I’d have gone on giving it to them in any case, but I’m too old to do it at night. Let {name} count the silver. There’s plenty of that, and nobody ever died for want of it.",
    },
    go: {
      t: "The soldiers on that road have to be paid.",
      text: "I know they do, Pharaoh, and I know that they’re why I’m still alive. I’ll go and live with my son by the river. Somebody else can hold the rope.",
    },
  },
  fort: {
    text: "I’ve kept the men quiet for you, Pharaoh, and it’s getting harder. {name} has them standing in the sun for things that they did before you’d heard of us. Last week somebody painted a goat on the governor’s door. They laughed, and then they all looked at me, and I saw that I’d only have to nod. I didn’t nod. I got on a horse and came here.",
    stay: {
      t: "Then be the second in command, and answer for them.",
      text: "Under {name}, Pharaoh? I’ll have to learn how that’s done. But they’ll see me salute, and there are plenty of them who’ll do it if I do. I’ll begin by washing that door.",
    },
    go: {
      t: "You’ll serve on another border from now on.",
      text: "I thought that it might be that, Pharaoh. It’s what I’d do. Some of them will come after me, and I’d ask you not to call it running away, because they’ll have their spears with them and they’ll only want somewhere to stand.",
    },
  },
  canal: {
    text: "I still walk along the banks in the morning, Pharaoh, although nobody has asked me to stop up a hole since {name} took the key. The fields at the far end have had no water for nineteen days. There’s a woman down there who carries it from the canal in cooking pots, and she’s done two rows. I’ve come because she told me not to bother you with it.",
    stay: {
      t: "The far end gets its water first, one day in three.",
      text: "One in three will do it, Pharaoh. I’d have asked you for one in four. I’ll take {name} the order, and then I’d like to go down there quickly, before she starts on the third row.",
    },
    go: {
      t: "The good land has to come first.",
      text: "It’s a reason, Pharaoh, and I’ll tell them that you gave me one. They’ll move, I think. Barley doesn’t listen to reasons. It’s a pity about the two rows.",
    },
  },
  wood: {
    text: "I still carry the water out, Pharaoh, because {name} never told me to stop. I’ve been counting as I go. There were thirty-one trees with a child’s mark on them in the spring, and there are nineteen. {name} says that they were ready. Perhaps they were. But the children have begun to rub their marks off, because they think that the marks are how the sawyers find them, and I didn’t know what to tell them. So I’ve come to ask you.",
    stay: {
      t: "Nobody cuts a tree with a child’s mark on it.",
      text: "May I tell them that it was you who said so, Pharaoh? They’ll want to put the marks back on tonight, and there’ll be a fight about the lamp. {name} can come and count them with me.",
    },
    go: {
      t: "They’re trees. The children will plant others.",
      text: "They will, Pharaoh. They’ve got more patience than I have. I think that I’ll go to my sister’s and grow beans. You know where you are with a bean.",
    },
  },
  // The one who wanted what the pharaoh wants, in any of them.
  ally: {
    text: "I told you that I’d send you more, Pharaoh, and you chose {name}, and I’ve said nothing about it for months. But I’ve got eyes. Half of what {town} makes stays in {town}. There’s new plaster on the houses, and there’s a feast every time that somebody’s cow has a calf. They’re very fond of {name} out there. I only wondered whether you were being told.",
    stay: {
      t: "Let them have their feasts.",
      text: "As you like, Pharaoh. I’m invited to them too, you know. I’ve never gone, but perhaps I’ll go to the next one and see what it is that we’re paying for.",
    },
    go: {
      t: "Then count for me, and tell me what’s missing.",
      text: "I’ve already begun, Pharaoh. I have it here, going back to the spring. You’ll find that {name} hasn’t kept any of it, and I put that in because it’s true, although I looked very hard.",
    },
  },
};

// When the pharaoh sends for the governor of a town.
export const TALKS = {
  mine: {
    text: "We’ve gone deeper since you last asked, Pharaoh, and the air is worse down there, so they work in short turns and sing to let the ones above know that they’re awake. The furnaces are never cold now. You’ll have seen that what we send you doesn’t need to be cleaned any more.",
    ask: {
      t: "What do people do there when they’re not digging?",
      text: "They carry earth up from the river, Pharaoh, a basket at a time, and they’ve made gardens as big as this table. Somebody has a cucumber. People walk past it in the evening to see how it’s doing.",
    },
  },
  stop: {
    text: "There were caravans from four countries at the well when I left, Pharaoh, and not one of them could understand the others, and they were all selling. We’ve built a second trough. The children have learned to count in every language that comes by, and they charge for it.",
    ask: {
      t: "What do the caravans complain about?",
      text: "The beer, Pharaoh. They’ve complained about it every year, and every year they drink more of it, so I’ve decided that it isn’t really a complaint.",
    },
  },
  fort: {
    text: "It’s been quiet, Pharaoh, and I don’t trust it, but I’ve been told that I never do. We see their fires on some nights. The children have a game in which one of them is the enemy, and there’s been a long discussion about whose turn it is, because nobody will do it twice.",
    ask: {
      t: "Do the goatherds still remember?",
      text: "They remember, Pharaoh. But one of our men married one of their daughters in the spring, and her brother came, the one with the eye. He stood at the back. He stayed until the food was finished.",
    },
  },
  wood: {
    text: "We had so many flowers this spring, Pharaoh, and all of them opened in the same week, so that people came out from the river only to stand under it. We’ve planted more than we cut again. The new ones are on the west side, where there used to be nothing but stones, and they already come up to my knee.",
    ask: {
      t: "Do the sledges still squeak?",
      text: "Dreadfully, Pharaoh. Somebody tried goose fat, and after that every dog in the town ran along behind them. We’ve gone back to the squeaking.",
    },
  },
  canal: {
    text: "The gate has stayed shut at night, Pharaoh, and I can’t tell you how proud we are of that. There are fields now where I remember only sand. We had more geese this year than anybody could count, because they’d never stopped with us before and now they seem to have told each other.",
    ask: {
      t: "Do the young people stay?",
      text: "Most of them do, Pharaoh. A few go off to learn a trade in the cities. They come home for the harvest, and then we have to listen to them telling us what bread costs there.",
    },
  },
};

export const TALK = {
  grain: "Send them grain for the new houses.",
  grainSub: "Costs 4 grain. More people will settle there",
  grainAnswer:
    "That will bring them, Pharaoh. People will put up with sand and flies and a long walk, but they want to see a full store before they send for their mothers.",
  more: "I need more from you this year.",
  moreSub: {
    gold: "Brings 2 gold. Some of them will leave",
    grain: "Brings 6 grain. Some of them will leave",
    acacia: "Brings 4 acacia. Some of them will leave",
  },
  moreAnswer:
    "Then you’ll have it, Pharaoh. I’ll go from door to door for it myself, so that they can be angry with somebody they know.",
  enough: "I’m glad to hear it. Safe journey home.",
  enoughAnswer: "Thank you, Pharaoh. They’ll ask me what you looked like, and I’ll say that you seemed well.",
  again:
    "Nothing much has changed since I was here, Pharaoh. If you’d send for me again in a year I’ll have more to tell you.",
  againAnswer: "Then go home.",
  hearAnother: "Let me hear somebody else.",
  choose: "You’ll be the governor.",
};
