# Oaths that come from who you are

Three parts, from a call on 2026-12-30.

## 1. What you do changes who your pharaoh is

**Asked for, and called essential.** Approved, and in the game since 2026-12-30.

The pharaoh has the same five sliders as everybody else (see [what loyalty changes](../what-loyalty-changes/)). A few deeds
already pulled on them, but most of what you do didn't. Now nearly everything does.

- Every deed with tags pulls on you: mercy makes you gentle, bread generous, truth open, offerings devout, respect for
  the army brave, and the other way round. `TAG_PULLS` in `src/rules/nature.js` has the sizes.
- Things that aren't judged count as well (`PULLS`, same file): leading the army, training, hunting, going out in
  disguise, paying an enemy to leave, hiring a taster, having somebody followed.
- What the vizier or the queen decides for you doesn't change you. Leaving people at the door until the season ends makes
  you a little guarded.
- Old deeds fade by a tenth each season, so only somebody who goes on doing the same kind of thing turns into it.
- Nobody sees a number. When you cross the middle of a slider there's one line of talk in the news, at most every three
  seasons, and your wife or husband says something the next time you visit (`src/rules/noticed.js`,
  `src/text/you-have-changed.js`).

### What the test reigns showed

`node tools/pharaoh-over-time.mjs 12`: twelve reigns for each player, starting a little brave, harsh, devout, grasping and
open. One player answers at random, and the others always pick whatever pulls furthest their way. The old game was measured
with ten reigns each.

| The player wants to be | Moved a step, old game | Moved a step, now | Seasons until then, now |
| --- | --- | --- | --- |
| brave | 100% | 92% | 5 |
| timid | 0% | 67% | 16 |
| gentle | 10% | 100% | 4 |
| harsh | 100% | 100% | 4 |
| devout | 100% | 100% | 4 |
| doubting | 70% | 75% | 10 |
| generous | 100% | 100% | 5 |
| grasping | 70% | 100% | 5 |
| open | 70% | 100% | 5 |
| guarded | 100% | 100% | 3 |

- Random answers make about 5 steps in a reign over all five sliders (4 before), and end near where they started.
- Timid is slow because courage is only asked for in war, hunts and plots, and many reigns have few of those.
- The first try had no fading and weighed honest answers as much as lies. Every pharaoh then drifted towards devout and
  open, because most answers in the game are polite ones.

## 2. Who your pharaoh is decides what you can say

**Asked for ("pretty materially").** In the game, approved 2026-12-31.

- **Answers disappear.** Somebody gentle never sees "Have him beaten", and somebody timid never sees "I'll lead them
  myself". An answer that pulls hard is hidden from everybody who leans the other way, and one that pulls less only from
  those at the very end of the slider. Mild answers stay for everybody, so a pharaoh can still turn into somebody else a
  step at a time.
- **Answers appear.** Eight new judgements in court cases (`src/matters/only-from-you.js`) and fifteen things to say to
  the people at court (`src/text/only-from-you.js`), each for one kind of pharaoh. All of them are heard of again months
  later.
- **There is always a choice.** A scene that had two real answers keeps at least two. Questions don't count. If too much
  is hidden, the least unlikely answers come back.
- Nothing on screen says that an answer is missing, or why one is there.
- What you name, such as a person or a city, is never hidden, and neither is anything on the stones and scrolls. The
  oracle’s scenes are left alone, because they have a plan of their own.

For new scenes: give an answer `tags` (the same that `doDeed` takes) and the rest follows, or write `unlike: "very gentle"`
or `only: "devout"` on it. `src/rules/what-you-would-say.js` explains the words.

### What the test showed

Pharaohs with random sliders, playing by themselves:

- 59% of the final judgements in court cases, and 56% of the talks at court, show something different from what they would
  for somebody else.
- News and requests that come to the door change far less, about 1 in 20 of them, because most only have mild answers.
- You can still change. A player who always picks whatever pulls furthest one way moves a step nearly every time: 68% for
  timid, 90% for doubting, and 97% or more for the rest. Counted with sixty reigns each, by
  `tools/pharaoh-over-time.mjs`.

## 3. The oath is decided by who you are

**Being talked through. Nothing is built.**

From the call: you don't choose your oath. Your sliders and how you were raised decide it, so raising a child shapes the
next pharaoh's oath. It can be anything, and doesn't come from a list of three. If you dislike it, you should want to do
everything you can to change your pharaoh. Once what you do has gone against the oath for long enough, a vision changes
it, and you can't choose to have one.

Proposed, not decided: every oath is something the game can check and has a reason from childhood; keeping even a cruel one
pays off; one vision in a reign at most, and only after years; some at court doubt it.

Oaths from the call (wording tidied):

- I will rid my father's court of the snakes that killed him.
- I will see all of Egypt, and leave no corner of my kingdom unvisited.
- I will win not one war, but two. (A child living up to a father who fought.)
- I will bring new goods to Egypt, things our people have never seen.
- In my lifetime our scribes will uncover four secrets that our fathers never knew. (A bookish child. The word "secrets"
  is a suggestion.)
- Rich and poor alike will drink wine in my reign. (A failed harvest doesn't break it.)
- I will tear down the false idols of two gods, for all the poison that they have spread amongst our people.
- I will strip the temples of the gods whom I don't like.

Suggested, waiting for a reaction: nobody put to death by my word; give back every stone that my father took; my children
will know that I love them; open storehouses; no thief will reach my door again; change nothing that my father built; my
father's name forgotten; the city that shut its gates will pay; more gold than anybody can count; nobody speaks against me
twice.

### The vision

**Asked for** (2026-12-31): "you get a vision and you can choose to accept or not accept new oath". Approved, and in
the game since 2026-12-31.

- It comes once in a reign at most, after five seasons or more, and only when another oath fits the pharaoh's sliders clearly
  better than the one that was sworn. If you've already broken the oath, it takes less. Nobody can ask for it.
- There is a dream for each oath. Then you swear the new one or keep the old one. Only a very doubting pharaoh can say that it
  was the supper.
- If you swear again, whoever had counted on the old oath comes in the morning, and minds. If you refuse, people hear of it, and
  like you better for keeping your word. Both can be heard of again months later.
- Rules: `src/rules/visions.js`. Words: `src/text/visions.js`. It replaces `changeOfHeart`, which only offered two of the oaths.

What is there already: `src/text/oaths.js` has four oaths, and `src/rules/swearing.js` picks the one that fits.
