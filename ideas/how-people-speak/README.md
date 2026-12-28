# How people speak

**Status:** asked for by Yousef, 2026-12-28, for all dialogue in the game. The theft at court is written this way and waits
for a verdict. The rest of the game still has to be rewritten.

Yousef's rule: take out the clipped style as much as possible, and avoid short choppy phrases unless the moment is dramatic
or weighty. Use writings of the time as inspiration. A meeting should not end after one choice.

## The voice

1. **Whole sentences, joined together.** People say because, so, although, when and until. Two to four sentences is usual.
2. **They tell what happened, in order,** and they report what others said to them.
3. **They give reasons,** and often say what they've already done for you.
4. **Real questions.** "What have I done wrong?" waits for an answer.
5. **Comparisons from work:** grain, boats, donkeys, doors, the river. At most one in a speech.
6. **Oaths by Amun and by the pharaoh** when it matters, and not otherwise.
7. **Humour comes from the situation,** told by somebody who doesn't find it funny. Not from a quip at the end.
8. **Short means serious.** One short sentence, for a death, a confession or a judgement. If everything is short, nothing is.

It's still plain modern English. No "thee", no "behold", no imitation of a translation.

## What to take out

- Fragments in a row: "It's short. Gone. All of it."
- The pause followed by a twist: "Yes. ... No."
- A last sentence that exists only to be clever. Read the speech without it. If nothing is lost, leave it out.
- The same trick from everybody. A vizier, a thief and a child shouldn't share a sense of humour.

A rough check: the old scenes average 4 to 7 words a sentence, and up to half of their sentences have four words or fewer.
The theft averages 14 words, with 7 in 100 that short. Children may stay shorter.

**Before:** "This one's stealing, Pharaoh. Taweret. A basket a week of salt fish, gone. Cats wait outside her door. Get rid
of her."

**After:** "It gives me no pleasure to say this, because I've eaten my bread beside Taweret for years. But we're losing a
basket of fish every week, and if I keep quiet about it, then at the next count it will be my name that's asked for. You
should know as well that every cat in the street sits down outside her door at sunset and waits. What else am I to think?"

## A meeting that goes on

- Finding something out leads to the next question. It never ends the scene.
- What a check shows comes from the hidden truth. If the count is right, ask why the accusation was made. If it's short, ask who
  did it, and somebody may come forward.
- How people behave comes from who they are as well as what they did. Brave or timid, open or guarded: an innocent person can
  shake and stare at the floor, and a guilty one can argue well.
- Only the pharaoh's judgement ends it, or a wait. It can come back later.

`src/matters/thief.js` is the pattern, and `thief-text.js` has its words.

## What to read

| Read                                                                                                                                                                                                                       | For                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [Late Ramesside Letters](https://isac.uchicago.edu/research/publications/saoc/saoc-33-late-ramesside-letters), letters 46, 37 and 15                                                                                       | Everyday speech, from just before the game begins. An apology for a joke, a short boatload, a worried son |
| [The Eloquent Peasant](https://mqtrinh.github.io/other/egyptian/middle-egyptian/eloquent-peasant_trans-tobin.pdf)                                                                                                          | A poor man speaking to a powerful one                                                                     |
| [The tomb robbery trials](https://archive.org/stream/THEGREATTOMBROBBERIESOFTHETWENTIETHEGYPTIANDYNASTY/THE%20GREAT%20TOMB%20ROBBERIES%20-%20OF%20T%20H%20E-TWENTIETH%20EGYPTIAN%20DYNASTY_djvu.txt)                       | Denials, blame, and taking things back                                                                    |
| [The Report of Wenamun](https://mqtrinh.github.io/other/egyptian/late-egyptian/wenamun_trans-wente.pdf)                                                                                                                    | Foreign rulers, and bargaining                                                                            |
| [The Tale of the Two Brothers](https://www.wisdomlib.org/egypt/book/the-literature-of-the-ancient-egyptians/d/doc4350.html)                                                                                                | A false accusation. The translation is old-fashioned, so don't copy its English                           |
| [A stingy boss and a lack of beer](https://papyrus-stories.com/2019/12/23/a-stingy-boss-and-a-lack-of-beer/) and [A donkey called Rameses](https://papyrus-stories.com/2019/10/04/a-donkey-called-rameses/)                | Ordinary grievances                                                                                       |
| [Ptahhotep](https://www.ucl.ac.uk/museums-static/digitalegypt/literature/ptahhotep.html), section 20, and [Amenemope](https://crcc.org/wp-content/uploads/2024/01/The-Instruction-of-Amenemope.pdf), chapters 3, 4, 13, 17 | Officials, fathers and priests                                                                            |
| [Butehamun's letter to his dead wife](https://egypt-museum.com/butehamuns-letter-to-ikhtay/)                                                                                                                               | Grief. Only parts of it are there                                                                         |

Take the manner and never the sentences, since most of the modern translations are under copyright.

## Still to rewrite

Average words a sentence, on 2026-12-28. The lower it is, the choppier.

| Scenes                                               | Files                                                                                                            | Words    |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------- |
| Quarrel, favour, short sacks, will, quiet visits     | `src/matters/`                                                                                                   | 5 to 6   |
| Plots in the cities                                  | `src/matters/plots-text.js`                                                                                      | 6        |
| City visits and what cities say                      | `src/events/city-visits.js`, `src/text/cities.js`                                                                | 4.5 to 6 |
| What people say when their feelings change           | `src/text/feelings.js`, `characters.js`, `staff.js`, `taster.js`                                                 | 5 to 6   |
| Children, family and the cat                         | `src/events/child-scenes.js`, `src/text/child-talk.js`, `cat.js`, `src/rules/kin.js`, `family.js`, `marriage.js` | 5 to 6   |
| Audiences and the court                              | `src/events/audiences.js`, `court-events.js`, `night.js`, `journeys.js`                                          | 6        |
| The doctor, the river, temples, trade, war, advisers | `src/rules/doctor.js`, `river.js`, `temples.js`, `trade.js`, `war.js`, `src/text/advisers.js`                    | 6 to 7   |
| What you leave behind                                | `src/text/legacy.js`                                                                                             | 6        |
