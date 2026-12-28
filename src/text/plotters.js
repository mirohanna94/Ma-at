// What a plot looks like from outside while it is being prepared, and what happens when somebody tries to kill you early.
// Lines are keyed by the sliders of whoever leads the plot (see rules/sliders.js).

// Two groups have joined together.
export const JOINED_SIGNS = {
  any: "Somebody from {plotters} and somebody from {friends} were seen in the same boat after dark, and each of them has given a different reason for it.",
  guarded:
    "Two people at court who have never been able to stand each other have begun to agree about everything, and nobody can say when it started.",
};

// Somebody has put their own man at the pharaoh's door.
export const DOOR_SIGNS = {
  any: "The guard who stood at your night door for nine years has gone home to his village, and nobody can remember who chose the new one.",
  grasping:
    "The guard at your night door has bought his mother a house, although he’s paid in bread like all the others.",
  harsh:
    "The guard who stood at your night door for nine years was found beaten behind the stables, and somebody else was already standing in his place.",
};

export const DOOR_ASK = {
  t: "Can I trust the men who guard my door?",
  yes: "I believe so, Pharaoh. I know where each of them was born and what he owes, and nobody has offered them anything that I’ve heard of. I’d ask me again in a season, though, because it only takes one of them.",
  no: "No, Pharaoh, I’m afraid that you can’t. One of them has been paid to leave the door open on a night that he’ll be told about later. I’ll have him gone before supper, and I’ll put a man there whom I’ve known since we were boys.",
};

// An early try at killing you. `missed` is told when somebody or something else was hurt instead.
export const ATTEMPTS = {
  barge: {
    missed:
      "Please don’t lean on that rail, Pharaoh. The boy who carries your lamp leaned on it this evening, and he went into the river with it. When we’d pulled him out we looked at the wood, and it had been sawn nearly through from underneath, and the cut had been filled with wax so that you wouldn’t see it.",
    hurt: "You mustn’t try to stand up yet, Pharaoh. The rail of the barge gave way when you leaned on it, and you struck the steps before you reached the water, so your side is torn open. I’ve looked at the wood since then. It had been sawn nearly through from underneath, and the cut had been filled with wax.",
  },
  figs: {
    missed:
      "Please put that down, Pharaoh. The basket of figs came this morning, and nobody knows who sent it, and the monkey from the garden had taken two of them before anybody could stop her. She was dead by noon. I cut one of the others open, and there was something grey pushed into the middle of it.",
    hurt: "You’ve been asleep for two days, Pharaoh. You ate a fig from a basket that came without a name on it, and the doctor made you drink salt water until it came up again. You only had the one. He doesn’t believe that you’d have woken up if you’d eaten a second.",
  },
  arrow: {
    missed:
      "Are you hurt, Pharaoh? Somebody shot at you from the reeds while you were getting into the boat, and if you hadn’t bent down to fix your sandal it would have hit you. The arrow is still in the mast. I sent men in after him, but all they found was the place where he’d been sitting, and he’d been there long enough to eat a meal.",
    hurt: "Lie still, Pharaoh, because it’s only just stopped bleeding. Somebody shot at you from the reeds while you were getting into the boat, and the arrow went in under your shoulder. I sent men in after him, but all they found was the place where he’d been sitting, and he’d been there long enough to eat a meal.",
  },
};

export const WHO_KNEW = {
  t: "Who knew that I’d be there?",
  priests:
    "They knew at the temple, Pharaoh, because you’d promised to come for the evening offering. They sent a boy to me twice to ask what time you’d be passing, and I thought at the time that it was only good manners.",
  army: "The commander’s office decides who stands where, Pharaoh, and today was the first time this year that there wasn’t a soldier on that side of you. I’ve asked them why, and they told me that it was a mistake in the list.",
  gov: "Somebody had written from here to the governors to tell them where you’d be this week, Pharaoh. I found the copy among the letters, and I’m ashamed to say that it was one of my own clerks who wrote it.",
  family:
    "Hardly anybody did outside your own house, Pharaoh. You only decided on it last night at supper, and I’ve been trying since then to think who else could have heard you. I’m sorry, because I know what I’m saying.",
  // A guarded plotter doesn't leave this behind.
  nobody:
    "Everybody did, Pharaoh, and that’s what troubles me. Somebody had taken care to mention it to the kitchen, the stables and the harbour, so I can’t say that it came from one place more than another. Whoever did this has thought about being asked.",
};

export const HOW_IT_CAME = {
  t: "How did it get as far as my table?",
  priests:
    "It came with the bread from the temple, Pharaoh, and nobody looks through that, because it’s already been offered to the god. The baker’s boy says that there were eleven baskets when he left Thebes and twelve when he got here.",
  army: "The soldiers at the gate are supposed to open every basket, Pharaoh. They remember this one, and they told me that they’d had an order from the commander’s office to let it through, although they can’t show it to me.",
  gov: "It was on one of the governors’ boats with the taxes, Pharaoh, and it’s written down in the list like everything else. The clerk noticed it, because nobody has ever paid their taxes in one basket of figs.",
  family:
    "It didn’t come through the gate at all, Pharaoh, because I’ve asked them and they never saw it. It was already inside when the cook got up. I’m sorry, but I think that it was packed in your own house.",
  nobody:
    "I can’t find out, Pharaoh, and I’ve tried. The gate thought that it came from the kitchen, and the kitchen thought that it came from the gate, and the basket is the kind that you can buy in any market. Whoever did this has thought about being asked.",
};

export const NEWS_OF_IT = {
  t: "Who has heard about this?",
  any: "The people who were standing there, Pharaoh, and whoever arranged it, who must be wondering by now why he hasn’t heard any crying. By supper it will be all over the palace, so if there’s something that you’d like them to believe, then I ought to begin saying it now.",
};

export const QUESTIONED = {
  found:
    "It took us most of the month, Pharaoh, because each of them was more afraid of somebody else than of us. In the end one of the servants said that he’d been paid to look the other way, and that the one who paid him was from {plotters}. Senu knows, and he’s only waiting for you to say the word.",
  silent:
    "We’ve asked everybody, Pharaoh, and some of them twice. They all remember the day very well, and none of them remembers seeing anybody. I don’t think that they’re all lying, but I think that one or two of them are, and people at court have begun to ask me who’ll be questioned next.",
};

export const NEW_GUARDS =
  "I’ve sent for twelve of the Medjay, Pharaoh, because they answer to their own chief and they don’t owe anybody at court a favour. They’ll sleep across your door for the next year. The old guards have gone home, and one of them left so quickly that he forgot his sandals.";

export const PRETENDED = {
  slipped:
    "I told everybody that it had been an accident, Pharaoh, and that you’d laughed about it. Then somebody from {plotters} said to me how lucky it was that you’d been warned in time, and I hadn’t told anybody that you were warned. I went straight to Senu with it, so he knows whom to go to when you say so.",
  careful:
    "I told everybody that it had been an accident, Pharaoh, and that you’d laughed about it. They all said how glad they were, and I watched every one of their faces while they were saying it. I’m sorry, but I couldn’t tell you which of them wasn’t.",
};

// Added to the news on the night they come for you, if somebody has joined them.
export const NOT_ALONE = " They haven’t come alone either, because I saw some from {friends} among them.";
